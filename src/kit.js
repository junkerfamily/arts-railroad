// Small building helpers shared by the trains and the town.
import * as THREE from 'three';
import shapes from './tex/shapes.json';
import toystore from './tex/toystore.jpg'; import stmarys from './tex/stmarys.jpg'; import white from './tex/white.jpg';
import birdhouse from './tex/birdhouse.jpg'; import toys from './tex/toys.jpg'; import blue from './tex/blue.jpg';
import lionel from './tex/lionel.jpg'; import lionelroof from './tex/lionelroof.jpg'; import cobble from './tex/cobble.jpg';
import cobbleroof from './tex/cobbleroof.jpg'; import billboard from './tex/billboard.jpg'; import coach from './tex/coach.jpg';
import church from './tex/church.jpg'; import victorian from './tex/victorian.jpg'; import wool from './tex/wool.jpg'; import carol from './tex/carol.jpg';
const SRC = { toystore, stmarys, white, birdhouse, toys, blue, lionel, lionelroof, cobble, cobbleroof, billboard, coach, church, victorian, wool, carol };
export { THREE, shapes };
export const IMG = {}, TEX = {};
export const nightMats = [];            // materials that glow in the evening
export async function loadTextures() {
  await Promise.all(Object.entries(SRC).map(async ([k, url]) => {
    const im = new Image(); im.src = url; await im.decode(); IMG[k] = im;
    const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; TEX[k] = t;
  }));
}
const cache = new Map();
export function M(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (!cache.has(key)) cache.set(key, new THREE.MeshStandardMaterial({ color, roughness: .62, metalness: 0, ...o }));
  return cache.get(key);
}
const mat = m => (m && m.isMaterial) || Array.isArray(m) ? m : M(m);
export function mesh(geo, m, x = 0, y = 0, z = 0, parent) {
  const o = new THREE.Mesh(geo, mat(m)); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true;
  if (parent) parent.add(o); return o;
}
export const box = (p, w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z, p);
export const cyl = (p, r1, r2, h, m, x, y, z, seg = 18) => mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m, x, y, z, p);
export const ball = (p, r, m, x, y, z, sy = 1) => { const o = mesh(new THREE.SphereGeometry(r, 16, 12), m, x, y, z, p); o.scale.y = sy; return o; };
export const cone = (p, r, h, m, x, y, z, seg = 16) => mesh(new THREE.ConeGeometry(r, h, seg), m, x, y, z, p);
export function bar(p, a, b, r, m) {       // a rod from point a to point b
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  const o = cyl(p, r, r, d.length(), m, 0, 0, 0, 6);
  o.position.copy(A).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return o;
}
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function decal(p, w, h, draw, x, y, z, ry = 0, res = 64) {
  const t = canvasTex(Math.round(w * res), Math.round(h * res), draw);
  const o = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .6, polygonOffset: true, polygonOffsetFactor: -1 }), x, y, z, p);
  o.rotation.y = ry; o.castShadow = false; return o;
}
export const text = (str, color, font = '700 {h}px Rockwell, "Roboto Slab", Georgia, serif', fill = .72) => (c, w, h) => {
  c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = font.replace('{h}', Math.round(h * fill)); c.fillText(str, w / 2, h * .54, w * .97);
};
// Texture of only the window areas, so windows can be lit in the evening
export function windowGlow(name, rects) {
  const im = IMG[name];
  return canvasTex(im.width, im.height, (c, w, h) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
    for (const [x, y, a, b] of rects) {
      c.drawImage(im, x * w, y * h, a * w, b * h, x * w, y * h, a * w, b * h);
      c.fillStyle = 'rgba(255,190,90,.45)'; c.fillRect(x * w, y * h, a * w, b * h);
    }
  });
}
export function photoMat(name, rects, glow = 1.1) {
  const m = new THREE.MeshStandardMaterial({ map: TEX[name], roughness: .7 });
  if (rects) { m.emissiveMap = windowGlow(name, rects); m.emissive = new THREE.Color('#ffffff'); m.emissiveIntensity = 0; m.userData.glow = glow; nightMats.push(m); }
  return m;
}
export function glowMat(color, glow = 1.4, day = 0) {
  const m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: day, roughness: .5 }); m.userData = { glow, day }; nightMats.push(m); return m;
}
// Extruded outline whose front carries a photo. pts are in units, origin bottom-left; texture spans W x H
export function photoSolid(p, pts, W, H, depth, front, side) {
  const s = new THREE.Shape(pts.map(a => new THREE.Vector2(a[0], a[1])));
  const body = mesh(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }), side, -W / 2, 0, -depth / 2, p);
  const g = new THREE.ShapeGeometry(s), uv = g.attributes.uv, pos = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / W, pos.getY(i) / H);
  mesh(g, front, -W / 2, 0, depth / 2 + .03, p); return body;
}
