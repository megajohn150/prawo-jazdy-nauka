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
print(`Powtórki i działy: ${bledy ? bledy + ' błędów' : 'OK'}`);
if (bledy) quit(1);
