<?php
// Listagens públicas (sem login): fandoms e mural de rolês
class PublicoController {
  // Listagem pública 1: temas com nº de fãs e de rolês (busca e categoria opcionais)
  public static function fandoms(): void {
    $sql = "SELECT t.id, t.nome, c.nome AS categoria,
              (SELECT COUNT(*) FROM usuario_interesses ui WHERE ui.interesse_id = t.id) AS fas,
              (SELECT COUNT(*) FROM chamados ch JOIN interesses ci ON ci.id = ch.interesse_id
                WHERE ch.expira_em > NOW() AND (ci.id = t.id OR ci.pai_id = t.id)) AS roles
            FROM interesses t JOIN categorias c ON c.id = t.categoria_id
            WHERE t.pai_id IS NULL";
    $params = [];

    $busca = str($_GET, 'q', 60);
    if ($busca) {
      $sql .= ' AND t.nome LIKE ?';
      $params[] = "%$busca%";
    }
    if (!empty($_GET['categoria'])) {
      $sql .= ' AND c.nome = ?';
      $params[] = str($_GET, 'categoria');
    }

    out([
      'categorias' => q('SELECT nome FROM categorias ORDER BY id')->fetchAll(PDO::FETCH_COLUMN),
      'fandoms' => q("$sql ORDER BY c.id, fas DESC, t.nome", $params)->fetchAll(),
    ]);
  }

  // Listagem pública 2: mural de rolês abertos (filtro por formato e fandom)
  public static function roles(): void {
    $where = 'c.expira_em > NOW()';
    $params = [];
    if (in_array($_GET['formato'] ?? '', ['online', 'presencial'])) {
      $where .= ' AND c.formato = ?';
      $params[] = $_GET['formato'];
    }
    if (!empty($_GET['fandom'])) {
      $where .= ' AND (i.id = ? OR i.pai_id = ?)';
      array_push($params, (int)$_GET['fandom'], (int)$_GET['fandom']);
    }
    out(ChamadoController::buscar(null, $where, $params)); // null = versão de visitante
  }
}
