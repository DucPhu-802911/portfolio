import * as THREE from 'three';
import { contours } from 'd3-contour';
import { sun as sunDisc } from './engrave.js';
import { Flock } from './lac.js';
import { cloud } from './figures.js';
import { W, ROW, LOW, HIGH, TALL, STEP, D, rows, names, slots, days, points, terrace, toX, toY, toZ, wave, ease } from './land.js';
import { isNarrow, isCalm, sharpness } from './screen.js';

// Past the first and last session there is no data, only landscape: the hills wind down in terraces to a valley.
const FLOOR = LOW - 5 * STEP;
/** Index points of the land at a place in the scene. Inside the seven years this is the data, untouched. */
function land(x, z) {
  const s = (x / W + 0.5) * (slots - 1), r = (D / 2 - z) / ROW, ox = Math.max(0, Math.abs(x) - W / 2), oz = Math.max(0, Math.abs(z) - D / 2), away = Math.hypot(ox, oz * 1.25);
  if (!away) return points(s, r);
  let sum = 0; for (let k = -3; k <= 3; k++) sum += points(s + (k * oz * 14), r + (k * ox) / 9);
  const back = z < 0 ? (oz * 1.25) / away : 0, near = Math.min(1, away / (0.5 + back * 1.1)), edge = points(s, r) * (1 - near) + (sum / 7) * near, n = wave(x, z);
  const drop = ease((away - 0.25 - back * 0.65 + n * 0.45 * near) / (6.2 + n * 0.7));
  return Math.max(FLOOR, (edge + n * 34 * near) * (1 - drop) + (FLOOR + 62 + n * 46) * drop);
}

const ramp = [[0, '#4f7d2c'], [0.22, '#86a233'], [0.42, '#d9b62e'], [0.66, '#f6b317'], [1, '#ffd45c']].map(([t, c]) => [t, new THREE.Color(c)]);
function tint(t, out) { for (let i = 1; i < ramp.length; i++) if (t <= ramp[i][0] || i === ramp.length - 1) { const [a, ca] = ramp[i - 1], [b, cb] = ramp[i]; return out.copy(ca).lerp(cb, Math.min(1, Math.max(0, (t - a) / (b - a)))); } }

/** The opening: the hills of the VN-Index, one strip per year. Hovering reads any session. */
export function startTerrain(canvas, tip, labels) {
  const calm = isCalm(), en = document.documentElement.lang === 'en';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#e2ebe0', 15, 30);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 120), low = new THREE.PerspectiveCamera(32, 1, 0.1, 120);

  // Stacked contour slabs: each terrace is one flat step of STEP points with a clean wall.
  const NX = isNarrow() ? 220 : 320, NZ = isNarrow() ? 160 : 230, edgeX = 0.62, edgeZ = 4.6, grid = new Float64Array(NX * NZ);
  const gx = (i) => (i / (NX - 1)) * (1 + edgeX * 2) - edgeX, gz = (j) => (j / (NZ - 1)) * (rows.length - 1 + edgeZ * 2) - edgeZ;
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) grid[j * NX + i] = land((gx(i) - 0.5) * W, D / 2 - gz(j) * ROW);
  const c = new THREE.Color(), at = ([i, j]) => new THREE.Vector2((gx(i - 0.5) - 0.5) * W, gz(j - 0.5) * ROW - D / 2), thick = (STEP / (HIGH - LOW)) * TALL;
  for (const { value, coordinates } of contours().size([NX, NZ]).thresholds(Array.from({ length: Math.ceil((HIGH - FLOOR) / STEP) }, (_, k) => FLOOR + k * STEP))(grid)) {
    const shapes = coordinates.map(([ring, ...holes]) => { const s = new THREE.Shape(ring.map(at)); s.holes = holes.map((q) => new THREE.Path(q.map(at))); return s; });
    if (!shapes.length) continue;
    const slab = new THREE.ExtrudeGeometry(shapes, { depth: thick, bevelEnabled: false }); slab.rotateX(-Math.PI / 2);
    tint((value - LOW) / (HIGH - LOW), c); const k = Math.round((value - LOW) / STEP);
    const mesh = new THREE.Mesh(slab, [new THREE.MeshLambertMaterial({ color: c.clone().multiplyScalar(k % 2 ? 0.94 : 1.04) }), new THREE.MeshLambertMaterial({ color: c.clone().multiplyScalar(0.5) })]);
    mesh.position.y = toY(value) - thick; mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh);
  }
  const sun = new THREE.DirectionalLight('#fff1cf', 3.1); sun.position.set(-9, 7.5, 2).multiplyScalar(2.4); sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 17, bottom: -17, near: 0.5, far: 60 }); sun.shadow.mapSize.setScalar(isNarrow() ? 1024 : 2048); sun.shadow.bias = -0.0012; sun.shadow.normalBias = 0.03;
  scene.add(sun, new THREE.HemisphereLight('#dff0fb', '#9a7a2a', 1.5));

  renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;

  const disc = sunDisc('#6ba18d', '#2f6350', '#efb63a', '#457f6b', '#b9dac6'); scene.add(disc);
  const flock = new Flock(3); scene.add(flock.group);
  const mat = new THREE.Matrix4(), tilt = new THREE.Matrix4(), size3 = new THREE.Vector3();
  // Clouds drift slowly to the right; [start, height, width in screen heights, speed, mirrored]
  const sky = [[0.03, 0.2, 0.36, 0.0042, 1], [0.27, 0.4, 0.25, 0.0062, -1], [0.62, 0.115, 0.22, 0.0055, 1], [0.7, 0.36, 0.33, 0.0048, -1], [0.98, 0.23, 0.28, 0.0062, 1]].map(([x, y, s, v, f]) => { const m = cloud('#eef4ea', '#c98d1c', f); scene.add(m); return { m, x, y, s, v }; });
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
  const foot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), ink); pole.add(stick, foot); scene.add(pole);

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

  const mouse = { x: 0, y: 0 }, eye = { x: 0, y: 0 }; let w = 1, h = 1, seen = false, frame = 0;
  const v = new THREE.Vector3(), place = (el, x, y, z) => { v.set(x, y, z).project(camera); el.style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px)`; };
  // Scrolling lifts the camera off over the hills (went 0..1) while the flight fades in above this scene.
  const hero = canvas.closest('.hero'); let goal = 0, went = 0, tall = false;
  const travel = () => { goal = Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / Math.max(1, h) / 1.05)); };
  const look = new THREE.Vector3(), rise = () => went * went * (3 - 2 * went);
  function aim() {
    tall = narrow(); const up = rise(); for (const k of [camera, low]) { k.fov = tall ? 44 : 32; k.aspect = w / h; }
    low.position.set(-1.6 + eye.x * 0.7, (tall ? 8.2 : 7) + eye.y * 0.35, tall ? 14.5 : 13.6); low.lookAt(tall ? 0.6 : 0.2, tall ? 4.1 : 5.2, -1); low.updateProjectionMatrix(); low.updateMatrixWorld();
    look.set(tall ? 0.6 : 0.2, (tall ? 4.1 : 5.2) - up * 1.1, -1 - up * 4); camera.position.copy(low.position); camera.position.y += up * 2.6; camera.position.z -= up * 6.5; camera.lookAt(look); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    scene.fog.near = 15 - up * 9; scene.fog.far = 30 - up * 9;
  }
  function draw() {
    aim(); const ridge = tall ? 0.475 : 0.66, R = Math.min(h * 0.315, w * 0.43, (ridge * h - 54) / 1.95); disc.position.copy(seenAt(0.5, ridge - (R / h) * 0.95, -9.5)); disc.scale.setScalar((R / (h / 2)) * Math.tan(THREE.MathUtils.degToRad(low.fov / 2)) * disc.position.distanceTo(low.position));  disc.lookAt(low.position); disc.rotateZ(went * 0.7); disc.userData.turn = 0;
    paint();
    v.set(pole.position.x, pole.position.y + 1, pole.position.z).project(camera);
    const left = ((v.x + 1) / 2) * w, half = tip.offsetWidth / 2, y = Math.max(62, ((1 - v.y) / 2) * h), x = Math.min(w - half - 12, Math.max(half + 12, left)); tip.style.transform = `translate(${x - half}px, ${y}px)`;
    const box = canvas.getBoundingClientRect(), cards = [...hero.querySelectorAll('.hero-foot > *')].map((c) => c.getBoundingClientRect()).filter((c) => c.height).map((c) => ({ left: c.left, right: c.right, top: c.top - box.top, bottom: c.bottom - box.top }));
    const named = hero.querySelector('h1').getBoundingClientRect(), line = { left: named.left, right: named.right, top: named.top - box.top + 12, bottom: named.bottom - box.top - 12 };
    tip.style.opacity = [...cards, line].some((b) => x + half > b.left && x - half < b.right && y > b.top && y - 62 < b.bottom) || went > 0.12 ? 0 : 1;
    // The years stand in one column at the edge, each on its own ridge.
    const edge = tall ? -0.84 : 0.93;
    labels.forEach((el, i) => {
      if (went > 0.12) { el.style.opacity = 0; return; }
      let x = 0; for (let n = 0; n < 6; n++) { v.set(x, toY(points((x / W + 0.5) * (slots - 1), i)), toZ(i)).project(camera); const X = v.x, d = new THREE.Vector3(x + 1, toY(points((x / W + 0.5) * (slots - 1), i)), toZ(i)).project(camera).x - X; x += (edge - X) / d; }
      const y = toY(points((x / W + 0.5) * (slots - 1), i)); place(el, x, y, toZ(i)); v.set(x, y, toZ(i)).project(camera); const sy = ((1 - v.y) / 2) * h, sx = ((v.x + 1) / 2) * w, under = sy > h - 14 || cards.some((b) => sx > b.left - 50 && sx < b.right + 8 && sy > b.top - 14 && sy < b.bottom + 14); let hidden = false;
      for (let s = 0.04; s < 0.9 && !hidden; s += 0.02) { const X = x + (camera.position.x - x) * s, Z = toZ(i) + (camera.position.z - toZ(i)) * s, r = (D / 2 - Z) / ROW; if (r < -0.7) break; hidden = toY(points((X / W + 0.5) * (slots - 1), r)) > y + 0.05 + (camera.position.y - y) * s; }
      el.style.opacity = under || hidden ? 0 : 1; });
  }
  function paint() { const now = calm ? 0 : performance.now() / 1000; fly(now); disc.rotateZ(now * 0.02 - disc.userData.turn); disc.userData.turn = now * 0.02; renderer.render(scene, camera); }
  function loop() { frame = 0; if (!seen || (went === 1 && goal === 1)) return; if (!calm) frame = requestAnimationFrame(loop); const dx = mouse.x - eye.x, dy = mouse.y - eye.y, ds = goal - went; if (Math.abs(dx) + Math.abs(dy) + Math.abs(ds) > 0.002) { eye.x += dx * 0.05; eye.y += dy * 0.05; went = calm || Math.abs(ds) < 0.002 ? goal : went + ds * 0.14; draw(); if (!frame) frame = requestAnimationFrame(loop); } else paint(); }
  const wake = () => { if (!frame) frame = requestAnimationFrame(loop); };
  function size() { w = canvas.clientWidth; h = canvas.clientHeight; renderer.setPixelRatio(sharpness()); renderer.setSize(w, h, false); travel(); draw(); }

  const ray = new THREE.Raycaster();
  function read(e) {
    const b = canvas.getBoundingClientRect(), nx = ((e.clientX - b.left) / b.width) * 2 - 1, ny = 1 - ((e.clientY - b.top) / b.height) * 2;
    if (!calm && e.pointerType !== 'touch') { mouse.x = nx; mouse.y = ny; wake(); }
    if (went > 0.12) return; ray.setFromCamera({ x: nx, y: ny }, camera); const { origin: o, direction: d } = ray.ray;
    for (let t = 4; t < 80; t += 0.05) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t; if (z < -D / 2 - 2 || y < -1) break;
      const r = (D / 2 - z) / ROW, s = (x / W + 0.5) * (slots - 1);
      if (Math.abs(x) < W * 0.8 && z < D / 2 + 1.3 && y <= toY(points(s, r))) { const R = Math.round(Math.min(rows.length - 1, Math.max(0, r))), S = Math.round(s); if (S >= 0 && S < rows[R].length) mark(R, S); break; } }
  }
  canvas.parentElement.addEventListener('pointermove', read); canvas.addEventListener('click', read);
  addEventListener('resize', size); addEventListener('scroll', () => { if (!seen) return; travel(); wake(); }, { passive: true });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { size(); wake(); } }).observe(canvas);
  labels.forEach((el, i) => { el.textContent = names[i]; });
  size(); mark(row - 2, narrow() ? 150 : 205);
}
