import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { isNarrow, sharpness } from './screen.js';

const pictures = new THREE.TextureLoader(), once = new Map();
const picture = (url) => { if (!once.has(url)) once.set(url, pictures.loadAsync(url).then((t) => { t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 8; return t; })); return once.get(url); };

/** The screen: the next picture slides up over the last one, like turning a page. */
const screen = (first) => new THREE.ShaderMaterial({
  uniforms: { a: { value: first }, b: { value: first }, t: { value: 0 } },
  vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `uniform sampler2D a, b; uniform float t; varying vec2 u;
    void main(){ float edge = 1. - t; vec4 c = u.y > edge ? texture2D(b, vec2(u.x, u.y - edge)) : texture2D(a, vec2(u.x, u.y + t * .25));
      c.rgb *= u.y > edge ? 1. : 1. - t * .35; gl_FragColor = vec4(c.rgb, 1.);
      #include <colorspace_fragment>
    }`
});

/** parts: [{ make(glass) -> { group, open }, pictures: [], pose(progress, narrow) -> { x, y, z, rx, ry, size } }] */
const step = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export async function startDevices(canvas, section, beats, parts, makeMotif, { still = false } = {}) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, 0.1, 60); camera.position.z = 12;
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; scene.environmentIntensity = 0.9;
  const key = new THREE.DirectionalLight('#ffffff', 2.4); key.position.set(-3, 5, 6); scene.add(key);

  const things = await Promise.all(parts.map(async (part) => {
    const shots = await Promise.all(part.pictures.map(picture)), glass = screen(shots[0]), { group, open: lid } = part.make(glass), hold = new THREE.Group(), fit = new THREE.Group();
    const box = new THREE.Box3().setFromObject(group), size = box.getSize(new THREE.Vector3()); group.position.sub(box.getCenter(new THREE.Vector3()));
    fit.add(group); fit.scale.setScalar(1 / Math.max(size.x, size.y)); hold.add(fit); scene.add(hold);
    return { part, hold, lid, glass, shots, now: 0, from: 0, turn: 1 };
  }));

  const label = (text, kind) => { const el = document.createElement('span'); el.className = `mark ${kind}`; el.textContent = text; el.setAttribute('aria-hidden', 'true'); canvas.parentElement.append(el); return el; };
  const motif = makeMotif({ scene, label }), at = new THREE.Vector3(), project = (v) => { at.copy(v).project(camera); return { x: ((at.x + 1) / 2) * w, y: ((1 - at.y) / 2) * h }; }, clock = performance.now();
  let w = 1, h = 1, seen = false, p = 0, open = 0, frame = 0, beat = 0;
  const place = () => things.forEach(({ part, hold, lid }) => { const enter = step(0.09, 0.3, p), q = part.pose(Math.max(0, (p - 0.3) / 0.7), isNarrow()), wide = isNarrow() ? 1 : Math.min(1.12, w / h / 1.78); q.size *= Math.min(1, wide); hold.position.set(q.x * wide, q.y - (1 - enter) * 5.4, q.z || 0); hold.visible = enter > 0.001; hold.rotation.set(q.rx, q.ry, q.rz || 0); hold.scale.setScalar(q.size); lid(step(0.17, 0.34, p)); });
  const scenery = () => motif.update({ p, enter: step(0.09, 0.3, p), open: step(0, 1, open), narrow: isNarrow(), wide: Math.min(1.12, w / h / 1.78), time: calm ? 3 : (performance.now() - clock) / 1000, project });
  function target() { const b = section.getBoundingClientRect(); if (still) return { p: 0, open: 1 }; return { p: Math.min(1, Math.max(0, -b.top / Math.max(1, b.height - innerHeight))), open: Math.min(1, Math.max(0, 1.25 - b.top / innerHeight * 1.5)) }; }
  function loop() {
    frame = 0; if (!seen) return; const t = target(), k = calm ? 1 : 0.09; p += (t.p - p) * k; open += (t.open - open) * k;
    let moving = Math.abs(t.p - p) + Math.abs(t.open - open) > 0.0006;
    for (const s of things) if (s.turn < 1) { s.turn = Math.min(1, s.turn + (calm ? 1 : 0.028)); const e = 1 - (1 - s.turn) ** 4; s.glass.uniforms.t.value = e; if (s.turn === 1) { s.glass.uniforms.a.value = s.shots[s.now]; s.glass.uniforms.t.value = 0; } moving = true; }
    place(); scenery(); renderer.render(scene, camera); if (moving || (motif.alive && !calm)) frame = requestAnimationFrame(loop);
  }
  const wake = () => { if (!frame) frame = requestAnimationFrame(loop); };
  function show(i) { if (i === beat) return; beat = i; for (const s of things) { if (s.turn < 1) s.glass.uniforms.a.value = s.shots[s.now]; s.now = i % s.shots.length; s.glass.uniforms.b.value = s.shots[s.now]; s.turn = 0; s.glass.uniforms.t.value = 0; } wake(); }
  function onScroll() { if (!seen) return; const line = innerHeight * (isNarrow() ? 0.78 : 0.55); let at = 0; beats.forEach((b, i) => { if (b.getBoundingClientRect().top < line) at = i; }); show(Math.max(0, at - 1)); wake(); }
  const tip = section.querySelector('.tip'), ray = new THREE.Raycaster();
  if (tip && motif.hit) { const stage = canvas.parentElement; stage.addEventListener('pointermove', (e) => { const b = canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; ray.setFromCamera({ x: (x / w) * 2 - 1, y: 1 - (y / h) * 2 }, camera);
    const on = p < 0.14 && motif.hit(ray, (big, small) => { tip.querySelector('b').textContent = big; tip.querySelector('span').textContent = small; }); tip.style.opacity = on ? 1 : 0; if (on) tip.style.transform = `translate(${Math.min(w - tip.offsetWidth - 12, Math.max(12, x - tip.offsetWidth / 2))}px, ${Math.max(70, y - 18)}px)`; }); stage.addEventListener('pointerleave', () => { tip.style.opacity = 0; }); addEventListener('scroll', () => { tip.style.opacity = 0; }, { passive: true }); }
  function size() { w = canvas.clientWidth; h = canvas.clientHeight; renderer.setPixelRatio(sharpness()); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); wake(); }
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { size(); onScroll(); } }, { rootMargin: '20%' }).observe(canvas);
  addEventListener('resize', size); addEventListener('scroll', onScroll, { passive: true }); size();
}
