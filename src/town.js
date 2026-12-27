// The town around the tracks. Positions come from flattening the overview photo into a top-down map.
import { THREE, shapes, M, TEX, mesh, box, cyl, ball, cone, bar, decal, text, photoMat, photoSolid, glowMat, canvasTex, nightMats } from './kit.js';
export const spots = [];      // clickable things: { group, photo, name }
export const houseLights = [];
export function buildTown(root) {
  const at = (x, z, ry, photo, name) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; root.add(g); if (photo) { g.userData.spot = { photo, name }; spots.push(g); } return g; };
  const warm = (g, y, z, p = 26, reach = 16) => { const l = new THREE.PointLight('#ffb765', 0, reach, 1.2); l.position.set(0, y, z); l.userData.power = p; g.add(l); houseLights.push(l); };

  // A wooden house whose front is the real one, straightened out of the photo
  function house(g, tex, W, D, side, roof, rects, over = .8) {
    const s = shapes[tex], wall = s.wall * W, H = wall + s.gable * W, ax = s.apex * W;
    photoSolid(g, [[0, 0], [W, 0], [W, wall], [ax, H], [0, wall]], W, H, D, photoMat(tex, rects), side);
    for (const [ex, dir] of [[0, -1], [W, 1]]) {
      const dx = ex - ax, dy = wall - H, len = Math.hypot(dx, dy) + over, o = box(g, len, .3, D + 1.1, roof, 0, 0, 0);
      const a = Math.atan2(dy, Math.abs(dx)); o.rotation.z = dir > 0 ? a : -a;
      o.position.set(ax - W / 2 + dir * Math.cos(a) * len / 2, H + Math.sin(a) * len / 2 + .16, 0);
    } return { wall, H, ax: ax - W / 2 };
  }
  const slate = M('#3f4245', { roughness: .95 });
  house(at(-3, 88, .35, 'IMG_3052', 'The Toy Store'), 'toystore', 9, 7, '#d9d2c0', M('#25272a', { roughness: 1 }), [[.12, .64, .1, .12], [.76, .63, .1, .13]]);
  { const g = at(118, 17, -.5, 'IMG_3079', 'St. Mary’s'), h = house(g, 'stmarys', 8, 6.5, '#e6e4e4', slate, [[.05, .51, .21, .47], [.75, .5, .18, .47]]); box(g, .75, 6.6, .5, '#eceaf0', h.ax, h.H + 2.9, 1.5); box(g, 4.4, .85, .5, '#eceaf0', h.ax, h.H + 4, 1.55); warm(g, 2, 6); }
  house(at(97, 17, -.15, 'IMG_3077', 'The white house'), 'white', 8.5, 7, '#ded9bd', slate, [[.06, .62, .18, .2], [.73, .62, .18, .2], [.22, .28, .5, .14]], 1.6);
  house(at(98, 33, -.1, 'IMG_3081', 'The blue house, wreaths in every window'), 'blue', 9.5, 5.5, '#0f4a86', slate, [[.06, .57, .14, .15], [.28, .57, .14, .16], [.59, .57, .15, .16], [.8, .57, .14, .16], [.055, .84, .1, .13], [.21, .84, .11, .13], [.59, .84, .11, .13], [.79, .84, .11, .13]]);
  house(at(95, 45, .25, 'IMG_3083', 'The birdhouse with its flag'), 'birdhouse', 4.6, 4.6, '#7f8ea3', M('#7a4a30', { roughness: 1 }), [[.5, .63, .44, .25]]);
  { const g = at(100, 58, -.2, 'IMG_3084', 'The other toy shop'); house(g, 'toys', 8.6, 6, '#2d5a3c', slate, [[.03, .54, .3, .42], [.66, .61, .13, .2]]); warm(g, 2.5, 5); }

  // Lionel whistle station
  { const g = at(114, 90, -.35, 'IMG_3091', 'Lionel station: press the button to blow the whistle'); g.userData.whistle = true;
    const s = shapes.lionel, W = 5.6, w = s.wall * W, H = w + s.gable * W, ax = s.apex * W, D = 8;
    box(g, 7, .5, 10, '#8f1524', 0, .25, 0); const b = new THREE.Group(); b.position.y = .5; g.add(b);
    photoSolid(b, [[0, 0], [W, 0], [W, w], [ax, H], [0, w]], W, H, D, photoMat('lionel', [[.34, .48, .3, .34]]), '#c79a3c');
    const t = TEX.lionelroof.clone(); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.repeat.set(1, 2); const rm = new THREE.MeshStandardMaterial({ map: t, color: '#f3bcae', roughness: .45 });
    for (const d of [-1, 1]) { const run = (d < 0 ? ax : W - ax) + .8, len = Math.hypot(run, H - w), o = box(b, len, .16, D + 1.2, rm, 0, 0, 0), a = Math.atan2(H - w, run); o.rotation.z = -d * a; o.position.set(ax - W / 2 + d * run / 2, (H + w) / 2 + .15, 0); }
    warm(g, 3, 6.5); }
  // Cobblestone Toy Emporium
  { const g = at(103, 95, -.15, 'IMG_3090', 'Cobblestone Toy Emporium'), W = 5.4, H = W * shapes.cobble.wall; box(g, 6.4, .5, 5.4, '#e8dcd6', 0, .25, 0);
    const o = '#b0531c'; box(g, W, H, 4, [M(o), M(o), M(o), M(o), photoMat('cobble', [[.25, .03, .16, .2], [.58, .03, .17, .2], [.42, .77, .4, .06]]), M(o)], 0, .5 + H / 2, 0);
    const f = new THREE.CylinderGeometry(W * .52, W * .74, 2.6, 4, 1); f.rotateY(Math.PI / 4); const r = mesh(f, M('#1b36ad', { roughness: .35 }), 0, H + 1.8, 0, g); r.scale.z = .8;
    const p = mesh(new THREE.PlaneGeometry(5, 2.7), new THREE.MeshStandardMaterial({ map: TEX.cobbleroof, roughness: .35 }), 0, H + 1.82, 2.55, g); p.rotation.x = -.38; p.scale.x = .97; p.castShadow = false; }
  // Victorian
  { const g = at(18, 97, .1, 'IMG_3051', 'The Victorian'), W = 5, H = W * shapes.victorian.wall, w = M('#e4dcc4');
    box(g, W, H, 4.6, [w, w, w, w, photoMat('victorian', [[.27, .15, .15, .22], [.62, .13, .14, .2], [.25, .73, .2, .2]]), w], 0, H / 2, 0); box(g, 5.6, .3, 5.4, '#202224', 0, H, 0);
    const s = new THREE.Shape(); s.moveTo(-2.7, 0); s.lineTo(2.7, 0); s.lineTo(0, 2.6); const e = mesh(new THREE.ExtrudeGeometry(s, { depth: 4.6, bevelEnabled: false }), '#2b2e31', 0, H + .1, -2.3, g);
    const e2 = mesh(new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: false }), '#e4dcc4', 0, H + .25, 2.28, g); e2.scale.set(.78, .78, 1); box(g, .7, .9, .1, '#b9a98a', 0, H + 1, 2.42);
    box(g, 2, 2.4, 1.6, '#5f1f1b', 0, H + 2.4, -.6); box(g, 2.4, .45, 2, '#c96a26', 0, H + 3.7, -.6); }
  // Silhouettes cut from the photos: The Wool Shop and the carolers
  { const g = at(79, 57, .5, 'IMG_3086', 'The Wool Shop'), k = 9.6 / 740, W = 530 * k, H = 9.6, f = a => a.map(([x, y]) => [(x - 80) * k, (820 - y) * k]);
    photoSolid(g, f([[150, 806], [140, 772], [165, 720], [165, 650], [142, 580], [128, 488], [92, 474], [143, 316], [170, 350], [165, 235], [150, 135], [140, 98], [218, 86], [222, 172], [545, 172], [542, 95], [612, 88], [606, 238], [604, 438], [558, 446], [552, 570], [536, 692], [530, 790], [290, 795], [240, 818]]), W, H, 4.4, photoMat('wool', [[.17, .56, .11, .1], [.32, .62, .2, .08], [.73, .5, .1, .1], [.68, .84, .14, .08]]), M('#9a968c')); }
  { const g = at(73, 47, .25, 'IMG_3085', 'The carolers'), k = 7.6 / 530, W = 670 * k, H = 7.6, f = a => a.map(([x, y]) => [(x - 30) * k, (710 - y) * k]);
    photoSolid(g, f([[52, 694], [44, 560], [46, 440], [38, 398], [60, 376], [82, 388], [96, 335], [150, 268], [230, 216], [320, 187], [390, 183], [470, 188], [560, 226], [622, 290], [652, 345], [664, 368], [690, 410], [684, 520], [652, 540], [622, 640], [638, 678], [630, 693], [520, 696], [100, 696]]), W, H, 1.6, photoMat('carol', [[.87, .42, .06, .1]]), M('#ece8e2')); warm(g, 5, 4, 18); }

  // The octagonal brick church inside the Lionel loop
  { const g = at(36, 49.5, .3, 'IMG_3060', 'The brick church with the bell tower'), brick = photoMat('church', [[.25, .55, .5, .28]], .9); box(g, 14, .3, 12, '#9aa3b0', 0, .15, 0).rotation.y = .2;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, w = 4.05, p = mesh(new THREE.BoxGeometry(w, 4.4, .3), brick, Math.sin(a) * 4.7, 2.5, Math.cos(a) * 4.7, g); p.rotation.y = a; const y = box(g, 4.75, 1.2, .35, '#c9a83c', Math.sin(a) * 5.45, 4.9, Math.cos(a) * 5.45); y.rotation.y = a; }
    const slats = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#74808f'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 9) { c.fillStyle = '#525c69'; c.fillRect(0, y, w, 2); for (let x = (y % 2) * 8; x < w; x += 16) c.fillRect(x, y, 2, 9); } });
    const r = mesh(new THREE.CylinderGeometry(.5, 6.35, 2.5, 8, 1), new THREE.MeshStandardMaterial({ map: slats, roughness: .8, flatShading: true }), 0, 6.7, 0, g); r.rotation.y = Math.PI / 8;
    cyl(g, .5, .5, .9, '#a8743c', 0, 8.2, 0, 8); box(g, .28, 4.6, .28, '#c3c7cc', 0, 10.8, 0); box(g, 2.2, .28, .28, '#c3c7cc', 0, 11.7, 0);
    box(g, 4.6, 3.4, 4, '#a8743c', 6, 1.9, 1.2); box(g, 5, .3, 4.4, '#8b95a3', 6, 3.7, 1.2); box(g, .7, 1.4, .7, '#b0682f', 7, 4.4, 1.6);
    const t = new THREE.Group(); t.position.set(4.6, 0, -4.8); g.add(t); for (const x of [-.8, .8]) box(t, .5, 9.6, .9, '#a8743c', x, 4.8, 0); for (const y of [4.6, 6.3, 8, 9.5]) box(t, 2.1, .35, .9, '#a8743c', 0, y, 0);
    for (const y of [5.2, 6.9, 8.5]) cone(t, .42, .7, M('#b98a3a', { metalness: .6, roughness: .4 }), 0, y + .1, 0, 14);
    for (let i = 0; i < 16; i++) ball(g, .6 + (i % 3) * .2, i % 2 ? '#3d5a2a' : '#4c6b30', 3 + (i % 5) * 1.1, .4, 4.2 + (i % 4) * .5, .7); }

  // White ceramic church
  { const g = at(77, 34, -.3, 'IMG_3077', 'The white ceramic church'), c = M('#efe9da', { roughness: .22 }); box(g, 5, 3.4, 7, c, 0, 1.7, -1);
    const s = new THREE.Shape(); s.moveTo(-3, 0); s.lineTo(3, 0); s.lineTo(0, 2.8); mesh(new THREE.ExtrudeGeometry(s, { depth: 7.4, bevelEnabled: false }), c, 0, 3.3, -4.7, g);
    box(g, 2.2, 5, 2.2, c, 0, 5.4, 1.4); box(g, 1.8, 1.7, 1.8, c, 0, 8.7, 1.4); box(g, 2.5, .3, 2.5, c, 0, 7.9, 1.4); box(g, 1.4, 1.2, 1.4, c, 0, 10, 1.4); cone(g, 1.2, 3.4, c, 0, 12.2, 1.4, 4).rotation.y = Math.PI / 4;
    const w = glowMat('#ffcf80', 1.6); for (const x of [-1.6, 1.6]) box(g, .7, 1.5, .1, w, x, 1.7, 2.52); for (const x of [-1, 1]) for (const z of [-3.4, -1.6, .2]) box(g, .1, 1.8, .7, w, x * 2.52, 1.8, z); box(g, .7, .9, .1, w, 0, 8.7, 2.33); warm(g, 3, 4.5); }

  // Ski hill made of cotton, with skiers, and the Eiffel Tower
  { const g = at(64, 41, 0, 'IMG_3049', 'The cotton ski hill'), w = M('#f4f6f8', { roughness: 1 });
    const drifts = [[0, 0, 6, .28], [-4, 2, 4, .22], [4, -2, 4.6, .36], [2, 4, 4.4, .2], [-2, -4, 4, .2], [6, 3, 3, .2]]; drifts.forEach(([x, z, r, s]) => ball(g, r, w, x, 0, z, s));
    const snow = (x, z) => Math.max(0, ...drifts.map(([a, b, r, s]) => s * Math.sqrt(Math.max(0, r * r - (x - a) ** 2 - (z - b) ** 2))));   // how deep the cotton is here
    const skiers = ['#c3141c', '#5a5a32'].map(c => { const k = new THREE.Group(); k.rotation.order = 'YZX'; g.add(k); cyl(k, .28, .36, .9, c, 0, .75, 0, 10); ball(k, .27, '#e9c3a0', 0, 1.4, 0); cone(k, .26, .5, c, 0, 1.75, 0, 10);
      k.userData.poles = [-.2, .2].map(s => { box(k, 2, .06, .16, '#b3202a', .2, .1, s); const p = new THREE.Group(); p.position.set(.2, .9, s * 2); k.add(p); bar(p, [0, 0, 0], [.5, -.8, s * .6], .03, '#333'); return p; }); return k; });
    // They weave round the hill on opposite sides. Once a lap Santa falls over, the way he is lying in the real photo, then gets up and goes on.
    const LAP = 15, DOWN = 2.6, ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
    const trail = a => { const k = 1 + .13 * Math.sin(a * 6); return [.3 + Math.cos(a) * 3.9 * k, .5 + Math.sin(a) * 2.7 * k]; };
    g.userData.ski = t => skiers.forEach((k, i) => {
      const p = t % LAP, go = LAP - DOWN, slip = i ? 0 : ease((p - go) / .35) * (1 - ease((p - LAP + .7) / .7));                       // slip: 0 upright, 1 flat on his side
      const a = 2.2 + (i ? t / LAP + .5 : Math.floor(t / LAP) + Math.min(p, go) / go) * Math.PI * 2;
      const [x, z] = trail(a), [x2, z2] = trail(a + .02), h = Math.atan2(z2 - z, x2 - x), c = Math.cos(h) * .9, s = Math.sin(h) * .9, front = snow(x + c, z + s), back = snow(x - c, z - s);
      k.position.set(x, Math.max(snow(x, z), (front + back) / 2) + slip * .3, z); k.rotation.set(-Math.cos(a * 6) * .16 * (1 - slip) + slip * 1.45, -h, Math.atan2(front - back, 1.8));
      k.userData.poles.forEach((q, j) => q.rotation.z = Math.sin(t * 5 + j * Math.PI) * .45 * (1 - slip)); });
    g.userData.ski(3); }
  { const g = at(56, 32, 0, 'IMG_3063', 'The Eiffel Tower'), m = M('#7c7f80', { metalness: .3 }); for (const x of [-1, 1]) for (const z of [-1, 1]) { bar(g, [x * 1.1, 0, z * 1.1], [x * .5, 2.4, z * .5], .16, m); bar(g, [x * .5, 2.4, z * .5], [x * .1, 6.6, z * .1], .09, m); } box(g, 1.9, .2, 1.9, m, 0, 1.5, 0); box(g, 1.2, .2, 1.2, m, 0, 2.6, 0); box(g, .5, .16, .5, m, 0, 5, 0); for (let i = 0; i < 8; i++) box(g, 1.1 - i * .1, .06, 1.1 - i * .1, m, 0, 2.9 + i * .42, 0); bar(g, [0, 6.5, 0], [0, 7.6, 0], .05, m); }

  // Farm yard, red shed, tractor
  { const g = at(66, 63, .25, 'IMG_3049', 'The farm yard'), wd = '#ddd6c2'; box(g, 11, .25, 9, '#4e2f20', 0, .12, 0);
    for (const s of [-1, 1]) { for (const y of [.7, 1.4]) { box(g, 11.4, .28, .12, wd, 0, y, s * 4.6); box(g, .12, .28, 9.3, wd, s * 5.6, y, 0); } for (let i = 0; i < 7; i++) box(g, .3, 1.9, .14, wd, -5.5 + i * 1.83, .95, s * 4.65); for (let i = 1; i < 5; i++) box(g, .14, 1.9, .3, wd, s * 5.65, .95, -4.6 + i * 1.84); }
    for (const [x, y, z] of [[-4, .8, -3.2], [-2, .8, -3.4], [-3, 1.9, -3.3], [-4.2, .8, -1.8]]) box(g, 1.8, 1, 1.2, M('#c39a45', { roughness: 1 }), x, y, z);
    const beast = (x, z, a, c, k = 1) => { const b = new THREE.Group(); b.position.set(x, .2, z); b.rotation.y = a; b.scale.setScalar(k); g.add(b); box(b, 1.7, .8, .65, c, 0, 1.25, 0); for (const p of [-.65, .65]) for (const q of [-.2, .2]) box(b, .17, .95, .17, c, p, .45, q); const n = box(b, .35, .9, .35, c, .95, 1.8, 0); n.rotation.z = -.5; box(b, .7, .35, .36, c, 1.35, 2.2, 0); bar(b, [-.85, 1.5, 0], [-1.1, .7, 0], .06, c); return b; };
    beast(1, -2, .3, '#17161a', 1.2); beast(3.6, 1, 2, '#222'); const cow = beast(3, 3, -.4, '#efece6'); box(cow, .6, .5, .68, '#1c1c1c', .1, 1.4, 0);
    for (let i = 0; i < 26; i++) { const x = -4.8 + (i % 9) * .8, z = .2 + Math.floor(i / 9) * 1.3; bar(g, [x, .2, z], [x, .8, z], .03, '#3f7a35'); ball(g, .15, ['#c92a3c', '#e9d9da', '#e5b532'][i % 3], x, .85, z); } }
  { const g = at(55, 61, .15, 'IMG_3053', 'The red and white shed'), r = M('#c51f26', { roughness: .35 }), w = '#eae4d6'; box(g, 4.6, 4.6, .3, w, 0, 2.3, -1.9); for (const x of [-1, 1]) { box(g, .3, 4.6, 4, w, x * 2.2, 2.3, 0); box(g, .5, 5, .3, w, x * 2.1, 2.4, 2); box(g, 1.7, 3, .15, r, x * .95, 1.6, 2); box(g, .34, 1.4, 2.4, r, x * 2.2, 2.4, 0); } box(g, 5, .4, 4.6, r, 0, 5, 0).rotation.x = .1; for (const x of [-1, 1]) box(g, 1.2, .5, 1.6, r, x, 5.4, 0); }
  { const g = at(80.5, 66.5, 2.4, 'IMG_3087', 'The farmer on his tractor'), r = M('#c8191d', { roughness: .3 }); const b = ball(g, .75, r, .6, 1.25, 0, .8); b.scale.x = 1.7; for (const z of [-1, 1]) { const w = cyl(g, .95, .95, .45, '#151515', -.9, .95, z * .85, 20); w.rotation.x = Math.PI / 2; const h = cyl(g, .5, .5, .5, '#c8191d', -.9, .95, z * .85, 16); h.rotation.x = Math.PI / 2; const f = cyl(g, .45, .45, .3, '#151515', 1.4, .45, z * .6, 16); f.rotation.x = Math.PI / 2; } bar(g, [.7, 1.6, 0], [.7, 2.4, 0], .09, '#999'); cyl(g, .5, .6, 1.2, '#1d7a55', -.8, 2, 0, 12); ball(g, .45, '#e9bf9c', -.7, 2.95, 0); ball(g, .4, '#f1efe9', -.45, 2.75, 0); cyl(g, .95, .95, .1, '#e2b32c', -.75, 3.25, 0, 20); cyl(g, .5, .55, .5, '#e2b32c', -.75, 3.5, 0, 16); }

  // Water tower and the Standard oil tanks
  { const g = at(55, 17.5, 0, 'IMG_3074', 'The water tower'); g.position.set(52, 0, 26.6); const r = '#b3161c'; for (const x of [-1, 1]) for (const z of [-1, 1]) { bar(g, [x * 2, 0, z * 2], [x * 1.5, 5, z * 1.5], .16, r); box(g, .8, .5, .8, '#1c1c1c', x * 2, .25, z * 2); }
    for (const s of [-1, 1]) for (const [a, b] of [[0, 2.5], [2.5, 5]]) { const k = y => 2 - y * .1; bar(g, [-k(a), a, s * k(a)], [k(b), b, s * k(b)], .08, r); bar(g, [k(a), a, s * k(a)], [-k(b), b, s * k(b)], .08, r); bar(g, [s * k(a), a, -k(a)], [s * k(b), b, k(b)], .08, r); bar(g, [s * k(a), a, k(a)], [s * k(b), b, -k(b)], .08, r); }
    const t = M('#8b8d82', { metalness: .35, roughness: .45 }); cyl(g, 2.5, 2.5, 3.4, t, 0, 6.7, 0, 32); for (let i = 0; i < 8; i++) { const q = mesh(new THREE.TorusGeometry(2.5, .07, 6, 36), t, 0, 5.2 + i * .42, 0, g); q.rotation.x = Math.PI / 2; } cone(g, 2.8, 1, t, 0, 8.9, 0, 32); cone(g, .2, .6, '#4a3a2c', 0, 9.5, 0, 6); bar(g, [0, 5.3, -2.3], [0, 3.4, -3.3], .28, '#b9bcbd'); }
  { const g = at(40, 28, 0, 'IMG_3073', 'The Standard oil tanks'); g.position.set(38, 0, 27.8); box(g, 12, .7, 6, '#a98356', 0, .35, 0);
    const lab = (c, w, h) => { c.fillStyle = '#5e6468'; c.fillRect(0, 0, w, h); for (const o of [.25, .75]) { const x = w * o, y = h * .52, r = h * .27; c.save(); c.beginPath(); c.ellipse(x, y, r * 1.15, r, 0, 0, 7); c.clip(); c.fillStyle = '#b3221f'; c.fillRect(x - r * 2, y - r, r * 4, r); c.fillStyle = '#203a78'; c.fillRect(x - r * 2, y, r * 4, r); c.restore(); c.fillStyle = '#efe7d3'; c.fillRect(x - r * 1.2, y - r * .3, r * 2.4, r * .6); c.fillStyle = '#1d2c55'; c.font = `800 ${r * .46}px Arial`; c.textAlign = 'center'; c.fillText('STANDARD', x, y + r * .17, r * 2.2); c.fillStyle = '#d9641f'; c.beginPath(); c.ellipse(x, y - r * 1.15, r * .13, r * .3, 0, 0, 7); c.fill(); } };
    const tm = new THREE.MeshStandardMaterial({ map: canvasTex(1024, 330, lab), metalness: .3, roughness: .45 }); for (const x of [-3, 2.6]) { cyl(g, 2.4, 2.4, 6, [tm, M('#777d80'), M('#777d80')], x, 3.7, 0, 36).rotation.y = Math.PI / 2; }
    const w = '#c8a673'; box(g, 9, .25, 2, w, 1, 7.1, 0); for (const z of [-.95, .95]) { bar(g, [-3.4, 8.4, z], [5.4, 8.4, z], .08, w); for (let i = 0; i < 9; i++) bar(g, [-3.4 + i * 1.1, 7.1, z], [-3.4 + i * 1.1, 8.4, z], .07, w); bar(g, [5.5, .7, z * .7], [5.5, 8.4, z * .7], .13, w); } for (let i = 0; i < 9; i++) bar(g, [5.5, 1.3 + i * .7, -.65], [5.5, 1.3 + i * .7, .65], .06, w); box(g, 1.6, .9, 1.2, '#6b2a20', -5, 1.1, 2); }

  // Cabin and evergreens; the row between the two loops
  { const g = at(64, 27.2, .2, 'IMG_3081', 'The cabin in the evergreens'); g.scale.setScalar(.8); const d = '#173b34'; box(g, 5, 2.6, 3.4, '#2a2522', 0, 1.3, 0); for (const s of [-1, 1]) { const r = box(g, 5.6, .3, 3, '#33475a', 0, 3.2, s * 1.1); r.rotation.x = s * .7; } box(g, 1, 1, .1, glowMat('#ffc566', 1.6, .15), 1, 1.4, 1.75); box(g, 1, 1, .1, glowMat('#ffc566', 1.6, .15), -1, 1.4, 1.75);
    for (const [x, z, h] of [[-4, 0, 9], [-3, -2, 11], [4, -1, 8], [3, -2.6, 10]]) for (let i = 0; i < 4; i++) cone(g, 1.7 - i * .35, h * .36, d, x, h * (.18 + i * .2), z, 9); }
  const snowy = (x, z, ry, photo, name, wall, lit) => { const g = at(x, z, ry, photo, name), s = M('#eff1f2', { roughness: .95 }); ball(g, 3.6, s, 0, 0, 0, .3); box(g, 4.4, 2.6, 3, wall, 0, 1.9, 0); for (const k of [-1, 1]) { const r = box(g, 5, .6, 2.5, s, 0, 3.9, k * .9); r.rotation.x = k * .75; } box(g, .8, 1.4, .8, s, 0, 5, 0); for (const k of [-1.3, 1.3]) box(g, .8, .9, .1, glowMat('#ffc566', 1.8, .2), k, 2, 1.55); box(g, .8, 1.5, .1, lit, 0, 1.5, 1.55); return g; };
  snowy(44, 14.2, .1, 'IMG_3070', 'The little snow-covered station', '#8a4a38', '#3a2418'); snowy(54, 14.2, -.15, 'IMG_3068', 'The gingerbread cottage', '#b51d22', '#2f6b3a');
  { const g = at(33, 13.8, 0, 'IMG_3072', 'The red mushroom'), r = M('#8f1420', { roughness: .18 }); cyl(g, 1, 1, 1.8, M('#f0ebe6', { roughness: .3 }), 0, .9, 0, 24); const p = [[0, 6.6], [.35, 6.5], [.7, 6], [1.3, 4.3], [1.9, 2.6], [1.8, 1.9], [1.2, 1.7], [0, 1.7]].reverse().map(a => new THREE.Vector2(...a)); mesh(new THREE.LatheGeometry(p, 32), r, 0, 0, 0, g).material.side = THREE.DoubleSide;
    const s = new THREE.Shape(); s.moveTo(0, -.45); s.bezierCurveTo(-.75, .1, -.45, .6, 0, .25); s.bezierCurveTo(.45, .6, .75, .1, 0, -.45); for (const [a, y, rr] of [[.2, 2.7, 1.92], [1.6, 3.7, 1.6], [-1.1, 4, 1.5], [3, 3, 1.8], [.6, 5.1, 1.12]]) { const h = mesh(new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: false }), '#e0476b', Math.sin(a) * rr, y, Math.cos(a) * rr, g); h.rotation.order = 'YXZ'; h.rotation.set(-.35, a, 0); } }
  { const g = at(68, 14, -.2, 'IMG_3075', 'The dog and his doghouse'), r = '#a8141b'; box(g, 4, 2.8, 4, r, 0, 1.4, 0); const s = new THREE.Shape(); s.moveTo(-2.4, 0); s.lineTo(2.4, 0); s.lineTo(0, 2.4); mesh(new THREE.ExtrudeGeometry(s, { depth: 5, bevelEnabled: false }), '#eceae6', 0, 2.8, -2.5, g); cyl(g, .8, .8, .1, '#111', 0, 1.3, 2.02, 20).rotation.x = Math.PI / 2; box(g, 1.6, 1.3, .1, '#111', 0, .65, 2.02);
    const d = new THREE.Group(); d.position.set(4.6, 0, 1); d.rotation.y = -.6; g.add(d); dog(d); for (let i = 0; i < 9; i++) mesh(new THREE.TorusGeometry(.13, .04, 5, 8), M('#c9a13a', { metalness: .7, roughness: .3 }), .6 + i * .42, .35 - Math.sin(i / 8 * 3.14) * .2, 2.1 - i * .1, g).rotation.x = i % 2 ? 1.5 : 0; }
  function dog(p, c = '#efe9dd') { const m = M(c, { roughness: .3 }); ball(p, .75, m, 0, .75, 0, 1.15); ball(p, .55, m, 0, 1.95, .15); ball(p, .26, m, 0, 1.85, .62); ball(p, .1, '#111', 0, 1.95, .85); for (const x of [-1, 1]) { ball(p, .06, '#111', x * .2, 2.12, .62); ball(p, .2, m, x * .5, 1.95, 0, 1.6); ball(p, .25, m, x * .35, .2, .7); } const t = mesh(new THREE.TorusGeometry(.45, .08, 8, 20), '#c01a1a', 0, 1.5, .08, p); t.rotation.x = Math.PI / 2; }

  // Trees
  const tree = (x, z, h, trunk, leaf, photo, name, n = 90) => { const g = at(x, z, 0, photo, name); let q = 7; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647; bar(g, [0, 0, 0], [.2, h * .55, 0], .22, trunk); const L = new THREE.InstancedMesh(new THREE.CircleGeometry(.34, 5), new THREE.MeshStandardMaterial({ color: leaf, side: THREE.DoubleSide, roughness: .6 }), n), o = new THREE.Object3D(); L.castShadow = true;
    const tips = []; for (let i = 0; i < 12; i++) { const a = i * 2.4, r = h * (.2 + rnd() * .16), y = h * (.62 + rnd() * .4), s = h * (.3 + rnd() * .22); bar(g, [.1, s, 0], [Math.cos(a) * r, y, Math.sin(a) * r], .07, trunk); tips.push([Math.cos(a) * r, y, Math.sin(a) * r, s]); }
    for (let i = 0; i < n; i++) { const t = tips[i % 12], k = .55 + rnd() * .5; o.position.set(t[0] * k + (rnd() - .5) * 1.5, t[3] + (t[1] - t[3]) * k + (rnd() - .5) * 1.2, t[2] * k + (rnd() - .5) * 1.5); o.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6); o.updateMatrix(); L.setMatrixAt(i, o.matrix); } g.add(L); return g; };
  tree(83, 14, 11, '#d9d6cf', '#df8a26', 'IMG_3077', 'The golden tree'); tree(83.5, 82.4, 9, '#5a4032', '#e2431c', 'IMG_3088', 'The red maple');
  const pine = (x, z, h = 2.6) => { const g = at(x, z, 0); cyl(g, .5, .55, .3, '#eef0f0', 0, .15, 0, 12); for (let i = 0; i < 3; i++) { cone(g, .85 - i * .2, h * .5, '#2b6f63', 0, .3 + h * (.25 + i * .22), 0, 9); cone(g, .6 - i * .16, h * .2, '#dfe9e6', 0, .3 + h * (.42 + i * .22), 0, 9); } };
  [[105, 22], [104, 27], [91.5, 21], [106, 35], [94.5, 52.5], [106, 64], [122, 27], [112, 27]].forEach(p => pine(...p));

  // Fairy garden on its slice of wood
  { const g = at(117, 5.5, -.5, 'IMG_3078', 'The fairy garden'); cyl(g, 5.2, 5, 1.1, [M('#4c3526', { roughness: 1 }), M('#b97f45'), M('#b97f45')], 0, .55, 0, 36); const pond = cyl(g, 1.9, 1.9, .1, M('#1c5fb4', { roughness: .1 }), .3, 1.15, 2.2, 28); pond.scale.x = 1.35; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; ball(g, .32, i % 2 ? '#d9c6b4' : '#efe6dc', .3 + Math.cos(a) * 2.8, 1.25, 2.2 + Math.sin(a) * 2.05, .7); }
    box(g, 2, 2.2, 1.6, '#c5bb74', .6, 2.2, -2.2); for (const s of [-1, 1]) box(g, 2.6, .25, 1.4, '#6a4a3a', .6, 3.7, -2.2 + s * .5).rotation.x = s * .7;
    for (const [x, z, c] of [[-2, -1.6, '#2a7fc0'], [-3, .8, '#7fa4d8'], [3.4, -.4, '#d8b532']]) { const f = new THREE.Group(); f.position.set(x, 1.1, z); g.add(f); cone(f, .55, 1.6, c, 0, .8, 0, 12); ball(f, .32, '#eac3a2', 0, 1.8, 0); ball(f, .34, '#8a4a22', 0, 1.9, -.08); for (const s of [-1, 1]) { const w = ball(f, .7, M('#dfe6a0', { transparent: true, opacity: .75 }), s * .55, 1.5, -.3); w.scale.set(.75, 1, .06); w.rotation.z = -s * .5; } }
    [['#5cc48a', 0], ['#e88a9c', .45], ['#eec04a', -.4]].forEach(([c, d], i) => { ball(g, .42, c, -2 + d, 6.4 - i * .3, -1.6, 1.2); bar(g, [-2 + d, 6 - i * .3, -1.6], [-1.8, 3, -1.5], .02, '#eee'); }); }
  { const g = at(118, 29, .6, 'IMG_3080', 'The rocking rooster'), s = new THREE.Shape(); s.moveTo(-1.6, 1.2); s.quadraticCurveTo(-1.9, 3.2, -1.3, 3.6); s.quadraticCurveTo(-.7, 3.5, -.6, 2.4); s.quadraticCurveTo(.6, 2, 1.8, 2.6); s.quadraticCurveTo(2, 1.4, 1.2, 1); s.closePath(); mesh(new THREE.ExtrudeGeometry(s, { depth: .3, bevelEnabled: false }), '#f1ece0', 0, 0, 0, g); ball(g, .4, '#c8202a', -1.2, 3.75, .15, .8); cone(g, .15, .4, '#e0a030', -1.95, 3.1, .15).rotation.z = 1.5; box(g, 3.4, .4, .5, '#6ea63c', 0, 1, .15); const k = mesh(new THREE.TorusGeometry(2.4, .12, 6, 20, 1.6), '#e6d3a8', 0, 2.6, .15, g); k.rotation.z = -Math.PI / 2 - .8; }
  { const g = at(91, 27.5, 0, 'IMG_3082', 'The little red and white tower'), gr = '#1f5b3c'; for (const x of [-1, 1]) for (const z of [-1, 1]) bar(g, [x * .9, 0, z * .9], [x * .5, 4, z * .5], .1, gr); for (const y of [1, 2, 3]) box(g, 1.8 - y * .22, .1, 1.8 - y * .22, gr, 0, y, 0); cyl(g, .9, .9, 1.5, '#ece9e4', 0, 4.9, 0, 20); cyl(g, .93, .93, .3, '#c21d22', 0, 4.4, 0, 20); cone(g, 1.1, .8, '#c21d22', 0, 6, 0, 20); }
  logLoader(at(103.2, 45.5, Math.PI / 2, 'IMG_3082', 'Art’s log loader'));

  // Playground between the loops
  { const g = at(94, 62.5, .5, 'IMG_3047', 'The monkey bars'), k = ['#2f6fb5', '#e2c52d', '#3f9a4f', '#c9303a', '#7cc0dc']; for (const x of [-2, 2]) for (const z of [-.9, .9]) box(g, .3, 3.6, .3, '#1e2024', x, 1.8, z); k.forEach((c, i) => box(g, .5, .14, 2.4, c, -1.8 + i * .9, 3.65, 0)); for (let i = 0; i < 4; i++) box(g, .16, .3, 2.1, k[i], -2, .6 + i * .75, 0); }
  { const g = at(96, 71.5, .1, 'IMG_3047', 'The sandbox'); box(g, 5, .3, 5, '#c5ad86', 0, .15, 0); for (const s of [-1, 1]) { box(g, 5.6, .8, .35, '#6c9a3c', 0, .4, s * 2.6); box(g, .35, .8, 5.6, '#6c9a3c', s * 2.6, .4, 0); } }
  { const g = at(101.6, 72, -.3, 'IMG_3095', 'The tinfoil slide'), f = M('#d5d9dc', { metalness: .9, roughness: .28 }); const s = box(g, 1.8, .14, 6.4, f, 0, 2.1, .8); s.rotation.x = .62; for (const x of [-.9, .9]) { const e = box(g, .12, .5, 6.4, f, x, 2.3, .8); e.rotation.x = .62; bar(g, [x, 0, -2.8], [x, 4.1, -1.8], .1, '#ddd6c2'); } for (let i = 1; i < 6; i++) bar(g, [-.9, i * .68, -2.8 + i * .16], [.9, i * .68, -2.8 + i * .16], .08, '#ddd6c2'); box(g, 1.8, .12, 1.6, f, 0, .22, 3.9); }
  { const g = at(96.8, 80, .3, 'IMG_3088', 'The teeter-totters'), o = cyl(g, 3.3, 3.3, .12, M('#6b6559', { roughness: 1 }), 0, .06, 0, 32); o.scale.x = 1.2; for (const x of [-1.2, 1.4]) { cyl(g, .3, .4, .7, '#777', x, .4, 0, 10); const t = box(g, .7, .12, 5, '#e6c12e', x, .8, 0); t.rotation.x = x < 0 ? .22 : -.22; } }
  { const g = at(89.4, 80.8, .1, 'IMG_3088', 'The picnic, table set with watermelon'), t = canvasTex(256, 256, (c, w) => { c.fillStyle = '#7e1a2c'; c.fillRect(0, 0, w, w); for (let i = 0; i < 8; i++) { c.fillStyle = 'rgba(20,10,20,.45)'; c.fillRect(i * 32, 0, 8, w); c.fillRect(0, i * 32, w, 8); c.fillStyle = 'rgba(240,200,200,.3)'; c.fillRect(i * 32 + 18, 0, 2, w); c.fillRect(0, i * 32 + 18, w, 2); } });
    box(g, 5, 1.6, 4.2, new THREE.MeshStandardMaterial({ map: t, roughness: .9 }), 0, 1.5, 0); for (const [x, z] of [[-1.7, -1.3], [0, -1.4], [1.7, -1.3], [-1.7, 1.3], [1.7, 1.3]]) { cyl(g, .5, .45, .08, '#d8cf62', x, 2.36, z, 18); box(g, .45, .1, .45, '#f0e6d2', x, 2.44, z); } const m = ball(g, .5, '#2f6b2e', -.6, 2.6, 0, .75); m.scale.x = 1.5; const q = ball(g, .45, '#cf2a35', .8, 2.4, -.1, .5); q.scale.x = 1.6; cyl(g, .4, .35, .5, '#d6202b', .2, 2.6, 1, 14); cyl(g, .6, .6, .3, '#c8191d', -3.2, .9, .5, 16); }
  { const g = at(90, 74.2, -.2, 'IMG_3088', 'The swing'), v = '#a88bd0'; box(g, 4.6, .3, 4, '#6f957c', 0, .15, 0); for (const x of [-1.7, 1.7]) box(g, .3, 4, .4, '#584a80', x, 2.1, 0); box(g, 5, .15, .7, v, 0, 4.15, 0); for (const x of [-.4, .4]) bar(g, [x, 1.4, 0], [x, 4.1, 0], .03, '#ddd'); box(g, 1.1, .12, .6, '#222', 0, 1.4, 0); }
  { const g = at(104.3, 66.5, 0, 'IMG_3084', 'The pink fence'); for (let i = 0; i < 9; i++) { const a = -.6 + i * .26; const b = box(g, .62, 2.5, .14, i % 2 ? '#c06f9c' : '#cf86ae', Math.sin(a) * 2.4, 1.25, Math.cos(a) * 2.4); b.rotation.y = a; } }
  { const g = at(75, 82.6, 0, 'IMG_3089', 'The pond, with a dog in the rowboat'), s = new THREE.Shape([[-6, -1], [-4.4, -2.6], [-1, -2.2], [2, -2.8], [5.4, -1.6], [6, .8], [3.4, 2.4], [0, 1.9], [-3.4, 2.7], [-5.6, 1.4]].map(a => new THREE.Vector2(...a))); const w = mesh(new THREE.ShapeGeometry(s), M('#7fb9da', { roughness: .35 }), 0, .1, 0, g); w.rotation.x = -Math.PI / 2;
    const b = new THREE.Group(); b.position.set(-1.6, .1, -.2); b.rotation.y = .5; b.userData.bob = true; g.add(b); const c = '#4e6a72'; box(b, 3.4, .2, 1.4, c, 0, .2, 0); for (const z of [-1, 1]) box(b, 3.4, .8, .14, c, 0, .6, z * .75).rotation.x = z * .15; box(b, .14, .8, 1.5, c, -1.7, .6, 0); const n = cone(b, .75, 1, c, 2.1, .6, 0, 4); n.rotation.z = -Math.PI / 2; n.scale.z = .55; const d = new THREE.Group(); d.position.set(-.3, .3, 0); d.rotation.y = 1.57; d.scale.setScalar(.62); b.add(d); dog(d, '#e8d6bd'); g.userData.boat = b;
    const l = cyl(g, .28, .32, 4.4, '#8a5f3c', 2, .35, 1, 10); l.rotation.set(0, .3, Math.PI / 2); for (let i = 0; i < 8; i++) cyl(g, .3, .3, .04, '#3c7a3c', 3 + (i % 4) * .6, .14, -1.4 + Math.floor(i / 4) * .7, 10); }

  // Building-brick bridge over the outer track
  { const g = at(62, 88, 0, 'IMG_3089', 'The building-brick bridge'), K = ['#c81c2b', '#e6ab14', '#0d7a4a', '#1d4fa0', '#e6ab14', '#c81c2b']; const br = (w, d, c, x, y, z) => { const m = M(c, { roughness: .25 }); box(g, w, 1.16, d, m, x, y + .6, z); for (let i = 0; i < Math.round(w / 1.25); i++) for (let j = 0; j < Math.round(d / 1.25); j++) cyl(g, .34, .34, .3, m, x - w / 2 + .62 + i * 1.25, y + 1.3, z - d / 2 + .62 + j * 1.25, 12); };
    for (const x of [-3.2, 3.2]) for (const z of [-3, 3]) for (let i = 0; i < 5; i++) br(2.5, 1.25, z > 0 ? K[(i + (x > 0 ? 1 : 0)) % 6] : K[(i * 2 + 1) % 6], x, i * 1.18, z); br(2.5, 7.5, '#c81c2b', -3.2, 5.9, 0); br(2.5, 7.5, '#e6ab14', 3.2, 5.9, 0); br(8.75, 2.5, '#0d7a4a', 0, 7.1, -2.2); br(8.75, 2.5, '#c81c2b', 0, 7.1, 2.2); br(2.5, 2.5, '#e6ab14', -2, 8.3, 0); br(2.5, 2.5, '#1d4fa0', 1.2, 8.3, -1); br(2.5, 2.5, '#c81c2b', 1.2, 9.5, -1); }

  // American Flyer billboard, crossing shanty, logs, poles
  { const g = at(37, 71, .05, 'IMG_3053', 'The American Flyer billboard'), t = M('#5fae93', { roughness: .3 }); box(g, 10, 1.1, 3.4, t, 0, .55, 0); box(g, 8, .5, 2.2, t, 0, 1.3, 0); const c = M('#ddd2b4'), p = new THREE.MeshStandardMaterial({ map: TEX.billboard, roughness: .45, emissive: '#fff', emissiveMap: TEX.billboard, emissiveIntensity: 0 }); p.userData.glow = .45; nightMats.push(p); box(g, 8.6, 4.3, .4, [c, c, c, c, p, p], 0, 3.7, 0); }
  { const g = at(50, 82.6, 0, 'IMG_3096', 'The grade crossing and watchman’s shanty'); box(g, 8.5, .4, 4.6, '#235a37', 0, .2, 0); box(g, 3, .06, 4.6, '#33363a', -1.4, .43, 0); for (const z of [-1.5, 0, 1.5]) box(g, .16, .03, .9, '#eee', -1.4, .47, z); box(g, 2.2, 2.7, 2, '#ddd2b4', 2.6, 1.7, -.6); box(g, 2.8, .25, 2.6, '#a3262b', 2.6, 3.15, -.6); box(g, .8, 1.5, .1, '#3a2b22', 2.6, 1.2, .43); bar(g, [.7, .3, 1.4], [.7, 3.4, 1.4], .1, '#222'); }
  { const g = at(27, 83, .06, 'IMG_3096', 'The load of logs'), b = M('#6d4630', { roughness: 1 }); box(g, 8, .4, 2.4, '#6b6e70', 0, .4, 0); [[.95, -.75], [.95, 0], [.95, .75], [1.6, -.38], [1.6, .38], [2.25, 0]].forEach(([y, z]) => { cyl(g, .38, .38, 7.6, [b, M('#c79a66'), M('#c79a66')], 0, y, z, 12).rotation.z = Math.PI / 2; }); }
  for (const [x, z, a] of [[40, 82.5, .2], [83, 91.6, 0], [119, 86, .5]]) { const g = at(x, z, a, 'IMG_3089', 'A telegraph pole'); box(g, 2.2, .35, 1.8, '#a3161f', 0, .18, 0); box(g, .7, .5, .7, '#5b5f45', 0, .55, 0); bar(g, [0, .5, 0], [0, 8, 0], .17, '#4f4a30'); for (const y of [6.4, 7.4]) box(g, 3, .2, .2, '#a0301c', 0, y, 0); for (const x2 of [-1.2, 1.2]) bar(g, [0, 5.4, .05], [x2, 6.4, .05], .06, '#a0301c'); }
  { const g = at(118.5, 76, 1.5, 'IMG_3091', 'The wooden footbridge'), w = '#a99470'; box(g, 10, .6, 2, w, 0, 2.2, 0); for (let i = 0; i < 6; i++) box(g, .7, 2, 1.8, w, -4.4 + i * 1.76, 1, 0); bar(g, [-4.8, 3.6, .9], [4.8, 3.6, .9], .08, '#caa870'); for (let i = 0; i < 5; i++) bar(g, [-4.8 + i * 2.4, 2.4, .9], [-4.8 + i * 2.4, 3.6, .9], .08, '#caa870'); }
  { const g = at(86, 97, .1, 'IMG_3047', 'The brown cottage'); box(g, 6, 3.6, 4.6, '#a5815f', 0, 1.8, 0); const s = new THREE.Shape(); s.moveTo(-2.9, 0); s.lineTo(2.9, 0); s.lineTo(0, 2.8); const r = mesh(new THREE.ExtrudeGeometry(s, { depth: 6.8, bevelEnabled: false }), '#8a5a48', -3.4, 3.5, 0, g); r.rotation.y = Math.PI / 2; box(g, 1, 1.9, .1, '#5a3b2b', 0, .95, 2.32); for (const x of [-1.8, 1.8]) box(g, .9, .9, .1, glowMat('#ffc566', 1.5, .1), x, 2, 2.32); }

  // Controls on the edge of the table
  { const g = at(-6, 36, .9, 'IMG_3058', 'The American Flyer transformer'), b = M('#141517', { roughness: .2 }); const s = cyl(g, 3.1, 3.4, 2.8, b, 0, 1.4, .6, 32); s.scale.x = .95; box(g, 6, 3.2, 3.6, b, 0, 1.6, -2); cyl(g, 1.9, 1.9, .5, b, 0, 3, .7, 32); const l = bar(g, [0, 3.4, .4], [0, 3.7, 4], .16, '#777'); bar(g, [0, 3.7, 3.6], [0, 4, 6.6], .36, '#d3261c'); ball(g, .4, glowMat('#2fae60', 1.6, .5), -2, 3.4, -2.6); ball(g, .4, glowMat('#d3202a', .5, .12), 2, 3.4, -2.6); decal(g, 3.6, .9, text('American Flyer', '#d8d4c4', 'italic 700 {h}px "Brush Script MT", "Snell Roundhand", cursive', .7), 0, 3.24, -1.4).rotation.x = -Math.PI / 2; }
  { const g = at(-6, 53, .3, 'IMG_3054', 'The Lionel transformer, type 1031'), b = M('#1a1b1c', { roughness: .4 }); box(g, 4.4, 4.4, 4.4, b, 0, 2.2, 0); decal(g, 1.5, 3.4, (c, w, h) => { c.fillStyle = '#d3c594'; c.fillRect(0, 0, w, h); c.translate(w / 2, h / 2); c.rotate(-Math.PI / 2); c.fillStyle = '#222'; c.textAlign = 'center'; c.font = `700 ${w * .16}px Arial`; c.fillText('TYPE 1031 TRANSFORMER', 0, -w * .15, h * .9); c.fillText('LIONEL CORPORATION', 0, w * .15, h * .9); }, 1.2, 4.43, 0).rotation.x = -Math.PI / 2; bar(g, [-.6, 4.7, .6], [1, 5, -.6], .3, '#0c0c0c'); for (const z of [-1.5, 1.5]) cyl(g, .35, .35, .8, '#b9bcbd', -1.6, 4.8, z, 14); }
  { const g = at(-6.5, 61.5, .2, 'IMG_3055', 'The switch controls'), b = M('#141517', { roughness: .2 }); box(g, 2.6, 1.2, 5, b, 0, .6, 0); const h = cyl(g, 1, 1, 2.6, b, 0, 1, 0, 24); h.rotation.z = Math.PI / 2; for (const x of [-.6, .6]) { g.userData[x < 0 ? 'red' : 'grn'] = 0; ball(g, .42, glowMat('#c8202a', 1.4, .5), x, 1.25, -1.7); ball(g, .42, glowMat('#1f8a70', 1.4, .5), x, 1.25, 1.7); } }
}

// Art's own invention: wind the crank one way and it unloads a log and drops it. Local +z faces the track.
// The frame, shaft, strings and tray follow the photo; Dan confirmed all four steps of the motion (Dec 2026).
function logLoader(g) {
  const c = M('#8b9bbd', { roughness: .85 }), dowel = M('#d9963a', { roughness: .3 }), str = M('#e3c98a'), pine = M('#ecc88f');
  const side = new THREE.Shape([[-2.5, 0], [2.5, 0], [2.5, 2.3], [-1.3, 4.3], [-2.5, 4.3]].map(p => new THREE.Vector2(-p[0], p[1])));
  for (const x of [-3, 2.4]) mesh(new THREE.ExtrudeGeometry(side, { depth: .6, bevelEnabled: false }), c, x, 0, 0, g).rotation.y = Math.PI / 2;
  box(g, 4.8, .9, .6, c, 0, .45, 2.2); box(g, 4.8, .7, .5, c, 0, .35, -2.25); box(g, 5.2, .35, .45, c, 0, 2.15, 2.5); box(g, 5.6, .5, .5, dowel, 0, 4.5, -1.9);
  for (const s of [-1, 1]) { box(g, .3, .25, 4, pine, s * 2.25, 1.25, 0); box(g, .95, 1, 1.1, c, s * 2.6, 2.95, 2.75); }
  decal(g, 6, 2.3, (k, w, h) => {      // the hand-inked girders
    const u = w / 6; k.strokeStyle = '#14151a'; k.lineWidth = u * .12; k.lineJoin = 'round'; const line = p => { k.beginPath(); p.forEach(([x, y], n) => k[n ? 'lineTo' : 'moveTo'](x * u, h - y * u)); k.stroke(); };
    line([[.06, .06], [5.94, .06], [5.94, 2.24], [5.4, 2.24], [5.4, .88], [.6, .88], [.6, 2.24], [.06, 2.24], [.06, .06]]); line([...Array(13)].map((_, n) => [.06 + n * .49, n % 2 ? .85 : .1])); for (const x of [.06, 5.4]) line([[x, .9], [x + .54, 1.35], [x, 1.8], [x + .54, 2.24]]);
  }, 0, 1.15, 2.52, 0, 90);
  const shaft = new THREE.Group(); shaft.position.set(0, 3, 2.95); g.add(shaft); cyl(shaft, .24, .24, 6.6, dowel, 0, 0, 0, 20).rotation.z = Math.PI / 2; box(shaft, .5, .75, .75, pine, -3.4, 0, 0);
  const disc = cyl(shaft, .55, .55, .16, pine, 3.3, .3, 0, 24); disc.rotation.z = Math.PI / 2; cyl(shaft, .13, .13, 1.2, M('#6f86bd'), 3.95, .62, 0, 12).rotation.z = Math.PI / 2;
  for (const x of [-1.95, -.35, .1, 1.6]) { const r = mesh(new THREE.TorusGeometry(.26, .035, 6, 20), str, x, 0, 0, shaft); r.rotation.y = Math.PI / 2 + (Math.abs(x) < .5 ? x + .3 : 0); }
  const tray = new THREE.Group(); tray.position.set(0, 1.42, -1.5); g.add(tray); const ts = new THREE.Shape([[-1.95, 3], [1.95, 3], [1.95, 1.7], [.35, 0], [-.35, 0], [-1.95, 1.7]].map(p => new THREE.Vector2(...p)));
  mesh(new THREE.ExtrudeGeometry(ts, { depth: .06, bevelEnabled: false }), M('#5b6155', { metalness: .6, roughness: .4 }), 0, 0, 0, tray).rotation.x = Math.PI / 2;
  const strings = [-1, 1].map(s => ({ s, o: cyl(g, .035, .035, 1, str, 0, 0, 0, 6) })), log = new THREE.Group(); g.add(log); cyl(log, .36, .36, 3, [M('#6d4630', { roughness: 1 }), M('#c79a66'), M('#c79a66')], 0, 0, 0, 14).rotation.z = Math.PI / 2;
  const ease = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, A = new THREE.Vector3(), B = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  // shown only in the demo: which way the crank turns
  const arrow = g.userData.arrow = new THREE.Group(), red = M('#e5392d', { roughness: .4 }); arrow.position.x = 4.75; arrow.visible = false; shaft.add(arrow);
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...Array(12)].map((_, n) => new THREE.Vector3(0, Math.cos(n * .22) * 1.25, Math.sin(n * .22) * 1.25))), 24, .09, 8), red, 0, 0, 0, arrow); cone(arrow, .26, .6, red, 0, 1.25, -.2).rotation.x = -Math.PI / 2;
  g.userData.tick = t => {
    const p = t % 10, a = .56 * (ease(1, 4.4, p) - ease(5.6, 8, p)); shaft.rotation.x = -t * 1.7; tray.rotation.x = -a;     // the shaft only ever turns one way
    const roll = Math.max(0, Math.min(1, (p - 3.3) / .9)) ** 2, s = 2.4 * (1 - roll), fall = Math.min(1, Math.max(0, (p - 4.2) / .4)), z0 = -1.5 + s * Math.cos(a) - .4 * Math.sin(a), y0 = 1.42 + s * Math.sin(a) + .4 * Math.cos(a);
    log.position.set(0, fall ? y0 + (.36 - y0) * fall * fall : y0, z0 + (-3.3 - z0) * fall); log.rotation.x = -(2.4 * roll + 1.8 * fall) / .36; log.scale.setScalar(p > 9 ? ease(9, 9.7, p) : 1 - ease(8.2, 8.8, p) || .001);
    if (p > 8.8) { log.position.set(0, 1.42 + .4, .9); }
    for (const { s: k, o } of strings) { A.set(k * 1.75, 3.2, 2.85); B.set(k * 1.7, 1.42 + 2.85 * Math.sin(a), -1.5 + 2.85 * Math.cos(a)); o.position.copy(A).add(B).multiplyScalar(.5); o.scale.y = A.distanceTo(B); o.quaternion.setFromUnitVectors(Y, B.sub(A).normalize()); }
  }; g.userData.tick(0);
}
