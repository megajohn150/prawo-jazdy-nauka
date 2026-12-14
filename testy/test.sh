#!/bin/bash
# Sprawdza spójność banku pytań, znaków i lekcji oraz importer. Uruchom: ./testy/test.sh
cd "$(dirname "$0")/.." || exit 1
set -o pipefail
JSC=${JSC:-/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc}
PHP=${PHP:-/Applications/XAMPP/xamppfiles/bin/php}
$JSC dane/znaki.js dane/sceny.js dane/pytania1.js dane/pytania2.js dane/lekcje.js -e '
let bledy = 0;
const spr = (war, opis) => { if (!war) { print("BŁĄD " + opis); bledy++; } };
const ids = new Set();
for (const q of PYTANIA) {
  spr(!ids.has(q.id), "powtórzony identyfikator " + q.id); ids.add(q.id);
  spr([1, 2, 3].includes(q.p), q.id + ": punkty 1–3");
  spr(q.q && q.q.trim().endsWith("?") || q.q.trim().endsWith(":"), q.id + ": pytanie kończy się ? lub :");
  spr(q.w && q.w.length > 10, q.id + ": wyjaśnienie");
  if (q.t === "tn") spr(typeof q.a === "boolean", q.id + ": odpowiedź TAK/NIE");
  else spr(q.t === "abc" && q.o.length === 3 && new Set(q.o).size === 3 && q.o.every(o => o.trim()), q.id + ": trzy różne odpowiedzi");
  if (q.z) spr(ZNAK[q.z], q.id + ": znak " + q.z + " istnieje");
  if (q.sc) { spr(rysujScene(q.sc).startsWith("<svg"), q.id + ": scena się rysuje"); spr(q.sc.auta.some(a => a.ty), q.id + ": w scenie jest Twój samochód"); }
}
for (const z of ZNAKI) spr(rysujZnak(z.kod).includes("<svg") && z.nazwa && z.opis, "znak " + z.kod);
for (const l of LEKCJE) for (const m of l.html.matchAll(/\[\[([A-Z]-[\w]+)\]\]/g)) spr(ZNAK[m[1]], "lekcja " + l.id + ": znak " + m[1]);
for (const d of DZIALY) spr(ZNAK[d.emblemat] || d.emblemat === "pomoc", "emblemat działu " + d.id);
const ile = (t, p) => PYTANIA.filter(q => q.t === t && q.p === p).length;
for (const [t, sklad] of [["tn", { 3: 10, 2: 6, 1: 4 }], ["abc", { 3: 6, 2: 4, 1: 2 }]]) for (const p in sklad) spr(ile(t, +p) >= sklad[p] * 2, `za mało pytań ${t} za ${p} pkt`);
print(`${PYTANIA.length} pytań, ${ZNAKI.length} znaków, ${LEKCJE.length} lekcji: ${bledy ? bledy + " błędów" : "OK"}`);
if (bledy) quit(1);
' || exit 1
$JSC dane/pytania1.js dane/pytania2.js js/logika.js testy/test_logiki.js || exit 1
$JSC dane/znaki.js dane/sceny.js dane/pytania1.js dane/pytania2.js dane/lekcje.js -e 'checkSyntax("js/app.js")' && echo "js/app.js: składnia OK" || exit 1
$PHP -l api.php >/dev/null && $PHP -l importuj.php >/dev/null && echo "PHP: składnia OK" || exit 1
$PHP testy/test_importu.php | tail -1 || exit 1
# router.php: fragmenty filmów (Range), bez których Safari ich nie odtwarza; serwer w osobnym folderze tymczasowym
T=$(mktemp -d); mkdir -p "$T/oficjalne/media"; cp router.php "$T/"; printf 0123456789 > "$T/oficjalne/media/t.mp4"
$PHP -S 127.0.0.1:8099 -t "$T" "$T/router.php" >/dev/null 2>&1 & S=$!; sleep 1
r() { curl -s ${1:+-H "Range: $1"} -w ' %{http_code}' http://127.0.0.1:8099/oficjalne/media/t.mp4; }
W="$(r bytes=2-4)|$(r bytes=-3)|$(r bytes=7-)|$(r bytes=20-)|$(r)"
kill $S; wait $S 2>/dev/null; rm -rf "$T"
[ "$W" = "234 206|789 206|789 206| 416|0123456789 200" ] && echo "Router (Range): OK" || { echo "BŁĄD router: $W"; exit 1; }
