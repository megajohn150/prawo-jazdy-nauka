// Znaki drogowe rysowane w SVG. Kształty i kolory jak w rozporządzeniu, piktogramy uproszczone.
const KOL = { czerwony: '#d2232a', zolty: '#f6c400', niebieski: '#1d4f9c', czarny: '#111', bialy: '#fff', szary: '#8a8f96' };

// Piktogramy w polu 100×100, środek 50,50. c = kolor rysunku.
const sz = (d, c, w = 9) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const wyp = (d, c) => `<path d="${d}" fill="${c}"/>`;
const grot = (x, y, kat, c, r = 16) => `<path d="M${-r * .9} ${r * .4} L0 ${-r} L${r * .9} ${r * .4}Z" fill="${c}" transform="translate(${x} ${y}) rotate(${kat})"/>`;
const tekst = (t, c, r = 42, y = 64, w = 700) => `<text x="50" y="${y}" text-anchor="middle" font-family="DIN Alternate, Arial Narrow, Arial, sans-serif" font-weight="${w}" font-size="${r}" fill="${c}">${t}</text>`;

const IKONY = {
  zakretP: c => sz('M38 92 V60 Q38 26 74 22', c, 12),
  zakretL: c => sz('M62 92 V60 Q62 26 26 22', c, 12),
  zakretyP: c => sz('M40 94 V74 Q40 56 58 50 Q74 44 70 26 L66 8', c, 11),
  zakretyL: c => sz('M60 94 V74 Q60 56 42 50 Q26 44 30 26 L34 8', c, 11),
  krzyz: c => sz('M50 8 V92 M10 52 H90', c, 13),
  podporzadkowane: c => sz('M50 6 V94', c, 16) + sz('M10 52 H90', c, 8),
  podporzadkowanaP: c => sz('M50 6 V94', c, 16) + sz('M50 52 H90', c, 8),
  podporzadkowanaL: c => sz('M50 6 V94', c, 16) + sz('M10 52 H50', c, 8),
  rondo: c => [0, 120, 240].map(k => `<g transform="rotate(${k} 50 50)">${sz('M22 40 A30 30 0 0 1 62 21', c, 9)}${grot(64, 22, 65, c, 11)}</g>`).join(''),
  zapora: c => `<rect x="10" y="34" width="80" height="34" fill="none" stroke="${c}" stroke-width="7"/>` + [27, 44, 61, 78].map(x => `<rect x="${x - 4}" y="34" width="8" height="34" fill="${c}"/>`).join('') + sz('M14 68 V94 M86 68 V94', c, 7),
  lokomotywa: c => wyp('M10 70 V40 H22 V24 H34 V40 H52 V28 H88 V70Z', c) + `<circle cx="28" cy="78" r="10" fill="${c}"/><circle cx="54" cy="78" r="10" fill="${c}"/><circle cx="78" cy="78" r="10" fill="${c}"/>` + `<rect x="60" y="34" width="20" height="14" fill="#fff"/>`,
  nierowna: c => sz('M6 72 Q22 40 38 72 Q54 40 70 72 Q82 52 94 72', c, 9),
  prog: c => wyp('M6 76 Q50 26 94 76Z', c),
  zwezenie: c => sz('M30 94 V64 L40 40 V6 M70 94 V64 L60 40 V6', c, 9),
  zwezenieP: c => sz('M30 94 V6 M70 94 V64 L58 40 V6', c, 9),
  roboty: c => `<circle cx="40" cy="16" r="9" fill="${c}"/>` + sz('M42 28 L50 56 M46 36 L66 40 L76 56 M50 56 L34 88 M50 56 L60 88', c, 8) + wyp('M70 92 Q84 66 98 92Z', c),
  slisko: c => auto(c, 0, -10, .7) + sz('M26 70 Q38 80 30 94 M50 70 Q62 80 54 94 M74 70 Q86 80 78 94', c, 6),
  pieszy: c => `<circle cx="56" cy="14" r="10" fill="${c}"/>` + sz('M53 30 L47 60 M51 37 L35 52 M51 37 L67 50 M47 60 L33 90 M47 60 L64 88', c, 10),
  pieszyZebra: c => IKONY.pieszy(c) + [14, 30, 70, 86].map(x => `<rect x="${x - 5}" y="88" width="10" height="8" fill="${c}"/>`).join(''),
  dzieci: c => `<circle cx="32" cy="22" r="9" fill="${c}"/><circle cx="70" cy="30" r="8" fill="${c}"/>` + sz('M30 36 L26 62 M28 44 L14 56 M28 44 L46 54 M26 62 L16 90 M26 62 L38 88', c, 8) + sz('M69 42 L66 64 M68 48 L50 56 M68 48 L80 58 M66 64 L58 90 M66 64 L76 90', c, 7),
  dwakierunki: c => sz('M32 10 V74', c, 9) + grot(32, 84, 180, c) + sz('M68 90 V26', c, 9) + grot(68, 16, 0, c),
  tramwaj: c => sz('M50 14 L38 4 M50 14 L62 4 M30 4 H70', c, 4) + `<rect x="14" y="16" width="72" height="62" rx="10" fill="${c}"/><rect x="22" y="26" width="24" height="20" fill="#fff"/><rect x="54" y="26" width="24" height="20" fill="#fff"/>` + sz('M8 90 H92', c, 6) + `<circle cx="30" cy="82" r="6" fill="${c}"/><circle cx="70" cy="82" r="6" fill="${c}"/>`,
  rower: c => `<circle cx="24" cy="66" r="18" fill="none" stroke="${c}" stroke-width="7"/><circle cx="76" cy="66" r="18" fill="none" stroke="${c}" stroke-width="7"/>` + sz('M24 66 L40 36 L66 36 L76 66 M40 36 L52 66 L66 36 M36 26 H48 M62 26 L66 36', c, 6),
  sygnalizacja: () => `<rect x="30" y="4" width="40" height="92" rx="8" fill="#111"/><circle cx="50" cy="22" r="11" fill="${KOL.czerwony}"/><circle cx="50" cy="50" r="11" fill="${KOL.zolty}"/><circle cx="50" cy="78" r="11" fill="#1b9a4b"/>`,
  wykrzyknik: c => `<rect x="41" y="4" width="18" height="62" rx="6" fill="${c}"/><circle cx="50" cy="86" r="10" fill="${c}"/>`,
  auto: c => auto(c, 0, 0, 1),
  autoCzerwone: c => auto(KOL.czerwony, -22, 0, .58) + auto(c, 22, 0, .58),
  ciezarowka: c => wyp('M6 30 H62 V74 H6Z M66 44 H82 L94 58 V74 H66Z', c) + `<circle cx="24" cy="78" r="9" fill="${c}"/><circle cx="80" cy="78" r="9" fill="${c}"/>`,
  motocykl: c => `<circle cx="22" cy="68" r="15" fill="none" stroke="${c}" stroke-width="8"/><circle cx="78" cy="68" r="15" fill="none" stroke="${c}" stroke-width="8"/>` + wyp('M30 56 L44 40 H64 L74 54 L62 62 H40Z', c) + sz('M70 40 L78 68 M64 34 H76', c, 6),
  przyczepa: c => auto(c, -18, 0, .62) + wyp('M58 40 H94 V72 H58Z', c) + sz('M46 66 H58', c, 5) + `<circle cx="76" cy="76" r="7" fill="${c}"/>`,
  traba: c => wyp('M14 40 H34 L80 18 V82 L34 60 H14Z', c),
  autobus: c => `<rect x="6" y="20" width="88" height="54" rx="8" fill="${c}"/>` + [14, 36, 58].map(x => `<rect x="${x}" y="28" width="18" height="18" fill="#fff"/>`).join('') + `<circle cx="26" cy="78" r="9" fill="${c}"/><circle cx="74" cy="78" r="9" fill="${c}"/>`,
  dystrybutor: c => wyp('M20 14 H56 V92 H20Z', c) + `<rect x="27" y="22" width="22" height="18" fill="#1d4f9c"/>` + sz('M56 30 H70 V74 Q70 84 78 80 V40 L70 30', c, 6),
  domy: c => wyp('M8 54 L28 36 L48 54 V82 H8Z M52 46 L72 28 L92 46 V82 H52Z', c) + `<circle cx="34" cy="86" r="0" fill="${c}"/>`,
  miasto: c => wyp('M6 80 V52 H16 V40 H24 V52 H32 V30 L40 18 L48 30 V52 H58 V44 H68 V24 H76 V44 H86 V56 H94 V80Z', c),
  strzalka: c => sz('M50 92 V30', c, 14) + grot(50, 22, 0, c, 22),
};
function auto(c, dx, dy, s) {
  return `<g transform="translate(${50 + dx} ${50 + dy}) scale(${s}) translate(-50 -50)">` +
    wyp('M8 64 L18 42 Q22 34 32 34 H66 Q74 34 80 44 L92 54 Q96 57 96 64 V72 H8Z', c) +
    `<circle cx="28" cy="74" r="10" fill="${c}"/><circle cx="74" cy="74" r="10" fill="${c}"/><path d="M30 42 H48 V54 H24Z M54 42 H68 L76 54 H54Z" fill="#fff"/></g>`;
}
// Strzałki nakazów i zakazów skrętu: start od dołu, koniec z grotem.
const STRZ = {
  prawoPrzed: c => sz('M24 74 Q24 46 62 46', c, 14) + grot(76, 46, 90, c, 20),
  prawoZa: c => sz('M40 94 V50 Q40 34 60 34', c, 14) + grot(74, 34, 90, c, 20),
  lewoPrzed: c => sz('M76 74 Q76 46 38 46', c, 14) + grot(24, 46, -90, c, 20),
  lewoZa: c => sz('M60 94 V50 Q60 34 40 34', c, 14) + grot(26, 34, -90, c, 20),
  prosto: c => sz('M50 94 V28', c, 14) + grot(50, 18, 0, c, 20),
  prostoPrawo: c => sz('M42 94 V24 M42 62 Q42 46 64 46', c, 12) + grot(42, 16, 0, c, 17) + grot(76, 46, 90, c, 17),
  prostoLewo: c => sz('M58 94 V24 M58 62 Q58 46 36 46', c, 12) + grot(58, 16, 0, c, 17) + grot(24, 46, -90, c, 17),
  lewoPrawo: c => sz('M50 94 V58 Q50 44 70 44 M50 58 Q50 44 30 44', c, 12) + grot(80, 44, 90, c, 17) + grot(20, 44, -90, c, 17),
  zPrawej: c => sz('M30 26 L66 68', c, 14) + grot(74, 78, 140, c, 20),
  zLewej: c => sz('M70 26 L34 68', c, 14) + grot(26, 78, -140, c, 20),
  zawracanie: c => sz('M66 94 V46 Q66 22 46 22 Q28 22 28 44 V62', c, 12) + grot(28, 72, 180, c, 18),
  dwiePrzeciwne: (c, c2) => sz('M30 20 V84', c, 10) + grot(30, 90, 180, c, 16) + sz('M70 80 V16', c2, 10) + grot(70, 10, 0, c2, 16),
};

// Ramki znaków. Każda zwraca kompletny <svg>.
function ramka(ksztalt, srodek, tytul) {
  const t = `<title>${tytul}</title>`;
  const w = (s, x = 50, y = 50) => `<g transform="translate(${x} ${y}) scale(${s}) translate(-50 -50)">${srodek}</g>`;
  const o = {
    A: `<path d="M50 8 L94 86 H6Z" fill="${KOL.zolty}" stroke="${KOL.czerwony}" stroke-width="8" stroke-linejoin="round"/>${w(.42, 50, 62)}`,
    A7: `<path d="M6 12 H94 L50 92Z" fill="${KOL.zolty}" stroke="${KOL.czerwony}" stroke-width="9" stroke-linejoin="round"/>`,
    B: `<circle cx="50" cy="50" r="44" fill="#fff" stroke="${KOL.czerwony}" stroke-width="10"/>${w(.56)}`,
    Bskos: `<circle cx="50" cy="50" r="44" fill="#fff" stroke="${KOL.czerwony}" stroke-width="10"/>${w(.56)}<path d="M20 20 L80 80" stroke="${KOL.czerwony}" stroke-width="9"/>`,
    B2: `<circle cx="50" cy="50" r="46" fill="${KOL.czerwony}"/><rect x="16" y="41" width="68" height="18" fill="#fff"/>`,
    STOP: `<path d="M31 4 H69 L96 31 V69 L69 96 H31 L4 69 V31Z" fill="${KOL.czerwony}" stroke="#fff" stroke-width="3"/>${tekst('STOP', '#fff', 30, 61)}`,
    postoj: `<circle cx="50" cy="50" r="44" fill="${KOL.niebieski}" stroke="${KOL.czerwony}" stroke-width="10"/>${srodek}`,
    koniec: `<circle cx="50" cy="50" r="45" fill="#fff" stroke="#111" stroke-width="2"/>${w(.56)}<g stroke="#111" stroke-width="3">${[-12, -4, 4, 12].map(d => `<path d="M${18 + d} ${18 - d} L${82 + d} ${82 - d}"/>`).join('')}</g>`,
    C: `<circle cx="50" cy="50" r="46" fill="${KOL.niebieski}"/>${w(.6)}`,
    D: `<rect x="4" y="4" width="92" height="92" rx="8" fill="${KOL.niebieski}"/>${w(.7)}`,
    Dbialy: `<rect x="4" y="18" width="92" height="64" rx="6" fill="#fff" stroke="#111" stroke-width="2"/>${w(.62)}`,
    D1: `<rect x="18" y="18" width="64" height="64" fill="#fff" stroke="#111" stroke-width="1.5" transform="rotate(45 50 50)"/><rect x="28" y="28" width="44" height="44" fill="${KOL.zolty}" transform="rotate(45 50 50)"/>${srodek}`,
    tablica: `<rect x="2" y="14" width="96" height="72" rx="6" fill="${KOL.niebieski}"/>${srodek}`,
    tablicaBiala: `<rect x="2" y="14" width="96" height="72" rx="6" fill="#fff" stroke="#111" stroke-width="2"/>${srodek}`,
    goly: srodek,
  }[ksztalt];
  return `<svg viewBox="0 0 100 100" role="img" aria-label="${tytul}">${t}${o}</svg>`;
}

const pasy = '<g stroke="#111" stroke-width="3">' + [-12, -4, 4, 12].map(d => `<path d="M${18 + d} ${18 - d} L${82 + d} ${82 - d}"/>`).join('') + '</g>';
const czerw = '<path d="M14 82 L86 18" stroke="#d2232a" stroke-width="9"/>';

// kod: [nazwa, znaczenie, kształt, środek]
const ZNAKI_DEF = {
  'A-1': ['Niebezpieczny zakręt w prawo', 'Ostrzega przed zakrętem w prawo o ograniczonej widoczności lub małym promieniu. Zwolnij przed zakrętem.', 'A', IKONY.zakretP('#111')],
  'A-2': ['Niebezpieczny zakręt w lewo', 'Ostrzega przed zakrętem w lewo o ograniczonej widoczności lub małym promieniu.', 'A', IKONY.zakretL('#111')],
  'A-3': ['Niebezpieczne zakręty – pierwszy w prawo', 'Ostrzega przed co najmniej dwoma zakrętami po sobie, pierwszy w prawo.', 'A', IKONY.zakretyP('#111')],
  'A-4': ['Niebezpieczne zakręty – pierwszy w lewo', 'Ostrzega przed co najmniej dwoma zakrętami po sobie, pierwszy w lewo.', 'A', IKONY.zakretyL('#111')],
  'A-5': ['Skrzyżowanie dróg', 'Ostrzega przed skrzyżowaniem równorzędnym: obowiązuje zasada prawej ręki.', 'A', IKONY.krzyz('#111')],
  'A-6a': ['Skrzyżowanie z drogą podporządkowaną występującą po obu stronach', 'Jedziesz drogą z pierwszeństwem; drogi z boków są podporządkowane.', 'A', IKONY.podporzadkowane('#111')],
  'A-6b': ['Skrzyżowanie z drogą podporządkowaną występującą po prawej stronie', 'Jedziesz drogą z pierwszeństwem; z prawej dochodzi droga podporządkowana.', 'A', IKONY.podporzadkowanaP('#111')],
  'A-6c': ['Skrzyżowanie z drogą podporządkowaną występującą po lewej stronie', 'Jedziesz drogą z pierwszeństwem; z lewej dochodzi droga podporządkowana.', 'A', IKONY.podporzadkowanaL('#111')],
  'A-7': ['Ustąp pierwszeństwa', 'Przed skrzyżowaniem musisz ustąpić pierwszeństwa pojazdom na drodze, do której się zbliżasz. Zatrzymanie nie jest obowiązkowe, jeśli droga jest wolna.', 'A7', ''],
  'A-8': ['Skrzyżowanie o ruchu okrężnym', 'Ostrzega przed rondem. Sam ten znak nie zmienia zasad pierwszeństwa.', 'A', IKONY.rondo('#111')],
  'A-9': ['Przejazd kolejowy z zaporami', 'Ostrzega przed przejazdem kolejowym wyposażonym w zapory lub półzapory.', 'A', IKONY.zapora('#111')],
  'A-10': ['Przejazd kolejowy bez zapór', 'Ostrzega przed przejazdem kolejowym bez zapór. Zachowaj szczególną ostrożność.', 'A', IKONY.lokomotywa('#111')],
  'A-11': ['Nierówna droga', 'Ostrzega przed nierównościami jezdni: wybojami, garbami, koleinami.', 'A', IKONY.nierowna('#111')],
  'A-11a': ['Próg zwalniający', 'Ostrzega przed progiem zwalniającym.', 'A', IKONY.prog('#111')],
  'A-12a': ['Zwężenie jezdni – dwustronne', 'Jezdnia zwęża się z obu stron.', 'A', IKONY.zwezenie('#111')],
  'A-12b': ['Zwężenie jezdni – prawostronne', 'Jezdnia zwęża się z prawej strony.', 'A', IKONY.zwezenieP('#111')],
  'A-14': ['Roboty na drodze', 'Ostrzega przed miejscem robót drogowych.', 'A', IKONY.roboty('#111')],
  'A-15': ['Śliska jezdnia', 'Ostrzega przed odcinkiem, na którym jezdnia może być śliska.', 'A', IKONY.slisko('#111')],
  'A-16': ['Przejście dla pieszych', 'Ostrzega przed przejściem dla pieszych. Zbliżając się, zachowaj szczególną ostrożność.', 'A', IKONY.pieszyZebra('#111')],
  'A-17': ['Dzieci', 'Ostrzega przed miejscem, gdzie dzieci często przebywają lub przechodzą przez jezdnię (szkoła, plac zabaw).', 'A', IKONY.dzieci('#111')],
  'A-20': ['Odcinek jezdni o ruchu dwukierunkowym', 'Uprzedza, że za znakiem jezdnia jednokierunkowa przechodzi w dwukierunkową.', 'A', IKONY.dwakierunki('#111')],
  'A-21': ['Tramwaj', 'Ostrzega przed miejscem przecinania się jezdni z torowiskiem tramwajowym.', 'A', IKONY.tramwaj('#111')],
  'A-24': ['Rowerzyści', 'Ostrzega przed miejscem, w którym rowerzyści wjeżdżają na jezdnię lub ją przecinają.', 'A', IKONY.rower('#111')],
  'A-29': ['Sygnały świetlne', 'Ostrzega przed sygnalizacją świetlną, której nie widać z daleka.', 'A', IKONY.sygnalizacja()],
  'A-30': ['Inne niebezpieczeństwo', 'Ostrzega przed niebezpieczeństwem, dla którego nie ma osobnego znaku. Zwykle z tabliczką opisującą zagrożenie.', 'A', IKONY.wykrzyknik('#111')],

  'B-1': ['Zakaz ruchu w obu kierunkach', 'Zakaz ruchu wszystkich pojazdów (z wyjątkami podanymi na tabliczce). Piesi mogą przejść.', 'B', ''],
  'B-2': ['Zakaz wjazdu', 'Zakaz wjazdu wszystkich pojazdów od strony znaku, zwykle na drogę jednokierunkową pod prąd.', 'B2', ''],
  'B-3': ['Zakaz wjazdu pojazdów silnikowych, z wyjątkiem motocykli jednośladowych', 'Samochodem nie wjedziesz; motocykl jednośladowy może.', 'B', IKONY.auto('#111')],
  'B-4': ['Zakaz wjazdu motocykli', 'Zakaz wjazdu motocykli.', 'B', IKONY.motocykl('#111')],
  'B-5': ['Zakaz wjazdu samochodów ciężarowych', 'Zakaz wjazdu samochodów ciężarowych (zwykle o masie powyżej 3,5 t, chyba że tabliczka mówi inaczej).', 'B', IKONY.ciezarowka('#111')],
  'B-7': ['Zakaz wjazdu pojazdów silnikowych z przyczepą', 'Zakaz wjazdu pojazdu silnikowego ciągnącego przyczepę. Nie dotyczy przyczepy jednoosiowej ani naczepy.', 'B', IKONY.przyczepa('#111')],
  'B-9': ['Zakaz wjazdu rowerów', 'Zakaz wjazdu rowerów.', 'B', IKONY.rower('#111')],
  'B-16': ['Zakaz wjazdu pojazdów o wysokości większej niż…', 'Zakaz wjazdu pojazdów, których wysokość z ładunkiem przekracza liczbę na znaku.', 'B', tekst('3,5m', '#111', 30, 60) + grot(50, 16, 180, '#111', 12) + grot(50, 84, 0, '#111', 12)],
  'B-18': ['Zakaz wjazdu pojazdów o rzeczywistej masie całkowitej większej niż…', 'Zakaz wjazdu pojazdów cięższych (z ładunkiem i osobami) niż masa na znaku.', 'B', tekst('8t', '#111', 54, 68)],
  'B-20': ['Stop', 'Obowiązek zatrzymania się przed skrzyżowaniem (w miejscu, z którego dobrze widać) i ustąpienia pierwszeństwa. Zatrzymać się trzeba zawsze, nawet gdy droga jest pusta.', 'STOP', ''],
  'B-21': ['Zakaz skręcania w lewo', 'Zakaz skrętu w lewo na najbliższym skrzyżowaniu. Oznacza też zakaz zawracania.', 'Bskos', STRZ.lewoZa('#111')],
  'B-22': ['Zakaz skręcania w prawo', 'Zakaz skrętu w prawo na najbliższym skrzyżowaniu.', 'Bskos', STRZ.prawoZa('#111')],
  'B-23': ['Zakaz zawracania', 'Zakaz zawracania na odcinku drogi od znaku do najbliższego skrzyżowania włącznie. Nie zabrania skrętu w lewo.', 'Bskos', STRZ.zawracanie('#111')],
  'B-25': ['Zakaz wyprzedzania', 'Zakaz wyprzedzania pojazdów silnikowych wielośladowych. Wolno wyprzedzić np. rower lub motocykl jednośladowy.', 'B', IKONY.autoCzerwone('#111')],
  'B-27': ['Koniec zakazu wyprzedzania', 'Odwołuje zakaz wyprzedzania.', 'koniec', IKONY.autoCzerwone(KOL.szary).replaceAll(KOL.czerwony, KOL.szary)],
  'B-29': ['Zakaz używania sygnałów dźwiękowych', 'Zakaz używania klaksonu, chyba że to jedyny sposób uniknięcia niebezpieczeństwa.', 'Bskos', IKONY.traba('#111')],
  'B-31': ['Pierwszeństwo dla nadjeżdżających z przeciwka', 'Na zwężonym odcinku musisz przepuścić pojazdy jadące z przeciwka.', 'B', STRZ.dwiePrzeciwne('#111', KOL.czerwony)],
  'B-33': ['Ograniczenie prędkości', 'Zakaz jazdy z prędkością większą niż podana na znaku. Obowiązuje do najbliższego skrzyżowania, znaku B-34 albo znaku z innym limitem.', 'B', tekst('50', '#111', 50, 68)],
  'B-34': ['Koniec ograniczenia prędkości', 'Odwołuje ograniczenie prędkości wprowadzone znakiem B-33.', 'koniec', tekst('50', KOL.szary, 50, 68)],
  'B-35': ['Zakaz postoju', 'Zakaz postoju (dłużej niż 1 minuta). Zatrzymanie się do 1 minuty jest dozwolone. Obowiązuje po stronie drogi, po której stoi znak.', 'postoj', `<path d="M20 20 L80 80" stroke="${KOL.czerwony}" stroke-width="9"/>`],
  'B-36': ['Zakaz zatrzymywania się', 'Zakaz zatrzymania i postoju, poza wynikającym z warunków ruchu (np. korek, czerwone światło).', 'postoj', `<path d="M20 20 L80 80 M80 20 L20 80" stroke="${KOL.czerwony}" stroke-width="9"/>`],
  'B-41': ['Zakaz ruchu pieszych', 'Zakaz ruchu pieszych po stronie drogi, przy której stoi znak.', 'Bskos', IKONY.pieszy('#111')],
  'B-42': ['Koniec zakazów', 'Odwołuje zakazy wprowadzone wcześniej znakami B-25, B-26, B-29, B-33, B-35, B-36, B-37, B-38 i B-39.', 'koniec', ''],

  'C-1': ['Nakaz jazdy w prawo przed znakiem', 'Musisz skręcić w prawo przed znakiem.', 'C', STRZ.prawoPrzed('#fff')],
  'C-2': ['Nakaz jazdy w prawo za znakiem', 'Musisz skręcić w prawo za znakiem.', 'C', STRZ.prawoZa('#fff')],
  'C-3': ['Nakaz jazdy w lewo przed znakiem', 'Musisz skręcić w lewo przed znakiem.', 'C', STRZ.lewoPrzed('#fff')],
  'C-4': ['Nakaz jazdy w lewo za znakiem', 'Musisz skręcić w lewo za znakiem.', 'C', STRZ.lewoZa('#fff')],
  'C-5': ['Nakaz jazdy prosto', 'Na najbliższym skrzyżowaniu wolno jechać tylko prosto.', 'C', STRZ.prosto('#fff')],
  'C-6': ['Nakaz jazdy prosto lub w prawo', 'Wolno jechać prosto albo skręcić w prawo.', 'C', STRZ.prostoPrawo('#fff')],
  'C-7': ['Nakaz jazdy prosto lub w lewo', 'Wolno jechać prosto albo skręcić w lewo.', 'C', STRZ.prostoLewo('#fff')],
  'C-8': ['Nakaz jazdy w prawo lub w lewo', 'Wolno skręcić tylko w prawo albo w lewo.', 'C', STRZ.lewoPrawo('#fff')],
  'C-9': ['Nakaz jazdy z prawej strony znaku', 'Omiń przeszkodę lub wysepkę z prawej strony.', 'C', STRZ.zPrawej('#fff')],
  'C-10': ['Nakaz jazdy z lewej strony znaku', 'Omiń przeszkodę z lewej strony.', 'C', STRZ.zLewej('#fff')],
  'C-12': ['Ruch okrężny', 'Ruch dookoła wyspy w kierunku przeciwnym do ruchu wskazówek zegara. Bez znaku A-7 to ten, kto wjeżdża, ma pierwszeństwo (zasada prawej ręki).', 'C', IKONY.rondo('#fff')],
  'C-13': ['Droga dla rowerów', 'Droga przeznaczona dla rowerów (także hulajnóg elektrycznych). Inne pojazdy nie mogą nią jechać.', 'C', IKONY.rower('#fff')],
  'C-16': ['Droga dla pieszych', 'Droga przeznaczona dla pieszych.', 'C', IKONY.pieszy('#fff')],

  'D-1': ['Droga z pierwszeństwem', 'Masz pierwszeństwo na najbliższych skrzyżowaniach, aż do znaku D-2. Uwaga na tramwaj i sygnały.', 'D1', ''],
  'D-2': ['Koniec drogi z pierwszeństwem', 'Odwołuje pierwszeństwo nadane znakiem D-1.', 'D1', '<g stroke="#111" stroke-width="3">' + [-10, -3, 4, 11].map(d => `<path d="M${30 + d} ${30 - d} L${70 + d} ${70 - d}"/>`).join('') + '</g>'],
  'D-3': ['Droga jednokierunkowa', 'Ruch odbywa się tylko w jednym kierunku. Można wyprzedzać z prawej, gdy są co najmniej dwa pasy.', 'D', STRZ.prosto('#fff')],
  'D-5': ['Pierwszeństwo na zwężonym odcinku jezdni', 'Na zwężeniu masz pierwszeństwo przed pojazdami z przeciwka.', 'D', STRZ.dwiePrzeciwne(KOL.czerwony, '#fff')],
  'D-6': ['Przejście dla pieszych', 'Oznacza przejście dla pieszych. Pieszy na przejściu i wchodzący na nie ma pierwszeństwo.', 'D', '<path d="M50 4 L96 92 H4Z" fill="#fff"/>' + `<g transform="translate(50 58) scale(.5) translate(-50 -50)">${IKONY.pieszyZebra('#111')}</g>`],
  'D-6a': ['Przejazd dla rowerzystów', 'Oznacza przejazd dla rowerzystów. Rowerzysta na przejeździe ma pierwszeństwo.', 'D', '<path d="M50 4 L96 92 H4Z" fill="#fff"/>' + `<g transform="translate(50 62) scale(.46) translate(-50 -50)">${IKONY.rower('#111')}</g>`],
  'D-7': ['Droga ekspresowa', 'Początek drogi ekspresowej. Obowiązują zasady jak na drodze ekspresowej (m.in. zakaz zawracania i cofania).', 'D', `<rect x="20" y="24" width="60" height="52" rx="6" fill="#fff"/>` + `<g transform="translate(50 52) scale(.5) translate(-50 -50)">${auto(KOL.niebieski, 0, 0, 1)}</g>`],
  'D-9': ['Autostrada', 'Początek autostrady. Wjechać mogą tylko pojazdy rozwijające co najmniej 40 km/h.', 'D', sz('M18 92 L42 46 M82 92 L58 46', '#fff', 8) + sz('M50 92 V80 M50 70 V60', '#fff', 5) + sz('M10 38 H90', '#fff', 10) + sz('M20 38 V50 M80 38 V50', '#fff', 6)],
  'D-15': ['Przystanek autobusowy', 'Oznacza przystanek autobusowy. Zatrzymanie bliżej niż 15 m od znaku jest zabronione.', 'D', `<rect x="10" y="10" width="80" height="80" rx="4" fill="#fff"/><g transform="translate(50 52) scale(.7) translate(-50 -50)">${IKONY.autobus('#111')}</g>`],
  'D-17': ['Przystanek tramwajowy', 'Oznacza przystanek tramwajowy.', 'D', `<rect x="10" y="10" width="80" height="80" rx="4" fill="#fff"/><g transform="translate(50 52) scale(.7) translate(-50 -50)">${IKONY.tramwaj('#111')}</g>`],
  'D-18': ['Parking', 'Miejsce przeznaczone na postój pojazdów.', 'D', tekst('P', '#fff', 90, 82)],
  'D-19': ['Postój taksówek', 'Miejsce postoju taksówek. Inne pojazdy nie mogą tam stać.', 'D', tekst('TAXI', '#fff', 36, 62)],
  'D-23': ['Stacja paliwowa', 'Informuje o stacji paliw.', 'D', `<rect x="10" y="10" width="80" height="80" rx="4" fill="#fff"/><g transform="translate(50 50) scale(.7) translate(-50 -50)">${IKONY.dystrybutor('#111')}</g>`],
  'D-40': ['Strefa zamieszkania', 'Pieszy może iść całą szerokością drogi i ma pierwszeństwo. Prędkość do 20 km/h, postój tylko w wyznaczonych miejscach. Wyjazd ze strefy to włączanie się do ruchu.', 'tablica', `<g transform="translate(50 48) scale(.62) translate(-50 -50)">${IKONY.domy('#fff')}</g><circle cx="28" cy="68" r="5" fill="#fff"/><circle cx="72" cy="68" r="5" fill="#fff"/>`],
  'D-41': ['Koniec strefy zamieszkania', 'Koniec strefy zamieszkania. Wyjeżdżając, ustępujesz pierwszeństwa wszystkim (włączasz się do ruchu).', 'tablica', `<g transform="translate(50 48) scale(.62) translate(-50 -50)">${IKONY.domy('#fff')}</g><path d="M10 80 L90 20" stroke="${KOL.czerwony}" stroke-width="8"/>`],
  'D-42': ['Obszar zabudowany', 'Początek obszaru zabudowanego: prędkość do 50 km/h (jeśli znaki nie mówią inaczej), zakaz używania klaksonu poza niebezpieczeństwem.', 'Dbialy', IKONY.miasto('#111')],
  'D-43': ['Koniec obszaru zabudowanego', 'Koniec obszaru zabudowanego: wracają limity spoza obszaru zabudowanego (np. 90 km/h).', 'Dbialy', IKONY.miasto('#111') + `<path d="M4 90 L96 10" stroke="${KOL.czerwony}" stroke-width="9"/>`],
  'D-46': ['Droga wewnętrzna', 'Początek drogi wewnętrznej (np. osiedlowej, parkingu). Wyjazd z niej to włączanie się do ruchu.', 'tablica', tekst('DROGA', '#fff', 22, 44) + tekst('WEWNĘTRZNA', '#fff', 15, 68)],
  'G-3': ['Krzyż św. Andrzeja przed przejazdem kolejowym jednotorowym', 'Stoi tuż przed przejazdem kolejowym bez zapór. Oznacza to samo co ustąp pierwszeństwa: pociąg ma pierwszeństwo.', 'goly', `<g transform="rotate(35 50 50)"><rect x="4" y="43" width="92" height="14" fill="#fff" stroke="${KOL.czerwony}" stroke-width="2"/>${[14, 50, 86].map(x => `<rect x="${x - 9}" y="43" width="18" height="14" fill="${KOL.czerwony}"/>`).join('')}</g><g transform="rotate(-35 50 50)"><rect x="4" y="43" width="92" height="14" fill="#fff" stroke="${KOL.czerwony}" stroke-width="2"/>${[14, 50, 86].map(x => `<rect x="${x - 9}" y="43" width="18" height="14" fill="${KOL.czerwony}"/>`).join('')}</g>`],
  'G-1a': ['Słupek wskaźnikowy z trzema kreskami', 'Stoi po prawej stronie przed przejazdem kolejowym: trzy kreski to mniej więcej 150–300 m do przejazdu (poza obszarem zabudowanym).', 'goly', `<rect x="36" y="2" width="28" height="96" fill="#fff" stroke="#111" stroke-width="1.5"/>${[20, 46, 72].map(y => `<path d="M36 ${y + 14} L64 ${y}" stroke="${KOL.czerwony}" stroke-width="9"/>`).join('')}`],
};

// Oznakowanie poziome i sygnalizatory: rysunek fragmentu jezdni.
const asfalt = '#5b5f66';
const poziome = (wnetrze) => `<rect x="0" y="0" width="100" height="100" rx="6" fill="${asfalt}"/>${wnetrze}`;
const kreski = (x, dl, prz, w = 4) => { let s = ''; for (let y = 2; y < 100; y += dl + prz) s += `<rect x="${x - w / 2}" y="${y}" width="${w}" height="${Math.min(dl, 98 - y)}" fill="#fff"/>`; return s; };
Object.assign(ZNAKI_DEF, {
  'P-1': ['Linia pojedyncza przerywana', 'Rozdziela pasy ruchu. Można ją przekraczać (np. przy wyprzedzaniu), jeśli przepisy na to pozwalają.', 'goly', poziome(kreski(50, 14, 14))],
  'P-2': ['Linia pojedyncza ciągła', 'Zakaz przekraczania i najeżdżania na linię. Nie wolno jej przekroczyć nawet przy wyprzedzaniu.', 'goly', poziome('<rect x="48" y="0" width="4" height="100" fill="#fff"/>')],
  'P-3': ['Linia jednostronnie przekraczalna', 'Można ją przekroczyć tylko od strony linii przerywanej (np. kończąc wyprzedzanie); od strony ciągłej nie.', 'goly', poziome('<rect x="43" y="0" width="4" height="100" fill="#fff"/>' + kreski(55, 14, 14))],
  'P-4': ['Linia podwójna ciągła', 'Rozdziela kierunki ruchu. Zakaz przekraczania i najeżdżania.', 'goly', poziome('<rect x="43" y="0" width="4" height="100" fill="#fff"/><rect x="53" y="0" width="4" height="100" fill="#fff"/>')],
  'P-6': ['Linia ostrzegawcza', 'Długie kreski z krótkimi przerwami ostrzegają, że zbliżasz się do linii ciągłej albo miejsca niebezpiecznego. Można ją przekraczać.', 'goly', poziome(kreski(50, 26, 8))],
  'P-10': ['Przejście dla pieszych („zebra”)', 'Oznacza przejście dla pieszych na jezdni.', 'goly', poziome([8, 24, 40, 56, 72, 88].map(x => `<rect x="${x - 5}" y="26" width="10" height="48" fill="#fff"/>`).join(''))],
  'P-12': ['Linia bezwarunkowego zatrzymania', 'Ciągła poprzeczna linia: miejsce zatrzymania przy znaku STOP albo przy czerwonym świetle.', 'goly', poziome('<rect x="0" y="60" width="100" height="10" fill="#fff"/><rect x="48" y="4" width="4" height="14" fill="#fff"/><rect x="48" y="32" width="4" height="14" fill="#fff"/>')],
  'P-13': ['Linia warunkowego zatrzymania złożona z trójkątów', 'Wskazuje miejsce zatrzymania, jeśli musisz ustąpić pierwszeństwa (zwykle razem ze znakiem A-7).', 'goly', poziome([10, 30, 50, 70, 90].map(x => `<path d="M${x - 8} 58 H${x + 8} L${x} 74Z" fill="#fff"/>`).join(''))],
  'S-1': ['Sygnalizator – czerwone światło', 'Sygnał czerwony: zakaz wjazdu za sygnalizator.', 'goly', '<rect x="30" y="2" width="40" height="96" rx="8" fill="#222"/><circle cx="50" cy="20" r="12" fill="#e5262b"/><circle cx="50" cy="50" r="12" fill="#444"/><circle cx="50" cy="80" r="12" fill="#444"/>'],
  'S-1z': ['Sygnalizator – czerwone i żółte', 'Czerwony z żółtym: za chwilę zapali się zielone. Nadal nie wolno wjechać.', 'goly', '<rect x="30" y="2" width="40" height="96" rx="8" fill="#222"/><circle cx="50" cy="20" r="12" fill="#e5262b"/><circle cx="50" cy="50" r="12" fill="#f6c400"/><circle cx="50" cy="80" r="12" fill="#444"/>'],
  'S-1y': ['Sygnalizator – żółte światło', 'Żółty: zakaz wjazdu, chyba że jesteś tak blisko, że zatrzymanie wymagałoby gwałtownego hamowania.', 'goly', '<rect x="30" y="2" width="40" height="96" rx="8" fill="#222"/><circle cx="50" cy="20" r="12" fill="#444"/><circle cx="50" cy="50" r="12" fill="#f6c400"/><circle cx="50" cy="80" r="12" fill="#444"/>'],
  'S-2': ['Sygnalizator z zieloną strzałką', 'Czerwone + zielona strzałka: możesz skręcić w kierunku strzałki, ale najpierw musisz się zatrzymać i ustąpić pierwszeństwa pieszym i pojazdom.', 'goly', '<rect x="22" y="2" width="40" height="96" rx="8" fill="#222"/><circle cx="42" cy="20" r="12" fill="#e5262b"/><circle cx="42" cy="50" r="12" fill="#444"/><circle cx="42" cy="80" r="12" fill="#444"/><rect x="64" y="66" width="30" height="28" rx="4" fill="#222"/><path d="M70 80 H84 M80 74 L86 80 L80 86" stroke="#2bd56b" stroke-width="4" fill="none"/>'],
  'S-y': ['Pulsujące żółte światło', 'Sygnalizacja nie działa w trybie normalnym: obowiązują znaki i zasady ogólne. Zachowaj szczególną ostrożność.', 'goly', '<rect x="30" y="2" width="40" height="96" rx="8" fill="#222"/><circle cx="50" cy="20" r="12" fill="#444"/><circle cx="50" cy="50" r="12" fill="#f6c400"/><circle cx="50" cy="50" r="18" fill="none" stroke="#f6c400" stroke-width="2" stroke-dasharray="4 4"/><circle cx="50" cy="80" r="12" fill="#444"/>'],
});

const GRUPY_ZNAKOW = [
  ['A', 'Ostrzegawcze', 'Żółty trójkąt z czerwoną obwódką. Ostrzegają przed niebezpieczeństwem; stoją zwykle 150–300 m przed nim poza obszarem zabudowanym i do 100 m w obszarze zabudowanym.'],
  ['B', 'Zakazu', 'Okrągłe z czerwoną obwódką. Zakazują czegoś od miejsca, w którym stoją.'],
  ['C', 'Nakazu', 'Niebieskie koła z białym rysunkiem. Nakazują określony sposób jazdy.'],
  ['D', 'Informacyjne', 'Głównie niebieskie prostokąty. Informują o drogach, miejscach i zasadach.'],
  ['G', 'Przejazdy kolejowe', 'Krzyże św. Andrzeja i słupki wskaźnikowe przed przejazdem.'],
  ['P', 'Poziome', 'Linie i symbole na jezdni.'],
  ['S', 'Sygnalizacja świetlna', 'Sygnały świetlne dla kierujących.'],
];

const ZNAKI = Object.entries(ZNAKI_DEF).map(([kod, [nazwa, opis, k, srodek]]) => ({ kod, nazwa, opis, grupa: kod.split('-')[0], k, srodek }));
const ZNAK = Object.fromEntries(ZNAKI.map(z => [z.kod, z]));
function rysujZnak(kod, liczba) {
  const z = ZNAK[kod];
  if (!z) return '';
  let s = z.srodek;
  if (liczba && (kod === 'B-33' || kod === 'B-34')) s = s.replace('>50<', `>${liczba}<`);
  return ramka(z.k, s, z.nazwa);
}
