{
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const el = (t, o = {}, ...k) => { const e = Object.assign(document.createElement(t), o); e.append(...k); return e; };
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, load = s => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = s; });
const press = (box, b) => $$('button', box).forEach(x => x.setAttribute('aria-pressed', x === b));

/* ---------- copy ---------- */
const ARR = [['vip', 'The drive-up', 'VIP arrival under a canopy that carries the day.'], ['garage', 'The drive-in', 'The garage becomes the first gallery. The ramp rolls ABSTRACTIA under the wheels.'], ['walkup', 'The walk-up', 'For everybody arriving on foot. The whole front is the poster.']];
const ROOMS = [['court', 'The Atrium', 'One ABSTRACTIA, every surface. The room everyone meets in.'], ['parade', 'The Long Gallery', 'Full-height walls that carry a single day from end to end.'], ['rotunda', 'The Rotunda', 'Skelevaggio and company in full dress, in the round.'], ['audience', 'The Audience', 'Two characters, one conversation, ABSTRACTIA on the walls around them.'], ['corridor', 'Pepavaggio Passage', 'The connecting corridor, dressed by Pepavaggio.'], ['vitrine', 'Illuvium Beach', 'An augmented reality vitrine, curated by Maxximillian.'], ['console', 'The Console', 'One screen, one figure, one long look.']];
const HOUSE = [['Every day', 'A new ABSTRACTIA opens with the doors. We touch it, change it, hear it and stand inside it.'], ['Every week', 'Working nights for artists, technologists and brands. Small rooms, useful introductions.'], ['Every month', 'An industry evening hosted with a partner, from tokenized art to stage design.'], ['Tentpoles', 'Flagship events timed to the Las Vegas calendar in art, design, tech, crypto and entertainment.'], ['The Shop', 'Kiosks throughout the house take orders for art and merchandise and ship them home.'], ['You May Also Like', 'A second shop for other abstract and digital artists whose aesthetic keeps good company.'], ['The Tea Room', 'Tea, coconut water and high quality plant-based food, machine-dispensed and kind to the planet.'], ['24 Hours of ABSTRACTIA', 'Twenty-four curators, seven pieces each. A ring of twenty-four pedestals, one for every hour.'], ['The Vault', 'Decentralized storage for the archive, shown as part of the exhibition. Storage and chain partners are invited to build it with us.']];
const SITES = { today: ['ABSTRACTIA Today', 'The gallery. A new piece every day.', 'https://abstractia-today.pages.dev/'], arcade: ['The ABSTRACTIA Arcade', 'Walk the arches online.', 'https://abstractia-arcade.netlify.app/'], xr: ['ABSTRACTIA XR', 'The series in augmented reality.', 'https://abstractiaxr.netlify.app/'], beach: ['ABSTRACTIA Beach', 'The portal, the beach and all four chains.', 'https://maxximillian-art.netlify.app/abstractia/'], pathless: ['The Pathless Travel', 'ABSTRACTIA 319, its own small universe.', 'https://maxximillian-art.netlify.app/pathless-travel/'], artist: ['Maxximillian', 'The artist, the characters, the exhibitions.', 'https://maxximillian-art.netlify.app/artist/'] };
const READS = [
  { t: 'Loving', s: 'On Loving Day, interracial love and ABSTRACTIA 163.', w: 163, u: 'https://paragraph.com/@maxximillian.eth/celebrating-loving-day-interracial-love', b: 'Maxximillian marks Loving Day with an essay on interracial love, and with ABSTRACTIA 163, Loving, made for the occasion. The essay is published on Paragraph.' },
  { t: 'Art on Bitcoin', s: 'With Bad Machine and the ACME protocol. ABSTRACTIA 217, Breakfast of Champions.', w: 217, u: 'https://paragraph.com/@n3w-m0n3y/art-on-bitcoin-with-bad-machine-and-acme-protocol', b: 'ABSTRACTIA 217, Breakfast of Champions, travels with an article on putting art on Bitcoin, written around Bad Machine and the ACME protocol. It is published on Paragraph.' },
  { t: 'Desert Rain', s: 'The note behind ABSTRACTIA 156, in the artist\'s own feed.', w: 156, u: 'https://x.com/maxximillian/status/2062975503083135110', b: 'ABSTRACTIA 156, Desert Rain, was released with a note from the artist, posted on X.' },
  { t: 'How ABSTRACTIA works', s: 'The short version, in the artist\'s words.', b: null }];
const YT = (id, t, p) => ({ id, t, p });
const LIB = {
  'Exhibitions': [YT('ZxKJULMbSkU', 'The yacht exhibition', 'Miami Art Week 2025, organized by One Love Art DAO.'), YT('p-ZSQt_hYXI', 'Harmonic Ethos, tour part one', 'Skelevaggio leads the walk.'), YT('6Xqh4tRGDH8', 'Skelevaggio Stands By The Sea', 'From Harmonic Ethos.'), YT('PL8UFMHr2AU', 'Skelevaggio Stands With Change', 'From Harmonic Ethos.')],
  'Films': [YT('tTYCvV9_Nps', 'Pepavaggio, the film', 'The frog gets the master treatment.'), YT('H-W23IBrkrk', 'Transfer of Value', 'Skelevaggio on what looking is worth.'), YT('QZORIG8Rc8w', 'Swell', 'Sixteen waves, frozen.')],
  'Docent tour': [{ t: 'Read the room notes', p: 'Thirteen short docent notes, room by room, inside the walk-through.', walk: 1 }, { t: 'The entire series, narrated', p: 'A guided listen through all 365.', soon: 1 }],
  '24 Hours': [{ t: '24 Hours of ABSTRACTIA, the episodes', p: 'One hour, one curator, seven pieces.', soon: 1 }],
  'How and why': [{ t: 'How ABSTRACTIA works', p: 'The short version, to read.', read: 3 }, { t: 'Studio notes', p: 'How and why the art gets made, ABSTRACTIA and beyond.', soon: 1 }],
  'The Peep Show': [{ t: 'The Peep Show', p: 'A deeper view, reserved for ABSTRACTIANs.', soon: 1 }] };
const PTYPES = [['Tech partner', 'Storage, chains, displays, software'], ['Media partner', 'Press, broadcast, streaming'], ['Advisory partner', 'Guidance, governance, introductions'], ['Institutional partner', 'Museums, foundations, universities'], ['Distribution partner', 'Venues, touring, retail'], ['Commercial partner', 'Property, food, drink, fashion']];

/* ---------- modal: everything opens here ---------- */
const modal = $('#modal'), mBody = $('#mBody'); let mScene = null;
function show(title, ...nodes) { $('#mTitle').textContent = title; mBody.replaceChildren(...nodes); if (!modal.open) modal.showModal(); }
$('#mClose').onclick = () => modal.close(); modal.addEventListener('close', () => { mBody.replaceChildren(); mScene = null; });
modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
const boxed = !!window.claude || /claude/.test(location.hostname);
const frame = (u, t) => boxed ? el('div', { className: 'card' }, el('h3', { textContent: t }), el('p', { textContent: 'This private preview keeps other sites out. On its own address, ' + t + ' opens right here.' })) : el('iframe', { src: u, title: t, allow: 'autoplay; fullscreen; xr-spatial-tracking; accelerometer; gyroscope; camera' });
const site = k => show(SITES[k][0], frame(SITES[k][2], SITES[k][0]));
const film = v => show(v.t, frame('https://www.youtube-nocookie.com/embed/' + v.id + '?autoplay=1&rel=0', v.t));
const piece = (n, t) => show(t, frame('https://abstractia-today.pages.dev/?w=' + n, t));
function read(i) {
  const r = READS[i], c = el('div', { className: 'card' }, el('h3', { textContent: r.t }));
  if (!r.b) ['ABSTRACTIA is a work of art that never stops composing itself. Every piece is one hand-written HTML file, whole and sovereign. Nothing is played back. Waves and lines are drawn from sine math, about sixty times a second.',
    'Time is a material. A piece at 4:20 in the morning is not the piece at 8:08 or at 4:20 in the afternoon. Each hour has its own light.',
    'Touch is a material too. Press W for waves, L for lines, C to shift the colour, Q for all quiet, B to begin again, I for the menu. Some pieces keep a lagniappe, a small something extra, for whoever stays.',
    'We enter a condition ABSTRACTIA is already in. And then it enters one we brought with us.'].forEach(p => c.append(el('p', { textContent: p })));
  else { c.append(el('p', { textContent: r.b })); const row = el('div', { className: 'row' }, el('button', { className: 'btn gold', type: 'button', textContent: 'Open ABSTRACTIA ' + r.w, onclick: () => piece(r.w, r.t + ', ABSTRACTIA ' + r.w) }));
    row.append(el('button', { className: 'btn', type: 'button', textContent: 'Copy the article link', onclick: async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(r.u); b.textContent = 'Link copied'; } catch (x) { b.textContent = r.u; } } })); c.append(row, el('p', { className: 'note', textContent: 'The full text lives with its publisher. Copy the link to read it there.' })); }
  show(r.t, c);
}

/* ---------- lists ---------- */
HOUSE.forEach(([t, p]) => $('#ledger').append(el('div', {}, el('h3', { textContent: t }), el('p', { textContent: p }))));
READS.forEach((r, i) => $('#reads').append(el('button', { type: 'button', onclick: () => read(i) }, el('strong', { textContent: r.t }), el('span', { textContent: r.s }), el('em', { textContent: 'Read' }))));
Object.entries(SITES).forEach(([k, s]) => $('#sites').append(el('button', { type: 'button', onclick: () => site(k) }, el('strong', { textContent: s[0] }), el('span', { textContent: s[1] }))));
$$('[data-site]').forEach(b => b.onclick = () => site(b.dataset.site));
PTYPES.forEach(([t, s], i) => { const r = el('input', { type: 'radio', name: 'partner-type', value: t, required: true }); r.defaultChecked = r.checked = !i; $('#ptypes').append(el('label', {}, r, el('span', {}, t, el('small', { textContent: s })))); });

/* ---------- days ---------- */
const DAYS = HQ.days; let day = 0, art = [{ a: 'x' }], imgs = {}, liveCv = null, walk = null, qr = null;
const dayB = DAYS.map((d, i) => { const b = el('button', { className: 'day', type: 'button', onclick: () => setDay(i) }, el('span', { textContent: d.t })); b.style.backgroundImage = `url(${HQ.art[d.a]})`; if (d.live) b.append(el('b', { textContent: 'Live' })); $('#dayRow').append(b); return b; });
const quiet = '<script>(()=>{const A=window.AudioContext;if(A)window.AudioContext=window.webkitAudioContext=class extends A{constructor(...a){super(...a);this.suspend()}resume(){return Promise.resolve()}};HTMLMediaElement.prototype.play=()=>Promise.resolve()})()<\/script>';
function runLive(d) {
  $('#live').replaceChildren(); liveCv = null; if (!d.live || still) return;
  const f = el('iframe', { title: '', tabIndex: -1 }); $('#live').append(f); const mine = day;
  f.onload = () => setTimeout(() => { try { const w = f.contentWindow, D = f.contentDocument, c = $('canvas', D); $('#beginBtn', D).click();
    setTimeout(() => { ['w', 'l'].forEach(k => D.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, code: 'Key' + k.toUpperCase(), bubbles: true }))); }, 4200);
    setTimeout(() => { if (day === mine && c.width) { liveCv = c; pushArt(); } }, 1500); } catch (e) { /* the still stays up */ } }, 500);
  f.srcdoc = HQ.live[d.live].replace(/<head[^>]*>/i, m => m + quiet);
}
function pushArt() {
  const d = DAYS[day]; if (liveCv && Planes.ok) Planes.upload('live', liveCv, true);
  art = liveCv ? [{ a: 'live', b: 'live', flow: 0 }, { a: 'live', b: d.b, flow: .4, mix: .25 }] : [{ a: d.a, b: d.b }, { a: d.b, b: d.a }];
  if (walk && imgs[d.a]) walk.setArt(liveCv || imgs[d.a], liveCv || imgs[d.b], d.rgb, !!liveCv);
}
function setDay(i) {
  day = (i + DAYS.length) % DAYS.length; const d = DAYS[day]; dayB.forEach((b, k) => b.setAttribute('aria-pressed', k === day));
  $('#dayName').textContent = d.t + ', ABSTRACTIA ' + d.n; document.documentElement.style.setProperty('--lit', d.rgb.join(',')); runLive(d); pushArt(); dirty = true;
}
$('#dayNext').onclick = $('#wDay').onclick = () => setDay(day + 1);

/* ---------- pictures ---------- */
let dirty = true, night = 1, nightT = 1; const views = $$('canvas.scene').map(c => ({ c, on: false })), seen = new IntersectionObserver(es => es.forEach(e => { const v = views.find(v => v.c === e.target); if (v) v.on = e.isIntersecting; }), { rootMargin: '80px' });
const sceneState = {};
function need(n) { return sceneState[n] || (sceneState[n] = Promise.all([load(HQ.pic[n]), load(HQ.pic[n + '_m'])]).then(([p, m]) => { Planes.addScene(n, HQ.planes[n], p, m); dirty = true; })); }
function pick(seg, list, cv, t, d) { list.forEach(([k, name, text], i) => { const b = el('button', { type: 'button', textContent: name, onclick: () => { cv.dataset.scene = k; t.textContent = name; d.textContent = text; cv.setAttribute('aria-label', name + '. ' + text); press(seg, b); if (Planes.ok) need(k); else flat(cv); dirty = true; } }); seg.append(b); if (!i) b.click(); }); }
$('#frames').append(...[2, 7, 9, 16, 1, 5, 6, 11, 8, 14, 12, 4, 3, 10, 13, 15].map((n, i) => { const k = 'frame' + String(n).padStart(2, '0'), c = el('canvas', { className: 'scene' }); c.dataset.scene = k; c.setAttribute('aria-label', 'ABSTRACTIA pop-up concept view ' + (i + 1)); const v = { c, on: false }; views.push(v);
  return el('button', { type: 'button', className: i === 0 || i === 7 ? 'f2' : '', onclick: () => { const big = el('canvas'); show('ABSTRACTIA pop-up', big); mScene = [k, big]; dirty = true; } }, c); }));
$('#night').onchange = e => { nightT = e.target.checked ? 1 : 0; dirty = true; };
async function flat(c) { const k = c.dataset.scene, i = await load(HQ.pic[k]); if (c.dataset.scene !== k) return; c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); }
let tick = 0, turn = 0, T0 = performance.now(), hidden = false;
function paint(cv, name, t) {
  const p = HQ.planes[name]; if (!Planes.scenes[name]) { need(name); return; }
  const r = cv.getBoundingClientRect(); if (!r.width) return; const dpr = Math.min(devicePixelRatio || 1, 1.5), need_ = Math.max(r.width, r.height * p.w / p.h) * dpr, w = Math.min(need_, name[0] === 'f' ? 992 : name === 'vip' || name === 'garage' ? 1200 : p.w), W = Math.round(w), H = Math.round(w * p.h / p.w);
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const o = Planes.render(name, art.map(x => ({ ...x, mix: x.mix === undefined ? .5 - .5 * Math.cos(t * .22) : x.mix })), t, night, W, H); if (o) cv.getContext('2d').drawImage(o, 0, 0);
}
function loop(now) {
  requestAnimationFrame(loop); if (document.hidden || hidden || !Planes.ok) return; if (++tick % 2) return; if (still && !dirty && Math.abs(night - nightT) < .01) return;
  const t = still ? 2 : (now - T0) / 1000; night += (nightT - night) * (still ? 1 : .09);
  if (liveCv) { try { Planes.upload('live', liveCv, true); } catch (e) { liveCv = null; pushArt(); } }
  const waiting = views.some(v => v.on && !Planes.scenes[v.c.dataset.scene]);
  if (mScene) paint(mScene[1], mScene[0], t);
  else { const on = views.filter(v => v.on), n = still ? on.length : Math.min(on.length, 3); for (let i = 0; i < n; i++) { const v = on[(turn + i) % on.length]; paint(v.c, v.c.dataset.scene, t); } turn = (turn + n) % 9973; }
  objects(t); dirty = waiting;
}

/* ---------- objects, drawn from the day ---------- */
const OB = $$('canvas[data-obj]').map(c => ({ c, k: c.dataset.obj, on: false })), seenO = new IntersectionObserver(es => es.forEach(e => { const o = OB.find(o => o.c === e.target); o.on = e.isIntersecting; }));
OB.forEach(o => seenO.observe(o.c));
function objects(t) {
  const d = DAYS[day], A = liveCv || imgs[d.a], B = imgs[d.b]; if (!A || !B) return;
  for (const o of OB) { if (!o.on) continue; const c = o.c, g = c.getContext('2d'), w = c.width, h = c.height, cx = w / 2, cy = h / 2; g.clearRect(0, 0, w, h);
    const fill = (im, x, y, W, H, s = 0) => { const n = im.width; g.drawImage(im, 0, n * (.1 + .08 * Math.sin(t * .3 + s)), n, n * .8, x, y, W, H); };
    const floor = (x, y, r) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, '#000c'); q.addColorStop(1, '#0000'); g.save(); g.translate(0, y * .8); g.scale(1, .2); g.translate(0, y * 0); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); };
    if (o.k === 'node') node(g, w, h, t, A, B);
    if (o.k === 'book') { floor(cx, h * .83, 300); g.save(); g.setTransform(1, -.1, .24, .86, 70, 108); g.fillStyle = '#e9e2d2'; g.fillRect(18, 24, 450, 372); for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#cfc6b2' : '#f3ecdc'; g.fillRect(468, 24 + i * 0, 44 - i * 3.6, 372); } g.fillStyle = '#b9ae98'; g.fillRect(18, 396, 494, 34); g.beginPath(); g.rect(0, 0, 468, 396); g.clip(); fill(A, 0, 0, 468, 396); g.fillStyle = '#0006'; g.fillRect(0, 0, 30, 396); g.fillStyle = '#fff'; g.shadowColor = '#000c'; g.shadowBlur = 16; g.font = '38px "Dune Rise",sans-serif'; g.fillText('THE BIG A$$', 56, 160); g.fillText('BOOK OF', 56, 212); g.fillText('ABSTRACTIA', 56, 264); g.restore(); }
    if (o.k === 'stone') [[.27, .6, 108, 82, A, -.3], [.55, .4, 90, 74, B, .5], [.76, .64, 124, 90, A, .15]].forEach(([x, y, rx, ry, im, r], i) => { x *= w; y *= h; y += Math.sin(t * .8 + i) * 5; g.save(); g.fillStyle = '#0008'; g.beginPath(); g.ellipse(x + 8, y + ry + 16, rx * .92, 15, 0, 0, 7); g.fill(); g.translate(x, y); g.rotate(r); g.beginPath(); for (let a = 0; a < 6.29; a += .12) { const k = 1 + .045 * Math.sin(a * 2 + i) + .03 * Math.cos(a * 3 + i * 2); g.lineTo(Math.cos(a) * rx * k, Math.sin(a) * ry * k); } g.closePath(); g.clip(); fill(im, -rx * 1.3, -rx * 1.3, rx * 2.6, rx * 2.6, i); const q = g.createRadialGradient(-rx * .35, -ry * .5, 4, 0, 0, rx * 1.15); q.addColorStop(0, '#ffffffb8'); q.addColorStop(.25, '#ffffff1f'); q.addColorStop(.7, '#0000'); q.addColorStop(1, '#000d'); g.fillStyle = q; g.fillRect(-200, -200, 400, 400); g.restore(); });
    if (o.k === 'robe') [[.27, A, 0], [.73, B, 1]].forEach(([x, im, i]) => { x *= w; const s = Math.sin(t * .7 + i) * 4; g.save(); g.fillStyle = '#000a'; g.beginPath(); g.ellipse(x, h * .95, 130, 13, 0, 0, 7); g.fill(); const p = new Path2D(); p.moveTo(x - 34, 62); p.quadraticCurveTo(x, 90, x + 34, 62); p.quadraticCurveTo(x + 82, 76, x + 98, 118); p.lineTo(x + 146 + s, 300); p.lineTo(x + 98 + s, 314); p.lineTo(x + 72, 208); p.quadraticCurveTo(x + 66, 300, x + 114 + s, h * .94); p.quadraticCurveTo(x, h * .975, x - 114 + s, h * .94); p.quadraticCurveTo(x - 66, 300, x - 72, 208); p.lineTo(x - 98 + s, 314); p.lineTo(x - 146 + s, 300); p.lineTo(x - 98, 118); p.quadraticCurveTo(x - 82, 76, x - 34, 62); p.closePath(); g.save(); g.clip(p); fill(im, x - 170, 40, 340, h, i); const q = g.createLinearGradient(x - 130, 0, x + 130, 0); [0, .18, .34, .5, .62, .8, 1].forEach((k, j) => q.addColorStop(k, j % 2 ? '#ffffff2b' : '#0000007a')); g.fillStyle = q; g.fillRect(x - 180, 0, 360, h); g.restore(); g.strokeStyle = '#120d18'; g.lineWidth = 11; g.beginPath(); g.moveTo(x - 34, 62); g.quadraticCurveTo(x + 4, 150, x + 10, 226); g.lineTo(x + 16 + s, h * .95); g.moveTo(x + 34, 62); g.quadraticCurveTo(x + 24, 150, x - 4, 226); g.stroke(); g.lineWidth = 17; g.beginPath(); g.moveTo(x - 70, 224); g.quadraticCurveTo(x, 236, x + 70, 224); g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(x - 8, 232); g.lineTo(x - 26 + s, 330); g.moveTo(x, 232); g.lineTo(x + 6 + s, 318); g.stroke(); g.restore(); });
  }
}
/* a gem whose every facet carries the art on its own plane */
const NV = [], NF = []; { const p = (1 + Math.sqrt(5)) / 2; [[-1, p, 0], [1, p, 0], [-1, -p, 0], [1, -p, 0], [0, -1, p], [0, 1, p], [0, -1, -p], [0, 1, -p], [p, 0, -1], [p, 0, 1], [-p, 0, -1], [-p, 0, 1]].forEach(v => NV.push(v)); NF.push(...[[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]); }
function node(g, w, h, t, A, B) {
  const a = t * .28, b = .42 + Math.sin(t * .2) * .12, s = 124, cx = w / 2, cy = h * .43, R = NV.map(([x, y, z]) => { const X = x * Math.cos(a) + z * Math.sin(a), Z = -x * Math.sin(a) + z * Math.cos(a), Y = y * Math.cos(b) - Z * Math.sin(b), q = y * Math.sin(b) + Z * Math.cos(b), k = 6.4 / (6.4 - q); return [cx + X * s * k, cy - Y * s * k, q]; });
  g.fillStyle = '#17131f'; g.beginPath(); g.ellipse(cx, h * .87, 236, 40, 0, 0, 7); g.fill(); g.fillStyle = '#0b0911'; g.fillRect(cx - 236, h * .87, 472, 60); g.strokeStyle = '#d7a853'; g.lineWidth = 3; g.beginPath(); g.ellipse(cx, h * .87, 214, 34, 0, 0, 7); g.stroke();
  NF.map((f, i) => ({ f, i, z: f.reduce((m, k) => m + R[k][2], 0) })).sort((x, y) => x.z - y.z).forEach(({ f, i, z }) => { const [p, q, r] = f.map(k => R[k]), im = i % 3 ? A : B, n = im.width, cr = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); if (cr < 0) return; 
    g.save(); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.lineTo(r[0], r[1]); g.closePath(); g.clip(); const u = n * .7; g.transform((q[0] - p[0]) / u, (q[1] - p[1]) / u, (r[0] - p[0]) / u, (r[1] - p[1]) / u, p[0], p[1]); g.drawImage(im, -n * .15, -n * .15 + n * .1 * Math.sin(t * .4 + i)); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(${i % 2 ? '255,255,255' : '0,0,10'},${.06 + (i % 4) * .07})`; g.fill(); g.restore(); g.strokeStyle = '#e9c47d'; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.lineTo(r[0], r[1]); g.closePath(); g.stroke(); });
}

/* ---------- library ---------- */
function shelf(k) { $('#lib').replaceChildren(...LIB[k].map((v, i) => { const d = DAYS[(i * 3 + k.length) % DAYS.length], pic = el('div', { className: 'pic' }); pic.style.backgroundImage = `url(${HQ.art[i % 2 ? d.b : d.a]})`; if (!v.soon) pic.append(el('i'));
  return el(v.soon ? 'div' : 'button', { className: 'tape' + (v.soon ? ' soon' : ''), onclick: v.soon ? null : () => v.id ? film(v) : v.walk ? openWalk() : read(v.read) }, pic, el('strong', { textContent: v.t }), el('p', { textContent: v.p })); })); }
Object.keys(LIB).forEach((k, i) => { const b = el('button', { type: 'button', textContent: k, onclick: () => { press($('#libSeg'), b); shelf(k); } }); $('#libSeg').append(b); if (!i) b.click(); });

/* ---------- learn and claim ---------- */
const LESSON = [['It is a file with a life', 'An ABSTRACTIA is one HTML file. A browser opens it and it draws itself, live. It reads the clock and answers to touch.'], ['The token is the title', 'The token is a public record of who holds the piece, written to a chain such as Tezos, Ethereum or Base. The art and the record are two things that point at each other.'], ['The key is the key', 'A wallet has a secret recovery phrase. Whoever has the phrase has everything in the wallet. We never type it into a site and never send it to anybody, no matter how nicely they ask.']];
const QUIZ = [['What is an ABSTRACTIA, technically?', ['A looping video', 'A single HTML file that draws itself live', 'A scan of a painting'], 1], ['What does the token do?', ['Records who holds the piece on a public chain', 'Makes the image sharper', 'Guarantees a profit'], 0], ['Somebody helpful asks for a wallet recovery phrase. We', ['Send it, they said please', 'Send half', 'Never share it'], 2], ['Why does the same piece look different at 4:20 in the morning and at noon?', ['The screen is broken', 'Time is one of its materials', 'It was edited overnight'], 1]];
const Q = $('#quiz'); let pass = false; try { pass = localStorage.getItem('hq-pass') === '1'; } catch (e) { }
const say = (h, ...k) => Q.replaceChildren(el('h3', { textContent: h }), ...k), para = t => el('p', { textContent: t }), qb = (t, f, c = '') => el('button', { type: 'button', className: 'btn ' + c, textContent: t, onclick: f });
function start() { if (pass) return won(); say('Two ways to a pass', para('Take the short lesson, or go straight to the quiz and skip the training.'), el('div', { className: 'row' }, qb('Take the lesson', () => lesson(0)), qb('Straight to the quiz', () => ask(0, 0), 'ghost'))); }
function lesson(i) { say(LESSON[i][0], para(LESSON[i][1]), qb(i < 2 ? 'Next' : 'Start the quiz', () => i < 2 ? lesson(i + 1) : ask(0, 0))); }
function ask(i, ok) { const [q, o, a] = QUIZ[i], box = el('div', { className: 'opts' }), go = qb(i < QUIZ.length - 1 ? 'Next question' : 'See the result', () => i < QUIZ.length - 1 ? ask(i + 1, ok) : ok === QUIZ.length ? (pass = true, save(), won()) : say(`${ok} of ${QUIZ.length}`, para('Close. A pass needs all four, and there is no limit on tries.'), el('div', { className: 'row' }, qb('Review the lesson', () => lesson(0)), qb('Try again', () => ask(0, 0), 'ghost')))); go.hidden = true;
  o.forEach((t, k) => box.append(el('button', { type: 'button', textContent: t, onclick: e => { $$('button', box).forEach((b, j) => { b.disabled = true; if (j === a) b.className = 'ok'; }); if (k === a) ok++; else e.currentTarget.className = 'no'; go.hidden = false; go.focus(); } }))); say(q, para(`Question ${i + 1} of ${QUIZ.length}`), box, go); }
const save = () => { try { localStorage.setItem('hq-pass', '1'); } catch (e) { } };
function won() { const c = el('canvas', { className: 'pass', width: 900, height: 330 }); say('Pass earned', c, para('That is the whole gate. Claims open with the flagship; patrons hear first.'), el('div', { className: 'row' }, qb('Join as a patron', () => form('patron', true)), qb('Take it again', () => { pass = false; try { localStorage.removeItem('hq-pass'); } catch (e) { } start(); }, 'ghost')));
  const g = c.getContext('2d'), im = imgs[DAYS[day].a]; if (im) g.drawImage(im, 0, im.height * .3, im.width, im.width * .366, 0, 0, 900, 330); g.fillStyle = '#0006'; g.fillRect(0, 0, 900, 330); g.fillStyle = '#fff'; g.font = '56px "Dune Rise",sans-serif'; g.fillText('ABSTRACTIA HQ', 42, 170); g.font = '600 30px Hanken,sans-serif'; g.fillText('Education pass, preview', 44, 226); }

/* ---------- forms ---------- */
function form(k, jump) { $$('#joinSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === k)); $$('#join form').forEach(f => f.hidden = f.id !== 'f-' + k); if (jump) $('#join').scrollIntoView(); }
$$('#joinSeg button').forEach(b => b.onclick = () => form(b.dataset.f)); form('patron');
$$('[data-ask]').forEach(b => b.onclick = () => { form(b.dataset.ask, true); const r = $(`#ptypes input[value="${b.dataset.pick}"]`); if (r) r.checked = true; const m = $('#am'); if (!m.value) m.value = b.dataset.note + ': '; });
$$('#join form').forEach(f => f.addEventListener('submit', async e => { e.preventDefault(); const m = $('.msg', f), b = $('.btn', f), d = new URLSearchParams(); for (const [k, v] of new FormData(f)) d.has(k) ? d.set(k, d.get(k) + ', ' + v) : d.set(k, v);
  m.className = 'msg'; m.textContent = 'Sending'; b.disabled = true;
  try { const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: d }); if (!r.ok) throw 0; f.reset(); m.textContent = f.id === 'f-patron' ? 'Welcome in. The first letter is on its way when there is something worth opening.' : 'Received, with thanks. We reply by email.'; }
  catch (x) { m.className = 'msg bad'; m.textContent = 'That did not go through. Nothing was saved, and the form still holds every word. Please try again.'; } b.disabled = false; }));

/* ---------- walk ---------- */
const W = $('#walk'); let tour = 0, back = null;
function openWalk() {
  if (!Planes.ok) return show('Walk the building', el('div', { className: 'card' }, el('p', { textContent: 'The walk-through needs WebGL, and this browser has it switched off. The rooms on the page show the same building.' })));
  back = document.activeElement; W.hidden = false; hidden = true; document.body.style.overflow = 'hidden'; if (modal.open) modal.close();
  if (!walk) { const S = HQWalk.STOPS; walk = HQWalk.create($('#walkHost'), { qr, still, onStop: i => { $('#wT').textContent = S[i].n; $('#wD').textContent = S[i].t; $$('#wStops button').forEach((b, k) => { b.setAttribute('aria-pressed', k === i); if (k === i && b.offsetParent) $('#wStops').scrollTo({ left: b.offsetLeft - innerWidth / 2 + b.offsetWidth / 2, behavior: still ? 'auto' : 'smooth' }); }); } });
    S.forEach((s, i) => $('#wStops').append(el('button', { type: 'button', textContent: s.n, onclick: () => { setTour(false); walk.go(i); } }))); $('#wStops button').setAttribute('aria-pressed', true); pushArt(); stick(); setTimeout(() => $('#wHelp').style.opacity = 0, 9000); }
  walk.start(); $('#wOut').focus();
}
function setTour(on) { clearInterval(tour); tour = on ? setInterval(() => walk.go((walk.at.stop + 1) % HQWalk.STOPS.length), 9000) : 0; $('#wTour').setAttribute('aria-pressed', !!on); $('#wTour').textContent = on ? 'Touring' : 'Tour'; }
$('#wTour').onclick = () => { const on = !tour; setTour(on); if (on) walk.go((walk.at.stop + 1) % HQWalk.STOPS.length); };
function closeWalk() { setTour(false); walk && walk.stop(); W.hidden = true; hidden = false; document.body.style.overflow = ''; back && back.focus({ preventScroll: true }); }
$('#wOut').onclick = closeWalk; addEventListener('keydown', e => { if (e.key === 'Escape' && !W.hidden) closeWalk(); });
W.addEventListener('keydown', e => { if (e.key !== 'Tab') return; const b = $$('button', W); if (e.shiftKey && document.activeElement === b[0]) { e.preventDefault(); b.at(-1).focus(); } else if (!e.shiftKey && document.activeElement === b.at(-1)) { e.preventDefault(); b[0].focus(); } });
$$('.walkbtn').forEach(b => b.onclick = openWalk);
function stick() { const s = $('#stick'), k = $('i', s); let id = null; const mv = e => { if (e.pointerId !== id) return; const r = s.getBoundingClientRect(); let x = (e.clientX - r.left - 62) / 48, y = (e.clientY - r.top - 62) / 48; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } walk.joy.x = x; walk.joy.y = y; k.style.transform = `translate(${x * 34}px,${y * 34}px)`; }, up = e => { if (e.pointerId !== id) return; id = null; walk.joy.x = walk.joy.y = 0; k.style.transform = ''; };
  s.addEventListener('pointerdown', e => { id = e.pointerId; s.setPointerCapture(id); mv(e); }); s.addEventListener('pointermove', mv); s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up); }

/* ---------- open the house ---------- */
function lettering() { const mk = (txt, a) => { const c = el('canvas', { width: 1024, height: Math.round(1024 / a) }), g = c.getContext('2d'); let f = c.height * .62; do { g.font = f + 'px "Dune Rise",sans-serif'; f *= .95; } while (g.measureText(txt).width > 930); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(txt, 512, c.height * .53); return c; }; Planes.upload('type1', mk('ABSTRACTIA', 5.4)); Planes.upload('type2', mk('ABSTRACTIA  PARKING', 9)); Planes.upload('type3', mk('ABSTRACTIA', 1.8)); }
(async () => {
  start(); let ok = false; try { ok = Planes.init(); } catch (e) { console.warn(e); }
  pick($('#arrSeg'), ARR, $('#arr'), $('#arrT'), $('#arrD')); pick($('#roomSeg'), ROOMS, $('#room'), $('#roomT'), $('#roomD')); setDay(0);
  await Promise.all([document.fonts.load('40px "Dune Rise"', 'A'), document.fonts.load('600 20px Hanken', 'A'), load(HQ.qr).then(i => qr = i), ...Object.keys(HQ.art).map(async k => { imgs[k] = await load(HQ.art[k]); if (ok) Planes.upload(k, imgs[k], true); })]);
  if (pass) won();
  if (!ok) { views.forEach(v => flat(v.c)); const f = t => objects(t); setInterval(() => f(still ? 2 : performance.now() / 1000), 60); return; }
  lettering(); pushArt(); views.forEach(v => seen.observe(v.c)); requestAnimationFrame(loop); document.documentElement.dataset.ready = '1';
})();
}
