// Animated coastal hero scene. Usage: const stop = mountHero(document.querySelector('#hero'));
import * as THREE from 'three';

const F = 1000, H = 30, PITCH = Math.atan(270 / F);        // camera matched to the photo (1080 x 800)

export function mountHero(el) {
  let seed = 9;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const col = (c) => new THREE.Color(c);

  // pixel in the photo -> world point on the plane y = level
  function onGround(px, py, level = 0) {
    const d = new THREE.Vector3((px - 540) / F, -(py - 400) / F, -1).applyAxisAngle(new THREE.Vector3(1, 0, 0), -PITCH);
    return d.multiplyScalar((level - H) / d.y).add(new THREE.Vector3(0, H, 0));
  }
  const coast = [[1300,760],[1080,690],[960,660],[860,640],[720,605],[600,575],[500,548],[420,525],[350,500],[300,470],
    [240,430],[170,390],[120,355],[130,330],[180,310],[260,295],[330,280],[400,262],[440,240],[500,225],[580,212],[700,203],[850,198],[950,190],[1070,182]]
    .map(p => { const w = onGround(...p); return [w.x, w.z]; });
  const land = [...coast, [700, -850], [900, -1300], [-900, -1300], [-900, 80], [300, 80]];

  // signed distance to the shore: positive on land, negative at sea
  function shore(x, z) {
    let best = 1e9, inside = false;
    for (let i = 0, j = land.length - 1; i < land.length; j = i++) {
      const [ax, az] = land[j], [bx, bz] = land[i];
      if ((bz > z) !== (az > z) && x < (ax - bx) * (z - bz) / (az - bz) + bx) inside = !inside;
      const dx = bx - ax, dz = bz - az;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
      best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
    }
    return inside ? best : -best;
  }
  const noise = (x, z) => Math.sin(x * 0.047 + z * 0.031) * Math.sin(z * 0.053 - x * 0.019) + 0.5 * Math.sin(x * 0.13 + 2) * Math.sin(z * 0.11);
  const hills = [[-110,-520,70,95,110], [-255,-500,66,110,100], [-30,-540,40,95,90], [140,-900,72,120,110], [-420,-650,60,160,160]];
  const sandWidth = (z) => 7 + Math.min(10, -z * 0.02);
  function height(x, z, s) {
    if (s < 0) return Math.max(-3, s * 0.3);
    const w = sandWidth(z), inland = Math.max(0, s - w);
    let h = Math.min(s, w) * 0.05 + Math.min(inland * 0.08, 2);
    const fade = Math.min(1, inland / 50);
    for (const [cx, cz, hh, sx, sz] of hills)
      h += fade * hh * Math.exp(-(((x - cx) / sx) ** 2 + ((z - cz) / sz) ** 2) * 1.3) * (1 + noise(x * 2, z * 2) * 0.05);
    return h;
  }

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  el.appendChild(renderer.domElement);
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%';
  const scene = new THREE.Scene();
  const haze = col('#a9bdb4');
  scene.background = haze;
  scene.fog = new THREE.Fog(haze, 250, 1700);
  const camera = new THREE.PerspectiveCamera(40, 1, 1, 4000);
  const sun = new THREE.DirectionalLight('#ffdfae', 2.4);
  sun.position.set(60, 70, 40);
  scene.add(sun, new THREE.HemisphereLight('#cfe4ee', '#4a4a2c', 1.1));

  // grid that is fine near the camera and coarse far away
  const NX = 360, NZ = 360, pos = [], dist = [], colors = [], idx = [];
  for (let j = 0; j <= NZ; j++) {
    const z = 40 - 1400 * (j / NZ) ** 1.7;
    for (let i = 0; i <= NX; i++) {
      const x = (i / NX * 2 - 1) * (130 + Math.max(0, -z) * 0.95);
      const s = shore(x, z), h = height(x, z, s), n = noise(x * 3, z * 3);
      pos.push(x, h, z); dist.push(s);
      let c;
      if (s < 2.5) c = col('#8d7050');
      else if (s < sandWidth(z)) c = col('#cf9d5c').lerp(col('#e0b477'), rnd() * 0.6);
      else {
        c = col(z > -130 ? '#77502f' : '#3f5f2c').lerp(col('#587333'), Math.max(0, n));
        if (h > 8 && noise(x * 1.4 + 40, z * 1.7) > 0.55) c = col('#a1563a');        // red soil
        if (Math.abs(h - 46 - noise(x, z) * 9) < 2.2 && x > -200 && x < -40) c = col('#a8603f'); // hill road
      }
      colors.push(c.r, c.g, c.b);
      if (i < NX && j < NZ) {
        const a = j * (NX + 1) + i, b = a + NX + 1;
        idx.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
  }
  const terrain = new THREE.BufferGeometry();
  terrain.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  terrain.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  terrain.setIndex(idx); terrain.computeVertexNormals();
  scene.add(new THREE.Mesh(terrain, new THREE.MeshLambertMaterial({ vertexColors: true })));

  // sea, with foam lines that roll towards the shore
  const water = new THREE.BufferGeometry();
  const flat = pos.slice(); for (let i = 1; i < flat.length; i += 3) flat[i] = 0;
  water.setAttribute('position', new THREE.Float32BufferAttribute(flat, 3));
  water.setAttribute('aDist', new THREE.Float32BufferAttribute(dist, 1));
  water.setIndex(idx);
  const sea = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { t: { value: 0 }, haze: { value: haze.clone() } },
    vertexShader: `attribute float aDist; varying float d; varying vec3 p;
      void main(){ d = -aDist; p = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position + vec3(0., .05, 0.), 1.); }`,
    fragmentShader: `uniform float t; uniform vec3 haze; varying float d; varying vec3 p;
      float h(vec2 v){ return fract(sin(dot(v, vec2(127.1,311.7))) * 43758.5453); }
      float n(vec2 v){ vec2 i = floor(v), f = fract(v); f = f*f*(3.-2.*f);
        return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+1.), f.x), f.y); }
      void main(){
        if (d < -2.5) discard;
        vec3 c = mix(vec3(.30,.52,.42), vec3(.03,.24,.23), smoothstep(4., 70., d));
        c = mix(c, vec3(.10,.30,.34), smoothstep(150., 600., d));
        c *= .86 + .28 * n(p.xz * vec2(.05,.22) + vec2(t*.1, t*.35));
        c += .07 * (n(p.xz * .8 + t*.6) - .5);
        float wob = n(p.xz * .09) * 7.;
        float band = pow(.5 + .5 * sin((d + wob) * .42 + t * 1.3), 9.) * (1. - smoothstep(14., 46., d));
        float edge = 1. - smoothstep(0., 5., d + 2.5 * sin(t * .9 + p.x * .1));
        float caps = smoothstep(.76, .9, n(p.xz * vec2(.025,.12) + t*.12)) * (1. - smoothstep(30., 110., d));
        float foam = clamp((max(band, caps) * 1.4 + edge) * (.35 + n(p.xz * 1.1 + t*.3)), 0., 1.);
        c = mix(c, vec3(.88,.91,.87), foam);
        c = mix(c, haze, smoothstep(250., 1700., length(p - cameraPosition)));
        gl_FragColor = vec4(c, smoothstep(-2.5, .5, d));
        #include <colorspace_fragment>
      }`,
  });
  scene.add(new THREE.Mesh(water, sea));

  // trees (instanced for speed)
  const leafGeo = new THREE.IcosahedronGeometry(1, 1), lp = leafGeo.attributes.position;
  for (let i = 0; i < lp.count; i++) {                      // ragged outline
    const v = new THREE.Vector3().fromBufferAttribute(lp, i);
    v.multiplyScalar(1 + 0.3 * Math.sin(v.x * 9 + v.y * 7) * Math.sin(v.z * 8));
    lp.setXYZ(i, v.x, v.y, v.z);
  }
  leafGeo.computeVertexNormals();
  const trees = [], dummy = new THREE.Object3D();
  const tree = (x, y, z, sx, sy, shade) => trees.push([x, y, z, sx, sy, shade]);
  const greens = ['#23431c', '#2f5422', '#3d6428', '#4c7030', '#1c3717'];
  const house = onGround(805, 730, 1);
  for (let tries = 0; trees.length < 14000 && tries < 60000; tries++) {
    const z = -130 - 800 * rnd() ** 1.5, x = -(330 + -z * 0.5) + rnd() * (460 + -z);
    const s = shore(x, z);
    if (s < sandWidth(z) + 3) continue;
    const h = height(x, z, s);
    if (h > 30 && rnd() < 0.55) continue;
    const r = 1.3 + rnd() * 1.6;
    tree(x, h + r * 0.6, z, r, r, greens[Math.floor(rnd() * 5)]);
  }
  for (let i = 0; i < 2600; i++) {                          // greenery at the left edge of wide screens
    const z = -35 - rnd() * 150, x = z * 0.4 - rnd() * 130, s = shore(x, z);
    if (s < sandWidth(z) + 3) continue;
    const r = 1 + rnd() * 1.5;
    tree(x, height(x, z, s) + r * 0.5, z, r, r, greens[Math.floor(rnd() * 5)]);
  }
  // foreground tree clumps, placed by their position in the photo
  for (const [px, py, size] of [[330,650,5],[420,640,6],[480,650,6],[540,665,4],[400,720,6],[470,760,7],[540,750,5],[330,740,6],
    [270,690,6],[680,665,4],[655,710,4],[700,760,5],[760,780,5],[840,785,6],[910,690,5],[900,740,5],[990,755,5],[1060,780,5],[180,640,6],[80,600,7]]) {
    const c = onGround(px, py, 4);
    for (let i = 0; i < 150; i++) {
      const a = rnd() * 6.28, b = Math.acos(rnd() * 2 - 1), r = Math.cbrt(rnd()) * size * 0.8;
      const q = 0.35 + rnd() * 0.45;
      tree(c.x + Math.cos(a) * Math.sin(b) * r, c.y + Math.cos(b) * r * 0.75, c.z + Math.sin(a) * Math.sin(b) * r, q, q * 0.8, greens[Math.floor(rnd() * 5)]);
    }
  }
  const forest = new THREE.InstancedMesh(leafGeo, new THREE.MeshLambertMaterial(), trees.length);
  trees.forEach(([x, y, z, sx, sy, shade], i) => {
    dummy.position.set(x, y, z); dummy.scale.set(sx, sy, sx); dummy.rotation.set(rnd(), rnd() * 6, 0); dummy.updateMatrix();
    forest.setMatrixAt(i, dummy.matrix); forest.setColorAt(i, col(shade));
  });
  scene.add(forest);

  const mat = (c) => new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide });
  const add = (geo, c, x, y, z, parent = scene) => { const m = new THREE.Mesh(geo, mat(c)); m.position.set(x, y, z); parent.add(m); return m; };
  const box = (w, h, d, c, x, y, z, p) => add(new THREE.BoxGeometry(w, h, d), c, x, y, z, p);

  // house with red tiled roof
  const hg = new THREE.Group(); hg.position.set(house.x, 1, house.z); hg.rotation.y = -0.35; scene.add(hg);
  box(7, 4, 5, '#d8b98c', 0, 2, 0, hg); box(6.4, 3.6, 4.6, '#c58a62', 0, 5.8, 0, hg);
  add(new THREE.ConeGeometry(1, 2.4, 4), '#c8481f', 0, 8.8, 0, hg).rotation.y = Math.PI / 4;
  hg.children.at(-1).scale.set(5.6, 1, 4.4);
  box(8, 0.3, 6, '#eee3cc', 0, 4, 0.2, hg); box(8, 0.8, 0.15, '#8a3f2a', 0, 4.6, 3.2, hg);
  for (const x of [-2, 0, 2]) { box(1.1, 1.6, 0.1, '#33251f', x, 5.8, 2.33, hg); box(1.1, 2, 0.1, '#33251f', x, 1.6, 2.53, hg); }

  // tall palmyra palm
  const base = onGround(483, 590, 1), top = base.distanceTo(new THREE.Vector3(0, H, 0)) * 118 / F;
  add(new THREE.CylinderGeometry(0.22, 0.4, top, 10), '#2c2418', base.x, 1 + top / 2, base.z);
  const crown = new THREE.Group(); crown.position.set(base.x, 1 + top, base.z); scene.add(crown);
  const blade = new THREE.ConeGeometry(0.35, 3, 4); blade.translate(0, 1.5, 0);
  for (let i = 0; i < 80; i++) {
    const m = add(blade, i % 3 ? '#1d3316' : '#35501f', 0, 0, 0, crown);
    m.rotation.set(rnd() * 2.6 - 1.3, rnd() * 6.28, rnd() * 2.6 - 1.3);
    m.scale.z = 0.2;
  }
  // lamp posts, people, beach stall
  for (const [px, py, len] of [[430,585,70],[712,668,95]]) {
    const p = onGround(px, py, 1), h = p.distanceTo(new THREE.Vector3(0, H, 0)) * len / F;
    add(new THREE.CylinderGeometry(0.1, 0.14, h, 8), '#d8dad6', p.x, 1 + h / 2, p.z);
    box(1, 0.2, 0.4, '#eeeeee', p.x, 1 + h, p.z);
  }
  for (const [px, py, c] of [[322,582,'#222'],[334,582,'#7a2b20'],[350,579,'#eee'],[395,577,'#ddd'],[472,560,'#111'],[1050,676,'#2a5da8'],[1076,681,'#b8362a']]) {
    const p = onGround(px, py, 0.5);
    add(new THREE.CapsuleGeometry(0.28, 0.9, 4, 8), c, p.x, p.y + 0.8, p.z);
    add(new THREE.SphereGeometry(0.22, 8, 8), '#6b4630', p.x, p.y + 1.7, p.z);
  }
  const stall = onGround(704, 700, 3);
  box(2.6, 2, 0.2, '#2d8fa8', stall.x, stall.y, stall.z);

  // large leaves in the lower left corner; they sway
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.bezierCurveTo(0.45, 0.5, 0.4, 1.6, 0, 2.4); s.bezierCurveTo(-0.4, 1.6, -0.45, 0.5, 0, 0);
  const leaf = new THREE.ShapeGeometry(s, 12), leaves = [];
  const atDepth = (px, py, d) => new THREE.Vector3((px - 540) / F * d, -(py - 400) / F * d, -d)
    .applyAxisAngle(new THREE.Vector3(1, 0, 0), -PITCH).add(new THREE.Vector3(0, H, 0));
  for (let i = 0; i < 170; i++) {
    const py = 440 + rnd() * 390, px = -40 + rnd() * Math.min(330, (py - 380) * 1.1), d = 22 + rnd() * 7;
    const g = new THREE.Group(); g.position.copy(atDepth(px, py, d)); g.rotation.set(-0.5 + rnd(), rnd() - 0.5, rnd() * 6.28);
    g.scale.setScalar(0.6 + rnd() * 0.45); scene.add(g);
    add(leaf, ['#16330f', '#254a14', '#3d6b1c', '#10240b'][i % 4], 0, 0, 0, g);
    box(0.04, 2.1, 0.02, '#6f9a35', 0, 1.1, 0.02, g);
    leaves.push([g, g.rotation.z, rnd() * 6]);
  }

  // fit the container
  function resize() {
    const w = el.clientWidth, h = el.clientHeight, a = w / h;
    renderer.setSize(w, h, false);
    camera.aspect = a;
    camera.fov = 2 * Math.atan(400 / F) * 180 / Math.PI;   // same height on any screen, wider shows more
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize); ro.observe(el); resize();
  let mx = 0, my = 0;
  const move = (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; };
  addEventListener('pointermove', move);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  camera.position.set(0, H, 0); camera.rotation.set(-PITCH, 0, 0);
  renderer.setAnimationLoop((ms) => {
    const t = calm ? 4 : ms / 1000;
    sea.uniforms.t.value = t;
    camera.position.x += (mx * 4 - camera.position.x) * 0.04;
    camera.position.y += (H - my * 2 - camera.position.y) * 0.04;
    for (const [g, z, p] of leaves) g.rotation.z = z + Math.sin(t * 1.2 + p) * 0.05;
    crown.rotation.z = Math.sin(t * 0.9) * 0.04;
    renderer.render(scene, camera);
  });
  return () => { renderer.setAnimationLoop(null); ro.disconnect(); removeEventListener('pointermove', move); renderer.dispose(); renderer.domElement.remove(); };
}
