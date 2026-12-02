<?php
// E-mail via SMTP do Gmail com PHPMailer. Se falhar, o conteúdo vai para logs/emails.log.
require_once dirname(__DIR__) . '/vendor/autoload.php';
use PHPMailer\PHPMailer\PHPMailer;

class MailService {
  public static function enviar(string $para, string $assunto, string $html, ?string $responderPara = null): bool {
    $c = cfg();
    $mail = new PHPMailer(true);
    try {
      $mail->isSMTP();
      $mail->Host = 'smtp.gmail.com';
      $mail->Port = 587;
      $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
      $mail->SMTPAuth = true;
      $mail->Username = $c['smtp_usuario'];
      $mail->Password = $c['smtp_senha_app'];
      $mail->CharSet = 'UTF-8';

      $mail->setFrom($c['smtp_usuario'], 'EntreFans');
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
      $texto = '==== ' . date('Y-m-d H:i:s') . " | Para: $para | $assunto\n" . strip_tags(str_replace('<br>', "\n", $html)) . "\n\n";
      file_put_contents(dirname(__DIR__) . '/logs/emails.log', $texto, FILE_APPEND);
      return false;
    }
  }
}
