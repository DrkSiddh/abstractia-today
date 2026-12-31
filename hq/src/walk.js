import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';

/* Walk-through of ABSTRACTIA HQ. Units are metres. Three stacked levels:
   -6 lower level, 0 main level, 6 upper level. */
const V = `varying vec2 vUv; varying vec3 vP; uniform vec2 rep, off; void main(){ vUv=uv*rep+off; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const F = `varying vec2 vUv; varying vec3 vP; uniform sampler2D a,b; uniform float mx,t,dim,only;
void main(){ vec2 u=vUv+vec2(sin(vUv.y*7.+t*.45)+.5*sin(vUv.y*13.-t*.3),cos(vUv.x*6.+t*.35)+.5*sin(vUv.x*11.+t*.25))*.018;
 vec3 c=mix(texture2D(a,u).rgb,texture2D(b,u).rgb,only<0.?mx:only); float d=distance(vP,cameraPosition); c*=dim*mix(1.,.55,smoothstep(12.,60.,d)); gl_FragColor=vec4(c,1.); }`;

export const STOPS = [
  { id: 'arrive', n: 'Arrival', p: [0, 1.7, 42], y: 0, x: .1, t: 'The exterior wears ABSTRACTIA. We roll in under the canopy or walk in from the garage, and the building is already in motion.' },
  { id: 'arches', n: 'The Arcade', p: [0, 1.7, 17.4], y: 0, t: 'Arches run ABSTRACTIA overhead. This passage is also the pop-up: the same arches travel, and form a trail we walk or drive through.' },
  { id: 'atrium', n: 'Atrium', p: [0, 1.7, 8.6], y: 0, x: .16, t: 'One ABSTRACTIA takes the whole building each day. The ring holds 24 Hours of ABSTRACTIA: twenty-four pedestals, one for every hour, seven pieces in each.' },
  { id: 'hours', n: '24 Hours of ABSTRACTIA', p: [.72, 1.7, 6.2], y: .09, x: .06, t: 'A ring of twenty-four stones, I to XXIV. One hour each, one curator each, seven pieces each.' },
  { id: 'lab', n: 'The Lab', p: [0, 1.7, -16], y: 0, t: 'THE LAB is for experimental digital creation. Residents build here in the open.' },
  { id: 'shop', n: 'The Shop', p: [-15.6, 1.7, -1], y: 1.57, t: 'Kiosks take the order, the arms wrap it behind glass, and it ships home. Robes, pajamas, sweats, bedsheets and curtains, cut for dancers and entertainers first.' },
  { id: 'also', n: 'You May Also Like', p: [15.6, 1.7, -1], y: -1.57, t: 'A second shop inside the first. Our own galleries open the wall, and more of Maxximillian\'s machines stand along the side. Companion artists follow, by curation.' },
  { id: 'ascend', n: 'The Ascension', p: [-15.6, 7.7, -1], y: 1.57, x: .12, t: 'THE ASCENSION is the quiet room. Light climbs the column at the pace of a breath, and we breathe with it.' },
  { id: 'nodes', n: 'Nodes', p: [15.6, 7.7, -1], y: -1.57, t: 'ABSTRACTIA Nodes, built by hand. Each holds a whole collection. RAISED plays on the far wall, and the Vault glows to the right.' },
  { id: 'cinema', n: 'The Library', p: [0, 7.7, -15.6], y: 0, t: 'Audio and film. The docent tour, The Pathless Travel, 24 Hours of ABSTRACTIA episodes, films, and how and why the art gets made.' },
  { id: 'deep', n: 'The Deep', p: [0, -4.3, 8.4], y: 0, t: 'THE DEEP holds the stories behind the pieces, and what happened alongside them. Tea, paint and live music keep them company.' },
  { id: 'tea', n: 'Media Room', p: [-15.6, -4.3, -1], y: 1.57, t: 'THE MEDIA ROOM. Brochures to take home along the right wall. The three machines ahead serve art, with attendants.' },
  { id: 'learn', n: 'Learn', p: [15.6, -4.3, -1], y: -1.57, t: 'The education floor. Six screens, six lessons, and The Pathless Travel on the big wall.' },
  { id: 'windows', n: 'Artist Windows', p: [0, -4.3, 17.4], y: 0, t: 'Residents create live behind glass, each in a scene art-directed around them. A code on the window sells the art as it is made.' }
];

/* Things that speak when we come close: [x, floor, z, reach] */
export const SPOTS = {
  media: [-18.5, -6, -6.6, 2.6],
  hours: [0, 0, -2, 8.3], core: [0, 0, -2, 4.7],
  twentyx: [26.4, 0, -5.4, 2.6], today: [26.4, 0, -1, 2.6], xr: [26.4, 0, 3.4, 2.6], open: [20.5, 0, 5, 3],
  nodes: [22, 6, -1, 2.8], raised: [27, 6, -1, 2.9], storage: [23.6, 6, 5.4, 2.9],
  l1: [19, -6, -4.6, 1.9], l2: [22, -6, -4.6, 1.9], l3: [25, -6, -4.6, 1.9], l4: [19, -6, 2.2, 1.9], l5: [22, -6, 2.2, 1.9], l6: [25, -6, 2.2, 1.9], big: [27, -6, -1, 2.8],
  vendA: [-26, -6, -4.2, 2.3], vendC: [-26, -6, -1, 2.3], vendB: [-26, -6, 2.2, 2.3], wrap: [-21.2, 0, -1, 2.9], cabinets: [20.6, 0, -6.4, 3]
};
export const roman = n => { let r = ''; for (const [v, s] of [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]) while (n >= v) { r += s; n -= v; } return r; };
export const hourNow = () => new Date().getHours() || 24;
const clock = h => h === 24 ? 'midnight' : h === 12 ? 'noon' : (h % 12) + (h < 12 ? ' am' : ' pm');

/* Where feet can go: [x0,x1,z0,z1, y at z0, y at z1] */
const FLOORS = [
  [-13, 13, 18, 46, 0, 0], [-2.6, 2.6, 9, 19, 0, 0],
  [-13.6, 7.5, -13.6, 9.6, 0, 0], [10, 13.6, -13.6, 9.6, 0, 0], [7.5, 10, -13.6, -10, 0, 0], [7.5, 10, 6, 9.6, 0, 0],
  [-1.7, 1.7, -16, -13, 0, 0], [-13.4, 13.4, -27.4, -14.5, 0, 0], [-16, -13, -3.7, 1.7, 0, 0], [-27.4, -14.5, -7.4, 5.4, 0, 0], [13, 16, -3.7, 1.7, 0, 0], [14.5, 27.4, -7.4, 5.4, 0, 0],
  [-10, -7.5, -10.2, 6, 6, 0], [7.5, 10, -10.2, 6, -6, 0],
  [-13.6, 13.6, -13.6, -10, 6, 6], [-13.6, -10, -13.6, 9.6, 6, 6], [10, 13.6, -13.6, 9.6, 6, 6], [-13.6, 13.6, 6, 9.6, 6, 6],
  [-1.7, 1.7, -16, -13, 6, 6], [-13.4, 13.4, -27.4, -14.5, 6, 6], [-16, -13, -3.7, 1.7, 6, 6], [-27.4, -14.5, -7.4, 5.4, 6, 6], [13, 16, -3.7, 1.7, 6, 6], [14.5, 27.4, -7.4, 5.4, 6, 6],
  [-13.6, 13.6, -13.6, 9.6, -6, -6], [-16, -13, -3.7, 1.7, -6, -6], [-25.6, -14.5, -7.4, 5.4, -6, -6], [13, 16, -3.7, 1.7, -6, -6], [14.5, 27.4, -7.4, 5.4, -6, -6],
  [-1.7, 1.7, 9, 11, -6, -6], [-13.4, 13.4, 10.6, 18, -6, -6]
];

const LEARN = [
  ['It is a file with a life', '#5b1a6e', (k, w) => { k.strokeStyle = '#ffd36b'; k.lineWidth = 16; k.beginPath(); k.moveTo(170, 120); k.lineTo(70, 220); k.lineTo(170, 320); k.moveTo(w - 170, 120); k.lineTo(w - 70, 220); k.lineTo(w - 170, 320); k.stroke(); ['#7ff0e0', '#ff8fc0', '#fff'].forEach((c, j) => { k.strokeStyle = c; k.lineWidth = 11; k.beginPath(); for (let x = 220; x <= w - 220; x += 6) k.lineTo(x, 165 + j * 55 + Math.sin(x * .03 + j) * 26); k.stroke(); }); }],
  ['The token is the title', '#0d5a66', (k, w) => { k.fillStyle = '#ffb35c'; k.fillRect(90, 90, 210, 250); k.strokeStyle = '#0d5a66'; k.lineWidth = 12; k.beginPath(); for (let x = 90; x <= 300; x += 6) k.lineTo(x, 215 + Math.sin(x * .05) * 40); k.stroke(); k.fillStyle = '#fff'; k.beginPath(); k.arc(w - 200, 215, 118, 0, 7); k.fill(); k.fillStyle = '#0d5a66'; k.font = '700 74px Hanken, sans-serif'; k.textAlign = 'center'; k.fillText('#319', w - 200, 241); k.strokeStyle = '#fff'; k.lineWidth = 14; k.beginPath(); k.moveTo(340, 180); k.lineTo(430, 180); k.lineTo(405, 155); k.moveTo(430, 250); k.lineTo(340, 250); k.lineTo(365, 275); k.stroke(); }],
  ['The key is the key', '#8a1f2f', (k, w) => { k.strokeStyle = '#ffd36b'; k.lineWidth = 34; k.beginPath(); k.arc(230, 215, 88, 0, 7); k.moveTo(318, 215); k.lineTo(w - 110, 215); k.lineTo(w - 110, 300); k.moveTo(w - 200, 215); k.lineTo(w - 200, 280); k.stroke(); }],
  ['Time is a material', '#17265c', (k, w) => { [['#8fa8ff', '4:20 am'], ['#ffc46b', '8:08 am'], ['#7fe08a', '4:20 pm']].forEach(([c, t], j) => { const x = 160 + j * 224; k.fillStyle = c; k.beginPath(); k.arc(x, 185, 92, 0, 7); k.fill(); k.strokeStyle = '#17265c'; k.lineWidth = 13; k.beginPath(); const h = [4.33, 8.13, 4.33][j] / 12 * 6.283, m = [20, 8, 20][j] / 60 * 6.283; k.moveTo(x + Math.sin(h) * 46, 185 - Math.cos(h) * 46); k.lineTo(x, 185); k.lineTo(x + Math.sin(m) * 70, 185 - Math.cos(m) * 70); k.stroke(); k.fillStyle = '#fff'; k.font = '600 42px Hanken, sans-serif'; k.textAlign = 'center'; k.fillText(t, x, 345); }); }],
  ['Touch is a material', '#0f6b3f', (k, w) => { ['W', 'L', 'C', 'Q', 'B'].forEach((t, j) => { const x = 62 + j * 132; k.fillStyle = '#063d22'; k.fillRect(x, 168, 116, 120); k.fillStyle = '#f4f1e6'; k.fillRect(x, 150, 116, 116); k.fillStyle = '#0f6b3f'; k.font = '700 74px Hanken, sans-serif'; k.textAlign = 'center'; k.fillText(t, x + 58, 234); }); }],
  ['How a claim works', '#a1471a', (k, w) => { k.textAlign = 'center'; k.fillStyle = '#fff'; k.font = '700 120px Hanken, sans-serif'; k.fillText('+', 274, 255); k.fillText('=', 494, 255); k.fillStyle = '#ffe08a'; k.beginPath(); k.arc(150, 215, 82, 0, 7); k.fill(); k.fillStyle = '#f4f1e6'; k.fillRect(320, 150, 122, 130); k.fillStyle = '#ff8fc0'; k.fillRect(560, 120, 150, 190); k.fillStyle = '#a1471a'; k.font = '700 40px Hanken, sans-serif'; k.fillText('points', 150, 228); k.fillText('pass', 381, 228); k.fillText('art', 635, 228); }]
];

export function create(host, opt) {
  const small =  /Mobi|Android/i.test(navigator.userAgent);
  const R = new THREE.WebGLRenderer({ antialias: !small, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.25 : 1.6)); R.outputColorSpace = THREE.SRGBColorSpace; host.append(R.domElement);
  const S = new THREE.Scene(); S.background = new THREE.Color(0x05050c); S.fog = new THREE.Fog(0x05050c, 30, 95);
  { const pm = new THREE.PMREMGenerator(R); S.environment = pm.fromScene(new RoomEnvironment(), .04).texture; S.environmentIntensity = .22; }
  const C = new THREE.PerspectiveCamera(68, 1, .08, 160); C.rotation.order = 'YXZ';
  const U = { a: { value: null }, b: { value: null }, mx: { value: 0 }, t: { value: 0 } };
  const artMat = (rx = 1, ry = 1, o = {}) => new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: F, side: o.two ? 2 : 0, uniforms: { ...U, rep: { value: new THREE.Vector2(rx, ry) }, off: { value: new THREE.Vector2(o.ox || 0, o.oy || 0) }, dim: { value: o.dim || 1 }, only: { value: o.only === undefined ? -1 : o.only } } });
  const M = (c, r = .8, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  const wallM = M(0x1b1a26, .92), floorM = M(0x101018, .35, .3), trimM = M(0x9a7a3c, .35, .9), darkM = M(0x08080d, .6), chrome = M(0xc9ccd6, .18, 1), paper = M(0xe9e5da, .8);
  const glass = new THREE.MeshBasicMaterial({ color: 0xbfd4ff, transparent: true, opacity: .09, side: 2, depthWrite: false });
  const add = (g, m, x, y, z, ry = 0, rx = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); S.add(o); return o; };
  const box = (x0, x1, y0, y1, z0, z1, m) => add(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const plane = (w, h, x, y, z, ry = 0, o = {}) => { const s = o.s || Math.max(w, h); return add(new THREE.PlaneGeometry(w, h), artMat(w / s, h / s, o), x, y, z, ry, o.rx || 0); };
  const sign = (txt, w, x, y, z, ry = 0, col = '#f6f1e4') => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 160; const k = c.getContext('2d');
    let f = 110; do { k.font = f + 'px "Dune Rise", sans-serif'; f -= 4; } while (k.measureText(txt).width > 980);
    k.textAlign = 'center'; k.textBaseline = 'middle'; k.shadowColor = col; k.shadowBlur = 18; k.fillStyle = col; k.fillText(txt, 512, 84);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace;
    return add(new THREE.PlaneGeometry(w, w * 160 / 1024), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }), x, y, z, ry);
  };
  const drawn = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t; };
  const lit = (t, o = {}) => new THREE.MeshBasicMaterial({ map: t, ...o });
  const DUNE = '"Dune Rise", sans-serif', picks = [], tap = (m, id) => { m.userData.id = id; picks.push(m); return m; };
  /* wall along z at fixed x (or along x at fixed z) with one doorway */
  const wall = (axis, at, a0, a1, y0, y1, door) => {
    const p = (s0, s1, h0, h1) => s1 - s0 > .01 && h1 - h0 > .01 && (axis === 'x' ? box(at - .15, at + .15, h0, h1, s0, s1, wallM) : box(s0, s1, h0, h1, at - .15, at + .15, wallM));
    if (!door) return p(a0, a1, y0, y1);
    p(a0, door[0], y0, y1); p(door[1], a1, y0, y1); p(door[0], door[1], y0 + door[2], y1);
    const f = (s0, s1, h0, h1) => axis === 'x' ? box(at - .2, at + .2, h0, h1, s0, s1, trimM) : box(s0, s1, h0, h1, at - .2, at + .2, trimM);
    f(door[0] - .06, door[0], y0, y0 + door[2]); f(door[1], door[1] + .06, y0, y0 + door[2]); f(door[0], door[1], y0 + door[2], y0 + door[2] + .06);
  };
  /* --- shell --- */
  for (const [x0, x1, z0, z1, y] of [[-14, 7.5, -14, 10, 0], [10, 14, -14, 10, 0], [7.5, 10, -14, -10, 0], [7.5, 10, 6, 10, 0], [-14, 14, -28, -14, 0], [-28, -14, -8, 6, 0], [14, 28, -8, 6, 0], [-14, 14, 10, 18, 0],
    [-14, 14, -14, -10, 6], [-14, -10, -10, 10, 6], [10, 14, -10, 10, 6], [-10, 10, 6, 10, 6], [-14, 14, -28, -14, 6], [-28, -14, -8, 6, 6], [14, 28, -8, 6, 6],
    [-14, 14, -14, 18, -6], [-28, -14, -8, 6, -6], [14, 28, -8, 6, -6]]) box(x0, x1, y - .3, y, z0, z1, floorM);
  box(-28, 28, 12, 12.3, -28, 18, wallM);
  add(new THREE.PlaneGeometry(120, 60), M(0x0b0b12, .6, .2), 0, -.02, 48, 0, -Math.PI / 2);
  for (const y of [-6, 0, 6]) {
    wall('x', -14, -14, 10, y, y + 5.7, [-4, 2, 3.4]); wall('x', 14, -14, 10, y, y + 5.7, [-4, 2, 3.4]);
    wall('x', -28, -8, 6, y, y + 5.7); wall('x', 28, -8, 6, y, y + 5.7);
    for (const z of [-8, 6]) { wall('z', z, -28, -14, y, y + 5.7); wall('z', z, 14, 28, y, y + 5.7); }
    if (y >= 0) { wall('z', -28, -14, 14, y, y + 5.7); wall('x', -14, -28, -14, y, y + 5.7); wall('x', 14, -28, -14, y, y + 5.7); }
  }
  wall('z', -14, -14, 14, 0, 5.7, [-2, 2, 3.4]); wall('z', -14, -14, 14, 6, 12, [-2, 2, 3.2]); wall('z', -14, -14, 14, -6, -.3);
  wall('z', 10, -14, 14, 0, 5.7, [-3, 3, 4.2]); wall('z', 10, -14, 14, 6, 12); wall('z', 10, -14, 14, -6, -.3, [-2, 2, 3.4]);
  wall('x', -14, 10, 18, -6, -.3); wall('x', 14, 10, 18, -6, -.3); wall('z', 18, -14, 14, -6, -.3);
  /* rails and escalators */
  const rail = (x0, x1, z0, z1, y) => { box(x0, x1, y, y + 1.05, z0, z1, glass); box(x0 - .03, x1 + .03, y + 1.05, y + 1.1, z0 - .03, z1 + .03, trimM); };
  rail(-10, 10, 5.98, 6.02, 6); rail(-7.5, 10, -10.02, -9.98, 6); rail(9.98, 10.02, -10, 6, 6); rail(-10.02, -9.98, -10, 6, 6);
  rail(7.48, 7.52, -10, 6, 0); rail(9.98, 10.02, -10, 6, 0); rail(7.5, 10, -10.02, -9.98, 0);
  const ramp = (x, lo) => { const L = Math.hypot(16, 6), g = new THREE.Group(); g.position.set(x, lo + 3, -2); g.rotation.x = Math.atan2(6, 16) * (lo === 0 ? 1 : -1);
    const s = new THREE.Mesh(new THREE.BoxGeometry(2.4, .22, L), darkM); s.position.y = -.13; g.add(s);
    for (const k of [-1.2, 1.2]) { const r = new THREE.Mesh(new THREE.BoxGeometry(.05, .9, L), glass); r.position.set(k, .45, 0); g.add(r); const h = new THREE.Mesh(new THREE.BoxGeometry(.08, .06, L), trimM); h.position.set(k, .92, 0); g.add(h); }
    const u = new THREE.Mesh(new THREE.PlaneGeometry(2.2, L), artMat(.14, 1, { dim: .75 })); u.rotation.x = -Math.PI / 2; u.position.y = -.01; g.add(u); S.add(g); };
  ramp(-8.75, 0); ramp(8.75, -6);
  /* cove light: the architecture's own outline */
  const cove = new THREE.MeshBasicMaterial({ color: 0xffe2b0 }), line = (x0, x1, y, z0, z1) => box(x0, x1, y, y + .045, z0, z1, cove);
  for (const y of [-6, 0, 6]) { for (const k of [-1, 1]) { const a = k < 0 ? -27.8 : 14.2, b = a + 13.6; for (const h of [.03, 5.6]) { line(a, b, y + h, -7.84, -7.8); line(a, b, y + h, 5.8, 5.84); line(k < 0 ? -27.84 : 27.8, k < 0 ? -27.8 : 27.84, y + h, -7.8, 5.8); } }
    if (y >= 0) for (const h of [.03, 5.6]) { line(-13.8, 13.8, y + h, -27.84, -27.8); line(-13.84, -13.8, y + h, -27.8, -14.2); line(13.8, 13.84, y + h, -27.8, -14.2); }
    line(-13.84, -13.8, y + .03, -13.8, 9.8); line(13.8, 13.84, y + .03, -13.8, 9.8); }
  line(-3, 3, 4.24, 18.2, 18.24); line(-13.8, 13.8, -5.97, 17.8, 17.84);
  /* --- facade, canopy, sky --- */
  plane(25, 13, -15.5, 6.5, 18.02, 0, { s: 26 }); plane(25, 13, 15.5, 6.5, 18.02, 0, { s: 26, ox: .3 }); plane(6, 8, 0, 9, 18.02, 0, { s: 26, only: 1 });
  sign('ABSTRACTIA', 13, 0, 8.6, 18.2);
  for (const x of [-22, -16, -10, 10, 16, 22]) box(x - .35, x + .35, 0, 13, 18, 18.5, darkM);
  box(-8, 8, 4.6, 5.8, 24, 33, darkM); plane(16, 1.2, 0, 5.2, 33.02, 0, { s: 16 }); plane(9, 1.2, -8.02, 5.2, 28.5, -Math.PI / 2, { s: 16 }); plane(9, 1.2, 8.02, 5.2, 28.5, Math.PI / 2, { s: 16 });
  sign('ABSTRACTIA HQ', 8.6, 0, 5.2, 33.08); const cc = plane(15.4, 8.6, 0, 4.58, 28.5, 0, { rx: Math.PI / 2, dim: .9 }); cc.renderOrder = 0;
  for (const x of [-7, 7]) for (const z of [25, 32]) { box(x - .4, x + .4, 0, 4.6, z - .4, z + .4, wallM); plane(.82, 4.6, x, 2.3, z + .42, 0, { s: 5 }); }
  const trunk = new THREE.CylinderGeometry(.13, .22, 7, 7), leaf = new THREE.ConeGeometry(.22, 2.6, 4), leafM = M(0x14301f, .8), trunkM = M(0x33271d, .9);
  for (const [x, z] of [[-13, 36], [-15, 27], [13, 36], [15, 27], [-19, 40], [19, 40]]) { add(trunk, trunkM, x, 3.5, z); for (let i = 0; i < 11; i++) { const l = add(leaf, leafM, x, 7, z); l.rotation.set(0, i * .571, 1.75 + (i % 3) * .28, 'YXZ'); l.translateY(1.2); } }
  /* --- arcade arches --- */
  const arch = (z, w, h, th, dep, mat) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, Math.PI, 0, true); s.lineTo(w / 2, 0); s.lineTo(w / 2 - th, 0); s.lineTo(w / 2 - th, h - w / 2); s.absarc(0, h - w / 2, w / 2 - th, 0, Math.PI, false); s.lineTo(-w / 2 + th, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: dep, bevelEnabled: false, curveSegments: 20 }); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 6 + .5, (p.getY(i) + p.getZ(i)) / 6); return add(g, mat, 0, 0, z); };
  for (let i = 0; i < 5; i++) arch(10.4 + i * 1.6, 5.9, 4.15, .5, .7, artMat(1, 1, { ox: i * .21, two: 1 }));
  for (let i = 0; i < 5; i++) { const a = arch(38 + i * 2.4, 5, 4, .4, .5, artMat(1, 1, { ox: i * .3, two: 1 })); a.position.x = -22 - i * .7; a.rotation.y = .25; }
  wall('x', -3.2, 10, 18, 0, 5.7); wall('x', 3.2, 10, 18, 0, 5.7);
  /* --- atrium --- */
  plane(12, 5.7, -8, 2.85, -13.8, 0, { s: 28 }); plane(12, 5.7, 8, 2.85, -13.8, 0, { s: 28, ox: .5 }); plane(12, 6, -8, 9, -13.8, 0, { s: 28, oy: .22 }); plane(12, 6, 8, 9, -13.8, 0, { s: 28, ox: .5, oy: .22 }); plane(4, 2.8, 0, 10.6, -13.8, 0, { s: 28, ox: .4, oy: .3 });
  plane(4, 2.3, 0, 4.55, -13.8, 0, { s: 28, ox: .4 }); sign('THE LAB', 3, 0, 4.4, -13.7);
  for (const [sx, ry] of [[-13.8, Math.PI / 2], [13.8, -Math.PI / 2]]) { plane(5, 4.4, sx, 9, -8, ry, { s: 12 }); plane(5, 4.4, sx, 9, 6, ry, { s: 12, ox: .4 }); plane(7.5, 4.2, sx, 2.6, -9, ry, { s: 14, ox: .2 }); plane(6, 4.2, sx, 2.6, 6, ry, { s: 14, ox: .7 }); }
  plane(20, 16, 0, 11.96, -2, 0, { rx: Math.PI / 2, s: 22, dim: .85 });
  for (const [a, y] of [[-10.05, 5.72], [10.05, 5.72]]) plane(16, .5, a, y - .02, -2, a < 0 ? Math.PI / 2 : -Math.PI / 2, { s: 16 }); plane(20, .5, 0, 5.7, -9.95, 0, { s: 16 }); plane(20, .5, 0, 5.7, 5.95, Math.PI, { s: 16 });
  sign('THE SHOP', 3, -13.75, 3.9, -1, Math.PI / 2); sign('YOU MAY ALSO LIKE', 4.6, 13.75, 3.95, -1, -Math.PI / 2);
  const half = new THREE.Shape(); half.moveTo(-.34, 0); half.lineTo(-.34, .75); half.absellipse(0, .75, .34, .6, Math.PI, 0, true); half.lineTo(.34, 0);
  const halfG = new THREE.ShapeGeometry(half, 16); { const uv = halfG.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * .5 + .5, uv.getY(i) * .6); }
  const stones = [], rim = half.getPoints(24), ringS = new THREE.Shape(rim.map(v => new THREE.Vector2(v.x * 1.16, v.y * 1.07 - .02))); ringS.holes.push(new THREE.Path(rim)); const halo = new THREE.Mesh(new THREE.ShapeGeometry(ringS), new THREE.MeshBasicMaterial({ color: 0xffc45a, side: 2 })); S.add(halo);
  const pool = add(new THREE.RingGeometry(.42, .62, 40), new THREE.MeshBasicMaterial({ color: 0xffc45a, transparent: true, opacity: .85 }), 0, .03, 0, 0, -Math.PI / 2), beam = new THREE.PointLight(0xffc45a, 9, 5, 1.6); S.add(beam);
  for (let n = 1; n <= 24; n++) { const a = Math.PI - n / 24 * Math.PI * 2, x = Math.sin(a) * 5.4, z = -2 + Math.cos(a) * 5.4;
    add(new THREE.BoxGeometry(.6, .75, .48), darkM, x, .375, z, a); const st = tap(add(halfG, artMat(1, 1, { ox: n * .137, oy: n * .07, two: 1, only: n % 2 }), x, .78, z, a), 'hours'); stones.push({ m: st, a });
    const num = lit(drawn(256, 160, (k, w, h) => { let f = 118; do { k.font = f + 'px ' + DUNE; f -= 4; } while (k.measureText(roman(n)).width > 236); k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillStyle = '#ffe2ab'; k.fillText(roman(n), w / 2, h / 2 + 6); }), { transparent: true });
    for (const s of [1, -1]) add(new THREE.PlaneGeometry(.56, .35), num, x + Math.sin(a) * .25 * s, .44, z + Math.cos(a) * .25 * s, a + (s < 0 ? Math.PI : 0)); }
  /* the name, on the threshold and turning above the Node */
  box(-2.3, 2.3, 0, .62, 4.35, 4.65, darkM); box(-2.33, 2.33, .62, .66, 4.32, 4.68, trimM); tap(sign('24 HOURS OF ABSTRACTIA', 4.4, 0, .34, 4.67, 0, '#ffe2ab'), 'hours');
  const bandT = drawn(2048, 128, (k, w, h) => { k.font = '78px ' + DUNE; k.textBaseline = 'middle'; k.fillStyle = '#ffe2ab'; k.shadowColor = '#ffb830'; k.shadowBlur = 16; k.textAlign = 'center'; k.fillText('24 HOURS OF ABSTRACTIA', w / 2, h / 2 + 4, w * .82); }); bandT.wrapS = THREE.RepeatWrapping; bandT.repeat.x = 2;
  const marquee = add(new THREE.CylinderGeometry(2.5, 2.5, .5, 72, 1, true), lit(bandT, { transparent: true, depthWrite: false }), 0, 4.95, -2);
  /* the centre: a hand-built lattice */
  const core = new THREE.Group(); core.position.set(0, 3.1, -2); { const e = new THREE.EdgesGeometry(new THREE.DodecahedronGeometry(1.45)), p = e.attributes.position, up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < p.count; i += 2) { const a = new THREE.Vector3().fromBufferAttribute(p, i), b = new THREE.Vector3().fromBufferAttribute(p, i + 1), d = b.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, d.length(), 8), chrome); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(up, d.normalize()); core.add(m); const j = new THREE.Mesh(new THREE.SphereGeometry(.11, 10, 8), trimM); j.position.copy(a); core.add(j); }
    core.add(tap(new THREE.Mesh(new THREE.IcosahedronGeometry(.8, 3), artMat(2, 1)), 'core')); S.add(core); }
  add(new THREE.CylinderGeometry(1.5, 1.6, 1.05, 48), darkM, 0, .525, -2); add(new THREE.TorusGeometry(1.5, .03, 8, 64), trimM, 0, 1.06, -2, 0, Math.PI / 2);
  const nowC = document.createElement('canvas'); nowC.width = 2048; nowC.height = 176; const nowT = new THREE.CanvasTexture(nowC); nowT.colorSpace = THREE.SRGBColorSpace; nowT.anisotropy = 8; nowT.wrapS = THREE.RepeatWrapping; nowT.repeat.x = 2;
  const plinth = tap(add(new THREE.CylinderGeometry(1.535, 1.6, .8, 48, 1, true), lit(nowT, { transparent: true }), 0, .56, -2), 'core'); plinth.rotation.y = Math.PI / 2;
  let hour = 0; const setHour = h => { if (h === hour) return; hour = h; const k = nowC.getContext('2d'); k.clearRect(0, 0, 2048, 176); k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillStyle = '#ffe2ab'; k.font = '84px ' + DUNE; k.fillText('HOUR ' + roman(h), 1024, 62); k.font = '600 52px Hanken, sans-serif'; k.fillStyle = '#fff'; k.fillText('It is now ' + clock(h).replace('am', 'in the morning').replace(/^(\d+) pm$/, (_, n) => n + (n < 6 && n > 0 ? ' in the afternoon' : ' in the evening')), 1024, 136); nowT.needsUpdate = true;
    stones.forEach(({ m, a }, i) => { const on = i + 1 === h; m.material.uniforms.dim.value = on ? 1.3 : .8; if (on) { halo.position.copy(m.position); halo.rotation.y = a; pool.position.set(m.position.x, .03, m.position.z); beam.position.set(m.position.x + Math.sin(a) * .9, 1.6, m.position.z + Math.cos(a) * .9); } }); };
  /* --- people for scale --- */
  const body = new THREE.CapsuleGeometry(.2, .78, 4, 10), head = new THREE.SphereGeometry(.125, 12, 10), leg = new THREE.CapsuleGeometry(.075, .68, 3, 6), pm = [M(0x1a1a26, .9), M(0x2b2233, .9), M(0x23303a, .9), M(0x3a2a2a, .9)];
  const person = (x, y, z, r = 0, k = 0) => { const g = new THREE.Group(), m = pm[k % 4]; g.position.set(x, y, z); g.rotation.y = r; const b = new THREE.Mesh(body, m); b.position.y = 1.12; b.scale.z = .62; const h = new THREE.Mesh(head, M([0x5b3c2b, 0x8a5f45, 0xb98a6b, 0x3f2a20][k % 4], .8)); h.position.y = 1.68; g.add(b, h); for (const s of [-.09, .09]) { const l = new THREE.Mesh(leg, m); l.position.set(s, .42, 0); g.add(l); } S.add(g); return g; };
  [[-3.6, 0, 6, .4], [-3, 0, 6.3, -.5], [4.2, 0, 5.8, 1], [6, 0, -7.4, 2], [-5.5, 0, -11.5, 0], [-4.8, 0, -11.6, .4], [3.4, 0, -11.4, .2], [-4, 0, 23, .5], [5.5, 0, 22, 2], [-11.6, 6, 3, 1.6], [11.4, 6, -5, -1.6], [3, 6, -11.6, 0], [-6, -6, -7, 0], [5, -6, -9, 0], [-18, 0, 3.6, 2], [19, 0, 3.4, 1], [17.2, 6, 2.6, -1.2], [-23, -6, 3.4, 3], [21, -6, 3.6, 2.4], [-6, -6, 15.6, 0], [2.4, -6, 14.8, .4], [7.4, -6, 15.7, -.2]].forEach((p, i) => person(...p, i));
  /* --- shop --- */
  plane(13.6, 5, -21, 3, -7.8, 0, { s: 16 }); 
  const robe = new THREE.LatheGeometry([[.02, 1.5], [.1, 1.47], [.24, 1.38], [.22, 1.1], [.17, .98], [.25, .7], [.36, .1], [.38, 0]].map(p => new THREE.Vector2(...p)), 24);
  [[-25.4, -4.6], [-23.4, -5.2], [-21.2, -5.5], [-19, -5.2], [-17, -4.6]].forEach(([x, z], i) => { add(new THREE.CylinderGeometry(.55, .6, .25, 28), darkM, x, .12, z); add(robe, artMat(2, 1, { ox: i * .27, two: 1, dim: .92, only: i % 2 }), x, .3, z, i); add(new THREE.CylinderGeometry(.05, .06, .2, 10), trimM, x, 1.88, z); });
  box(-26.8, -24, 0, .5, 1.6, 4.6, darkM); { const b = add(new THREE.BoxGeometry(2.7, .3, 2.9), artMat(1, 1), -25.4, .66, 3.1); b.rotation.y = 0; } box(-26.7, -26, .8, 1.05, 2, 4.2, paper);
  for (const x of [-22, -19.6, -17.2]) { box(x - .32, x + .32, 0, 1.05, 3.9, 4.2, darkM); const k = plane(.62, .9, x, 1.5, 3.98, Math.PI, { rx: 0 }); k.rotation.x = -.18; }
  { const g = new THREE.PlaneGeometry(5, 5, 60, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 8) * .12); add(g, artMat(1, 1, { two: 1 }), -27.5, 2.8, -4, Math.PI / 2); }
  /* the wrapping arms: gears, two glass-and-steel arms, a box in black and gold */
  const gold = M(0xc08a35, .28, 1), black = M(0x0c0b0f, .5, .2), marble = M(0xe7e5e1, .45), WX = -21.2, WZ = -1, wrapT = new THREE.Group(); wrapT.position.set(WX, .92, WZ); wrapT.rotation.y = Math.PI / 2; S.add(wrapT);
  const gear = (R0, n, h) => { const g = new THREE.Shape(); for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * 6.2832, q = i % 4 < 2 ? R0 : R0 * .88; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832, o = new THREE.Path(); o.absarc(Math.cos(a) * R0 * .52, Math.sin(a) * R0 * .52, R0 * .2, 0, 6.2832); g.holes.push(o); } const e = new THREE.ExtrudeGeometry(g, { depth: h, bevelEnabled: false, curveSegments: 8 }); e.rotateX(-Math.PI / 2); return new THREE.Mesh(e, gold); };
  const gears = [[0, 0, .46, 28, .02], [.62, .12, .22, 14, .05], [-.6, .16, .24, 15, .05], [.1, -.56, .18, 12, .08]].map(([x, z, q, n, y]) => { const g = gear(q, n, .05); g.position.set(x, y, z - .1); g.userData.q = q; wrapT.add(g); return g; });
  const wm = (g, m, x, y, z, to = wrapT) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); to.add(o); return o; }, bx = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  box(WX - 1.15, WX + 1.15, 0, .88, WZ - 1.55, WZ + 1.55, darkM); box(WX - 1.2, WX + 1.2, .88, .92, WZ - 1.6, WZ + 1.6, chrome); { const c = box(WX - 1.15, WX + 1.15, .92, 2.75, WZ - 1.55, WZ + 1.55, glass); c.renderOrder = 3; } box(WX - 1.2, WX + 1.2, 2.75, 2.8, WZ - 1.6, WZ + 1.6, chrome);
  for (const a of [-1, 1]) for (const b of [-1, 1]) box(WX + a * 1.16 - .03, WX + a * 1.16 + .03, .92, 2.75, WZ + b * 1.56 - .03, WZ + b * 1.56 + .03, chrome); box(WX - 1.1, WX + 1.1, 2.7, 2.74, WZ - .03, WZ + .03, cove);
  wm(new THREE.CylinderGeometry(.1, .14, .62, 16), gold, 0, .36, -.1); wm(new THREE.CylinderGeometry(.24, .24, .07, 8), chrome, 0, .68, -.1);
  const limbs = [-1, 1].map(k => { const a = new THREE.Group(); a.position.set(k * .12, .72, -.1); wrapT.add(a); wm(new THREE.SphereGeometry(.09, 14, 10), gold, 0, 0, 0, a); wm(new THREE.CylinderGeometry(.045, .055, .72, 12), chrome, 0, .36, 0, a); const b = new THREE.Group(); b.position.y = .72; a.add(b); wm(new THREE.SphereGeometry(.075, 14, 10), gold, 0, 0, 0, b); wm(new THREE.CylinderGeometry(.035, .045, .6, 12), marble, 0, .3, 0, b); const h = new THREE.Group(); h.position.y = .62; b.add(h); wm(new THREE.SphereGeometry(.05, 12, 8), gold, 0, 0, 0, h); for (const q of [-1, 1]) { const f = wm(bx(.022, .17, .035), chrome, q * .045, .09, 0, h); f.rotation.z = -q * .28; } return { a, b, h, k }; });
  const parcel = new THREE.Group(); parcel.position.set(0, .02, .72); wrapT.add(parcel); wm(bx(.78, .3, .52), black, 0, .16, 0, parcel); for (const q of [-1, 1]) wm(bx(.09, .306, .526), gold, q * .35, .16, 0, parcel);
  const tag = (w, h) => lit(drawn(512, 128, (k, W, H) => { k.fillStyle = '#0c0b0f'; k.fillRect(0, 0, W, H); k.fillStyle = '#e2b765'; k.font = '600 52px Hanken, sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('MAXXIMILLIAN.ART', W / 2, H / 2 + 3); })); wm(new THREE.PlaneGeometry(.5, .125), tag(), 0, .17, .264, parcel);
  const sheet = wm(bx(.56, .012, .54), marble, 0, .32, 0, parcel), ribbon = wm(bx(.07, .32, .545), gold, 0, .165, 0, parcel), seal = wm(new THREE.CylinderGeometry(.085, .085, .02, 24), gold, 0, .34, 0, parcel), done = [-1, 1].map(q => { const g = new THREE.Group(); g.position.set(q * 1.12, .02, .6); wrapT.add(g); wm(bx(.56, .28, .46), black, 0, .15, 0, g); wm(bx(.57, .05, .47), marble, 0, .275, 0, g); wm(new THREE.CylinderGeometry(.07, .07, .02, 20), gold, 0, .31, 0, g); wm(bx(.05, .29, .468), gold, .2, .15, 0, g); return g; });
  const wrapping = t => { const q = (t / 9) % 1, e = (a, b) => { const v = Math.max(0, Math.min(1, (q - a) / (b - a))); return v * v * (3 - 2 * v); }; gears.forEach((g, i) => g.rotation.y = (i ? -1 : 1) * t * .5 * .46 / g.userData.q);
    const inn = e(0, .1), out = e(.88, 1); parcel.position.x = (1 - inn) * -.5 + out * .5; parcel.scale.setScalar(Math.max(.001, inn * (1 - out))); sheet.scale.set(Math.max(.01, e(.14, .4)), 1, 1); sheet.visible = q > .14; ribbon.scale.z = Math.max(.01, e(.42, .62)); ribbon.visible = q > .42; seal.visible = q > .7; seal.position.y = .34 + (1 - e(.7, .78)) * .35;
    limbs.forEach(({ a, b, h, k }) => { const w = Math.sin(q * 6.2832 * 3 + k) * e(.05, .15) * (1 - e(.85, .95)); a.rotation.set(.58 + w * .14, 0, -k * (.42 + w * .1)); b.rotation.set(2 + w * .16, 0, k * (.3 + w * .2)); h.rotation.set(.3, w * .8, 0); }); }; wrapping(4.6);
  tap(add(bx(2.3, 1.83, 3.1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), WX, 1.83, WZ), 'wrap');
  /* --- also like: quiet white-box gallery with open frames --- */
  [['twentyx', 'TWENTYX'], ['today', 'ABSTRACTIA TODAY'], ['xr', 'ABSTRACTIA XR']].forEach(([id, name], i) => { const z = -5.4 + i * 4.4, r = -Math.PI / 2; box(27.68, 27.78, 1.28, 3.72, z - 2.08, z + 2.08, trimM);
    if (opt.pics && opt.pics[id]) { const t = new THREE.Texture(opt.pics[id]); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; tap(add(new THREE.PlaneGeometry(4, 2.28), lit(t), 27.66, 2.5, z, r), id); }
    else { tap(plane(4, 2.28, 27.66, 2.5, z, r, { ox: i * .3, dim: .62 }), id); sign(name, 3.5, 27.62, 2.5, z, r); }
    sign(name, 2.8, 27.7, .92, z, r, '#ffe2ab'); });
  for (let i = 0; i < 4; i++) { const x = 17 + i * 2.7; box(x - .95, x + .95, 1, 3.4, 5.72, 5.85, trimM); tap(add(new THREE.PlaneGeometry(1.7, 2.2), M([0xd9d2c3, 0x23435c, 0x8a2f3f, 0x304a38][i], .9), x, 2.2, 5.7, Math.PI), 'open'); } sign('OPENING BY CURATION', 5, 21, 4.1, 5.7, Math.PI, '#ffe2ab');
  const photo = im => { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return lit(t); };
  [['comed', 'COMEDIAN IN TRANSIT', 16.7, 3.1], ['skele', 'SKELEVAGGIO', 20.4, 3.1], ['super', 'SUPERKIND TOY CO.', 24.7, 4.2]].forEach(([id, name, x, w]) => { const im = opt.pics && opt.pics[id]; if (!im) return; const h = w * im.height / im.width; box(x - w / 2 - .07, x + w / 2 + .07, 2.45 - h / 2 - .07, 2.45 + h / 2 + .07, -7.8, -7.72, trimM); tap(add(new THREE.PlaneGeometry(w, h), photo(im), x, 2.45, -7.7), 'cab:' + id); if (id === 'skele') plane(.3, .295, x + w * (1604 / 2000 - .5), 2.45 + h * (.5 - 1017 / 1493), -7.69, 0, { s: .8 }); sign(name, 2.6, x, .82, -7.72, 0, '#ffe2ab'); });
  sign('YOU MAY ALSO LIKE', 6, 27.8, 4.4, -1, -Math.PI / 2, '#ffcf87');
  /* --- lab --- */
  plane(27, 5, 0, 2.9, -27.8, 0, { s: 27 }); plane(13, 5, -13.8, 2.9, -21, Math.PI / 2, { s: 27, ox: .3 }); plane(13, 5, 13.8, 2.9, -21, -Math.PI / 2, { s: 27, ox: .6 });
  for (const x of [-8, 0, 8]) { box(x - 1.6, x + 1.6, .72, .8, -23, -21.8, trimM); box(x - 1.5, x - 1.4, 0, .72, -22.9, -21.9, darkM); box(x + 1.4, x + 1.5, 0, .72, -22.9, -21.9, darkM); box(x - .7, x + .7, .95, 1.75, -22.72, -22.66, darkM); plane(1.34, .74, x, 1.35, -22.64, 0, { ox: x * .1 }); person(x + 1, 0, -21.2, Math.PI, x + 8); }
  /* --- ascension --- */
  plane(13.6, 5.4, -21, 8.8, -7.8, 0, { s: 14 }); plane(13.6, 5.4, -21, 8.8, 5.8, Math.PI, { s: 14 }); plane(13.6, 5.4, -27.8, 8.8, -1, Math.PI / 2, { s: 14 }); plane(13.6, 13.6, -21, 11.94, -1, 0, { rx: Math.PI / 2 });
  for (let i = 0; i < 9; i++) add(new THREE.CylinderGeometry(1.1 + i * .02, 1.1 + i * .02, .16, 40, 1, false, i * .5, 2.2), i % 2 ? trimM : chrome, -21, 6.1 + i * .34, -1);
  /* --- nodes vault --- */
  plane(13.6, 5.4, 27.8, 8.8, -1, -Math.PI / 2, { s: 14, dim: .32 }); box(27.66, 27.74, 7.58, 11.22, -4.24, 2.24, trimM);
  if (opt.pics && opt.pics.raised) { const t = new THREE.Texture(opt.pics.raised); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; tap(add(new THREE.PlaneGeometry(6.3, 3.54), lit(t), 27.64, 9.4, -1, -Math.PI / 2), 'raised'); }
  /* the vault: 365 lit files, one for every day */
  { const g = new THREE.InstancedMesh(new THREE.BoxGeometry(.19, .15, .12), new THREE.MeshBasicMaterial(), 365), m4 = new THREE.Matrix4(), q = new THREE.Color(); for (let i = 0; i < 365; i++) { m4.setPosition(26.6 - (i % 26) * .235, 7.05 + Math.floor(i / 26) * .2, 5.72); g.setMatrixAt(i, m4); g.setColorAt(i, q.setHSL((i / 365 * 1.6 + Math.sin(i * .37) * .06) % 1, .7, .4 + .12 * Math.sin(i * .9))); } S.add(tap(g, 'storage')); box(20.55, 26.8, 6.9, 9.98, 5.78, 5.84, darkM); sign('ABSTRACTIA VAULT', 4.4, 23.7, 10.5, 5.7, Math.PI, '#ffe2ab'); }
  /* the palm-size Vault, talking to whoever stands near */
  const VX = 22.1, VZ = 4.5, vaultG = new THREE.Group(), waves = []; { add(new THREE.CylinderGeometry(.3, .36, 1.12, 8), darkM, VX, 6.56, VZ); add(new THREE.CylinderGeometry(.33, .33, .03, 32), trimM, VX, 7.13, VZ); vaultG.position.set(VX, 7.42, VZ); vaultG.rotation.y = Math.PI; S.add(vaultG);
    const face = drawn(512, 420, (k, W, H) => { const e = k.createLinearGradient(0, 0, W, H); ['#ff5f9e', '#ffb65c', '#8fe8ff', '#8a78ff'].forEach((c, i) => e.addColorStop(i / 3, c)); k.fillStyle = e; k.beginPath(); k.roundRect(0, 0, W, H, 70); k.fill(); k.fillStyle = '#1a1230'; k.beginPath(); k.roundRect(14, 14, W - 28, H - 28, 58); k.fill(); k.fillStyle = '#6df3ff'; k.beginPath(); k.arc(W / 2, H - 78, 22, 0, 7); k.fill(); });
    const b = tap(new THREE.Mesh(new THREE.BoxGeometry(.42, .345, .09), M(0x1a1230, .4, .3)), 'storage'); vaultG.add(b); const f = new THREE.Mesh(new THREE.PlaneGeometry(.45, .37), lit(face, { transparent: true })); f.position.z = .048; vaultG.add(f); const a = new THREE.Mesh(new THREE.PlaneGeometry(.33, .18), artMat(1, .55)); a.position.set(0, .035, .052); vaultG.add(a);
    for (let i = 0; i < 3; i++) { const w = new THREE.Mesh(new THREE.TorusGeometry(.2 + i * .1, .011, 8, 30, 1.7), new THREE.MeshBasicMaterial({ color: [0xffb65c, 0xff7fb0, 0x8a9bff][i], transparent: true })); w.rotation.z = Math.PI / 2 - .85; w.position.y = .1; vaultG.add(w); waves.push(w); }
    if (opt.pics && opt.pics.vault) { box(15.02, 18.78, 8, 10.42, 5.76, 5.84, trimM); tap(add(new THREE.PlaneGeometry(3.6, 2.25), photo(opt.pics.vault), 16.9, 9.21, 5.74, Math.PI), 'storage'); } }
  const nodeG = [new THREE.OctahedronGeometry(.42), new THREE.IcosahedronGeometry(.44), new THREE.DodecahedronGeometry(.42), new THREE.TorusGeometry(.32, .13, 20, 60), new THREE.CapsuleGeometry(.26, .4, 6, 20)]; const spin = [core];
  nodeG.forEach((g, i) => { const a = (i - 2) * .52, x = 25 - Math.cos(a) * 3.6 + 1.4, z = -1 + Math.sin(a) * 6; add(new THREE.CylinderGeometry(.55, .62, 1.05, 6), darkM, x, 6.52, z); const n = tap(add(g, artMat(1.5, 1, { ox: i * .3, only: i % 2 }), x, 7.72, z), 'nodes'); const cage = new THREE.Mesh(new THREE.IcosahedronGeometry(.66, 1), new THREE.MeshBasicMaterial({ color: 0xe8c88a, wireframe: true, transparent: true, opacity: .5 })); n.add(cage); spin.push(n); add(new THREE.CylinderGeometry(.72, .72, 1.5, 32, 1, true), glass, x, 7.8, z); });
  sign('NODES', 2.6, 13.75, 10, -1, -Math.PI / 2); sign('THE ASCENSION', 3.6, -13.75, 10, -1, Math.PI / 2); sign('THE LIBRARY', 3, 0, 9.55, -13.7);
  /* books and stones share the vault */
  for (const [z, c] of [[-6.6, 1], [4.4, 0]]) { box(17.6, 20.4, 6, 6.95, z - .7, z + .7, darkM); const b = add(new THREE.BoxGeometry(1.5, .38, 1.1), artMat(1, 1, { only: c }), 18.6, 7.16, z, .2); b.updateMatrix(); }
  for (let i = 0; i < 6; i++) { const g = new THREE.IcosahedronGeometry(.11 + (i % 3) * .025, 4), p = g.attributes.position; for (let j = 0; j < p.count; j++) p.setXYZ(j, p.getX(j) * 1.25, p.getY(j) * .72, p.getZ(j) * .95); add(g, artMat(.6, .6, { ox: i * .31, oy: i * .17 }), 19.7 + (i % 3) * .28, 7.04, -6.9 + (i > 2 ? .45 : 0), i); }
  /* --- library cinema --- */
  plane(18, 4.8, 0, 9, -27.7, 0, { s: 18 }); for (let r = 0; r < 3; r++) for (let i = -3; i <= 3; i++) box(i * 1.7 - .6, i * 1.7 + .6, 6, 6.55 + r * .02, -23.5 + r * 2.2, -22.7 + r * 2.2, r % 2 ? M(0x3a1024, .95) : M(0x2a0d2f, .95));
  /* --- the deep --- */
  plane(13, 5, -7, -3.4, -13.75, 0, { s: 28 }); plane(13, 5, 7, -3.4, -13.75, 0, { s: 28, ox: .46 }); for (const s of [-1, 1]) { plane(8.5, 4.6, s * 13.8, -3.3, -9, -s * Math.PI / 2, { s: 14 }); plane(6.6, 4.6, s * 13.8, -3.3, 6, -s * Math.PI / 2, { s: 14, ox: .4 }); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; add(new THREE.CylinderGeometry(.4, .42, .2, 28), M(0x3b1d3f, 1), Math.sin(a) * 3.2, -5.9, -3 + Math.cos(a) * 3.2); } add(new THREE.CylinderGeometry(1.1, 1.1, .32, 40), trimM, 0, -5.84, -3); add(new THREE.SphereGeometry(.2, 24, 12, 0, 6.3, 0, 1.6), chrome, 0, -5.66, -3);
  sign('MEDIA ROOM', 3.4, -13.75, -2, -1, Math.PI / 2); sign('LEARN', 2.4, 13.75, -2, -1, -Math.PI / 2);
  /* --- tea --- */
  plane(13.6, 2, -21, -1.6, -7.8, 0, { s: 14 }); for (let i = 0; i < 5; i++) { const x = -26 + i * 2.5; box(x - .8, x + .8, -6, -3.4, -7.7, -7, chrome); tap(plane(1.3, 1.5, x, -4.35, -6.97, 0, { ox: i * .2 }), 'media'); box(x - .3, x + .3, -5.6, -5.3, -7, -6.9, darkM); }
  sign('BROCHURES', 3, -18.5, -3.05, -6.95, 0, '#ffe2ab');
  const mach = {}, heads = [], small3 = [new THREE.DodecahedronGeometry(.15), new THREE.TorusKnotGeometry(.1, .036, 60, 8), new THREE.IcosahedronGeometry(.15)];
  /* falling water behind the machines, and the house sign in mint neon */
  add(new THREE.PlaneGeometry(13.6, 5.6), new THREE.ShaderMaterial({ uniforms: { t: U.t }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 u; uniform float t; float h(float n){ return fract(sin(n*91.7)*4375.5); } float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); float a=i.x+i.y*57.; return mix(mix(h(a),h(a+1.),f.x),mix(h(a+57.),h(a+58.),f.x),f.y); }
    void main(){ float w=0.; for(int i=0;i<3;i++){ float k=float(i); w+=pow(n2(vec2(u.x*(70.+k*60.)+k*9.,u.y*(3.+k*2.)+t*(1.7+k*.7))),3.)*(.8-.2*k); } float col=smoothstep(.12,.75,n2(vec2(u.x*9.,t*.12))); vec3 c=mix(vec3(.012,.05,.05),vec3(.05,.17,.16),u.y); c+=vec3(.55,.95,.9)*w*(.12+.62*col); c+=vec3(.5,.9,.85)*pow(1.-u.y,14.)*(.35+.4*n2(vec2(u.x*40.,t*2.))); gl_FragColor=vec4(c*.72,1.); }` }), -27.8, -3.15, -1, Math.PI / 2);
  { const W = 1600, H = 330, t = drawn(W, H, (k, w, h) => { k.shadowColor = '#5dffc0'; k.lineJoin = 'round'; k.fillStyle = '#04100dee'; k.beginPath(); k.roundRect(36, 36, w - 72, h - 72, 80); k.fill(); for (const [q, c] of [[34, '#38c98e'], [12, '#c9ffe6']]) { k.shadowBlur = q; k.strokeStyle = c; k.lineWidth = q === 34 ? 16 : 7; k.stroke(); } k.font = '150px ' + DUNE; let f = 150; while (k.measureText('ABSTRACTIA').width > w - 260) k.font = (f -= 4) + 'px ' + DUNE; k.textAlign = 'center'; k.textBaseline = 'middle'; for (const q of [40, 14]) { k.shadowBlur = q; k.fillStyle = '#c9ffe6'; k.fillText('ABSTRACTIA', w / 2, h / 2 + 8); } }); add(new THREE.PlaneGeometry(6, 6 * H / W), lit(t, { transparent: true, depthWrite: false }), -27.5, -1.12, -1, Math.PI / 2); const l = new THREE.PointLight(0x7dffce, 5, 9, 1.6); l.position.set(-26.2, -2.3, -1); S.add(l); }
  const jade = M(0x123c31, .32, .55), plum = M(0xb0247c, .3, .35), jet = M(0x07070b, .22, .5), capG = new THREE.SphereGeometry(.17, 24, 18), capM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .2, roughness: .04, metalness: .1, depthWrite: false });
  const eyes = (g, y, z, r, col, gap) => { for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * gap, y, z); g.add(e); const disc = (q, m, d) => { const o = new THREE.Mesh(new THREE.CircleGeometry(q, 36), m); o.position.z = d; return o; }; const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 1.12, r * .13, 10, 40), chrome); e.add(rim, disc(r * 1.1, jet, .004)); const iris = new THREE.Group(); iris.add(disc(r * .74, new THREE.MeshBasicMaterial({ color: col }), .01), disc(r * .52, new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(.42) }), .014), disc(r * .34, new THREE.MeshBasicMaterial({ color: 0x020205 }), .018)); const spark = disc(r * .13, new THREE.MeshBasicMaterial({ color: 0xffffff }), .022); spark.position.set(-r * .24, r * .26, .022); iris.add(spark); e.add(iris); heads.push({ g, iris, r, y }); } };
  [['vendA', -4.2, 'SCULPTURE', chrome, '#8ff5ee'], ['vendC', -1, 'THE CLAW', plum, '#ffd58a'], ['vendB', 2.2, 'DIGITAL CANVAS', jade, '#ff9a92']].forEach(([id, z, name, skin, ink], q) => { const g = new THREE.Group(); g.position.set(-27.2, -6, z); g.rotation.y = Math.PI / 2; S.add(g); const b = (w, h, d, px, py, pz, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(px, py, pz); g.add(o); return o; }, claw = id === 'vendC';
    b(1.9, 3, .06, 0, 1.5, -.42, claw ? M(0x2a0a3a, .6) : darkM); for (const s of [-1, 1]) { b(claw ? .1 : .16, 3, .9, s * .93, 1.5, 0, skin); b(.03, 2.05, .03, s * .83, 1.78, .4, cove); } b(2.02, .34, .94, 0, 2.95, 0, skin); b(2.02, .74, .94, 0, .37, 0, skin); b(1.1, .36, .04, 0, .36, .47, jet);
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.8, .25), lit(drawn(1024, 142, (k, w, h) => { k.fillStyle = '#07070b'; k.fillRect(0, 0, w, h); let f = 84; do { k.font = f + 'px ' + DUNE; f -= 4; } while (k.measureText(name).width > w - 130); k.textAlign = 'center'; k.textBaseline = 'middle'; k.shadowColor = ink; k.shadowBlur = 16; k.fillStyle = ink; k.fillText(name, w / 2, h / 2 + 4); }))); plate.position.set(0, 2.95, .475); g.add(plate);
    const door = b(1.74, 2.04, .03, 0, 1.76, .43, glass); tap(door, id); const btn = tap(b(.26, .26, .07, .72, .37, .49, new THREE.MeshBasicMaterial({ color: 0xff2d78 })), id); const row = [], m = mach[id] = { g, row, btn, n: 0, t: -1, prize: null, lead: claw ? 2.3 : 0 };
    if (id === 'vendA') { b(1.86, .62, .8, 0, 3.42, 0, skin); b(1.6, .46, .06, 0, 3.42, .4, jet); eyes(g, 3.42, .44, .19, 0x3fe6dc, .44); }
    if (id === 'vendB') { for (const s of [-1, 1]) b(.1, .18, .1, s * .34, 3.2, 0, chrome); b(1.5, .62, .74, 0, 3.58, 0, skin); b(1.66, .08, .84, 0, 3.92, .02, skin); eyes(g, 3.58, .39, .2, 0xff4438, .4); }
    if (claw) { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const r = b(.6, .025, .012, s * .55, .22 + i * .12, .475, trimM); r.rotation.z = s * .5; } b(2.1, .5, .9, 0, 3.36, 0, skin); const top = new THREE.Mesh(new THREE.PlaneGeometry(1.86, .36), artMat(1, .2)); top.position.set(0, 3.36, .46); g.add(top);
      [[-.55, 1, .1], [0, 1, .18], [.55, 1, .1], [-.3, .98, -.2], [.3, .98, -.2], [-.28, 1.27, .02], [.27, 1.27, .04], [0, 1.25, -.18], [-.66, 1.26, -.14]].forEach(([x, y, zz], i) => { const o = new THREE.Mesh(capG, capM); o.position.set(x, y - .06, zz); o.renderOrder = 2; const c = new THREE.Mesh(small3[i % 3], artMat(1.5, 1, { ox: i * .23, only: i % 2, dim: 1.2 })); c.scale.setScalar(.72); o.add(c); g.add(o); row.push(o); spin.push(o); });
      b(1.7, .05, .06, 0, 2.7, .02, chrome); const car = m.car = new THREE.Group(); car.position.set(0, 2.66, .02); g.add(car); const cab = m.cable = new THREE.Mesh(new THREE.CylinderGeometry(.013, .013, 1, 8), chrome); car.add(cab); const hub = m.hub = new THREE.Group(); car.add(hub); hub.add(new THREE.Mesh(new THREE.CylinderGeometry(.075, .1, .13, 16), chrome)); car.add(new THREE.Mesh(new THREE.BoxGeometry(.2, .1, .16), trimM));
      m.fingers = [0, 1, 2].map(i => { const h = new THREE.Group(); h.rotation.y = i * 2.094; hub.add(h); const f = new THREE.Group(); f.position.set(0, -.05, .06); h.add(f); const u = new THREE.Mesh(new THREE.BoxGeometry(.03, .2, .02), chrome); u.position.set(0, -.07, .06); u.rotation.x = -.8; const l = new THREE.Mesh(new THREE.BoxGeometry(.03, .19, .02), chrome); l.position.set(0, -.21, .1); l.rotation.x = .45; f.add(u, l); return f; }); grab(m, 0, .42, 1); }
    else for (let r = 0; r < 3; r++) { b(1.7, .025, .7, 0, .86 + r * .64, -.05, trimM); for (let c = 0; c < 3; c++) { const o = new THREE.Mesh(id === 'vendB' ? new THREE.BoxGeometry(.4, .4, .05) : small3[(r + c) % 3], artMat(id === 'vendB' ? 1 : 1.5, 1, { ox: (r * 3 + c) * .21, only: (r + c) % 2, dim: 1.15 })); o.position.set((c - 1) * .52, 1.13 + r * .64, .02); g.add(o); row.push(o); spin.push(o); } } });
  function grab(m, x, drop, open, z = .02) { m.car.position.x = x; m.car.position.z = z; m.cable.scale.y = drop; m.cable.position.y = -drop / 2; m.hub.position.y = -drop; m.fingers.forEach(f => f.rotation.x = -.42 * open); }
  /* the attendants: crowned, caped, unbothered */
  const bone = M(0xd9cfb8, .55), crimson = M(0xa3101f, .38, .25); crimson.side = 2; const crown = M(0xe0b35a, .25, 1), socket = new THREE.MeshBasicMaterial({ color: 0x0a0506 });
  const capeG = new THREE.LatheGeometry([[.92, 0], [.62, .06], [.46, .4], [.36, .9], [.31, 1.25], [.3, 1.42], [.2, 1.5], [.1, 1.53]].map(p => new THREE.Vector2(...p)), 40, .62, 6.2832 - 1.24), collarG = new THREE.CylinderGeometry(.27, .13, .3, 28, 1, true, .75, 6.2832 - 1.5), gownG = new THREE.LatheGeometry([[.4, 0], [.26, .5], [.17, .95], [.13, 1.05]].map(p => new THREE.Vector2(...p)), 28); { const p = capeG.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getX(i), p.getZ(i)), k = 1 + .07 * Math.sin(a * 11) * (1 - y / 1.6); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k * (p.getZ(i) < 0 && y < .1 ? 1.25 : 1)); } capeG.computeVertexNormals(); }
  const attendant = (x, y, z, ry, k) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(1.08); S.add(g); const m = (geo, mat, a, b, c, to = g) => { const o = new THREE.Mesh(geo, mat); o.position.set(a, b, c); to.add(o); return o; }; m(capeG, crimson, 0, 0, 0); m(gownG, crimson, 0, 0, .02); m(collarG, crimson, 0, 1.6, -.02); m(new THREE.CylinderGeometry(.03, .03, .62, 8), bone, 0, 1.28, .04);
    for (let i = 0; i < 5; i++) { const o = m(new THREE.TorusGeometry(.125 - Math.abs(i - 2) * .012, .011, 6, 22), bone, 0, 1.14 + i * .062, .04); o.rotation.x = Math.PI / 2 - .18; o.scale.y = .72; }
    const arm = new THREE.Group(); arm.position.set(k * .2, 1.36, .12); arm.rotation.set(-.95, k * .55, 0); g.add(arm); m(new THREE.CapsuleGeometry(.055, .42, 4, 10), crimson, 0, -.2, 0, arm); m(new THREE.CapsuleGeometry(.018, .16, 3, 6), bone, 0, -.52, 0, arm); for (let i = -1; i < 2; i++) { const f = m(new THREE.CapsuleGeometry(.008, .09, 2, 5), bone, i * .022, -.66, 0, arm); f.rotation.z = i * .16; }
    const h = new THREE.Group(); h.position.set(0, 1.76, .03); g.add(h); const sk = m(new THREE.SphereGeometry(.115, 24, 18), bone, 0, .03, -.01, h); sk.scale.set(.92, 1.04, 1.1); m(new THREE.BoxGeometry(.105, .07, .1), bone, 0, -.085, .055, h); for (const s of [-1, 1]) { const e = m(new THREE.SphereGeometry(.031, 12, 10), socket, s * .042, .02, .098, h); e.scale.z = .5; m(new THREE.SphereGeometry(.009, 8, 6), new THREE.MeshBasicMaterial({ color: 0x9cffe0 }), s * .042, .02, .113, h); } const no = m(new THREE.ConeGeometry(.014, .035, 3), socket, 0, -.022, .112, h); no.scale.z = .5; for (let i = -2; i < 3; i++) m(new THREE.BoxGeometry(.003, .035, .004), socket, i * .018, -.072, .107, h);
    const ring = m(new THREE.TorusGeometry(.112, .012, 8, 32), crown, 0, .085, -.01, h); ring.rotation.x = Math.PI / 2; for (let i = 0; i < 13; i++) { const a = i / 13 * 6.2832, l = .17 + .09 * (i % 2), c = m(new THREE.ConeGeometry(.0085, l, 6), crown, Math.sin(a) * .135, .085 + l / 2, -.01 + Math.cos(a) * .135, h); c.rotation.set(Math.cos(a) * .32, 0, -Math.sin(a) * .32); } heads.push({ g, turn: h }); };
  attendant(-27, -6, -5.75, Math.PI / 2, 1); attendant(-27, -6, -2.6, Math.PI / 2, -1); attendant(-27, -6, .6, Math.PI / 2, 1); attendant(-27, -6, 3.8, Math.PI / 2, -1);
  const gaze = new THREE.Vector3(), follow = () => { for (const h of heads) { gaze.copy(C.position); h.g.worldToLocal(gaze); if (h.turn) { const a = Math.atan2(gaze.x, Math.max(.4, gaze.z)); h.turn.rotation.y += (Math.max(-.8, Math.min(.8, a)) - h.turn.rotation.y) * .06; } else { const q = h.r * .3; h.iris.position.x += (Math.max(-q, Math.min(q, gaze.x * .03)) - h.iris.position.x) * .12; h.iris.position.y += (Math.max(-q, Math.min(q, (gaze.y - h.y) * .03)) - h.iris.position.y) * .12; } } };
  const press = id => { const m = mach[id], end = m.lead + 2.6; if (m.t >= 0 && m.t < end) return false; if (m.prize) m.prize.visible = false; m.row.forEach(o => o.visible = true); const src = m.row[(m.n++ * 4 + 1) % 9]; src.visible = false; const p = m.prize = src.clone(); p.visible = true; p.userData = { from: src.position.clone() }; m.g.add(p); m.t = opt.still ? end : 0; if (opt.still) pose(m, id); return true; };
  const pose = (m, id) => { const p = m.prize, e = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }; let f = p.userData.from, t = m.t - m.lead;
    if (m.lead) { const a = m.t, go = e(a / .6), down = e((a - .6) / .55), up = e((a - 1.4) / .5), home = e((a - 1.9) / .4), grip = e((a - 1.15) / .2), let_ = e(t / .12), low = 2.66 - f.y - .2, x = f.x * go * (1 - home), z = .02 + (f.z - .02) * go * (1 - home); grab(m, x, .42 + (low - .42) * (down - up), Math.max(1 - grip, let_), z); if (t < 0) { p.position.set(a < 1.35 ? f.x : x, a < 1.35 ? f.y : 2.66 - m.cable.scale.y - .2, a < 1.35 ? f.z : z); return; } f = { x: 0, y: 2.04, z: .02 }; }
    const out = e(t / .6), drop = Math.max(0, Math.min(1, (t - .6) / .45)), up = e((t - 1.5) / 1.1), bounce = t > 1.05 && t < 1.5 ? Math.abs(Math.sin((t - 1.05) * 14)) * .12 * (1.5 - t) * 2.2 : 0;
    p.position.set(f.x * (1 - up), f.y + (.42 - f.y) * drop * drop + bounce + up * 1.28, f.z + .36 * out + up * 1.45); p.scale.setScalar(1 + up * 1.9); p.rotation.x = drop * 3.1 * (1 - up); p.rotation.y += .012 + (1 - up) * .05; m.g.rotation.z = t < .6 ? Math.sin(t * 60) * .004 : 0; if (t >= 2.6 && !p.userData.done) { p.userData.done = 1; const k = ((m.n - 1) * 4 + 1) % 9; opt.onDrop && opt.onDrop(id, m.lead ? k % 3 : (Math.floor(k / 3) + k % 3) % 3); } };
  for (const [x, z] of [[-22.6, -3.6], [-20.5, -.4], [-22.6, 3.4], [-18, 2.8]]) { add(new THREE.CylinderGeometry(.6, .6, .05, 32), trimM, x, -5.25, z); add(new THREE.CylinderGeometry(.04, .04, .74, 8), darkM, x, -5.62, z); add(new THREE.SphereGeometry(.09, 16, 12), M(0xd9e6cf, .6), x + .1, -5.14, z); for (const s of [-1, 1]) add(new THREE.CylinderGeometry(.25, .22, .45, 20), M(0x4a2338, .9), x + s * .95, -5.78, z); }
  /* --- learn --- */
  box(27.7, 27.8, -5.5, -1.3, -5.6, 3.6, trimM);
  { const t = opt.pics && opt.pics.p319 ? new THREE.Texture(opt.pics.p319) : null; if (t) { t.needsUpdate = true; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; }
    const m = t ? new THREE.ShaderMaterial({ uniforms: { m: { value: t }, t: U.t }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec2 vUv; uniform sampler2D m; uniform float t; vec3 fr(float i,float z){ i=mod(i,24.); vec2 c=vec2(.505,.47),u=clamp((vUv-c)/z+c,.004,.996); return texture2D(m,vec2((mod(i,4.)+u.x)/4.,(5.-floor(i/4.)+u.y)/6.)).rgb; } void main(){ float k=t*.62,i=floor(k),f=fract(k); vec3 c=mix(fr(i,1.+f*.09),fr(i+1.,.955+f*.045),smoothstep(.25,1.,f)); gl_FragColor=vec4(c*1.25,1.); }' }) : artMat(1, 1);
    tap(add(new THREE.PlaneGeometry(9, 4), m, 27.66, -3.4, -1, -Math.PI / 2), 'big'); sign('THE PATHLESS TRAVEL', 4.2, 27.68, -1, -1, -Math.PI / 2, '#ffe2ab'); }
  LEARN.forEach(([name, col, f], i) => { const x = 19 + (i % 3) * 3, z = i < 3 ? -4.6 : 2.2, back = i > 2; box(x - .75, x + .75, -6, -5.02, z - .3, z + .3, darkM); const g = new THREE.Group(); g.position.set(x, -4.42, z); g.rotation.y = back ? Math.PI : 0; S.add(g);
    const c = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.14, .06), trimM); c.position.z = -.04; c.rotation.x = -.16; g.add(c);
    const k = tap(new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.04), lit(drawn(768, 532, (k, w, h) => { k.fillStyle = col; k.fillRect(0, 0, w, h); k.lineCap = k.lineJoin = 'round'; f(k, w, h); k.fillStyle = '#fff'; k.textAlign = 'left'; k.textBaseline = 'alphabetic'; k.font = '700 58px Hanken, sans-serif'; k.fillText(name, 44, h - 44, w - 88); }))), 'l' + (i + 1)); k.rotation.x = -.16; g.add(k); });
  /* --- artist windows on the concourse --- */
  sign('ABSTRACTIA', 6, 0, -1, 10.25, 0);
  [-10.4, -5.4, 5.4, 10.4].forEach((x, i) => { box(x - 2.1, x + 2.1, -6, -5.6, 10.2, 13, darkM); plane(4, 3.2, x, -3.9, 10.3, 0, { ox: i * .33, only: i % 2 }); const g = add(new THREE.PlaneGeometry(4.2, 3.4), glass, x, -3.9, 13); g.renderOrder = 2; box(x - 2.15, x + 2.15, -2.2, -2.1, 12.95, 13.05, trimM);
    person(x - .7, -5.6, 11.7, 2.4, i); box(x + .1, x + .14, -5.6, -4, 11.3, 11.34, trimM); const e = add(new THREE.PlaneGeometry(1.3, 1), artMat(.6, .5, { two: 1, ox: .1 * i }), x + .3, -4.25, 11.4, -.7); e.rotation.x = -.1;
    if (opt.qr) { const t = new THREE.Texture(opt.qr); t.needsUpdate = true; t.magFilter = 1003; add(new THREE.PlaneGeometry(.62, .62), new THREE.MeshBasicMaterial({ map: t }), x + 1.6, -4.6, 13.03); } });
  plane(26, 1.6, 0, -1.4, 17.8, Math.PI, { s: 26 });
  /* --- mirrors for floors --- */
  if (!small && !opt.lite) {
    const sh = { ...Reflector.ReflectorShader, uniforms: THREE.UniformsUtils.clone(Reflector.ReflectorShader.uniforms), fragmentShader: `uniform vec3 color; uniform sampler2D tDiffuse; varying vec4 vUv; void main(){ vec2 u=vUv.xy/vUv.w; vec3 c=vec3(0.); for(int i=-3;i<=3;i++){ c+=texture2D(tDiffuse,u+vec2(float(i)*.0016,float(i*i)*.0011)).rgb; } gl_FragColor=vec4(c/7.*.34+vec3(.018,.018,.03),1.); }` };
    const mir = (w, d, x, y, z) => { const r = new Reflector(new THREE.PlaneGeometry(w, d), { textureWidth: 768, textureHeight: 768, shader: sh }); r.rotation.x = -Math.PI / 2; r.position.set(x, y + .012, z); S.add(r); r.userData.y = y; r.userData.z = z; mirrors.push(r); };
    var mirrors = []; mir(21.4, 23.6, -3.2, 0, -2); mir(27.6, 23.6, 0, -6, -2); mir(27.6, 13.6, 0, 0, -21); mir(60, 26, 0, 0, 31.4);
  } else mirrors = [];
  /* light */
  S.add(new THREE.HemisphereLight(0xaab0ff, 0x2a2030, .9)); const L = [];
  for (const p of [[0, 9, -2], [-21, 4, -1], [21, 4, -1], [21, 10, -1], [0, -1.6, -2], [-21, -1.4, -1], [0, 4.4, 26], [0, -1.2, 15]]) { const l = new THREE.PointLight(0xffffff, 26, 26, 1.6); l.position.set(...p); S.add(l); L.push(l); }

  /* art */
  const texFrom = src => { const t = new THREE.Texture(src); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.anisotropy = 4; t.needsUpdate = true; return t; };
  const cache = new Map(); let live = null;
  function setArt(a, b, rgb, isLive) { const g = s => cache.get(s) || (cache.set(s, texFrom(s)), cache.get(s)); U.a.value = g(a); U.b.value = g(b); live = isLive ? [U.a.value, U.b.value] : null; const c = new THREE.Color(...rgb.map(v => v / 255)); L.forEach(l => l.color.copy(c).lerp(new THREE.Color(1, 1, 1), .35)); }
  /* movement */
  const pos = new THREE.Vector3(0, 0, 42); let yaw = 0, pitch = .1, feet = 0, run = false, raf = 0, last = 0, stop = 0, fade = 0, going = null; const keys = {}, joy = { x: 0, y: 0 };
  const ground = (x, z, y) => { let best = null; for (const f of FLOORS) if (x >= f[0] && x <= f[1] && z >= f[2] && z <= f[3]) { const h = f[4] + (f[5] - f[4]) * (z - f[2]) / (f[3] - f[2]); if (Math.abs(h - y) < .62 && (best === null || h > best)) best = h; } return best; };
  const place = i => { const s = STOPS[i]; stop = i; feet = Math.round((s.p[1] - 1.7) / 6) * 6; pos.set(s.p[0], feet, s.p[2]); yaw = s.y; pitch = s.x || .02; opt.onStop && opt.onStop(i); };
  const go = i => { going = i; fade = 1; };
  const veil = document.createElement('div'); veil.style.cssText = 'position:absolute;inset:0;background:#05050c;opacity:0;pointer-events:none'; host.append(veil);
  let drag = null, down = null; const el = R.domElement, ray = new THREE.Raycaster(); el.style.touchAction = 'none';
  const hit = e => { const r = el.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), C); ray.far = 24; const all = ray.intersectObjects(S.children, true).filter(h => h.object.visible && h.object.material !== glass && !h.object.isReflector); const g = ray.intersectObjects(picks, false)[0]; return g && (!all.length || g.distance <= all[0].distance + .35) ? g.object.userData.id : null; };
  el.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; down = [e.clientX, e.clientY]; el.setPointerCapture(e.pointerId); });
  let seen = null, last_ = 0; el.addEventListener('pointermove', e => { if (drag || e.pointerType !== 'mouse' || e.timeStamp - last_ < 90) return; last_ = e.timeStamp; const id = hit(e); if (id !== seen) { seen = id; el.style.cursor = id ? 'pointer' : ''; if (id && opt.onHover) opt.onHover(id); } });
  el.addEventListener('pointerup', e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 7) { const id = hit(e); if (id && opt.onPick) opt.onPick(id); } down = null; });
  el.addEventListener('pointermove', e => { if (!drag) return; const k = e.pointerType === 'touch' ? .005 : .0032; yaw += (e.clientX - drag[0]) * k; pitch = Math.max(-1.1, Math.min(1.1, pitch + (e.clientY - drag[1]) * k)); drag = [e.clientX, e.clientY]; });
  ['pointerup', 'pointercancel'].forEach(n => el.addEventListener(n, () => drag = null));
  const kd = e => { if (!run || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; keys[e.code] = e.type === 'keydown'; if (/Arrow/.test(e.code)) e.preventDefault(); };
  addEventListener('keydown', kd); addEventListener('keyup', kd); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  function size() { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; R.setSize(w, h, false); C.aspect = w / h; C.fov = w < h ? 82 : 68; C.updateProjectionMatrix(); }
  let beat = 0, near = null; setHour(hourNow());
  const look3 = () => { let id = null, b = 1; for (const k in SPOTS) { const s = SPOTS[k]; if (s[1] !== Math.round(feet / 6) * 6 || Math.abs(feet - s[1]) > .5) continue; const d = Math.hypot(pos.x - s[0], pos.z - s[2]) / s[3]; if (k === 'core' ? d < 1 : d < b && id !== 'core') { id = k; b = k === 'core' ? 0 : d; } } if (id !== near) { near = id; opt.onNear && opt.onNear(id); }
    if (going === null) { const r = room(), at = STOPS[stop].id; if (r && r !== at && !(r === 'atrium' && at === 'hours')) { stop = STOPS.findIndex(s => s.id === r); opt.onStop && opt.onStop(stop); } } };
  const room = () => { const { x, z } = pos, l = Math.round(feet / 6); if (Math.abs(feet - l * 6) > .5) return null; const side = x < -14.2 ? 0 : x > 14.2 ? 1 : 2;
    return l === 0 ? z > 18.5 ? 'arrive' : z > 9.8 ? 'arches' : z < -14.2 ? 'lab' : ['shop', 'also', 'atrium'][side] : l > 0 ? z < -14.2 ? 'cinema' : ['ascend', 'nodes', null][side] : z > 10.4 ? 'windows' : ['tea', 'learn', 'deep'][side]; };
  function step(now) {
    if (!run) return; raf = requestAnimationFrame(step); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    if (!opt.still) { U.t.value += dt; U.mx.value = .5 - .5 * Math.cos(U.t.value * .16); spin.forEach((s, i) => { s.rotation.y += dt * (.18 + i * .03); }); }
    for (const id in mach) { const m = mach[id]; if (m.t >= 0) { m.t += dt; pose(m, id); } }
    if (!opt.still) { if (feet > -1 && feet < 1 && pos.x < -13) wrapping(U.t.value); waves.forEach((w, i) => w.material.opacity = .25 + .75 * Math.max(0, Math.sin(U.t.value * 3.2 - i * .9))); vaultG.rotation.y = Math.PI + Math.sin(U.t.value * .5) * .3; } if (feet < -4 && pos.x < -13) follow();
    if (!opt.still) marquee.rotation.y -= dt * .16; if ((beat += dt) > 1) { beat = 0; setHour(hourNow()); } look3();
    if (live) live.forEach(t => t.needsUpdate = true);
    if (going !== null) { fade = Math.max(0, fade - dt * 4); veil.style.opacity = 1 - fade; if (!fade) { place(going); going = null; } } else if (+veil.style.opacity > 0) veil.style.opacity = Math.max(0, veil.style.opacity - dt * 2.4);
    let f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - joy.y, s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + joy.x; yaw += ((keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0)) * dt * 1.7;
    const l = Math.hypot(f, s); if (l > .05) { if (l > 1) { f /= l; s /= l; } const v = (keys.ShiftLeft ? 7.5 : 4) * dt, dx = (-Math.sin(yaw) * f + Math.cos(yaw) * s) * v, dz = (-Math.cos(yaw) * f - Math.sin(yaw) * s) * v;
      let g = ground(pos.x + dx, pos.z + dz, feet); if (g !== null) { pos.x += dx; pos.z += dz; } else if ((g = ground(pos.x + dx, pos.z, feet)) !== null) pos.x += dx; else if ((g = ground(pos.x, pos.z + dz, feet)) !== null) pos.z += dz; if (g !== null) feet = g; }
    pos.y += (feet - pos.y) * Math.min(1, dt * 12); C.position.set(pos.x, pos.y + 1.7, pos.z); C.rotation.set(pitch, yaw, 0);
    mirrors.forEach(m => m.visible = Math.abs(m.userData.y - pos.y) < 2.5 && (m.userData.z > 20 ? pos.z > 17 : m.userData.z < -15 ? pos.z < -13 : pos.z < 18));
    R.render(S, C);
  }
  const ro = new ResizeObserver(size); ro.observe(host);
  place(0);
  return { go, place, setArt, joy, press, setHour, spots: SPOTS, start() { if (run) return; run = true; size(); last = performance.now(); raf = requestAnimationFrame(step); }, stop() { run = false; cancelAnimationFrame(raf); for (const k in keys) keys[k] = false; }, get at() { return { x: pos.x, y: feet, z: pos.z, stop }; }, walk(x, z) { const g = ground(pos.x + x, pos.z + z, feet); if (g !== null) { pos.x += x; pos.z += z; feet = g; } return g !== null; }, look(y, p) { yaw = y; pitch = p; } };
}

/* a soft height map, so the canvas swells where the art is bright */
function relief(im) { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 22; g.drawImage(im, 0, 0, 22, 22); const d = document.createElement('canvas'), k = d.getContext('2d'); d.width = d.height = 256; k.imageSmoothingQuality = 'high'; k.filter = 'blur(7px)'; k.drawImage(c, -8, -8, 272, 272); const p = k.getImageData(0, 0, 256, 256), a = p.data; for (let i = 0; i < a.length; i += 4) { const x = i / 4 % 256 / 256, y = (i / 1024 | 0) / 256; a[i] = a[i + 1] = a[i + 2] = Math.min(255, (a[i] + a[i + 1] + a[i + 2]) / 3 * .5 + 62 * (1 + Math.sin(x * 9 + Math.sin(y * 7) * 1.6)) * Math.sin(x * Math.PI) ** .5); } k.putImageData(p, 0, 0); return new THREE.CanvasTexture(d); }

/* One delivered piece, up close: drag to turn */
export function view(host, kind, shape, image, still) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); host.append(r.domElement); r.domElement.style.touchAction = 'none';
  const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(38, 1, .1, 50), g = new THREE.Group(), pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), .04).texture; c.position.z = 6.2; s.add(g);
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-3, 4, 5); s.add(key);
  const t = new THREE.Texture(image); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.anisotropy = 8; t.needsUpdate = true;
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 1, roughness: .28 }), put = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
  if (kind === 'canvas') { put(new THREE.PlaneGeometry(2.6, 2.6, 220, 220), new THREE.MeshStandardMaterial({ map: t, displacementMap: relief(image), displacementScale: .7, displacementBias: -.12, roughness: .45, metalness: .1, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .35 })); put(new THREE.BoxGeometry(2.86, 2.86, .1), new THREE.MeshStandardMaterial({ color: 0x15121c, roughness: .6 }), 0, 0, -.24); for (const q of [-1, 1]) { put(new THREE.BoxGeometry(.1, 2.96, .5), gold, q * 1.43, 0, -.04); put(new THREE.BoxGeometry(2.96, .1, .5), gold, 0, q * 1.43, -.04); } }
  else if (kind === 'capsule') { t.repeat.set(shape === 1 ? 5 : 1.4, 1); const o = put([new THREE.DodecahedronGeometry(.86), new THREE.TorusKnotGeometry(.58, .2, 220, 32), new THREE.IcosahedronGeometry(.9)][shape], new THREE.MeshPhysicalMaterial({ map: t, roughness: .22, metalness: .25, clearcoat: 1, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .35 })); o.rotation.set(.3, .4, .2); const shell = put(new THREE.SphereGeometry(1.5, 64, 48), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .16, roughness: .02, metalness: 0, clearcoat: 1, depthWrite: false })); shell.renderOrder = 2; const band = put(new THREE.TorusGeometry(1.5, .045, 16, 96), gold); band.rotation.x = Math.PI / 2; }
  else { t.repeat.set(shape === 1 ? 5 : 1.4, 1); put([new THREE.DodecahedronGeometry(1.35), new THREE.TorusKnotGeometry(.92, .33, 220, 32), new THREE.IcosahedronGeometry(1.4)][shape], new THREE.MeshPhysicalMaterial({ map: t, roughness: .22, metalness: .25, clearcoat: 1, clearcoatRoughness: .1, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .25 })); }
  let raf = 0, d = null, vx = still ? 0 : .006; g.rotation.set(.25, -.5, 0);
  const e = r.domElement; e.addEventListener('pointerdown', v => { d = [v.clientX, v.clientY]; e.setPointerCapture(v.pointerId); }); e.addEventListener('pointermove', v => { if (!d) return; vx = (v.clientX - d[0]) * .008; g.rotation.y += vx; g.rotation.x = Math.max(-1.2, Math.min(1.2, g.rotation.x + (v.clientY - d[1]) * .008)); d = [v.clientX, v.clientY]; }); const up = () => { d = null; if (still) vx = 0; }; e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up);
  const f = () => { raf = requestAnimationFrame(f); const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; const z = r.getSize(new THREE.Vector2()); if (z.x !== w || z.y !== h) { r.setSize(w, h); c.aspect = w / h; c.position.z = 6.2 * Math.max(1, 1.05 / c.aspect); c.updateProjectionMatrix(); } if (!d) { g.rotation.y += vx; if (!still) vx += (.006 * Math.sign(vx || 1) - vx) * .04; } r.render(s, c); }; f();
  return () => { cancelAnimationFrame(raf); pm.dispose(); r.dispose(); r.forceContextLoss(); };
}
