<?php
// Log em arquivo: uma linha por requisição + ações importantes. Arquivo: backend/logs/app-AAAA-MM-DD.log
// Ex.: [2026-12-02 15:20:01] 127.0.0.1 usuario=3 POST /auth/login -> AuthController::login | 200 | 41ms
class LogService {
  public static string $funcao = '-'; // Controller::método da rota
  public static string $erro = '';    // mensagem do fail(), se houver
  private static string $rota = '';
  private static float $inicio = 0;

  private static function escrever(string $texto): void {
    $usuario = $_SESSION['uid'] ?? '-';
    $linha = '[' . date('Y-m-d H:i:s') . "] {$_SERVER['REMOTE_ADDR']} usuario=$usuario $texto" . PHP_EOL;
    file_put_contents(dirname(__DIR__) . '/logs/app-' . date('Y-m-d') . '.log', $linha, FILE_APPEND | LOCK_EX);
  }

  // A linha da rota é escrita no fim da requisição, já com o status HTTP
  public static function iniciar(string $metodo, string $caminho): void {
    self::$inicio = microtime(true);
    self::$rota = "$metodo $caminho";
    register_shutdown_function(function () {
      $ms = round((microtime(true) - self::$inicio) * 1000);
      $erro = self::$erro ? ' | ' . self::$erro : '';
      self::escrever(self::$rota . ' -> ' . self::$funcao . ' | ' . http_response_code() . " | {$ms}ms$erro");
    });
  }

  // Nunca passar senha ou token em $dados
  public static function acao(string $acao, array $dados = []): void {
    self::escrever("ACAO $acao" . ($dados ? ' ' . json_encode($dados, JSON_UNESCAPED_UNICODE) : ''));
  }
}
