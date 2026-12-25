import * as THREE from 'three';


/** Pixels of a drawing as a texture. Clear pixels take the colour `under`, so no dark rim shows where a leaf ends. */
function texture(el, under) { const { width, height } = el, d = new Uint8Array(el.getContext('2d').getImageData(0, 0, width, height).data.buffer); for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 40) d.set(under, i); const t = new THREE.DataTexture(d, width, height); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8; t.needsUpdate = true; return t; }

/** One banyan leaf: an oval with a short tip, a pale rib, side veins and a sheen on one half. */
function leaf(c, x, y, angle, long, hue) {
  const wide = long * 0.27; c.save(); c.translate(x, y); c.rotate(angle);
  const half = (s) => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(wide * 0.9 * s, long * 0.08, wide * 1.35 * s, long * 0.55, wide * 0.3 * s, long * 0.86); c.quadraticCurveTo(wide * 0.1 * s, long * 0.94, 0, long); c.closePath(); };
  for (const s of [-1, 1]) {
    const g = c.createLinearGradient(0, 0, wide * s, long * 0.3), l = s < 0 ? 40 : 31; g.addColorStop(0, `hsl(${hue - 18} 40% ${l - 7}%)`); g.addColorStop(0.65, `hsl(${hue - 22} 42% ${l}%)`); g.addColorStop(1, `hsl(${hue - 26} 42% ${l + 4}%)`); half(s); c.fillStyle = g; c.fill();
    c.save(); half(s); c.clip(); c.strokeStyle = `hsl(${hue - 30} 36% ${l + 16}% / .45)`; c.lineWidth = long * 0.009; for (let k = 1; k < 8; k++) { const t = 0.05 + k * 0.105; c.beginPath(); c.moveTo(0, long * t); c.quadraticCurveTo(wide * 0.5 * s, long * (t + 0.03), wide * 1.1 * s, long * (t + 0.13)); c.stroke(); } c.restore();
  }
  c.strokeStyle = `hsl(${hue - 40} 36% 58%)`; c.lineWidth = long * 0.022; c.beginPath(); c.moveTo(0, -long * 0.09); c.lineTo(0, long * 0.93); c.stroke(); c.restore();
}
/** Two twigs with their leaves, side by side. A twig starts at the top edge, which is v = 0. */
function twigs(rnd) {
  const el = document.createElement('canvas'); el.width = 1024; el.height = 512; const c = el.getContext('2d', { willReadFrequently: true });
  for (const cell of [0, 1]) {
    c.save(); c.beginPath(); c.rect(cell * 512, 0, 512, 512); c.clip(); c.translate(cell * 512 + 256, 0); const bend = cell ? 34 : -30, at = (t) => [Math.sin(t * 2.4) * bend, t * 330];
    c.strokeStyle = '#6f5a36'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); for (let t = 0; t <= 1.001; t += 0.1) c.lineTo(...at(t)); c.stroke();
    for (let k = 0; k < 13; k++) { const t = 0.06 + (k / 13) * 0.94, s = k % 2 ? 1 : -1; leaf(c, ...at(t), s * -(1.32 - t * 0.75 + (rnd() - 0.5) * 0.5), 148 + rnd() * 34 - t * 18, 94 + rnd() * 16); } leaf(c, ...at(0.98), 0.05 * bend / 30, 168, 82); c.restore();
  }
  return texture(el, [62, 92, 40, 0]);
}

/** Everything that grows on the banyan and under it. Collect with twig() and blade(), then grow() them into the scene. */
export function foliage(scene, time, rnd) {
  const twigList = [], bladeList = [], V = (x, y, z) => new THREE.Vector3(x, y, z);
  /** p: where the twig starts; dir: where it points; out: which way the crown faces there; tone: its colour. */
  const twig = (p, dir, out, size, tone) => { const y = dir.clone().normalize(), z = out.clone().add(V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.2).multiplyScalar(1.1)); z.addScaledVector(y, -z.dot(y)).normalize(); const x = y.clone().cross(z); twigList.push([new THREE.Matrix4().makeBasis(x, y, z).scale(V(size, size, size)).setPosition(p), out.clone().normalize(), tone, rnd() > 0.5 ? 1 : 0]); };
  const blade = (p, turn, high, wide, bend, tone) => bladeList.push([new THREE.Matrix4().makeRotationY(turn).scale(V(wide, high, bend)).setPosition(p), tone]);
  function grow() {
    const card = new THREE.PlaneGeometry(1, 1, 2, 3).translate(0, 0.5, 0), q = card.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i); q.setZ(i, -0.34 * y * y + 0.16 * Math.abs(x)); } card.computeVertexNormals();
    card.setAttribute('aOut', new THREE.InstancedBufferAttribute(new Float32Array(twigList.flatMap((t) => t[1].toArray())), 3)); card.setAttribute('aCell', new THREE.InstancedBufferAttribute(new Float32Array(twigList.map((t) => t[3])), 1));
    const green = new THREE.MeshStandardMaterial({ map: twigs(rnd), alphaTest: 0.42, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 0.78, metalness: 0 });
    green.onBeforeCompile = (s) => {
      s.uniforms.uTime = time;
      s.vertexShader = `uniform float uTime; attribute vec3 aOut; attribute float aCell;\n${s.vertexShader}`
        .replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = vec2((uv.x + aCell) * 0.5, uv.y);')
        // A crown is lit as one round mass, with a little of every leaf's own angle for the sparkle.
        .replace('#include <defaultnormal_vertex>', 'vec3 own = normalize(mat3(instanceMatrix) * objectNormal); own *= sign(dot(own, aOut) + 0.0001); vec3 transformedNormal = normalMatrix * normalize(aOut * 1.5 + own);')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 p0 = instanceMatrix[3].xyz; float sway = sin(uTime * 1.3 + p0.x * 0.9 + p0.y * 1.4) + 0.5 * sin(uTime * 2.9 + p0.x * 4.0 + p0.z * 3.0); transformed.xz += vec2(0.035, 0.05) * sway * position.y;');
      s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
        // Light that comes through the leaf.
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(0.05, 0.1, 0.02);');
    };
    const crown = new THREE.InstancedMesh(card, green, twigList.length); twigList.forEach(([m, , c], i) => { crown.setMatrixAt(i, m); crown.setColorAt(i, c); }); crown.castShadow = crown.receiveShadow = true; crown.frustumCulled = false; scene.add(crown);

    const pos = [], col = [], idx = [], T = [0, 0.3, 0.62, 0.86]; T.forEach((t, i) => { const w = 0.5 * (1 - t ** 1.7), k = 0.42 + t * 0.68; pos.push(-w, t, t * t, w, t, t * t); col.push(k, k, k, k * 0.86, k * 0.86, k * 0.86); if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); }); pos.push(0, 0.97, 1.08); col.push(1.2, 1.2, 1.05); idx.push(6, 7, 8);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(idx);
    const lawn = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    lawn.onBeforeCompile = (s) => { s.uniforms.uTime = time; s.vertexShader = `uniform float uTime;\n${s.vertexShader}`.replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal = normalMatrix * normalize(vec3(instanceMatrix[2].x * 2.0, 1.0, 0.35));').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 p0 = instanceMatrix[3].xyz; transformed.z += (sin(uTime * 1.4 + p0.x * 1.7 + p0.z) + 0.4 * sin(uTime * 3.3 + p0.x * 5.0)) * 0.22 * position.y * position.y;'); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); };
    const grass = new THREE.InstancedMesh(g, lawn, bladeList.length); bladeList.forEach(([m, c], i) => { grass.setMatrixAt(i, m); grass.setColorAt(i, c); }); grass.receiveShadow = true; grass.frustumCulled = false; scene.add(grass);
  }
  return { twig, blade, grow };
}

/** Bark: long grey-brown ridges with dark cracks between them. It repeats in both directions; u runs along the limb. */
export function bark(rnd) {
  const el = document.createElement('canvas'), hi = document.createElement('canvas'); el.width = hi.width = 512; el.height = hi.height = 256; const c = el.getContext('2d'), b = hi.getContext('2d'); c.fillStyle = '#ece3d6'; c.fillRect(0, 0, 512, 256); b.fillStyle = '#999'; b.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 620; i++) { const x = rnd() * 512, y = rnd() * 256, l = 30 + rnd() * 130, w = 0.8 + rnd() * 4, dark = rnd() < 0.55, k = (rnd() - 0.5) * 12, m = (rnd() - 0.5) * 9; for (const dx of [-512, 0, 512]) for (const dy of [-256, 0, 256]) for (const [q, col] of [[c, dark ? `rgb(84 66 48 / ${0.09 + w * 0.04})` : `rgb(255 244 222 / ${0.1 + w * 0.03})`], [b, dark ? 'rgb(0 0 0 / .35)' : 'rgb(255 255 255 / .22)']]) { q.strokeStyle = col; q.lineWidth = w; q.lineCap = 'round'; q.beginPath(); q.moveTo(x + dx, y + dy); q.bezierCurveTo(x + dx + l * 0.3, y + dy + k, x + dx + l * 0.7, y + dy - k, x + dx + l, y + dy + m); q.stroke(); } }
  const make = (e, s) => { const t = new THREE.CanvasTexture(e); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (s) t.colorSpace = THREE.SRGBColorSpace; return t; }; return { map: make(el, true), bumpMap: make(hi, false) };
}

