// Skrzyżowania widziane z góry. Twój samochód jest czerwony i zawsze nadjeżdża od dołu (S).
// sc = { typ: 'x'|'t'|'rondo', znaki: {S:['A-7']}, swiatla: {S:'r'}, auta: [{w:'S', k:'L', ty:true, l:'A', typ:'auto'|'tram'|'karetka'|'rower'}], tory: true, zebra: ['E'], piesi: [{x, y}] }
const SC = {
  // środek pojazdu na wlocie i obrót (pojazd rysowany przodem do góry)
  poz: { S: [172, 248, 0], N: [128, 52, 180], W: [52, 172, 90], E: [248, 128, 270] },
  tram: { S: [165, 250, 0], N: [135, 50, 180] },
  znakPoz: { S: [206, 206], N: [64, 64], W: [64, 206], E: [206, 64] },
  // trasa manewru w układzie pojazdu (przód = -y)
  trasa: {
    P: 'M0 -26 V-52 Q0 -76 26 -76 H58',
    S: 'M0 -26 V-150',
    L: 'M0 -26 V-96 Q0 -120 -26 -120 H-96',
    Z: 'M0 -26 V-90 Q0 -112 -22 -112 Q-44 -112 -44 -90 V-50',
  },
};

function pojazd(p) {
  const [x, y, r] = (p.typ === 'tram' ? SC.tram : SC.poz)[p.w] || p.xy;
  const obrot = p.obrot ?? r;
  const kolor = p.ty ? '#e03131' : p.typ === 'karetka' ? '#fff' : p.kolor || '#2f6fd1';
  let ciało;
  if (p.typ === 'tram') ciało = `<rect x="-13" y="-46" width="26" height="92" rx="6" fill="#f4c20d" stroke="#6b5400" stroke-width="2"/><rect x="-9" y="-40" width="18" height="10" fill="#334"/>`;
  else if (p.typ === 'rower') ciało = `<rect x="-3" y="-14" width="6" height="28" rx="3" fill="#222"/><rect x="-9" y="-4" width="18" height="5" rx="2" fill="#2a9d8f"/>`;
  else ciało = `<rect x="-12" y="-21" width="24" height="42" rx="6" fill="${kolor}" stroke="#222" stroke-width="1.5"/><rect x="-9" y="-12" width="18" height="9" rx="2" fill="#bcd"/>` +
    (p.typ === 'karetka' ? '<rect x="-9" y="-1" width="7" height="5" fill="#1f5fff"/><rect x="2" y="-1" width="7" height="5" fill="#1f5fff"/><path d="M-4 9 H4 M0 5 V13" stroke="#e03131" stroke-width="3"/>' : '');
  const trasa = p.k ? `<path d="${SC.trasa[p.k]}" fill="none" stroke="${p.ty ? '#e03131' : '#1d3f8f'}" stroke-width="4" stroke-dasharray="${p.ty ? '' : '7 5'}" marker-end="url(#grot${p.ty ? 'T' : ''})" opacity=".9"/>` : '';
  const etykieta = p.ty ? 'TY' : p.l || '';
  return `<g transform="translate(${x} ${y}) rotate(${obrot})">${trasa}${ciało}</g>` +
    (etykieta ? `<text x="${x}" y="${y + 5}" text-anchor="middle" font-family="DIN Alternate, Arial, sans-serif" font-size="14" font-weight="700" fill="${p.ty ? '#fff' : p.typ === 'karetka' ? '#111' : '#fff'}">${etykieta}</text>` : '');
}

function sygnalizator(x, y, stan) {
  const k = { r: ['#e5262b', '#444', '#444'], ry: ['#e5262b', '#f6c400', '#444'], y: ['#444', '#f6c400', '#444'], g: ['#444', '#444', '#2bd56b'], s2: ['#e5262b', '#444', '#444'] }[stan];
  return `<g transform="translate(${x} ${y})"><rect x="-8" y="-24" width="16" height="48" rx="4" fill="#222"/>` +
    k.map((c, i) => `<circle cx="0" cy="${-14 + i * 14}" r="5.5" fill="${c}"/>`).join('') +
    (stan === 's2' ? '<rect x="9" y="8" width="16" height="14" rx="2" fill="#222"/><path d="M12 15 H21 M18 11 L22 15 L18 19" stroke="#2bd56b" stroke-width="2.5" fill="none"/>' : '') + '</g>';
}

function rysujScene(sc) {
  const trawa = '#cfe1b9', jezdnia = '#6b7078', chodnik = '#d8d4ca';
  const ramiona = sc.typ === 't' ? ['S', 'W', 'E'] : ['S', 'N', 'W', 'E'];
  let s = `<svg viewBox="0 0 300 300" role="img" aria-label="Sytuacja na skrzyżowaniu"><defs>
    <marker id="grot" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L10 5 L0 10Z" fill="#1d3f8f"/></marker>
    <marker id="grotT" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L10 5 L0 10Z" fill="#e03131"/></marker></defs>
    <rect width="300" height="300" fill="${trawa}"/>`;
  if (sc.typ === 'rondo') {
    s += `<rect x="96" y="0" width="108" height="300" fill="${chodnik}"/><rect x="0" y="96" width="300" height="108" fill="${chodnik}"/>
      <rect x="105" y="0" width="90" height="300" fill="${jezdnia}"/><rect x="0" y="105" width="300" height="90" fill="${jezdnia}"/>
      <circle cx="150" cy="150" r="100" fill="${jezdnia}"/><circle cx="150" cy="150" r="42" fill="${trawa}" stroke="#fff" stroke-width="3"/>`;
  } else {
    s += `<rect x="96" y="${sc.typ === 't' ? 96 : 0}" width="108" height="${sc.typ === 't' ? 204 : 300}" fill="${chodnik}"/><rect x="0" y="96" width="300" height="108" fill="${chodnik}"/>
      <rect x="105" y="${sc.typ === 't' ? 105 : 0}" width="90" height="${sc.typ === 't' ? 195 : 300}" fill="${jezdnia}"/><rect x="0" y="105" width="300" height="90" fill="${jezdnia}"/>`;
    // osie jezdni poza skrzyżowaniem
    const os = 'stroke="#fff" stroke-width="3" stroke-dasharray="14 10"';
    if (ramiona.includes('N')) s += `<path d="M150 0 V100" ${os}/>`;
    s += `<path d="M150 200 V300" ${os}/><path d="M0 150 H100" ${os}/><path d="M200 150 H300" ${os}/>`;
  }
  if (sc.tory) s += [129, 141, 159, 171].map(x => `<path d="M${x} 0 V300" stroke="#3b3f45" stroke-width="3"/>`).join('');
  for (const w of sc.zebra || []) {
    const pas = i => ({ S: `<rect x="${108 + i * 15}" y="212" width="9" height="26" fill="#fff"/>`, N: `<rect x="${108 + i * 15}" y="62" width="9" height="26" fill="#fff"/>`,
      W: `<rect x="62" y="${108 + i * 15}" width="26" height="9" fill="#fff"/>`, E: `<rect x="212" y="${108 + i * 15}" width="26" height="9" fill="#fff"/>` })[w];
    for (let i = 0; i < 6; i++) s += pas(i);
  }
  for (const [w, lista] of Object.entries(sc.znaki || {})) {
    const [x, y] = SC.znakPoz[w];
    lista.forEach((kod, i) => { s += `<g transform="translate(${x - 15} ${y - 15 + i * 32})"><svg width="30" height="30" viewBox="0 0 100 100">${rysujZnak(kod).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg></g>`; });
  }
  for (const [w, stan] of Object.entries(sc.swiatla || {})) {
    const [x, y] = SC.znakPoz[w];
    s += sygnalizator(x + (w === 'S' || w === 'E' ? 30 : -30), y + (w === 'S' || w === 'W' ? 34 : -34), stan);
  }
  for (const p of sc.piesi || []) s += `<g transform="translate(${p.x} ${p.y})"><circle r="6" cy="-8" fill="#7a3db8"/><rect x="-5" y="-2" width="10" height="14" rx="4" fill="#7a3db8"/></g>`;
  for (const p of sc.auta || []) s += pojazd(p);
  return s + '</svg>';
}
