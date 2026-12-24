import * as THREE from 'three';
import { engraveBird } from './lac.js';
import { frieze, PEOPLE, DEER, perched } from './figures.js';
import stocks from './stocks.json';

/** Everything here is drawn by hand in the manner of the Dong Son drum face: rings, teeth, dotted circles, Lac birds. */
const TAU = Math.PI * 2;
const ring = (c, r, w) => { c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); };
export function star(c, R, r, points = 14) { c.beginPath(); for (let i = 0; i < points * 2; i++) { const a = (i / points) * Math.PI, q = i % 2 ? r : R; c.lineTo(Math.sin(a) * q, -Math.cos(a) * q); } c.closePath(); c.fill(); }
const teeth = (c, r0, r1, n) => { for (let i = 0; i < n; i++) { const a = (i / n) * TAU, d = TAU / n / 2; c.beginPath(); c.moveTo(Math.sin(a - d) * r0, -Math.cos(a - d) * r0); c.lineTo(Math.sin(a) * r1, -Math.cos(a) * r1); c.lineTo(Math.sin(a + d) * r0, -Math.cos(a + d) * r0); c.fill(); } };
const dotted = (c, r, n, s) => { for (let i = 0; i < n; i++) { const a = (i / n) * TAU; c.save(); c.translate(Math.sin(a) * r, -Math.cos(a) * r); c.lineWidth = s * 0.22; c.beginPath(); c.arc(0, 0, s * 0.62, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, s * 0.2, 0, TAU); c.fill(); c.restore(); } };
function vees(c, R, r, points = 14) { for (let i = 0; i < points; i++) { const a = ((i + 0.5) / points) * TAU; c.save(); c.rotate(a); for (let k = 0; k < 3; k++) { c.lineWidth = R * 0.022; c.beginPath(); c.moveTo(-R * (0.13 - k * 0.04), -R * 0.98); c.lineTo(0, -R * (0.62 + k * 0.1)); c.lineTo(R * (0.13 - k * 0.04), -R * 0.98); c.stroke(); } c.restore(); } }
const birds = (c, r, n, s) => { for (let i = 0; i < n; i++) { c.save(); c.rotate((i / n) * TAU); c.translate(0, -r); c.scale(-s, s); c.translate(-12, 6); engraveBird(c); c.restore(); } };

export const SLOTS = stocks.length + 5, TIERS = 'ABCDE', BAND0 = 0.43, BAND = 0.088;
function face(size, ink) {
  const el = document.createElement('canvas'); el.width = el.height = size; const c = el.getContext('2d'), R = size / 2;
  c.fillStyle = ink.base; c.fillRect(0, 0, size, size); c.translate(R, R); const line = () => { c.fillStyle = c.strokeStyle = ink.line; };
  line(); c.fillStyle = ink.star; star(c, R * 0.135, R * 0.05); line(); vees(c, R * 0.135, R * 0.05);
  for (const r of [0.15, 0.162, 0.21, 0.222, 0.272, 0.284, 0.408, 0.42]) ring(c, R * r, R * 0.0045);
  dotted(c, R * 0.186, 40, R * 0.016); teeth(c, R * 0.228, R * 0.264, 60); birds(c, R * 0.347, 12, R * 0.00068);
  for (let b = 0; b < 5; b++) {
    const r0 = BAND0 + b * BAND, r1 = r0 + BAND; ring(c, R * r1, R * 0.004);
    for (let i = 0; i < SLOTS; i++) { c.save(); c.rotate(((i + 0.5) / SLOTS) * TAU); const mine = i < stocks.length && TIERS.indexOf(stocks[i][1]) === b;
      if (i < stocks.length) { c.fillStyle = mine ? ink.tick : ink.hatch; const w = (TAU * R * (r0 + r1) / 2 / SLOTS) * (mine ? 0.72 : 0.1), pad = R * BAND * (mine ? 0.1 : 0.3); c.fillRect(-w / 2, -R * r1 + pad, w, R * BAND - pad * 2); } c.restore(); }
    c.save(); c.rotate(((stocks.length + 2.5) / SLOTS) * TAU); c.fillStyle = ink.tick; c.font = `700 ${R * BAND * 0.86}px Phudu`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(TIERS[b], 0, -R * (r0 + BAND * 0.47)); c.restore();
  }
  line(); teeth(c, R * 0.884, R * 0.93, 120); for (const r of [0.945, 0.985]) ring(c, R * r, R * 0.009); dotted(c, R * 0.965, 150, R * 0.011);
  return el;
}
function normals(el, strength) {
  const n = el.width, soft = document.createElement('canvas'); soft.width = soft.height = n; const c = soft.getContext('2d', { willReadFrequently: true }); c.filter = `blur(${n / 1400}px)`; c.drawImage(el, 0, 0);
  const img = c.getImageData(0, 0, n, n), d = img.data, h = new Uint8Array(n * n); for (let i = 0; i < h.length; i++) h[i] = d[i * 4];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, dx = (h[x ? i - 1 : i] - h[x < n - 1 ? i + 1 : i]) * strength, dy = (h[y < n - 1 ? i + n : i] - h[y ? i - n : i]) * strength, l = 127 / Math.hypot(dx, dy, 127); d[i * 4] = 128 + dx * l; d[i * 4 + 1] = 128 + dy * l; d[i * 4 + 2] = 127 + 127 * l; d[i * 4 + 3] = 255; }
  c.filter = 'none'; c.putImageData(img, 0, 0); return soft;
}
const tex = (el, colour) => { const t = new THREE.CanvasTexture(el); t.anisotropy = 8; if (colour) t.colorSpace = THREE.SRGBColorSpace; return t; };

/** The bronze drum, face to +z, radius 1. */
export function drum() {
  const n = innerWidth < 760 ? 1024 : 2048, g = new THREE.Group();
  const map = tex(face(n, { base: '#173d33', line: '#9a6c2c', star: '#e39c12', tick: '#f2a50c', hatch: '#2f5c4d' }), true), normalMap = tex(normals(face(n, { base: '#000', line: '#bbb', star: '#fff', tick: '#fff', hatch: '#555' }), 1.5));
  const top = new THREE.Mesh(new THREE.CircleGeometry(1, 160), new THREE.MeshStandardMaterial({ map, normalMap, metalness: 0.5, roughness: 0.5, envMapIntensity: 0.75 }));
  const side = [[1, 0], [1.045, 0.012], [1.045, 0.05], [0.985, 0.075], [1.0, 0.13], [1.08, 0.24], [1.075, 0.34], [0.94, 0.45], [0.84, 0.52], [0.82, 0.72], [0.86, 0.86], [0.98, 1.02], [1.0, 1.1]].map(([r, y]) => new THREE.Vector2(r, -y));
  const body = new THREE.Mesh(new THREE.LatheGeometry(side, 128), new THREE.MeshStandardMaterial({ color: '#6d4f24', metalness: 0.7, roughness: 0.4, side: THREE.DoubleSide })); body.rotation.x = Math.PI / 2;
  g.add(top, body); return { group: g, top };
}
export const stockAt = (uv) => { const i = Math.floor(((Math.atan2(uv.x - 0.5, uv.y - 0.5) / TAU + 1) % 1) * SLOTS); return stocks[i]; };

/** The great drum face in the sky, laid out like the Ngoc Lu drum: a star of 14 rays with peacock eyes between them, then people and stilt houses, deer and cranes, and Lac birds in flight. */
export function sun(ground, cut, core, panel, relief) {
  const el = document.createElement('canvas'); el.width = el.height = 2048; const c = el.getContext('2d'); c.translate(1024, 1024); c.scale(2, 2); const paint = (x) => { c.fillStyle = c.strokeStyle = x; };
  const band = (r0, r1) => { paint(panel); ring(c, (r0 + r1) / 2, r1 - r0); }; paint(ground); c.beginPath(); c.arc(0, 0, 508, 0, TAU); c.fill(); band(186, 266); band(300, 366); band(386, 452);
  paint(cut); for (let i = 0; i < 14; i++) { c.save(); c.rotate(((i + 0.5) / 14) * TAU); for (const [k, w] of [[0, 5], [1, 3.5]]) { c.lineWidth = w; c.beginPath(); c.moveTo(-(26 - k * 9), -(148 - k * 6)); c.lineTo(0, -(70 + k * 26)); c.lineTo(26 - k * 9, -(148 - k * 6)); c.closePath(); c.stroke(); } c.beginPath(); c.arc(0, -131, 4, 0, TAU); c.fill(); c.restore(); }
  for (const r of [156, 183, 269, 297, 369, 383, 455]) ring(c, r, 3.5); dotted(c, 169.5, 44, 12); teeth(c, 273, 293, 90); teeth(c, 459, 486, 96); paint(relief); for (let i = 0; i < 150; i++) { const a = (i / 150) * TAU; c.beginPath(); c.arc(Math.sin(a) * 376, Math.cos(a) * 376, 2.8, 0, TAU); c.fill(); }
  frieze(c, 191, 0.6, PEOPLE); frieze(c, 304, 0.5, DEER); frieze(c, 390, 0.5, Array.from({ length: 14 }, () => [[(x) => { x.save(); x.translate(-8, 55); x.scale(0.94, -0.94); engraveBird(x); x.restore(); }, 236], perched]).flat());
  paint(core); star(c, 152, 50); ring(c, 499, 15);
  return new THREE.Mesh(new THREE.CircleGeometry(1, 160), new THREE.MeshBasicMaterial({ map: tex(el, true), transparent: true, fog: false }));
}
