import * as THREE from 'three';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { sun as sunDisc } from './engrave.js';
import { Flock } from './lac.js';
import { paddy } from './village.js';
import { fields, daylight } from './soil.js';
import { LOW, STEP, days, toY, wave, ease } from './land.js';
import { follower } from './passage.js';
import { isNarrow, isCalm, sharpness } from './screen.js';

/*
 * The flight over the VN-Index. All seven years stand in one long ridge whose crest is the index, session by session,
 * and the weather over it is the index against two months before. The land goes by at the pace of the scroll,
 * a little slower at each stop; scrolling back turns the birds round.
 */
const N = days.length, U = 0.044, STRIKE = -0.045, CLEAR = 0.74;
const close = days.map((d) => d[1]), X = (i) => (i - N + 1) * U, session = (x) => x / U + N - 1;
const START = X(0) - 13, FINISH = 34, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const mean = (list, i, k) => { let s = 0, n = 0; for (let j = Math.max(0, i - k); j <= Math.min(list.length - 1, i + k); j++) { s += list[j]; n++; } return s / n; };
const at = (list, i) => { const c = clamp(i, 0, list.length - 1), a = Math.min(list.length - 2, Math.floor(c)); return mix(list[a], list[a + 1], c - a); };
const crest = close.map((_, i) => mean(close, i, 5));
/** The index against two months (40 sessions) before, smoothed over five weeks: below it rains, above it the rice ripens. */
const change = close.map((v, i) => v / close[Math.max(0, i - 40)] - 1), trend = change.map((_, i) => mean(change, i, 12));
const rains = trend.map((v) => ease((-v - 0.015) / 0.12)), ripe = trend.map((v) => ease(v / 0.09)), rainAt = (i) => at(rains, i) * clamp(1 - (i - N + 1) / 60);
const strikes = close.flatMap((v, i) => (i && v / close[i - 1] - 1 <= STRIKE ? [i] : []));
/** Index points to landscape: the ridge stands on foothills, so even the lowest day is high ground. */
const lift = (p) => LOW + 400 + (p - LOW) * 1.2, lineY = (i) => toY(lift(at(close, i))) + 0.16;
/** The height the flock keeps: over the highest ground within a few weeks, then smoothed, so no wing touches a field. */
const roof = close.map((_, i) => { let m = 0; for (let j = Math.max(0, i - 22); j <= Math.min(N - 1, i + 22); j++) m = Math.max(m, close[j]); return toY(lift(m)) + 0.16; }), path = roof.map((_, i) => mean(roof, i, 14));
const height = (x) => at(path, session(x)) + CLEAR;
/** The camera keeps to a much calmer line than the birds, so the picture does not bob with the index. */
const calmer = path.map((_, i) => mean(path, i, 48)), wetter = rains.map((_, i) => mean(rains, i, 48));

function land(x, z) {
  const top = mix(lift(at(crest, session(x))), LOW + 330, ease((x - 2) / 13)), off = Math.abs(z), n = wave(x, z), near = ease((off - 0.35) / 1.6), low = LOW + 110;
  const down = ease((off - 0.35 + (Math.sin(x * 0.9) * 0.35 + n * 0.4) * near) / (z > 0 ? 7.4 : 5.6));
  return mix(top, low, down) + n * 42 * near;
}

const rgb = (h) => new THREE.Color().setStyle(h, THREE.LinearSRGBColorSpace); // sky colours are mixed as CSS mixes them
const SKIES = [['#bfd9cd', '#e6ecd9'], ['#9ccacb', '#eef0d8'], ['#93bfae', '#f0dfa8'], ['#84b3a0', '#efcf92']].map((p) => p.map(rgb)), STORM = ['#4f6664', '#9fb0a6'].map(rgb);

export function startFlight(canvas) {
  const hero = canvas.closest('.hero'), stage = canvas.closest('.flight'), calm = isCalm(), en = document.documentElement.lang === 'en', small = isNarrow();
  const cards = [...stage.querySelectorAll('.leg')], tip = stage.querySelector('.tip'), leave = stage.querySelector('.leave');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#e6ecd9', 13, 40); const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 120), time = { value: 0 };
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, fog: false, uniforms: { uTop: { value: rgb('#84b3a0') }, uLow: { value: rgb('#efcf92') }, uFlash: { value: 0 } }, vertexShader: 'varying float vY; void main() { vY = 1.0 - uv.y; gl_Position = vec4(position.xy, 1.0, 1.0); }', fragmentShader: 'uniform vec3 uTop, uLow; uniform float uFlash; varying float vY; void main() { gl_FragColor = vec4(mix(mix(uTop, uLow, min(1.0, vY / 0.56)), vec3(0.93, 0.95, 0.88), uFlash * 0.28), 1.0); }' }));
  sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

  const strip = new Uint8Array(1024 * 4); for (let i = 0; i < 1024; i++) { const s = (i / 1023) * (N - 1); strip.set([at(ripe, s) * 255, at(rains, s) * 255, 0, 255], i * 4); }
  const season = new THREE.DataTexture(strip, 1024, 1); season.minFilter = season.magFilter = THREE.LinearFilter; season.needsUpdate = true;
  const { lay, water } = fields(scene, { land, season, from: X(0), to: 0 }), { light, fill, over } = daylight(scene, small);
  const level = (x, z) => Math.floor((land(x, z) - LOW) / STEP), top = (x, z) => toY(LOW + level(x, z) * STEP), green = new THREE.Color('#8fb24a'), gold = new THREE.Color('#fff2c4');
  /** Rice on the slope that faces the reader: green while the index waits, golden once it has climbed. */
  function sow(x0, x1) {
    const plants = [], gap = small ? 0.18 : 0.13;
    for (let z = 0.6; z < 8.4; z += gap * 1.5) for (let x = x0; x < x1; x += gap) { const px = x + (rnd() - 0.5) * gap, pz = z + (rnd() - 0.5) * gap * 0.6, l = level(px, pz); if (Math.sin(l * 1.7 + px * 0.12) < -0.35 || level(px, pz + 0.07) !== l || level(px, pz - 0.05) !== l) continue; plants.push([px, toY(LOW + l * STEP), pz, green.clone().lerp(gold, at(ripe, session(px)))]); }
    if (!plants.length) return; const rice = paddy(plants, time, rnd, 1.12); rice.computeBoundingSphere(); scene.add(rice);
  }
  // The ridge is laid piece by piece, starting where the reader is.
  const lead = new THREE.Vector3(X(0), 0, 0), pieces = []; for (let x = START - 6; x < FINISH; x += 8) pieces.push(x);
  function build() { const i = pieces.reduce((b, x, k) => (Math.abs(x + 4 - lead.x) < Math.abs(pieces[b] + 4 - lead.x) ? k : b), 0), [x] = pieces.splice(i, 1), n = small ? 0.16 : 0.115; lay(x, x + 8 + n, -6.5, 9, Math.round(8 / n) + 2, Math.round(15.5 / n)); sow(x, x + 8); renderer.shadowMap.needsUpdate = true; }

  // Far ranges in the haze, and the bronze sun the birds fly into at the end.
  const ranges = [[-15, 1.6, 2.2, 0.16, 3], [-24, 3.2, 3.4, 0.1, 9]].map(([z, base, high, f, o]) => { const s = new THREE.Shape(), a = START - 40, b = 70; s.moveTo(a, -4); for (let x = a; x <= b; x += 0.8) s.lineTo(x, base + high * (0.5 + 0.28 * Math.sin(x * f + o) + 0.16 * Math.sin(x * f * 2.7 + o * 2) + 0.06 * Math.sin(x * f * 7.3))); s.lineTo(b, -4); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ fog: false })); m.position.z = z; scene.add(m); return m; });
  const disc = sunDisc('#e06a30', '#a83c16', '#ffc65a', '#c44f1e', '#f6a368'); disc.position.set(small ? 6.4 : 12.4, 4.6, -10); disc.scale.setScalar(small ? 2.2 : 3.3); scene.add(disc);

  // The line is the closing price of every session, drawn as far as the birds have come, with a bead on the close they are over.
  const ink = new LineMaterial({ color: '#c8481c', linewidth: small ? 2.6 : 3.4, fog: false }), line = new Line2(new LineGeometry().setPositions(close.flatMap((_, i) => [X(i), lineY(i), 0.02])), ink); line.frustumCulled = false; scene.add(line);
  const bead = new THREE.Mesh(new THREE.SphereGeometry(0.075, 18, 12), new THREE.MeshBasicMaterial({ color: '#c8481c', fog: false })); scene.add(bead);

  const drops = small ? 900 : 2200, rainy = { uCam: { value: new THREE.Vector3() }, uTime: time, uRain: { value: 0 } }, p = [], e = [];
  const rain = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: rainy, vertexShader: `attribute float aEnd; uniform vec3 uCam; uniform float uTime; varying float vA; const vec3 B = vec3(${small ? '15.0' : '30.0'}, 13.0, 15.0);
    void main() { vec3 p = position * B; p.y -= uTime * (11.0 + fract(position.x * 91.7) * 4.0); vec3 c = uCam + vec3(4.0, -1.0, -8.0); p = mod(p - c, B) - B * 0.5 + c; p += aEnd * vec3(0.09, 0.5, 0.0); vA = mix(0.75, 0.05, aEnd); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`, fragmentShader: 'uniform float uRain; varying float vA; void main() { gl_FragColor = vec4(0.93, 0.97, 0.96, vA * uRain); }' }));
  for (let i = 0; i < drops; i++) { const v = [rnd(), rnd(), rnd()]; p.push(...v, ...v); e.push(0, 1); } rain.geometry.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); rain.geometry.setAttribute('aEnd', new THREE.Float32BufferAttribute(e, 1)); rain.frustumCulled = false; scene.add(rain);
  const boltLook = new LineMaterial({ color: '#fffbe6', linewidth: small ? 3 : 4.5, fog: false, transparent: true }), bolt = new LineSegments2(new LineSegmentsGeometry(), boltLook); bolt.visible = false; bolt.frustumCulled = false; scene.add(bolt);
  let struck = -9, last = null; const told = new Map();
  /** Lightning belongs to a session: it comes down on the crest of a day that lost 4.5% or more. */
  function strike(i) {
    const p = [], y0 = lineY(i), high = y0 + 8, n = 26, parts = []; for (let k = 0; k <= n; k++) { const t = k / n, w = Math.min(1, (1 - t) * 5) * 0.42; p.push([X(i) + (1 - t) * 1.6 + Math.sin(k * 0.9 + i) * 0.22 * (1 - t) + (k % 2 ? 1 : -1) * w * (0.35 + rnd() * 0.65), mix(high, y0, t) + (rnd() - 0.5) * 0.12, 0]); }
    for (let k = 0; k < n; k++) parts.push(...p[k], ...p[k + 1]); for (const [from, dir, len] of [[13, 1, 7], [18, -1, 5]]) { let q = p[from]; for (let k = 0; k < len; k++) { const to = [q[0] + dir * (0.1 + rnd() * 0.3) + (k % 2 ? 0.1 : -0.1), q[1] - 0.2 - rnd() * 0.12, 0]; parts.push(...q, ...to); q = to; } }
    bolt.geometry.dispose(); bolt.geometry = new LineSegmentsGeometry().setPositions(parts); struck = time.value; told.set(i, struck); bolt.visible = true;
  }

  // Behind the leader: [along, above, aside]. Each bird keeps its own height over the ground below it.
  const V = [[0, 0, 0], [-1.25, 0.42, -0.5], [-1.55, -0.02, 0.6], [-2.6, 0.7, -0.9], [-2.95, 0.24, 1.0]], flock = new Flock(V.length, 2.2); scene.add(flock.group);
  const m = new THREE.Matrix4(), r = new THREE.Matrix4(), v = new THREE.Vector3(), size3 = new THREE.Vector3();

  // 0 is the opening card, 1..7 the stops, 8 the sun beyond the last session.
  const spots = [Math.round(session(X(0) - 4)), ...cards.slice(1).map((l) => days.findIndex((d) => d[0] === l.dataset.day)), N - 1 + 70], LAST = spots.length - 1;
  const signs = [...stage.querySelectorAll('.years span')], firsts = signs.map((el) => days.findIndex((d) => d[0].startsWith(el.textContent)));
  // The scroll is shared out by distance, so the land moves evenly; around a stop every session takes a little longer.
  const cost = [0]; for (let s = spots[0]; s < spots[LAST]; s++) cost.push(cost.at(-1) + 1 + 1.5 * Math.max(...spots.map((k) => Math.exp(-(((s - k) / 30) ** 2)))));
  const total = cost.at(-1), marks = spots.map((s) => cost[s - spots[0]] / total);
  const where = (u) => { const c = clamp(u) * total; let a = 0, b = cost.length - 1; while (b - a > 1) { const k = (a + b) >> 1; if (cost[k] <= c) a = k; else b = k; } return spots[0] + a + (c - cost[a]) / (cost[b] - cost[a]); };
  const passage = hero.passage, way = follower(11); let face = 1, heading = 1, back = 0, rest = 0, dark = 0, wet = 0;
  let goal = 0, went = 0, w = 1, h = 1, tall = false, veil = 0, seen = false, frame = 0, before = 0; const mouse = { x: 0, y: 0 }, eye = { x: 0, y: 0 };
  function travel() {
    const y = -hero.getBoundingClientRect().top, first = h * 1.45; goal = clamp((y - first) / (hero.offsetHeight - h - first)); if (calm) goal = marks.reduce((a, b) => (Math.abs(b - goal) < Math.abs(a - goal) ? b : a));
  }

  const fmt = new Intl.NumberFormat(en ? 'en-GB' : 'vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), place = (el, q) => { v.copy(q).project(camera); const x = ((v.x + 1) / 2) * w, y = ((1 - v.y) / 2) * h; el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`; return [x, y, v.z < 1]; };
  const spot = new THREE.Vector3(), mixed = [new THREE.Color(), new THREE.Color()], c1 = new THREE.Color();
  function draw(dt = 9) {
    veil = clamp(passage.p * 2 - 1); tall = isNarrow(); const now = where(went), final = clamp((went - marks[LAST - 1]) / (1 - marks[LAST - 1])), arrive = 1 - (1 - veil) ** 2, sec = time.value, gone = ease((final - 0.62) / 0.36);
    // The weather changes over a second or so, however fast the sessions go by.
    const soon = 1 - Math.exp(-dt * 2.6), storm = Math.max(rainAt(now), ...strikes.map((k) => 0.8 * ease(1.7 - Math.abs(now - k) / 30))); wet += (rainAt(now) - wet) * soon; dark += (storm - dark) * soon;
    lead.set(X(now), height(X(now)), 0); const eyes = mix(lead.y, at(calmer, now) + CLEAR, 0.75) - at(wetter, now) * 0.35;
    // The camera flies beside the flock, a little lower in the rain, and turns to the sun at the end.
    camera.fov = tall ? 46 : 36; camera.aspect = w / h; camera.position.set(lead.x - (tall ? 1.6 : 5.6) + eye.x * 0.5, eyes + (tall ? 2.0 : 1.3) + eye.y * 0.3 + (1 - arrive) * 1.5, (tall ? 11.5 : 10.4) + (1 - arrive) * 5);
    camera.lookAt(lead.x + (tall ? -0.75 : -0.55) + gone * (tall ? 2.45 : 2.2), eyes - (tall ? 2.3 : 1.15) + gone * 0.4, 0); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); if (over(lead.x + 3)) renderer.shadowMap.needsUpdate = true;
    disc.lookAt(camera.position); disc.rotateZ(sec * 0.02);

    // Morning at the start, dusk at the end, and the weather of the index on top.
    const day = went * 3, a = Math.min(2, Math.floor(day)), glow = clamp((sec - struck) / 0.5), flash = calm ? 0 : (1 - glow) ** 2, u = sky.material.uniforms;
    for (const k of [0, 1]) mixed[k].copy(SKIES[a][k]).lerp(SKIES[a + 1][k], day - a).lerp(STORM[k], dark * 0.9);
    u.uTop.value.copy(mixed[0]); u.uLow.value.copy(mixed[1]); u.uFlash.value = flash; scene.fog.color.setRGB(mixed[1].r, mixed[1].g, mixed[1].b, THREE.SRGBColorSpace); water.value.copy(scene.fog.color);
    light.intensity = 3.1 * (1 - dark * 0.72) + flash * 1.5; fill.intensity = mix(1.5, 1.7, dark);
    ranges.forEach((x, k) => { c1.copy(mixed[0]).multiplyScalar(0.82).lerp(mixed[1], k ? 0.72 : 0.42); x.material.color.setRGB(c1.r, c1.g, c1.b, THREE.SRGBColorSpace); });
    rainy.uRain.value = wet * (calm ? 0.45 : 0.75); rain.visible = wet > 0.02; rainy.uCam.value.copy(camera.position);
    const mood = passage.p < 0.62 ? 'clear' : dark > (hero.dataset.nav === 'storm' ? 0.6 : 0.74) ? 'storm' : 'flight'; if (hero.dataset.nav !== mood) { hero.dataset.nav = mood; dispatchEvent(new Event('tone')); }
    line.geometry.instanceCount = clamp(Math.floor(now), 0, N - 1); line.visible = now > 1; bead.visible = now > 0 && now < N + 40; bead.position.set(X(clamp(now, 0, N - 1)), lineY(now), 0.04);
    if (calm) { const n = strikes.find((k) => k === Math.round(now)); if (n === undefined) bolt.visible = false; else if (!bolt.visible) strike(n); }
    else { if (last !== null && sec - struck > 1.5) { const s = strikes.find((k) => last < k && now >= k && sec - (told.get(k) ?? -99) > 15); if (s !== undefined) strike(s); } bolt.visible = glow < 1; boltLook.opacity = 1 - glow ** 3; } last = now;

    V.forEach(([dx, dy, dz], b) => {
      const own = clamp(gone * 1.25 - b * 0.06), x = lead.x + dx, beat = sec * 4.2 - b * 0.9, bob = calm ? 0 : Math.sin(sec * 0.9 + b * 1.7) * 0.05, slope = (height(x + 0.4) - height(x - 0.4)) / 0.8, big = mix(b ? 0.0043 : 0.0056, 0.0007, own) * (tall ? 0.8 : 1);
      m.makeRotationY(own * 0.6).multiply(r.makeRotationZ(clamp(slope, -0.6, 0.6) * 0.6)).scale(own >= 1 ? size3.setScalar(0) : size3.set(big * (Math.abs(face) < 0.1 ? 0.1 : face), big, big)).setPosition(mix(x, disc.position.x, own), mix(height(x) + dy + bob, disc.position.y, own), mix(dz, -9.6, own)); flock.set(b, m, calm ? 0.45 : 0.22 + Math.sin(beat) * 0.5);
    }); flock.done();

    const s = clamp(Math.round(now), 0, N - 1), ready = clamp((veil - 0.55) / 0.35), still = cards.map((_, k) => ease((0.3 - Math.abs(went - marks[k]) * LAST) / 0.12) * ready), show = went * LAST > 0.3 && final < 0.62 && !still.some((x) => x > 0.4);
    tip.querySelector('b').textContent = `${fmt.format(close[s])} ${en ? 'points' : 'điểm'}`; tip.querySelector('span').textContent = en ? new Date(`${days[s][0]}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : days[s][0].split('-').reverse().join('/');
    place(tip, spot.set(lead.x + 0.1, lead.y + 0.62, 0)); tip.style.opacity = show ? 1 : 0; leave.style.opacity = ready;
    cards.forEach((l, k) => { l.style.opacity = still[k]; l.style.visibility = still[k] ? 'visible' : 'hidden'; l.style.transform = `translateY(${(1 - still[k]) * (went < marks[k] ? 26 : -26)}px)`; });
    const shown = cards.filter((_, k) => still[k] > 0.05).map((l) => ({ left: l.offsetLeft, right: l.offsetLeft + l.offsetWidth, top: l.offsetTop, bottom: l.offsetTop + l.offsetHeight }));
    signs.forEach((el, k) => { const x = X(firsts[k]), z = tall ? 3 : 2.9, [sx, sy, ok] = place(el, spot.set(x, top(x, z) + 0.1, z)), half = el.offsetWidth / 2; el.style.opacity = ok && sx > -80 && sx < w + 80 && !shown.some((b) => sx + half > b.left && sx - half < b.right && sy > b.top && sy - el.offsetHeight < b.bottom) ? clamp(1 - (Math.abs(x - lead.x) - 7) / 5) : 0; });
  }
  const clock = performance.now();
  function loop() {
    frame = 0; if (!seen) return; const sec = (performance.now() - clock) / 1000, dt = Math.min(0.05, sec - before); before = sec; if (!calm) { frame = requestAnimationFrame(loop); time.value = sec; }
    if (pieces.length) { build(); if (calm) wake(); }
    if (passage.p < 0.5) { way.jump(goal); went = goal; last = null; return; }
    const old = went; if (calm) went = goal; else went = clamp(way.step(goal, dt));
    // A real move back turns the birds round; going on, or a rest, turns them forward again.
    const step = (went - old) * total; back = step < 0 ? Math.max(0, back) - step : step > 0 ? Math.min(0, back) - step : back; rest = Math.abs(step) > 0.02 ? 0 : rest + dt; if (rest > 1.1) { heading = 1; back = 0; } else if (back > 9) heading = -1; else if (back < -5) heading = 1; face += clamp(heading - face, -dt * 3.6, dt * 3.6);
    eye.x += (mouse.x - eye.x) * 0.05; eye.y += (mouse.y - eye.y) * 0.05; draw(calm ? 9 : dt); renderer.render(scene, camera);
  }
  const wake = () => { if (!frame) frame = requestAnimationFrame(loop); };
  function size() { w = canvas.clientWidth; h = canvas.clientHeight; renderer.setPixelRatio(sharpness()); renderer.setSize(w, h, false); ink.resolution.set(w, h); boltLook.resolution.set(w, h); travel(); draw(); renderer.render(scene, camera); }
  addEventListener('resize', size); addEventListener('scroll', () => { if (!seen) return; travel(); wake(); }, { passive: true });
  if (!calm) hero.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; mouse.x = (e.clientX / innerWidth) * 2 - 1; mouse.y = 1 - (e.clientY / innerHeight) * 2; });
  size(); went = goal; way.jump(goal); hero.classList.add('live'); hero.dispatchEvent(new Event('live'));
  new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) { travel(); went = goal; way.jump(goal); last = null; wake(); } }).observe(hero);
}
