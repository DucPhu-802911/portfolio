import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { cloud } from './figures.js';
import { foliage, bark as barkArt } from './leaves.js';
import { isCalm, isNarrow, sharpness } from './screen.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
/** A limb along a smooth line, thick at one end and thin at the other, with a slightly uneven bark. */
function limb(pts, r0, r1, color, n = 36, sides = 9) {
  const curve = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(curve, n, 1, sides), p = g.attributes.position, c = new THREE.Color(color), shade = new Float32Array(p.count * 3), o = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i <= n; i++) { curve.getPointAt(i / n, o); const r = r0 + (r1 - r0) * (i / n) ** 0.8; for (let k = 0; k <= sides; k++) { const j = i * (sides + 1) + k, a = k % sides, rough = 1 + 0.1 * Math.sin(a * 2.4 + i * 0.35); q.fromBufferAttribute(p, j).sub(o).multiplyScalar(r * rough).add(o); p.setXYZ(j, q.x, q.y, q.z); const s = a % 2 ? 0.93 : 1.05; shade.set([c.r * s, c.g * s, c.b * s], j * 3); } }
  const uv = g.attributes.uv, long = curve.getLength() * 0.42, round = Math.max(1, Math.round(Math.max(r0, r1) * 7)); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * long, uv.getY(i) * round);
  g.setAttribute('color', new THREE.BufferAttribute(shade, 3)); return g;
}
/** Any other shape in one colour. */
function solid(g, color) { const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
const ball = (r, x, y, z, sx = 1, sy = 1, sz = 1, turn = 0) => new THREE.SphereGeometry(r, 20, 14).scale(sx, sy, sz).rotateZ(turn).translate(x, y, z);

/** The buffalo of the village, asleep on its folded legs, head to the left. */
function buffalo() {
  const skin = '#5a5262', dark = '#453e4c', horn = '#2e2a33', g = [];
  g.push(solid(ball(0.62, 0.35, 0.5, 0, 1.55, 0.86, 0.95), skin), solid(ball(0.46, -0.35, 0.6, 0.02, 1.1, 0.98, 0.95), skin), solid(ball(0.44, 0.95, 0.46, 0, 1, 0.92, 1), skin));
  g.push(limb([V(-0.5, 0.72, 0.05), V(-0.85, 0.74, 0.12), V(-1.08, 0.62, 0.2)], 0.3, 0.22, skin), solid(ball(0.27, -1.1, 0.62, 0.22, 1.15, 0.95, 0.95, 0.25), skin), solid(ball(0.19, -1.36, 0.48, 0.28, 1.1, 0.8, 1.05), '#7b7182'));
  for (const s of [-1, 1]) { g.push(solid(ball(0.03, -1.52, 0.5, 0.28 + s * 0.08), dark), limb([V(-1.0, 0.82, 0.2 + s * 0.12), V(-0.92, 1.02, 0.2 + s * 0.42), V(-0.7, 1.2, 0.2 + s * 0.44), V(-0.55, 1.24, 0.2 + s * 0.26)], 0.075, 0.015, horn, 20), solid(ball(0.13, -0.92, 0.7, 0.2 + s * 0.36, 0.55, 0.45, 1.2), dark)); }
  g.push(limb([V(-1.16, 0.7, 0.46), V(-1.2, 0.66, 0.475), V(-1.25, 0.69, 0.465)], 0.014, 0.014, '#1d1a21', 8));
  g.push(limb([V(-0.35, 0.3, 0.42), V(-0.72, 0.16, 0.56), V(-0.95, 0.09, 0.5)], 0.13, 0.08, dark), limb([V(-0.95, 0.09, 0.5), V(-0.7, 0.07, 0.62), V(-0.42, 0.07, 0.64)], 0.075, 0.07, dark), limb([V(0.98, 0.32, 0.4), V(0.72, 0.14, 0.62), V(0.42, 0.08, 0.66), V(0.18, 0.07, 0.62)], 0.19, 0.075, dark));
  g.push(limb([V(1.34, 0.62, 0), V(1.52, 0.4, 0.12), V(1.42, 0.12, 0.3)], 0.035, 0.022, dark), solid(ball(0.06, 1.4, 0.1, 0.32, 0.8, 1.4, 0.8), horn));
  return g;
}
/** The herd boy with his flute, sitting against the trunk; he looks up to the right. */
function boy() {
  const cloth = '#7a4326', deep = '#5f321c', skin = '#e2a878', hair = '#231a17', g = [];
  g.push(limb([V(0, 0.14, 0), V(-0.03, 0.4, 0.02), V(-0.02, 0.72, 0.03)], 0.25, 0.16, cloth, 16, 14), solid(ball(0.17, -0.02, 0.7, 0.03, 1.25, 0.55, 0.9), cloth));
  g.push(limb([V(0.08, 0.16, 0.08), V(0.42, 0.42, 0.2), V(0.5, 0.46, 0.22)], 0.13, 0.1, deep, 14, 12), limb([V(0.5, 0.47, 0.22), V(0.56, 0.25, 0.26), V(0.6, 0.08, 0.28)], 0.1, 0.075, deep, 14, 12), solid(ball(0.075, 0.68, 0.05, 0.3, 1.6, 0.7, 0.9), skin));
  g.push(limb([V(-0.04, 0.12, 0.14), V(0.28, 0.14, 0.4), V(0.52, 0.1, 0.48)], 0.13, 0.085, deep, 14, 12), solid(ball(0.07, 0.62, 0.08, 0.5, 1.5, 0.7, 0.9), skin));
  g.push(solid(ball(0.24, 0.02, 1.03, 0.06, 0.96, 1, 0.95), skin), solid(ball(0.25, -0.03, 1.1, 0.0, 1, 0.92, 1), hair), limb([V(-0.2, 1.1, 0.16), V(0.06, 1.17, 0.27), V(0.25, 1.15, 0.08)], 0.055, 0.055, '#8f5530', 16), solid(ball(0.08, -0.26, 1.18, -0.02), '#8f5530'));
  g.push(solid(ball(0.026, 0.13, 1.03, 0.275), hair), solid(ball(0.026, 0.0, 1.03, 0.295), hair), solid(ball(0.035, 0.19, 0.96, 0.225, 1, 0.7, 0.5), '#e58a6a'), solid(ball(0.035, -0.07, 0.96, 0.275, 1, 0.7, 0.5), '#e58a6a'));
  g.push(limb([V(0.07, 0.93, 0.29), V(0.34, 0.76, 0.42), V(0.58, 0.61, 0.54)], 0.026, 0.026, '#d9a93e', 8));
  for (const [a, b, c] of [[V(0.15, 0.68, 0.08), V(0.3, 0.52, 0.28), V(0.3, 0.76, 0.42)], [V(-0.17, 0.68, 0.1), V(-0.02, 0.48, 0.38), V(0.46, 0.66, 0.5)]]) g.push(limb([a, b, c], 0.085, 0.055, cloth, 16, 10), solid(ball(0.055, c.x, c.y, c.z), skin));
  return g;
}

// The crown: rounded cushions of leaves, [x, y, z, half width].
const CROWN = [[0.1, 6.35, -0.2, 1.35], [-1.7, 6.0, -0.3, 1.3], [1.9, 5.95, -0.3, 1.3], [-0.8, 5.75, 0.7, 1.15], [1.0, 5.7, 0.75, 1.15], [-3.2, 5.35, -0.2, 1.3], [3.4, 5.3, -0.3, 1.3], [-2.2, 5.05, 0.9, 1.15], [2.4, 5.0, 0.9, 1.15], [0.1, 5.0, 1.15, 1.05], [-4.5, 4.55, 0.0, 1.25], [4.7, 4.5, 0.0, 1.25], [-3.5, 4.35, 1.0, 1.05], [3.6, 4.3, 1.0, 1.05], [-5.3, 3.7, 0.3, 1.05], [5.5, 3.65, 0.3, 1.05], [-4.2, 3.6, 0.9, 0.9], [4.4, 3.55, 0.9, 0.9], [-2.6, 4.5, -1.4, 1.3], [2.7, 4.5, -1.4, 1.3], [0, 5.3, -1.5, 1.6]];

/** The banyan of the village: a trunk braided from old roots, cushions of leaves, hanging roots, a boy and his buffalo in the shade, and four great roots that end above the four columns. */
export function startTree(canvas) {
  const calm = isCalm(), small = isNarrow(), renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); renderer.setClearColor(getComputedStyle(document.documentElement).getPropertyValue('--sky-2').trim()); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, 0.1, 80), time = { value: 0 };
  const light = new THREE.DirectionalLight('#fff0c9', 2.9); light.position.set(-6, 11, 8); light.castShadow = true; Object.assign(light.shadow.camera, { left: -9, right: 9, top: 8, bottom: -6, near: 1, far: 34 }); light.shadow.mapSize.setScalar(small ? 1024 : 2048); light.shadow.normalBias = 0.03; light.shadow.bias = -0.001; scene.add(light, new THREE.HemisphereLight('#eef6ee', '#8a6a3c', 1.7));
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, BARK = ['#937458', '#a38567', '#836347', '#ad9276'], bark = () => BARK[Math.floor(rnd() * 4)];
  const wood = new THREE.MeshLambertMaterial({ vertexColors: true, ...barkArt(rnd), bumpScale: 3 }), plain = new THREE.MeshLambertMaterial({ vertexColors: true }), add = (list, look = wood) => { const m = new THREE.Mesh(mergeGeometries(list), look); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };

  // Trunk: a core, wrapped in strands that swell at the foot, twist once and open into the branches.
  const still = [limb([V(0, -0.3, 0), V(0.05, 1.2, 0), V(-0.05, 2.4, 0), V(0, 3.6, 0)], 0.86, 0.5, '#7d5f43', 30, 16), solid(ball(0.5, 0, 3.58, 0, 1, 1.5, 1), '#7d5f43')];
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, k = 0.85 + rnd() * 0.35, P = (t, y, r) => V(Math.cos(a + t) * r, y, Math.sin(a + t) * r * 0.82); still.push(limb([P(-0.15, -0.12, 1.75 * k), P(0, 0.22, 1.18 * k), P(0.25, 0.9, 0.86), P(0.75, 1.9, 0.7), P(1.2, 2.8, 0.6), P(1.4, 3.6, 0.5), P(1.5, 4.3, 0.34), P(1.6, 5.1, 0.24)], 0.2 + rnd() * 0.1, 0.05, bark(), 50)); }
  // Small roots feeling their way over the ground.
  for (let i = 0; i < 26; i++) { const a = rnd() * Math.PI * 2, far = 2 + rnd() * 1.6, b = a + (rnd() - 0.5) * 0.7, P = (q, r, y) => V(Math.cos(q) * r * 1.15, y, Math.sin(q) * r * 0.72); still.push(limb([P(a, 0.9, 0.4), P(a, 1.5, 0.13), P((a + b) / 2, (1.5 + far) / 2, 0.07), P(b, far, -0.06)], 0.12 + rnd() * 0.06, 0.02, bark(), 26, 7)); }
  // Branches: seven arms, and from the nearest arm a twig to every cushion.
  const arms = [[-3.3, 3.9, 0.1], [3.4, 3.85, 0.1], [-2.0, 4.6, 0.3], [2.1, 4.55, 0.3], [-0.7, 5.0, 0.2], [0.8, 5.0, 0.1], [0, 4.4, -1]].map(([x, y, z]) => V(x, y, z));
  for (const e of arms) { still.push(limb([V(e.x * 0.08, 2.5, e.z * 0.2), V(e.x * 0.34, 3.2 + (e.y - 3.9) * 0.5, e.z * 0.5), V(e.x * 0.7, e.y - 0.3, e.z), e], 0.36, 0.15, bark(), 34, 11)); }
  for (const [x, y, z] of CROWN) { const e = V(x, y - 0.12, z), from = arms.reduce((a, b) => (b.distanceTo(e) + (b.y > e.y ? 1 : 0) < a.distanceTo(e) + (a.y > e.y ? 1 : 0) ? b : a)), mid = from.clone().lerp(e, 0.5); mid.y -= 0.12; still.push(limb([from.clone().lerp(V(0, 3, 0), 0.12), mid, e], 0.14, 0.05, bark(), 18, 7)); for (const s of [-1, 1]) still.push(limb([mid, e.clone().add(V(s * 0.35, -0.02, 0.1)), e.clone().add(V(s * 0.75, 0.12, 0.2))], 0.05, 0.02, bark(), 12, 6)); }
  // Hanging roots: most stop in the air, a few have reached the ground and thickened.
  for (let i = 0; i < 46; i++) { const [x, y, z, r] = CROWN[10 + Math.floor(rnd() * 11)], px = x + (rnd() - 0.5) * r * 1.4, pz = z + (rnd() - 0.5) * 0.7; if (Math.abs(px) < 1.2) continue; const end = y - 0.7 - rnd() * 1.7; still.push(limb([V(px, y, pz), V(px + 0.04, (y + end) / 2, pz), V(px + (rnd() - 0.5) * 0.12, end, pz)], 0.026, 0.009, '#8d7350', 12, 5)); }
  for (const [x, z] of [[-3.75, -0.5], [-2.5, -0.9], [2.3, -1.0], [3.9, -0.6], [-4.7, 0.1]]) still.push(limb([V(x * 0.96, 4.1, z), V(x, 2.4, z), V(x + 0.06, 1, z), V(x, -0.15, z)], 0.07, 0.11, bark(), 28, 7));
  add(still);

  // Under the tree: a low green rise, the buffalo to the right, the boy on a root to the left.
  const turf = new THREE.Mesh(solid(new THREE.SphereGeometry(1, 64, 20).scale(5.1, 0.42, 2.5).translate(0, -0.36, 0), '#56702b'), plain); turf.receiveShadow = true; scene.add(turf);
  const beast = add(buffalo(), plain), child = add(boy(), plain);

  // The crown. A cushion is a handful of uneven lobes, each covered in leafy twigs; the lower and the inner ones stand in the shade.
  const grown = foliage(scene, time, rnd), shady = new THREE.Color(0.17, 0.3, 0.24), sunny = new THREE.Color(1.22, 1.42, 0.95), young = new THREE.Color(1.7, 1.75, 0.85), cores = [];
  for (const [x, y, z, r] of CROWN) {
    const lobes = [[0, 0.05 * r, 0, r * 0.56]]; for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2 + rnd() * 0.5, d = 0.4 + rnd() * 0.36; lobes.push([Math.cos(a) * d * r * 1.12, (rnd() * 0.5 - 0.12 + (0.62 - d) * 0.9) * r, Math.sin(a) * d * r * 0.85, r * (0.27 + rnd() * 0.17)]); }
    cores.push(solid(new THREE.SphereGeometry(1, 18, 12).scale(r * 0.74, r * 0.3, r * 0.55).translate(x, y + 0.02, z), '#2c4a24'));
    for (const [lx, ly, lz, lr] of lobes) for (let i = 0, n = Math.round((small ? 105 : 190) * lr * lr * 4.4); i < n; i++) {
      const u = rnd() * Math.PI * 2, c = -0.55 + rnd() * 1.55, s = Math.sqrt(Math.max(0, 1 - c * c)), o = V(Math.cos(u) * s, c, Math.sin(u) * s), deep = 0.68 + rnd() * 0.32, p = V(lx + o.x * lr * deep, ly + o.y * lr * 0.78 * deep, lz + o.z * lr * deep);
      if (lobes.some(([a, b, e, q]) => q !== lr && Math.hypot(p.x - a, (p.y - b) / 0.78, p.z - e) < q * 0.62)) continue;
      const out = o.clone().multiplyScalar(0.75).add(V(p.x / r, 0.3 + p.y / r, p.z / r)).normalize(), high = Math.min(1, Math.max(0, 0.34 + (p.y / r) * 0.85 + o.y * 0.3 + (deep - 0.85) * 1.5)), tone = shady.clone().lerp(sunny, high * (0.82 + rnd() * 0.18)); if (rnd() < 0.12 * high) tone.lerp(young, 0.6); if (z < -1) tone.multiplyScalar(0.8);
      const dir = V(o.x + (rnd() - 0.5) * 0.9, o.y * 0.45 - 0.28 + (rnd() - 0.5) * 0.6, o.z + (rnd() - 0.5) * 0.9); grown.twig(p.add(V(x, y + 0.05, z)), dir, out, (small ? 0.44 : 0.36) + rnd() * 0.14, tone);
    }
  }
  // Strands of leaves hang from the rim.
  const vines = []; for (let i = 0; i < 19; i++) { const [x, y, z, r] = CROWN[[14, 15, 10, 11, 12, 13, 16, 17, 7, 8][i % 10]], a = 0.3 + rnd() * 2.5, px = x + Math.cos(a) * r * 0.8, pz = z + Math.sin(a) * r * 0.6, long = 0.6 + rnd() * 1.0; vines.push(limb([V(px, y, pz), V(px + 0.03, y - long * 0.5, pz), V(px, y - long, pz)], 0.013, 0.006, '#5c5a30', 8, 4)); for (let t = 0.2; t <= 1.01; t += 0.12) grown.twig(V(px, y - long * t, pz), V((rnd() - 0.5) * 1.1, -1, 0.15 + rnd() * 0.3), V((rnd() - 0.5) * 0.8, 0.4, 1), 0.27 - t * 0.09, shady.clone().lerp(sunny, 0.55 + rnd() * 0.4)); }
  add(vines); const heart = new THREE.Mesh(mergeGeometries(cores), plain); heart.castShadow = true; scene.add(heart);
  // The grass grows in patches, thin and short by the trunk, long at the rim of the rise.
  const rise = (x, z) => { const k = 1 - (x / 5.1) ** 2 - (z / 2.5) ** 2; return k > 0 ? -0.36 + 0.42 * Math.sqrt(k) : null; }, moist = new THREE.Color('#4f8a2c'), sunlit = new THREE.Color('#a3bf48'), straw = new THREE.Color('#c9b963'), patch = (x, z) => 0.5 + 0.25 * Math.sin(x * 1.9 + z * 1.1) + 0.25 * Math.sin(x * 4.3 - z * 3.1 + 1.7);
  for (let i = 0; i < (small ? 9000 : 24000); i++) {
    const a = rnd() * Math.PI * 2, d = rnd() ** 0.46, x = Math.cos(a) * d * 5.06, z = Math.sin(a) * d * 2.47, y = rise(x, z), k = patch(x, z), bare = Math.hypot(x / 1.45, z / 1.15); if (y === null || bare < 0.9 || rnd() > 0.35 + k * 0.75) continue;
    const long = Math.min(1, (bare - 0.8) * 0.9) * (0.6 + k * 0.7) * (0.65 + rnd() * 0.7), tone = moist.clone().lerp(sunlit, k * 0.55 + rnd() * 0.45); if (rnd() < 0.07) tone.lerp(straw, 0.7); grown.blade(V(x, y - 0.015, z), rnd() * Math.PI * 2, 0.07 + long * 0.17, 0.012 + rnd() * 0.012, (rnd() - 0.2) * 0.13 * (0.5 + long), tone);
  }
  // Longer blades lean out over the rim and hide the edge of the ground.
  for (let i = 0; i < (small ? 3200 : 9000); i++) { const a = rnd() * Math.PI * 2, f = -0.5 + rnd() * 0.95, x = Math.cos(a) * Math.cos(f) * 5.1, z = Math.sin(a) * Math.cos(f) * 2.5; grown.blade(V(x, -0.37 + 0.42 * Math.sin(f), z), Math.PI / 2 - a + (rnd() - 0.5) * 1.3, 0.08 + rnd() * 0.13, 0.014 + rnd() * 0.012, 0.06 + rnd() * 0.14, moist.clone().lerp(sunlit, rnd() * 0.85).multiplyScalar(Math.min(1, 0.85 + f * 0.7))); }
  grown.grow();

  // The full moon of the old story, with a little cloud on either side.
  const face = document.createElement('canvas'); face.width = face.height = 512; const c = face.getContext('2d'), wash = c.createRadialGradient(210, 200, 40, 256, 256, 256); wash.addColorStop(0, '#fff0b4'); wash.addColorStop(0.75, '#fbdc7c'); wash.addColorStop(1, '#f3c654'); c.fillStyle = wash; c.beginPath(); c.arc(256, 256, 254, 0, 7); c.fill(); c.fillStyle = 'rgba(226, 170, 52, .2)'; for (const [x, y, r] of [[150, 150, 46], [330, 110, 30], [390, 230, 54], [120, 320, 62], [260, 400, 40], [235, 235, 24], [360, 370, 28]]) { c.beginPath(); c.ellipse(x, y, r, r * 0.82, 0.4, 0, 7); c.fill(); }
  const map = new THREE.CanvasTexture(face); map.colorSpace = THREE.SRGBColorSpace; const moon = new THREE.Mesh(new THREE.CircleGeometry(1, 96), new THREE.MeshBasicMaterial({ map, transparent: true })); scene.add(moon);
  const puffs = [cloud('#ffffff', '#8fb9ab', 1), cloud('#ffffff', '#8fb9ab', -1)]; for (const x of puffs) scene.add(x);

  let great = null, geos = [], shown = 0, w = 1, h = 1, seen = false, frame = 0, built = 0, reach = 6;
  /** The four roots, from the foot of the trunk over the edge of the rise and down to the four columns. */
  function root(half) {
    if (great) { scene.remove(great); geos.forEach((g) => g.dispose()); } great = new THREE.Group(); geos = []; seed = 99;
    for (const k of [-0.75, -0.25, 0.25, 0.75]) for (let i = 0; i < 5; i++) { const x = k * half, j = (i - 2) * 0.1, side = Math.sign(k), outer = Math.abs(k) > 0.5, z = outer ? 0.75 : 1.75, g = limb([V(side * (outer ? 0.75 : 0.3) + j, 0.95 - i * 0.1, outer ? 0.35 : 0.72), V(x * (outer ? 0.3 : 0.55) + j, 0.26 - i * 0.03, z * 0.8 + j), V(x * (outer ? 0.62 : 0.84) + j * 0.6, 0.12 + (i % 2) * 0.05, z + 0.25 + j), V(x * 0.94 + j * 0.8, -0.12 + j * 0.3, z + 0.45), V(x + j * 0.8, -0.75, z + 0.42), V(x + j * 0.5, -2.2, z + 0.3)], [0.17, 0.15, 0.13, 0.1, 0.08][i], [0.1, 0.09, 0.08, 0.06, 0.05][i], bark(), 60, 9); geos.push(g); const m = new THREE.Mesh(g, wood); m.castShadow = m.receiveShadow = true; great.add(m); }
    scene.add(great); const inner = half * 0.25, bx = Math.min(half * 0.53, 3.75); beast.position.set(bx, 0, Math.min(1.45, 1.1 + inner * 0.1)); beast.scale.setScalar(0.92); beast.rotation.y = -0.18; child.position.set(-Math.min(half * 0.3, 1.95), 0.06, 1.2); child.scale.setScalar(1.12); child.rotation.y = 0.15; renderer.shadowMap.needsUpdate = true;
  }
  function loop() {
    frame = 0; if (!seen) return; const b = canvas.getBoundingClientRect(), goal = calm ? 1 : Math.min(1, Math.max(0.2, (innerHeight * 1.12 - b.top) / b.height)); shown = calm ? 1 : shown + (Math.max(goal, shown) - shown) * 0.08; if (!calm) { time.value = performance.now() / 1000; frame = requestAnimationFrame(loop); }
    for (const g of geos) g.setDrawRange(0, Math.floor((g.index.count / 6) * shown) * 6); const t = time.value; beast.scale.y = 0.92 * (1 + Math.sin(t * 1.3) * 0.008); puffs[0].position.x = -reach + Math.sin(t * 0.13) * 0.25; puffs[1].position.x = reach * 0.9 + Math.sin(t * 0.11 + 2) * 0.25; renderer.render(scene, camera);
  }
  const wake = () => { if (!frame) frame = requestAnimationFrame(loop); };
  function size() {
    if (!canvas.clientWidth) return; w = canvas.clientWidth; h = canvas.clientHeight; renderer.setPixelRatio(sharpness()); renderer.setSize(w, h, false); camera.aspect = w / h;
    const T = Math.tan(THREE.MathUtils.degToRad(14)), far = Math.max(16.6, 6.7 / (T * camera.aspect)), y = -0.95 + T * far; camera.position.set(0, y + 1.5, far); camera.lookAt(0, y, 0); camera.updateProjectionMatrix();
    const half = T * (far - 1.2) * camera.aspect; reach = Math.min(half * 0.8, 7.4); moon.position.set(-Math.min(3.1, half * 0.4), 3.35, -4.5); moon.scale.setScalar(3.7); moon.quaternion.copy(camera.quaternion); puffs[0].position.set(-reach, 2.1, -3.6); puffs[0].scale.set(2.9, 2.9, 1); puffs[1].position.set(reach * 0.9, 2.5, -3.8); puffs[1].scale.set(-2.5, 2.5, 1);
    if (Math.abs(half - built) > 0.05) { built = half; root(half); } wake();
  }
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) size(); }, { rootMargin: '10%' }).observe(canvas); addEventListener('resize', size); addEventListener('scroll', wake, { passive: true });
}
