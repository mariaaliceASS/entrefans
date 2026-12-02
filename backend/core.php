<?php
// Funções usadas por todos os controllers
require_once __DIR__ . '/config/database.php';
date_default_timezone_set('America/Sao_Paulo');

function cfg(): array {
  static $c;
  return $c ??= require __DIR__ . '/config/config.php';
}

// Responde em JSON e encerra
function out($dados, int $status = 200): never {
  http_response_code($status);
  echo json_encode($dados, JSON_UNESCAPED_UNICODE);
  exit;
}

// Responde {"erro": "..."} e anota a mensagem no log
function fail(string $msg, int $status = 400): never {
  LogService::$erro = $msg;
  out(['erro' => $msg], $status);
}

// JSON enviado pelo React
function body(): array {
  return json_decode(file_get_contents('php://input'), true) ?: [];
}

// Prepared statement (protege contra SQL injection)
function q(string $sql, array $params = []): PDOStatement {
  $s = db()->prepare($sql);
  $s->execute($params);
  return $s;
}

// Texto sem espaços nas pontas e com tamanho máximo
function str(array $a, string $chave, int $max = 255): string {
  return mb_substr(trim((string)($a[$chave] ?? '')), 0, $max);
}

// Exige login: devolve o id do usuário ou responde 401
function usuarioLogado(): int {
  if (empty($_SESSION['uid'])) fail('Faça login para continuar.', 401);
  return (int)$_SESSION['uid'];
}

function usuarioOpcional(): ?int {
  return isset($_SESSION['uid']) ? (int)$_SESSION['uid'] : null;
}
