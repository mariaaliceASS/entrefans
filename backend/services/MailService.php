<?php
/**
 * Envio de e-mail via SMTP do Gmail com a biblioteca PHPMailer (pasta backend/vendor, instalada com o Composer).
 * A conta e a senha de app do Google ficam em config/config.php.
 * Se o envio falhar, o e-mail é gravado em backend/logs/emails.log (dá para copiar dali o link de recuperação de senha).
 */
require_once dirname(__DIR__) . '/vendor/autoload.php';
use PHPMailer\PHPMailer\PHPMailer;

class MailService {
  public static function enviar(string $para, string $assunto, string $html, ?string $responderPara = null): bool {
    $c = cfg();
    $mail = new PHPMailer(true); // true = erros viram exceção
    try {
      $mail->isSMTP();
      $mail->Host = 'smtp.gmail.com';
      $mail->Port = 587;
      $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
      $mail->SMTPAuth = true;
      $mail->Username = $c['smtp_usuario'];
      $mail->Password = $c['smtp_senha_app'];
      $mail->CharSet = 'UTF-8';

      $mail->setFrom($c['smtp_usuario'], 'EntreFans'); // o Gmail só aceita a própria conta como remetente
      $mail->addAddress($para);
      if ($responderPara) $mail->addReplyTo($responderPara);
      $mail->isHTML(true);
      $mail->Subject = $assunto;
      $mail->Body = $html;
      $mail->send();
      LogService::acao('email_enviado', ['para' => $para, 'assunto' => $assunto]);
      return true;
    } catch (Exception $e) {
      LogService::acao('email_falhou', ['para' => $para, 'erro' => $mail->ErrorInfo]);
      file_put_contents(dirname(__DIR__) . '/logs/emails.log',
        '==== ' . date('Y-m-d H:i:s') . " | Para: $para | $assunto\n" . strip_tags(str_replace('<br>', "\n", $html)) . "\n\n", FILE_APPEND);
      return false;
    }
  }
}
