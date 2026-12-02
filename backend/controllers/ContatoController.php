<?php
// Fale conosco: valida, grava em "contatos" e envia por e-mail
class ContatoController {
  const ASSUNTOS = [
    'duvida' => 'Dúvida',
    'sugestao' => 'Sugestão',
    'problema' => 'Problema técnico',
    'denuncia' => 'Denúncia',
    'privacidade' => 'Privacidade / LGPD',
  ];

  public static function enviar(): void {
    $d = body();
    $nome = str($d, 'nome', 80);
    $email = strtolower(str($d, 'email', 150));
    $assunto = (string)($d['assunto'] ?? '');
    $mensagem = str($d, 'mensagem', 2000);

    if (mb_strlen($nome) < 2) fail('Informe seu nome.');
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail('E-mail inválido.');
    if (!isset(self::ASSUNTOS[$assunto])) fail('Escolha um assunto.');
    if (mb_strlen($mensagem) < 10) fail('A mensagem deve ter ao menos 10 caracteres.');

    q('INSERT INTO contatos (usuario_id, nome, email, assunto, mensagem) VALUES (?, ?, ?, ?, ?)',
      [usuarioOpcional(), $nome, $email, $assunto, $mensagem]);
    $id = db()->lastInsertId();

    $html = '<p><b>Nome:</b> ' . htmlspecialchars($nome)
      . '<br><b>E-mail:</b> ' . htmlspecialchars($email)
      . '<br><b>Assunto:</b> ' . self::ASSUNTOS[$assunto] . '</p>'
      . '<p>' . nl2br(htmlspecialchars($mensagem)) . '</p>';
    $enviado = MailService::enviar(cfg()['email_contato'], "EntreFans - Fale conosco #$id", $html, $email);
    q('UPDATE contatos SET email_enviado = ? WHERE id = ?', [(int)$enviado, $id]);

    LogService::acao('contato_recebido', ['id' => $id, 'assunto' => $assunto]);
    out(['mensagem' => 'Mensagem enviada! Responderemos no seu e-mail.'], 201);
  }
}
