import * as THREE from 'three';
import { contours } from 'd3-contour';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { sun as sunDisc } from './engrave.js';
import { Flock } from './lac.js';
import { village, paddy } from './village.js';
import { W, ROW, LOW, HIGH, TALL, STEP, D, slots, days, points, terrace, toY, wave, ease, HAMLET } from './land.js';
import { isNarrow, isCalm, sharpness } from './screen.js';

/*
 * The last scene. The hamlet stands around x = 0. On the home page the whole VN-Index leads up to it from the left as one
 * long ridge: its crest is the index, session by session, and the weather over it is the index against two months before.
 */
const N = days.length, U = 0.054, END = -24, FAR = 40, STRIKE = -0.045, THICK = (STEP / (HIGH - LOW)) * TALL;
const close = days.map((d) => d[1]), X = (i) => END - (N - 1 - i) * U, session = (x) => N - 1 - (END - x) / U;
const START = X(0) - 14, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const mean = (list, i, k) => { let s = 0, n = 0; for (let j = Math.max(0, i - k); j <= Math.min(list.length - 1, i + k); j++) { s += list[j]; n++; } return s / n; };
const at = (list, i) => { const c = clamp(i, 0, list.length - 1), a = Math.min(list.length - 2, Math.floor(c)); return mix(list[a], list[a + 1], c - a); };
const crest = close.map((_, i) => mean(close, i, 5));
/** The index against two months (40 sessions) before, smoothed over three weeks: below it rains, above it the rice ripens. */
const change = close.map((v, i) => v / close[Math.max(0, i - 40)] - 1), trend = change.map((_, i) => mean(change, i, 12));
const rainAt = (i) => (i > N - 1 ? at(rains, N - 1) * clamp(1 - (i - N + 1) / 150) : at(rains, i)), rains = trend.map((v) => ease((-v - 0.015) / 0.12)), ripe = trend.map((v) => ease(v / 0.09));
const strikes = close.flatMap((v, i) => (i && v / close[i - 1] - 1 <= STRIKE ? [i] : []));
/** Index points to landscape: the ridge stands on foothills, so even the lowest day is high ground. */
const lift = (p) => LOW + 400 + (p - LOW) * 1.2;

/** Points of the land anywhere: the ridge of the index to the left, the hamlet's own hills to the right. */
function land(x, z) {
  const home = points((x / W + 0.5) * (slots - 1), (D / 2 - z) / ROW), t = ease((x + 21) / 8); if (t === 1) return home;
  const top = lift(at(crest, session(x))), off = Math.abs(z), n = wave(x, z), near = ease((off - 0.35) / 1.6), low = LOW + 70;
  const down = ease((off - 0.35 + (Math.sin(x * 0.9) * 0.35 + n * 0.4) * near) / (z > 0 ? 7.4 : 5.6));
  return mix(top + (low + 40 - top) * down + n * 42 * near, home, t);
}

const rgb = (h) => new THREE.Color().setStyle(h, THREE.LinearSRGBColorSpace); // sky colours are mixed as CSS mixes them
const SKIES = [['#a9cbbf', '#e6ecd9'], ['#9ccacb', '#eef0d8'], ['#93bfae', '#f0dfa8'], ['#84b3a0', '#efcf92']].map((p) => p.map(rgb)), STORM = ['#4f6664', '#9fb0a6'].map(rgb), DUSK_FOG = rgb('#eec98a');

export function startFlight(canvas) {
  const calm = isCalm(), en = document.documentElement.lang === 'en', small = isNarrow(), journey = canvas.closest('.journey'), legs = [...journey.querySelectorAll('.leg')], full = legs.length > 0;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#eec98a', 15, 30); const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 120), time = { value: 0 };
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, fog: false, uniforms: { uTop: { value: rgb('#84b3a0') }, uLow: { value: rgb('#efcf92') }, uFlash: { value: 0 } }, vertexShader: 'varying float vY; void main() { vY = 1.0 - uv.y; gl_Position = vec4(position.xy, 1.0, 1.0); }', fragmentShader: 'uniform vec3 uTop, uLow; uniform float uFlash; varying float vY; void main() { gl_FragColor = vec4(mix(mix(uTop, uLow, min(1.0, vY / 0.56)), vec3(0.93, 0.95, 0.88), uFlash * 0.45), 1.0); }' }));
  sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

  // One look-up strip along the ridge: how ripe the rice is and how hard it rains, session by session.
  const strip = new Uint8Array(1024 * 4); for (let i = 0; i < 1024; i++) { const s = (i / 1023) * (N - 1); strip.set([at(ripe, s) * 255, at(rains, s) * 255, 0, 255], i * 4); }
  const season = new THREE.DataTexture(strip, 1024, 1); season.minFilter = season.magFilter = THREE.LinearFilter; season.needsUpdate = true;
  const col = (h) => ({ value: new THREE.Color(h) }), water = col('#cfe0d5');
  const soil = new THREE.MeshLambertMaterial();
  soil.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uSeason: { value: season }, uGreen: col('#5f8b2f'), uGreen2: col('#a3b13a'), uGold: col('#dfa21f'), uGold2: col('#ffd257'), uWallA: col('#3d5a2c'), uWallB: col('#2f4a2a'), uDuskA: col('#5f9c8d'), uDuskB: col('#f8cf83'), uWater: water });
    s.vertexShader = `varying vec3 vLand; varying float vTop;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLand = position; vTop = step(0.5, normal.y);');
    s.fragmentShader = `uniform sampler2D uSeason; uniform vec3 uGreen, uGreen2, uGold, uGold2, uWallA, uWallB, uDuskA, uDuskB, uWater; varying vec3 vLand; varying float vTop;\n${s.fragmentShader}`
      .replace('#include <color_fragment>', `float k = floor((vLand.y + (vTop > 0.5 ? 0.02 : 0.0)) / ${THICK.toFixed(6)} + (vTop > 0.5 ? 0.0 : 1.0)), up = k * ${THICK.toFixed(6)} / ${TALL.toFixed(2)}, odd = mod(k, 2.0);
        vec2 now = texture2D(uSeason, vec2((vLand.x - ${X(0).toFixed(3)}) / ${(END - X(0)).toFixed(3)}, 0.5)).rg; float dusk = smoothstep(-25.0, -15.0, vLand.x);
        vec3 field = mix(mix(uGreen, uGreen2, min(1.0, up)), mix(uGold, uGold2, min(1.0, up)), now.r) * (odd > 0.5 ? 0.95 : 1.05);
        field = mix(field, field * vec3(0.62, 0.74, 0.74), now.g);
        vec3 side = mix(field * 0.5, odd > 0.5 ? uWallA : uWallB, dusk);
        vec3 pond = mix(uDuskA, uDuskB, clamp(up * 1.1 + (mod(k, 3.0) - 1.0) * 0.12, 0.0, 1.0));
        float flood = vTop * (1.0 - dusk) * step(k, 5.0) * step(0.5, mod(k + 1.0, 3.0));
        diffuseColor.rgb = vTop > 0.5 ? field : side;`)
      .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, uWater, flood * 0.8); outgoingLight = mix(outgoingLight, pond, vTop * dusk);\n#include <opaque_fragment>');
  };
  /** One stretch of land as a single mesh: stacked contour slabs, each STEP points high. */
  function ground(x0, x1, z0, z1, NX, NZ) {
    const grid = new Float64Array(NX * NZ), px = (i) => x0 + (i / (NX - 1)) * (x1 - x0), pz = (j) => z1 - (j / (NZ - 1)) * (z1 - z0), slabs = []; let max = 0;
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) max = Math.max(max, (grid[j * NX + i] = land(px(i), pz(j))));
    const spot = ([i, j]) => new THREE.Vector2(px(i - 0.5), -pz(j - 0.5));
    for (const { value, coordinates } of contours().size([NX, NZ]).thresholds(Array.from({ length: Math.ceil((max - LOW) / STEP) }, (_, k) => LOW + k * STEP))(grid)) {
      const shapes = coordinates.map(([ring, ...holes]) => { const s = new THREE.Shape(ring.map(spot)); s.holes = holes.map((q) => new THREE.Path(q.map(spot))); return s; }); if (!shapes.length) continue;
      const slab = new THREE.ExtrudeGeometry(shapes, { depth: THICK, bevelEnabled: false }); slab.deleteAttribute('uv'); slabs.push(slab.rotateX(-Math.PI / 2).translate(0, toY(value) - THICK, 0));
    }
    const mesh = new THREE.Mesh(mergeGeometries(slabs), soil); mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh); renderer.shadowMap.needsUpdate = true;
  }
  const level = (x, z) => Math.floor((land(x, z) - LOW) / STEP), top = (x, z) => toY(LOW + level(x, z) * STEP);
  const green = new THREE.Color('#8fb24a'), gold = new THREE.Color('#fff2c4');
  /** Rice on the slope that faces the reader: green while the index waits, golden once it has climbed. */
  function sow(x0, x1) {
    const plants = [], gap = small ? 0.18 : 0.13;
    for (let z = 0.6; z < 8.4; z += gap * 1.5) for (let x = x0; x < x1; x += gap) { const px = x + (rnd() - 0.5) * gap, pz = z + (rnd() - 0.5) * gap * 0.6, l = level(px, pz); if (px > -14 || Math.sin(l * 1.7 + px * 0.12) < -0.35 || level(px, pz + 0.07) !== l || level(px, pz - 0.05) !== l) continue; plants.push([px, toY(LOW + l * STEP), pz, green.clone().lerp(gold, at(ripe, session(px)))]); }
    if (!plants.length) return; const rice = paddy(plants, time, rnd, 1.12); rice.computeBoundingSphere(); scene.add(rice);
  }

  const light = new THREE.DirectionalLight('#fff1cf', 3.1), fill = new THREE.HemisphereLight('#dff0fb', '#9a7a2a', 1.5); light.castShadow = true;
  Object.assign(light.shadow.camera, { left: -13, right: 13, top: 10, bottom: -10, near: 0.5, far: 30 }); light.shadow.mapSize.setScalar(small ? 1024 : 2048); light.shadow.bias = -0.0012; light.shadow.normalBias = 0.03; scene.add(light, light.target, fill);
  let shade = NaN; const shine = (x) => { const s = Math.round(x * 2) / 2; if (s === shade) return; shade = s; light.position.set(s - 9, 7.5, 2); light.target.position.set(s, 0, 0); light.target.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true; };

  // The hamlet is always there; the ridge is laid piece by piece, starting where the reader is.
  ground(-17.5, 17.5, -7.2, 7.2, small ? 220 : 320, small ? 160 : 230);
  const homey = (x, z) => toY(terrace(points((x / W + 0.5) * (slots - 1), (D / 2 - z) / ROW)));
  const hamlet = village(scene, { calm, ground: homey, level: (x, z) => Math.round((homey(x, z) / TALL) * (HIGH - LOW) / STEP), layout: small ? HAMLET.tall : HAMLET.wide });
  const disc = sunDisc('#e06a30', '#a83c16', '#ffc65a', '#c44f1e', '#f6a368'); scene.add(disc);
  const pieces = []; if (full) for (let x = -17.5; x > START - 6; x -= 8) pieces.push(x);
  function build() { const here = lead.x, i = pieces.reduce((b, x, k) => (Math.abs(x - 4 - here) < Math.abs(pieces[b] - 4 - here) ? k : b), 0), [x] = pieces.splice(i, 1), n = small ? 0.16 : 0.115; ground(x - 8, x + n, -6.5, 9, Math.round(8 / n) + 2, Math.round(15.5 / n)); sow(x - 8, x); }

  // Far ranges in the haze give the ridge something to pass in front of.
  const ranges = full ? [[-15, 1.6, 2.2, 0.16, 3], [-24, 3.2, 3.4, 0.1, 9]].map(([z, base, high, f, o]) => { const s = new THREE.Shape(), a = START - 40, b = 60; s.moveTo(a, -4); for (let x = a; x <= b; x += 0.8) s.lineTo(x, base + high * (0.5 + 0.28 * Math.sin(x * f + o) + 0.16 * Math.sin(x * f * 2.7 + o * 2) + 0.06 * Math.sin(x * f * 7.3))); s.lineTo(b, -4); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ fog: false, transparent: true })); m.position.z = z; m.renderOrder = -5 + (z > -20 ? 1 : 0); scene.add(m); return m; }) : [];

  // The flight line is the closing price of every session, drawn as far as the leading bird has come.
  const lineY = (i) => toY(lift(at(close, i))) + 0.16, trail = new LineMaterial({ color: '#c8481c', linewidth: small ? 2.6 : 3.4, fog: false }); let path = null;
  if (full) { path = new Line2(new LineGeometry().setPositions(close.flatMap((_, i) => [X(i), lineY(i), 0.02])), trail); path.frustumCulled = false; scene.add(path); }

  const drops = small ? 900 : 2200, rainy = { uCam: { value: new THREE.Vector3() }, uTime: time, uRain: { value: 0 } };
  const rain = full ? new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: rainy, vertexShader: `attribute float aEnd; uniform vec3 uCam; uniform float uTime; varying float vA; const vec3 B = vec3(${small ? '15.0' : '30.0'}, 13.0, 15.0);
    void main() { vec3 p = position * B; p.y -= uTime * (11.0 + fract(position.x * 91.7) * 4.0); vec3 c = uCam + vec3(4.0, -1.0, -8.0); p = mod(p - c, B) - B * 0.5 + c; p += aEnd * vec3(0.09, 0.5, 0.0); vA = mix(0.75, 0.05, aEnd); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`, fragmentShader: 'uniform float uRain; varying float vA; void main() { gl_FragColor = vec4(0.93, 0.97, 0.96, vA * uRain); }' })) : null;
  if (rain) { const p = [], e = []; for (let i = 0; i < drops; i++) { const v = [rnd(), rnd(), rnd()]; p.push(...v, ...v); e.push(0, 1); } rain.geometry.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); rain.geometry.setAttribute('aEnd', new THREE.Float32BufferAttribute(e, 1)); rain.frustumCulled = false; scene.add(rain); }
  const boltLook = new LineMaterial({ color: '#fffbe6', linewidth: small ? 3 : 4.5, fog: false, transparent: true }), bolt = new LineSegments2(new LineSegmentsGeometry(), boltLook); bolt.visible = false; bolt.frustumCulled = false; scene.add(bolt);
  let struck = -9, last = null;
  /** Lightning belongs to a session: it comes down on the crest of a day that lost more than 4.5%. */
  function strike(i) { const p = [], y0 = lineY(i), high = y0 + 8; const n = 26; for (let k = 0; k <= n; k++) { const t = k / n, w = Math.min(1, (1 - t) * 5) * 0.42; p.push([X(i) + (1 - t) * 1.6 + Math.sin(k * 0.9 + i) * 0.22 * (1 - t) + (k % 2 ? 1 : -1) * w * (0.35 + rnd() * 0.65), mix(high, y0, t) + (rnd() - 0.5) * 0.12, 0]); }
    const legs_ = []; for (let k = 0; k < n; k++) legs_.push(...p[k], ...p[k + 1]); for (const [from, dir, len] of [[13, 1, 7], [18, -1, 5]]) { let q = p[from]; for (let k = 0; k < len; k++) { const to = [q[0] + dir * (0.1 + rnd() * 0.3) + (k % 2 ? 0.1 : -0.1), q[1] - 0.2 - rnd() * 0.12, 0]; legs_.push(...q, ...to); q = to; } }
    bolt.geometry.dispose(); bolt.geometry = new LineSegmentsGeometry().setPositions(legs_); struck = time.value; bolt.visible = true; }

  const count = full ? 5 : 3, flock = new Flock(count, 2.2); scene.add(flock.group);
  const V = [[0, 0, 0], [-1.15, 0.34, -0.7], [-1.35, -0.42, 0.75], [-2.35, 0.62, -1.3], [-2.6, -0.1, 1.45]];
  const nests = small ? [[1.15, 3.1], [1.75, 2.3], [2.15, 3.5], [0.75, 4.2], [2.6, 2.9]] : [[2.5, 2.1], [4.0, 1.5], [3.7, 2.9], [2.2, 3.7], [5.3, 2.2]];
  const lead = new THREE.Vector3(), m = new THREE.Matrix4(), r = new THREE.Matrix4(), v = new THREE.Vector3(), size3 = new THREE.Vector3();

  // How far along: 0 is the opening text, 1..7 the stops, 8 the hamlet.
  const spots = [session(X(0) - 5), ...legs.slice(1).map((l) => days.findIndex((d) => d[0] === l.dataset.day)), session(-7)], LAST = spots.length - 1;
  const footer = journey.querySelector('footer'), words = footer.querySelector('.links'), tip = journey.querySelector('.tip'), section = journey.querySelector('.flight'), bar = document.querySelector('.nav'), signs = [...journey.querySelectorAll('.years span')];
  const firsts = signs.map((el) => days.findIndex((d) => d[0].startsWith(el.textContent)));
  let goal = LAST, went = NaN, w = 1, h = 1, tall = false, seen = false, frame = 0, marks = []; const mouse = { x: 0, y: 0 }, eye = { x: 0, y: 0 };
  function measure() { const y0 = scrollY, upright = isNarrow(), mid = (l) => { const b = (upright ? l : l.firstElementChild).getBoundingClientRect(); return b.top + y0 + b.height / 2 - innerHeight * (upright ? 0.5 : 0.67); }; marks = [...legs.map(mid), Math.max(1, footer.getBoundingClientRect().bottom + y0 - innerHeight)]; }
  function travel() { if (!full) return; const y = scrollY; let i = 0; while (i < marks.length - 2 && y > marks[i + 1]) i++; goal = clamp(i + (y - marks[i]) / Math.max(1, marks[i + 1] - marks[i]), 0, LAST); if (calm) goal = Math.round(goal); }

  const fmt = new Intl.NumberFormat(en ? 'en-GB' : 'vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), place = (el, p, dy = 0) => { v.copy(p).project(camera); const x = ((v.x + 1) / 2) * w, y = ((1 - v.y) / 2) * h; el.style.transform = `translate(${x}px, ${y + dy}px) translate(-50%, -100%)`; return [x, y, v.z < 1]; };
  const fly = new THREE.Vector3(), aimAt = new THREE.Vector3(), quat = new THREE.Quaternion(), mixed = [new THREE.Color(), new THREE.Color()], c1 = new THREE.Color();
  function draw() {
    tall = isNarrow(); const i = Math.min(LAST - 1, Math.floor(went)), t = went - i, slow = mix(t, t * t * (3 - 2 * t), 0.86), now = mix(spots[i], spots[i + 1], slow), final = full ? went - (LAST - 1) : 1;
    const land_ = full ? ease((final - 0.3) / 0.66) : 1, rest = full ? ease((final - 0.26) / 0.66) : 1, sec = time.value;
    // The flock follows the closes, then leaves the line and comes down to the fields by the road.
    const past = now - (N - 1), y = lineY(now); lead.set(X(now), past > 0 ? mix(y, 3.6, ease(past / 220)) : y, 0.02);
    // Camera: beside the flock and a little ahead of it, then the resting view of the hamlet.
    const wet = rainAt(now), dark = Math.max(wet, ...strikes.map((k) => 0.8 * ease(1.5 - Math.abs(now - k) / 9)));
    if (full) { fly.set(lead.x + (tall ? -1.6 : -5.6) + eye.x * 0.5, lead.y + (tall ? 2.7 : 2.0) - wet * 0.9 + eye.y * 0.3, tall ? 11.5 : 10.4); aimAt.set(lead.x - (tall ? -0.5 : 0.55), lead.y - (tall ? 1.9 : 0.7), 0); }
    camera.fov = full ? mix(tall ? 46 : 36, tall ? 44 : 32, land_) : tall ? 44 : 32; camera.aspect = w / h;
    camera.position.set(-1.6 + eye.x * 0.7, (tall ? 8.2 : 7) + eye.y * 0.35, tall ? 14.5 : 13.6); camera.lookAt(tall ? 0.6 : 0.2, 4.1, -1); disc.scale.setScalar(tall ? 1.7 : 2.5); disc.position.set(tall ? 2.6 : 5.6, tall ? 2.35 : 2.7, -9.5); disc.lookAt(camera.position); disc.rotateZ(full ? (1 - land_) * -1.2 : 0);
    if (land_ < 1) { quat.copy(camera.quaternion); v.copy(camera.position); camera.position.copy(fly); camera.lookAt(aimAt); camera.quaternion.slerp(quat, land_); camera.position.lerp(v, land_); }
    // In a low window the hills step down so that they never run behind the links.
    const over = words.getBoundingClientRect().bottom - footer.getBoundingClientRect().top + 22 - h * 0.485; if (over > 0) camera.setViewOffset(w, h, 0, -Math.min(over, h * 0.16) * land_, w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix(); camera.updateMatrixWorld(); shine(mix(lead.x + 3, 0, land_));

    // Sky, haze and light: morning at the start, dusk at the hamlet, and the weather of the index on top.
    const day = full ? clamp(now / (N + 260)) * 3 : 3, a = Math.min(2, Math.floor(day)), glow = clamp((sec - struck) / 0.5), flash = calm ? 0 : (1 - glow) ** 2, u = sky.material.uniforms;
    for (const k of [0, 1]) mixed[k].copy(SKIES[a][k]).lerp(SKIES[a + 1][k], day - a).lerp(STORM[k], dark * 0.9);
    u.uTop.value.copy(mixed[0]); u.uLow.value.copy(mixed[1]); u.uFlash.value = flash; c1.copy(mixed[1]).lerp(DUSK_FOG, land_); scene.fog.color.setRGB(c1.r, c1.g, c1.b, THREE.SRGBColorSpace); scene.fog.near = mix(13, 15, land_); scene.fog.far = mix(FAR, 30, land_); water.value.copy(scene.fog.color);
    light.intensity = 3.1 * (1 - dark * 0.72) + flash * 1.5; fill.intensity = mix(1.5, 1.7, dark); fill.color.set('#dff0fb');
    for (const [k, r_] of ranges.entries()) { c1.copy(mixed[0]).multiplyScalar(0.82).lerp(mixed[1], k ? 0.72 : 0.42); r_.material.color.setRGB(c1.r, c1.g, c1.b, THREE.SRGBColorSpace); r_.material.opacity = 1 - land_; r_.visible = land_ < 1; }
    if (rain) { rainy.uRain.value = calm ? wet * 0.45 : wet * 0.75; rain.visible = wet > 0.02; rainy.uCam.value.copy(camera.position); }
    const mood = dark > 0.72 && final < 0.5 ? 'storm' : 'flight'; if (section && section.dataset.nav !== mood) { section.dataset.nav = mood; if (/storm|flight/.test(bar.dataset.tone)) bar.dataset.tone = mood; }
    if (path) path.geometry.instanceCount = Math.max(0, Math.min(N - 1, Math.floor(now))); if (path) path.visible = now > 1;
    if (last !== null && !calm && Math.abs(now - last) > 0.01 && sec - struck > 0.9) { const s = strikes.find((k) => (last < k && now >= k) || (last > k && now <= k)); if (s !== undefined) strike(s); else if (Math.abs(now - last) < 30) { const n = strikes.find((k) => Math.abs(now - k) < 0.6 && Math.abs(last - k) >= 0.6); if (n !== undefined) strike(n); } } last = now;
    if (calm) { const n = strikes.find((k) => k === Math.round(now)); if (n !== undefined && !bolt.visible) strike(n); else if (n === undefined) bolt.visible = false; } else { bolt.visible = glow < 1; boltLook.opacity = 1 - glow ** 3; }

    const slope = Math.atan2(lineY(Math.min(N - 1, now + 6)) - lineY(Math.max(0, now - 6)), 12 * U);
    for (let b = 0; b < count; b++) {
      const [nx, nz] = nests[b], beat = sec * 5.2 - b * 0.9, own = full ? ease(rest * 1.28 - b * 0.07) : 1, bob = calm ? 0 : Math.sin(sec * 1.1 + b * 1.7) * 0.05, tilt = clamp(slope, -0.6, 0.6) * (1 - own) * 0.55;
      const fx = lead.x + V[b][0], fy = lead.y + V[b][1] + 0.18 + bob, fz = V[b][2], big = mix(b ? 0.0043 : 0.0056, 0.0031, own) * (tall ? 0.8 : 1);
      const px = mix(fx, nx, own), py = mix(fy, homey(nx, nz) + 0.3, own) + Math.sin(own * Math.PI) * 0.7, pz = mix(fz, nz, own);
      m.makeRotationY(own * [0.15, -0.35, 0.3, -0.1, 0.45][b]).multiply(r.makeRotationZ(tilt - Math.sin(own * Math.PI) * 0.35)).scale(size3.setScalar(big)).setPosition(px, py, pz); flock.set(b, m, own > 0.98 ? 0.25 : calm ? 0.45 : 0.22 + Math.sin(beat) * 0.55, ease((own - 0.75) / 0.25));
    }
    flock.done();
    if (!full) return; footer.firstElementChild.style.opacity = clamp((final - 0.8) / 0.16);
    const s = clamp(Math.round(now), 0, N - 1), still = Math.abs(went - Math.round(went)) < 0.1, show = went > 0.25 && final < 0.42 && !(still && Math.round(went) > 0);
    tip.querySelector('b').textContent = `${fmt.format(close[s])} ${en ? 'points' : 'điểm'}`; tip.querySelector('span').textContent = en ? new Date(`${days[s][0]}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : days[s][0].split('-').reverse().join('/');
    v.set(lead.x + 0.1, lead.y + 0.75, 0); place(tip, v.clone(), 0); tip.style.opacity = show ? 1 : 0;
    const box = canvas.getBoundingClientRect(), cards = legs.map((l) => l.firstElementChild.getBoundingClientRect()).filter((b) => b.bottom > 0 && b.top < innerHeight);
    signs.forEach((el, k) => { const x = X(firsts[k]), z = tall ? 3 : 2.9; fly.set(x, top(x, z) + 0.1, z); const [sx, sy, ok] = place(el, fly), half = el.offsetWidth / 2, tallness = el.offsetHeight, hidden = cards.some((b) => sx + half > b.left && sx - half < b.right && sy > b.top - box.top && sy - tallness < b.bottom - box.top); el.style.opacity = ok && !hidden && sx > -80 && sx < w + 80 && final < 0.4 ? clamp(1 - (Math.abs(x - lead.x) - 7) / 5) : 0; });
    legs.forEach((l) => { const b = l.firstElementChild.getBoundingClientRect(), edge = tall ? h * 0.42 : 84; l.firstElementChild.style.opacity = clamp((b.top - edge) / 90 + 1); });
  }
  function paint() { hamlet.sway(time.value); renderer.render(scene, camera); }
  const clock = performance.now();
  function loop() {
    frame = 0; if (!seen) return; if (!calm) { frame = requestAnimationFrame(loop); time.value = (performance.now() - clock) / 1000; }
    if (full && pieces.length) { build(); if (calm) wake(); }
    eye.x += (mouse.x - eye.x) * 0.05; eye.y += (mouse.y - eye.y) * 0.05; const gap = goal - went; went = calm || Math.abs(gap) < 0.0004 ? goal : went + gap * 0.09; draw(); paint();
  }
  const wake = () => { if (!frame) frame = requestAnimationFrame(loop); };
  function size() { w = canvas.clientWidth; h = canvas.clientHeight; renderer.setPixelRatio(sharpness()); renderer.setSize(w, h, false); trail.resolution.set(w, h); boltLook.resolution.set(w, h); measure(); travel(); if (Number.isNaN(went)) went = goal; draw(); paint(); }
  addEventListener('resize', size); addEventListener('scroll', () => { if (!seen) return; travel(); wake(); }, { passive: true });
  if (!calm) journey.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; mouse.x = (e.clientX / innerWidth) * 2 - 1; mouse.y = 1 - (e.clientY / innerHeight) * 2; });
  new ResizeObserver(() => { measure(); travel(); }).observe(document.body);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { size(); wake(); } }).observe(canvas); size();
}
