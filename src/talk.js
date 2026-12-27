// The townsfolk. Words live in ../photos.js under "talk"; this file decides who says them, where and when.
import { THREE, TEX, M, box, cyl, ball, cone, bar, mesh } from './kit.js';
import * as S from './sound.js';
// spot: which model speaks; r: how close an engine must be (inches); up: balloon height
// near: measure from this place on the table instead (for St. Mary’s neighbours, who can only get a word in once the priest is done)
const WHO = {
  priest: { spot: 'St. Mary’s', r: 23, up: 3.3, fwd: 6.2, shift: -.9, wait: 22, first: true }, farmer: { spot: 'The farmer on his tractor', r: 23, up: 5, hop: 1 }, cows: { spot: 'The farm yard', r: 17, up: 4 },
  dog: { spot: 'The dog and his doghouse', r: 10, up: 4, side: 4.6, hop: 0 }, boatdog: { spot: 'The pond, with a dog in the rowboat', r: 9, up: 4, hop: 0 }, rooster: { spot: 'The rocking rooster', r: 14, up: 5.5, hop: 1 },
  fairies: { spot: 'The fairy garden', near: [95, 88], r: 26, up: 6 }, carolers: { spot: 'The carolers', r: 24, up: 9, hop: .4 }, watchman: { spot: 'The grade crossing and watchman’s shanty', r: 9, up: 4.5 }, bridge: { spot: 'The building-brick bridge', r: 7, up: 11 },
  wool: { spot: 'The Wool Shop', r: 12, up: 10.5 }, skiers: { spot: 'The cotton ski hill', r: 18, up: 5 }, toystore: { spot: 'The Toy Store', r: 22, up: 11 }, emporium: { spot: 'Cobblestone Toy Emporium', r: 15, up: 9.5 },
  mushroom: { spot: 'The red mushroom', r: 9, up: 7.6, hop: .6 }, picnic: { spot: 'The picnic, table set with watermelon', r: 9, up: 4.5 },
  bluehouse: { spot: 'The blue house, wreaths in every window', near: [85, 88], r: 30, up: 9.5, night: true }, loader: { spot: 'Art’s log loader', near: [97, 80], r: 30, up: 5.6, wait: 75 }, transformer: { spot: 'The American Flyer transformer', up: 6, fast: true, wait: 30 },
};
const HOLD = 6.5, GAP = 3.5; let people = [], active = [], quiet = 2, flatOut = 0, layer, priest;
export function setupTalk(spots) {
  layer = document.getElementById('balloons');
  for (const t of window.ART.talk || []) { const w = WHO[t.who], g = w && spots.find(s => s.userData.spot.name === w.spot); if (g && t.lines.length) people.push({ ...w, who: t.who, lines: t.lines, g, i: 0, cool: 0, y0: g.position.y }); }
  const church = spots.find(s => s.userData.spot.name === 'St. Mary’s'); if (church) priest = makePriest(church);
}
function makePriest(g) {
  // the painted doors, hinged; warm light inside
  const W = 8, H = (.4546875 + .3296875) * W, x0 = .297, x1 = .712, h = .415, z = 3.31, w = (x1 - x0) * W / 2, y = h * H;
  const inside = mesh(new THREE.PlaneGeometry(w * 2, y), new THREE.MeshBasicMaterial({ color: '#4a2c14' }), (x0 + x1) / 2 * W - W / 2, y / 2, z, g); inside.visible = false; inside.castShadow = false;
  const leaf = (side) => { const p = new THREE.Group(); p.position.set((side < 0 ? x0 : x1) * W - W / 2, 0, z + .03); g.add(p); const t = TEX.stmarys.clone(); t.repeat.set((x1 - x0) / 2, h); t.offset.set(side < 0 ? x0 : (x0 + x1) / 2, 0); mesh(new THREE.PlaneGeometry(w, y), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: .6 }), -side * w / 2, y / 2, 0, p); return p; };
  const L = leaf(-1), R = leaf(1);
  const f = new THREE.Group(); f.position.set((x0 + x1) / 2 * W - W / 2, 0, 1); f.visible = false; g.add(f);
  const blk = M('#16161b', { roughness: .85 }), skin = M('#e7b996'); cyl(f, .38, .72, 2, blk, 0, 1, 0, 18); ball(f, .4, blk, 0, 2, 0, .8); cyl(f, .27, .27, .16, '#f7f7f5', 0, 2.3, 0, 16); ball(f, .4, skin, 0, 2.7, 0, 1.08); ball(f, .41, '#ececec', 0, 2.82, -.08, .95);
  for (const s of [-1, 1]) { ball(f, .055, '#1a1a1a', s * .15, 2.78, .36); ball(f, .09, '#e79a86', s * .24, 2.62, .3); ball(f, .15, blk, s * .25, .1, .3, .6); } ball(f, .075, '#dfa583', 0, 2.68, .41); const sm = mesh(new THREE.TorusGeometry(.13, .025, 6, 14, Math.PI), '#8a3a30', 0, 2.58, .36, f); sm.rotation.z = Math.PI;
  bar(f, [-.36, 1.95, 0], [-.6, 1.15, .25], .13, blk); ball(f, .13, skin, -.62, 1.08, .28); box(f, .3, .4, .1, '#7a1c22', -.6, 1.02, .42); box(f, .06, .32, .05, '#cfae5a', 0, 1.6, .55);
  const arm = new THREE.Group(); arm.position.set(.36, 1.95, 0); f.add(arm); bar(arm, [0, 0, 0], [.35, .85, .1], .13, blk); ball(arm, .15, skin, .38, .98, .12);
  return { inside, L, R, f, arm, t: 0, on: false };
}
export function talk(dt, t, engines, cam, night, flat, watching, onPriest) {
  const bar = document.getElementById('panel').getBoundingClientRect(), floor = bar.height ? bar.top : innerHeight;   // balloons stay above the controls
  quiet -= dt; flatOut = flat ? flatOut + dt : 0; const v = new THREE.Vector3(), up = new THREE.Vector3();
  const spot = p => { v.set(p.side || 0, p.up, p.fwd || 0); return p.g.localToWorld(v); };
  const onScreen = p => { const q = spot(p).clone().project(cam); return q.z < 1 && Math.abs(q.x) < (p.fast ? 1.12 : .8) && (1 - q.y) / 2 * innerHeight < floor && q.y > -.8 && q.y < .85 && cam.position.distanceTo(v) > 7; };
  for (const p of [...people].sort((a, b) => a.i - b.i)) {   // whoever has said least goes first
    p.cool -= dt; if (p.cool > 0 || (quiet > 0 && !p.first) || active.some(a => a.p === p) || (p.night && night < .5)) continue;
    if (p.fast ? flatOut < 3 : !engines.some(e => e.getWorldPosition(up).distanceTo(p.near ? p.g.parent.localToWorld(v.set(p.near[0], 1, p.near[1])) : p.g.getWorldPosition(v)) < p.r)) continue;
    if (p.first ? !(watching || onScreen(p)) : !onScreen(p)) continue;
    say(p); if (p.first) { while (active.length > 1) drop(active[0]); S.bell(); if (watching) onPriest(); }
  }
  for (const a of [...active]) {
    a.left -= dt; if (a.left <= 0) { drop(a); continue; }
    const q = spot(a.p).clone().project(cam), vis = q.z < 1 && Math.abs(q.x) < 1.15 && Math.abs(q.y) < 1.15; a.el.style.visibility = vis ? '' : 'hidden';
    const hw = a.el.offsetWidth / 2 + 10, x = (q.x + 1) / 2 * innerWidth, bx = Math.min(innerWidth - hw, Math.max(hw, x + (a.p.shift || 0) * hw)), y = Math.max(a.el.offsetHeight + 34, Math.min(floor - 6, (1 - q.y) / 2 * innerHeight));
    a.el.style.transform = `translate(${bx}px,${y}px) translate(-50%,-100%)`; a.el.style.setProperty('--tail', Math.min(hw - 34, Math.max(34 - hw, x - bx)) + 'px');
    if (a.p.hop) a.p.g.position.y = a.p.y0 + Math.abs(Math.sin(t * 7)) * .55 * a.p.hop * Math.min(1, a.left);
  }
  if (priest) { const P = priest; P.on = active.some(a => a.p.who === 'priest'); P.t = Math.min(1, Math.max(0, P.t + (P.on ? dt / 1.1 : -dt / .9))); const e = k => k * k * (3 - 2 * k), door = e(Math.min(1, P.t * 2.2)), walk = e(Math.max(0, (P.t - .3) / .7));
    P.L.rotation.y = -door * 1.9; P.R.rotation.y = door * 1.9; P.inside.visible = P.t > 0; P.f.visible = P.t > .25; P.f.position.z = 2.2 + walk * 4; P.f.position.y = walk > 0 && walk < 1 ? Math.abs(Math.sin(t * 11)) * .12 : 0; P.arm.rotation.z = P.on ? Math.sin(t * 8) * .45 : -.9; }
}
function say(p) { const el = document.createElement('div'); el.className = 'balloon'; const s = document.createElement('span'); s.textContent = p.lines[p.i++ % p.lines.length]; el.append(s); el.style.visibility = 'hidden'; layer.append(el); active.push({ p, el, left: HOLD }); p.cool = p.wait || 110; quiet = HOLD + GAP - 3; }
function drop(a) { a.el.remove(); a.p.g.position.y = a.p.y0; active = active.filter(x => x !== a); }
