<?php
/**
 * Recurso com LLM: sugere uma bio para o perfil usando o Google Gemini (API REST gratuita), chamado com cURL.
 * A chave fica em config/config.php e nunca é enviada ao navegador.
 */
class IaController {
  /** POST /api/ia/bio {descricao?} -> {bio}. Usa os interesses do perfil e, se houver, o que a pessoa já escreveu. */
  public static function bio(): void {
    $me = usuarioLogado();
    $descricao = str(body(), 'descricao', 140);
    $nome = q('SELECT nome FROM usuarios WHERE id=?', [$me])->fetchColumn();
    $interesses = q('SELECT i.nome FROM usuario_interesses ui JOIN interesses i ON i.id = ui.interesse_id WHERE ui.usuario_id=? LIMIT 15', [$me])
      ->fetchAll(PDO::FETCH_COLUMN);
    if (!$interesses) fail('Escolha e salve alguns interesses antes de pedir uma bio.');

    $prompt = "Escreva UMA bio curta, em português do Brasil, para o perfil de $nome numa rede social de fãs.\n"
      . 'Interesses: ' . implode(', ', $interesses) . ".\n"
      . ($descricao ? "O que a pessoa escreveu sobre si: \"$descricao\"\n" : '')
      . 'Tom divertido, primeira pessoa, no máximo 130 caracteres, até 2 emojis. Sem aspas nem hashtags. Responda só com a bio.';
    $bio = trim(self::gemini($prompt), " \n\"");
    LogService::acao('ia_bio_gerada');
    out(['bio' => mb_substr($bio, 0, 140)]);
  }

  /** Envia o prompt ao Gemini e devolve o texto da resposta. Documentação: https://ai.google.dev/api/generate-content */
  private static function gemini(string $prompt): string {
    $c = cfg();
    if (!$c['gemini_key']) fail('O recurso de IA não está configurado (falta a chave do Gemini em config/config.php).', 503);
    $ch = curl_init("https://generativelanguage.googleapis.com/v1beta/models/{$c['gemini_model']}:generateContent");
    curl_setopt_array($ch, [
      CURLOPT_RETURNTRANSFER => true,
      CURLOPT_POST => true,
      CURLOPT_TIMEOUT => 20,
      CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'x-goog-api-key: ' . $c['gemini_key']],
      CURLOPT_POSTFIELDS => json_encode(['contents' => [['parts' => [['text' => $prompt]]]]]),
    ]);
    $resposta = json_decode((string)curl_exec($ch), true);
    curl_close($ch);
    $texto = $resposta['candidates'][0]['content']['parts'][0]['text'] ?? '';
    if (!$texto) {
      LogService::acao('ia_erro', ['erro' => $resposta['error']['message'] ?? 'sem resposta']);
      fail('A IA não respondeu agora. Tente de novo em instantes.', 502);
    }
    return $texto;
  }
}
