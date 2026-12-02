<?php
// Meu perfil: dados, interesses (n..n), foto (salva em arquivo) e localização
class PerfilController {
  // Nem o próprio usuário recebe as coordenadas, só a cidade
  private static function dados(int $id): array {
    $p = q('SELECT id, nome, username, bio, foto, cidade, uf, lat_aprox IS NOT NULL AS tem_localizacao
            FROM usuarios WHERE id = ?', [$id])->fetch();
    $p['tem_localizacao'] = (bool)$p['tem_localizacao'];
    $p['interesses'] = InteresseController::doUsuario($id);
    return $p;
  }

  public static function ver(): void {
    out(self::dados(usuarioLogado()));
  }

  // finalizar = concluindo o cadastro: localização obrigatória
  public static function salvar(): void {
    $id = usuarioLogado();
    $d = body();
    $nome = str($d, 'nome', 80);
    $username = strtolower(str($d, 'username', 30));
    $bio = str($d, 'bio', 140);
    $interesses = array_unique(array_map('intval', $d['interesses'] ?? []));

    if (mb_strlen($nome) < 2) fail('Informe o nome de exibição.');
    if (!preg_match('/^[a-z0-9_.]{3,30}$/', $username)) fail('Usuário: 3 a 30 caracteres (letras minúsculas, números, _ e .).');
    if (q('SELECT 1 FROM usuarios WHERE username = ? AND id <> ?', [$username, $id])->fetch()) {
      fail('Esse nome de usuário já está em uso.', 409);
    }
    if (count($interesses) < 3) fail('Escolha ao menos 3 interesses.');
    if (!empty($d['finalizar']) && !q('SELECT lat_aprox FROM usuarios WHERE id = ?', [$id])->fetchColumn()) {
      fail('Defina sua localização (campo obrigatório).');
    }

    q('UPDATE usuarios SET nome = ?, username = ?, bio = ? WHERE id = ?', [$nome, $username, $bio, $id]);
    q('DELETE FROM usuario_interesses WHERE usuario_id = ?', [$id]);
    foreach ($interesses as $i) {
      q('INSERT IGNORE INTO usuario_interesses (usuario_id, interesse_id) VALUES (?, ?)', [$id, $i]);
    }

    LogService::acao('perfil_atualizado', ['interesses' => count($interesses)]);
    out(self::dados($id));
  }

  public static function foto(): void {
    $id = usuarioLogado();
    $f = $_FILES['foto'] ?? null;
    if (!$f || $f['error'] !== UPLOAD_ERR_OK) fail('Envie uma imagem.');
    if ($f['size'] > 5 * 1024 * 1024) fail('A imagem deve ter até 5 MB.');

    $tipos = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
    $ext = $tipos[mime_content_type($f['tmp_name'])] ?? null; // tipo real do arquivo
    if (!$ext) fail('Formato inválido (use JPG, PNG ou WEBP).');

    $arquivo = bin2hex(random_bytes(12)) . ".$ext";
    move_uploaded_file($f['tmp_name'], dirname(__DIR__) . "/uploads/$arquivo");

    $antiga = q('SELECT foto FROM usuarios WHERE id = ?', [$id])->fetchColumn();
    if ($antiga) @unlink(dirname(__DIR__) . $antiga);
    q('UPDATE usuarios SET foto = ? WHERE id = ?', ["/uploads/$arquivo", $id]);

    LogService::acao('foto_enviada', ['arquivo' => $arquivo]);
    out(['foto' => "/uploads/$arquivo"]);
  }

  // {lat, lng} do GPS do aparelho ou do centro da cidade escolhida
  public static function localizacao(): void {
    $id = usuarioLogado();
    $d = body();
    if (!is_numeric($d['lat'] ?? null) || !is_numeric($d['lng'] ?? null)) fail('Localização não recebida.');

    LocalizacaoService::salvar($id, (float)$d['lat'], (float)$d['lng']);
    LogService::acao('localizacao_atualizada');
    out(self::dados($id));
  }

  public static function cidades(): void {
    usuarioLogado();
    $nome = str($_GET, 'q', 60);
    out(mb_strlen($nome) < 3 ? [] : LocalizacaoService::buscarCidades($nome));
  }
}
