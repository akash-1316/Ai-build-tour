// White palace with domes, fountain, gardens and lamp posts, modelled by eye from a reference picture.
// Usage: scene.add(createPalace());
import * as THREE from 'three';

const mats = {}, geos = {};
const mat = (c) => mats[c] ??= new THREE.MeshStandardMaterial({ color: c, roughness: 0.65, side: THREE.DoubleSide });
const geo = (k, make) => geos[k] ??= make();
function add(g, geometry, c, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geometry, mat(c));
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m;
}
const box = (g, w, h, d, c, x, y, z) => add(g, geo(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), c, x, y, z);
const cyl = (g, rt, rb, h, c, x, y, z, s = 24) => add(g, geo(`c${rt},${rb},${h},${s}`, () => new THREE.CylinderGeometry(rt, rb, h, s)), c, x, y, z);
const ball = (g, r, c, x, y, z) => add(g, geo(`s${r}`, () => new THREE.SphereGeometry(r, 16, 12)), c, x, y, z);

const W = '#f4f4f2', WALL = '#8d9bb0', GOLD = '#b8934a', DARK = '#3a3640', STONE = '#5d626b';

function finial(g, x, y, z, s = 1) {
  cyl(g, 0.06 * s, 0.18 * s, 0.25 * s, W, x, y + 0.12 * s, z, 8);
  ball(g, 0.14 * s, W, x, y + 0.34 * s, z);
  cyl(g, 0, 0.07 * s, 0.3 * s, W, x, y + 0.6 * s, z, 8);
}
// balustrade along x
function rail(g, x1, x2, y, z) {
  const len = x2 - x1, mid = (x1 + x2) / 2;
  box(g, len, 0.09, 0.22, W, mid, y + 0.05, z);
  box(g, len, 0.11, 0.24, W, mid, y + 0.62, z);
  for (let x = x1 + 0.1; x < x2; x += 0.24) cyl(g, 0.045, 0.075, 0.52, W, x, y + 0.33, z, 8);
  for (let x = x1; x <= x2 + 0.01; x += len / Math.max(1, Math.round(len / 2.2))) box(g, 0.2, 0.75, 0.28, W, x, y + 0.38, z);
}
function column(g, x, y, z, h, r = 0.13) {
  box(g, r * 2.8, 0.14, r * 2.8, W, x, y + 0.07, z);
  cyl(g, r * 0.8, r, h - 0.34, W, x, y + h / 2, z, 12);
  cyl(g, r * 1.5, r * 0.9, 0.2, GOLD, x, y + h - 0.12, z, 12);
}
function arch(g, x, y, z, w, h) {          // arched window
  box(g, w + 0.16, h, 0.08, W, x, y + h / 2, z);
  add(g, geo(`a${w}`, () => new THREE.CircleGeometry(w / 2 + 0.08, 20, 0, Math.PI)), W, x, y + h, z + 0.045);
  box(g, w, h, 0.08, DARK, x, y + h / 2, z + 0.02);
  add(g, geo(`d${w}`, () => new THREE.CircleGeometry(w / 2, 20, 0, Math.PI)), '#7a3f36', x, y + h, z + 0.07);
}
function dome(g, x, y, z, r) {
  add(g, geo(`m${r}`, () => new THREE.SphereGeometry(r, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2)), W, x, y, z).scale.y = 1.08;
  cyl(g, r * 1.06, r * 1.1, 0.16, W, x, y, z, 40);
  const t = y + r * 1.08;
  cyl(g, r * 0.3, r * 0.36, r * 0.14, W, x, t, z);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    cyl(g, r * 0.035, r * 0.035, r * 0.34, W, x + Math.cos(a) * r * 0.23, t + r * 0.22, z + Math.sin(a) * r * 0.23, 8);
  }
  add(g, geo(`l${r}`, () => new THREE.SphereGeometry(r * 0.29, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2)), W, x, t + r * 0.39, z);
  ball(g, r * 0.09, GOLD, x, t + r * 0.74, z);
  cyl(g, 0, r * 0.05, r * 0.3, GOLD, x, t + r * 0.92, z, 8);
}
// circular tier: core drum, ring of columns, cornice with balusters
function drum(g, x, y, z, r, h, n) {
  cyl(g, r * 0.78, r * 0.78, h, W, x, y + h / 2, z, 40);
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, b = a + Math.PI / n;
    column(g, x + Math.cos(a) * r * 0.94, y, z + Math.sin(a) * r * 0.94, h, r * 0.055);
    const win = box(g, r * 0.16, h * 0.6, 0.06, DARK, x + Math.cos(b) * r * 0.79, y + h * 0.45, z + Math.sin(b) * r * 0.79);
    win.rotation.y = Math.PI / 2 - b;
  }
  cyl(g, r * 1.08, r, 0.25, W, x, y + h + 0.12, z, 40);
  for (let i = 0; i < n * 3; i++) {
    const a = i / (n * 3) * Math.PI * 2;
    cyl(g, 0.05, 0.07, 0.35, W, x + Math.cos(a) * r, y + h + 0.42, z + Math.sin(a) * r, 6);
  }
  add(g, geo(`t${r}`, () => new THREE.TorusGeometry(r, 0.06, 6, 48)), W, x, y + h + 0.62, z).rotation.x = Math.PI / 2;
}

function wing(g, s) {
  const x1 = 5, x2 = 21, mid = s * (x1 + x2) / 2, len = x2 - x1;
  box(g, len, 5, 4, WALL, mid, 2.5, -2.5);
  for (const y of [0, 2.5]) {
    box(g, len, 0.3, 5, W, mid, y + 2.4, -2);
    rail(g, mid - len / 2, mid + len / 2, y, 0.55);
    for (let x = x1 + 0.6; x < x2; x += 2.2) {
      for (const dx of [-0.22, 0.22]) column(g, s * (x + dx), y, 0.3, 2.3);
      arch(g, s * (x + 1.1), y + 0.15, -0.45, 0.65, 1.2);
    }
  }
  rail(g, mid - len / 2, mid + len / 2, 5.05, 0.4);
  for (let x = x1 + 0.6; x < x2; x += 2.2) finial(g, s * x, 5.8, 0.4);
  // end pavilion with domed cupola
  const p = s * 22.6;
  box(g, 3.2, 5.4, 5, W, p, 2.7, -1.6);
  arch(g, p, 0, 0.95, 1.5, 1.5);
  arch(g, p, 2.9, 0.95, 0.7, 1.1);
  for (const dx of [-1.4, -0.9, 0.9, 1.4]) { column(g, p + dx, 0, 1.05, 2.4); column(g, p + dx, 2.7, 1.05, 2.3); }
  rail(g, p - 1.6, p + 1.6, 2.5, 1.2);
  box(g, 3.5, 0.3, 5.3, W, p, 5.45, -1.6);
  pediment(g, p, 5.6, 1, 2.6, 0.8);
  drum(g, p, 5.6, -1.4, 1.45, 1.6, 10);
  dome(g, p, 8.1, -1.4, 1.3);
  for (const dx of [-1.6, 1.6]) finial(g, p + dx, 5.6, 0.8);
}
function pediment(g, x, y, z, w, h) {
  const shape = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [0, h]].map(([a, b]) => new THREE.Vector2(a, b)));
  add(g, new THREE.ExtrudeGeometry(shape, { depth: 0.25, bevelEnabled: false }), W, x, y, z);
  const inner = new THREE.Shape([[-w * 0.4, h * 0.1], [w * 0.4, h * 0.1], [0, h * 0.82]].map(([a, b]) => new THREE.Vector2(a, b)));
  add(g, new THREE.ShapeGeometry(inner), '#4a5266', x, y, z + 0.27);
}

function centre(g) {
  box(g, 10, 6.2, 6, W, 0, 3.1, -3);
  for (const x of [-2.6, 0, 2.6]) box(g, 1.7, 2.5, 0.1, '#23222a', x, 1.25, 0.06);
  for (let i = 0; i < 3; i++) box(g, 9.4 - i * 0.3, 0.16, 3.6 - i * 0.3, '#c8c9cc', 0, 0.08 + i * 0.16, 1.4);
  for (const x of [-4.3, -3.7, -1.55, -1.05, 1.05, 1.55, 3.7, 4.3]) column(g, x, 0.45, 2.7, 2.65, 0.19);
  box(g, 9.4, 0.45, 3.4, W, 0, 3.3, 1.4);
  rail(g, -4.6, 4.6, 3.5, 3);
  for (const x of [-4.2, -1.8, 1.8, 4.2]) column(g, x, 3.5, 1.6, 1.9, 0.14);
  for (const x of [-2.8, 0, 2.8]) arch(g, x, 3.7, 0.08, 0.8, 1);
  for (const x of [-1.2, 1.2]) finial(g, x, 4.2, 3, 1.3);
  box(g, 9.2, 0.35, 2, W, 0, 5.55, 0.9);
  pediment(g, 0, 5.72, 1.6, 8.6, 1.7);
  const colours = ['#c9453a', '#2f7a58', '#d9a62e', '#3560a8', '#e7c9a8'];
  for (let i = 0; i < 25; i++) {                       // figures in the pediment
    const x = -2.8 + i * 0.233, h = 0.75 * (1 - Math.abs(x) / 3.2) + 0.15;
    cyl(g, 0.05, 0.11, h, colours[i % 5], x, 5.95 + h / 2, 1.93, 8);
    ball(g, 0.09, '#d9b08c', x, 6.02 + h, 1.93);
  }
  // central tower
  const z = -2.4;
  drum(g, 0, 6.2, z, 3.2, 2.2, 16);
  for (let i = -2; i <= 2; i++) {                      // golden statues
    cyl(g, 0.07, 0.17, 0.75, GOLD, i * 0.75, 7.25, z + 3.1, 8);
    ball(g, 0.12, GOLD, i * 0.75, 7.72, z + 3.1);
  }
  drum(g, 0, 9, z, 2.85, 1.7, 16);
  drum(g, 0, 11.3, z, 2.45, 0.8, 14);
  dome(g, 0, 12.7, z, 2.2);
  for (const s of [-1, 1]) {                           // side turrets
    const x = s * 4.1;
    drum(g, x, 6.2, -0.8, 1.1, 1.3, 8);
    drum(g, x, 8.1, -0.8, 0.85, 0.9, 8);
    dome(g, x, 9.5, -0.8, 0.75);
  }
}

function lampPost(g, x, z, s) {
  const p = new THREE.Group(); p.position.set(x, 0, z); p.scale.setScalar(s); g.add(p);
  box(p, 1.15, 0.2, 1.15, GOLD, 0, 0.1, 0); box(p, 0.85, 0.8, 0.85, GOLD, 0, 0.6, 0); box(p, 1.05, 0.16, 1.05, GOLD, 0, 1.08, 0);
  cyl(p, 0.2, 0.36, 0.6, GOLD, 0, 1.45, 0); ball(p, 0.26, GOLD, 0, 1.85, 0);
  cyl(p, 0.09, 0.15, 4.4, GOLD, 0, 4.1, 0);
  for (const y of [2.6, 4.2, 5.5]) ball(p, 0.17, GOLD, 0, y, 0);
  for (const d of [-1, 1]) {
    box(p, 0.95, 0.09, 0.09, GOLD, d * 0.45, 5.6, 0);
    add(p, geo('scroll', () => new THREE.TorusGeometry(0.3, 0.05, 8, 24, Math.PI * 1.5)), GOLD, d * 0.34, 5.3, 0);
    cyl(p, 0.2, 0.09, 0.26, DARK, d * 0.85, 5.3, 0, 10);
    ball(p, 0.1, '#ffe7a3', d * 0.85, 5.14, 0);
  }
  cyl(p, 0, 0.12, 0.6, GOLD, 0, 6.3, 0, 8);
}
let seed = 5;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function planter(g, x1, z1, x2, z2) {
  const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz), angle = Math.atan2(dx, dz);
  const bed = box(g, 1, 0.35, len, STONE, (x1 + x2) / 2, 0.18, (z1 + z2) / 2);
  bed.rotation.y = angle;
  for (let d = 0.6; d < len - 0.3; d += 0.75) {
    const x = x1 + dx * d / len, z = z1 + dz * d / len;
    for (let i = 0; i < 16; i++)
      ball(g, 0.19, ['#4f8a26', '#679f2e', '#3c741f'][i % 3], x + (rnd() - 0.5) * 0.55, 0.45 + rnd() * 0.45, z + (rnd() - 0.5) * 0.55);
  }
}
function fountain(g) {
  const stadium = (r, a, b) => {                      // rounded pool outline, from z=a to z=b
    const s = new THREE.Shape();
    s.absarc(0, -b + r, r, Math.PI, Math.PI * 2, false);
    s.absarc(0, -a - r, r, 0, Math.PI, false);
    return s;
  };
  const slab = (shape, h, c, y) => add(g, new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 32 }), c, 0, y, 0).rotation.x = -Math.PI / 2;
  const wall = stadium(1.65, 9, 31);
  wall.holes.push(stadium(1.4, 9.25, 30.75));
  slab(wall, 0.75, STONE, 0);
  slab(stadium(1.4, 9.25, 30.75), 0.5, '#2e63a0', 0);
  const post = (x, z) => { cyl(g, 0.05, 0.07, 0.6, STONE, x, 1.02, z, 8); ball(g, 0.09, STONE, x, 1.36, z); };
  for (let z = 10.6; z <= 29.4; z += 0.45) { post(-1.52, z); post(1.52, z); }
  for (const x of [-1.52, 1.52]) box(g, 0.09, 0.09, 19, STONE, x, 1.2, 20);
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI * i / 12;
    post(Math.cos(a) * 1.52, 29.4 + Math.sin(a) * 1.5);
    add(g, geo('carve', () => new THREE.TorusGeometry(0.17, 0.035, 6, 16)), '#8b919b', Math.cos(a) * 1.66, 0.38, 29.35 + Math.sin(a) * 1.66).rotation.y = Math.PI / 2 - a;
  }
  // golden winged bird
  const b = new THREE.Group(); b.position.set(0, 0.5, 27); g.add(b);
  cyl(b, 0.45, 0.6, 0.35, GOLD, 0, 0.17, 0);
  cyl(b, 0.25, 0.42, 1.2, GOLD, 0, 0.9, 0);
  cyl(b, 0.14, 0.2, 0.8, GOLD, 0, 1.8, 0);
  ball(b, 0.24, GOLD, 0, 2.3, 0);
  cyl(b, 0, 0.09, 0.35, GOLD, 0, 2.25, 0.3, 8).rotation.x = Math.PI / 2;
  for (let i = -1; i <= 1; i++) cyl(b, 0, 0.05, 0.4, GOLD, i * 0.13, 2.65, 0, 8);
  for (const s of [-1, 1])
    for (let i = 0; i < 6; i++) {                     // feathers
      const f = ball(b, 0.2, GOLD, s * (0.35 + i * 0.1), 1.05 + i * 0.17, -0.05);
      f.scale.set(0.6, 3.4 - i * 0.28, 0.35); f.rotation.z = -s * (0.15 + i * 0.07);
    }
}

export function createPalace() {
  const g = new THREE.Group(); g.name = 'Palace'; seed = 5;
  box(g, 70, 0.2, 60, '#cfd0d3', 0, -0.11, 14);
  centre(g);
  wing(g, -1); wing(g, 1);
  fountain(g);
  for (const s of [-1, 1]) {
    planter(g, s * 6.2, 9, s * 7.8, 28);
    planter(g, s * 14, 10, s * 24, 17);
    lampPost(g, s * 7.8, 28.8, 1);
    lampPost(g, s * 7, 7.5, 0.95);
    lampPost(g, s * 16, 8.5, 0.95);
  }
  return g;
}
