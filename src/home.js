import * as THREE from 'three';
import { sun as sunDisc } from './engrave.js';
import { Flock } from './lac.js';
import { village } from './village.js';
import { fields, daylight } from './soil.js';
import { W, ROW, LOW, HIGH, TALL, STEP, D, slots, points, terrace, toY, ease, HAMLET } from './land.js';
import { isNarrow, isCalm, sharpness } from './screen.js';

/** The foot of every page: the hamlet at dusk. The Lac birds come out of the bronze sun and settle in the fields. */
export function startHome(canvas) {
  const calm = isCalm(), small = isNarrow(), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#eec98a', 15, 30); const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 120);
  const land = (x, z) => points((x / W + 0.5) * (slots - 1), (D / 2 - z) / ROW), top = (x, z) => toY(terrace(land(x, z)));
  fields(scene, { land, dusk: true }).lay(-17.5, 17.5, -7.2, 7.2, small ? 220 : 320, small ? 160 : 230); daylight(scene, small);
  const hamlet = village(scene, { calm, ground: top, level: (x, z) => Math.round(((top(x, z) / TALL) * (HIGH - LOW)) / STEP), layout: small ? HAMLET.tall : HAMLET.wide });
  const disc = sunDisc('#e06a30', '#a83c16', '#ffc65a', '#c44f1e', '#f6a368'); scene.add(disc);

  const nests = small ? [[1.15, 3.1], [1.75, 2.3], [2.15, 3.5], [0.75, 4.2], [2.6, 2.9]] : [[2.5, 2.1], [4.0, 1.5], [3.7, 2.9], [2.2, 3.7], [5.3, 2.2]], turns = [0.15, -0.35, 0.3, -0.1, 0.45];
  const flock = new Flock(nests.length, 2.2), m = new THREE.Matrix4(), r = new THREE.Matrix4(), size3 = new THREE.Vector3(), mix = (a, b, t) => a + (b - a) * t; scene.add(flock.group);
  let came = calm ? 99 : 0, before = 0;
  function birds(sec) {
    nests.forEach(([nx, nz], b) => {
      const t = Math.min(1, Math.max(0, (came - 0.4 - b * 0.45) / 4.6)), own = 1 - (1 - t) ** 2.2, turn = Math.sin(own * Math.PI), big = mix(0.0006, 0.0031, ease(t * 1.6)) * (small ? 0.8 : 1);
      const px = mix(disc.position.x, nx, own) - turn * (2.6 - b * 0.4), py = mix(disc.position.y + 0.6, top(nx, nz) + 0.3, own) + turn * 0.9, pz = mix(-9, nz, own);
      m.makeRotationY(mix(-0.5, turns[b], own)).multiply(r.makeRotationZ(-turn * 0.4)).scale(size3.setScalar(t ? big : 0)).setPosition(px, py, pz); flock.set(b, m, t > 0.97 ? 0.25 : 0.22 + Math.sin(sec * 5.2 - b * 0.9) * 0.55, ease((t - 0.84) / 0.16));
    }); flock.done();
  }

  const words = canvas.closest('.journey').querySelector('.links'), mouse = { x: 0, y: 0 }, eye = { x: 0, y: 0 }; let w = 1, h = 1, seen = false, near = false, frame = 0;
  function draw() {
    const tall = isNarrow(), sec = performance.now() / 1000; if (near && came < 9) came += Math.min(0.05, sec - before); before = sec;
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
