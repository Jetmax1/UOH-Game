// shadows.js: cast shadows from the one sun (UoH). Everything visual about them (softness, how they are sampled) is
// the SHADE chunk in look.js; this file draws the depth maps it reads:
// - near: trees, buildings, walls, rocks and lamps round the player, sharp enough for dappled shade under a tree;
// - far:  the same out to a few hundred metres, coarser, so fields and roads do not lose their shadows at a line;
// - actor: the player, their bicycle, other people and the peacocks, a small map that follows the player.
// The sun does not move and neither do trees or buildings, so near and far are kept and only redrawn once the player
// has gone a few metres (never both in one frame). Only the small actor map is drawn every frame.
import * as THREE from 'three';
import { U } from './look.js';

// half: half the map's width (m); reach: shadows end here; step: redraw after moving this far. half must cover
// reach + step, plus room for what stands higher than the ground (it shifts sideways as the sun sees it).
export const HIGH = { near: { size: 2048, half: 68, reach: 50, step: 10 }, far: { size: 2048, half: 320, reach: 245, step: 50 }, actor: { size: 1024, half: 18 } };
export const PHONE = { near: { size: 1024, half: 48, reach: 34, step: 8 }, far: { size: 1024, half: 200, reach: 145, step: 35 }, actor: { size: 512, half: 9 } };

// depth only. HOLES (trees): gaps in the crowns, so the ground beneath is dappled instead of one flat disc
const depthMaterial = (holes = false) => new THREE.ShaderMaterial({
  side: THREE.DoubleSide, colorWrite: false, defines: holes ? { HOLES: 1 } : {},
  vertexShader: /* glsl */`
    #include <common>
    #include <skinning_pars_vertex>
    #ifdef HOLES
    attribute float aTint; varying float vCrown; varying vec3 vP;
    #endif
    void main() {
      #include <skinbase_vertex>
      #include <begin_vertex>
      #include <skinning_vertex>
      mat4 m = modelMatrix;
      #ifdef USE_INSTANCING
      m = m * instanceMatrix;
      #endif
      vec4 wp = m * vec4(transformed, 1.0);
      #ifdef HOLES
      vCrown = aTint; vP = wp.xyz;
      #endif
      gl_Position = projectionMatrix * viewMatrix * wp;
    }`,
  fragmentShader: /* glsl */`
    #ifdef HOLES
    varying float vCrown; varying vec3 vP;
    float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float noise(vec3 x) {
      vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
                 mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
    }
    #endif
    void main() {
      #ifdef HOLES
      if (vCrown > 0.5 && noise(vP * 1.7) > 0.5) discard;
      #endif
      gl_FragColor = vec4(1.0);
    }`,
});

function makeMap(renderer, { size, half }) {
  const depth = new THREE.DepthTexture(size, size, THREE.UnsignedIntType);
  depth.compareFunction = THREE.LessEqualCompare; depth.minFilter = depth.magFilter = THREE.LinearFilter; // the card blends 4 comparisons
  const target = new THREE.WebGLRenderTarget(size, size, { format: THREE.RedFormat, depthTexture: depth, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const cam = new THREE.OrthographicCamera(-half, half, half, -half, 1, 900);
  return { size, half, target, depth, cam, matrix: new THREE.Matrix4(), at: null, draws: 0 };
}

const TO_UV = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);

/**
 * solids(): everything that stands still, except the trees; trees.casters: simple shapes of the trees; actors(): what moves.
 */
export function buildShadows({ renderer, settings, solids, trees, actors, heightAt }) {
  const maps = { near: makeMap(renderer, settings.near), far: makeMap(renderer, settings.far), actor: makeMap(renderer, settings.actor) };
  const plain = depthMaterial(), leafy = depthMaterial(true), people = depthMaterial();
  const scene = new THREE.Scene(), right = new THREE.Vector3(), up = new THREE.Vector3(), c = new THREE.Vector3(), sun = U.uSunDir.value, dir = new THREE.Vector3();
  U.uShN.value = maps.near.depth; U.uShF.value = maps.far.depth; U.uShA.value = maps.actor.depth;
  U.uShMN.value = maps.near.matrix; U.uShMF.value = maps.far.matrix; U.uShMA.value = maps.actor.matrix;
  U.uShReach.value.set(settings.near.reach, settings.far.reach);

  // aim a map's camera down the sun at (x, y, z), in whole texels so that edges do not crawl
  function aim(m, x, y, z) {
    right.set(0, 1, 0).cross(sun).normalize(); up.copy(sun).cross(right);
    const texel = 2 * m.half / m.size;
    c.set(x, y, z);
    const a = c.dot(right), b = c.dot(up);
    c.addScaledVector(right, Math.round(a / texel) * texel - a).addScaledVector(up, Math.round(b / texel) * texel - b);
    m.cam.position.copy(c).addScaledVector(sun, 450); m.cam.up.copy(up); m.cam.lookAt(c); m.cam.updateMatrixWorld();
    m.matrix.copy(TO_UV).multiply(m.cam.projectionMatrix).multiply(m.cam.matrixWorldInverse);
    m.at = { x, z };
  }
  function draw(m, passes) {
    const clear = renderer.autoClear;
    renderer.setRenderTarget(m.target); renderer.autoClear = false; renderer.clear();
    for (const [objects, material] of passes) {
      scene.children = objects; scene.overrideMaterial = material; // borrowed: they keep their real parent
      renderer.render(scene, m.cam);
    }
    scene.children = [];
    renderer.setRenderTarget(null); renderer.autoClear = clear; m.draws++;
  }

  function update(camera, at) {
    // what the shadows are centred on: the ground round the camera, or what it looks at from high up
    const h = Math.max(0, camera.position.y - heightAt(camera.position.x, camera.position.z)), ahead = h < 25 ? 0 : Math.min(settings.far.reach * 0.8, h * 1.2);
    camera.getWorldDirection(dir);
    const flat = Math.hypot(dir.x, dir.z) || 1, x = camera.position.x + dir.x / flat * ahead, z = camera.position.z + dir.z / flat * ahead, y = heightAt(x, z);
    U.uShFocus.value.set(x, z);
    let one = false;
    for (const k of ['near', 'far']) {
      const m = maps[k], moved = m.at ? Math.hypot(x - m.at.x, z - m.at.z) : Infinity, lost = moved > settings[k].step * 1.5;
      if (moved < settings[k].step || (one && !lost)) continue; // one a frame, unless the player jumped somewhere
      one = true;
      aim(m, x, y, z);
      draw(m, [[solids(), plain], [[trees.casters], leafy]]);
    }
    aim(maps.actor, at.x, at.y, at.z);
    draw(maps.actor, [[actors(), people]]);
    U.uShOn.value = 1;
  }
  return { update, maps, /** redraw everything next frame */ refresh() { maps.near.at = maps.far.at = null; } };
}
