import * as THREE from 'three';
import { sun as sunDisc } from './engrave.js';
import { Flock } from './lac.js';
import { village } from './village.js';
import { fields, daylight } from './soil.js';
import { W, ROW, LOW, HIGH, TALL, STEP, D, slots, points, terrace, toY, ease, HAMLET } from './land.js';
import { isNarrow, isCalm, sharpness } from './screen.js';

/** The foot of every page: the hamlet at dusk. The Lac birds come out of the bronze sun, settle in the fields, and after a rest go up for another round. */
export function startHome(canvas) {
  const calm = isCalm(), small = isNarrow(), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#eec98a', 15, 30); const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 120);
  const land = (x, z) => points((x / W + 0.5) * (slots - 1), (D / 2 - z) / ROW), top = (x, z) => toY(terrace(land(x, z)));
  fields(scene, { land, dusk: true }).lay(-17.5, 17.5, -7.2, 7.2, small ? 220 : 320, small ? 160 : 230); daylight(scene, small);
  const hamlet = village(scene, { calm, ground: top, level: (x, z) => Math.round(((top(x, z) / TALL) * (HIGH - LOW)) / STEP), layout: small ? HAMLET.tall : HAMLET.wide });
  const disc = sunDisc('#e06a30', '#a83c16', '#ffc65a', '#c44f1e', '#f6a368'); scene.add(disc);

  const nests = small ? [[1.15, 3.1], [1.75, 2.3], [2.15, 3.5], [0.75, 4.2], [2.6, 2.9]] : [[2.5, 2.1], [4.0, 1.5], [3.7, 2.9], [2.2, 3.7], [5.3, 2.2]], turns = [0.15, -0.35, 0.3, -0.1, 0.45];
  const flock = new Flock(nests.length, 2.2), m = new THREE.Matrix4(), r = new THREE.Matrix4(), size3 = new THREE.Vector3(), mix = (a, b, t) => a + (b - a) * t; scene.add(flock.group);
  const REST = 6.5, ROUND = 8.5, GAP = 0.4, LANDED = 0.4 + (nests.length - 1) * 0.45 + 4.6, CYCLE = REST + (nests.length - 1) * GAP + ROUND;
  const clamp = (v) => Math.min(1, Math.max(0, v)), wide = small ? 1.3 : 2.6, rounds = new Map();
  /** Place on a round at s (0..1): up to the right, back past the sun, down to the next nest. */
  const along = ({ a, b, rise }, s) => { const e = ease(s), t = s * Math.PI * 2; return [mix(a[0], b[0], e) + Math.sin(t) * wide * Math.sin(s * Math.PI), mix(top(...a), top(...b), e) + 0.3 + rise * Math.sin(s * Math.PI) ** 1.2, mix(a[1], b[1], e) - (1 - Math.cos(t)) * 1.5]; };
  /** The round from one nest to another, high enough to clear every terrace on the way. */
  function round(i, j) { const key = i * 10 + j; if (!rounds.has(key)) { const r = { a: nests[i], b: nests[j], rise: small ? 2.5 : 3.3 }; const clear = () => { for (let s = 0.12; s < 0.9; s += 0.02) { const [x, y, z] = along(r, s); if (y - top(x, z) < 0.55) return false; } return true; }; while (r.rise < 6 && !clear()) r.rise += 0.15; rounds.set(key, r); } return rounds.get(key); }
  let came = calm ? LANDED : 0, before = 0;
  function birds(sec) {
    const past = came - LANDED, lap = Math.max(0, Math.floor(past / CYCLE)), into = past - lap * CYCLE;
    nests.forEach(([nx, nz], b) => {
      if (past >= 0) {
        // Everybody is up before the first one comes down, so no two birds share a nest.
        const n = nests.length, i = (b + lap * 2) % n, j = (i + 2) % n, s = clamp((into - REST - b * GAP) / ROUND), path = round(i, j), [x, y, z] = along(path, s), q = along(path, Math.min(1, s + 0.01)), o = along(path, Math.max(0, s - 0.01)), vx = (q[0] - o[0]) * 50, vy = (q[1] - o[1]) * 50;
        const air = ease(s / 0.07) * ease((1 - s) / 0.09), way = mix(1, Math.min(1, Math.max(-1, vx / 3)), air), face = Math.abs(way) < 0.12 ? 0.12 * (way < 0 ? -1 : 1) : way, size = 0.0031 * (small ? 0.8 : 1);
        m.makeRotationY(mix(mix(turns[i], turns[j], ease(s)), 0, air)).multiply(r.makeRotationZ(Math.atan2(vy, Math.abs(vx) + 3) * 0.45 * air * Math.sign(face))).scale(size3.set(size * face, size, size)).setPosition(x, y, z);
        flock.set(b, m, mix(0.25, 0.22 + Math.sin(sec * 5.2 - b * 0.9) * 0.55, air), 1 - air); return;
      }
      const t = Math.min(1, Math.max(0, (came - 0.4 - b * 0.45) / 4.6)), own = 1 - (1 - t) ** 2.2, turn = Math.sin(own * Math.PI), big = mix(0.0006, 0.0031, ease(t * 1.6)) * (small ? 0.8 : 1);
      const px = mix(disc.position.x, nx, own) - turn * (2.6 - b * 0.4), py = mix(disc.position.y + 0.6, top(nx, nz) + 0.3, own) + turn * 0.9, pz = mix(-9, nz, own);
      m.makeRotationY(mix(-0.5, turns[b], own)).multiply(r.makeRotationZ(-turn * 0.4)).scale(size3.setScalar(t ? big : 0)).setPosition(px, py, pz); flock.set(b, m, t > 0.97 ? 0.25 : 0.22 + Math.sin(sec * 5.2 - b * 0.9) * 0.55, ease((t - 0.84) / 0.16));
    }); flock.done();
  }

  const words = canvas.closest('.journey').querySelector('.links'), mouse = { x: 0, y: 0 }, eye = { x: 0, y: 0 }; let w = 1, h = 1, seen = false, near = false, frame = 0;
  function draw() {
    const tall = isNarrow(), sec = performance.now() / 1000; if (near && !calm) came += Math.min(0.05, sec - before); before = sec;
    camera.fov = tall ? 44 : 32; camera.aspect = w / h; camera.position.set(-1.6 + eye.x * 0.7, (tall ? 8.2 : 7) + eye.y * 0.35, tall ? 14.5 : 13.6); camera.lookAt(tall ? 0.6 : 0.2, 4.1, -1);
    // In a low window the hills step down so that they never run behind the links.
    const over = words.getBoundingClientRect().bottom - canvas.getBoundingClientRect().top + 22 - h * 0.485; if (over > 0) camera.setViewOffset(w, h, 0, -Math.min(over, h * 0.16), w, h); else camera.clearViewOffset(); camera.updateProjectionMatrix();
    disc.scale.setScalar(tall ? 1.7 : 2.5); disc.position.set(tall ? 2.6 : 5.6, tall ? 2.35 : 2.7, -9.5); disc.lookAt(camera.position); birds(sec); hamlet.sway(sec); renderer.render(scene, camera);
  }
  function loop() { frame = 0; if (!seen) return; if (!calm) frame = requestAnimationFrame(loop); eye.x += (mouse.x - eye.x) * 0.05; eye.y += (mouse.y - eye.y) * 0.05; draw(); }
  function size() { w = canvas.clientWidth; h = canvas.clientHeight; renderer.setPixelRatio(sharpness()); renderer.setSize(w, h, false); draw(); }
  if (!calm) canvas.closest('.journey').addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; mouse.x = (e.clientX / innerWidth) * 2 - 1; mouse.y = 1 - (e.clientY / innerHeight) * 2; });
  addEventListener('resize', size); new IntersectionObserver(([e]) => { seen = e.isIntersecting; near ||= e.intersectionRatio > 0.55; if (seen && !frame) frame = requestAnimationFrame(loop); }, { threshold: [0, 0.6] }).observe(canvas); size();
}
