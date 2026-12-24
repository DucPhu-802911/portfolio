import * as THREE from 'three';
import { drum, stockAt } from './engrave.js';
import { Flock } from './lac.js';
import { cloud } from './figures.js';
import spending from './spending.json';
const mix = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2, clamp = (v) => Math.min(1, Math.max(0, v));
const en = document.documentElement.lang === 'en', say = (vi, eng) => (en ? eng : vi);
const names = { FOOD_DINING: say('Ăn uống', 'Food'), HOUSING_RENT: say('Nhà ở', 'Housing'), SHOPPING: say('Mua sắm', 'Shopping'), TRANSPORT: say('Đi lại', 'Transport'), UTILITIES: say('Hóa đơn', 'Bills'), ENTERTAINMENT: say('Giải trí', 'Leisure'), TRAVEL_FX: say('Du lịch', 'Travel'), HEALTHCARE: say('Sức khỏe', 'Health'), EDUCATION: say('Học tập', 'Education'), INVESTMENT: say('Đầu tư', 'Investing'), GROCERIES: say('Đi chợ', 'Groceries'), SUBSCRIPTION: say('Gói tháng', 'Subscriptions') };
const month = (m) => m.split('-').reverse().join('/'), vnd = new Intl.NumberFormat(say('vi-VN', 'en-GB'), { maximumFractionDigits: 2 });

export function bamboo({ scene, label }) {
  const g = new THREE.Group(); scene.add(g); const cats = Object.entries(spending.cats).slice(0, 6), order = [3, 0, 4, 1, 5, 2].filter((i) => cats[i]), most = cats[0][1].reduce((a, b) => a + b, 0), N = spending.months.length, count = order.length * N;
  const stalkMat = new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0 }), cane = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.94, 1, 1, 24), stalkMat, count), node = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.16, 1.16, 1, 24), new THREE.MeshStandardMaterial({ color: '#b9b860', roughness: 0.6 }), count);
  const blade = new THREE.Shape(); blade.moveTo(0, 0); blade.quadraticCurveTo(0.3, 0.13, 1, 0); blade.quadraticCurveTo(0.3, -0.13, 0, 0);
  const leafGeo = new THREE.ExtrudeGeometry(blade, { depth: 0.012, bevelEnabled: false }), leaves = new THREE.InstancedMesh(leafGeo, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.7 }), count * 2);
  for (const m of [cane, node, leaves]) { m.frustumCulled = false; g.add(m); }
  const c = new THREE.Color(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), a = new THREE.Vector3(), b = new THREE.Vector3();
  const rnd = (i) => Math.abs(Math.sin(i * 127.1 + 3.7) * 43758.5) % 1, plants = order.map((k, s) => ({ name: names[cats[k][0]] || cats[k][0], parts: cats[k][1], x: (s - (order.length - 1) / 2) * 0.72, r: 0.115 - k * 0.006 }));
  plants.forEach((p, s) => { p.el = label(p.name, 'plant'); for (let i = 0; i < N; i++) { cane.setColorAt(s * N + i, c.set(i % 2 ? '#3f6a1f' : '#365f1b').multiplyScalar(mix(0.86, 1.12, i / N))); for (const j of [0, 1]) leaves.setColorAt((s * N + i) * 2 + j, c.set(rnd(s * 40 + i + j) > 0.5 ? '#2f5a18' : '#55781f')); } });
  let grown = -1;
  function grow(t) {
    if (Math.abs(t - grown) < 0.001) return; grown = t; q.identity();
    plants.forEach((p, s) => { let y = 0; const unit = 4.25 / most, room = p.parts.reduce((u, v) => u + v, 0) * unit * t;
      p.parts.forEach((v, i) => { const full = v * unit, h = Math.max(0.0001, Math.min(full, room - y)), n = s * N + i, there = room - y > 0.001; q.identity();
        cane.setMatrixAt(n, m.compose(a.set(p.x, y + h / 2, 0), q, b.set(p.r, there ? h : 0, p.r))); node.setMatrixAt(n, m.compose(a.set(p.x, y + h, 0), q, b.set(p.r, there ? 0.022 : 0, p.r)));
        for (const j of [0, 1]) { const w = rnd(n * 2 + j), side = (i + j) % 2 ? 1 : -1, size = there && i > N * 0.42 && w > 0.28 ? 0.42 + w * 0.34 : 0; e.set(0.5 * (w - 0.5), (side < 0 ? Math.PI : 0) + (w - 0.5) * 1.6, 0.5 - w * 1.1); leaves.setMatrixAt(n * 2 + j, m.compose(a.set(p.x + side * p.r * 0.8, y + h, 0.03), q.setFromEuler(e), b.setScalar(size))); }
        if (there) y += h; }); p.top = y; });
    for (const x of [cane, node, leaves]) x.instanceMatrix.needsUpdate = true;
    cane.computeBoundingSphere();
  }
  return { update({ enter, open, narrow, wide, project }) {
    grow(open); const s = mix(1, 1.32, enter) * (narrow ? 0.82 : Math.min(1, wide)); g.scale.setScalar(s); g.position.set(narrow ? 0 : mix(1.95, 1.7, enter) * wide, mix(-2.85, -3.7, enter), mix(0, -2.4, enter)); g.updateMatrixWorld();
    for (const p of plants) { const v = project(a.set(p.x, p.top + 0.2, 0).applyMatrix4(g.matrixWorld)); p.el.style.transform = `translate(${v.x}px, ${v.y}px) translate(-50%, -100%)`; p.el.style.opacity = (1 - enter * 4) * open; }
  }, hit(ray, tip) { const h = ray.intersectObject(cane)[0]; if (!h) return false; const p = plants[Math.floor(h.instanceId / N)], i = h.instanceId % N; tip(`${vnd.format(p.parts[i])} ${say('tỷ đồng', 'billion VND')}`, `${p.name}, ${say('tháng ', '')}${month(spending.months[i])}`); return true; } };
}

export function bronze({ scene }) {
  const { group, top } = drum(), hold = new THREE.Group(); hold.add(group); scene.add(hold);
  return { update({ p, enter, open, narrow, wide }) {
    const s = mix(2.02, 2.7, enter) * (narrow ? 0.98 : Math.min(1, wide)); hold.scale.setScalar(s * mix(0.86, 1, open)); hold.position.set(narrow ? 0 : mix(-2.35, -2.75, enter) * wide, mix(0.12, 0.15, enter), mix(0, -4.2, enter));
    hold.rotation.set(mix(-1.15, -0.5, open) + enter * 0.38, mix(0.34, 0.1, enter), 0); group.rotation.z = 0.5 - open * 0.6 - p * 1.5;
  }, hit(ray, tip) { const h = ray.intersectObject(top)[0], s = h && stockAt(h.uv); if (!s) return false; tip(`${s[0]}, ${say('hạng', 'tier')} ${s[1]}`, `${say('Điểm rủi ro', 'Risk score')} ${vnd.format(s[2])}, ${say('sàn ', '')}${s[3]}`); return true; } };
}

export function roundTrip({ scene, label }) {
  const RINGS = 3, PER = 21, flock = new Flock(RINGS * PER, 2.4), g = new THREE.Group(); g.add(flock.group); scene.add(g);
  const path = new THREE.Mesh(new THREE.TorusGeometry(2.02, 0.012, 8, 160), new THREE.MeshStandardMaterial({ color: '#d9a02a', transparent: true })); g.add(path);
  const stops = ['A', 'B', 'C'].map((t) => label(t, 'stop')), m = new THREE.Matrix4(), t = new THREE.Matrix4(), v = new THREE.Vector3();
  const sky = [[0.7, 1.95, 1.5, 1], [4.25, 1.85, 1.25, -1], [0.05, -1.95, 1.3, -1], [3.9, -2.05, 1.7, 1]].map(([x, y, s, f]) => { const m = cloud('#1d4258', '#d9a63a', f); m.material.color.set('#ffffff'); scene.add(m); return { m, x, y, s }; });
  const away = 0.62; // the way out, up and to the right, in the plane of the rings
  const motif = { alive: true, update({ enter, open, narrow, wide, time, project }) {
    // When the laptop comes, the flock breaks the circle and leaves: nothing flies over the screen.
    motif.alive = enter < 0.98; g.visible = motif.alive; path.material.opacity = clamp(1 - enter * 6) * open; path.visible = path.material.opacity > 0.01;
    const s = 0.9 * (narrow ? 0.9 : Math.min(1, wide)); g.scale.setScalar(s); g.position.set(narrow ? 0 : 1.95 * wide, 0, 0); g.rotation.set(-0.72, -0.14, 0);
    for (const [i, k] of sky.entries()) { const S = narrow ? 0.62 : Math.min(1, wide), drift = Math.sin(time * 0.12 + i * 2) * 0.14; k.m.position.set(((narrow ? k.x - 2.05 : k.x) + drift) * (narrow ? 0.72 : wide), k.y * (narrow ? 0.95 : 1) + enter * 0.2, -1.6); k.m.scale.set(k.s * S * k.m.userData.flip, k.s * S, 1); k.m.material.opacity = open * clamp(1 - enter * 1.6); }
    if (g.visible) for (let r = 0; r < RINGS; r++) for (let i = 0; i < PER; i++) { const n = r * PER + i, R = [1.5, 2.02, 2.54][r], a = -((i + r / 3) / PER) * TAU - time * 0.11, beat = time * (2.4 + enter * 2.5) + i * 0.9 + r * 2;
      const go = clamp((enter - ((n * 7) % 63) / 63 * 0.22) / 0.72), turn = Math.min(1, go * 2.4), d = go * go * 13, size = [0.0017, 0.0021, 0.0025][r] * open * (1 + go * 0.8), from = a - Math.PI / 2, angle = from + Math.atan2(Math.sin(away - from), Math.cos(away - from)) * turn * turn * (3 - 2 * turn);
      m.makeRotationZ(angle); m.scale(v.setScalar(Math.max(size, 1e-5))); m.setPosition(Math.cos(a) * R + Math.cos(away) * d, Math.sin(a) * R + Math.sin(away) * d, 0.06 * Math.sin(beat - 1) + go * 0.8); flock.set(n, m, 0.2 + Math.sin(beat) * 0.42); }
    flock.done(); g.updateMatrixWorld();
    stops.forEach((el, i) => { const a = Math.PI / 2 - (i / 3) * TAU, q = project(v.set(Math.cos(a) * 2.02, Math.sin(a) * 2.02, 0.12).applyMatrix4(g.matrixWorld)); el.style.transform = `translate(${q.x}px, ${q.y}px) translate(-50%, -50%)`; el.style.opacity = clamp(1 - enter * 6) * open; });
  } };
  return motif;
}
