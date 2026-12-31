// terrain.js: the ground mesh and heightAt(x, z), which must agree exactly.
//
// The baked grid (data.terrain) is coarse (~10-30 m). The mesh subdivides each data cell into a finer lattice whose
// vertex heights are bilinear samples of the grid, and splits every lattice quad along the same diagonal. heightAt()
// repeats exactly that: bilinear at the four lattice corners, then the triangle the point falls in. So the player,
// trees and building pads sit on the drawn surface, never floating or sinking.
import * as THREE from 'three';
import { U, LIGHT, SHADE, FOG, palette } from './look.js';

// UoH (lakes): carve(x, z, h) may lower the ground (water.js digs the lake beds). It is applied at the lattice corners,
// which are computed once, so the mesh and heightAt() still agree exactly.
export function makeHeightField(t, carve = null) {
  const { x0, z0, dx, dz, nx, nz, h } = t;
  const grid = (x, z) => { // bilinear on the data grid, clamped at the edges
    const fx = Math.min(Math.max((x - x0) / dx, 0), nx - 1.0001), fz = Math.min(Math.max((z - z0) / dz, 0), nz - 1.0001);
    const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * nx + i;
    return (h[k] * (1 - u) + h[k + 1] * u) * (1 - v) + (h[k + nx] * (1 - u) + h[k + nx + 1] * u) * v;
  };
  // lattice: ~6 m cells, at most 256 per side
  const W = dx * (nx - 1), D = dz * (nz - 1);
  const sx = Math.min(256, Math.ceil(W / 6)), sz = Math.min(256, Math.ceil(D / 6)), cx = W / sx, cz = D / sz;
  const corners = new Float32Array((sx + 1) * (sz + 1));
  for (let j = 0; j <= sz; j++) for (let i = 0; i <= sx; i++) {
    const X = x0 + i * cx, Z = z0 + j * cz, h0 = grid(X, Z);
    corners[j * (sx + 1) + i] = carve ? carve(X, Z, h0) : h0;
  }
  const corner = (i, j) => corners[j * (sx + 1) + i];
  const heightAt = (x, z) => {
    const fx = Math.min(Math.max((x - x0) / cx, 0), sx - 1e-4), fz = Math.min(Math.max((z - z0) / cz, 0), sz - 1e-4);
    const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j;
    const a = corner(i, j), b = corner(i + 1, j), c = corner(i, j + 1), d = corner(i + 1, j + 1);
    return u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
  };
  return { heightAt, grid, corner, x0, z0, W, D, sx, sz, cx, cz };
}

// The terrain mesh, textured with the painted ground canvas (ground.js) in world space, plus an apron out to the
// horizon so the edge of the data never shows as a cliff against the sky.
export function buildTerrain(field, groundTex, near = null) {
  const { corner, x0, z0, W, D, sx, sz, cx, cz } = field;
  const pos = [], idx = [];
  for (let j = 0; j <= sz; j++) for (let i = 0; i <= sx; i++) {
    pos.push(x0 + i * cx, corner(i, j), z0 + j * cz);
  }
  const row = sx + 1;
  for (let j = 0; j < sz; j++) for (let i = 0; i < sx; i++) {
    const a = j * row + i, b = a + 1, c = a + row, d = c + 1;
    idx.push(a, c, b, c, d, b); // diagonal c-b: heightAt() splits the same way
  }
  // apron: every border vertex is pushed 8 km straight out at its own height, so the ground runs on to the horizon
  // with no seam or gap (outside the data it takes the plain ground colour)
  const ring = [];
  for (let i = 0; i <= sx; i++) ring.push(i);
  for (let j = 1; j <= sz; j++) ring.push(j * row + sx);
  for (let i = sx - 1; i >= 0; i--) ring.push(sz * row + i);
  for (let j = sz - 1; j >= 1; j--) ring.push(j * row);
  const base = pos.length / 3, mx = x0 + W / 2, mz = z0 + D / 2;
  ring.forEach(v => {
    const x = pos[v * 3], z = pos[v * 3 + 2];
    const ox = Math.abs(x - mx) > W / 2 - 0.01 ? Math.sign(x - mx) : 0, oz = Math.abs(z - mz) > D / 2 - 0.01 ? Math.sign(z - mz) : 0;
    pos.push(x + ox * 8000, pos[v * 3 + 1], z + oz * 8000);
  });
  ring.forEach((v, k) => { const w = ring[(k + 1) % ring.length], s0 = base + k, s1 = base + (k + 1) % ring.length; idx.push(v, w, s0, w, s1, s0); });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...U, uMap: { value: groundTex }, uRect: { value: new THREE.Vector4(x0, z0, W, D) }, uEdge: { value: new THREE.Color(palette.ground) },
      uNear: { value: near?.texture || groundTex }, uNearRect: { value: new THREE.Vector4(0, 0, 1, 1) }, uNearOn: { value: 0 },
      // UoH (ground detail): surface kinds (ground.js) and the detail textures laid on them close up (loadGroundDetail)
      uClass: { value: near?.classes || groundTex }, uDetailOn: { value: 0 },
      uDA: { value: null }, uDP: { value: null }, uDS: { value: null }, uDG: { value: null },
      uAvgA: { value: new THREE.Color(1, 1, 1) }, uAvgP: { value: new THREE.Color(1, 1, 1) }, uAvgS: { value: new THREE.Color(1, 1, 1) }, uAvgG: { value: new THREE.Color(1, 1, 1) } },
    vertexShader: /* glsl */`
      varying vec3 vWorld, vN;
      void main() { vWorld = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`${LIGHT}${SHADE}${FOG}
      uniform sampler2D uMap, uNear; uniform vec4 uRect, uNearRect; uniform vec3 uEdge; uniform float uNearOn;
      uniform sampler2D uClass, uDA, uDP, uDS, uDG; uniform vec3 uAvgA, uAvgP, uAvgS, uAvgG; uniform float uDetailOn;
      // a detail texture's light and shade on the painted colour (divided by its average, so the palette still rules)
      vec3 detail(sampler2D t, vec2 p, float tile, vec3 avg, float k) { return mix(vec3(1.0), texture2D(t, p / tile).rgb / avg, k); }
      varying vec3 vWorld, vN;
      void main() {
        vec2 uv = (vWorld.xz - uRect.xy) / uRect.zw;
        bool off = any(lessThan(uv, vec2(0.0))) || any(greaterThan(uv, vec2(1.0)));
        vec3 albedo = off ? uEdge : texture2D(uMap, vec2(uv.x, 1.0 - uv.y)).rgb;
        // the sharp near ground (ground.js), faded in over the outer 12% of its square so its edge never shows
        vec2 nv = (vWorld.xz - uNearRect.xy) / uNearRect.zw;
        float w = uNearOn * smoothstep(0.0, 0.12, min(min(nv.x, 1.0 - nv.x), min(nv.y, 1.0 - nv.y)));
        if (w > 0.0 && !off) albedo = mix(albedo, texture2D(uNear, vec2(nv.x, 1.0 - nv.y)).rgb, w);
        // UoH (ground detail): asphalt on roads, pavers on paved areas, pavement slabs, gravel on paths, close up only
        if (uDetailOn > 0.0 && w > 0.0 && !off) {
          float k = w * (1.0 - smoothstep(25.0, 70.0, distance(vWorld, cameraPosition)));
          float mark = texture2D(uClass, vec2(nv.x, 1.0 - nv.y)).r * 255.0 / 50.0, cls = floor(mark + 0.5);
          if (abs(mark - cls) > 0.05) cls = 0.0; // a softened edge between two kinds, not a kind of its own
          vec2 p = vWorld.xz;
          if (cls == 1.0) albedo *= detail(uDA, p, 4.0, uAvgA, 0.9 * k);
          else if (cls == 2.0) albedo *= detail(uDP, p, 1.6, uAvgP, 0.95 * k);
          else if (cls == 3.0) albedo *= detail(uDG, p, 2.0, uAvgG, 0.8 * k);
          else if (cls == 4.0) albedo *= detail(uDS, p, 1.5, uAvgS, 0.9 * k);
        }
        gl_FragColor = vec4(fog(twoTone(albedo, normalize(vN), sunlight(vWorld, normalize(vN))), vWorld), 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  const group = new THREE.Group();
  group.add(mesh);
  // UoH: move the near ground with the camera (call every frame; it repaints only after a quarter of its width)
  group.userData.update = (pos) => {
    if (!near?.update) return;
    if (!near.update(pos.x, pos.z)) return;
    const r = near.rect; mat.uniforms.uNearRect.value.set(r.x0, r.z0, r.w, r.d);
    if (near.paints === 1) mat.uniforms.uNearOn.value = 1;
  };
  group.userData.material = mat; // toolkit.terrain: uNearOn 0/1 compares with and without the near ground
  return group;
}

// UoH (ground detail): loads the four detail textures (campus/public/textures/ground/, see its README) and switches the detail on. Each texture's average colour is measured once, so it only adds
// light and shade to the painted ground and never changes its colour.
export async function loadGroundDetail(terrain, renderer, base = 'textures/ground/') {
  const u = terrain.userData.material.uniforms, loader = new THREE.TextureLoader();
  const names = { uDA: 'asphalt', uDP: 'pavers', uDS: 'sidewalk', uDG: 'gravel' }, avg = { uDA: 'uAvgA', uDP: 'uAvgP', uDS: 'uAvgS', uDG: 'uAvgG' };
  await Promise.all(Object.entries(names).map(async ([k, n]) => {
    const t = await loader.loadAsync(base + n + '.webp');
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const c = document.createElement('canvas'); c.width = c.height = 64; // (shrunk to one pixel it would pick a few points, maybe all in the dark joints)
    const ctx = c.getContext('2d'); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(t.image, 0, 0, 64, 64);
    const px = ctx.getImageData(0, 0, 64, 64).data, mean = new THREE.Color(0, 0, 0), one = new THREE.Color();
    for (let i = 0; i < px.length; i += 4) mean.add(one.setRGB(px[i] / 255, px[i + 1] / 255, px[i + 2] / 255, THREE.SRGBColorSpace)); // linear, like the sampled texture
    u[avg[k]].value = mean.multiplyScalar(4 / px.length);
    u[k].value = t;
  }));
  u.uDetailOn.value = 1;
  // rebuild the shader now its textures are real: some drivers (ANGLE on Intel, measured) otherwise keep a slow
  // variant compiled for the empty placeholders, at twice the frame time
  terrain.userData.material.needsUpdate = true;
  return true;
}
