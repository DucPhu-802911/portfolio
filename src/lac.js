import * as THREE from 'three';
/** The Lac bird of the Dong Son drums, drawn here from strokes: long bill, ringed eye, comb-cut crest, wings and tail. Nose +x, back +y, about 245 units long. */
const P = (x, y) => new THREE.Vector2(x, y);
const poly = (pts, holes = []) => { const s = new THREE.Shape(pts.map(([x, y]) => P(x, y))); s.holes = holes.map((h) => new THREE.Path(h.map(([x, y]) => P(x, y)))); return s; };
const oval = (x, y, rx, ry, turn = 0) => Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2, u = Math.cos(a) * rx, v = Math.sin(a) * ry; return [x + u * Math.cos(turn) - v * Math.sin(turn), y + u * Math.sin(turn) + v * Math.cos(turn)]; });
/** A ribbon along a smooth line; every point is [x, y, half width]. */
function ribbon(pts, t0 = 0, t1 = 1, grow = 1, sharp = false) {
  const line = sharp ? new THREE.CurvePath() : new THREE.CatmullRomCurve3(pts.map(([x, y, w]) => new THREE.Vector3(x, y, w))); if (sharp) for (let i = 1; i < pts.length; i++) line.add(new THREE.LineCurve3(new THREE.Vector3(...pts[i - 1]), new THREE.Vector3(...pts[i])));
  const n = sharp ? 24 : 40, up = [], down = [], at = (t) => line.getPointAt(Math.min(1, Math.max(0, t)));
  for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * (i / n), p = at(t), a = at(t - 0.012), b = at(t + 0.012), l = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l, w = p.z * grow; up.push([p.x + nx * w, p.y + ny * w]); down.unshift([p.x - nx * w, p.y - ny * w]); }
  return [...up, ...down];
}
const spine = [[-92, 10, 12], [-62, 0, 11], [-26, -7, 9], [8, -7, 8], [32, 4, 7.5], [44, 20, 7], [50, 34, 8]];
const slot = ribbon(spine, 0.27, 0.93, 0.3), ovals = [0, 1, 2].map((i) => oval(-82 + i * 9, 7.2 - i * 3, 2.1, 5.2, -0.35));
const body = [
  poly(ribbon(spine), [slot, ...ovals]),
  ...[-2, -1, 0, 1, 2].map((k) => poly(ribbon([[-88, 9 + k * 5, 1.75], [-104, 14.5 + k * 5.5, 1.75], [-120, 21 + k * 6, 1.75]]))),
  poly(oval(58, 42, 13.5, 13.5), [oval(58, 42, 8, 8)]), poly(oval(58, 42, 5.6, 5.6), [oval(58, 42, 2.9, 2.9)]),
  poly([[64, 54], [76, 54.5], [98, 62], [122, 75], [141, 88], [143, 87], [126, 70], [104, 54], [82, 41], [68, 32.5]], [[[77, 47.5], [96, 55.5], [108, 62.5], [80, 44]]]),
  poly([[40, 50], [41, 35], [23, 33.5], [21, 48]], [oval(32, 42, 4.4, 4.4)]), poly(oval(32, 42, 2.1, 2.1)), ...[0, 1, 2, 3].map((k) => poly([[23, 34.5 + k * 3.8], [23, 36.9 + k * 3.8], [8, 34.5 + k * 3.8], [8, 32.1 + k * 3.8]])),
  poly([[43, 58], [42, 53], [28, 51.5], [29, 56.5]]), ...[0, 1, 2, 3].map((k) => poly([[29 + k * 3.75, 55], [31.6 + k * 3.75, 55], [34.6 + k * 3.75, 68], [32 + k * 3.75, 68]])),
  poly(ribbon([[-2, -19, 2.1], [-12, -30, 2.1], [-34, -27, 2.1], [-72, -15, 1.7]], 0, 1, 1, true)), poly(ribbon([[2, -24, 2.1], [-9, -37, 2.1], [-34, -35, 2.1], [-78, -25, 1.7]], 0, 1, 1, true)), poly(ribbon([[-32, -28, 1.7], [-40, -19, 1.7]], 0, 1, 1, true))
];
/** One wing going up from y = 0: a leading bar, a spine and a comb of feathers. */
const wing = (h, lean) => [
  poly(ribbon([[24, 0, 2], [21 + lean, h * 0.68, 2], [10 + lean, h, 2]], 0, 1, 1, true)), poly(ribbon([[15, 0, 3.6], [12 + lean, h * 0.66, 3.6], [0 + lean, h, 2.4]], 0, 1, 1, true)),
  ...[0, 1, 2, 3, 4, 5].map((k) => { const y = 1.8 + k * h * 0.118, x = 14 + lean * k * 0.16; return poly([[x, y - 1.8], [x, y + 2.2], [x - 25, y + 2.2], [x - 25, y - 1.8]]); }),
  ...[0, 1, 2].map((k) => poly(ribbon([[8 + lean - k * 7, h * 0.66, 1.9], [-7 + lean - k * 8, h * (1 - k * 0.015), 1.9]], 0, 1, 1, true)))
];
export const parts = [body, wing(66, 0), wing(48, 3)], ROOTS = [0, 4, -18];

/** Draw the bird flat on a canvas whose y runs down. */
export function engraveBird(c) { parts.forEach((list, k) => { for (const s of list) { c.beginPath(); const dir = k === 2 ? 1 : -1; for (const ring of [s.getPoints(), ...s.holes.map((h) => h.getPoints())]) { ring.forEach((p, i) => (i ? c.lineTo : c.moveTo).call(c, p.x, dir * p.y - ROOTS[k])); c.closePath(); } c.fill('evenodd'); } }); }

/** Golden birds in flight: a bright face over a dark bronze edge, so they read on any ground. */
export class Flock {
  constructor(count, edge = 1.9) {
    const face = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false }), dark = new THREE.MeshBasicMaterial({ color: '#4a2f08', side: THREE.DoubleSide, fog: false }); this.group = new THREE.Group();
    const hi = new THREE.Color('#ffe69a'), lo = new THREE.Color('#e39a12'), c = new THREE.Color();
    this.parts = parts.map((list, k) => { const flip = k === 2 ? -1 : 1, front = new THREE.ShapeGeometry(list, 6), back = new THREE.ExtrudeGeometry(list, { depth: 1, bevelEnabled: true, bevelThickness: 0.4, bevelSize: edge, bevelSegments: 1, curveSegments: 6 }); front.translate(0, 0, 3); for (const g of [front, back]) g.scale(1, flip, 1);
      const p = front.attributes.position, col = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { c.copy(lo).lerp(hi, Math.min(1, Math.max(0, (p.getY(i) + ROOTS[k] + 45) / 105 + p.getX(i) / 500))); col.set([c.r, c.g, c.b], i * 3); } front.setAttribute('color', new THREE.BufferAttribute(col, 3));
      return [new THREE.InstancedMesh(back, dark, count), new THREE.InstancedMesh(front, face, count)]; });
    for (const pair of this.parts) for (const m of pair) { m.frustumCulled = false; this.group.add(m); }
    this.m = new THREE.Matrix4(); this.r = new THREE.Matrix4();
  }
  /** matrix places a bird whose nose is +x and back +y; flap is the wing angle, fold (0..1) lays the wings along the back. */
  set(i, matrix, flap, fold = 0) { this.parts.forEach((pair, k) => { this.r.makeRotationX(k ? (k === 1 ? flap : -flap) : 0); if (k && fold) this.r.multiply(this.m.makeRotationZ((k === 1 ? 1.25 : -1.9) * fold)); this.r.setPosition(k ? -6 * fold : 0, ROOTS[k] * (1 - fold), k ? 1.5 : 0); this.m.multiplyMatrices(matrix, this.r); for (const x of pair) x.setMatrixAt(i, this.m); }); }
  done() { for (const pair of this.parts) for (const x of pair) x.instanceMatrix.needsUpdate = true; }
}
