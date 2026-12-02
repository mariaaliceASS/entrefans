<?php
/** Funções de apoio usadas por todos os controllers. */
require_once __DIR__ . '/config/database.php';
date_default_timezone_set('America/Sao_Paulo'); // horário dos logs igual ao do Brasil

/** Configurações (config/config.php), lidas uma vez só. */
function cfg(): array { static $c; return $c ??= require __DIR__ . '/config/config.php'; }

/** Responde em JSON e encerra. */
function out($dados, int $status = 200): never {
  http_response_code($status);
  echo json_encode($dados, JSON_UNESCAPED_UNICODE);
  exit;
}

/** Responde com erro ({"erro": "..."}), anota a mensagem no log e encerra. */
function fail(string $msg, int $status = 400): never {
  LogService::$erro = $msg;
  out(['erro' => $msg], $status);
}

/** Corpo da requisição (JSON enviado pelo React) como array. */
function body(): array { return json_decode(file_get_contents('php://input'), true) ?: []; }

/** Executa um SQL com parâmetros (prepared statement, protege contra SQL injection). */
function q(string $sql, array $params = []): PDOStatement {
  $s = db()->prepare($sql);
  $s->execute($params);
  return $s;
}

/** Texto do array, sem espaços nas pontas e cortado no tamanho máximo. */
function str(array $a, string $chave, int $max = 255): string { return mb_substr(trim((string)($a[$chave] ?? '')), 0, $max); }

/** Exige login: devolve o id do usuário da sessão ou responde 401. */
function usuarioLogado(): int {
  if (empty($_SESSION['uid'])) fail('Faça login para continuar.', 401);
  return (int)$_SESSION['uid'];
}

/** Para rotas públicas que mostram algo a mais para quem está logado. */
function usuarioOpcional(): ?int { return isset($_SESSION['uid']) ? (int)$_SESSION['uid'] : null; }
