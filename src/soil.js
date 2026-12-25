import * as THREE from 'three';
import { contours } from 'd3-contour';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LOW, HIGH, TALL, STEP, toY } from './land.js';

const THICK = (STEP / (HIGH - LOW)) * TALL, col = (h) => ({ value: new THREE.Color(h) });

/**
 * Terraced fields cut from a height function, one mesh per stretch. At dusk the fields are flooded and mirror the sky.
 * By day their colour comes from `season`, a strip of texture along x: how ripe the rice is (r) and how hard it rains (g).
 */
export function fields(scene, { land, dusk = false, season = null, from = 0, to = 1 }) {
  const water = col('#cfe0d5'), soil = new THREE.MeshLambertMaterial();
  soil.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uSeason: { value: season }, uGreen: col('#5f8b2f'), uGreen2: col('#a3b13a'), uGold: col('#dfa21f'), uGold2: col('#ffd257'), uWallA: col('#3d5a2c'), uWallB: col('#2f4a2a'), uDuskA: col('#5f9c8d'), uDuskB: col('#f8cf83'), uWater: water });
    s.vertexShader = `varying vec3 vLand; varying float vTop;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLand = position; vTop = step(0.5, normal.y);');
    const head = `uniform sampler2D uSeason; uniform vec3 uGreen, uGreen2, uGold, uGold2, uWallA, uWallB, uDuskA, uDuskB, uWater; varying vec3 vLand; varying float vTop;\n`;
    const step = `float k = floor((vLand.y + (vTop > 0.5 ? 0.02 : 0.0)) / ${THICK.toFixed(6)} + (vTop > 0.5 ? 0.0 : 1.0)), up = k * ${THICK.toFixed(6)} / ${TALL.toFixed(2)}, odd = mod(k, 2.0);`;
    s.fragmentShader = head + s.fragmentShader.replace('#include <color_fragment>', step + (dusk
      ? 'vec3 pond = mix(uDuskA, uDuskB, clamp(up * 1.1 + (mod(k, 3.0) - 1.0) * 0.12, 0.0, 1.0)); diffuseColor.rgb = odd > 0.5 ? uWallA : uWallB;'
      : `vec2 now = texture2D(uSeason, vec2((vLand.x - ${from.toFixed(3)}) / ${(to - from).toFixed(3)}, 0.5)).rg;
        vec3 field = mix(mix(uGreen, uGreen2, min(1.0, up)), mix(uGold, uGold2, min(1.0, up)), now.r) * (odd > 0.5 ? 0.95 : 1.05); field = mix(field, field * vec3(0.62, 0.74, 0.74), now.g);
        float flood = vTop * step(k, 5.0) * step(0.5, mod(k + 1.0, 3.0)); diffuseColor.rgb = vTop > 0.5 ? field : field * 0.5;`))
      .replace('#include <opaque_fragment>', `outgoingLight = mix(outgoingLight, ${dusk ? 'pond, vTop' : 'uWater, flood * 0.8'});\n#include <opaque_fragment>`);
  };
  function lay(x0, x1, z0, z1, NX, NZ) {
    const grid = new Float64Array(NX * NZ), px = (i) => x0 + (i / (NX - 1)) * (x1 - x0), pz = (j) => z1 - (j / (NZ - 1)) * (z1 - z0), slabs = []; let max = 0;
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) max = Math.max(max, (grid[j * NX + i] = land(px(i), pz(j))));
    const spot = ([i, j]) => new THREE.Vector2(px(i - 0.5), -pz(j - 0.5));
    for (const { value, coordinates } of contours().size([NX, NZ]).thresholds(Array.from({ length: Math.ceil((max - LOW) / STEP) }, (_, k) => LOW + k * STEP))(grid)) {
      const shapes = coordinates.map(([ring, ...holes]) => { const s = new THREE.Shape(ring.map(spot)); s.holes = holes.map((q) => new THREE.Path(q.map(spot))); return s; }); if (!shapes.length) continue;
      const slab = new THREE.ExtrudeGeometry(shapes, { depth: THICK, bevelEnabled: false }); slab.deleteAttribute('uv'); slabs.push(slab.rotateX(-Math.PI / 2).translate(0, toY(value) - THICK, 0));
    }
    const mesh = new THREE.Mesh(mergeGeometries(slabs), soil); mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh); return mesh;
  }
  return { lay, water };
}

/** The low evening-side sun of both landscapes, with its shadow box around x. */
export function daylight(scene, small) {
  const light = new THREE.DirectionalLight('#fff1cf', 3.1), fill = new THREE.HemisphereLight('#dff0fb', '#9a7a2a', 1.5); light.castShadow = true;
  Object.assign(light.shadow.camera, { left: -13, right: 13, top: 10, bottom: -10, near: 0.5, far: 30 }); light.shadow.mapSize.setScalar(small ? 1024 : 2048); light.shadow.bias = -0.0012; light.shadow.normalBias = 0.03; scene.add(light, light.target, fill);
  let at = NaN; const over = (x) => { const s = Math.round(x * 2) / 2; if (s === at) return false; at = s; light.position.set(s - 9, 7.5, 2); light.target.position.set(s, 0, 0); light.target.updateMatrixWorld(); return true; }; over(0);
  return { light, fill, over };
}
