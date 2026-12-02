<?php
// Localização aproximada (~1 km). A API só devolve cidade e faixa de distância.
// Cidades vêm do OpenStreetMap (Nominatim).
class LocalizacaoService {
  const FAIXAS = [
    2 => 'a menos de 2 km',
    5 => 'a 2–5 km',
    10 => 'a 5–10 km',
    25 => 'a 10–25 km',
    50 => 'a 25–50 km',
    100 => 'a 50–100 km',
  ];
  const RAIOS = [5, 10, 25, 50, 100];

  // km -> texto ("a 2–5 km"), nunca o número exato
  public static function faixa($km): ?string {
    if ($km === null) return null;
    foreach (self::FAIXAS as $max => $texto) {
      if ($km < $max) return $texto;
    }
    return 'a mais de 100 km';
  }

  // Distância em km (fórmula de Haversine). Parâmetros: lat, lat, lng de quem consulta.
  public static function sqlDistancia(): string {
    return "6371 * 2 * ASIN(SQRT(POW(SIN(RADIANS(u.lat_aprox - ?) / 2), 2)
            + COS(RADIANS(?)) * COS(RADIANS(u.lat_aprox)) * POW(SIN(RADIANS(u.lng_aprox - ?) / 2), 2)))";
  }

  // [lat, lng] do usuário (null se não definiu)
  public static function posicao(?int $usuario): array {
    $r = $usuario ? q('SELECT lat_aprox, lng_aprox FROM usuarios WHERE id = ?', [$usuario])->fetch() : null;
    return [$r['lat_aprox'] ?? null, $r['lng_aprox'] ?? null];
  }

  // Chamada à API do OpenStreetMap
  private static function nominatim(string $rota, array $params): array {
    $params += ['format' => 'jsonv2', 'addressdetails' => 1, 'countrycodes' => 'br'];
    $ch = curl_init("https://nominatim.openstreetmap.org/$rota?" . http_build_query($params));
    curl_setopt_array($ch, [
      CURLOPT_RETURNTRANSFER => true,
      CURLOPT_TIMEOUT => 10,
      CURLOPT_USERAGENT => 'EntreFans/1.0 (trabalho academico)',
    ]);
    $resp = curl_exec($ch);
    curl_close($ch);
    if (!$resp) fail('Não foi possível consultar o mapa agora. Tente de novo.', 502);
    return json_decode($resp, true) ?: [];
  }

  // [cidade, UF] a partir do endereço do Nominatim
  private static function cidadeUf(array $end): ?array {
    $cidade = $end['city'] ?? $end['town'] ?? $end['municipality'] ?? $end['village'] ?? null;
    $iso = $end['ISO3166-2-lvl4'] ?? ''; // ex.: "BR-RS"
    return $cidade && str_starts_with($iso, 'BR-') ? [$cidade, substr($iso, 3, 2)] : null;
  }

  // Busca por nome: "Canoas" -> [{nome, uf, lat, lng}]
  public static function buscarCidades(string $nome): array {
    $lista = [];
    foreach (self::nominatim('search', ['q' => $nome, 'featureType' => 'city', 'limit' => 6]) as $r) {
      $c = self::cidadeUf($r['address'] ?? []);
      if ($c) $lista["$c[0]-$c[1]"] = ['nome' => $c[0], 'uf' => $c[1], 'lat' => (float)$r['lat'], 'lng' => (float)$r['lon']];
    }
    return array_values($lista);
  }

  // Arredonda o ponto, descobre a cidade e grava
  public static function salvar(int $usuario, float $lat, float $lng): void {
    if ($lat < -90 || $lat > 90 || $lng < -180 || $lng > 180) fail('Coordenadas inválidas.');
    $lat = round($lat, 2); // 0,01 grau ≈ 1 km: o ponto exato é descartado
    $lng = round($lng, 2);

    $c = self::cidadeUf(self::nominatim('reverse', ['lat' => $lat, 'lon' => $lng, 'zoom' => 10])['address'] ?? []);
    if (!$c) fail('Não encontramos uma cidade brasileira nessa localização.');
    q('UPDATE usuarios SET lat_aprox = ?, lng_aprox = ?, cidade = ?, uf = ? WHERE id = ?', [$lat, $lng, $c[0], $c[1], $usuario]);
  }
}
