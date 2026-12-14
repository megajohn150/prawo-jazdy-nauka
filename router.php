<?php
// Router dla php -S: wbudowany serwer nie obsługuje zapytań Range, a Safari bez nich nie odtwarza filmów.
// Obsługuje tylko fragmenty plików z oficjalne/media; wszystko inne idzie do php -S jak dotąd (return false).
$sciezka = rawurldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '');
if (!isset($_SERVER['HTTP_RANGE']) || !str_starts_with($sciezka, '/oficjalne/media/')) return false;
$plik = __DIR__ . '/oficjalne/media/' . basename($sciezka); // basename: nic spoza folderu
$typ = ['mp4' => 'video/mp4', 'jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg'][strtolower(pathinfo($plik, PATHINFO_EXTENSION))] ?? null;
if (!$typ || !is_file($plik) || !preg_match('/^bytes=(\d*)-(\d*)$/', $_SERVER['HTTP_RANGE'], $m) || $m[1] . $m[2] === '') return false;

$rozmiar = filesize($plik);
[$od, $do] = $m[1] === '' ? [max(0, $rozmiar - (int) $m[2]), $rozmiar - 1] // bytes=-N: ostatnie N bajtów
    : [(int) $m[1], $m[2] === '' ? $rozmiar - 1 : min((int) $m[2], $rozmiar - 1)];
if ($od > $do) { http_response_code(416); header("Content-Range: bytes */$rozmiar"); exit; }

http_response_code(206);
header("Content-Type: $typ");
header('Accept-Ranges: bytes');
header("Content-Range: bytes $od-$do/$rozmiar");
header('Content-Length: ' . ($do - $od + 1));
$f = fopen($plik, 'rb');
fseek($f, $od);
for ($zostalo = $do - $od + 1; $zostalo > 0 && ($kawalek = fread($f, min(65536, $zostalo))) !== false && $kawalek !== ''; $zostalo -= strlen($kawalek)) echo $kawalek;
fclose($f);
