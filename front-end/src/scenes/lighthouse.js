// Lighthouse model for Three.js. Call lighthouse.userData.update(seconds) each frame to rotate the light.
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cache = {};
const mat = (c) => cache[c] ??= new THREE.MeshStandardMaterial({ color: c, roughness: 0.75 });
function add(g, geo, color, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat(color));
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true;
  g.add(m); return m;
}
const box = (g, w, h, d, c, x, y, z) => add(g, new THREE.BoxGeometry(w, h, d), c, x, y, z);
const cyl = (g, rt, rb, h, c, x, y, z, seg = 32) => add(g, new THREE.CylinderGeometry(rt, rb, h, seg), c, x, y, z);
function ball(g, r, c, x, y, z, sx = 1, sy = 1, sz = 1) {
  const m = add(g, new THREE.SphereGeometry(r, 24, 16), c, x, y, z); m.scale.set(sx, sy, sz); return m;
}
function ring(g, r, t, c, x, y, z, flat = true, arc = Math.PI * 2) {
  const m = add(g, new THREE.TorusGeometry(r, t, 8, 48, arc), c, x, y, z);
  if (flat) m.rotation.x = Math.PI / 2; return m;
}
// smooth tapered limb with rounded ends
function limb(g, a, b, r1, r2, c) {
  const s = V(...a), e = V(...b), d = e.clone().sub(s);
  const m = cyl(g, r2, r1, d.length(), c, 0, 0, 0, 20);
  m.position.copy(s).add(e).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  ball(g, r1, c, ...a); ball(g, r2, c, ...b);
}
function tube(g, pts, r, c) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => V(...p)));
  return add(g, new THREE.TubeGeometry(curve, 48, r, 8), c);
}
function beads(g, pts, n, r, c) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => V(...p)));
  curve.getSpacedPoints(n).forEach(p => ball(g, r, c, p.x, p.y, p.z));
}
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ---------- Lighthouse ---------- */
export function createLighthouse() {
  const g = new THREE.Group(); g.name = 'Lighthouse';
  const red = '#b9432e', white = '#e9e6df', stone = '#8d5a44', dark = '#17181a';
  cyl(g, 7, 7.3, 0.3, '#8a6043', 0, -0.15, 0, 64);
  cyl(g, 2.2, 2.4, 0.4, stone, 0, 0.2, 0);
  const H = 1.2, R = (y) => 1.3 - y * 0.014;
  for (let i = 0; i < 9; i++) {
    const y = 0.4 + i * H;
    cyl(g, R(y + H), R(y), H, i % 2 ? white : red, 0, y + H / 2, 0, 48);
  }
  const top = 0.4 + 9 * H;
  cyl(g, 1.3, 1.17, 0.2, white, 0, top + 0.1, 0);
  cyl(g, 1.25, 1.3, 0.3, white, 0, top + 0.35, 0);
  for (const h of [0.95, 1.35]) ring(g, 1.18, 0.025, dark, 0, top + h, 0);
  for (let i = 0; i < 20; i++) {
    const a = i / 20 * Math.PI * 2;
    cyl(g, 0.025, 0.025, 0.9, dark, Math.cos(a) * 1.18, top + 0.9, Math.sin(a) * 1.18, 6);
  }
  // lamp and rotating beams: call g.userData.update(seconds) every frame
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 16), new THREE.MeshBasicMaterial({ color: '#fff3b0' }));
  lamp.position.y = top + 1.05; g.add(lamp);
  cyl(g, 0.25, 0.35, 0.4, dark, 0, top + 0.6, 0);
  const rotor = new THREE.Group(); rotor.position.y = top + 1.05; g.add(rotor);
  rotor.add(new THREE.PointLight('#ffe9a0', 15, 8));
  const beamMat = new THREE.MeshBasicMaterial({ color: '#fff0a8', transparent: true, opacity: 0.22,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  for (const s of [-1, 1]) {
    const cone = new THREE.ConeGeometry(1.6, 14, 32, 1, true);
    cone.translate(0, -7, 0); cone.rotateZ(s * Math.PI / 2);   // tip at the lamp
    rotor.add(new THREE.Mesh(cone, beamMat));
    const spot = new THREE.SpotLight('#ffe9a0', 600, 40, 0.2, 0.5);
    spot.target.position.set(s * 12, -8, 0);
    rotor.add(spot, spot.target);
  }
  g.userData.update = (t) => { rotor.rotation.y = t * 1.2; };
  for (const y of [4.6, 7, 9.4]) {                       // windows
    box(g, 0.44, 0.74, 0.1, white, 0, y, R(y) - 0.03);
    box(g, 0.34, 0.64, 0.1, dark, 0, y, R(y) - 0.005);
  }
  box(g, 0.8, 1.45, 0.14, red, 0, 1.12, 1.27);
  box(g, 0.62, 1.32, 0.14, dark, 0, 1.08, 1.29);
  for (let i = 0; i < 4; i++) box(g, 1.2 + i * 0.12, 0.13, 0.3, stone, 0, 0.36 - i * 0.12, 2.3 + i * 0.28);
  for (const r of [3.6, 5.2]) ring(g, r, 0.09, '#c9b48c', 0, 0.03, 0);  // garden kerbs
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2 + 0.5;
    tube(g, [[Math.cos(a) * 2.4, 0.04, Math.sin(a) * 2.4], [Math.cos(a) * 5.2, 0.04, Math.sin(a) * 5.2]], 0.07, '#c9b48c');
  }
  for (let i = 0; i < 90; i++) {                         // shore rocks
    const x = -8 + rnd() * 16, z = -7.2 - rnd() * 2.5;
    const m = add(g, new THREE.DodecahedronGeometry(0.2 + rnd() * 0.45), '#3d3a37', x, 0, z);
    m.scale.y = 0.6; m.rotation.set(rnd() * 3, rnd() * 3, 0);
  }
  box(g, 18, 0.2, 8, '#5f8794', 0, -0.35, -11);
  return g;
}
