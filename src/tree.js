import * as THREE from 'three';
import { contours } from 'd3-contour';
import { sharpness } from './screen.js';
/** The banyan: a trunk of fused strands, hanging roots, a crown cut in flat layers like the terraces, four great roots that end above the four columns. */
export function startTree(canvas) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60); camera.position.set(0, 6.1, 14.1); camera.lookAt(0, 2.75, 0);
  const light = new THREE.DirectionalLight('#fff0c9', 3); light.position.set(-6, 9, 6); light.castShadow = true; Object.assign(light.shadow.camera, { left: -8, right: 8, top: 7, bottom: -5, near: 1, far: 30 }); light.shadow.mapSize.set(2048, 2048); light.shadow.normalBias = 0.03; light.shadow.bias = -0.001; scene.add(light, new THREE.HemisphereLight('#eef6ee', '#7a5a30', 1.5));
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const bark = ['#7a5631', '#8c6539', '#6a4927'].map((color) => new THREE.MeshLambertMaterial({ color })); let tree, roots = [], shown = 0, w = 1, h = 1, seen = false, frame = 0;
  function build(half) {
    if (tree) { scene.remove(tree); tree.traverse((o) => o.geometry?.dispose()); } tree = new THREE.Group(); roots = []; seed = 7; const S = Math.min(1, half / 5.6);
    const strand = (pts, r, list) => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r, 9), m = new THREE.Mesh(g, bark[Math.floor(rnd() * 3)]); m.castShadow = m.receiveShadow = true; tree.add(m); if (list) list.push(g); };
    for (let i = 0; i < 15; i++) { const a = (i / 15) * Math.PI * 2, k = 0.75 + rnd() * 0.4; strand([V(Math.cos(a) * 0.72 * k * S, -0.2, Math.sin(a) * 0.5 * k), V(Math.cos(a + 0.4) * 0.46 * S, 1, Math.sin(a + 0.4) * 0.36), V(Math.cos(a + 0.9) * 0.4 * S, 2, Math.sin(a + 0.9) * 0.32), V(Math.cos(a + 1.2) * 0.75 * S, 3.1, Math.sin(a + 1.2) * 0.6)], (0.15 + rnd() * 0.08) * Math.max(S, 0.7)); }
    for (let i = 0; i < 9; i++) { const x = (i / 8 - 0.5) * 8 * S, z = (rnd() - 0.5) * 1.8; strand([V(x * 0.05, 2.3, 0), V(x * 0.35, 3 + rnd() * 0.2, z * 0.4), V(x, 3.55 + rnd() * 0.25, z)], 0.1); }
    for (let i = 0; i < 34; i++) { const x = (rnd() - 0.5) * 9 * S; if (Math.abs(x) < 0.7 * S) continue; const z = (rnd() - 0.5) * 2.2, long = rnd() > 0.72, y = long ? -0.05 : 1.5 + rnd() * 1.4; strand([V(x, 3.5, z), V(x + 0.05, (3.5 + y) / 2, z), V(x + (rnd() - 0.5) * 0.16, y, z)], long ? 0.055 : 0.02); }
    [-0.75, -0.25, 0.25, 0.75].forEach((c) => { for (let k = 0; k < 4; k++) { const x = c * half, j = (k - 1.5) * 0.11; strand([V(Math.sign(c) * 0.25 * S + j, 1.3 - k * 0.12, 0.35), V(x * 0.42 + j, 0.34 + Math.abs(c) * 0.15 - k * 0.05, 0.62), V(x * 0.86, 0.06 + j * 0.6, 0.62 + j), V(x + j * 0.5, -0.42, 0.62 + j), V(x + j * 0.35, -1.6, 0.6)], [0.15, 0.12, 0.1, 0.07][k] * Math.max(S, 0.62), roots); } });
    const blobs = [[-4.3, 3.95, 0.2], [-2.5, 4.55, -0.5], [-0.7, 4.95, 0.1], [1.2, 4.8, -0.6], [2.8, 4.3, 0.3], [4.5, 3.85, -0.2], [-1.6, 4.05, 0.9], [0.9, 4.0, 1.0], [3.4, 3.8, 0.9], [-3.3, 3.95, 0.3], [-1.6, 4.6, -0.4], [0.2, 4.45, 0.3], [2, 4.35, -0.3], [3.8, 4.0, -0.6]].flatMap(([x, y, z]) => Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2 + rnd(), d = i ? 0.55 + rnd() * 0.5 : 0; return [(x + Math.cos(a) * d * 1.25) * S, y + (rnd() - 0.45) * 0.42, z + Math.sin(a) * d * 0.8, (0.42 + rnd() * 0.24) * Math.max(S, 0.72)]; }));
    const nx = 230, nz = 100, X = 13.4 * S, Z = 6, step = 0.2, grid = new Float64Array(nx * nz), low = new THREE.Color('#2c5f2f'), high = new THREE.Color('#c3c23c'), c = new THREE.Color();
    for (let y = 3.1; y < 6.4; y += step) {
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = (i / (nx - 1) - 0.5) * X, z = (j / (nz - 1) - 0.5) * Z; let f = 0; for (const [bx, by, bz, r] of blobs) f += Math.exp(-((x - bx) ** 2 + ((y - by) * 1.35) ** 2 + (z - bz) ** 2) / (r * r)); grid[j * nx + i] = f; }
      const [{ coordinates }] = contours().size([nx, nz]).thresholds([0.8])(grid), at = ([i, j]) => new THREE.Vector2(((i - 0.5) / (nx - 1) - 0.5) * X, -((j - 0.5) / (nz - 1) - 0.5) * Z);
      const shapes = coordinates.map(([o, ...hs]) => { const s = new THREE.Shape(o.map(at)); s.holes = hs.map((q) => new THREE.Path(q.map(at))); return s; }); if (!shapes.length) continue;
      const g = new THREE.ExtrudeGeometry(shapes, { depth: step * 0.98, bevelEnabled: false }); g.rotateX(-Math.PI / 2); c.copy(low).lerp(high, Math.min(1, Math.max(0, (y - 3.3) / 2)));
      const m = new THREE.Mesh(g, [new THREE.MeshLambertMaterial({ color: c.clone().multiplyScalar(1.25) }), new THREE.MeshLambertMaterial({ color: c.clone().multiplyScalar(0.62) })]); m.position.y = y; m.castShadow = m.receiveShadow = true; tree.add(m);
    }
    scene.add(tree);
  }
  function loop() { frame = 0; if (!seen) return; const b = canvas.getBoundingClientRect(), goal = calm ? 1 : Math.min(1, Math.max(0.12, (innerHeight * 1.12 - b.top) / b.height)); shown = calm ? 1 : shown + (Math.max(goal, shown) - shown) * 0.08; for (const g of roots) g.setDrawRange(0, Math.floor((g.index.count / 6) * shown) * 6); renderer.render(scene, camera); if (goal - shown > 0.004) frame = requestAnimationFrame(loop); }
  const wake = () => { if (!frame) frame = requestAnimationFrame(loop); }; let built = 0;
  function size() { if (!canvas.clientWidth) return; w = canvas.clientWidth; h = canvas.clientHeight; renderer.setPixelRatio(sharpness()); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); const half = Math.tan(THREE.MathUtils.degToRad(14)) * 13.95 * camera.aspect; if (Math.abs(half - built) > 0.05) { built = half; build(half); } wake(); }
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) size(); }, { rootMargin: '10%' }).observe(canvas); addEventListener('resize', size); addEventListener('scroll', wake, { passive: true });
}
