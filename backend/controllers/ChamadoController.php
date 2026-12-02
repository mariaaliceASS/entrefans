<?php
/**
 * Rolês ("chamados"): convites ligados a um interesse, ex.: "Procuro companhia pro show do Stray Kids".
 * Um usuário cria vários rolês (1..n). Quem clica em "Eu topo!" adiciona o rolê à sua AGENDA,
 * que funciona como o carrinho de compras (relação n..n usuarios x chamados, tabela chamado_participantes).
 */
class ChamadoController {
  const MAX_ABERTOS = 3; // rolês abertos ao mesmo tempo por pessoa

  /**
   * Busca rolês com autor, interesse, total de participantes e distância.
   * $me = null (visitante): mostra só o primeiro nome e a cidade do autor (privacidade).
   */
  public static function buscar(?int $me, string $where, array $params = []): array {
    [$lat, $lng] = LocalizacaoService::posicao($me);
    $sql = 'SELECT c.id, c.texto, c.formato, c.quando, c.expira_em <= NOW() AS encerrado,
              i.id AS interesse_id, i.nome AS interesse, u.id AS autor_id, u.nome AS autor, u.username, u.foto, u.cidade, u.uf,
              ' . LocalizacaoService::sqlDistancia() . ' AS km,
              (SELECT COUNT(*) FROM chamado_participantes cp WHERE cp.chamado_id = c.id) AS total,
              EXISTS(SELECT 1 FROM chamado_participantes cp WHERE cp.chamado_id = c.id AND cp.usuario_id = ?) AS eu_topo
            FROM chamados c
            JOIN usuarios u ON u.id = c.usuario_id
            JOIN interesses i ON i.id = c.interesse_id
            WHERE ' . $where . ' ORDER BY c.quando IS NULL, c.quando, c.id DESC LIMIT 60';
    $linhas = q($sql, array_merge([$lat, $lat, $lng, $me], $params))->fetchAll();

    foreach ($linhas as &$r) {
      $r['encerrado'] = (bool)$r['encerrado'];
      $r['eu_topo'] = (bool)$r['eu_topo'];
      $r['meu'] = $me === $r['autor_id'];
      $r['distancia'] = $r['formato'] === 'presencial' ? LocalizacaoService::faixa($r['km']) : null;
      unset($r['km']);
      if (!$me) { // visitante: sem id, foto ou @ do autor
        $r['autor'] = explode(' ', $r['autor'])[0];
        unset($r['autor_id'], $r['username'], $r['foto']);
      }
    }
    return $linhas;
  }

  /** GET /roles?raio_km=50 -> rolês abertos de outras pessoas: online de qualquer lugar, presenciais dentro do raio. */
  public static function perto(): void {
    $me = usuarioLogado();
    [$lat, $lng] = LocalizacaoService::posicao($me);
    $raio = in_array((int)($_GET['raio_km'] ?? 0), LocalizacaoService::RAIOS) ? (int)$_GET['raio_km'] : 50;
    $dist = LocalizacaoService::sqlDistancia();
    out(self::buscar($me, "c.expira_em > NOW() AND c.usuario_id <> ? AND (c.formato = 'online' OR $dist < ?)", [$me, $lat, $lat, $lng, $raio]));
  }

  /** Meus rolês (abertos e encerrados há até 7 dias), com a lista de quem topou. */
  public static function meus(): void {
    $me = usuarioLogado();
    $roles = self::buscar($me, 'c.usuario_id = ? AND c.expira_em > NOW() - INTERVAL 7 DAY', [$me]);
    foreach ($roles as &$r) {
      $r['participantes'] = q('SELECT u.id, u.nome, u.foto FROM chamado_participantes cp JOIN usuarios u ON u.id = cp.usuario_id WHERE cp.chamado_id = ?', [$r['id']])->fetchAll();
    }
    out($roles);
  }

  /** "Carrinho": rolês que eu topei. */
  public static function agenda(): void {
    $me = usuarioLogado();
    out(self::buscar($me, 'c.id IN (SELECT chamado_id FROM chamado_participantes WHERE usuario_id = ?) AND c.expira_em > NOW() - INTERVAL 1 DAY', [$me]));
  }

  public static function criar(): void {
    $me = usuarioLogado();
    $d = body();
    $texto = str($d, 'texto', 280);
    $interesse = (int)($d['interesse_id'] ?? 0);
    $formato = ($d['formato'] ?? '') === 'online' ? 'online' : 'presencial';
    $quando = !empty($d['quando']) ? (string)$d['quando'] : null; // data opcional (AAAA-MM-DD)
    if (mb_strlen($texto) < 10) fail('Conte um pouco mais sobre o rolê (mínimo 10 caracteres).');
    if (!q('SELECT 1 FROM usuario_interesses WHERE usuario_id=? AND interesse_id=?', [$me, $interesse])->fetch()) fail('Escolha um dos interesses do seu perfil.');
    if ($formato === 'presencial' && LocalizacaoService::posicao($me)[0] === null) fail('Defina sua localização no perfil para criar um rolê presencial.');
    if ($quando !== null && (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $quando) || $quando < date('Y-m-d'))) fail('Escolha uma data de hoje em diante.');
    $abertos = q('SELECT COUNT(*) FROM chamados WHERE usuario_id=? AND expira_em > NOW()', [$me])->fetchColumn();
    if ($abertos >= self::MAX_ABERTOS) fail('Você já tem ' . self::MAX_ABERTOS . ' rolês abertos. Encerre um para criar outro.');

    // Com data: fica aberto até o fim do dia marcado. Sem data: por 7 dias.
    $expira = $quando ? "$quando 23:59:59" : date('Y-m-d H:i:s', strtotime('+7 days'));
    q('INSERT INTO chamados (usuario_id, interesse_id, texto, formato, quando, expira_em) VALUES (?,?,?,?,?,?)', [$me, $interesse, $texto, $formato, $quando, $expira]);
    $id = db()->lastInsertId();
    LogService::acao('role_criado', ['id' => $id]);
    out(['id' => $id], 201);
  }

  /** Encerrar (apagar) o próprio rolê. */
  public static function encerrar(array $p): void {
    $me = usuarioLogado();
    $apagou = q('DELETE FROM chamados WHERE id=? AND usuario_id=?', [$p[0], $me])->rowCount();
    if (!$apagou) fail('Rolê não encontrado.', 404);
    LogService::acao('role_encerrado', ['id' => $p[0]]);
    out(['ok' => true]);
  }

  /** "Eu topo!": adiciona o rolê à agenda (como pôr um item no carrinho). */
  public static function topar(array $p): void {
    $me = usuarioLogado();
    $c = q('SELECT usuario_id, expira_em > NOW() AS aberto FROM chamados WHERE id=?', [$p[0]])->fetch();
    if (!$c) fail('Rolê não encontrado.', 404);
    if ($c['usuario_id'] === $me) fail('Esse rolê é seu.');
    if (!$c['aberto']) fail('Esse rolê já foi encerrado.');
    q('INSERT IGNORE INTO chamado_participantes (chamado_id, usuario_id) VALUES (?,?)', [$p[0], $me]);
    LogService::acao('role_topei', ['id' => $p[0]]);
    out(['eu_topo' => true]);
  }

  /** "Desistir": tira o rolê da agenda. */
  public static function desistir(array $p): void {
    $me = usuarioLogado();
    q('DELETE FROM chamado_participantes WHERE chamado_id=? AND usuario_id=?', [$p[0], $me]);
    LogService::acao('role_desisti', ['id' => $p[0]]);
    out(['eu_topo' => false]);
  }
}
