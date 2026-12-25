import * as THREE from 'three';
import { contours } from 'd3-contour';
import { sun as sunDisc } from './engrave.js';
import { Flock } from './lac.js';
import { village } from './village.js';
import { cloud } from './figures.js';
import days from './vnindex.json';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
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

// Past the first and last session there is no data, only landscape: the hills wind down in terraces to a valley.
const FLOOR = LOW - 5 * STEP, wave = (x, z) => Math.sin(x * 0.55 + z * 0.35) + Math.sin(z * 0.8 - x * 0.27 + 1.7) * 0.8 + Math.sin(x * 1.25 + z * 1.05 + 0.6) * 0.45;
const ease = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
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

// Where the hamlet stands: [x, z, turn, size]; people also bend; areca palms are [x, z, height, size].
const HAMLET = {
  wide: { houses: [[-3.6, -1.9, 0.35, 1], [-2.1, -2.5, -0.15, 0.95], [-4.9, -2.7, 0.5, 0.9], [-0.6, -1.7, -0.4, 0.95]], hut: [3.5, -5.5, -0.35, 1.15], buffalo: [1.8, 0.35, 2.7, 0.75],
    areca: [[-4.4, -1.8, 1.9, 1], [-2.9, -2.9, 2.1, 1], [-1.4, -2.6, 1.8, 1], [0.2, -2.1, 2, 1]], bamboo: [[-5.9, -2.2, 1.1], [5.9, -2.6, 1.2], [6.5, -2.2, 1]],
    people: [[3.1, -0.3, -0.6, 0.62, 0.8], [3.8, -0.7, 0.5, 0.62, 0.9], [0.75, 0.9, 1.3, 0.62, 0]],
    roads: [[[-0.6, 6], [0.2, 3.6], [-0.9, 1.8], [-0.1, 0.2], [-1.6, -1], [-3.6, -1]], [[-0.1, 0.2], [1.3, -1.1], [2.4, -2.4], [1.9, -3.6], [2.9, -4.5], [3.4, -5]]], rice: [-9.5, 9.5, -5.2, 5.5], gap: 0.105 },
  tall: { houses: [[-1.6, -1.9, 0.35, 0.95], [0, -2.4, -0.2, 0.9]], hut: [2.1, -5.5, -0.35, 1.15], buffalo: [1.35, 0.7, 2.7, 0.75],
    areca: [[-2.4, -2.1, 1.9, 1], [-0.8, -2.8, 2.1, 1]], bamboo: [[2.9, -2.4, 1.1]], people: [[2.3, -0.1, -0.6, 0.62, 0.8], [0.45, 0.9, 1.3, 0.62, 0]],
    roads: [[[-0.8, 6], [0, 3.4], [-0.9, 1.8], [-0.2, 0.2], [-0.8, -1.1], [-1.6, -1.2]], [[-0.2, 0.2], [0.9, -1.2], [1.7, -2.6], [1.3, -3.7], [2, -5]]], rice: [-4.6, 5, -5.2, 7], gap: 0.115 },
};

/** The hills of the VN-Index. With { water: true } the same hills stand flooded at dusk, still and without data points. */
export function startTerrain(canvas, tip, labels, { water = false } = {}) {
  const calm = isCalm(), en = document.documentElement.lang === 'en';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(water ? '#eec98a' : '#e2ebe0', 15, 30);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 120), low = new THREE.PerspectiveCamera(32, 1, 0.1, 120), high = new THREE.Object3D();

  // Stacked contour slabs: each terrace is one flat step of STEP points with a clean wall.
  const NX = isNarrow() ? 220 : 320, NZ = isNarrow() ? 160 : 230, edgeX = water ? 0.42 : 0.62, edgeZ = water ? 1.1 : 4.6, grid = new Float64Array(NX * NZ);
  const gx = (i) => (i / (NX - 1)) * (1 + edgeX * 2) - edgeX, gz = (j) => (j / (NZ - 1)) * (rows.length - 1 + edgeZ * 2) - edgeZ;
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) grid[j * NX + i] = water ? points(gx(i) * (slots - 1), gz(j)) : land((gx(i) - 0.5) * W, D / 2 - gz(j) * ROW);
  // From above, the far side of the land dissolves into mist instead of ending in a cut.
  const mist = { value: 0 }, upright = { value: 0 }, misty = (m) => { if (!water) m.onBeforeCompile = (s) => { s.uniforms.uMist = mist; s.uniforms.uUpright = upright; s.vertexShader = `varying vec3 vLand;\n${s.vertexShader}`.replace('#include <project_vertex>', '#include <project_vertex>\nvLand = (modelMatrix * vec4(transformed, 1.0)).xyz;'); s.fragmentShader = `uniform float uMist, uUpright; varying vec3 vLand;\n${s.fragmentShader}`.replace('#include <dithering_fragment>', `float gone = smoothstep(0.0, 1.0, uUpright > 0.5 ? max((-vLand.x - ${(W / 2 + 0.9).toFixed(2)}) / 1.5, (-vLand.z - ${(D / 2 + 3.5).toFixed(2)}) / 3.0) : (max(0.0, -vLand.z - ${(D / 2 + 1.2).toFixed(2)}) + max(0.0, abs(vLand.x) - ${(W / 2 + 1.5).toFixed(2)}) * 0.3 * smoothstep(5.0, -4.0, vLand.z)) / 3.4) * uMist; gl_FragColor *= 1.0 - gone;`); }; return m; };
  const c = new THREE.Color(), at = ([i, j]) => new THREE.Vector2((gx(i - 0.5) - 0.5) * W, gz(j - 0.5) * ROW - D / 2), thick = (STEP / (HIGH - LOW)) * TALL;
  for (const { value, coordinates } of contours().size([NX, NZ]).thresholds(Array.from({ length: Math.ceil((HIGH - FLOOR) / STEP) }, (_, k) => FLOOR + k * STEP).filter((v) => !water || v >= LOW))(grid)) {
    const shapes = coordinates.map(([ring, ...holes]) => { const s = new THREE.Shape(ring.map(at)); s.holes = holes.map((q) => new THREE.Path(q.map(at))); return s; });
    if (!shapes.length) continue;
    const slab = new THREE.ExtrudeGeometry(shapes, { depth: thick, bevelEnabled: false }); slab.rotateX(-Math.PI / 2);
    tint((value - LOW) / (HIGH - LOW), c); const k = Math.round((value - LOW) / STEP);
    const mesh = new THREE.Mesh(slab, water ? [new THREE.MeshBasicMaterial({ color: new THREE.Color('#5f9c8d').lerp(new THREE.Color('#f8cf83'), Math.min(1, Math.max(0, (value - LOW) / (HIGH - LOW) * 1.1 + (k % 3 - 1) * 0.12))) }), new THREE.MeshLambertMaterial({ color: k % 2 ? '#3d5a2c' : '#2f4a2a' })] : [misty(new THREE.MeshLambertMaterial({ color: c.clone().multiplyScalar(k % 2 ? 0.94 : 1.04) })), misty(new THREE.MeshLambertMaterial({ color: c.clone().multiplyScalar(0.5) }))]);
    mesh.position.y = toY(value) - thick; mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh);
  }
  const sun = new THREE.DirectionalLight('#fff1cf', 3.1); sun.position.set(-9, 7.5, 2).multiplyScalar(water ? 1 : 2.4); sun.castShadow = true;
  Object.assign(sun.shadow.camera, water ? { left: -13, right: 13, top: 10, bottom: -10, near: 0.5, far: 30 } : { left: -16, right: 16, top: 17, bottom: -17, near: 0.5, far: 60 }); sun.shadow.mapSize.setScalar(isNarrow() ? 1024 : 2048); sun.shadow.bias = -0.0012; sun.shadow.normalBias = 0.03;
  scene.add(sun, new THREE.HemisphereLight('#dff0fb', '#9a7a2a', 1.5));

  renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;

  const disc = water ? sunDisc('#e06a30', '#a83c16', '#ffc65a', '#c44f1e', '#f6a368') : sunDisc('#6ba18d', '#2f6350', '#efb63a', '#457f6b', '#b9dac6'); scene.add(disc);
  const stone = (x, z) => terrace(points((x / W + 0.5) * (slots - 1), (D / 2 - z) / ROW));
  const hamlet = water ? village(scene, { calm, ground: (x, z) => toY(stone(x, z)), level: (x, z) => Math.round((stone(x, z) - LOW) / STEP), layout: isNarrow() ? HAMLET.tall : HAMLET.wide }) : null;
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

  // One footpath per year, exactly as long as its sessions: from above it shows which strip is which.
  const trail = new LineMaterial({ color: '#fff6da', linewidth: 2.2, transparent: true, opacity: 0 });
  const trails = tip ? rows.map((days_, i) => { const line = new Line2(new LineGeometry().setPositions(days_.flatMap((_, d) => [toX(d), toY(terrace(points(d, i))) + 0.03, toZ(i)])), trail); scene.add(line); return line; }) : [];
  const months = tip ? [1, 4, 7, 10].map((m) => { const el = document.createElement('span'); el.className = 'month'; el.textContent = en ? ['Jan', 'Apr', 'Jul', 'Oct'][(m - 1) / 3] : `${isNarrow() ? 'T' : 'Tháng '}${m}`; labels[0].parentElement.append(el); return { el, x: toX(rows[0].findIndex(([d]) => +d.slice(5, 7) === m)) }; }) : [];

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
  // Scrolling the opening lifts the camera (rise 0..1) until all seven strips lie open below it.
  const hero = tip && canvas.closest('.hero'), bar = hero?.querySelector('.field-bar'), words = water ? canvas.parentElement.querySelector('.links') : null; let goal = 0, went = 0, rise = 0, tall = false, shift = 0;
  const travel = () => { goal = hero ? Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / Math.max(1, hero.offsetHeight - innerHeight) / 0.72)) : 0; };
  const from = new THREE.Quaternion(), look = new THREE.Vector3();
  function aim() {
    tall = narrow(); upright.value = tall ? 1 : 0; rise = went * went * (3 - 2 * went); mist.value = Math.min(1, Math.max(0, (rise - 0.2) * 3)); const lift = Math.min(1, went * 3);
    for (const k of [camera, low]) { k.fov = tall ? 44 : 32; k.aspect = w / h; }
    low.position.set(-1.6 + eye.x * 0.7, (tall ? 8.2 : 7) + eye.y * 0.35, tall ? 14.5 : 13.6); low.lookAt(tall ? 0.6 : 0.2, tall || water ? 4.1 : 5.2, -1); low.updateProjectionMatrix(); low.updateMatrixWorld();
    camera.position.copy(low.position); camera.quaternion.copy(low.quaternion); camera.clearViewOffset(); shift = 0;
    if (rise > 0) {
      // Upright screens turn a quarter: the strips become columns, January at the top, 2020 on the left.
      const top = (bar.offsetTop + bar.offsetHeight) / h + (tall ? 0 : 0.055), room = 1 - top - 0.03, half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), wide = (tall ? D + 2.6 : W + 3.4) / 2 / (half * camera.aspect), high_ = (tall ? W + 2.4 : D + 3.1) * (tall ? 0.94 : 0.86) / 2 / (half * room), far = Math.max(wide, high_) + 1.6, tilt = tall ? 1.2 : 0.8;
      look.set(tall ? 0 : -0.35, 0.9, tall ? 0 : 0.1); high.position.set(tall ? Math.cos(tilt) * far : look.x + eye.x * 0.5, look.y + Math.sin(tilt) * far, tall ? eye.x * 0.3 : look.z + Math.cos(tilt) * far);
      from.copy(low.quaternion); camera.position.lerp(high.position, rise); const save = camera.position.clone(); camera.position.copy(high.position); camera.lookAt(look); high.quaternion.copy(camera.quaternion); camera.position.copy(save); camera.quaternion.copy(from).slerp(high.quaternion, rise);
      shift = -(top + (room - 1) / 2 + 0.0) * h * rise; camera.setViewOffset(w, h, 0, shift, w, h);
      scene.fog.near = 15 + rise * 60; scene.fog.far = 30 + rise * 90;
    } else { scene.fog.near = 15; scene.fog.far = 30; }
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    // In a low window the hills step down so that they never run behind the links.
    if (words) { const over = words.getBoundingClientRect().bottom - canvas.getBoundingClientRect().top + 22 - h * 0.485; if (over > 0) { shift = -Math.min(over, h * 0.16); for (const k of [camera, low]) { k.setViewOffset(w, h, 0, shift, w, h); k.updateMatrixWorld(); } } else low.clearViewOffset(); }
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
    const open = Math.max(0, (rise - 0.85) / 0.15); trail.opacity = open * 0.9; for (const t of trails) t.visible = open > 0;
    for (const { el, x } of months) { place(el, x, toY(land(x, D / 2 + 0.9)), D / 2 + 0.9); el.style.transform += ' translate(-50%, 0)'; el.style.opacity = open; }
    let last = Infinity; const line_ = parseFloat(getComputedStyle(labels[0]).fontSize) * 0.98;
    labels.forEach((el, i) => {
      if (rise > 0.5) { place(el, -W / 2 - (tall ? 0.75 : 0.7), toY(points(0, i)), toZ(i)); if (!tall) { const X = ((v.x + 1) / 2) * w, Y = ((1 - v.y) / 2) * h; const y = Math.min(Y, last - line_); el.style.transform = `translate(${X}px, ${y}px)`; last = y; } el.style.transform += ' translate(-50%, 0)'; el.style.opacity = open; return; }
      if (rise > 0.06) { el.style.opacity = 0; return; }
      let x = 0; for (let n = 0; n < 6; n++) { v.set(x, toY(points((x / W + 0.5) * (slots - 1), i)), toZ(i)).project(camera); const X = v.x, d = new THREE.Vector3(x + 1, toY(points((x / W + 0.5) * (slots - 1), i)), toZ(i)).project(camera).x - X; x += (edge - X) / d; }
      const y = toY(points((x / W + 0.5) * (slots - 1), i)); place(el, x, y, toZ(i)); v.set(x, y, toZ(i)).project(camera); const sy = ((1 - v.y) / 2) * h, sx = ((v.x + 1) / 2) * w, under = sy > h - 14 || cards.some((b) => sx > b.left - 50 && sx < b.right + 8 && sy > b.top - 14 && sy < b.bottom + 14); let hidden = false;
      for (let s = 0.04; s < 0.9 && !hidden; s += 0.02) { const X = x + (camera.position.x - x) * s, Z = toZ(i) + (camera.position.z - toZ(i)) * s, r = (D / 2 - Z) / ROW; if (r < -0.7) break; hidden = toY(points((X / W + 0.5) * (slots - 1), r)) > y + 0.05 + (camera.position.y - y) * s; }
      el.style.opacity = under || hidden ? 0 : 1; });
  }
  function paint() { hamlet?.sway(performance.now() / 1000); if (flock) { const now = calm ? 0 : performance.now() / 1000; fly(now); disc.rotateZ(now * 0.02 - disc.userData.turn); disc.userData.turn = now * 0.02; } renderer.render(scene, camera); }
  function loop() { frame = 0; if (!seen) return; if (!calm) frame = requestAnimationFrame(loop); const dx = mouse.x - eye.x, dy = mouse.y - eye.y, ds = goal - went; if (Math.abs(dx) + Math.abs(dy) + Math.abs(ds) > 0.002) { eye.x += dx * 0.05; eye.y += dy * 0.05; went = calm || Math.abs(ds) < 0.002 ? goal : went + ds * 0.14; draw(); if (!frame) frame = requestAnimationFrame(loop); } else paint(); }
  const wake = () => { if (!frame) frame = requestAnimationFrame(loop); };
  function size() { w = canvas.clientWidth; h = canvas.clientHeight; renderer.setPixelRatio(sharpness()); renderer.setSize(w, h, false); trail.resolution.set(w, h); travel(); draw(); }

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
