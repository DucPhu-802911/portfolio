import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** Tufts of rice swaying in the wind. plants: [x, y, z, colour?]; rnd gives each its turn and size. */
export function paddy(plants, time, rnd, size = 1) {
  const blades = [], shade = [], root = new THREE.Color('#7f8a35'), tip = new THREE.Color('#ffc94a');
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, c = Math.cos(a), d = Math.sin(a), o = 0.34 + (i % 3) * 0.14; blades.push(-d * 0.07, 0, c * 0.07, d * 0.07, 0, -c * 0.07, c * o, 1 - (i % 3) * 0.14, d * o); shade.push(...root.toArray(), ...root.toArray(), ...tip.toArray()); }
  const tuft = new THREE.BufferGeometry(); tuft.setAttribute('position', new THREE.Float32BufferAttribute(blades, 3)); tuft.setAttribute('color', new THREE.Float32BufferAttribute(shade, 3));
  const cloth = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  cloth.onBeforeCompile = (s) => { s.uniforms.uTime = time; s.vertexShader = `uniform float uTime;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 p0 = instanceMatrix[3].xyz; float gust = sin(uTime * 1.5 - p0.x * 0.9 + p0.z * 0.5) + 0.5 * sin(uTime * 2.7 - p0.x * 2.1); transformed.x += (gust * 0.2 + 0.12) * position.y * position.y;'); };
  const rice = new THREE.InstancedMesh(tuft, cloth, plants.length), m = new THREE.Matrix4(), tone = new THREE.Color(), p = new THREE.Vector3(), k = new THREE.Vector3(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  plants.forEach(([x, y, z, hue], i) => { const s = (0.13 + rnd() * 0.055) * size; rice.setMatrixAt(i, m.compose(p.set(x, y, z), q.setFromAxisAngle(up, rnd() * 6.28), k.set(s, s * 1.15, s))); rice.setColorAt(i, hue ? tone.copy(hue).multiplyScalar(0.82 + rnd() * 0.36) : tone.setScalar(0.82 + rnd() * 0.36)); });
  return rice;
}

/** A hamlet for the terraces at dusk: ripe rice, stilt houses with their lamps lit, a clay road, areca palms, bamboo, people in palm-leaf hats, a buffalo and a watch hut on the ridge. */
export function village(scene, { ground, level, layout, calm }) {
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const solid = [], lit = [], X = V(1, 0, 0), Y = V(0, 1, 0);
  /** Adds a shape in one colour to the hamlet; everything is drawn as two meshes in the end. */
  function put(g, color, m, list = solid) {
    const k = g.index ? g.toNonIndexed() : g, c = new THREE.Color(color), n = k.attributes.position.count; k.deleteAttribute('uv');
    k.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).map((_, i) => [c.r, c.g, c.b][i % 3]), 3)); list.push(k.applyMatrix4(m));
  }
  const at = (x, y, z, turn = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(Y, turn), V(s, s, s));
  const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
  const rod = (a, b, r, r2 = r, n = 6) => { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r2, r, d.length(), n); return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, d.normalize())).translate(...a.clone().add(b).multiplyScalar(0.5).toArray()); };
  /** A thatched roof: eaves w by d, a ridge of length r, height h. */
  function roof(w, d, r, h, y) {
    const p = [[-w / 2, 0, d / 2], [w / 2, 0, d / 2], [w / 2, 0, -d / 2], [-w / 2, 0, -d / 2], [-r / 2, h, 0], [r / 2, h, 0]], f = [[0, 1, 5], [0, 5, 4], [1, 2, 5], [2, 3, 4], [2, 4, 5], [3, 0, 4], [0, 2, 1], [0, 3, 2]];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(f.flat().flatMap((i) => p[i]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(f.length * 6), 2)); g.computeVertexNormals(); return g.translate(0, y, 0);
  }
  const wood = '#4a3220', dark = '#2f2115', thatch = '#a8743a', thatch2 = '#7f5327', lamp = '#ffd27a';

  function house(x, z, turn, s) {
    const m = at(x, ground(x, z), z, turn, s);
    for (const a of [-0.5, -0.17, 0.17, 0.5]) for (const b of [-0.27, 0.27]) put(rod(V(a, -1, b), V(a, 0.36, b), 0.025), dark, m);
    put(box(1.2, 0.05, 0.82, 0, 0.36, 0.04), wood, m); put(box(1.02, 0.36, 0.56, 0, 0.56, -0.03), '#6e4a2b', m);
    put(roof(1.5, 1.06, 0.8, 0.52, 0.71), thatch, m); put(box(0.86, 0.05, 0.07, 0, 1.23, 0), thatch2, m); put(box(1.5, 0.04, 1.06, 0, 0.7, 0), thatch2, m);
    for (const a of [-0.31, 0.31]) put(box(0.2, 0.17, 0.02, a, 0.57, 0.255), lamp, m, lit); put(box(0.17, 0.29, 0.02, 0, 0.53, 0.255), '#ffbf5c', m, lit);
    put(box(1.18, 0.02, 0.02, 0, 0.5, 0.44), wood, m); for (let i = 0; i < 7; i++) if (i !== 3) put(box(0.018, 0.13, 0.018, (i / 6 - 0.5) * 1.16, 0.43, 0.44), wood, m);
    for (const a of [-0.09, 0.09]) put(rod(V(a, -0.25, 0.86), V(a, 0.38, 0.45), 0.014), wood, m); for (let i = 0; i < 6; i++) put(box(0.18, 0.016, 0.03, 0, -0.14 + i * 0.09, 0.79 - i * 0.0585), wood, m);
  }
  function hut(x, z, turn, s) {
    const m = at(x, ground(x, z), z, turn, s);
    for (const a of [-1, 1]) for (const b of [-1, 1]) { put(rod(V(a * 0.34, -0.8, b * 0.3), V(a * 0.24, 1.42, b * 0.21), 0.024), dark, m); }
    for (const b of [-0.29, 0.29]) { put(rod(V(-0.32, 0.1, b), V(0.27, 0.72, b * 0.88), 0.012), wood, m); put(rod(V(0.32, 0.1, b), V(-0.27, 0.72, b * 0.88), 0.012), wood, m); }
    put(box(0.74, 0.045, 0.66, 0, 0.78, 0), wood, m); for (const b of [-0.31, 0.31]) put(box(0.72, 0.022, 0.022, 0, 0.98, b), wood, m); for (const a of [-0.35, 0.35]) put(box(0.022, 0.022, 0.62, a, 0.98, 0), wood, m);
    put(roof(1.12, 0.98, 0.16, 0.5, 1.36), thatch, m); put(box(1.12, 0.035, 0.98, 0, 1.355, 0), thatch2, m); put(new THREE.SphereGeometry(0.055, 10, 8).translate(0.1, 1.2, 0.2), lamp, m, lit);
    for (const a of [-0.08, 0.08]) put(rod(V(a, -0.3, 0.78), V(a, 0.98, 0.34), 0.012), wood, m); for (let i = 0; i < 9; i++) put(box(0.16, 0.014, 0.02, 0, -0.16 + i * 0.12, 0.73 - i * 0.041), wood, m);
    person(m, 0.02, 0.8, 0.05, 0.4);
  }
  function person(m, x, y, z, s, bend = 0) {
    const n = m.clone().multiply(at(x, y, z, 0, s)), lean = new THREE.Matrix4().makeRotationX(bend), b = n.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.4, 0)).multiply(lean);
    for (const a of [-0.07, 0.07]) put(rod(V(a, 0, 0), V(a * 0.8, 0.42, 0), 0.045), '#2c2a2b', n);
    put(new THREE.CylinderGeometry(0.1, 0.14, 0.42, 8).translate(0, 0.21, 0), '#6b2f22', b); for (const a of [-1, 1]) put(rod(V(a * 0.12, 0.38, 0), V(a * 0.13, 0.08, 0.13), 0.035), '#6b2f22', b);
    put(new THREE.SphereGeometry(0.085, 10, 8).translate(0, 0.52, 0), '#b97a4d', b); put(new THREE.ConeGeometry(0.25, 0.17, 18).translate(0, 0.62, 0), '#f3dfae', b);
  }
  function buffalo(x, z, turn, s) {
    const m = at(x, ground(x, z), z, turn, s), skin = '#3b3432';
    put(new THREE.SphereGeometry(0.3, 14, 10).scale(1.5, 0.92, 0.82).translate(0, 0.58, 0), skin, m); put(new THREE.SphereGeometry(0.2, 12, 9).scale(1, 1.05, 0.9).translate(0.34, 0.68, 0), skin, m);
    put(rod(V(0.4, 0.64, 0), V(0.68, 0.6, 0), 0.13, 0.1, 9), skin, m); put(new THREE.SphereGeometry(0.115, 12, 9).scale(1.5, 0.9, 0.85).translate(0.75, 0.54, 0), skin, m);
    for (const b of [-1, 1]) { for (const a of [-0.28, 0.3]) put(rod(V(a, 0, b * 0.13), V(a, 0.5, b * 0.14), 0.045, 0.07), skin, m); put(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(0.66, 0.64, b * 0.07), V(0.62, 0.72, b * 0.34), V(0.42, 0.92, b * 0.28)), 10, 0.022, 6), '#d9c7a0', m); put(new THREE.SphereGeometry(0.05, 8, 6).scale(0.6, 0.6, 1.4).translate(0.62, 0.58, b * 0.14), skin, m); }
    put(rod(V(-0.43, 0.68, 0), V(-0.5, 0.25, 0.03), 0.014), skin, m);
  }
  function areca(x, z, tall, s) {
    const lean = (rnd() - 0.5) * 0.16, top = V(lean, tall, 0), m = at(x, ground(x, z), z, rnd() * 6, s); put(rod(V(0, -0.3, 0), top, 0.03, 0.02, 7), '#7b6748', m); put(rod(top, V(lean, tall + 0.16, 0), 0.03, 0.02, 7), '#7f9440', m);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + rnd() * 0.4, up = 0.1 + rnd() * 0.2, c = Math.cos(a), d = Math.sin(a), pts = [0, 0.33, 0.66, 1].map((t) => V(lean + c * t * 0.5, tall + 0.14 + up * Math.sin(t * 2.6) * 1.3 - t * t * 0.2, d * t * 0.5)), wide = [0.02, 0.085, 0.075, 0.005], p = [];
      for (let k = 0; k < 3; k++) { const L = (q, w, e) => [q.x - d * w * e, q.y - Math.abs(w) * 0.45, q.z + c * w * e], M = (q) => [q.x, q.y, q.z]; for (const e of [1, -1]) p.push(...M(pts[k]), ...L(pts[k], wide[k], e), ...M(pts[k + 1]), ...L(pts[k], wide[k], e), ...L(pts[k + 1], wide[k + 1], e), ...M(pts[k + 1])); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2)); g.computeVertexNormals(); put(g, i % 2 ? '#4e6b2c' : '#62802f', m); }
  }
  function bamboo(x, z, s) {
    const m = at(x, ground(x, z), z, rnd() * 6, s);
    for (let i = 0; i < 13; i++) { const a = rnd() * 6.28, r = rnd() * 0.16, out = 0.25 + rnd() * 0.5, tall = 1.2 + rnd() * 0.7, c = Math.cos(a), d = Math.sin(a), curve = new THREE.QuadraticBezierCurve3(V(c * r, -0.3, d * r), V(c * (r + 0.06), tall * 0.75, d * (r + 0.06)), V(c * (r + out), tall, d * (r + out)));
      put(new THREE.TubeGeometry(curve, 8, 0.013, 5), i % 3 ? '#6d7f35' : '#8c8d3c', m);
      for (let k = 0; k < 15; k++) { const q = curve.getPoint(0.42 + rnd() * 0.58), leaf = new THREE.ConeGeometry(0.022, 0.2 + rnd() * 0.1, 3).scale(1, 1, 0.3).rotateZ(Math.PI * (0.65 + rnd() * 0.7)).rotateY(rnd() * 6.28); put(leaf.translate(q.x + (rnd() - 0.5) * 0.16, q.y + (rnd() - 0.5) * 0.12, q.z + (rnd() - 0.5) * 0.16), ['#4d6a2c', '#5f7a2f', '#7d8c36'][k % 3], m); } }
  }

  for (const h of layout.houses) house(...h); hut(...layout.hut); for (const a of layout.areca) areca(...a); for (const b of layout.bamboo) bamboo(...b); buffalo(...layout.buffalo);
  for (const [x, z, turn, s, bend] of layout.people) person(at(x, ground(x, z), z, turn), 0, 0, 0, s, bend);

  // The clay road: short flags laid on each terrace, so it climbs the walls as steps.
  const roads = layout.roads.map((r) => new THREE.CatmullRomCurve3(r.map(([x, z]) => V(x, 0, z)))), spots = [];
  for (const road of roads) { const n = Math.round(road.getLength() / 0.085); for (let i = 0; i <= n; i++) { const p = road.getPointAt(i / n), t = road.getTangentAt(i / n), y = ground(p.x, p.z); spots.push(p); put(box(0.27 + rnd() * 0.05, 0.05, 0.1, 0, 0, 0), i % 3 ? '#b4683a' : '#a55c32', at(p.x, y + 0.012, p.z, Math.atan2(t.x, t.z))); } }

  const mesh = new THREE.Mesh(mergeGeometries(solid), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), glow = new THREE.Mesh(mergeGeometries(lit), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }));
  mesh.castShadow = true; scene.add(mesh, glow);

  // Ripe rice on the wider terraces, in rows, never on a wall, a road or a yard.
  const time = { value: 0 };
  const yards = [...layout.houses, layout.hut].map(([x, z, , s]) => [x, z, 0.62 * s]).concat([[layout.buffalo[0], layout.buffalo[1], 0.35]]), plants = [], [x0, x1, z0, z1] = layout.rice, gap = layout.gap;
  for (let z = z0; z < z1; z += gap * 1.5) for (let x = x0; x < x1; x += gap) {
    const px = x + (rnd() - 0.5) * gap * 0.5, pz = z + (rnd() - 0.5) * gap * 0.35, l = level(px, pz);
    if (Math.sin(l * 2.4 + 1) < -0.35 || [[0.07, 0], [-0.07, 0], [0, 0.09], [0, -0.09]].some(([a, b]) => level(px + a, pz + b) !== l)) continue;
    if (yards.some(([a, b, r]) => Math.hypot(px - a, pz - b) < r) || spots.some((p) => Math.abs(p.x - px) < 0.2 && Math.abs(p.z - pz) < 0.2)) continue; plants.push([px, ground(px, pz), pz]);
  }
  const rice = paddy(plants, time, rnd); rice.frustumCulled = false; scene.add(rice);

  // Kitchen smoke over one roof.
  const [sx, sz, , ss] = layout.houses[0], smoke = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 2.4).translate(0, 1.2, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: time }, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float uTime; varying vec2 vUv; void main() { float y = vUv.y, x = vUv.x - 0.32 - y * 0.24 - sin(y * 7.0 - uTime * 0.8) * 0.07 * y - sin(y * 15.0 - uTime * 1.3) * 0.02; float w = 0.018 + y * 0.1; float a = exp(-x * x / (w * w)) * smoothstep(0.0, 0.08, y) * pow(1.0 - y, 1.3); gl_FragColor = vec4(0.98, 0.96, 0.9, a * 0.6); }' }));
  smoke.position.set(sx + 0.25 * ss, ground(sx, sz) + 1.15 * ss, sz); scene.add(smoke);
  return { sway: (t) => { if (!calm) time.value = t; }, plants: plants.length };
}
