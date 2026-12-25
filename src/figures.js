import * as THREE from 'three';
/** Small figures in the manner of the Dong Son drum face, y up from the ground line, facing +x. Drawn here, not copied from a picture. */
const line = (c, w, ...pts) => { c.lineWidth = w; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
const dot = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
const hoop = (c, x, y, r, w) => { c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke(); };

function dancer(c, staff) {
  line(c, 7, [0, 40], [-13, 21], [-9, 3], [1, 3]); line(c, 7, [2, 40], [15, 22], [11, 3], [21, 3]); line(c, 12, [1, 40], [3, 64]);
  c.beginPath(); c.moveTo(-3, 46); c.lineTo(-27, 24); c.lineTo(-13, 24); c.lineTo(3, 38); c.fill(); line(c, 5.5, [3, 62], [17, 54], [27, 64]); line(c, 5.5, [2, 62], [-13, 53], [-19, 61]);
  dot(c, 6, 74, 6.5); for (const [x, y] of [[-14, 101], [-2, 111], [11, 112], [23, 103]]) { line(c, 4, [5, 78], [x, y]); dot(c, x, y, 3.6); } if (staff) line(c, 4, [27, 30], [30, 98]);
}
function house(c) {
  c.lineWidth = 10; c.beginPath(); c.moveTo(-64, 104); c.quadraticCurveTo(-44, 64, 0, 66); c.quadraticCurveTo(44, 64, 64, 104); c.stroke(); line(c, 5, [-40, 84], [-22, 98], [22, 98], [40, 84]); hoop(c, -63, 105, 5, 4); hoop(c, 63, 105, 5, 4); for (const x of [-20, -7, 7, 20]) line(c, 3, [x, 72], [x, 95]);
  for (const x of [-36, 36]) line(c, 6, [x, 66], [x, 2]); line(c, 6, [-48, 26], [48, 26]); line(c, 5, [0, 26], [0, 2]); line(c, 8, [-14, 30], [-14, 44]); dot(c, -14, 52, 6); line(c, 8, [14, 30], [14, 44]); dot(c, 14, 52, 6); line(c, 4, [-14, 42], [14, 42]);
}
function pounding(c) {
  c.beginPath(); c.moveTo(-10, 26); c.lineTo(10, 26); c.lineTo(5, 13); c.lineTo(11, 2); c.lineTo(-11, 2); c.lineTo(-5, 13); c.fill(); line(c, 4, [-5, 26], [-13, 104]); line(c, 4, [5, 26], [13, 104]);
  for (const s of [-1, 1]) { line(c, 7, [s * 29, 38], [s * 36, 20], [s * 31, 3]); line(c, 7, [s * 29, 38], [s * 21, 20], [s * 24, 3]); line(c, 11, [s * 29, 38], [s * 27, 60]); dot(c, s * 26, 71, 6.5); line(c, 5, [s * 27, 58], [s * 12, 66]); for (const k of [0, 9]) line(c, 4, [s * 27, 76], [s * (30 + k), 100 - k]); }
}
function deer(c) {
  line(c, 19, [-28, 48], [20, 50]); for (const x of [-34, -24, 16, 25]) line(c, 6, [x, 46], [x + 3, 22], [x, 2]); line(c, 10, [22, 54], [37, 78]); line(c, 9, [36, 79], [54, 74]); line(c, 5, [-36, 52], [-46, 60]);
  line(c, 4.5, [36, 84], [24, 98], [-6, 104]); line(c, 4.5, [38, 84], [40, 108]); line(c, 4, [16, 101], [20, 114]); line(c, 4, [2, 103], [4, 115]);
}
function crane(c) {
  c.beginPath(); c.moveTo(-46, 40); c.quadraticCurveTo(-4, 70, 20, 50); c.quadraticCurveTo(6, 24, -46, 34); c.fill(); line(c, 7, [14, 50], [24, 76]); dot(c, 25, 80, 8); line(c, 4.5, [28, 82], [58, 72]); line(c, 4.5, [22, 86], [6, 92]); line(c, 5, [-6, 32], [-8, 3], [4, 3]); line(c, 5, [6, 34], [8, 3], [20, 3]);
}
/** Set figures one after another on a ring; each entry is [draw, width]. They walk anticlockwise, heads outward. */
export function frieze(c, r, s, list) {
  const total = list.reduce((a, [, w]) => a + w, 0); let at = 0; c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [draw, w] of list) { c.save(); c.rotate(-((at + w / 2) / total) * Math.PI * 2); c.translate(0, -r); c.scale(-s, -s); draw(c); c.restore(); at += w; } c.restore();
}
const many = (n, item) => Array.from({ length: n }, (_, i) => (typeof item === 'function' ? item(i) : item)), person = (i) => [(c) => dancer(c, i % 2), 62];
export const PEOPLE = [0, 1].flatMap(() => [...many(5, person), [house, 146], [pounding, 98], ...many(4, person), [house, 146]]);
export const DEER = [0, 1].flatMap(() => [...many(8, [deer, 116]), ...many(5, [crane, 116])]);
export const perched = [crane, 118];

/** A cloud of scallops and spirals, as a drawing. */
export function cloudArt(fill, stroke) {
  const el = document.createElement('canvas'); el.width = 1100; el.height = 560; const c = el.getContext('2d'); c.scale(2, 2); c.translate(6, 14); c.lineJoin = c.lineCap = 'round';
  const bump = (x0, y0, x1, y1, k) => { const dx = x1 - x0, dy = y1 - y0; c.bezierCurveTo(x0 + dx * 0.02 + dy * k, y0 + dy * 0.02 - dx * k, x1 - dx * 0.02 + dy * k, y1 - dy * 0.02 - dx * k, x1, y1); };
  const p = [[72, 206], [38, 142], [86, 82], [172, 56], [252, 78], [308, 128]]; c.beginPath(); c.moveTo(...p[0]); for (let i = 1; i < p.length; i++) bump(...p[i - 1], ...p[i], [0.62, 0.6, 0.62, 0.62, 0.55][i - 1]);
  c.bezierCurveTo(352, 154, 392, 112, 436, 130); c.bezierCurveTo(468, 143, 490, 134, 508, 108); c.bezierCurveTo(518, 150, 486, 178, 442, 166); c.bezierCurveTo(408, 158, 392, 194, 356, 190);
  const q = [[356, 190], [292, 214], [214, 224], [140, 224], [72, 206]]; for (let i = 1; i < q.length; i++) bump(...q[i - 1], ...q[i], 0.42); c.closePath(); c.fillStyle = fill; c.fill(); c.strokeStyle = stroke; c.lineWidth = 6; c.stroke();
  for (const [x, y, r, a, d] of [[112, 142, 40, 2.6, 1], [208, 116, 46, 3.4, 1], [288, 164, 27, 3.6, 1], [188, 190, 21, 0.4, -1]]) { c.beginPath(); for (let i = 0; i <= 60; i++) { const t = i / 60, R = r * (1 - t * 0.86), A = a + d * t * Math.PI * 3.5; c.lineTo(x + Math.cos(A) * R, y + Math.sin(A) * R); } c.lineWidth = 5.5; c.stroke(); }
  return el;
}
/** The same cloud, to hang in a scene. */
export function cloud(fill, stroke, flip = 1) {
  const map = new THREE.CanvasTexture(cloudArt(fill, stroke)); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 560 / 1100), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide })); m.userData.flip = flip; return m;
}
