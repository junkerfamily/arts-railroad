import { THREE, M, box, cyl, ball, bar, mesh, canvasTex, loadTextures, nightMats, glowMat } from './kit.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import * as T from './trains.js';
import { buildTown, spots, houseLights } from './town.js';
import * as S from './sound.js';
import { setupTalk, talk } from './talk.js';

const $ = id => document.getElementById(id), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer, scene, cam, orbit, root;

/* ---------- track ---------- */
// Rounded-corner path: [x, z, radius]; returns evenly spaced points
function path(verts) {
  const P = []; const push = (x, z) => { const l = P[P.length - 1]; if (!l || Math.hypot(l[0] - x, l[1] - z) > 1e-4) P.push([x, z]); };
  verts.forEach((v, i) => {
    if (!v[2]) return push(v[0], v[1]);
    const a = verts[i - 1], b = verts[i + 1], u = [a[0] - v[0], a[1] - v[1]], w = [b[0] - v[0], b[1] - v[1]], lu = Math.hypot(...u), lw = Math.hypot(...w); u[0] /= lu; u[1] /= lu; w[0] /= lw; w[1] /= lw;
    const ang = Math.acos(u[0] * w[0] + u[1] * w[1]), t = v[2] / Math.tan(ang / 2), bis = [u[0] + w[0], u[1] + w[1]], bl = Math.hypot(...bis), cd = v[2] / Math.sin(ang / 2), c = [v[0] + bis[0] / bl * cd, v[1] + bis[1] / bl * cd];
    const s = [v[0] + u[0] * t, v[1] + u[1] * t], e = [v[0] + w[0] * t, v[1] + w[1] * t]; let a0 = Math.atan2(s[1] - c[1], s[0] - c[0]), a1 = Math.atan2(e[1] - c[1], e[0] - c[0]); let d = a1 - a0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    for (let k = 0; k <= 48; k++) push(c[0] + Math.cos(a0 + d * k / 48) * v[2], c[1] + Math.sin(a0 + d * k / 48) * v[2]);
  });
  return seg(P);
}
function seg(P) {
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return { P, L, len: L[L.length - 1], at(d) { d = clamp(d, 0, this.len); let a = 0, b = L.length - 1; while (b - a > 1) { const m = (a + b) >> 1; L[m] <= d ? a = m : b = m; } const k = (d - L[a]) / (L[b] - L[a] || 1); return [P[a][0] + (P[b][0] - P[a][0]) * k, P[a][1] + (P[b][1] - P[a][1]) * k]; } };
}
const shared = path([[10, 59], [10, 40]]);
const outer = path([[10, 40], [10, 6, 20], [109, 6, 20], [109, 88, 20], [10, 88, 20], [10, 59]]);
const inner = path([[10, 40], [10, 22, 18], [87, 22, 18], [87, 77, 18], [10, 77, 18], [10, 59]]);
const ring = seg(Array.from({ length: 161 }, (_, i) => { const a = i / 160 * Math.PI * 2; return [36 + Math.cos(a) * 15, 49.5 + Math.sin(a) * 15]; }));
const spur = path([[3, 31], [3, 8]]);
let toOutside = true;
const next = s => s === ring ? ring : s === shared ? (toOutside ? outer : inner) : shared;
const RAIL = .62;

function layTrack(s, gauge, third) {
  const steel = M('#a9a59b', { metalness: .85, roughness: .32 }), dark = M('#2b2724', { metalness: .4, roughness: .55 }), n = Math.ceil(s.len / .6);
  const pts = Array.from({ length: n + 1 }, (_, i) => { const d = i / n * s.len, p = s.at(d), a = s.at(d - .15), b = s.at(d + .15), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { p, t: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }; });
  for (const [o, m] of [[-gauge / 2, steel], [gauge / 2, steel], ...(third ? [[0, dark]] : [])]) {
    const v = [], ix = []; pts.forEach(({ p, t }, i) => { const nx = -t[1], nz = t[0]; for (const [w, y] of [[-.075, .3], [-.075, RAIL], [.075, RAIL], [.075, .3]]) v.push(p[0] + nx * (o + w), y, p[1] + nz * (o + w)); if (i) for (let k = 0; k < 3; k++) { const a = (i - 1) * 4 + k, b = i * 4 + k; ix.push(a, a + 1, b, b, a + 1, b + 1); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); const mm = m.clone(); mm.side = THREE.DoubleSide; mesh(g, mm, 0, 0, 0, root);
  }
  const k = Math.max(2, Math.round(s.len / 2.7)), I = new THREE.InstancedMesh(new THREE.BoxGeometry(.62, .3, gauge + 1.1), M('#24211f', { metalness: .3, roughness: .6 }), k), o = new THREE.Object3D();
  for (let i = 0; i < k; i++) { const d = (i + .5) / k * s.len, p = s.at(d), a = s.at(d - .2), b = s.at(d + .2); o.position.set(p[0], .15, p[1]); o.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); o.updateMatrix(); I.setMatrixAt(i, o.matrix); }
  I.castShadow = I.receiveShadow = true; root.add(I);
}

/* ---------- trains ---------- */
let power = true, juice = 1;   // the master switch, and how much current is left as it fades
class Train {
  constructor(first, cars, start) { this.trail = [{ s: first, a: 0 }]; this.head = start; this.cars = []; this.dist = 0; this.v = 0; this.set = .5; this.dir = 1; this.beat = 0; this.joint = 0; this.setCars(cars); }
  setCars(cars) { this.cars.forEach(c => root.remove(c)); this.cars = cars; let o = 0; cars.forEach(c => { c.userData.off = o + c.userData.len / 2; o += c.userData.len + .75; root.add(c); }); this.length = o; }
  at(d) {
    const T = this.trail; let e = T[T.length - 1];
    while (d > e.a + e.s.len) { const s = next(e.s); T.push(e = { s, a: e.a + e.s.len }); }
    while (d < T[0].a) { const s = next(T[0].s); T.unshift({ s, a: T[0].a - s.len }); }
    for (let i = T.length - 1; i >= 0; i--) if (d >= T[i].a) return T[i].s.at(d - T[i].a);
  }
  step(dt, max, t) {
    const want = power ? this.set * max * this.dir : 0; this.v += clamp(want - this.v, -dt * 9, dt * 6); if (Math.abs(this.v) < .02 && !want) this.v = 0;
    const d = this.v * dt; this.head += d; this.dist += d;
    for (const c of this.cars) {
      const u = c.userData, m = this.head - u.off, f = this.at(m + u.bogie), b = this.at(m - u.bogie);
      c.position.set((f[0] + b[0]) / 2, RAIL, (f[1] + b[1]) / 2); c.rotation.y = -Math.atan2(f[1] - b[1], f[0] - b[0]);
      for (const [w, r] of u.spin) w.rotation.y = -this.dist / r; for (const k of u.tick) k(this.dist, t);
    }
    const T = this.trail, lo = this.head - this.length - 3, hi = this.head + 3; while (T.length > 1 && T[0].a + T[0].s.len < lo) T.shift(); while (T.length > 1 && T[T.length - 1].a > hi) T.pop();
  }
}
let lionel, flyer, freight, diesel, steam, spare, engineIsSteam = false;
function park(cars) { let z = 9.5; cars.forEach(c => { z += c.userData.len / 2; c.position.set(3, RAIL, z); c.rotation.y = Math.PI / 2; z += c.userData.len / 2 + .75; root.add(c); }); spare = cars; }
function chooseEngine(isSteam) { engineIsSteam = isSteam; const on = isSteam ? steam : diesel, off = isSteam ? diesel : steam; if (spare) spare.forEach(c => root.remove(c)); flyer.setCars([...on, ...freight]); park(off); }

/* smoke */
const puffs = []; let puffTex;
function puff(engine, v) {
  const p = puffs.find(p => p.life <= 0) || (puffs.length < 40 && (() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0 })); scene.add(s); const q = { s, life: 0 }; puffs.push(q); return q; })()); if (!p) return;
  engine.localToWorld(p.s.position.copy(engine.userData.stack)); p.life = 1; p.v = .8 + v * .02; p.dx = (Math.random() - .5) * .8;
}

/* ---------- the room ---------- */
function room() {
  const grass = canvasTex(1024, 1024, (c, w) => {
    c.fillStyle = '#14662f'; c.fillRect(0, 0, w, w); const cols = ['#0f5427', '#187a39', '#1f8c44', '#115c2b', '#27984d', '#0c4a22'];
    for (let i = 0; i < 26000; i++) { const x = Math.random() * w, y = Math.random() * w, a = Math.random() * 6.28, l = 5 + Math.random() * 9; c.strokeStyle = cols[i % 6]; c.lineWidth = 1 + Math.random() * 1.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
    for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(215,255,225,${.25 + Math.random() * .6})`; c.fillRect(Math.random() * w, Math.random() * w, 1.6, 1.6); }
  }); grass.wrapS = grass.wrapT = THREE.RepeatWrapping; grass.repeat.set(9, 7);
  const oak = canvasTex(1024, 64, (c, w, h) => { c.fillStyle = '#bd8648'; c.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { c.strokeStyle = `rgba(110,64,24,${Math.random() * .3})`; c.beginPath(); const y = Math.random() * h; c.moveTo(0, y); c.bezierCurveTo(w / 3, y + 6, w / 1.5, y - 6, w, y + 3); c.stroke(); } });
  const g = box(root, 138, 1, 107, new THREE.MeshStandardMaterial({ map: grass, bumpMap: grass, bumpScale: 1.2, roughness: .55 }), 57, -.5, 49.5); g.castShadow = false;
  const om = new THREE.MeshStandardMaterial({ map: oak, roughness: .5 }); for (const z of [-4.8, 103.8]) box(root, 141.6, 4.6, 1.8, om, 57, -1, z); for (const x of [-12.9, 126.9]) box(root, 1.8, 4.6, 107, om, x, -1, 49.5);
  for (const x of [-6, 120]) for (const z of [2, 97]) box(root, 4, 27, 4, om, x, -16, z);
  const chk = canvasTex(256, 256, c => { c.fillStyle = '#d9d6cd'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#1b1b1d'; c.fillRect(0, 0, 128, 128); c.fillRect(128, 128, 128, 128); }); chk.wrapS = chk.wrapT = THREE.RepeatWrapping; chk.repeat.set(12, 10);
  const fl = mesh(new THREE.PlaneGeometry(420, 350), new THREE.MeshStandardMaterial({ map: chk, roughness: .35 }), 150, -30, 140, root); fl.rotation.x = -Math.PI / 2;
  const rug = mesh(new THREE.PlaneGeometry(190, 60), M('#2b1916', { roughness: 1 }), 60, -29.8, 128, root); rug.rotation.x = -Math.PI / 2;
  const pan = canvasTex(1024, 256, (c, w, h) => { c.fillStyle = '#9a6231'; c.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(70,36,12,${Math.random() * .2})`; c.fillRect(Math.random() * w, 0, 1 + Math.random() * 2, h); } for (let x = 0; x < w; x += 64) { c.fillStyle = '#5d3616'; c.fillRect(x, 0, 3, h); } }); pan.wrapS = THREE.RepeatWrapping; pan.repeat.x = 4;
  const pm = new THREE.MeshStandardMaterial({ map: pan, roughness: .5 }), wall = M('#cfc6b4', { roughness: .95 });
  const wallAt = (len, x, z, ry) => { const w = new THREE.Group(); w.position.set(x, 0, z); w.rotation.y = ry; root.add(w); const a = mesh(new THREE.PlaneGeometry(len, 38), pm, 0, -11, 0, w); const b = mesh(new THREE.PlaneGeometry(len, 72), wall, 0, 44, -9, w); const l = mesh(new THREE.PlaneGeometry(len, 9), M('#ad7a40', { roughness: .4 }), 0, 8, -4.5, w); l.rotation.x = -Math.PI / 2; [a, b, l].forEach(o => o.castShadow = false); return w; };
  const back = wallAt(420, 130, -14, 0), left = wallAt(350, -34, 140, Math.PI / 2);
  wallAt(420, 130, 250, Math.PI); wallAt(350, 260, 100, -Math.PI / 2);
  // snowy window with white curtains
  for (const wx of [-60, 70]) {
    const sky = canvasTex(512, 256, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#0b1420'); q.addColorStop(1, '#23384b'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.fillStyle = '#cfdbe6'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * .86); c.quadraticCurveTo(w * .4, h * .74, w, h * .84); c.lineTo(w, h); c.fill(); for (let i = 0; i < 130; i++) { c.fillStyle = `rgba(235,242,250,${Math.random() * .8})`; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, .8 + Math.random() * 1.8, 0, 7); c.fill(); } });
    const p = mesh(new THREE.PlaneGeometry(56, 30), new THREE.MeshBasicMaterial({ map: sky }), wx, 34, -8.8, back); p.castShadow = false; const tr = M('#eee9dd'); for (const x of [-28, 0, 28]) box(back, 1.4, 31, .8, tr, wx + x, 34, -8.4).castShadow = false; for (const y of [18.6, 49.4]) box(back, 58, 1.6, .9, tr, wx, y, -8.4).castShadow = false;
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const q = cyl(back, 1.7, 1.9, 44, M('#f0ede6', { roughness: 1 }), wx + s * (31 + i * 2.6), 34, -7.6, 10); q.castShadow = false; }
  }
  for (let i = 0; i < 40; i++) ball(back, .5, glowMat(['#2f5cff', '#6a4bff', '#2f9bff', '#ff4b6a'][i % 4], 2.4, .5), 100 + i * 1.6 + Math.sin(i) * .6, 9 + Math.sin(i * 1.7) * 1, -3 + Math.cos(i * 2.1) * 2).castShadow = false;
  // shelves
  for (const y of [28, 40, 52]) box(left, 90, 1, 7, '#ebe7de', 78, y, -5).castShadow = false;
  // hanging red railroad lantern
  const L = new THREE.Group(); L.position.set(118, 34, 2); root.add(L); const k = '#1d1b1a'; cyl(L, 2, 2.4, 2, k, 0, 8, 0); cyl(L, 1.5, 1.5, 1.6, k, 0, 9.6, 0); ball(L, 2.5, M('#6d0f18', { roughness: .15, emissive: '#b01020', emissiveIntensity: .35 }), 0, 5, 0, 1.05); cyl(L, 2.2, 2.2, 2.6, k, 0, 1.6, 0); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4; bar(L, [Math.cos(a) * 3.3, 0, Math.sin(a) * 3.3], [Math.cos(a) * 2.8, 7.4, Math.sin(a) * 2.8], .12, k); } for (const y of [0, 4]) { const t = mesh(new THREE.TorusGeometry(3.2, .12, 6, 28), k, 0, y, 0, L); t.rotation.x = Math.PI / 2; } bar(L, [0, 10, 0], [0, 40, 0], .1, k); L.traverse(o => o.castShadow = false);
}

/* ---------- light ---------- */
let sun, sky, fill, night = 0, nightTo = 0;
function lights() {
  sky = new THREE.HemisphereLight('#fff1dc', '#3b4a35', 1.15); scene.add(sky);
  sun = new THREE.DirectionalLight('#ffe2b8', 2.5); sun.position.set(40, 95, 60); sun.target.position.set(0, 0, 0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -80, right: 80, top: 70, bottom: -70, near: 10, far: 220 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .06; scene.add(sun, sun.target);
  fill = new THREE.DirectionalLight('#a9c4ff', .5); fill.position.set(-60, 50, -40); scene.add(fill);
}
const allLamps = () => [lionel.cars[0], ...diesel, ...steam].map(c => c.userData.lamp).filter(Boolean);
function applyNight() {
  const n = night, d = 1 - n; sky.intensity = .2 + d * .75; sky.color.set('#8fa6d8').lerp(new THREE.Color('#fff1dc'), d); sun.intensity = .16 + d * 2.35; sun.color.set('#8aa4e0').lerp(new THREE.Color('#ffe2b8'), d); fill.intensity = .15 + d * .35;
  for (const m of nightMats) m.emissiveIntensity = ((m.userData.day || 0) + n * m.userData.glow) * juice;
  for (const l of houseLights) l.intensity = n * l.userData.power * juice; for (const l of allLamps()) l.intensity = (.12 + n * .88) * l.userData.power * juice;
  for (const c of freight) if (c.userData.beam) c.userData.beam.intensity = (.1 + n * .9) * c.userData.beam.userData.power * juice;
  scene.environmentIntensity = .08 + d * .24; scene.background.set('#06080d').lerp(new THREE.Color('#2a2320'), d);
}

/* ---------- cameras ---------- */
let view = 'table', shot = 0, shotT = 0, lastCut = ''; const V = (x, y, z) => new THREE.Vector3(x - 57, y, z - 49.5); const cp = new THREE.Vector3(), ct = new THREE.Vector3();
const world = (o, x, y, z) => o.localToWorld(new THREE.Vector3(x, y, z));
const follow = { flyer: () => { const c = flyer.cars[0]; return [world(c, -13, 9, 0), world(c, 9, 1.5, 0), 55]; }, lionel: () => { const c = lionel.cars[0]; return [world(c, -11, 8, 1.5), world(c, 8, 1.5, 0), 55]; }, side: (t, dx, z, y) => { const c = t.cars[Math.min(dx, t.cars.length - 1)]; return [world(c, 5, y, z), world(c, 0, 2, 0), 42, c]; } };
const SHOTS = [
  t => { const a = -.5 + t * .05; return [V(57 + Math.sin(a) * 92, 52, 56 + Math.cos(a) * 82), V(57, 0, 50), 42]; },
  () => follow.flyer(),
  t => [V(41 + t * .3, 6, 94.5), V(62, 3.5, 87), 40],
  () => follow.side(lionel, 2, -12, 4.5),
  t => [V(95 - t * .35, 13, 100 - t * .3), V(94, 0, 76), 46],
  t => [V(107, 13 - t * .1, 68 - t * .5), V(109, 2, 20), 46],
  () => follow.lionel(),
  t => [V(117 - t * .12, 12, 40 + t * .35), V(104, .2, 45.4), innerWidth < innerHeight ? 66 : 40],   // Art’s log loader
  t => [V(40 + t * 1.2, 10, 14 - t * .1), V(50 + t * .8, 3, 28), 50],
  () => follow.side(flyer, 3, 13, 5),
];
const PRIEST = t => [V(110.8 + t * .05, 8, 42 - t * .25), V(115.6, 1.2, 21), 44]; let cameo = 0;   // the camera cuts to St. Mary’s when he steps out
// Art’s log loader, slowed down, with its steps spelled out. Times are seconds into its ten-second cycle.
const loader = () => spots.find(g => g.userData.tick); let loadT = 0; let skiHill, skiT = 3;
const STEPS = [[1, 'The log waits on the metal tray.'], [3.3, 'Turning the crank winds up the strings, and they lift the tray.'], [4.9, 'The log rolls off the back and drops.'], [9, 'Still winding the same way, the tray comes back down.'], [10, 'The log waits on the metal tray.']];
function runLoader(dt) {
  const demo = view === 'loader'; if ((still || !power) && !demo) return; const p = loadT % 10; loadT += dt * (!demo ? 1 : p > 3.2 && p < 4.9 ? .3 : p > 8.2 ? 1 : .6); loader().userData.tick(loadT); if (!demo) return;
  const i = STEPS.findIndex(s => loadT % 10 < s[0]), n = i % 4 + 1; if ($('demo').dataset.n != n) { $('demo').dataset.n = n; $('demo-step').textContent = `Step ${n} of 4`; $('demo-text').textContent = STEPS[i][1]; }
}
function setView(v) {
  view = v; document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === v)); lastCut = ''; shot = shotT = cameo = 0; orbit.enabled = v === 'table' || v === 'above' || v === 'loader'; orbit.minDistance = v === 'loader' ? 7 : 14;
  document.body.classList.toggle('demo', v === 'loader'); loader().userData.arrow.visible = v === 'loader'; if (v === 'loader') { loadT = 0; cam.fov = 42; cam.updateProjectionMatrix(); const tall = innerWidth < innerHeight, k = tall ? 1.75 : 1.3, y = tall ? 1.2 : -.3; orbit.target.copy(V(104, y, 45)); cam.position.copy(V(104 + 10 * k, y + 10.5 * k, 45 - 6.5 * k)); orbit.update(); return; }
  if (orbit.enabled) { cam.fov = 42; cam.updateProjectionMatrix(); const tall = innerWidth < innerHeight ? 1.75 : 1; if (v === 'table') cam.position.copy(V(57 - 34, 0, 49.5)).add(new THREE.Vector3(0, 64 * tall, 98 * tall)); else cam.position.set(0, 168 * tall, 18); orbit.target.set(0, 0, v === 'table' ? 11 : 17); orbit.update(); }
}
// true when a building stands between the camera and the car it is following
const eye = new THREE.Raycaster(); let lookT = 0;
function blocked([from, to]) { const d = to.clone().sub(from); eye.set(from, d.clone().normalize()); eye.far = d.length() - 3; return eye.intersectObjects(spots, true).length > 0; }
function camera(dt) {
  if (orbit.enabled) return orbit.update();
  let r, key = view; if (view === 'watch') { shotT += dt; if (shotT > 11) { shotT = 0; shot = (shot + 1) % SHOTS.length; } if (cameo > 0) { cameo -= dt; shotT = 0; r = PRIEST(7 - cameo); } else r = SHOTS[shot](shotT); if (r[3] && (lookT += dt) > .35) { lookT = 0; if (blocked(r)) { shotT = 0; shot = (shot + 1) % SHOTS.length; r = SHOTS[shot](0); } } key = cameo > 0 ? 'priest' : 'w' + shot; } else r = follow[view]();
  if (key !== lastCut) { cp.copy(r[0]); ct.copy(r[1]); lastCut = key; cam.fov = r[2]; cam.updateProjectionMatrix(); } else { const k = 1 - Math.exp(-dt * 6); cp.lerp(r[0], k); ct.lerp(r[1], k); }
  cam.position.copy(cp); cam.lookAt(ct);
}

/* ---------- slideshow ---------- */
const slides = window.ART.photos; let si = 0, playing = true, timer, layer = 0, showing = false;
function show(i, dir = 1) {
  si = (i + slides.length) % slides.length; const s = slides[si], A = $('slideA'), B = $('slideB'), on = layer ? A : B, off = layer ? B : A; layer ^= 1;
  const img = on.querySelector('img'), bg = on.querySelector('.bg'), src = 'photos/' + s.file + '.jpg'; img.src = src; img.alt = s.caption; bg.style.backgroundImage = `url("${src}")`; img.style.animation = 'none'; void img.offsetWidth; img.style.animation = still ? 'none' : `drift${si % 2} 12s linear forwards`;
  on.classList.add('on'); off.classList.remove('on'); $('chapter').textContent = s.chapter; $('caption').textContent = s.caption; $('count').textContent = `${si + 1} of ${slides.length}`; new Image().src = 'photos/' + slides[(si + 1) % slides.length].file + '.jpg'; arm();
}
function arm() { clearTimeout(timer); if (playing && showing) timer = setTimeout(() => show(si + 1), 8000); $('play').textContent = playing ? 'Pause' : 'Play'; }
function openSlides(i, auto) { showing = true; S.setHum(0); playing = auto; $('show').hidden = false; document.body.classList.add('inshow'); show(i); $('play').focus({ preventScroll: true }); }
function closeSlides() { showing = false; clearTimeout(timer); $('show').hidden = true; document.body.classList.remove('inshow'); clock.getDelta(); }

/* ---------- controls ---------- */
const press = (id, v) => $(id).setAttribute('aria-pressed', v);
function ui() {
  $('dedication').textContent = window.ART.dedication; $('title').textContent = document.title = window.ART.title;
  let gone; const enter = () => { S.startSound(); $('intro').classList.add('gone'); gone = setTimeout(() => $('intro').hidden = true, 900); document.body.classList.add('running'); };
  // back to the opening screen: quiet, with the trains still going round behind the title
  $('home').onclick = () => { clearTimeout(gone); S.setHum(0); document.body.classList.remove('running', 'clean'); setView('watch'); $('intro').hidden = false; void $('intro').offsetWidth; $('intro').classList.remove('gone'); $('run').focus({ preventScroll: true }); };
  $('run').onclick = () => { enter(); setView('watch'); if (!power) $('power').click(); }; $('drive').onclick = () => { enter(); setView('table'); }; $('intro-show').onclick = () => { enter(); setView('table'); openSlides(0, true); };
  for (const [id, t] of [['lionel', lionel], ['flyer', flyer]]) {
    const r = $(id + '-speed'), f = () => { t.set = r.value / 100; r.style.setProperty('--v', r.value + '%'); r.setAttribute('aria-valuetext', r.value == 0 ? 'Stopped' : r.value + ' percent'); }; r.oninput = f; f();
    $(id + '-dir').onclick = e => { S.click(); t.dir *= -1; e.currentTarget.textContent = t.dir > 0 ? 'Forward' : 'Reverse'; };
    $(id + '-horn').onclick = () => { S.startSound(); S.whistle(id === 'flyer' && !engineIsSteam ? 'diesel' : 'steam'); };
  }
  $('power').onclick = () => { power = !power; S.startSound(); S.setPower(power); $('power').setAttribute('aria-checked', power); $('power-word').textContent = power ? 'ON' : 'OFF'; document.querySelectorAll('.powered').forEach(u => u.inert = !power); };
  $('switch').onclick = () => { S.click(); toOutside = !toOutside; $('switch').dataset.out = toOutside; $('switch-label').textContent = toOutside ? 'Outside loop' : 'Inside loop'; lantern.forEach(m => m.color.set(toOutside ? '#2fae60' : '#d3202a')); };
  $('engine').onclick = () => { S.click(); chooseEngine(!engineIsSteam); $('engine').textContent = engineIsSteam ? 'Silver steam engine' : 'Union Pacific diesel'; $('flyer-horn').textContent = engineIsSteam ? 'Whistle' : 'Horn'; };
  document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => setView(b.dataset.view));
  $('night').onclick = () => { nightTo = nightTo ? 0 : 1; press('night', !!nightTo); }; $('sound').onclick = () => { const v = $('sound').getAttribute('aria-pressed') !== 'true'; press('sound', v); S.startSound(); S.setSound(v); };
  $('slides').onclick = () => openSlides(0, true); $('hide').onclick = () => { document.body.classList.add('clean'); $('unhide').focus(); }; $('unhide').onclick = () => document.body.classList.remove('clean');
  $('prev').onclick = () => show(si - 1); $('next').onclick = () => show(si + 1); $('play').onclick = () => { playing = !playing; arm(); }; $('close').onclick = closeSlides;
  addEventListener('keydown', e => { if (showing) { if (e.key === 'Escape') closeSlides(); else if (e.key === 'ArrowRight') show(si + 1); else if (e.key === 'ArrowLeft') show(si - 1); else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); $('play').click(); } } else if (e.key.toLowerCase() === 'w' && document.body.classList.contains('running')) S.whistle(engineIsSteam ? 'steam' : 'diesel'); });
  // click a building to see the real one
  const ray = new THREE.Raycaster(), m = new THREE.Vector2(), tip = $('tip'); let down, busy = 0;
  const pick = e => { m.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(m, cam); const h = ray.intersectObject(root, true)[0]; let o = h && h.object; while (o && !o.userData.spot) o = o.parent; return o; };
  const cv = renderer.domElement; cv.onpointerdown = e => { down = [e.clientX, e.clientY]; };
  cv.onpointermove = e => { if (e.pointerType === 'touch' || e.buttons || performance.now() - busy < 60) return; busy = performance.now(); const o = pick(e); cv.style.cursor = o ? 'pointer' : 'grab'; tip.hidden = !o; if (o) { tip.textContent = o.userData.spot.name; tip.style.left = clamp(e.clientX, 130, innerWidth - 130) + 'px'; tip.style.top = e.clientY + 'px'; } };
  cv.onpointerleave = () => tip.hidden = true;
  cv.onpointerup = e => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; const o = pick(e); if (!o) return; tip.hidden = true; if (o.userData.whistle) S.whistle('steam'); const i = slides.findIndex(s => s.file === o.userData.spot.photo); if (i >= 0) openSlides(i, false); };
}
const lantern = [];
const clock = { last: performance.now(), elapsedTime: 0, getDelta() { const n = performance.now(), d = (n - this.last) / 1000; this.last = n; this.elapsedTime += Math.min(d, .05); return d; } };
function frame() {
  requestAnimationFrame(frame); if (showing || document.hidden) return; const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
  lionel.step(dt, 19, t); flyer.step(dt, 26, t);
  if (night !== nightTo || juice !== +power) { if (night !== nightTo) night = clamp(night + Math.sign(nightTo - night) * dt * .8, 0, 1); juice = clamp(juice + (power ? dt * 3 : -dt * 1.6), 0, 1); applyNight(); }
  const running = document.body.classList.contains('running');
  for (const [tr, vol, steamy] of [[lionel, view === 'lionel' ? 1 : .45, true], [flyer, view === 'flyer' ? 1 : .6, engineIsSteam]]) {
    if (Math.abs(tr.dist - tr.joint) > 10) { tr.joint = tr.dist; if (running) S.clack(vol * .5); }
    if (Math.abs(tr.dist - tr.beat) > 2.3) { tr.beat = tr.dist; if (steamy && running) S.chuff(vol * .7); const e = tr.cars[0]; if (e.userData.smoke) puff(e, Math.abs(tr.v)); }
  }
  if (running) S.setHum((lionel.set + flyer.set) / 2 * juice);
  for (const p of puffs) if (p.life > 0) { p.life -= dt * .55; const k = 1 - p.life; p.s.position.y += dt * 3.4 * p.v; p.s.position.x += p.dx * dt; p.s.scale.setScalar(1 + k * 4.5); p.s.material.opacity = Math.max(0, p.life) * .42; }
  spots.forEach(g => { if (g.userData.boat && !still) g.userData.boat.rotation.z = Math.sin(t * 1.3) * .05; });
  if (!still && juice) skiHill.userData.ski(skiT += dt * juice);
  runLoader(dt); camera(dt); cam.updateMatrixWorld(); if (running) talk(dt, t, [lionel.cars[0], flyer.cars[0]].filter((e, i) => Math.abs([lionel, flyer][i].v) > .5), cam, night, power && Math.max(lionel.set, flyer.set) > .94, view === 'watch', () => { cameo = 7; });
  renderer.render(scene, cam);
}
async function start() {
  try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch (e) { $('nogl').hidden = false; }
  if (!renderer) { $('run').hidden = $('drive').hidden = true; const s = $('intro-show'); s.onclick = () => openSlides(0, true); $('close').onclick = closeSlides; $('prev').onclick = () => show(si - 1); $('next').onclick = () => show(si + 1); $('play').onclick = () => { playing = !playing; arm(); }; return; }
  await loadTextures();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12; $('stage').append(renderer.domElement);
  scene = new THREE.Scene(); scene.background = new THREE.Color('#2a2320'); { const p = new THREE.PMREMGenerator(renderer); scene.environment = p.fromScene(new RoomEnvironment(), .04).texture; p.dispose(); } root = new THREE.Group(); root.position.set(-57, 0, -49.5); scene.add(root); cam = new THREE.PerspectiveCamera(42, 1, .4, 700);
  orbit = new OrbitControls(cam, renderer.domElement); Object.assign(orbit, { enableDamping: true, minDistance: 14, maxDistance: 230, maxPolarAngle: 1.5, zoomSpeed: .7 });
  puffTex = canvasTex(64, 64, c => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  room(); lights(); layTrack(shared, .875); layTrack(outer, .875); layTrack(inner, .875); layTrack(ring, 1.25, true); layTrack(spur, .875);
  for (const z of [38, 61]) { box(root, 5, .28, 9, M('#1b1a1a', { roughness: .4 }), 12, .14, z); box(root, 2, 1.4, 2.6, M('#1b1a1a', { roughness: .3 }), 15.4, .7, z); const m = glowMat('#2fae60', 1.6, .8).clone(); m.emissive.set('#111'); lantern.push(m); ball(root, .5, m, 15.4, 1.7, z); }
  buildTown(root); root.updateMatrixWorld(true); setupTalk(spots); skiHill = spots.find(g => g.userData.ski);
  lionel = new Train(ring, [T.lionel1689(), T.lionelTender(), T.lionelCoach(), T.lionelCoach(), T.lionelCoach(true)], 10);
  diesel = [T.flyer372()]; steam = [T.silverSteam(), T.silverTender()]; freight = [T.searchlight934(), T.gondola(), T.boxcar(), T.gulf925(), T.reel936(), T.work945(), T.caboose()];
  flyer = new Train(outer, [...diesel, ...freight], 150); chooseEngine(false);
  // trains are clickable too
  const tag = (c, photo, name) => { c.userData.spot = { photo, name }; }; tag(lionel.cars[0], 'IMG_3062', 'Lionel 1689E'); tag(lionel.cars[1], 'IMG_3061', 'Lionel tender'); [2, 3].forEach(i => tag(lionel.cars[i], 'IMG_3064', 'Lionel Lines coach')); tag(lionel.cars[4], 'IMG_3063', 'Lionel Lines 1693 observation car'); tag(diesel[0], 'IMG_3065', 'Union Pacific 372'); steam.forEach(c => tag(c, 'IMG_3096', 'The silver steam engine'));
  [['IMG_3067', 'Searchlight car 934'], ['IMG_3074', 'Chesapeake & Ohio gondola'], ['IMG_3075', 'Boxcar'], ['IMG_3066', 'Gulf tank car 925'], ['IMG_3069', 'Cable car 936'], ['IMG_3068', 'Work caboose 945'], ['IMG_3073', 'Red caboose']].forEach((a, i) => tag(freight[i], ...a));
  const size = () => { renderer.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }; addEventListener('resize', size); size();
  ui(); applyNight(); setView('watch'); document.body.classList.add('ready');
  window.__art = { root, THREE, toggle: () => $('switch').click(), setView, cam, orbit, V, lionel, flyer, renderer, shot: i => { shot = i; shotT = 2; lastCut = ''; } };
  frame();
}
start();
