<?php
/**
 * Interesses em 2 níveis: tema (pai_id NULL, ex.: K-pop) e itens do tema (pai_id = tema, ex.: BTS).
 * Cada tema pertence a uma categoria (relação 1..n categorias -> interesses).
 */
class InteresseController {
  const CAMPOS = 'SELECT i.id, i.nome, i.pai_id, i.fonte, c.nome AS categoria FROM interesses i JOIN categorias c ON c.id = i.categoria_id';

  /** Interesses escolhidos por um usuário. */
  public static function doUsuario(int $id): array {
    return q(self::CAMPOS . ' JOIN usuario_interesses ui ON ui.interesse_id = i.id WHERE ui.usuario_id=? ORDER BY i.nome', [$id])->fetchAll();
  }

  /** Todos os temas e itens (para a tela de escolher interesses). */
  public static function listar(): void {
    usuarioLogado();
    out(q(self::CAMPOS . ' ORDER BY c.id, i.nome')->fetchAll());
  }

  /** Cadastra um item novo dentro de um tema (ex.: um grupo que veio da busca na API). Se já existir, devolve o existente. */
  public static function criar(): void {
    usuarioLogado();
    $d = body();
    $nome = str($d, 'nome', 60);
    $tema = q('SELECT id, categoria_id FROM interesses WHERE id=? AND pai_id IS NULL', [(int)($d['pai_id'] ?? 0)])->fetch();
    if (mb_strlen($nome) < 2) fail('Nome muito curto.');
    if (!$tema) fail('Tema inválido.');

    $id = q('SELECT id FROM interesses WHERE nome=? AND pai_id=?', [$nome, $tema['id']])->fetchColumn();
    if (!$id) {
      q('INSERT INTO interesses (categoria_id, pai_id, nome) VALUES (?,?,?)', [$tema['categoria_id'], $tema['id'], $nome]);
      $id = db()->lastInsertId();
      LogService::acao('interesse_criado', ['id' => $id, 'nome' => $nome]);
    }
    out(q(self::CAMPOS . ' WHERE i.id=?', [$id])->fetch(), 201);
  }

  /** GET /interesses/{tema}/buscar?q=... -> resultados da API externa ligada ao tema (ver CatalogoService). */
  public static function buscarNaApi(array $p): void {
    usuarioLogado();
    $fonte = q('SELECT fonte FROM interesses WHERE id=?', [$p[0]])->fetchColumn();
    $termo = str($_GET, 'q', 60);
    out($fonte && mb_strlen($termo) >= 2 ? CatalogoService::buscar($fonte, $termo) : []);
  }
}
