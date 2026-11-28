'use strict';
// Czysta logika bez DOM (sprawdzana w testy/test.sh): powtórki i działy bazy oficjalnej.

// ---- powtórki ----
// Wpis postępu: [dobre, złe, ostatnia dobra?, kiedy, dobre z rzędu]. Starsze wpisy nie mają piątego pola.
const DOBA = 864e5;
const ODSTEPY = [1, 3, 7, 21]; // dni do powtórki po 1, 2, 3 i 4+ dobrych z rzędu
const zRzedu = s => s ? s[4] ?? (s[2] ? 1 : 0) : 0;
const opanowane = s => zRzedu(s) >= 2;
const doPoprawy = s => !!s && s[1] > 0 && !opanowane(s);
function poOdpowiedzi(s = [0, 0, 0, 0], ok, teraz) {
  return [s[0] + (ok ? 1 : 0), s[1] + (ok ? 0 : 1), ok ? 1 : 0, teraz, ok ? zRzedu(s) + 1 : 0];
}
// Mniejsza liczba = wcześniej w serii: błędne, potem zaległe powtórki, nowe, na końcu te, na które jeszcze czas.
function kolejnosc(s, teraz) {
  if (!s) return 2;
  const n = zRzedu(s);
  if (!n) return 0;
  const termin = s[3] + ODSTEPY[Math.min(n, ODSTEPY.length) - 1] * DOBA;
  // Ułamek porządkuje w obrębie grupy: bliższy (starszy) termin idzie pierwszy.
  return (termin <= teraz ? 1 : 3) + Math.min(termin / 1e14, .99);
}

// ---- gotowość do egzaminu ----
// Dni od dziś do daty 'RRRR-MM-DD' (czas lokalny); zaokrąglenie znosi zmianę czasu.
function dniDo(data, teraz) {
  const d = new Date(teraz); d.setHours(0, 0, 0, 0);
  return Math.round((new Date(data + 'T00:00') - d) / DOBA);
}
// Gotowość: min. 80% bazy przerobione i 3 ostatnie egzaminy zdane.
function gotowosc(widziane, ile, egzaminy, prog) {
  const ost = egzaminy.slice(-5), pokrycie = ile ? Math.floor(100 * widziane / ile) : 0;
  const zdane = ost.filter(e => e.pkt >= prog).length;
  const braki = [];
  if (pokrycie < 80) braki.push('przerób co najmniej 80% bazy');
  if (egzaminy.length < 3 || egzaminy.slice(-3).some(e => e.pkt < prog)) braki.push('zdaj 3 egzaminy próbne z rzędu');
  return { pokrycie, zdane, ostatnich: ost.length, braki };
}

// ---- wyszukiwarka znaków ----
// Bez wielkości liter i polskich znaków („ł” nie rozkłada się przez NFD).
const uprosc = t => t.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
// Kod pasuje od początku, także bez myślnika („a7”); nazwa w dowolnym miejscu.
function pasujeZnak(z, szukane) {
  const s = uprosc(szukane), kod = uprosc(z.kod);
  return !s || kod.startsWith(s) || kod.replace('-', '').startsWith(s) || uprosc(z.nazwa).includes(s);
}

// ---- kopia postępu ----
// Plik z zewnątrz trafia do HTML i na dysk, więc przyjmujemy tylko dokładny kształt postępu.
function poprawnyPostep(x) {
  const obiekt = o => !!o && typeof o === 'object' && !Array.isArray(o);
  const liczby = a => Array.isArray(a) && a.every(Number.isFinite);
  const slownik = (o, ok) => o === undefined || obiekt(o) && Object.values(o).every(ok);
  const odpowiedz = o => Array.isArray(o) && typeof o[0] === 'string' && (o[1] === null || Number.isFinite(o[1])) && liczby([o[2], o[3], o[5]])
    && Array.isArray(o[4]) && o[4].every(t => typeof t === 'string');
  return obiekt(x) && obiekt(x.pyt) && Array.isArray(x.egz) && slownik(x.pyt, liczby) && slownik(x.znaki, liczby) && slownik(x.trudne, v => v === 1)
    && x.egz.every(e => obiekt(e) && liczby([e.data, e.pkt]) && Array.isArray(e.odp) && e.odp.every(odpowiedz))
    && (x.egzData === undefined || x.egzData === '' || /^\d{4}-\d\d-\d\d$/.test(x.egzData));
}

// ---- działy bazy oficjalnej ----
// Baza ministerstwa nie ma działów, więc zgadujemy po treści. Wygrywa pierwsza pasująca reguła.
const REGULY = [
  ['pomoc', /wypadk[ua] |wypadkiem|uczestnicząc w wypadku|uczestnik(iem)? wypadku|poszkodowan|rann(y|ego|ych|ymi)\b|pierwsz(ej|ą) pomoc|resuscyt|oddech|krwot|krwaw|oparze|nieprzytomn|przytomno|złamani|apteczk|pogotowi|ofierze|opatrun/],
  ['kierowca', /alkohol|nietrzeźw|po użyciu|narkot|amfetamin|środk\S+ (odurz|działając)|leku|leki\b|lekarz|prawo jazdy|prawa jazdy|punkt(y|ów) karn|dokument|dowód rejestr|ubezpiecz|badani\S+ (lekar|techniczn)|telefon|starost|zmęcz|senno|okres\S* próbn|mandat/],
  ['technika', /hamulc|hamowani|opon|bieżnik|\babs\b|\besp\b|poślizg|silnik|akumulator|lampk\S+ kontroln|kontrolk|pas(y|ów|ami)? bezpieczeństwa|zagłówek|zagłówk|poduszk\S+ (powietrz|gazow)|fotel|ładunek|ładunk|przyczep|holowa|holując|lusterk|wycieracz|płyn|zużyci\S* paliwa|\basr\b|sprzęg|kierownic|ekonomiczn|ekojazd|\bbieg(u|i|ów)?\b|obowiązkowe wyposażenie|droga zatrzymania|przewo(zić|żenia|żąc)/],
  ['postoj', /postój|postoju|zaparkow|parkowa|zatrzymać (się|pojazd) .*(minut|poboczu|chodniku|jezdni)|wysadzić pasażera/],
  ['uczestnicy', /pieszy|pieszego|pieszym|pieszych|rower|hulajnog|tramwaj|pojazd\S* szynow|przejazd\S* (kolejow|tramwajow|dla rower)|przejazd z (zapor|półzapor)|pociąg|zapor|autobus|dzieci|urządzeni\S+ transportu|motorower|motocykl|zwierz/],
  ['manewry', /wyprzedz|wyprzedza|omija|omin|wymij|zawróc|zawraca|cofa|zmienić (zajmowany )?pas|zmianę pasa|zmiany pasa|kierunkowskaz|włącza\S* się do ruchu|pas(a|em|ie|ów)? ruchu|(prawy|lewy) pas\b|pas na (prawy|lewy)|zmieniając pas/],
  ['pierwszenstwo', /pierwszeństw|ustąpi|skrzyżowani|rondo|ruchu okrężnym|uprzywilejowan|sygnaliz(ator|acj)|sygnał\S* (świetln|czerwon|zielon|żółt)|za sygnalizator/],
  ['manewry', /skręc|skręt|jechać (prosto|na wprost)/],
  ['drogi', /autostrad|ekspresow|świat(eł|ła|ło)|mgł|mgle|deszcz|śnieg|śnież|oblodz|gołoled|warunk\S+ atmosferycz|przejrzystości|tunel|sygnał\S* dźwiękow|awari|trójkąt/],
  ['predkosc', /prędkoś|km\/h|odstęp|droga hamowania/],
  ['znaki', /\bznak|tabliczk|linia|linie|strzałk|sygnalizacj|policjant|ostrzegan|informowan|oznakowan|oznaczon|elementy odblaskowe|krawęd/],
];
function dzialOficjalny(tekst) {
  const t = tekst.toLowerCase();
  const r = REGULY.find(([, re]) => re.test(t));
  return r ? r[0] : 'sytuacje';
}
