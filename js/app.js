'use strict';
const $ = s => document.querySelector(s);
const widok = $('#main');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const tasuj = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const odm = (n, jeden, kilka, wiele) => n === 1 ? jeden : (n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14)) ? kilka : wiele;
const data = t => new Date(t).toLocaleString('pl-PL', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const PROG = 68, MAX = 74;
const SKLAD = { tn: { 3: 10, 2: 6, 1: 4 }, abc: { 3: 6, 2: 4, 1: 2 } };

// ---- postęp: plik na dysku przez api.php, localStorage jako zapas ----
const PUSTY = () => ({ czas: 0, pyt: {}, znaki: {}, egz: [], egzData: '', trudne: {} });
let P = PUSTY();
async function wczytaj() {
  let lok = null, plik = null;
  try { lok = JSON.parse(localStorage.getItem('prawojazdy')); } catch {}
  try { plik = await (await fetch('api.php')).json(); } catch {}
  const nowszy = [lok, plik].filter(x => x && typeof x === 'object').sort((a, b) => (b.czas || 0) - (a.czas || 0))[0];
  if (nowszy) P = { ...P, ...nowszy };
}
let zapisTimer;
function zapisz() {
  P.czas = Date.now();
  try { localStorage.setItem('prawojazdy', JSON.stringify(P)); } catch {}
  clearTimeout(zapisTimer);
  zapisTimer = setTimeout(async () => {
    try {
      const r = await fetch('api.php', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-PJ': '1' }, body: JSON.stringify(P) });
      uwaga(r.ok ? '' : 'Postęp zapisany tylko w przeglądarce (serwer nie przyjął zapisu).');
    } catch { uwaga('Postęp zapisany tylko w przeglądarce. Uruchom aplikację przez start.command, żeby zapisywał się na dysku.'); }
  }, 300);
}
function eksportuj() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(P)], { type: 'application/json' }));
  a.download = `prawo-jazdy-postep-${new Date().toLocaleDateString('sv-SE')}.json`; // sv-SE daje RRRR-MM-DD
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
async function importuj(plik) {
  let x = null;
  try { x = JSON.parse(await plik.text()); } catch {}
  if (!poprawnyPostep(x)) return alert('To nie jest plik postępu z tej aplikacji. Nic nie zostało zmienione.');
  if (!confirm('Wczytać postęp z pliku? Obecny postęp zostanie zastąpiony.')) return;
  P = { ...PUSTY(), ...x };
  zapisz(); trasa();
}
function resetuj() {
  if (!confirm('Usunąć cały postęp: odpowiedzi, egzaminy, quiz znaków i gwiazdki? Tego nie da się cofnąć, chyba że masz pobraną kopię.')) return;
  P = { ...PUSTY(), egzData: P.egzData };
  zapisz(); trasa();
}
function uwaga(t) { const u = $('#save'); u.textContent = t; u.hidden = !t; }
function zapiszOdp(id, ok) {
  P.pyt[id] = poOdpowiedzi(P.pyt[id], ok, Date.now());
}

// ---- pytania: własne + oficjalne (jeśli zaimportowane) ----
const OFI = () => window.OFICJALNE || [];
const wszystkie = () => [...PYTANIA, ...OFI()];
const poId = id => wszystkie().find(q => q.id === id);
// Po imporcie główną pulą (start, działy, wyniki) jest baza oficjalna; własne pytania zostają pod osobnymi adresami.
const glowne = () => OFI().length ? OFI() : PYTANIA;
const dzialPyt = id => id === 'oficjalne' ? OFI() : id === 'wlasne' ? PYTANIA : id === 'wszystko' ? glowne() : id === 'bledy' ? wszystkie().filter(q => doPoprawy(P.pyt[q.id])) : id === 'trudne' ? wszystkie().filter(q => P.trudne[q.id]) : id.startsWith('w-') ? PYTANIA.filter(q => q.d === id.slice(2)) : glowne().filter(q => q.d === id);
const SYTUACJE = { id: 'sytuacje', nazwa: 'Sytuacje na drodze', emblemat: 'A-30', opis: 'Pytania, których działu nie da się rozpoznać po samej treści.' };
const dzialy = () => dzialPyt(SYTUACJE.id).length ? [...DZIALY, SYTUACJE] : DZIALY;
function przygotuj(q) {
  if (q.t === 'tn') return { ...q, opcje: ['TAK', 'NIE'], dobra: q.a ? 0 : 1 };
  if (q.ok !== undefined) return { ...q, opcje: q.o, dobra: q.ok }; // oficjalne: kolejność jak na egzaminie
  const kol = tasuj([0, 1, 2]);
  return { ...q, opcje: kol.map(i => q.o[i]), dobra: kol.indexOf(0) };
}

// ---- elementy wspólne ----
const IKONA = {
  ok: '<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8.5 L6.5 12 L13.5 4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"/></svg>',
  zle: '<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5 L12.5 12.5 M12.5 3.5 L3.5 12.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"/></svg>',
  graj: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M17 12 L37 24 L17 36 Z" fill="currentColor"/></svg>',
};
// Znak z generatora aplikacji z klasą do wymiarów; ozdobny = ukryty przed czytnikami ekranu.
const znak = (kod, cls, { liczba, ozdobny } = {}) => {
  const s = rysujZnak(kod, liczba).replace('<svg', `<svg class="${cls}"`);
  return ozdobny ? s.replace(/<title>.*?<\/title>/, '').replace(/role="img"/, 'aria-hidden="true"').replace(/aria-label="[^"]*"/, '') : s;
};
function emblemat(kod) {
  if (kod === 'B') return '<span class="mark mark-sm" aria-hidden="true">B</span>';
  if (kod === 'pomoc') return '<svg class="emb" viewBox="0 0 100 100" aria-hidden="true"><rect x="4" y="4" width="92" height="92" rx="10" fill="#1b8a4b"/><path d="M40 20 H60 V40 H80 V60 H60 V80 H40 V60 H20 V40 H40Z" fill="#fff"/></svg>';
  if (kod === 'MI') return znak('D-18', 'emb', { ozdobny: true }).replace('>P<', '>MI<');
  return znak(kod, 'emb', { ozdobny: true });
}
const pas = (stany, opis, stop) => `<div class="lane${stop ? ' lane-stop' : ''}" role="img" aria-label="${opis}">${stany.map(s => `<i class="${s}"></i>`).join('')}</div>`;
const miernik = (n, m) => `<span class="meter" role="img" aria-label="${n} z ${m}"><i style="width:${m ? n / m * 100 : 0}%"></i></span>`;
const waga = w => `<span class="weight" aria-label="${w} pkt"><span class="wbars w${w}" aria-hidden="true"><i></i><i></i><i></i></span>${w} pkt</span>`;
const btn = (tekst, href, cls = '') => `<a class="btn ${cls}" href="${href}">${tekst}</a>`;
function media(q, tryb) {
  if (q.sc) return `<figure class="media media-x">${rysujScene(q.sc).replace('<svg', '<svg class="xing"')}</figure>`;
  if (q.z) return `<figure class="media media-sign">${znak(q.z, 'sign', { liczba: q.n })}</figure>`;
  if (q.m) {
    const src = 'oficjalne/media/' + encodeURIComponent(q.m);
    if (/\.(mp4|webm|m4v|mov)$/i.test(q.m)) return `<figure class="media media-video"><video id="film" src="${src}" playsinline muted preload="auto" ${tryb === 'nauka' ? 'controls' : ''}></video>${tryb === 'egzamin' ? `<button class="play" id="graj" type="button" aria-label="Odtwórz film (Start)" hidden>${IKONA.graj}</button>` : ''}</figure>`;
    if (/\.wmv$/i.test(q.m)) return `<div class="media media-msg"><p>Film w formacie WMV (${esc(q.m)}) – przeglądarka go nie odtworzy. Zobacz README: konwersja do MP4.</p></div>`;
    return `<figure class="media media-photo"><img src="${src}" alt="Zdjęcie do pytania"></figure>`;
  }
  return '';
}
const maMedia = q => !!(q.sc || q.z || q.m);
const tekstOdp = (q, opcje, k) => k === null || k === undefined ? 'brak' : q.t === 'abc' ? `${'ABC'[k]}. ${esc(opcje[k])}` : esc(opcje[k]);
const odpowiedzi = (q, attrs = '') => `<div class="answers${q.t === 'tn' ? ' answers-tn' : ''}" role="group" aria-label="Odpowiedzi">${q.opcje.map((o, k) => `<button type="button" class="ans" data-k="${k}" ${attrs}>${q.t === 'abc' ? `<span class="key">${'ABC'[k]}</span><span class="lbl">${esc(o)}</span>` : `<span class="key">${esc(o)}</span>`}</button>`).join('')}</div>`;

// ---- gwiazdka „trudne pytanie” (w nauce i w przeglądzie egzaminu) ----
const napisGwiazdki = t => `<span aria-hidden="true">${t ? '★' : '☆'}</span> ${t ? 'Oznaczone jako trudne' : 'Oznacz jako trudne'}`;
const gwiazdka = q => `<button type="button" class="star" data-trudne="${esc(q.id)}" aria-pressed="${!!P.trudne[q.id]}">${napisGwiazdki(P.trudne[q.id])}</button>`;
widok.addEventListener('click', e => {
  const b = e.target.closest('[data-trudne]');
  if (!b) return;
  const id = b.dataset.trudne, t = !P.trudne[id];
  if (t) P.trudne[id] = 1; else delete P.trudne[id];
  b.setAttribute('aria-pressed', t); b.innerHTML = napisGwiazdki(t);
  zapisz();
});

// ---- trasy ----
const trasy = [
  [/^#?\/?$/, start],
  [/^#\/nauka$/, naukaLista],
  [/^#\/nauka\/([\w-]+)$/, m => seria(m[1])],
  [/^#\/egzamin$/, egzaminStart],
  [/^#\/lekcje$/, lekcjeLista],
  [/^#\/lekcje\/([\w-]+)$/, m => lekcja(m[1])],
  [/^#\/znaki$/, atlas],
  [/^#\/znaki\/quiz(?:\/(\w))?$/, m => quizZnakow(m[1])],
  [/^#\/wyniki$/, wyniki],
  [/^#\/wyniki\/(\d+)$/, m => przegladEgzaminu(+m[1])],
  [/^#\/oficjalne$/, oficjalne],
];
let sprzatanie = () => {};
function fokus() { scrollTo(0, 0); const h = widok.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
let trwaEgzamin = false;
const ustawEgzamin = t => { trwaEgzamin = t; $('.nav').hidden = t; };
addEventListener('beforeunload', e => { if (trwaEgzamin) { e.preventDefault(); e.returnValue = ''; } });
function trasa() {
  const h = location.hash;
  if (h && !h.startsWith('#/')) return; // np. link „Przejdź do treści” (#main) – zostaw bieżący widok
  if (trwaEgzamin) {
    if (h === '#/egzamin') return;
    if (!confirm('Przerwać egzamin? Wynik nie zostanie zapisany.')) { history.replaceState(null, '', '#/egzamin'); return; }
    ustawEgzamin(false);
  }
  sprzatanie(); sprzatanie = () => {};
  for (const [re, f] of trasy) { const m = h.match(re); if (m) { f(m); break; } }
  const sekcja = '#/' + (h.split('/')[1] || '');
  document.querySelectorAll('.nav a').forEach(a => a.getAttribute('href') === sekcja ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  fokus();
}

// ---- statystyki ----
function statDzialu(lista) {
  let opan = 0, widz = 0;
  for (const q of lista) { const s = P.pyt[q.id]; if (s) { widz++; if (opanowane(s)) opan++; } }
  return { opan, widz, ile: lista.length, proc: lista.length ? Math.round(100 * opan / lista.length) : 0 };
}
function zdaneZRzedu() { let k = 0; for (let i = P.egz.length - 1; i >= 0 && P.egz[i].pkt >= PROG; i--) k++; return k; }

// ---- 1. start ----
function odliczanie() {
  if (!P.egzData) return 'Ustaw datę, żeby widzieć, ile dni zostało.';
  const n = dniDo(P.egzData, Date.now());
  return n < 0 ? 'Ta data już minęła.' : n === 0 ? 'Egzamin jest dzisiaj. Powodzenia!' : n === 1 ? 'Egzamin już jutro.' : `Do egzaminu: <strong>${n} dni</strong>.`;
}
function panelGotowosci(s) {
  const g = gotowosc(s.widz, s.ile, P.egz, PROG);
  return `<section class="ready" aria-labelledby="gotowosc-h">
    <h2 id="gotowosc-h">Gotowość do egzaminu</h2>
    <p class="verdict ${g.braki.length ? '' : 'v-ok'}">${g.braki.length ? `Jeszcze nie: ${g.braki.join(' i ')}.` : IKONA.ok + 'Wygląda na to, że możesz iść na egzamin.'}</p>
    <dl>
      <div><dt>Przerobiona baza</dt><dd>${miernik(s.widz, s.ile)}<span class="num">${s.widz}/${s.ile} (${g.pokrycie}%)</span></dd></div>
      <div><dt>Ostatnie egzaminy</dt><dd>${g.ostatnich ? `zdane ${g.zdane} z ${g.ostatnich}` : 'jeszcze żadnego'}</dd></div>
    </dl>
    <p class="ready-date"><label>Data egzaminu <input type="date" id="egz-data" value="${esc(P.egzData)}"></label> <span id="odliczanie" role="status">${odliczanie()}</span></p>
  </section>`;
}
function start() {
  const s = statDzialu(glowne()), ost = P.egz.slice(-5), rzad = zdaneZRzedu();
  const sr = ost.length ? Math.round(ost.reduce((a, e) => a + e.pkt, 0) / ost.length) : null;
  const bledy = dzialPyt('bledy').length;
  widok.innerHTML = `
  <section class="band hero">
    <div class="wrap hero-grid">
      <div>
        <h1 class="display">Zdaj teorię za pierwszym razem.</h1>
        <p class="lede"><strong>Egzamin teoretyczny · kategoria B.</strong> Pytania z wyjaśnieniami, sytuacje na skrzyżowaniach, znaki i egzamin próbny z prawdziwym czasem i punktacją. Działa offline i nic nie kosztuje.</p>
        <div class="row-btns">${btn('Ucz się – 10 pytań', '#/nauka/wszystko', 'btn-y')}${btn('Egzamin próbny', '#/egzamin', 'btn-line')}</div>
      </div>
      <dl class="stats">
        <div><dt>z ${s.ile} pytań opanowanych</dt><dd>${s.opan}</dd></div>
        <div><dt>średnio z ostatnich egzaminów (próg ${PROG}/${MAX})</dt><dd>${sr ?? '–'}</dd></div>
        <div><dt>zdanych egzaminów z rzędu</dt><dd>${rzad}</dd></div>
      </dl>
    </div>
    <div class="wrap"><div class="roadline" aria-hidden="true"></div></div>
  </section>
  <div class="wrap page">
    ${bledy ? `<p class="notice">${znak('A-30', 'notice-sign', { ozdobny: true })}<span>Masz <strong>${bledy}</strong> ${odm(bledy, 'pytanie', 'pytania', 'pytań')} do poprawy.</span> <a href="#/nauka/bledy">Popraw błędy</a></p>` : ''}
    ${panelGotowosci(s)}
    <h2>Działy</h2>
    <ul class="sections">${dzialy().map(d => { const t = statDzialu(dzialPyt(d.id)); return `
      <li><a href="#/nauka/${d.id}">${emblemat(d.emblemat)}<span class="sec-txt"><strong>${esc(d.nazwa)}</strong><span>${esc(d.opis)}</span></span><span class="sec-prog"><span class="num">${t.opan}/${t.ile}</span>${miernik(t.opan, t.ile)}</span></a></li>`; }).join('')}
    </ul>
    <p class="foot">${OFI().length ? `Postęp liczony na oficjalnej bazie (${OFI().length} pytań, działy przypisane automatycznie po treści). <a href="#/oficjalne">Szczegóły</a>` : 'Masz tu własny bank pytań. Prawdziwe pytania ministerstwa (ze zdjęciami i filmami) możesz zaimportować: <a href="#/oficjalne">Baza oficjalna</a>.'}</p>
  </div>`;
  // Bez przerysowania strony: pole daty zgłasza zmianę już w trakcie wpisywania.
  $('#egz-data').onchange = e => { P.egzData = e.target.value; zapisz(); $('#odliczanie').innerHTML = odliczanie(); };
}

// ---- 2. nauka ----
function naukaLista() {
  const ofi = OFI().length, bledy = dzialPyt('bledy').length, trudne = dzialPyt('trudne').length;
  const wiersz = (href, kod, nazwa, pod, postep = '') => `<li><a href="${href}">${emblemat(kod)}<span class="sec-txt"><strong>${esc(nazwa)}</strong><span>${pod}</span></span>${postep}</a></li>`;
  widok.innerHTML = `<div class="wrap page">
    <h1>Nauka</h1>
    <p class="intro">Serie po 10 pytań. Najpierw ostatnio błędne, potem zaległe powtórki i nowe. Pytanie jest opanowane po 2 dobrych odpowiedziach z rzędu. Własne pytania mają wyjaśnienia.</p>
    <ul class="sections sections-1">
      ${wiersz('#/nauka/wszystko', 'D-1', 'Wszystkie działy', ofi ? 'Mieszanka z całej bazy oficjalnej.' : 'Mieszanka z całego banku.')}
      ${wiersz('#/nauka/bledy', 'A-30', 'Moje błędy', `${bledy} ${odm(bledy, 'pytanie', 'pytania', 'pytań')} z błędem, jeszcze nieopanowane.`)}
      ${wiersz('#/nauka/trudne', 'A-30', 'Trudne pytania', `${trudne} ${odm(trudne, 'pytanie oznaczone', 'pytania oznaczone', 'pytań oznaczonych')} gwiazdką.`)}
      ${ofi ? wiersz('#/nauka/wlasne', 'B', 'Własne pytania z wyjaśnieniami', `${PYTANIA.length} pytań. ${statDzialu(PYTANIA).opan} opanowanych.`) : ''}
    </ul>
    <h2>Działy</h2>
    <ul class="sections">${dzialy().map(d => { const t = statDzialu(dzialPyt(d.id)); return wiersz(`#/nauka/${d.id}`, d.emblemat, d.nazwa, `${t.widz} z ${t.ile} przerobionych`, `<span class="sec-prog"><span class="num">${t.proc}%</span>${miernik(t.opan, t.ile)}</span>`); }).join('')}</ul>
  </div>`;
}

// ---- 3. seria pytań ----
function wybierzSerie(lista, n = 10) {
  const teraz = Date.now(), wg = q => kolejnosc(P.pyt[q.id], teraz);
  return tasuj(lista).sort((a, b) => wg(a) - wg(b)).slice(0, n);
}
function seria(id) {
  const lista = dzialPyt(id);
  const d = dzialy().find(x => x.id === id.replace(/^w-/, ''));
  const nazwa = d ? d.nazwa : { wszystko: 'Wszystkie działy', bledy: 'Moje błędy', trudne: 'Trudne pytania', oficjalne: 'Baza oficjalna', wlasne: 'Własne pytania' }[id] || '';
  if (!lista.length) {
    widok.innerHTML = `<div class="wrap page narrow"><p class="crumb"><a href="#/nauka">Nauka</a> › ${esc(nazwa)}</p><h1>${esc(nazwa)}</h1><p class="intro">${id === 'bledy' ? 'Brak błędów do poprawy. Tak trzymaj!' : id === 'trudne' ? 'Nie masz oznaczonych pytań. Użyj przycisku „Oznacz jako trudne” pod pytaniem w nauce albo w przeglądzie egzaminu.' : 'Brak pytań.'}</p><div class="row-btns">${btn('Wróć', '#/nauka', 'btn-y')}</div></div>`;
    return;
  }
  const pytania = wybierzSerie(lista).map(przygotuj), wyn = [];
  let i = 0, dobrze = 0;
  const pasSerii = () => pas(pytania.map((_, k) => k < wyn.length ? (wyn[k] ? 'ok' : 'bad') : k === i ? 'cur' : ''), `Postęp serii: ${wyn.length} z ${pytania.length}`);
  const pokaz = () => {
    const q = pytania[i];
    widok.innerHTML = `<div class="wrap page">
      <p class="crumb"><a href="#/nauka">Nauka</a> › ${esc(nazwa)} · pytanie ${i + 1}/${pytania.length} · ${waga(q.p)}</p>
      ${pasSerii()}
      <div class="qgrid${maMedia(q) ? '' : ' qgrid-solo'}">
        ${media(q, 'nauka')}
        <div class="qbody">
          <h1 class="q">${esc(q.q)}</h1>
          ${odpowiedzi(q)}
          <div class="feedback" aria-live="polite"></div>
          <div class="next" hidden><button type="button" class="btn btn-y" id="dalej">${i + 1 < pytania.length ? 'Następne pytanie' : 'Podsumowanie'}</button></div>
          ${gwiazdka(q)}
        </div>
      </div></div>`;
    widok.querySelectorAll('.ans').forEach(b => b.onclick = () => {
      const k = +b.dataset.k, ok = k === q.dobra;
      if (ok) dobrze++;
      wyn.push(ok);
      zapiszOdp(q.id, ok); zapisz();
      widok.querySelectorAll('.ans').forEach(x => { x.disabled = true; if (+x.dataset.k === q.dobra) x.classList.add('is-ok'); else if (x === b) x.classList.add('is-bad'); });
      widok.querySelector('.lane').outerHTML = pasSerii();
      widok.querySelector('.feedback').innerHTML = `<p class="verdict ${ok ? 'v-ok' : 'v-bad'}">${ok ? IKONA.ok + 'Dobrze!' : IKONA.zle + 'Źle.'} Poprawna odpowiedź: <strong>${tekstOdp(q, q.opcje, q.dobra)}</strong></p>${q.w ? `<p class="exp">${esc(q.w)}</p>` : ''}`;
      const nx = widok.querySelector('.next'); nx.hidden = false;
      $('#dalej').focus();
      $('#dalej').onclick = () => { i++; i < pytania.length ? pokaz() : koniec(); fokus(); };
    });
  };
  const koniec = () => {
    const t = statDzialu(lista);
    widok.innerHTML = `<div class="wrap page narrow">
      <p class="crumb"><a href="#/nauka">Nauka</a> › ${esc(nazwa)} · podsumowanie</p>
      ${pasSerii()}
      <h1 class="display-num">${dobrze}/${pytania.length} dobrze</h1>
      <p class="intro">${esc(nazwa)}: opanowane ${t.opan} z ${t.ile} pytań.</p>
      <div class="row-btns"><a class="btn btn-y" href="#/nauka/${id}" id="znowu">Kolejne 10 pytań</a>${btn('Inny dział', '#/nauka', 'btn-line-d')}</div>
    </div>`;
    $('#znowu').onclick = e => { e.preventDefault(); seria(id); fokus(); };
  };
  pokaz();
}

// ---- 4–5. egzamin próbny ----
function losujEgzamin(pula) {
  const wynik = [];
  for (const typ of ['tn', 'abc']) {
    const dostepne = tasuj(pula.filter(q => q.t === typ));
    const czesc = [];
    for (const [p, ile] of Object.entries(SKLAD[typ])) {
      const z = dostepne.filter(q => q.p == p && !czesc.includes(q)).slice(0, ile);
      // Za mało pytań o tej wadze: dobierz inne, ale licz punkty jak w prawdziwym arkuszu.
      while (z.length < ile) { const inne = dostepne.find(q => !czesc.includes(q) && !z.includes(q)); if (!inne) break; z.push(inne); }
      czesc.push(...z.map(q => Object.assign(q, { slot: +p })));
    }
    wynik.push(...tasuj(czesc));
  }
  return wynik.map(q => ({ ...przygotuj(q), slot: q.slot }));
}
function egzaminStart() {
  const ofi = OFI().length;
  widok.innerHTML = `<div class="wrap page narrow">
    <h1>Egzamin próbny</h1>
    <ul class="rules">
      <li><strong>32 pytania</strong>: 20 podstawowych (TAK/NIE) i 12 specjalistycznych (A/B/C).</li>
      <li>Część podstawowa: <strong>20 s</strong> na zapoznanie się z pytaniem, potem <strong>15 s</strong> na odpowiedź. Specjalistyczna: <strong>50 s</strong>.</li>
      <li>Nie da się wrócić do pytania. Łącznie <strong>25 minut</strong>.</li>
      <li>Maksymalnie <strong>${MAX} pkt</strong>, zdajesz od <strong>${PROG} pkt</strong>.</li>
    </ul>
    ${ofi ? `<fieldset class="choice"><legend>Pytania</legend>
      <label><input type="radio" name="zr" value="oficjalne" checked> Baza oficjalna (${ofi} pytań)</label>
      <label><input type="radio" name="zr" value="wlasne"> Własny bank (${PYTANIA.length} pytań)</label>
      <label><input type="radio" name="zr" value="mix"> Oba</label></fieldset>` : ''}
    <div class="row-btns"><button type="button" class="btn btn-y" id="start">Rozpocznij egzamin</button></div>
  </div>`;
  $('#start').onclick = () => {
    const zr = widok.querySelector('input[name=zr]:checked')?.value || 'wlasne';
    egzamin(zr === 'oficjalne' ? OFI() : zr === 'mix' ? wszystkie() : PYTANIA, zr);
  };
}

function egzamin(pula, zrodlo) {
  const lista = losujEgzamin(pula);
  const odp = [];
  const CALOSC = 25 * 60 * 1000, koniecCalosci = Date.now() + CALOSC;
  let i = 0, faza, fazaKoniec, wybor = null, tik;
  const fmt = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${String(s / 60 | 0).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };

  const ustawFaze = (f, sek) => {
    faza = f; fazaKoniec = sek ? Date.now() + sek * 1000 : Infinity;
    if (!sek) { const fc = $('#faza-czas'), fp = $('#faza-pasek'); if (fc) fc.textContent = ''; if (fp) fp.style.width = '100%'; }
    const fl = $('#faza-nazwa'); if (fl) fl.textContent = { czyt: 'Zapoznanie z pytaniem', film: 'Odtwarzanie filmu', odp: 'Czas na odpowiedź' }[f];
    const st = $('#start-pyt'); if (st) st.hidden = f !== 'czyt';
    const gr = $('#graj'); if (gr) gr.hidden = f !== 'czyt';
  };
  const poCzytaniu = () => {
    const film = $('#film');
    if (film && faza === 'czyt') { ustawFaze('film'); film.onended = () => ustawFaze('odp', 15); film.play().catch(() => ustawFaze('odp', 15)); }
    else ustawFaze('odp', lista[i].t === 'tn' ? 15 : 50);
  };
  const pokaz = () => {
    const q = lista[i]; wybor = null;
    widok.innerHTML = `<div class="exam">
      <div class="exam-bar"><div class="wrap exam-bar-in">
        <p class="count">Pytanie <strong>${i + 1}</strong>/32 · część ${i < 20 ? 'podstawowa' : 'specjalistyczna'} · <strong>${q.slot} pkt</strong></p>
        <p class="clock">Do końca: <strong id="calosc">${fmt(koniecCalosci - Date.now())}</strong></p>
        <div class="budget" aria-hidden="true"><i id="budzet"></i></div>
      </div></div>
      <div class="wrap page">
        ${pas(lista.map((_, k) => k < i ? 'done' : k === i ? 'cur' : ''), `Postęp egzaminu: pytanie ${i + 1} z 32`, true)}
        <div class="phase"><span id="faza-nazwa"></span><strong id="faza-czas" class="num"></strong><span class="phase-bar" aria-hidden="true"><i id="faza-pasek"></i></span>
          <button type="button" class="btn btn-y btn-sm" id="start-pyt" hidden>Start</button></div>
        <div class="qgrid${maMedia(q) ? '' : ' qgrid-solo'}">
          ${media(q, 'egzamin')}
          <div class="qbody">
            <h1 class="q">${esc(q.q)}</h1>
            ${odpowiedzi(q, 'aria-pressed="false"')}
            <div class="next"><button type="button" class="btn btn-y" id="nastepne">${i < 31 ? 'Następne pytanie' : 'Zakończ egzamin'}</button></div>
          </div>
        </div>
      </div></div>`;
    widok.querySelectorAll('.ans').forEach(b => b.onclick = () => { wybor = +b.dataset.k; widok.querySelectorAll('.ans').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    $('#start-pyt').onclick = poCzytaniu;
    if ($('#graj')) $('#graj').onclick = poCzytaniu;
    $('#nastepne').onclick = dalej;
    if (q.t === 'tn') ustawFaze('czyt', 20); else ustawFaze('odp', 50);
  };
  const dalej = () => {
    const q = lista[i];
    odp.push([q.id, wybor, wybor === q.dobra, q.slot, q.opcje, q.dobra]);
    if (wybor !== null) zapiszOdp(q.id, wybor === q.dobra);
    i++;
    if (i < lista.length && Date.now() < koniecCalosci) { pokaz(); fokus(); } else koniec();
  };
  const koniec = () => {
    clearInterval(tik);
    ustawEgzamin(false);
    while (odp.length < lista.length) { const q = lista[odp.length]; odp.push([q.id, null, false, q.slot, q.opcje, q.dobra]); }
    const pkt = odp.reduce((a, o) => a + (o[2] ? o[3] : 0), 0);
    P.egz.push({ data: Date.now(), pkt, zrodlo, odp: odp.map(([id, w, ok, slot, opcje, dobra]) => [id, w, ok ? 1 : 0, slot, opcje, dobra]) });
    zapisz();
    history.replaceState(null, '', `#/wyniki/${P.egz.length - 1}`);
    przegladEgzaminu(P.egz.length - 1, true);
    fokus();
  };
  tik = setInterval(() => {
    const teraz = Date.now();
    const c = $('#calosc'); if (c) c.textContent = fmt(koniecCalosci - teraz);
    const b = $('#budzet'); if (b) b.style.width = `${Math.min(100, (1 - (koniecCalosci - teraz) / CALOSC) * 100)}%`;
    if (teraz >= koniecCalosci) { dalej(); return; }
    if (fazaKoniec !== Infinity) {
      const q = lista[i], pelny = faza === 'czyt' ? 20 : q.t === 'tn' ? 15 : 50;
      const zostalo = fazaKoniec - teraz;
      const fc = $('#faza-czas'), fp = $('#faza-pasek');
      if (fc) fc.textContent = Math.max(0, Math.ceil(zostalo / 1000)) + ' s';
      if (fp) fp.style.width = Math.max(0, 100 * zostalo / (pelny * 1000)) + '%';
      if (zostalo <= 0) faza === 'czyt' ? poCzytaniu() : dalej();
    }
  }, 200);
  sprzatanie = () => clearInterval(tik);
  ustawEgzamin(true);
  pokaz();
  fokus();
}

// ---- 6. wynik i przegląd ----
function przegladEgzaminu(n, swiezy) {
  const e = P.egz[n];
  if (!e) { location.hash = '#/wyniki'; return; }
  const zdany = e.pkt >= PROG, zle = e.odp.filter(o => !o[2] && poId(o[0])).length;
  const pozycje = e.odp.map(([id, w, ok, slot, opcje, dobra], k) => {
    const q = poId(id);
    if (!q) return '';
    return `<li${ok ? ' class="r-dobra"' : ''}><details><summary><span class="num">${k + 1}</span><span class="mk ${ok ? 'mk-ok' : 'mk-bad'}" aria-label="${ok ? 'dobrze' : 'źle'}">${ok ? IKONA.ok : IKONA.zle}</span><span class="rq">${esc(q.q)}</span>${waga(slot)}</summary>
      <div class="rbody">${media(q, 'nauka')}<p>Twoja odpowiedź: <strong>${tekstOdp(q, opcje, w)}</strong> · poprawna: <strong>${tekstOdp(q, opcje, dobra)}</strong></p>${q.w ? `<p class="exp">${esc(q.w)}</p>` : ''}${gwiazdka(q)}</div></details></li>`;
  }).join('');
  widok.innerHTML = `<div class="wrap page">
    <p class="crumb">${swiezy ? 'Koniec egzaminu' : `<a href="#/wyniki">Wyniki</a> › ${data(e.data)}`}</p>
    <div class="result ${zdany ? 'r-ok' : 'r-bad'}">
      <h1 class="display-num">${e.pkt}/${MAX} pkt – wynik ${zdany ? 'pozytywny' : 'negatywny'}</h1>
      <div class="scorebar" aria-hidden="true"><i style="width:${e.pkt / MAX * 100}%"></i><b style="left:${PROG / MAX * 100}%"></b></div>
      <p class="intro">${zdany ? 'Gratulacje! Powtórz to kilka razy z rzędu – wtedy można iść na egzamin.' : `Brakuje ${PROG - e.pkt} pkt do progu ${PROG}.`} Błędnych odpowiedzi: ${e.odp.filter(o => !o[2] && o[1] !== null).length}, bez odpowiedzi: ${e.odp.filter(o => o[1] === null).length}.</p>
      <div class="row-btns">${btn('Kolejny egzamin', '#/egzamin', 'btn-y')}${btn('Popraw błędy', '#/nauka/bledy', 'btn-line-d')}</div>
    </div>
    <h2>Przegląd odpowiedzi</h2>
    ${zle ? `<label class="filtr"><input type="checkbox" id="tylko-bledne"> Tylko błędne i pominięte (${zle})</label>` : ''}
    <ol class="review">${pozycje}</ol></div>`;
  if (zle) $('#tylko-bledne').onchange = ev => widok.querySelector('.review').classList.toggle('tylko-bledne', ev.target.checked);
}

// ---- 7. wyniki ----
function wyniki() {
  const e = P.egz, od = Math.max(0, e.length - 20);
  const zrodla = { wlasne: 'własne', oficjalne: 'oficjalne', mix: 'oba' };
  widok.innerHTML = `<div class="wrap page">
    <h1>Wyniki</h1>
    <h2>Egzaminy próbne</h2>
    ${e.length ? `
    <figure class="chart"><figcaption>Wyniki ostatnich egzaminów</figcaption>
      <div class="plot"><span class="stopline" style="bottom:${PROG / MAX * 100}%"><span>próg ${PROG}</span></span>
        ${e.slice(od).map((x, k) => `<a class="bar ${x.pkt >= PROG ? 'b-ok' : 'b-bad'}" href="#/wyniki/${od + k}" style="--h:${x.pkt / MAX * 100}%" aria-label="${data(x.data)}: ${x.pkt} pkt, ${x.pkt >= PROG ? 'zdany' : 'niezdany'}"><span>${x.pkt}</span></a>`).join('')}
      </div>
      <p class="legend"><span class="lg lg-ok"></span>zdany <span class="lg lg-bad"></span>niezdany</p>
    </figure>
    <div class="tablewrap"><table class="t-exams"><thead><tr><th>Data</th><th>Punkty</th><th>Wynik</th><th>Pytania</th></tr></thead><tbody>
      ${e.map((x, k) => [x, k]).reverse().slice(0, 15).map(([x, k]) => `<tr><td><a href="#/wyniki/${k}">${data(x.data)}</a></td><td class="num">${x.pkt}/${MAX}</td><td><span class="tag ${x.pkt >= PROG ? 'tag-ok' : 'tag-bad'}">${x.pkt >= PROG ? 'zdany' : 'niezdany'}</span></td><td>${zrodla[x.zrodlo] || ''}</td></tr>`).join('')}
    </tbody></table></div>` : '<p class="empty">Nie masz jeszcze żadnego egzaminu. <a href="#/egzamin">Zrób pierwszy.</a></p>'}
    <h2>Skuteczność w działach</h2>
    <div class="tablewrap"><table><thead><tr><th>Dział</th><th>Opanowane</th><th>Poprawne odpowiedzi</th></tr></thead><tbody>
      ${dzialy().map(d => { let ok = 0, wsz = 0; const lista = dzialPyt(d.id); for (const q of lista) { const s = P.pyt[q.id]; if (s) { ok += s[0]; wsz += s[0] + s[1]; } } const t = statDzialu(lista);
        return `<tr><td><a href="#/nauka/${d.id}">${esc(d.nazwa)}</a></td><td><span class="cell-prog">${miernik(t.opan, t.ile)}<span class="num">${t.opan}/${t.ile}</span></span></td><td class="num">${wsz ? Math.round(100 * ok / wsz) + '%' : '–'}</td></tr>`; }).join('')}
    </tbody></table></div>
    <h2>Twój postęp</h2>
    <p class="intro">Postęp jest zapisywany w pliku <code>dane/postep.json</code> (i w przeglądarce). Kopię możesz pobrać i wczytać na innym komputerze.</p>
    <div class="row-btns"><button type="button" class="btn btn-line-d" id="eksport">Pobierz kopię</button><button type="button" class="btn btn-line-d" id="import">Wczytaj kopię</button><button type="button" class="btn btn-line-d" id="reset">Zacznij od nowa</button>
      <input type="file" id="plik" accept=".json,application/json" hidden></div>
  </div>`;
  $('#eksport').onclick = eksportuj;
  $('#import').onclick = () => $('#plik').click();
  $('#plik').onchange = ev => ev.target.files[0] && importuj(ev.target.files[0]);
  $('#reset').onclick = resetuj;
}

// ---- 8–9. przepisy ----
const wstawZnaki = html => html.replace(/\[\[([A-Z]-[\w]+)\]\]/g, (_, k) => `<span class="isign" title="${esc(ZNAK[k]?.nazwa || k)}">${znak(k, 'sign-inline')}</span>`);
function lekcjeLista() {
  widok.innerHTML = `<div class="wrap page">
    <h1>Przepisy w pigułce</h1>
    <p class="intro">Najważniejsze zasady, liczby i pułapki – krótko, z odnośnikami do pytań.</p>
    <ol class="sections sections-1 lessons">${LEKCJE.map(l => { const d = DZIALY.find(x => x.id === l.id), n = d ? dzialPyt(d.id).length : 0;
      return `<li><a href="#/lekcje/${l.id}">${emblemat(d ? d.emblemat : 'B')}<span class="sec-txt"><strong>${esc(l.tytul)}</strong><span>${d ? `${n} ${odm(n, 'pytanie', 'pytania', 'pytań')} w dziale` : 'Zasady, czas, punktacja'}</span></span></a></li>`; }).join('')}</ol>
  </div>`;
}
function lekcja(id) {
  const l = LEKCJE.find(x => x.id === id);
  if (!l) { location.hash = '#/lekcje'; return; }
  const k = LEKCJE.indexOf(l), nast = LEKCJE[k + 1];
  const d = DZIALY.find(x => x.id === id);
  widok.innerHTML = `<div class="wrap page"><article class="lesson">
    <p class="crumb"><a href="#/lekcje">Przepisy</a> › ${esc(l.tytul)}</p>
    <h1>${esc(l.tytul)}</h1>
    <div class="prose">${wstawZnaki(l.html)}</div>
    <div class="row-btns">${d ? btn(`Sprawdź się: ${esc(d.nazwa)}`, `#/nauka/${d.id}`, 'btn-y') : btn('Spróbuj egzaminu', '#/egzamin', 'btn-y')}${d && OFI().length ? btn('Pytania z wyjaśnieniami', `#/nauka/w-${d.id}`, 'btn-line-d') : ''}${nast ? btn(`Dalej: ${esc(nast.tytul)}`, `#/lekcje/${nast.id}`, 'btn-line-d') : ''}</div>
  </article></div>`;
}

// ---- 10–11. znaki ----
function atlas() {
  widok.innerHTML = `<div class="wrap page">
    <h1>Znaki i sygnały</h1>
    <p class="intro">${ZNAKI.length} ${odm(ZNAKI.length, 'znak', 'znaki', 'znaków')} z opisem. Piktogramy są uproszczone, ale kształty i kolory odpowiadają prawdziwym znakom.</p>
    <div class="row-btns">${btn('Quiz ze znaków', '#/znaki/quiz', 'btn-y')}</div>
    <p class="szukaj"><label>Szukaj znaku <input type="search" id="szukaj-znaku" placeholder="kod lub nazwa, np. A-7 albo ustąp" autocomplete="off"></label> <span id="ile-znakow" role="status"></span></p>
    ${GRUPY_ZNAKOW.map(([g, nazwa, opis]) => `<section class="sgroup"><div class="sgroup-head"><h2>${esc(nazwa)}</h2><a href="#/znaki/quiz/${g}">Quiz: ${esc(nazwa.toLowerCase())}</a></div><p class="gdesc">${esc(opis)}</p>
      <ul class="atlas">${ZNAKI.filter(z => z.grupa === g).map(z => { const s = P.znaki[z.kod];
        return `<li data-kod="${z.kod}"><details><summary>${znak(z.kod, 'sign', { ozdobny: true })}<span><strong>${z.kod}</strong> ${esc(z.nazwa)}</span>${s ? `<span class="mk ${s[2] ? 'mk-ok' : 'mk-bad'}" aria-label="ostatnio ${s[2] ? 'dobrze' : 'źle'}">${s[2] ? IKONA.ok : IKONA.zle}</span>` : ''}</summary><p>${esc(z.opis)}</p></details></li>`; }).join('')}</ul></section>`).join('')}
  </div>`;
  $('#szukaj-znaku').oninput = e => {
    let ile = 0;
    widok.querySelectorAll('.sgroup').forEach(sekcja => {
      let wSekcji = 0;
      sekcja.querySelectorAll('li[data-kod]').forEach(li => { li.hidden = !pasujeZnak(ZNAKI.find(z => z.kod === li.dataset.kod), e.target.value); if (!li.hidden) wSekcji++; });
      sekcja.hidden = !wSekcji; ile += wSekcji;
    });
    $('#ile-znakow').textContent = !e.target.value.trim() ? '' : ile ? `Znaleziono: ${ile}` : 'Nie ma takiego znaku.';
  };
}
function quizZnakow(g) {
  const grupa = g && GRUPY_ZNAKOW.find(x => x[0] === g);
  const pula = ZNAKI.filter(z => !g || z.grupa === g);
  let nr = 0, dobrze = 0;
  const wyn = [];
  const wg = z => { const s = P.znaki[z.kod]; return !s ? 1 : s[2] ? 2 + Math.random() : 0; };
  const kolejka = tasuj(pula).sort((a, b) => wg(a) - wg(b)).slice(0, 10);
  const okruszki = () => `<a href="#/znaki">Znaki</a> › Quiz${grupa ? ` (${esc(grupa[1].toLowerCase())})` : ''}`;
  const pasQuizu = () => pas(kolejka.map((_, k) => k < wyn.length ? (wyn[k] ? 'ok' : 'bad') : k === nr ? 'cur' : ''), `Postęp quizu: ${wyn.length} z ${kolejka.length}`);
  const pokaz = () => {
    const z = kolejka[nr];
    const podobne = tasuj(ZNAKI.filter(x => x !== z && x.grupa === z.grupa)).slice(0, 2);
    const inne = podobne.length < 2 ? tasuj(ZNAKI.filter(x => x !== z && !podobne.includes(x))).slice(0, 2 - podobne.length) : [];
    const opcje = tasuj([z, ...podobne, ...inne]);
    widok.innerHTML = `<div class="wrap page">
      <p class="crumb">${okruszki()} · ${nr + 1}/${kolejka.length}</p>
      ${pasQuizu()}
      <div class="qgrid">
        <figure class="media media-sign">${znak(z.kod, 'sign').replace(/<title>.*?<\/title>/, '').replace(/aria-label="[^"]*"/, 'aria-label="Znak do rozpoznania"')}</figure>
        <div class="qbody">
          <h1 class="q">Co oznacza ten znak?</h1>
          <div class="answers" role="group" aria-label="Odpowiedzi">${opcje.map((o, k) => `<button type="button" class="ans" data-k="${o.kod}"><span class="key">${'ABC'[k]}</span><span class="lbl">${esc(o.nazwa)}</span></button>`).join('')}</div>
          <div class="feedback" aria-live="polite"></div>
          <div class="next" hidden><button type="button" class="btn btn-y" id="dalej">${nr + 1 < kolejka.length ? 'Następny znak' : 'Podsumowanie'}</button></div>
        </div></div></div>`;
    widok.querySelectorAll('.ans').forEach(b => b.onclick = () => {
      const ok = b.dataset.k === z.kod; if (ok) dobrze++;
      wyn.push(ok);
      const s = P.znaki[z.kod] || [0, 0, 0]; s[ok ? 0 : 1]++; s[2] = ok ? 1 : 0; P.znaki[z.kod] = s; zapisz();
      widok.querySelectorAll('.ans').forEach(x => { x.disabled = true; if (x.dataset.k === z.kod) x.classList.add('is-ok'); else if (x === b) x.classList.add('is-bad'); });
      widok.querySelector('.lane').outerHTML = pasQuizu();
      widok.querySelector('.feedback').innerHTML = `<p class="verdict ${ok ? 'v-ok' : 'v-bad'}">${ok ? IKONA.ok + 'Dobrze!' : IKONA.zle + 'Źle.'} <strong>${z.kod} ${esc(z.nazwa)}</strong></p><p class="exp">${esc(z.opis)}</p>`;
      widok.querySelector('.next').hidden = false;
      $('#dalej').focus();
      $('#dalej').onclick = () => {
        nr++;
        if (nr < kolejka.length) { pokaz(); fokus(); return; }
        widok.innerHTML = `<div class="wrap page narrow"><p class="crumb">${okruszki()} · podsumowanie</p>${pasQuizu()}<h1 class="display-num">${dobrze}/${kolejka.length} znaków</h1>
          <div class="row-btns"><a class="btn btn-y" href="#/znaki/quiz${g ? '/' + g : ''}" id="znowu">Jeszcze raz</a>${btn('Atlas znaków', '#/znaki', 'btn-line-d')}</div></div>`;
        $('#znowu').onclick = e => { e.preventDefault(); quizZnakow(g); fokus(); };
        fokus();
      };
    });
  };
  pokaz();
}

// ---- 12. baza oficjalna ----
function oficjalne() {
  const o = OFI(), info = window.OFICJALNE_INFO;
  const filmy = o.filter(q => /\.(mp4|webm|m4v|mov)$/i.test(q.m || '')).length, wmv = o.filter(q => /\.wmv$/i.test(q.m || '')).length;
  widok.innerHTML = `<div class="wrap page"><div class="lesson">
    <h1>Baza oficjalna</h1>
    ${o.length ? `<p class="intro"><strong>Zaimportowano ${o.length} pytań dla kategorii B</strong>${info ? ` z pliku <code>${esc(info.plik)}</code> (${new Date(info.data).toLocaleDateString('pl-PL')})` : ''}.</p>
      <p>Podstawowe: ${o.filter(q => q.t === 'tn').length}, specjalistyczne: ${o.filter(q => q.t === 'abc').length}. Filmów: ${filmy}${wmv ? `, w formacie WMV (nie zagrają): ${wmv}` : ''}.</p>
      <div class="row-btns">${btn('Ucz się z bazy oficjalnej', '#/nauka/oficjalne', 'btn-y')}${btn('Egzamin z bazy oficjalnej', '#/egzamin', 'btn-line-d')}</div>`
      : '<p class="intro">Nie masz jeszcze zaimportowanej bazy. Do tego czasu ćwiczysz na własnym banku pytań (ponad 300 pytań z wyjaśnieniami).</p>'}
    <div class="prose">
      <h2>${o.length ? 'Aktualizacja bazy' : 'Jak pobrać prawdziwe pytania'}</h2>
      <p>Ministerstwo Infrastruktury publikuje za darmo bazę pytań używaną w WORD (pytania, zdjęcia i filmy). Pytania nie mają wyjaśnień, ale wyglądają dokładnie tak jak na egzaminie.</p>
      <p>Jedno polecenie w Terminalu, uruchomione w folderze aplikacji, pobiera arkusz i tylko multimedia kat. B (ok. 7 GB, filmy zamienia na MP4) i importuje wszystko:</p>
      <pre><code>python3 -I pobierz_baze.py</code></pre>
      <p>Gdy ministerstwo opublikuje nową wersję bazy (strona <strong>gov.pl/web/infrastruktura/prawo-jazdy</strong>), skopiuj nowe linki i podaj je skryptowi – szczegóły w README.</p>
    </div>
    <p class="foot">Importer bierze tylko pytania kategorii B i kopiuje do <code>oficjalne/media</code> tylko ich multimedia.</p>
  </div></div>`;
}

// ---- start aplikacji ----
addEventListener('hashchange', trasa);
// Powrót do karty: świeży postęp z serwera, żeby stara karta nie nadpisała tego, co zrobiłeś na innym urządzeniu.
document.addEventListener('visibilitychange', () => { if (!document.hidden) wczytaj(); });
(async () => {
  await wczytaj();
  await new Promise(r => { const s = document.createElement('script'); s.src = 'oficjalne/pytania.js'; s.onload = s.onerror = r; document.body.append(s); });
  OFI().forEach(q => q.d = dzialOficjalny(q.q));
  trasa();
})();
