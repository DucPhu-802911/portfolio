import * as THREE from 'three';
/** The laptop and the phone, built from plain slabs. No logo, no real product copied. */
const metal = (color, metalness = 0.7, roughness = 0.38) => new THREE.MeshStandardMaterial({ color, metalness, roughness });

function rounded(w, h, r) {
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
/** A slab with soft edges, centred, its thickness along z. */
function slab(w, h, d, r, material, bevel = 0.012) {
  const g = new THREE.ExtrudeGeometry(rounded(w - bevel * 2, h - bevel * 2, r), { depth: d - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 10 });
  g.translate(0, 0, -(d - bevel * 2) / 2); return new THREE.Mesh(g, material);
}
/** A flat face whose picture fills it. Pictures are loaded unflipped, so v runs down. */
function face(w, h, r, material) {
  const g = new THREE.ShapeGeometry(rounded(w, h, r), 10), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, 0.5 - p.getY(i) / h);
  return new THREE.Mesh(g, material);
}

export function laptop(glass) {
  const W = 3.04, D = 2.1, T = 0.1, H = 2.02, group = new THREE.Group(), body = metal('#56616a'), dark = metal('#11161a', 0.2, 0.7);
  const base = slab(W, D, T, 0.12, body); base.rotation.x = -Math.PI / 2; group.add(base);
  const well = face(2.62, 1.0, 0.05, dark); well.rotation.x = -Math.PI / 2; well.position.set(0, T / 2 + 0.002, -0.36); group.add(well);
  const pad = face(1.14, 0.66, 0.04, metal('#4b555d', 0.6, 0.5)); pad.rotation.x = -Math.PI / 2; pad.position.set(0, T / 2 + 0.002, 0.6); group.add(pad);
  // Keys: five even rows, then one with a long space bar.
  const rows = Array.from({ length: 5 }, () => Array(14).fill(1)); rows.push([1, 1, 1, 1.2, 5.6, 1.2, 1, 1, 1]);
  const spots = rows.flatMap((row, r) => { const unit = 2.54 / row.reduce((a, b) => a + b, 0); let x = -1.27; return row.map((k) => { const at = [x + (k * unit) / 2, r * 0.158 - 0.755, k * unit - 0.028]; x += k * unit; return at; }); });
  const keys = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.022, 0.128), metal('#2b3339', 0.15, 0.62), spots.length), m = new THREE.Matrix4();
  spots.forEach(([x, z, k], i) => { m.makeScale(k, 1, 1); m.setPosition(x, T / 2 + 0.012, z); keys.setMatrixAt(i, m); }); group.add(keys);
  const lid = new THREE.Group(); lid.position.set(0, T / 2, -D / 2 + 0.03); group.add(lid);
  const shell = slab(W, H, 0.05, 0.11, body); shell.position.set(0, H / 2, -0.026); lid.add(shell);
  const rim = face(W - 0.05, H - 0.05, 0.09, dark); rim.position.set(0, H / 2, 0.0005); lid.add(rim);
  const sw = W - 0.17, sh = sw * 0.625, picture = face(sw, sh, 0.025, glass); picture.position.set(0, H / 2 + 0.03, 0.003); lid.add(picture);
  const eye = new THREE.Mesh(new THREE.CircleGeometry(0.011, 16), metal('#39444c', 0.1, 0.3)); eye.position.set(0, H - 0.045, 0.003); lid.add(eye);
  const star = new THREE.Shape(); for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2, r = i % 2 ? 0.07 : 0.17; star[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); }
  const badge = new THREE.Mesh(new THREE.ShapeGeometry(star), metal('#efb023', 0.5, 0.4)); badge.rotation.y = Math.PI; badge.position.set(0, H / 2, -0.053); lid.add(badge);
  /** 0 is closed, 1 is open for work. */
  const open = (k) => { lid.rotation.x = (1 - k) * (Math.PI / 2 - 0.02) - k * 0.24; };
  open(1); return { group, open };
}

export function phone(glass) {
  const group = new THREE.Group(), W = 0.76, H = 1.6;
  group.add(slab(W, H, 0.085, 0.115, metal('#22292e', 0.55, 0.32), 0.016));
  const front = face(W - 0.03, H - 0.03, 0.105, metal('#0b0e10', 0.1, 0.2)); front.position.z = 0.0435; group.add(front);
  const sw = W - 0.08, picture = face(sw, sw * (1385 / 640), 0.075, glass); picture.position.z = 0.0445; group.add(picture);
  for (const [x, y, h] of [[1, 0.24, 0.2], [-1, 0.36, 0.12], [-1, 0.2, 0.12]]) { const b = slab(0.012, h, 0.03, 0.004, metal('#2f383e', 0.6, 0.3), 0.002); b.position.set((x * W) / 2, y, 0); group.add(b); }
  return { group, open() {} };
}
