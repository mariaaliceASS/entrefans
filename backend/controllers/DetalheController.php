<?php
/**
 * Tela de detalhe: UM ÚNICO PHP que busca 1 registro de qualquer recurso ("get one" dinâmico).
 *   GET /api/detalhe/fandom/{id}   -> um tema ou item de interesse (público)
 *   GET /api/detalhe/role/{id}     -> um rolê (público; quem está logado vê também distância e "Eu topo!")
 *   GET /api/detalhe/usuario/{id}  -> perfil de um usuário (exige login, por privacidade)
 */
class DetalheController {
  public static function ver(array $p): void {
    [$tipo, $id] = $p;
    $me = $tipo === 'usuario' ? usuarioLogado() : usuarioOpcional();
    $dados = match ($tipo) {
      'fandom' => self::fandom((int)$id, $me),
      'role' => ChamadoController::buscar($me, 'c.id = ?', [$id])[0] ?? null,
      'usuario' => self::usuario((int)$id, $me),
    };
    if (!$dados) fail('Não encontrado.', 404);
    LogService::acao('detalhe', ['tipo' => $tipo, 'id' => $id]);
    out($dados + ['logado' => $me !== null]);
  }

  /** Fandom: nome, categoria, tema "pai" (se for item), itens (se for tema), nº de fãs e rolês abertos. */
  private static function fandom(int $id, ?int $me): ?array {
    $f = q('SELECT i.id, i.nome, i.pai_id, c.nome AS categoria, (SELECT nome FROM interesses WHERE id = i.pai_id) AS tema,
              (SELECT COUNT(*) FROM usuario_interesses WHERE interesse_id = i.id) AS fas
            FROM interesses i JOIN categorias c ON c.id = i.categoria_id WHERE i.id = ?', [$id])->fetch();
    if (!$f) return null;
    $f['itens'] = q('SELECT id, nome FROM interesses WHERE pai_id = ? ORDER BY nome', [$id])->fetchAll();
    $f['roles'] = ChamadoController::buscar(null, 'c.expira_em > NOW() AND (i.id = ? OR i.pai_id = ?)', [$id, $id]);
    $f['eu_tenho'] = $me && q('SELECT 1 FROM usuario_interesses WHERE usuario_id=? AND interesse_id=?', [$me, $id])->fetch();
    return $f;
  }

  /** Perfil de outro usuário: afinidade, distância em faixa, bio, interesses, seguidores e os eventos (rolês) abertos que ele criou. */
  private static function usuario(int $id, int $me): ?array {
    $u = UsuarioController::listar($me, 'AND u.id = ?', [$id])[0] ?? null;
    if (!$u) return null;
    $u['bio'] = q('SELECT bio FROM usuarios WHERE id=?', [$id])->fetchColumn();
    $u['interesses'] = InteresseController::doUsuario($id);
    $u['seguidores'] = q('SELECT COUNT(*) FROM seguidores WHERE seguido_id=?', [$id])->fetchColumn();
    $u['segue_voce'] = (bool)q('SELECT 1 FROM seguidores WHERE seguidor_id=? AND seguido_id=?', [$id, $me])->fetch();
    $u['eventos'] = ChamadoController::buscar($me, 'c.usuario_id = ? AND c.expira_em > NOW()', [$id]);
    return $u;
  }
}
