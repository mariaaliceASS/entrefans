<?php
/**
 * Busca itens de um tema (artistas, séries, animes, jogos, livros...) em APIs públicas gratuitas, sem chave.
 * Cada tema da tabela "interesses" tem uma "fonte" que diz qual API usar:
 *   musica -> iTunes      series/doramas -> TVMaze    filmes -> Wikidata
 *   anime/manga -> AniList    games -> Steam          livros -> Open Library
 * Se a API falhar, devolve lista vazia (o usuário ainda pode adicionar o item digitando o nome).
 */
class CatalogoService {
  /** @return array lista de ['nome' => ..., 'detalhe' => ...] (até 10, sem nomes repetidos) */
  public static function buscar(string $fonte, string $termo): array {
    $t = urlencode($termo);
    try {
      switch ($fonte) {
        case 'musica':
          $d = self::get("https://itunes.apple.com/search?term=$t&entity=musicArtist&limit=10&country=BR");
          $lista = array_map(fn($a) => [$a['artistName'], $a['primaryGenreName'] ?? ''], $d['results'] ?? []);
          break;
        case 'series':
        case 'doramas':
          $d = self::get("https://api.tvmaze.com/search/shows?q=$t");
          $asiaticas = ['Korean', 'Japanese', 'Chinese', 'Thai'];
          if ($fonte === 'doramas') $d = array_filter($d, fn($r) => in_array($r['show']['language'], $asiaticas));
          $lista = array_map(fn($r) => [$r['show']['name'], substr($r['show']['premiered'] ?? '', 0, 4)], $d);
          break;
        case 'filmes':
          $d = self::get("https://www.wikidata.org/w/api.php?action=wbsearchentities&search=$t&language=pt&uselang=pt&type=item&limit=20&format=json");
          $filmes = array_filter($d['search'] ?? [], fn($s) => preg_match('/filme|franquia|saga/i', $s['description'] ?? ''));
          $lista = array_map(fn($s) => [$s['label'], $s['description']], $filmes);
          break;
        case 'anime':
        case 'manga':
          $gql = 'query($s:String,$t:MediaType){Page(perPage:10){media(search:$s,type:$t,isAdult:false){title{romaji english} startDate{year}}}}';
          $d = self::get('https://graphql.anilist.co', ['query' => $gql, 'variables' => ['s' => $termo, 't' => strtoupper($fonte)]]);
          $lista = array_map(fn($m) => [$m['title']['english'] ?: $m['title']['romaji'], (string)$m['startDate']['year']], $d['data']['Page']['media'] ?? []);
          break;
        case 'games':
          $d = self::get("https://store.steampowered.com/api/storesearch/?term=$t&l=portuguese&cc=BR");
          $lista = array_map(fn($g) => [$g['name'], 'Steam'], $d['items'] ?? []);
          break;
        case 'livros':
          $d = self::get("https://openlibrary.org/search.json?q=$t&limit=10&fields=title,author_name");
          $lista = array_map(fn($b) => [$b['title'], $b['author_name'][0] ?? ''], $d['docs'] ?? []);
          break;
        default:
          return [];
      }
    } catch (Exception $e) {
      return [];
    }
    $resultado = [];
    foreach ($lista as [$nome, $detalhe]) {
      $nome = mb_substr(trim($nome), 0, 60);
      $resultado[mb_strtolower($nome)] = ['nome' => $nome, 'detalhe' => $detalhe]; // a chave remove nomes repetidos
    }
    return array_slice(array_values($resultado), 0, 10);
  }

  /** GET (ou POST com JSON, para o GraphQL do AniList) e devolve a resposta decodificada. */
  private static function get(string $url, ?array $postJson = null): array {
    $ch = curl_init($url);
    curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 8, CURLOPT_USERAGENT => 'EntreFans/1.0']);
    if ($postJson) {
      curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($postJson));
      curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    }
    $resp = curl_exec($ch);
    curl_close($ch);
    if (!$resp) throw new Exception("Falha ao acessar $url");
    return json_decode($resp, true) ?: [];
  }
}
