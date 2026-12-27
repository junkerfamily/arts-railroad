// Art's trains, modelled from the photos. Every car points along +X; y=0 is the top of the rail. 1 unit = 1 inch.
import { THREE, M, mesh, box, cyl, ball, bar, decal, text, photoMat, glowMat, TEX } from './kit.js';
const G = () => new THREE.Group();
const BLACK = '#17181a', STEEL = '#8d9093', DARK = '#2a2b2d';
function wheels(g, x, gauge, r = .42, n = 2, gap = 1.25) {
  const t = G(); t.position.x = x; g.add(t);
  box(t, gap + 1, .4, gauge + .35, BLACK, 0, .62, 0);
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
    const w = cyl(t, r, r, .16, DARK, (i - (n - 1) / 2) * gap, r, s * gauge / 2, 16); w.rotation.x = Math.PI / 2; g.userData.spin.push([w, r]);
  }
  return t;
}
function car(len, gauge) {
  const g = G(); g.userData = { len, spin: [], bogie: len * .32, tick: [] };
  if (gauge) { wheels(g, len * .32, gauge); wheels(g, -len * .32, gauge);
    for (const s of [-1, 1]) box(g, .9, .25, .4, BLACK, s * (len / 2 + .2), .75, 0); }
  return g;
}
function drivers(g, xs, r, gauge, color) {
  const rods = [];
  for (const s of [-1, 1]) {
    for (const x of xs) {
      const w = cyl(g, r, r, .2, color, x, r, s * gauge / 2, 24); w.rotation.x = Math.PI / 2; g.userData.spin.push([w, r]);
      const hub = cyl(g, r * .62, r * .62, .06, '#4a4d50', x, r, s * (gauge / 2 + .11), 20); hub.rotation.x = Math.PI / 2;
      const cw = box(g, r * .9, r * .5, .07, STEEL, x, r, s * (gauge / 2 + .13)); rods.push([cw, x, r, r * .35, true]);
    }
    const mid = (xs[0] + xs[xs.length - 1]) / 2;
    const rod = box(g, Math.abs(xs[0] - xs[xs.length - 1]) + .5, .16, .1, M('#c3c6c8', { metalness: .8, roughness: .3 }), mid, r, s * (gauge / 2 + .24)); rods.push([rod, mid, r, r * .5]);
    const main = box(g, 2.6, .13, .08, M('#c3c6c8', { metalness: .8, roughness: .3 }), mid + 1.6, r, s * (gauge / 2 + .32)); rods.push([main, mid + 1.6, r, r * .5]);
  }
  g.userData.tick.push(dist => { const a = -dist / r; for (const [o, x, y, k, spin] of rods) { if (spin) { o.rotation.z = a; o.position.set(x - Math.cos(a) * k, y - Math.sin(a) * k, o.position.z); } else { o.position.x = x + Math.cos(a) * k; o.position.y = y + Math.sin(a) * k; } } });
}
function lamp(g, x, y, r = .22, reach = 42, power = 90) {
  ball(g, r, glowMat('#fff2c8', 3, .5), x, y, 0);
  const l = new THREE.SpotLight('#ffe9b8', 0, reach, .34, .7, 1); l.position.set(x, y, 0); l.target.position.set(x + 20, y - 3, 0); g.add(l, l.target);
  l.userData.power = power; g.userData.lamp = l;
}

/* ---------- Lionel, O gauge ---------- */
export function lionel1689() {
  const g = car(10), body = M('#3a3d3f', { roughness: .34, metalness: .55 }), gz = 1.25, brass = M('#c9a35a', { metalness: .7, roughness: .35 });
  g.userData.bogie = 2.6;
  const b = cyl(g, 1.18, 1.18, 7.4, body, .9, 2.35, 0, 28); b.rotation.z = Math.PI / 2;
  const nose = ball(g, 1.18, body, 4.6, 2.35, 0); nose.scale.set(.55, 1, 1);
  const front = cyl(g, 1.18, 1.3, 2.1, body, 4.35, 1.5, 0, 28); front.scale.x = .62;
  for (let i = -3; i <= 3; i++) bar(g, [4.25, 3.4 - Math.abs(i) * .05, i * .2], [4.95, 2.95 - Math.abs(i) * .04, i * .2], .05, DARK);
  // the sweeping side skirts of the Commodore Vanderbilt style
  const s = new THREE.Shape(); s.moveTo(-3.2, 2.2); s.lineTo(4.4, 2.2); s.lineTo(4.9, .5); s.lineTo(3.6, .45); s.quadraticCurveTo(2.9, 1.35, 1.8, 1.4); s.lineTo(-2, 1.4); s.quadraticCurveTo(-2.6, 1.4, -3.2, 1.05); s.closePath();
  for (const z of [-1, 1]) {
    mesh(new THREE.ExtrudeGeometry(s, { depth: .12, bevelEnabled: false }), body, 0, 0, z * 1.32 - .06, g);
    box(g, 7, .08, .35, body, .6, 2.22, z * 1.2);
    const pl = decal(g, 3.2, .36, (c, w, h) => { c.fillStyle = '#d9c98f'; c.fillRect(0, 0, w, h); text('1689E · LIONEL LINES · 1689E', '#15231d')(c, w, h); }, .3, 1.8, z * 1.39, z < 0 ? Math.PI : 0, 128);
    pl.castShadow = false;
    bar(g, [-2.4, 3.15, z * .95], [4, 3.15, z * .95], .05, brass);
    cyl(g, .13, .13, .4, glowMat('#c3141c', 1.6, .15), 4.35, 3.05, z * 1.12, 10);
  }
  const badge = decal(g, .8, .8, (c, w) => { const r = w / 2; c.beginPath(); c.arc(r, r, r * .95, 0, 7); c.fillStyle = '#d8dadb'; c.fill(); c.beginPath(); c.arc(r, r, r * .8, 0, 7); c.fillStyle = '#1b2f63'; c.fill(); c.beginPath(); c.moveTo(r, r); c.arc(r, r, r * .8, -1.2, 1.1); c.fillStyle = '#b3202a'; c.fill(); text('L', '#eee')(c, w, w); }, 5.18, 1.6, 0, Math.PI / 2, 128);
  badge.castShadow = false;
  box(g, 2.3, 2.1, 2.5, body, -3.6, 2.65, 0); box(g, 2.7, .18, 2.75, body, -3.7, 3.75, 0);
  for (const z of [-1, 1]) for (const x of [-3.9, -3.2]) box(g, .5, .6, .06, glowMat('#ffcf7d', .9), x, 3, z * 1.26);
  for (const x of [2.6, .4, -.9]) cyl(g, .26, .3, .3, brass, x, 3.55, 0);
  const stack = mesh(new THREE.TorusGeometry(.32, .08, 8, 20), brass, 3.6, 3.52, 0, g); stack.rotation.x = Math.PI / 2;
  drivers(g, [-1.8, .1], .82, gz, DARK);
  for (const x of [3.3, -3.9]) for (const z of [-1, 1]) { const w = cyl(g, .4, .4, .15, DARK, x, .4, z * gz / 2); w.rotation.x = Math.PI / 2; g.userData.spin.push([w, .4]); }
  lamp(g, 5.15, 2.55); g.userData.stack = new THREE.Vector3(3.6, 3.7, 0);
  return g;
}
export function lionelTender() {
  const g = car(5.8, 1.25), m = M('#303335', { roughness: .4, metalness: .5 });
  box(g, 5.6, 2.1, 2.3, m, 0, 2.05, 0); const t = cyl(g, 1.15, 1.15, 5.6, m, 0, 3.08, 0, 20); t.rotation.z = Math.PI / 2; t.scale.x = .35;
  for (const z of [-1, 1]) decal(g, 2.6, .4, text('LIONEL LINES', '#c9b36a'), 0, 2.2, z * 1.17, z < 0 ? Math.PI : 0, 96);
  return g;
}
export function lionelCoach(observation) {
  const L = 8.8, g = car(L, 1.25), H = 2.45, teal = M('#2c7a74', { roughness: .38, metalness: .25 }), deep = M('#175048', { roughness: .45, metalness: .2 });
  const rects = Array.from({ length: 6 }, (_, i) => [.15 + i * .138, .26, .115, .24]);
  const side = photoMat('coach', rects, 1.2), bl = observation ? L - 1.4 : L;
  box(g, bl, H, 2.3, [deep, deep, teal, teal, side, side], observation ? .7 : 0, 2.15, 0);
  const r = mesh(new THREE.CylinderGeometry(1, 1, L + .3, 24, 1, false, 0, Math.PI), teal, 0, 3.3, 0, g); r.rotation.z = Math.PI / 2; r.scale.set(.72, 1, 1.32); // half-round tin roof
  for (const x of [-2, 2]) box(g, 1.7, .16, 1, teal, x, 4.02, 0);
  const cream = '#cdbb86';
  for (const e of observation ? [1] : [-1, 1]) for (const z of [-.72, 0, .72]) box(g, .06, z ? .7 : 1.4, .5, z ? glowMat('#e6c98a', .8) : cream, e * L / 2 + .02 * e, z ? 2.6 : 2.2, z);
  if (observation) {                                   // open platform on the last car
    box(g, 1.4, .2, 2.3, deep, -L / 2 + .7, 1.05, 0);
    const gold = M('#b99c57', { metalness: .6, roughness: .4 });
    for (let i = 0; i <= 6; i++) bar(g, [-L / 2 + .05, 1.1, -1.05 + i * .35], [-L / 2 + .05, 1.95, -1.05 + i * .35], .045, gold);
    bar(g, [-L / 2 + .05, 1.95, -1.1], [-L / 2 + .05, 1.95, 1.1], .06, gold);
    for (const z of [-1.08, 1.08]) { bar(g, [-L / 2 + .05, 1, z], [-L / 2 + .05, 3.3, z], .06, gold); bar(g, [-L / 2 + .05, 1.95, z], [-L / 2 + 1.4, 1.95, z], .05, gold); }
    ball(g, .14, glowMat('#d8141c', 2, .3), -L / 2 - .05, 3.2, 0);
  }
  return g;
}

/* ---------- American Flyer, S gauge ---------- */
const SG = .875;
export function flyer372() {
  const L = 9.6, g = car(L), grey = M('#77776f', { roughness: .55 }), yel = M('#e0a11c', { roughness: .5 }), frame = '#55564f';
  g.userData.bogie = 3;
  wheels(g, 3, SG, .42, 2, 1.4); wheels(g, -3, SG, .42, 2, 1.4);
  box(g, L, .3, 2, frame, 0, 1.15, 0); box(g, 3, .6, 1.5, BLACK, 0, .75, 0);
  const sideTex = (str, sub) => (c, w, h) => {
    c.fillStyle = '#e2a31d'; c.fillRect(0, 0, w, h); c.fillStyle = '#7b7b73'; c.fillRect(0, 0, w, h * .2); c.fillStyle = '#b3261d'; c.fillRect(0, h * .2, w, h * .035);
    c.fillRect(0, h * .95, w, h * .05); c.textAlign = 'center'; c.fillStyle = '#b3261d'; c.font = `700 ${h * .26}px "Helvetica Neue", Arial, sans-serif`;
    if (str) c.fillText(str, w * .5, h * .52, w * .8); c.font = `600 ${h * .14}px "Helvetica Neue", Arial, sans-serif`; if (sub) sub.forEach((t, i) => c.fillText(t, w * .5, h * (str ? .7 : .45 + i * .19), w * .86));
  };
  const hood = (len, x, H, str, sub) => { box(g, len, H, 1.35, [yel, yel, grey, yel, yel, yel], x, 1.3 + H / 2, 0);
    for (const z of [-1, 1]) decal(g, len, H, sideTex(str, sub), x, 1.3 + H / 2, z * .69, z < 0 ? Math.PI : 0, 90); };
  hood(5.4, -1.75, 1.95, 'UNION PACIFIC', ['372']); hood(1.5, 3.35, 1.95, '', ['BUILT BY', 'GILBERT']);
  box(g, 1.75, 2.3, 1.85, [yel, yel, grey, yel, yel, yel], 1.75, 2.45, 0);
  for (const z of [-1, 1]) { decal(g, 1.75, 2.3, sideTex('', ['', 'SERVES ALL', 'THE WEST']), 1.75, 2.45, z * .94, z < 0 ? Math.PI : 0, 90); for (const x of [1.4, 2.05]) box(g, .5, .55, .05, glowMat('#ffd894', .8), x, 2.95, z * .96); }
  const roof = cyl(g, 1.08, 1.08, 1.95, grey, 1.75, 3.55, 0, 28); roof.rotation.z = Math.PI / 2; roof.scale.x = .3;
  box(g, .06, .4, .62, '#efefe9', 4.13, 2.95, 0); decal(g, .6, .36, text('372', '#111', '800 {h}px "Helvetica Neue", Arial, sans-serif', .9), 4.17, 2.95, 0, Math.PI / 2, 160);
  for (const x of [-3.9, -3.2, -.2, .3]) { const f = cyl(g, .3, .3, .06, '#a5a59d', x, 3.28, 0); f.receiveShadow = false; }
  for (const x of [-2.2, -1.2]) cyl(g, .12, .14, .22, grey, x, 3.35, 0, 10);
  for (const z of [-1, 1]) { bar(g, [-4.7, 1.95, z * .95], [.8, 1.95, z * .95], .035, '#8b8b83'); bar(g, [2.7, 1.95, z * .95], [4.7, 1.95, z * .95], .035, '#8b8b83');
    for (const x of [-4.7, -3.6, -2.5, -1.4, -.3, .8, 2.7, 3.7, 4.7]) bar(g, [x, 1.3, z * .95], [x, 1.95, z * .95], .03, '#8b8b83'); }
  for (const x of [-4.75, 4.75]) { bar(g, [x, 1.95, -.95], [x, 1.95, .95], .035, '#8b8b83'); box(g, .1, .7, 1.9, frame, x, .85, 0); }
  lamp(g, 4.05, 3.36, .15); g.userData.diesel = true; return g;
}
export function silverSteam() {
  const g = car(10.2), chrome = M('#c9cccd', { metalness: .85, roughness: .24 }), dull = M('#8b8f90', { metalness: .7, roughness: .42 });
  g.userData.bogie = 2.6;
  const b = cyl(g, 1, 1, 8, chrome, .8, 2.15, 0, 28); b.rotation.z = Math.PI / 2; const n = ball(g, 1, chrome, 4.8, 2.15, 0); n.scale.x = .5;
  box(g, 7.6, .55, 2, chrome, .9, 1.5, 0); box(g, 8, .5, .7, chrome, .5, 3.02, 0);
  box(g, 2, 2, 2, chrome, -3.9, 2.35, 0); box(g, 2.3, .16, 2.15, dull, -3.95, 3.42, 0);
  for (const z of [-1, 1]) { for (const y of [1.75, 2.0]) box(g, 7.4, .07, .05, dull, .9, y, z * 1.02); for (const x of [-4.2, -3.5]) box(g, .5, .55, .05, glowMat('#ffd894', .9), x, 2.75, z * 1.02); }
  for (const x of [-2.4, -4.3]) cyl(g, .1, .1, .3, '#c9a35a', x, 3.4, 0, 8);
  box(g, .7, .6, 1.7, dull, 4.9, .8, 0);
  drivers(g, [-1.9, -.2, 1.5], .72, SG, DARK);
  for (const x of [3.2, 4.2, -4]) for (const z of [-1, 1]) { const w = cyl(g, .36, .36, .14, DARK, x, .36, z * SG / 2); w.rotation.x = Math.PI / 2; g.userData.spin.push([w, .36]); }
  lamp(g, 5.28, 2.4); g.userData.stack = new THREE.Vector3(3.7, 3.4, 0); g.userData.smoke = true; return g;
}
export function silverTender() {
  const g = car(6.4, SG), chrome = M('#b9bdbd', { metalness: .8, roughness: .32 });
  box(g, 6.2, 1.9, 1.95, chrome, 0, 1.95, 0); box(g, 5.6, .35, 1.6, M('#141414', { roughness: 1 }), 0, 2.95, 0);
  for (const z of [-1, 1]) for (const y of [1.35, 1.6]) box(g, 6, .06, .04, '#6b6f70', 0, y, z * .99);
  return g;
}
const flat = (g, L, color, y = 1.15, h = .32) => box(g, L, h, 1.95, color, 0, y, 0);
const sides = (g, w, h, draw, y, z, x = 0, res = 96) => { for (const s of [-1, 1]) decal(g, w, h, draw, x, y, s * z, s < 0 ? Math.PI : 0, res); };
export function searchlight934() {
  const g = car(7.4, SG); flat(g, 7.4, '#8f3322'); box(g, 5.8, .5, 1.6, '#1d1e20', -.3, 1.5, 0);
  sides(g, 4, .26, text('AMERICAN FLYER LINES', '#e8d9c8'), 1.15, .99);
  const n = decal(g, .9, .4, text('934', '#ddd'), 1.3, 1.77, 0, 0, 128); n.rotation.x = -Math.PI / 2;
  for (const z of [-.65, .65]) bar(g, [-3, 2, z], [2.4, 2, z], .04, '#a9acae');
  const head = G(); head.position.set(-1.4, 3, 0); g.add(head); cyl(g, .3, .45, .6, '#5d6164', -1.4, 2, 0);
  const drum = cyl(head, .85, .6, .95, M('#6d7276', { metalness: .5, roughness: .4 }), 0, 0, 0, 24); drum.rotation.z = -Math.PI / 2;
  const lens = cyl(head, .74, .74, .05, glowMat('#fff6d6', 3.5, .25), .5, 0, 0, 24); lens.rotation.z = Math.PI / 2;
  const l = new THREE.SpotLight('#fff3d0', 0, 90, .16, .5, .8); l.position.set(.6, 0, 0); l.target.position.set(20, 2, 0); head.add(l, l.target); l.userData.power = 150; g.userData.beam = l;
  g.userData.tick.push((d, t) => { head.rotation.y = t * .5; }); return g;
}
export function gondola() {
  const g = car(7.4, SG), m = '#1c1d1f'; flat(g, 7.4, m, 1.1, .25);
  for (const z of [-1, 1]) box(g, 7.4, 1.15, .1, m, 0, 1.75, z * .95); for (const x of [-1, 1]) box(g, .1, 1.15, 1.95, m, x * 3.65, 1.75, 0);
  sides(g, 3.6, .3, text('CHESAPEAKE & OHIO', '#cfd2d2'), 2.05, 1.01, -1.2); sides(g, .8, .7, text('C&O', '#cfd2d2'), 1.75, 1.01, 2.5); return g;
}
export function boxcar() {
  const g = car(7.4, SG), m = '#7c2f22'; box(g, 7.4, 2.2, 1.95, m, 0, 2.2, 0); box(g, 7.5, .16, 2.1, '#6a271c', 0, 3.36, 0); box(g, 7.4, .08, .4, '#5b2118', 0, 3.48, 0);
  for (const z of [-1, 1]) { box(g, 1.6, 1.9, .08, '#8d3828', 0, 2.2, z); for (let i = 0; i < 16; i++) if (Math.abs(i - 7.5) > 2) box(g, .04, 2.1, .03, '#5f241a', -3.6 + i * .48, 2.2, z * .985); } return g;
}
export function gulf925() {
  const g = car(7.6, SG), sil = M('#b8bbb6', { metalness: .55, roughness: .38 }); flat(g, 7.6, BLACK, 1, .3);
  const t = cyl(g, .98, .98, 6.9, sil, 0, 2.15, 0, 32); t.rotation.z = Math.PI / 2; for (const s of [-1, 1]) { const e = ball(g, .98, sil, s * 3.45, 2.15, 0); e.scale.x = .16; }
  cyl(g, .55, .58, .7, sil, -.2, 3.35, 0); cyl(g, .3, .3, .2, sil, -.2, 3.78, 0);
  for (const x of [-3, -1.6, 1.4, 3]) { const r = mesh(new THREE.TorusGeometry(1, .03, 6, 32), '#8b8e8a', x, 2.15, 0, g); r.rotation.y = Math.PI / 2; }
  for (const z of [-1, 1]) bar(g, [-3.6, 2.1, z * 1.08], [3.6, 2.1, z * 1.08], .03, BLACK);
  sides(g, 1.05, 1.05, (c, w) => { const r = w / 2; c.beginPath(); c.arc(r, r, r * .97, 0, 7); c.fillStyle = '#eee'; c.fill(); c.beginPath(); c.arc(r, r, r * .9, 0, 7); c.fillStyle = '#e2541b'; c.fill(); text('GULF', '#1c3a6e', '900 {h}px "Helvetica Neue", Arial, sans-serif', .36)(c, w, w); }, 2.2, 1.13, 2.15, 160);
  sides(g, 1.9, .34, text('GRCX 5016', '#222'), 2.45, 1.1, -2, 128); return g;
}
export function reel936() {
  const g = car(8, SG); for (const s of [-1, 1]) box(g, 2.2, .3, 1.95, '#74777a', s * 2.9, 1.25, 0); box(g, 3.8, .25, 1.95, '#6b6e71', 0, .95, 0);
  const core = cyl(g, .98, .98, 1.35, M('#a7abae', { metalness: .5, roughness: .4 }), 0, 2.45, 0, 28); core.rotation.x = Math.PI / 2;
  for (let i = 0; i < 9; i++) mesh(new THREE.TorusGeometry(.98, .07, 6, 28), '#8f9396', 0, 2.45, -.6 + i * .15, g);
  for (const z of [-1, 1]) { const d = cyl(g, 1.35, 1.35, .08, '#d6a521', 0, 2.45, z * .72, 32); d.rotation.x = Math.PI / 2;
    decal(g, 2.6, 2.6, (c, w) => { const r = w / 2; c.translate(r, r); c.fillStyle = '#1c1a14'; c.font = `700 ${w * .1}px "Helvetica Neue", Arial`; c.textAlign = 'center'; const s = 'AMERICAN FLYER LINES'; [...s].forEach((ch, i) => { c.save(); c.rotate((i - 9.5) * .17); c.fillText(ch, 0, -r * .74); c.restore(); }); c.fillText('936', 0, -r * .3); c.beginPath(); c.arc(0, 0, r * .12, 0, 7); c.fill(); }, 0, 2.45, z * .775, z < 0 ? Math.PI : 0, 90); }
  for (const z of [-.8, .8]) for (const s of [-1, 1]) bar(g, [s * 1.9, 1.3, z], [s * 1, 2.9, z], .03, '#999'); return g;
}
export function work945() {
  const g = car(7.8, SG), m = '#8e3a28'; flat(g, 7.8, '#74777a'); sides(g, 3.4, .24, text('AMERICAN FLYER LINES', '#22201d'), 1.15, .99);
  box(g, 2.2, 1.6, 1.8, m, -2.5, 2.1, 0); const r = cyl(g, 1.05, 1.05, 2.5, '#7d3022', -2.5, 2.35, 0, 24); r.rotation.z = Math.PI / 2; r.scale.x = .72; bar(g, [-2.9, 3, .3], [-2.9, 3.6, .3], .1, '#777');
  for (const z of [-1, 1]) { for (const x of [-3, -2.4]) box(g, .36, .42, .04, glowMat('#ffcf7d', .7), x, 2.35, z * .91); }
  sides(g, .8, .3, text('945', '#e8d9c8'), 1.65, .92, -2.7, 128); box(g, 1.1, .7, .8, '#a3161c', -.4, 1.65, 0);
  for (const y of [1.5, 1.75, 2]) box(g, 3.3, .13, .06, '#8e2f22', 1.8, y, -.9); return g;
}
export function caboose() {
  const g = car(6.6, SG), m = '#b01c22'; flat(g, 6.6, '#3a1212', 1.05, .25); box(g, 5, 1.6, 1.8, m, 0, 2, 0);
  const r = cyl(g, 1.08, 1.08, 5.9, '#b8161c', 0, 2.42, 0, 24); r.rotation.z = Math.PI / 2; r.scale.x = .55; box(g, 1.6, .9, 1.7, m, 0, 3.2, 0); box(g, 1.9, .14, 1.95, '#b8161c', 0, 3.7, 0);
  for (const z of [-1, 1]) { for (const x of [-1.7, -.8, 1, 1.8]) box(g, .4, .45, .04, glowMat('#ffd28a', .9), x, 2.25, z * .91); box(g, .4, .4, .04, glowMat('#ffd28a', .9), 0, 3.25, z * .87); }
  sides(g, 3, .26, text('AMERICAN FLYER LINES', '#f2e4d6'), 1.62, .92); const br = '#a98f56';
  for (const s of [-1, 1]) { bar(g, [s * 3.2, 1.15, -.85], [s * 3.2, 2.7, -.85], .035, br); bar(g, [s * 3.2, 1.15, .85], [s * 3.2, 2.7, .85], .035, br); bar(g, [s * 3.2, 1.9, -.85], [s * 3.2, 1.9, .85], .035, br); }
  ball(g, .12, glowMat('#ff2020', 2, .3), -3.3, 2.6, .6); return g;
}
