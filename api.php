<?php
// Host chroni przed DNS rebinding, własny nagłówek przed zapisem z obcych stron.
$post = $_SERVER['REQUEST_METHOD'] === 'POST';
// PJ_HOSTY: dodatkowe adresy po przecinku, gdy aplikacja działa na serwerze w sieci (np. serwer.local:8005).
$hosty = array_merge(['127.0.0.1:8005', 'localhost:8005'], array_filter(explode(',', getenv('PJ_HOSTY') ?: '')));
if (!in_array($_SERVER['HTTP_HOST'] ?? '', $hosty, true)
    || ($post && ($_SERVER['HTTP_X_PJ'] ?? '') !== '1')) { http_response_code(403); exit; }

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$plik = __DIR__ . '/dane/postep.json';
if (!$post) { is_file($plik) ? readfile($plik) : print 'null'; exit; }
$surowe = file_get_contents('php://input');
if (!is_array(json_decode($surowe, true))) { http_response_code(400); exit('{"blad":"Nieprawidłowy JSON"}'); }
// Zapis przez plik tymczasowy: przerwany zapis nie zniszczy postępu. Surowy tekst, bo PHP zamieniłby {} na [].
if (file_put_contents("$plik.tmp", $surowe) === false || !rename("$plik.tmp", $plik)) { http_response_code(500); exit('{"blad":"Nie udało się zapisać"}'); }
echo '{"ok":true}';
