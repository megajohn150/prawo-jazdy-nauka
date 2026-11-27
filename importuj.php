<?php
// Import oficjalnej bazy pytań ministerstwa (xlsx + multimedia) dla kategorii B.
// Użycie: php importuj.php <baza.xlsx> [folder_z_multimediami] [--konwertuj]
// --konwertuj: filmy .wmv zamienia na .mp4 przez ffmpeg (jeśli jest zainstalowany).
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }

function normuj(string $s): string
{
    $s = mb_strtolower(trim($s));
    $s = strtr($s, ['ą' => 'a', 'ć' => 'c', 'ę' => 'e', 'ł' => 'l', 'ń' => 'n', 'ó' => 'o', 'ś' => 's', 'ź' => 'z', 'ż' => 'z']);
    return trim(preg_replace('/[^a-z0-9]+/', ' ', $s));
}

/** Zwraca wiersze pierwszego arkusza jako tablice [indeks kolumny => tekst]. */
function czytajXlsx(string $plik): array
{
    $zip = new ZipArchive();
    if ($zip->open($plik) !== true) throw new RuntimeException("Nie mogę otworzyć pliku xlsx: $plik");
    $teksty = [];
    if (($xml = $zip->getFromName('xl/sharedStrings.xml')) !== false) {
        $ss = simplexml_load_string($xml);
        foreach ($ss->si as $si) {
            // Tekst może być podzielony na fragmenty z formatowaniem (<r><t>).
            $t = isset($si->t) ? (string) $si->t : '';
            foreach ($si->r as $r) $t .= (string) $r->t;
            $teksty[] = $t;
        }
    }
    $arkusz = 'xl/worksheets/sheet1.xml';
    if (($wb = $zip->getFromName('xl/workbook.xml')) !== false && ($rels = $zip->getFromName('xl/_rels/workbook.xml.rels')) !== false) {
        $w = simplexml_load_string($wb);
        $w->registerXPathNamespace('m', 'http://schemas.openxmlformats.org/spreadsheetml/2006/main');
        $pierwszy = $w->xpath('//m:sheets/m:sheet')[0] ?? null;
        if ($pierwszy) {
            $rid = (string) $pierwszy->attributes('http://schemas.openxmlformats.org/officeDocument/2006/relationships')['id'];
            foreach (simplexml_load_string($rels)->Relationship as $r)
                if ((string) $r['Id'] === $rid) $arkusz = 'xl/' . ltrim(preg_replace('#^/?xl/#', '', (string) $r['Target']), '/');
        }
    }
    $xml = $zip->getFromName($arkusz);
    $zip->close();
    if ($xml === false) throw new RuntimeException('Brak arkusza w pliku xlsx.');
    $wiersze = [];
    $r = new XMLReader();
    $r->XML($xml);
    $wiersz = null; $kol = 0; $typ = ''; $wart = '';
    while ($r->read()) {
        if ($r->nodeType === XMLReader::ELEMENT && $r->name === 'row') $wiersz = [];
        elseif ($r->nodeType === XMLReader::ELEMENT && $r->name === 'c') {
            $ref = $r->getAttribute('r') ?? '';
            preg_match('/^[A-Z]+/', $ref, $m);
            $kol = 0;
            foreach (str_split($m[0] ?? 'A') as $ch) $kol = $kol * 26 + ord($ch) - 64;
            $kol--; $typ = $r->getAttribute('t') ?? ''; $wart = '';
            if ($r->isEmptyElement) $wiersz[$kol] = '';
        } elseif ($r->nodeType === XMLReader::ELEMENT && ($r->name === 'v' || $r->name === 't')) {
            $wart .= $r->readString();
        } elseif ($r->nodeType === XMLReader::END_ELEMENT && $r->name === 'c') {
            $wiersz[$kol] = $typ === 's' ? ($teksty[(int) $wart] ?? '') : $wart;
        } elseif ($r->nodeType === XMLReader::END_ELEMENT && $r->name === 'row') {
            $wiersze[] = $wiersz;
        }
    }
    return $wiersze;
}

function indeksMediow(?string $folder): array
{
    if (!$folder) return [];
    if (!is_dir($folder)) throw new RuntimeException("Nie ma folderu z multimediami: $folder");
    $idx = [];
    $it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($folder, FilesystemIterator::SKIP_DOTS));
    foreach ($it as $f) if ($f->isFile()) $idx[mb_strtolower($f->getFilename())] = $f->getPathname();
    return $idx;
}

function importuj(string $xlsx, ?string $mediaZrodlo, string $cel, bool $konwertuj = false): array
{
    $wiersze = czytajXlsx($xlsx);
    // Nagłówek: pierwszy wiersz z kolumną „Pytanie”. Kolumny szukamy po nazwie, bo ich kolejność bywa różna.
    $naglowek = null;
    foreach ($wiersze as $i => $w) if (in_array('pytanie', array_map('normuj', $w), true)) { $naglowek = $i; break; }
    if ($naglowek === null) throw new RuntimeException('Nie znalazłem wiersza nagłówka z kolumną „Pytanie”.');
    $k = [];
    foreach ($wiersze[$naglowek] as $kol => $nazwa) {
        $n = normuj($nazwa);
        $mapa = ['pytanie' => 'pytanie', 'odpowiedz a' => 'a', 'odpowiedz b' => 'b', 'odpowiedz c' => 'c', 'media' => 'media'];
        if (isset($mapa[$n]) && !isset($k[$mapa[$n]])) $k[$mapa[$n]] = $kol;
        // Numer pytania jest stały między wydaniami bazy; „Lp.” tylko gdy go brak.
        elseif ($n === 'numer pytania' || $n === 'nr pytania') $k['nr'] = $kol;
        elseif ($n === 'lp' && !isset($k['nr'])) $k['nr'] = $kol;
        elseif (!isset($k['poprawna']) && str_starts_with($n, 'poprawna')) $k['poprawna'] = $kol;
        elseif (!isset($k['punkty']) && str_contains($n, 'punkt')) $k['punkty'] = $kol;
        elseif (!isset($k['kategorie']) && str_starts_with($n, 'kategori')) $k['kategorie'] = $kol;
        elseif (!isset($k['zakres']) && str_starts_with($n, 'zakres')) $k['zakres'] = $kol;
    }
    foreach (['pytanie', 'poprawna', 'kategorie'] as $wym)
        if (!isset($k[$wym])) throw new RuntimeException("Brak kolumny „$wym” w nagłówku. Znalezione: " . implode(' | ', $wiersze[$naglowek]));

    $media = indeksMediow($mediaZrodlo);
    $celMedia = "$cel/media";
    if (!is_dir($celMedia)) mkdir($celMedia, 0755, true);
    $ffmpeg = $konwertuj ? trim((string) shell_exec('command -v ffmpeg')) : '';
    $pyt = []; $pominiete = []; $skopiowane = 0; $wmv = 0;
    $pomin = function (string $powod) use (&$pominiete) { $pominiete[$powod] = ($pominiete[$powod] ?? 0) + 1; };

    foreach (array_slice($wiersze, $naglowek + 1, null, true) as $nrWiersza => $w) {
        $tekst = trim($w[$k['pytanie']] ?? '');
        if ($tekst === '') continue;
        $kat = preg_split('/[\s,;]+/', strtoupper(trim($w[$k['kategorie']] ?? '')), -1, PREG_SPLIT_NO_EMPTY);
        if (!in_array('B', $kat, true)) { $pomin('inna kategoria'); continue; }
        $odp = strtoupper(trim($w[$k['poprawna']] ?? ''));
        $nr = trim($w[$k['nr'] ?? -1] ?? '') ?: (string) ($nrWiersza + 1);
        $q = ['id' => 'o-' . preg_replace('/[^\w-]/', '', $nr), 'q' => $tekst];
        if (in_array($odp, ['T', 'N', 'TAK', 'NIE'], true)) { $q['t'] = 'tn'; $q['a'] = $odp[0] === 'T'; }
        elseif (in_array($odp, ['A', 'B', 'C'], true) && isset($k['a'], $k['b'], $k['c']) && trim($w[$k['c']] ?? '') !== '') {
            $q['t'] = 'abc'; $q['o'] = [trim($w[$k['a']] ?? ''), trim($w[$k['b']] ?? ''), trim($w[$k['c']] ?? '')]; $q['ok'] = ord($odp) - 65;
        } else { $pomin('nieznany format odpowiedzi (np. test percepcji ryzyka)'); continue; }
        $q['p'] = max(1, min(3, (int) ($w[$k['punkty'] ?? -1] ?? 1) ?: 1));
        if (isset($k['zakres'])) $q['zakres'] = trim($w[$k['zakres']] ?? '');

        $plikMedia = trim($w[$k['media'] ?? -1] ?? '');
        if ($plikMedia !== '') {
            $nazwa = basename(str_replace('\\', '/', $plikMedia));
            $baza = pathinfo($nazwa, PATHINFO_FILENAME);
            // Film bywa w innym formacie niż w arkuszu (np. .wmv w xlsx, .mp4 w paczce) – wybierz to, co gra w przeglądarce.
            $zrodlo = $juz = null;
            $kandydaci = ["$baza.mp4", "$baza.webm", $nazwa, "$baza.jpg", "$baza.png", "$baza.wmv"];
            foreach ($kandydaci as $kand)
                if (isset($media[mb_strtolower($kand)])) { $zrodlo = $media[mb_strtolower($kand)]; break; }
            foreach ($kandydaci as $kand) if (!$juz && is_file("$celMedia/$kand")) $juz = $kand;
            // Gotowy plik z wcześniejszego importu (np. film już zamieniony na MP4) wygrywa z surowym WMV.
            if ($juz && !preg_match('/\.wmv$/i', $juz)) $zrodlo = null;
            if ($zrodlo) {
                $docelowa = basename($zrodlo);
                if ($ffmpeg && preg_match('/\.wmv$/i', $docelowa)) {
                    $mp4 = "$baza.mp4";
                    if (!is_file("$celMedia/$mp4")) exec(escapeshellarg($ffmpeg) . ' -loglevel error -y -i ' . escapeshellarg($zrodlo) . ' -c:v libx264 -pix_fmt yuv420p -an ' . escapeshellarg("$celMedia/$mp4"));
                    if (is_file("$celMedia/$mp4")) $docelowa = $mp4;
                }
                if (!is_file("$celMedia/$docelowa")) { copy($zrodlo, "$celMedia/$docelowa"); $skopiowane++; }
                $q['m'] = $docelowa;
            } elseif ($juz) {
                $q['m'] = $juz; // skopiowane przy wcześniejszym imporcie
            } else { $pomin('brak pliku multimediów'); continue; }
            if (preg_match('/\.wmv$/i', $q['m'])) $wmv++;
        }
        $pyt[] = $q;
    }
    $info = ['plik' => basename($xlsx), 'data' => time() * 1000, 'liczba' => count($pyt)];
    $js = "// Wygenerowane przez importuj.php – nie edytuj ręcznie.\nwindow.OFICJALNE = " . json_encode($pyt, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE) . ";\nwindow.OFICJALNE_INFO = " . json_encode($info, JSON_UNESCAPED_UNICODE) . ";\n";
    file_put_contents("$cel/pytania.js.tmp", $js);
    rename("$cel/pytania.js.tmp", "$cel/pytania.js");
    return ['pytania' => count($pyt), 'tn' => count(array_filter($pyt, fn($q) => $q['t'] === 'tn')), 'pominiete' => $pominiete, 'skopiowane' => $skopiowane, 'wmv' => $wmv, 'kolumny' => $k];
}

if (realpath($argv[0] ?? '') === realpath(__FILE__)) {
    $arg = array_values(array_filter(array_slice($argv, 1), fn($a) => $a !== '--konwertuj'));
    if (!$arg) { fwrite(STDERR, "Użycie: php importuj.php <baza.xlsx> [folder_z_multimediami] [--konwertuj]\n"); exit(1); }
    try {
        $w = importuj($arg[0], $arg[1] ?? null, __DIR__ . '/oficjalne', in_array('--konwertuj', $argv, true));
    } catch (Throwable $e) { fwrite(STDERR, 'Błąd: ' . $e->getMessage() . "\n"); exit(1); }
    echo "Zaimportowano {$w['pytania']} pytań kat. B (podstawowe: {$w['tn']}, specjalistyczne: " . ($w['pytania'] - $w['tn']) . ").\n";
    echo "Skopiowano multimediów: {$w['skopiowane']}.\n";
    foreach ($w['pominiete'] as $powod => $ile) echo "Pominięto ($powod): $ile\n";
    if ($w['wmv']) echo "Uwaga: {$w['wmv']} filmów w formacie WMV nie zagra w przeglądarce. Zainstaluj ffmpeg (brew install ffmpeg) i uruchom ponownie z --konwertuj.\n";
    if (!isset($arg[1])) echo "Nie podano folderu z multimediami – pytania ze zdjęciem lub filmem zostały pominięte.\n";
}
