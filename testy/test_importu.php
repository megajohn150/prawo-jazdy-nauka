<?php
// Test importera na sztucznym pliku xlsx o budowie podobnej do bazy ministerstwa.
// Uruchom: /Applications/XAMPP/xamppfiles/bin/php testy/test_importu.php
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require __DIR__ . '/../importuj.php';

$tmp = sys_get_temp_dir() . '/pj_test_' . bin2hex(random_bytes(4));
mkdir("$tmp/media/podfolder", 0700, true);
mkdir("$tmp/cel", 0700, true);
file_put_contents("$tmp/media/img1.jpg", 'jpg');
file_put_contents("$tmp/media/podfolder/film1.mp4", 'mp4');

$wspolne = ['Pytanie', 'Czy wolno?', 'Kategorie', 'A,B,C'];
$wiersze = [
  ['Lp.', 'Numer pytania', 0, 'Odpowiedź A', 'Odpowiedź B', 'Odpowiedź C', 'Pytanie ENG', 'Poprawna odp', 'Media', 'Zakres struktury', 'Liczba punktów', 2],
  ['1', '101', 1, '', '', '', 'Is it allowed?', 'T', 'img1.jpg', 'PODSTAWOWY', '3', 3],
  ['2', '102', 'Które zdanie?', 'x', 'y', 'z', 'Which?', 'B', 'film1.wmv', 'SPECJALISTYCZNY', '2', 'B'],
  ['3', '103', 'Tylko C', '', '', '', '', 'N', '', 'PODSTAWOWY', '1', 'C,D'],
  ['4', '104', 'Brak pliku', '', '', '', '', 'T', 'brak.jpg', 'PODSTAWOWY', '1', 'B'],
  ['5', '105', 'Percepcja ryzyka', '', '', '', '', 'klik', 'img1.jpg', 'PODSTAWOWY', '3', 'B'],
  ['6', '106', 'Bez mediów <b>&</b>', '', '', '', '', 'N', '', 'PODSTAWOWY', '1', 'B, T'],
];
$kol = fn($i) => chr(65 + $i);
$xml = '<?xml version="1.0"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>';
foreach ($wiersze as $r => $w) {
  $xml .= '<row r="' . ($r + 1) . '">';
  foreach ($w as $c => $v) {
    $ref = $kol($c) . ($r + 1);
    if (is_int($v)) $xml .= "<c r=\"$ref\" t=\"s\"><v>$v</v></c>";
    elseif ($v === '') continue; // puste komórki w xlsx często nie istnieją
    elseif (is_numeric($v)) $xml .= "<c r=\"$ref\"><v>$v</v></c>";
    else $xml .= "<c r=\"$ref\" t=\"inlineStr\"><is><t>" . htmlspecialchars($v) . '</t></is></c>';
  }
  $xml .= '</row>';
}
$xml .= '</sheetData></worksheet>';
$ss = '<?xml version="1.0"?><sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">';
foreach ($wspolne as $i => $t) $ss .= $i === 1 ? '<si><r><t>Czy </t></r><r><t>wolno?</t></r></si>' : '<si><t>' . htmlspecialchars($t) . '</t></si>';
$ss .= '</sst>';
$zip = new ZipArchive();
$zip->open("$tmp/baza.xlsx", ZipArchive::CREATE);
$zip->addFromString('xl/sharedStrings.xml', $ss);
$zip->addFromString('xl/workbook.xml', '<?xml version="1.0"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Baza" sheetId="1" r:id="rId7"/></sheets></workbook>');
$zip->addFromString('xl/_rels/workbook.xml.rels', '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId7" Type="worksheet" Target="worksheets/baza.xml"/></Relationships>');
$zip->addFromString('xl/worksheets/baza.xml', $xml);
$zip->close();

$bledy = 0;
$spr = function ($war, $opis) use (&$bledy) { echo ($war ? 'OK  ' : 'BŁĄD') . " $opis\n"; if (!$war) $bledy++; };
$w = importuj("$tmp/baza.xlsx", "$tmp/media", "$tmp/cel");
$js = file_get_contents("$tmp/cel/pytania.js");
preg_match('/window\.OFICJALNE = (.*);\nwindow/s', $js, $m);
$p = array_column(json_decode($m[1], true), null, 'id');
$spr(count($p) === 3, 'trzy pytania kat. B zaimportowane (' . implode(',', array_keys($p)) . ')');
$spr(($p['o-101']['t'] ?? '') === 'tn' && $p['o-101']['a'] === true && $p['o-101']['p'] === 3 && $p['o-101']['q'] === 'Czy wolno?', 'TAK/NIE z pytaniem ze współdzielonego tekstu w kilku fragmentach');
$spr(($p['o-101']['m'] ?? '') === 'img1.jpg' && is_file("$tmp/cel/media/img1.jpg"), 'zdjęcie skopiowane');
$spr(($p['o-102']['t'] ?? '') === 'abc' && $p['o-102']['ok'] === 1 && $p['o-102']['o'] === ['x', 'y', 'z'] && $p['o-102']['p'] === 2, 'pytanie ABC z poprawną B');
$spr(($p['o-102']['m'] ?? '') === 'film1.mp4' && is_file("$tmp/cel/media/film1.mp4"), 'zamiast .wmv wybrany .mp4 z podfolderu');
$spr(($p['o-106']['a'] ?? null) === false && !isset($p['o-106']['m']) && $p['o-106']['q'] === 'Bez mediów <b>&</b>', 'pytanie bez multimediów, tekst bez zmian');
$spr(($w['pominiete']['inna kategoria'] ?? 0) === 1 && ($w['pominiete']['brak pliku multimediów'] ?? 0) === 1 && count($w['pominiete']) === 3, 'pominięte: kategoria, brak pliku, nieznany format');
$spr(!isset($p['o-101']['nieistnieje']) && isset($w['kolumny']['media']) && $w['kolumny']['pytanie'] === 2, 'kolumny znalezione po nazwach (kolumna ENG zignorowana)');
// Ponowny import bez folderu multimediów korzysta z już skopiowanych plików.
$w2 = importuj("$tmp/baza.xlsx", null, "$tmp/cel");
$spr($w2['pytania'] === 3, 'ponowny import bez folderu multimediów');

// Konwersja WMV → MP4 (tylko gdy jest ffmpeg).
$ff = trim((string) shell_exec('command -v ffmpeg'));
if ($ff) {
  exec(escapeshellarg($ff) . ' -loglevel error -y -f lavfi -i testsrc=duration=1:size=160x120:rate=10 ' . escapeshellarg("$tmp/media/film1.wmv"));
  unlink("$tmp/media/podfolder/film1.mp4"); unlink("$tmp/cel/media/film1.mp4");
  $w3 = importuj("$tmp/baza.xlsx", "$tmp/media", "$tmp/cel", true);
  $js = file_get_contents("$tmp/cel/pytania.js");
  $spr(str_contains($js, '"m":"film1.mp4"') && filesize("$tmp/cel/media/film1.mp4") > 1000 && $w3['wmv'] === 0, 'film WMV przekonwertowany do MP4');
  unlink("$tmp/media/film1.wmv"); touch("$tmp/media/podfolder/film1.mp4");
} else echo "--   pominięto test konwersji (brak ffmpeg)\n";

array_map('unlink', glob("$tmp/cel/media/*")); rmdir("$tmp/cel/media"); unlink("$tmp/cel/pytania.js"); rmdir("$tmp/cel");
unlink("$tmp/media/podfolder/film1.mp4"); rmdir("$tmp/media/podfolder"); unlink("$tmp/media/img1.jpg"); rmdir("$tmp/media"); unlink("$tmp/baza.xlsx"); rmdir($tmp);
echo $bledy ? "\n$bledy błędów\n" : "\nWszystko OK\n";
exit($bledy ? 1 : 0);
