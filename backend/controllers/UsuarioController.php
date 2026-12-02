<?php
/** Encontrar outros fãs (por interesses em comum e distância) e seguir pessoas (relação n..n usuarios x usuarios). */
class UsuarioController {
  /**
   * Lista outros usuários com: interesses em comum, afinidade (%), cidade, faixa de distância e se eu sigo.
   * $where/$params: filtro extra em SQL (ex.: 'AND u.id = ?').
   */
  public static function listar(int $me, string $where = '', array $params = [], string $having = ''): array {
    [$lat, $lng] = LocalizacaoService::posicao($me);
    $meusInteresses = (int)q('SELECT COUNT(*) FROM usuario_interesses WHERE usuario_id=?', [$me])->fetchColumn();
    $sql = 'SELECT u.id, u.nome, u.username, u.foto, u.cidade, u.uf, ' . LocalizacaoService::sqlDistancia() . " AS km,
              EXISTS(SELECT 1 FROM seguidores s WHERE s.seguidor_id = ? AND s.seguido_id = u.id) AS seguindo,
              GROUP_CONCAT(i.nome ORDER BY i.nome SEPARATOR '|') AS em_comum
            FROM usuarios u
            LEFT JOIN usuario_interesses ui ON ui.usuario_id = u.id
              AND ui.interesse_id IN (SELECT interesse_id FROM usuario_interesses WHERE usuario_id = ?)
            LEFT JOIN interesses i ON i.id = ui.interesse_id
            WHERE u.id <> ? $where
            GROUP BY u.id $having";
    $linhas = q($sql, array_merge([$lat, $lat, $lng, $me, $me, $me], $params))->fetchAll();

    foreach ($linhas as &$u) {
      $u['em_comum'] = $u['em_comum'] ? explode('|', $u['em_comum']) : [];
      $u['afinidade'] = $meusInteresses ? round(100 * count($u['em_comum']) / $meusInteresses) : 0;
      $u['distancia'] = LocalizacaoService::faixa($u['km']); // só a faixa, nunca os km exatos
      $u['seguindo'] = (bool)$u['seguindo'];
    }
    unset($u);
    // Mais afinidade primeiro; empate: quem está mais perto (sem localização vai para o fim)
    usort($linhas, fn($a, $b) => [$b['afinidade'], $a['km'] ?? 99999] <=> [$a['afinidade'], $b['km'] ?? 99999]);
    foreach ($linhas as &$u) unset($u['km']);
    return $linhas;
  }

  /** GET /usuarios?q=&interesse=&raio_km= -> busca de fãs. Sem filtros: só quem tem interesses em comum. */
  public static function explorar(): void {
    $me = usuarioLogado();
    $nome = str($_GET, 'q', 60);
    $interesse = str($_GET, 'interesse', 60);
    $where = ''; $params = []; $having = '';
    if ($nome) {
      $where .= ' AND (u.nome LIKE ? OR u.username LIKE ?)';
      array_push($params, "%$nome%", "%$nome%");
    }
    if ($interesse) {
      $where .= ' AND EXISTS (SELECT 1 FROM usuario_interesses x JOIN interesses xi ON xi.id = x.interesse_id WHERE x.usuario_id = u.id AND xi.nome LIKE ?)';
      $params[] = "%$interesse%";
    }
    if (in_array((int)($_GET['raio_km'] ?? 0), LocalizacaoService::RAIOS)) {
      if (LocalizacaoService::posicao($me)[0] === null) fail('Defina sua localização no perfil para filtrar por distância.');
      $having = 'HAVING km < ' . (int)$_GET['raio_km'];
    }
    if (!$where && !$having) $having = 'HAVING em_comum IS NOT NULL';
    out(array_slice(self::listar($me, $where, $params, $having), 0, 60));
  }

  /** Quem eu sigo e quem me segue. */
  public static function conexoes(): void {
    $me = usuarioLogado();
    out([
      'seguindo' => self::listar($me, 'AND u.id IN (SELECT seguido_id FROM seguidores WHERE seguidor_id = ?)', [$me]),
      'seguidores' => self::listar($me, 'AND u.id IN (SELECT seguidor_id FROM seguidores WHERE seguido_id = ?)', [$me]),
    ]);
  }

  public static function seguir(array $p): void {
    $me = usuarioLogado();
    $id = (int)$p[0];
    if ($id === $me) fail('Você não pode seguir a si mesmo.');
    if (!q('SELECT 1 FROM usuarios WHERE id=?', [$id])->fetch()) fail('Usuário não encontrado.', 404);
    q('INSERT IGNORE INTO seguidores (seguidor_id, seguido_id) VALUES (?,?)', [$me, $id]); // a chave primária dupla impede repetição
    LogService::acao('seguir', ['seguido' => $id]);
    out(['seguindo' => true]);
  }

  public static function deixarDeSeguir(array $p): void {
    $me = usuarioLogado();
    q('DELETE FROM seguidores WHERE seguidor_id=? AND seguido_id=?', [$me, (int)$p[0]]);
    LogService::acao('deixar_de_seguir', ['seguido' => (int)$p[0]]);
    out(['seguindo' => false]);
  }
}
