import * as THREE from 'three';
import { contours } from 'd3-contour';
import { sun as sunDisc } from './engrave.js';
import { Flock } from './lac.js';
import { cloud } from './figures.js';
import days from './vnindex.json';
import { isNarrow, isCalm, sharpness } from './screen.js';

const W = 19, ROW = 1.75, LOW = 640, HIGH = 1930, TALL = 3.5, STEP = 38;
const years = {};
for (const [date, close] of days) (years[date.slice(0, 4)] ||= []).push([date, close]);
const names = Object.keys(years), rows = names.map((y) => years[y]);
const slots = Math.max(...rows.map((r) => r.length));
const D = ROW * (rows.length - 1);

const smooth = rows.map((r) => Array.from({ length: slots }, (_, i) => {
  let sum = 0, n = 0;
  for (let k = -5; k <= 5; k++) { sum += r[Math.min(r.length - 1, Math.max(0, i + k))][1]; n++; }
  return sum / n;
}));
const sample = (r, x) => { const i = Math.min(slots - 1.001, Math.max(0, x)), a = Math.floor(i); return smooth[r][a] + (smooth[r][a + 1] - smooth[r][a]) * (i - a); };
/** Index points at a place: x in sessions, z in years, eased from one year to the next. */
function points(x, z) {
  const c = Math.min(rows.length - 1, Math.max(0, z)), a = Math.min(rows.length - 2, Math.floor(c)), t = c - a, e = t * t * (3 - 2 * t);
  return sample(a, x) * (1 - e) + sample(a + 1, x) * e;
}
const terrace = (p) => LOW + Math.floor((p - LOW) / STEP) * STEP;
const toY = (p) => ((p - LOW) / (HIGH - LOW)) * TALL;
const toX = (i) => (i / (slots - 1) - 0.5) * W, toZ = (r) => D / 2 - r * ROW;

const ramp = [[0, '#4f7d2c'], [0.22, '#86a233'], [0.42, '#d9b62e'], [0.66, '#f6b317'], [1, '#ffd45c']].map(([t, c]) => [t, new THREE.Color(c)]);
function tint(t, out) { for (let i = 1; i < ramp.length; i++) if (t <= ramp[i][0] || i === ramp.length - 1) { const [a, ca] = ramp[i - 1], [b, cb] = ramp[i]; return out.copy(ca).lerp(cb, Math.min(1, Math.max(0, (t - a) / (b - a)))); } }

/** The hills of the VN-Index. With { water: true } the same hills stand flooded at dusk, still and without data points. */
export function startTerrain(canvas, tip, labels, { water = false } = {}) {
  const calm = isCalm(), en = document.documentElement.lang === 'en';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(water ? '#eec98a' : '#e2ebe0', 15, 30);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 120), low = new THREE.PerspectiveCamera(32, 1, 0.1, 120), high = new THREE.Object3D();

  // Stacked contour slabs: each terrace is one flat step of STEP points with a clean wall.
  const NX = isNarrow() ? 220 : 300, NZ = isNarrow() ? 140 : 190, edgeX = 0.42, edgeZ = 1.1, grid = new Float64Array(NX * NZ);
  const gx = (i) => (i / (NX - 1)) * (1 + edgeX * 2) - edgeX, gz = (j) => (j / (NZ - 1)) * (rows.length - 1 + edgeZ * 2) - edgeZ;
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) grid[j * NX + i] = points(gx(i) * (slots - 1), gz(j));
  const c = new THREE.Color(), at = ([i, j]) => new THREE.Vector2((gx(i - 0.5) - 0.5) * W, gz(j - 0.5) * ROW - D / 2), thick = (STEP / (HIGH - LOW)) * TALL;
  for (const { value, coordinates } of contours().size([NX, NZ]).thresholds(Array.from({ length: Math.ceil((HIGH - LOW) / STEP) }, (_, k) => LOW + k * STEP))(grid)) {
    const shapes = coordinates.map(([ring, ...holes]) => { const s = new THREE.Shape(ring.map(at)); s.holes = holes.map((q) => new THREE.Path(q.map(at))); return s; });
    if (!shapes.length) continue;
    const slab = new THREE.ExtrudeGeometry(shapes, { depth: thick, bevelEnabled: false }); slab.rotateX(-Math.PI / 2);
    tint((value - LOW) / (HIGH - LOW), c); const k = Math.round((value - LOW) / STEP);
    const mesh = new THREE.Mesh(slab, water ? [new THREE.MeshBasicMaterial({ color: new THREE.Color('#5f9c8d').lerp(new THREE.Color('#f8cf83'), Math.min(1, Math.max(0, (value - LOW) / (HIGH - LOW) * 1.1 + (k % 3 - 1) * 0.12))) }), new THREE.MeshLambertMaterial({ color: k % 2 ? '#3d5a2c' : '#2f4a2a' })] : [new THREE.MeshLambertMaterial({ color: c.clone().multiplyScalar(k % 2 ? 0.94 : 1.04) }), new THREE.MeshLambertMaterial({ color: c.clone().multiplyScalar(0.5) })]);
    mesh.position.y = toY(value) - thick; mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh);
  }
  const sun = new THREE.DirectionalLight('#fff1cf', 3.1); sun.position.set(-9, 7.5, 2); sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 10, bottom: -10, near: 0.5, far: 30 }); sun.shadow.mapSize.setScalar(isNarrow() ? 1024 : 2048); sun.shadow.bias = -0.0012; sun.shadow.normalBias = 0.03;
  scene.add(sun, new THREE.HemisphereLight('#dff0fb', '#9a7a2a', 1.5));

  renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;

  const disc = water ? sunDisc('#e06a30', '#a83c16', '#ffc65a', '#c44f1e', '#f6a368') : sunDisc('#6ba18d', '#2f6350', '#efb63a', '#457f6b', '#b9dac6'); scene.add(disc);
  const flock = water ? null : new Flock(3); if (flock) scene.add(flock.group);
  const mat = new THREE.Matrix4(), tilt = new THREE.Matrix4(), size3 = new THREE.Vector3();
  // Clouds drift slowly to the right; [start, height, width in screen heights, speed, mirrored]
  const sky = water ? [] : [[0.03, 0.2, 0.36, 0.0042, 1], [0.27, 0.4, 0.25, 0.0062, -1], [0.62, 0.115, 0.22, 0.0055, 1], [0.7, 0.36, 0.33, 0.0048, -1], [0.98, 0.23, 0.28, 0.0062, 1]].map(([x, y, s, v, f]) => { const m = cloud('#eef4ea', '#c98d1c', f); scene.add(m); return { m, x, y, s, v }; });
  const beam = new THREE.Vector3(), narrow = isNarrow;
  /** The world point seen at a place on the screen (0..1 from the top left), at depth z. */
  const seenAt = (x, y, z) => { beam.set(x * 2 - 1, 1 - y * 2, 0.5).unproject(low).sub(low.position); return beam.multiplyScalar((z - low.position.z) / beam.z).add(low.position); };
  /** Three golden Lac birds cross the sky from left to right, over the face of the drum. */
  function fly(time) {
    const far = narrow() ? 0.6 : 1, u = (time / 26 + 0.4) % 1, lead = -0.12 + u * 1.5, wave = (x) => 0.33 - Math.sin(Math.min(1, Math.max(0, x)) * Math.PI * 0.72) * 0.13;
    for (let i = 0; i < 3; i++) { const [back, drop, big] = [[0, 0.02, 1.25], [0.17, 0.09, 0.95], [0.3, -0.03, 0.85]][i], x = lead - back * (narrow() ? 1.7 : 1), y = wave(x) + drop * (narrow() ? 0.2 : 1) - (narrow() ? 0.03 : 0) + Math.sin(time * 0.7 + i) * 0.004, beat = time * 3.2 - i * 0.8;
      const at = seenAt(x, y, -7.4); mat.makeRotationZ((wave(x) - wave(x + 0.05)) * 4); tilt.makeRotationX(-0.12); mat.multiply(tilt).scale(size3.setScalar(0.0112 * far * big)); mat.setPosition(at.x, at.y, at.z); flock.set(i, mat, 0.18 + Math.sin(beat) * 0.5); }
    flock.done();
    for (const k of sky) { const at = seenAt(((k.x + time * k.v + 0.25) % 1.5) - 0.25, k.y * (narrow() ? 0.8 : 1), -8.4), wide = k.s * (narrow() ? 0.62 : 1) * 2 * Math.tan(THREE.MathUtils.degToRad(low.fov / 2)) * at.distanceTo(low.position); k.m.position.copy(at); k.m.quaternion.copy(low.quaternion); k.m.scale.set(wide * k.m.userData.flip, wide, 1); }
  }

  const pole = new THREE.Group(), ink = new THREE.MeshBasicMaterial({ color: '#16212b' });
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1, 8), ink); stick.position.y = 0.5;
  const foot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), ink); pole.add(stick, foot); if (tip) scene.add(pole);

  let row = rows.length - 1, day = rows[row].length - 1;
  const fmt = new Intl.NumberFormat(en ? 'en-GB' : 'vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function mark(r, d) {
    row = r; day = d;
    const [date, close] = rows[r][d], at = days.findIndex((x) => x[0] === date), before = days[at - 1]?.[1];
    pole.position.set(toX(d), toY(terrace(points(d, r))), toZ(r));
    const move = before ? (close / before - 1) * 100 : null;
    tip.querySelector('b').textContent = `${fmt.format(close)} ${en ? 'points' : 'điểm'}`;
    tip.querySelector('span').textContent = `${en ? new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : date.split('-').reverse().join('/')}${move === null ? '' : `, ${move < 0 ? (en ? 'down' : 'giảm') : en ? 'up' : 'tăng'} ${fmt.format(Math.abs(move))}%`}`;
    draw();
  }

  const mouse = { x: 0, y: 0 }, eye = { x: 0, y: 0 }; let w = 1, h = 1, seen = !water, frame = 0;
  const v = new THREE.Vector3(), place = (el, x, y, z) => { v.set(x, y, z).project(camera); el.style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px)`; };
  // Scrolling the opening lifts the camera (rise 0..1) until all seven strips lie open below it.
  const hero = tip && canvas.closest('.hero'), bar = hero?.querySelector('.field-bar'); let goal = 0, went = 0, rise = 0, tall = false, shift = 0;
  const travel = () => { goal = hero ? Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / Math.max(1, hero.offsetHeight - innerHeight) / 0.72)) : 0; };
  const from = new THREE.Quaternion(), look = new THREE.Vector3();
  function aim() {
    tall = narrow(); rise = went * went * (3 - 2 * went); const lift = Math.min(1, went * 3);
    for (const k of [camera, low]) { k.fov = tall ? 44 : 32; k.aspect = w / h; }
    low.position.set(-1.6 + eye.x * 0.7, (tall ? 8.2 : 7) + eye.y * 0.35, tall ? 14.5 : 13.6); low.lookAt(tall ? 0.6 : 0.2, tall || water ? 4.1 : 5.2, -1); low.updateProjectionMatrix(); low.updateMatrixWorld();
    camera.position.copy(low.position); camera.quaternion.copy(low.quaternion); camera.clearViewOffset(); shift = 0;
    if (rise > 0) {
      // Upright screens turn a quarter: the strips become columns, January at the top, 2020 on the left.
      const top = (bar.offsetTop + bar.offsetHeight) / h + (tall ? 0 : 0.055), room = 1 - top - 0.03, half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), wide = (tall ? D + 2.6 : W + 3.4) / 2 / (half * camera.aspect), high_ = (tall ? W + 2.4 : D + 3.1) * (tall ? 0.94 : 0.86) / 2 / (half * room), far = Math.max(wide, high_) + 1.6, tilt = tall ? 1.2 : 0.98;
      look.set(tall ? 0 : -0.35, 0.9, tall ? 0 : 0.1); high.position.set(tall ? Math.cos(tilt) * far : look.x + eye.x * 0.5, look.y + Math.sin(tilt) * far, tall ? eye.x * 0.3 : look.z + Math.cos(tilt) * far);
      from.copy(low.quaternion); camera.position.lerp(high.position, rise); const save = camera.position.clone(); camera.position.copy(high.position); camera.lookAt(look); high.quaternion.copy(camera.quaternion); camera.position.copy(save); camera.quaternion.copy(from).slerp(high.quaternion, rise);
      shift = -(top + (room - 1) / 2 + 0.0) * h * rise; camera.setViewOffset(w, h, 0, shift, w, h);
      scene.fog.near = 15 + rise * 60; scene.fog.far = 30 + rise * 90;
    } else { scene.fog.near = 15; scene.fog.far = 30; }
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    if (bar) { const on = Math.min(1, Math.max(0, (went - 0.62) / 0.25)); bar.style.opacity = on; bar.classList.toggle('on', on > 0.5); }
    for (const x of [disc, flock?.group, ...sky.map((k) => k.m)]) if (x) x.visible = rise < 0.75;
    return lift;
  }
  function draw() {
    aim(); if (water) { disc.scale.setScalar(tall ? 1.7 : 2.5); disc.position.set(tall ? 2.6 : 5.6, tall ? 2.35 : 2.7, -9.5); } else { const ridge = tall ? 0.475 : 0.66, R = Math.min(h * 0.315, w * 0.43, (ridge * h - 54) / 1.95); disc.position.copy(seenAt(0.5, ridge - (R / h) * 0.95, -9.5)); disc.scale.setScalar((R / (h / 2)) * Math.tan(THREE.MathUtils.degToRad(low.fov / 2)) * disc.position.distanceTo(low.position)); } disc.lookAt(low.position); disc.rotateZ(went * 0.7); disc.userData.turn = 0;
    paint(); if (!tip) return;
    v.set(pole.position.x, pole.position.y + 1, pole.position.z).project(camera);
    const left = ((v.x + 1) / 2) * w, half = tip.offsetWidth / 2, y = Math.max(rise > 0.5 ? bar.offsetTop + bar.offsetHeight + 62 : 62, ((1 - v.y) / 2) * h), x = Math.min(w - half - 12, Math.max(half + 12, left)); tip.style.transform = `translate(${x - half}px, ${y}px)`;
    const box = canvas.getBoundingClientRect(), cards = rise > 0.9 ? [] : [...hero.querySelectorAll('.hero-foot > *')].map((c) => c.getBoundingClientRect()).filter((c) => c.height).map((c) => ({ left: c.left, right: c.right, top: c.top - box.top, bottom: c.bottom - box.top }));
    const named = hero.querySelector('h1').getBoundingClientRect(), line = { left: named.left, right: named.right, top: named.top - box.top + 12, bottom: named.bottom - box.top - 12 };
    tip.style.opacity = [...cards, line].some((b) => x + half > b.left && x - half < b.right && y > b.top && y - 62 < b.bottom) || (rise > 0.04 && rise < 0.9) ? 0 : 1;
    // Low down, the years stand in one column at the edge, each on its own ridge. From above, each stands at the start of its strip.
    const edge = tall ? -0.84 : 0.93;
    labels.forEach((el, i) => {
      if (rise > 0.5) { place(el, -W / 2 - (tall ? 0.75 : 0.95), toY(points(0, i)), toZ(i)); el.style.transform += ' translate(-50%, 0)'; el.style.opacity = Math.max(0, (rise - 0.85) / 0.15); return; }
      if (rise > 0.06) { el.style.opacity = 0; return; }
      let x = 0; for (let n = 0; n < 6; n++) { v.set(x, toY(points((x / W + 0.5) * (slots - 1), i)), toZ(i)).project(camera); const X = v.x, d = new THREE.Vector3(x + 1, toY(points((x / W + 0.5) * (slots - 1), i)), toZ(i)).project(camera).x - X; x += (edge - X) / d; }
      const y = toY(points((x / W + 0.5) * (slots - 1), i)); place(el, x, y, toZ(i)); v.set(x, y, toZ(i)).project(camera); const sy = ((1 - v.y) / 2) * h, sx = ((v.x + 1) / 2) * w, under = sy > h - 14 || cards.some((b) => sx > b.left - 50 && sx < b.right + 8 && sy > b.top - 14 && sy < b.bottom + 14); let hidden = false;
      for (let s = 0.04; s < 0.9 && !hidden; s += 0.02) { const X = x + (camera.position.x - x) * s, Z = toZ(i) + (camera.position.z - toZ(i)) * s, r = (D / 2 - Z) / ROW; if (r < -0.7) break; hidden = toY(points((X / W + 0.5) * (slots - 1), r)) > y + 0.05 + (camera.position.y - y) * s; }
      el.style.opacity = under || hidden ? 0 : 1; });
  }
  function paint() { if (flock) { const now = calm ? 0 : performance.now() / 1000; fly(now); disc.rotateZ(now * 0.02 - disc.userData.turn); disc.userData.turn = now * 0.02; } renderer.render(scene, camera); }
  function loop() { frame = 0; if (!seen) return; if (flock && !calm) frame = requestAnimationFrame(loop); const dx = mouse.x - eye.x, dy = mouse.y - eye.y, ds = goal - went; if (Math.abs(dx) + Math.abs(dy) + Math.abs(ds) > 0.002) { eye.x += dx * 0.05; eye.y += dy * 0.05; went = calm || Math.abs(ds) < 0.002 ? goal : went + ds * 0.14; draw(); if (!frame) frame = requestAnimationFrame(loop); } else paint(); }
  const wake = () => { if (!frame) frame = requestAnimationFrame(loop); };
  function size() { w = canvas.clientWidth; h = canvas.clientHeight; renderer.setPixelRatio(sharpness()); renderer.setSize(w, h, false); travel(); draw(); }

  const ray = new THREE.Raycaster();
  function read(e) {
    const b = canvas.getBoundingClientRect(), nx = ((e.clientX - b.left) / b.width) * 2 - 1, ny = 1 - ((e.clientY - b.top) / b.height) * 2;
    if (!calm && e.pointerType !== 'touch') { mouse.x = nx; mouse.y = ny; wake(); }
    if (!tip) return; ray.setFromCamera({ x: nx, y: ny }, camera); const { origin: o, direction: d } = ray.ray;
    for (let t = 4; t < 80; t += 0.05) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t; if (z < -D / 2 - 2 || y < -1) break;
      const r = (D / 2 - z) / ROW, s = (x / W + 0.5) * (slots - 1);
      if (Math.abs(x) < W * 0.8 && z < D / 2 + 1.3 && y <= toY(points(s, r))) { const R = Math.round(Math.min(rows.length - 1, Math.max(0, r))), S = Math.round(s); if (S >= 0 && S < rows[R].length) mark(R, S); break; } }
  }
  canvas.parentElement.addEventListener('pointermove', read); canvas.addEventListener('click', read);
  for (const b of bar ? bar.querySelectorAll('button') : []) b.addEventListener('click', () => { const r = names.indexOf(b.dataset.day.slice(0, 4)); mark(r, rows[r].findIndex((x) => x[0] === b.dataset.day)); });
  addEventListener('resize', size); addEventListener('scroll', () => { if (!seen || !hero) return; travel(); wake(); }, { passive: true });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { size(); wake(); } }).observe(canvas);
  labels.forEach((el, i) => { el.textContent = names[i]; });
  size(); if (!tip) return; mark(row - 2, narrow() ? 150 : 205);
}
