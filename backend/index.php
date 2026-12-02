<?php
// Ponto de entrada da API: toda requisição /api/... chega aqui (ver .htaccess)
header('Content-Type: application/json; charset=utf-8');
require __DIR__ . '/core.php';

// Carrega controllers/X.php ou services/X.php quando a classe X é usada
spl_autoload_register(function ($classe) {
  foreach (['controllers', 'services'] as $pasta) {
    $arquivo = __DIR__ . "/$pasta/$classe.php";
    if (is_file($arquivo)) require $arquivo;
  }
});

// [método, caminho (regex), Controller::método]
$rotas = [
  // Públicas
  ['POST',   '#^/auth/cadastro$#',        'AuthController::cadastro'],
  ['POST',   '#^/auth/login$#',           'AuthController::login'],
  ['POST',   '#^/auth/logout$#',          'AuthController::logout'],
  ['GET',    '#^/auth/me$#',              'AuthController::me'],
  ['POST',   '#^/auth/esqueci-senha$#',   'AuthController::esqueciSenha'],
  ['POST',   '#^/auth/redefinir-senha$#', 'AuthController::redefinirSenha'],
  ['POST',   '#^/contato$#',              'ContatoController::enviar'],
  ['GET',    '#^/publico/fandoms$#',      'PublicoController::fandoms'],
  ['GET',    '#^/publico/roles$#',        'PublicoController::roles'],
  ['GET',    '#^/detalhe/(fandom|role|usuario)/(\d+)$#', 'DetalheController::ver'],

  // Exigem login
  ['GET',    '#^/perfil$#',               'PerfilController::ver'],
  ['PUT',    '#^/perfil$#',               'PerfilController::salvar'],
  ['POST',   '#^/perfil/foto$#',          'PerfilController::foto'],
  ['POST',   '#^/perfil/localizacao$#',   'PerfilController::localizacao'],
  ['GET',    '#^/cidades$#',              'PerfilController::cidades'],
  ['POST',   '#^/ia/bio$#',               'IaController::bio'],
  ['GET',    '#^/interesses$#',           'InteresseController::listar'],
  ['POST',   '#^/interesses$#',           'InteresseController::criar'],
  ['GET',    '#^/interesses/(\d+)/buscar$#', 'InteresseController::buscarNaApi'],
  ['GET',    '#^/usuarios$#',             'UsuarioController::explorar'],
  ['GET',    '#^/conexoes$#',             'UsuarioController::conexoes'],
  ['POST',   '#^/seguir/(\d+)$#',         'UsuarioController::seguir'],
  ['DELETE', '#^/seguir/(\d+)$#',         'UsuarioController::deixarDeSeguir'],
  ['GET',    '#^/roles$#',                'ChamadoController::perto'],
  ['GET',    '#^/roles/meus$#',           'ChamadoController::meus'],
  ['GET',    '#^/roles/agenda$#',         'ChamadoController::agenda'],
  ['POST',   '#^/roles$#',                'ChamadoController::criar'],
  ['DELETE', '#^/roles/(\d+)$#',          'ChamadoController::encerrar'],
  ['POST',   '#^/roles/(\d+)/topo$#',     'ChamadoController::topar'],
  ['DELETE', '#^/roles/(\d+)/topo$#',     'ChamadoController::desistir'],
];

session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax', 'path' => '/']);
session_start();

$metodo = $_SERVER['REQUEST_METHOD'];
preg_match('#/api(/[^?]*)?#', $_SERVER['REQUEST_URI'], $m);
$caminho = rtrim($m[1] ?? '', '/') ?: '/';

LogService::iniciar($metodo, $caminho);
set_exception_handler(function (Throwable $e) {
  LogService::acao('ERRO', ['msg' => $e->getMessage(), 'arquivo' => basename($e->getFile()) . ':' . $e->getLine()]);
  fail('Algo deu errado. Tente novamente.', 500);
});

// Proteção contra CSRF: quem altera dados precisa vir do nosso AJAX
if ($metodo !== 'GET' && ($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') !== 'XMLHttpRequest') {
  fail('Requisição inválida.', 403);
}

foreach ($rotas as [$verbo, $regex, $acao]) {
  if ($verbo === $metodo && preg_match($regex, $caminho, $params)) {
    LogService::$funcao = $acao;
    array_shift($params); // sobram só os ids da URL
    call_user_func($acao, $params);
    exit;
  }
}
fail('Rota não encontrada.', 404);
