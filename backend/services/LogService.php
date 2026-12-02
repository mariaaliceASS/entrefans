<?php
/**
 * Log em arquivo de TODAS as rotas (uma linha por requisição) e das ações importantes (login, cadastro, e-mail, IA...).
 * Arquivo: backend/logs/app-AAAA-MM-DD.log (um por dia). A pasta é bloqueada para acesso pela web (.htaccess).
 * Senhas e tokens nunca são gravados.
 *
 * Exemplo:
 * [2026-12-02 15:20:01] 127.0.0.1 usuario=3 ACAO login_ok {"login":"demo"}
 * [2026-12-02 15:20:01] 127.0.0.1 usuario=3 POST /auth/login -> AuthController::login | 200 | 41ms
 */
class LogService {
  public static string $funcao = '-'; // Controller::método que atendeu a rota
  public static string $erro = '';    // mensagem de erro devolvida (se houver)
  private static string $rota = '';
  private static float $inicio = 0;

  private static function escrever(string $texto): void {
    $usuario = $_SESSION['uid'] ?? '-';
    $linha = '[' . date('Y-m-d H:i:s') . "] {$_SERVER['REMOTE_ADDR']} usuario=$usuario $texto" . PHP_EOL;
    file_put_contents(dirname(__DIR__) . '/logs/app-' . date('Y-m-d') . '.log', $linha, FILE_APPEND | LOCK_EX);
  }

  /** Chamado no início de cada requisição. A linha é escrita no final (register_shutdown_function), já com o status HTTP. */
  public static function iniciar(string $metodo, string $caminho): void {
    self::$inicio = microtime(true);
    self::$rota = "$metodo $caminho";
    register_shutdown_function(function () {
      $ms = round((microtime(true) - self::$inicio) * 1000);
      $status = http_response_code();
      self::escrever(self::$rota . ' -> ' . self::$funcao . " | $status | {$ms}ms" . (self::$erro ? ' | ' . self::$erro : ''));
    });
  }

  /** Ação de negócio (ex.: login_ok, cadastro, email_enviado). $dados não deve conter senha nem token. */
  public static function acao(string $acao, array $dados = []): void {
    self::escrever("ACAO $acao" . ($dados ? ' ' . json_encode($dados, JSON_UNESCAPED_UNICODE) : ''));
  }
}
