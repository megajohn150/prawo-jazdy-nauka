// Powtórki i działy. Uruchamiane przez test.sh.
let bledy = 0;
const spr = (war, opis) => { if (!war) { print('BŁĄD ' + opis); bledy++; } };
const t = 100 * DOBA;
const zle = poOdpowiedzi(undefined, false, t), raz = poOdpowiedzi(zle, true, t), dwa = poOdpowiedzi(raz, true, t);
spr(doPoprawy(zle) && doPoprawy(raz), 'jedna dobra nie usuwa z błędów');
spr(!doPoprawy(dwa) && opanowane(dwa), 'dwie dobre z rzędu = opanowane');
spr(!opanowane(poOdpowiedzi(dwa, false, t)), 'błąd zeruje serię');
spr(!opanowane([3, 0, 1, t]) && opanowane(poOdpowiedzi([3, 0, 1, t], true, t)), 'stary wpis liczy się jako 1 z rzędu');
spr(!doPoprawy([1, 0, 1, t]) && !doPoprawy(undefined), 'bez błędu nie ma czego poprawiać');
const w = (s, teraz) => kolejnosc(s, teraz);
spr(w(zle, t) < w(raz, t + 2 * DOBA) && w(raz, t + 2 * DOBA) < w(undefined, t) && w(undefined, t) < w(raz, t), 'błędne < zaległe < nowe < przed terminem');
spr(w(dwa, t + 2 * DOBA) > 3 && w(dwa, t + 4 * DOBA) < 2, 'odstęp rośnie z serią');
for (const [tekst, d] of [
  ['Czy możesz wyprzedzić samochód na przejeździe?', 'manewry'],
  ['Czy masz pierwszeństwo przed pojazdem nadjeżdżającym z lewej strony?', 'pierwszenstwo'],
  ['Czy wolno Ci zaparkować pojazd na poboczu?', 'postoj'],
  ['Jak zabezpieczysz krwawienie z rany?', 'pomoc'],
  ['Czy w tej sytuacji możesz używać świateł mijania?', 'drogi'],
  ['Czy w tej sytuacji masz obowiązek zatrzymać pojazd?', 'sytuacje'],
]) spr(dzialOficjalny(tekst) === d, tekst + ' → ' + dzialOficjalny(tekst));
for (const [id] of REGULY) spr(DZIALY.some(d => d.id === id), 'nieznany dział ' + id);
const dzis = new Date(2026, 2, 28, 15).getTime(); // przez zmianę czasu na letni
spr(dniDo('2026-03-28', dzis) === 0 && dniDo('2026-03-30', dzis) === 2 && dniDo('2026-03-27', dzis) === -1, 'dni do egzaminu');
const e = pkt => ({ pkt });
spr(!gotowosc(80, 100, [e(70), e(70), e(70)], 68).braki.length, 'gotowy');
spr(gotowosc(79, 100, [e(70), e(70), e(70)], 68).braki.length === 1, 'za małe pokrycie');
spr(gotowosc(100, 100, [e(70), e(70), e(60)], 68).braki.length === 1 && gotowosc(0, 100, [], 68).braki.length === 2, 'egzaminy i brak danych');
const a7 = { kod: 'A-7', nazwa: 'Ustąp pierwszeństwa' };
for (const s of ['', 'a-7', 'A7', 'ustap', 'PIERWSZEŃ']) spr(pasujeZnak(a7, s), 'szukanie: ' + s);
for (const s of ['b-7', '7', 'stop']) spr(!pasujeZnak(a7, s), 'nie powinno pasować: ' + s);
const kopia = () => ({ pyt: { a: [1, 0, 1, 5, 1] }, znaki: { 'A-7': [1, 0, 1] }, trudne: { a: 1 }, egzData: '2026-12-01', egz: [{ data: 1, pkt: 70, zrodlo: 'mix', odp: [['a', null, 0, 3, ['TAK', 'NIE'], 0]] }] });
spr(poprawnyPostep(kopia()) && poprawnyPostep({ czas: 1, pyt: {}, egz: [] }), 'dobra i stara kopia');
for (const [opis, psuj] of [
  ['brak pyt', k => delete k.pyt], ['HTML w punktach', k => k.egz[0].pkt = '<img>'], ['HTML w wadze', k => k.egz[0].odp[0][3] = '<img>'],
  ['zła data', k => k.egzData = '"><img>'], ['zły wpis pytania', k => k.pyt.a = 'x'], ['znaki jako null', k => k.znaki = null],
]) { const k = kopia(); psuj(k); spr(!poprawnyPostep(k), 'kopia: ' + opis); }
for (const x of [null, [], 'tekst', {}]) spr(!poprawnyPostep(x), 'kopia: ' + JSON.stringify(x));
print(`Powtórki i działy: ${bledy ? bledy + ' błędów' : 'OK'}`);
if (bledy) quit(1);
