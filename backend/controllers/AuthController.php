<?php
/** Cadastro, login, logout e recuperação de senha. */
class AuthController {
  /**
   * Dados do usuário logado usados pelo React (menu, formulários).
   * perfil_completo = já tem localização e ao menos 3 interesses (senão o React manda para "Meu perfil").
   */
  private static function dadosUsuario(int $id): array {
    $u = q('SELECT id, nome, username, email, foto,
              lat_aprox IS NOT NULL AND (SELECT COUNT(*) FROM usuario_interesses WHERE usuario_id = usuarios.id) >= 3 AS perfil_completo
            FROM usuarios WHERE id=?', [$id])->fetch();
    $u['perfil_completo'] = (bool)$u['perfil_completo'];
    return $u;
  }

  /** Quem está logado (ou null). O React chama ao abrir o site para saber se já existe uma sessão. */
  public static function me(): void {
    $id = usuarioOpcional();
    out($id ? self::dadosUsuario($id) : null);
  }

  /** Cadastro de usuário (validação no back-end, mesmo que o front já valide). */
  public static function cadastro(): void {
    $d = body();
    $nome = str($d, 'nome', 80);
    $username = strtolower(str($d, 'username', 30));
    $email = strtolower(str($d, 'email', 150));
    $senha = (string)($d['senha'] ?? '');
    if (mb_strlen($nome) < 2) fail('Informe seu nome.');
    if (!preg_match('/^[a-z0-9_.]{3,30}$/', $username)) fail('Usuário: 3 a 30 caracteres (letras minúsculas, números, _ e .).');
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail('E-mail inválido.');
    self::validarSenha($senha, $d['confirmar_senha'] ?? '');
    if (empty($d['aceite_termos'])) fail('É preciso aceitar os Termos de Uso e a Política de Privacidade.');
    if (q('SELECT 1 FROM usuarios WHERE email=?', [$email])->fetch()) fail('E-mail já cadastrado.', 409);
    if (q('SELECT 1 FROM usuarios WHERE username=?', [$username])->fetch()) fail('Nome de usuário já em uso.', 409);

    q('INSERT INTO usuarios (nome, username, email, senha_hash, termos_aceitos_em) VALUES (?,?,?,?, NOW())',
      [$nome, $username, $email, password_hash($senha, PASSWORD_DEFAULT)]);
    $id = (int)db()->lastInsertId();
    $_SESSION['uid'] = $id; // já entra logado
    LogService::acao('cadastro', ['id' => $id, 'username' => $username]);
    out(self::dadosUsuario($id), 201);
  }

  public static function login(): void {
    $d = body();
    $login = strtolower(str($d, 'login'));
    if (!$login || empty($d['senha'])) fail('Informe o login e a senha.');
    $u = q('SELECT id, senha_hash FROM usuarios WHERE email=? OR username=?', [$login, $login])->fetch();
    if (!$u || !password_verify($d['senha'], $u['senha_hash'])) {
      LogService::acao('login_falhou', ['login' => $login]);
      fail('Login ou senha incorretos.', 401);
    }
    session_regenerate_id(true); // novo id de sessão a cada login (segurança)
    $_SESSION['uid'] = (int)$u['id'];
    LogService::acao('login_ok', ['login' => $login]);
    out(self::dadosUsuario($u['id']));
  }

  public static function logout(): void {
    LogService::acao('logout');
    session_destroy();
    out(['ok' => true]);
  }

  /**
   * Recuperação de senha, passo 1: gera um token aleatório, guarda só o HASH dele no banco (vale 1 hora)
   * e envia por e-mail o link com o token. A resposta é a mesma exista ou não o e-mail
   * (assim ninguém descobre quais e-mails estão cadastrados).
   */
  public static function esqueciSenha(): void {
    $email = strtolower(str(body(), 'email', 150));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail('Informe um e-mail válido.');
    $u = q('SELECT id, nome FROM usuarios WHERE email=?', [$email])->fetch();
    if ($u) {
      $token = bin2hex(random_bytes(32));
      q('UPDATE usuarios SET reset_token_hash=?, reset_expira_em = NOW() + INTERVAL 1 HOUR WHERE id=?', [hash('sha256', $token), $u['id']]);
      $link = cfg()['app_url'] . '/redefinir-senha?token=' . $token;
      MailService::enviar($email, 'EntreFans - recuperação de senha',
        '<p>Olá, ' . htmlspecialchars($u['nome']) . '!</p><p>Para criar uma nova senha, clique no link abaixo (vale por 1 hora):</p>'
        . "<p><a href=\"$link\">$link</a></p><p>Se não foi você, ignore este e-mail.</p>");
      LogService::acao('recuperacao_senha_pedida', ['usuario' => $u['id']]);
    }
    out(['mensagem' => 'Se o e-mail estiver cadastrado, você vai receber um link para criar uma nova senha.']);
  }

  /** Recuperação de senha, passo 2: confere o token (hash + validade) e grava a nova senha. O token só funciona uma vez. */
  public static function redefinirSenha(): void {
    $d = body();
    $senha = (string)($d['senha'] ?? '');
    self::validarSenha($senha, $d['confirmar_senha'] ?? '');
    $id = q('SELECT id FROM usuarios WHERE reset_token_hash=? AND reset_expira_em > NOW()', [hash('sha256', (string)($d['token'] ?? ''))])->fetchColumn();
    if (!$id) fail('Link inválido ou expirado. Peça uma nova recuperação de senha.');
    q('UPDATE usuarios SET senha_hash=?, reset_token_hash=NULL, reset_expira_em=NULL WHERE id=?', [password_hash($senha, PASSWORD_DEFAULT), $id]);
    LogService::acao('senha_redefinida', ['usuario' => $id]);
    out(['mensagem' => 'Senha alterada! Já pode entrar com a nova senha.']);
  }

  private static function validarSenha(string $senha, string $confirmar): void {
    if (strlen($senha) < 8) fail('A senha deve ter ao menos 8 caracteres.');
    if (!preg_match('/[A-Za-z]/', $senha) || !preg_match('/\d/', $senha)) fail('A senha precisa ter letras e números.');
    if ($senha !== $confirmar) fail('As senhas não conferem.');
  }
}
