// water.js: the campus's lakes as water, not paint (UoH).
//
// Before this the lakes were only a colour on the ground, and the player walked across them. Now each lake
// (every OSM water area) gets:
// - a bed: the ground inside the shoreline is dug down below the water (terrain.js applies carve() at its lattice
//   corners), deepening away from the shore to at most DEEP metres, so the banks shelve in;
// - a surface: one flat sheet per lake at its water level (just under the lowest point of its shoreline, so the
//   water meets the bank all round), with small moving ripples, the sky in it at a glancing angle and a glint of
//   sun. All lakes share one mesh and one draw call;
// - lily pads in the shallows near the shore, some with a white flower (our own models, one instanced mesh);
// - deepAt(x, z): the player can wade into the shallows but not walk into deep water.
// - mats of floating weed in the shallows.
// Look from the owner's reference photos of Buffalo Lake and the lake by the guest house (looked at, never copied):
// still olive-green water, the sky in it at a glancing angle; pale granite boulders at the waterline. (A dark band
// for the banks' reflection was tried and taken out at the owner's request.)
// The reeds, pebbles and rocks along the shore are nature.js's (Quaternius models); the boulders are rocks.js's.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { U, FOG, solidMaterial, paint } from './look.js';
import { toPts, inside, closest, rng, Grid } from './geom.js';

const DEEP = 2.6, WADE = 0.7;

/** The lakes: shoreline rings, water level and a carve() for terrain.js. heightAt is the ground before digging. */
export function planLakes(data, heightAt) {
  const lakes = [], grid = new Grid(60);
  for (const a of data.areas.filter(a => a.k === 'water')) {
    const rings = a.rings.map(toPts);
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity, low = Infinity;
    for (const [x, z] of rings[0]) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
    // the lowest point of the shoreline, sampled every 2 m: the water comes up to just below it
    for (const r of rings) for (let i = 0; i < r.length; i++) {
      const [ax, az] = r[i], [bx, bz] = r[(i + 1) % r.length], L = Math.hypot(bx - ax, bz - az);
      for (let d = 0; d < L; d += 2) low = Math.min(low, heightAt(ax + (bx - ax) * d / L, az + (bz - az) * d / L));
    }
    const lake = { name: a.name || '', rings, level: low - 0.15, box: [x0, z0, x1, z1] };
    lakes.push(lake);
    grid.add(lake, x0 - 2, z0 - 2, x1 + 2, z1 + 2);
  }
  const edge = (lake, x, z) => {
    let best = Infinity;
    for (const r of lake.rings) for (let i = 0; i < r.length; i++) { const c = closest(x, z, ...r[i], ...r[(i + 1) % r.length]); if (c[2] < best) best = c[2]; }
    return Math.sqrt(best);
  };
  const lakeAt = (x, z) => grid.at(x, z).find(l => inside(l.rings, x, z)) || null;
  // dig: under the water level by 0.35 m at the shore, deepening 15 cm a metre, to DEEP
  const carve = (x, z, h) => {
    const l = lakeAt(x, z);
    return l ? Math.min(h, l.level - Math.min(DEEP, 0.35 + edge(l, x, z) * 0.15)) : h;
  };
  return { lakes, lakeAt, edge, carve };
}

// One sheet per lake (with its islands cut out), merged, at each lake's level. The ground is dug at 6 m lattice
// corners, so within a cell of the shoreline it slopes down under the water level: a skirt carries the sheet SKIRT
// metres out under the bank, so the water always meets the ground (the bank hides the skirt where it rises).
const SKIRT = 8;
function surface(lakes) {
  const parts = [];
  for (const l of lakes) {
    const shape = new THREE.Shape(l.rings[0].map(([x, z]) => new THREE.Vector2(x, -z)));
    for (const h of l.rings.slice(1)) shape.holes.push(new THREE.Path(h.map(([x, z]) => new THREE.Vector2(x, -z))));
    const g = new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2).translate(0, l.level, 0); // (x, -z) shape -> (x, z) ground
    g.deleteAttribute('uv');
    parts.push(g.index ? g.toNonIndexed() : g);
    const sk = [];
    for (const r of l.rings) for (let i = 0; i < r.length; i++) {
      const [ax, az] = r[i], [bx, bz] = r[(i + 1) % r.length], L = Math.hypot(bx - ax, bz - az);
      if (L < 0.01) continue;
      let nx = -(bz - az) / L, nz = (bx - ax) / L;
      if (inside(l.rings, (ax + bx) / 2 + nx * 0.5, (az + bz) / 2 + nz * 0.5)) { nx = -nx; nz = -nz; } // away from the water
      const cx = ax + nx * SKIRT, cz = az + nz * SKIRT, dx = bx + nx * SKIRT, dz = bz + nz * SKIRT, y = l.level;
      sk.push(ax, y, az, cx, y, cz, bx, y, bz, bx, y, bz, cx, y, cz, dx, y, dz);
    }
    const s = new THREE.BufferGeometry();
    s.setAttribute('position', new THREE.Float32BufferAttribute(sk, 3));
    s.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(sk.length).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    parts.push(s);
  }
  return parts.length ? mergeGeometries(parts) : null;
}

const waterMaterial = () => new THREE.ShaderMaterial({
  side: THREE.DoubleSide,
  uniforms: { ...U, uTime: { value: 0 }, uDeep: { value: new THREE.Color('#3c5a42') }, uShallow: { value: new THREE.Color('#58744f') } },
  vertexShader: /* glsl */`
    varying vec3 vWorld;
    void main() { vec4 wp = modelMatrix * vec4(position, 1.0); vWorld = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
  fragmentShader: /* glsl */`uniform vec3 uSunDir;
    ${FOG}
    uniform float uTime; uniform vec3 uDeep, uShallow, uSkyTop, uSkyMid, uSunColor;
    varying vec3 vWorld;
    // small ripples: a few travelling waves, summed into a normal
    vec2 wave(vec2 p, vec2 d, float f, float s, float a) { float ph = dot(p, d) * f + uTime * s; return d * cos(ph) * a * f; }
    void main() {
      vec2 p = vWorld.xz;
      // still water: only a faint breath of ripples
      vec2 g = wave(p, vec2(0.8, 0.6), 0.9, 1.1, 0.012) + wave(p, vec2(-0.5, 0.86), 1.7, 1.6, 0.006)
             + wave(p, vec2(0.2, -0.98), 3.1, 2.2, 0.003) + wave(p, vec2(-0.9, -0.3), 0.35, 0.5, 0.02);
      vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
      vec3 v = normalize(cameraPosition - vWorld);
      float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);
      vec3 sky = mix(mix(uSkyMid, uSkyTop, 0.35), uShallow, 0.15); // the sky, seen through a little green
      // a faint shimmer of lighter and darker water, then the sky at a glancing angle
      float shimmer = 0.5 + 0.5 * sin(p.x * 0.05 + p.y * 0.04 + uTime * 0.1);
      vec3 col = mix(uDeep, uShallow, 0.35 + 0.25 * shimmer);
      col = mix(col, sky, clamp(0.08 + fres * 0.85, 0.0, 0.9));
      float glint = pow(max(dot(reflect(-uSunDir, n), v), 0.0), 400.0);
      col += uSunColor * glint * 0.7;
      gl_FragColor = vec4(fog(col, vWorld), 1.0);
      #include <colorspace_fragment>
    }`,
});

// a lily pad: a disc with a notch, a touch domed; and a flower of a few petals
function lilyPad() {
  const g = new THREE.CircleGeometry(0.32, 14, 0.25, Math.PI * 2 - 0.5).rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, 0.015 * (1 - Math.hypot(p.getX(i), p.getZ(i)) / 0.32));
  g.computeVertexNormals(); g.deleteAttribute('uv');
  return paint(g.index ? g.toNonIndexed() : g, '#4f7a37');
}
// a mat of floating weed: a ragged flat blob, olive with lighter patches
function weedMat() {
  const r = rng(77), parts = [];
  for (let k = 0; k < 4; k++) {
    const g = new THREE.CircleGeometry(0.5 + r() * 0.4, 12).rotateX(-Math.PI / 2), p = g.attributes.position;
    for (let i = 1; i < p.count; i++) { const f = 0.7 + r() * 0.6; p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); }
    g.translate((r() - 0.5) * 0.9, k * 0.003, (r() - 0.5) * 0.9); g.deleteAttribute('uv'); g.computeVertexNormals();
    parts.push(paint(g.index ? g.toNonIndexed() : g, ['#5f6e34', '#76803f', '#6a7a3a', '#8b8a4c'][k]));
  }
  return mergeGeometries(parts);
}

function lilyFlower() {
  const parts = [];
  for (let i = 0; i < 7; i++) {
    const petal = new THREE.SphereGeometry(0.06, 5, 4).scale(0.5, 0.3, 1.2).translate(0, 0.05, 0.06).rotateX(-0.5).rotateY((i / 7) * Math.PI * 2);
    petal.deleteAttribute('uv'); parts.push(paint(petal.toNonIndexed(), '#f3efe6'));
  }
  const heart = new THREE.SphereGeometry(0.03, 6, 4).translate(0, 0.06, 0); heart.deleteAttribute('uv');
  parts.push(paint(heart.toNonIndexed(), '#e6c34a'));
  return mergeGeometries(parts);
}

/**
 * Where a lake's bank rises most steeply from the water: the shore point whose ground 25 m inland is highest above
 * it. Returns { x, z, nx, nz } with n pointing inland. (Buffalo Lake Cliff stands here: the climbers' name is real,
 * this spot on the shore is the game's guess, not a survey.)
 */
export function steepestBank(lake, heightAt) {
  let best = null;
  for (const r of lake.rings.slice(0, 1)) for (let i = 0; i < r.length; i++) {
    const [ax, az] = r[i], [bx, bz] = r[(i + 1) % r.length], L = Math.hypot(bx - ax, bz - az);
    if (L < 1) continue;
    let nx = -(bz - az) / L, nz = (bx - ax) / L;
    if (inside(lake.rings, ax + (bx - ax) / 2 + nx * 2, az + (bz - az) / 2 + nz * 2)) { nx = -nx; nz = -nz; }
    for (let d = 0; d < L; d += 5) {
      const x = ax + (bx - ax) * d / L, z = az + (bz - az) * d / L, rise = heightAt(x + nx * 25, z + nz * 25) - heightAt(x, z);
      if (!best || rise > best.rise) best = { x, z, nx, nz, rise, level: lake.level };
    }
  }
  return best;
}

/** The water surfaces and lily pads. lakes: planLakes(); heightAt: the dug ground. */
export function buildWater(plan, heightAt, { far = 160 } = {}) {
  const group = new THREE.Group(); group.name = 'water';
  const material = waterMaterial(), geo = surface(plan.lakes);
  let mesh = null;
  if (geo) { mesh = new THREE.Mesh(geo, material); mesh.name = 'water:surface'; group.add(mesh); }

  // lily pads: clusters in the shallows, 2 to 14 m out from the shore, where the water is under 1.6 m deep
  const r = rng(4242), pads = [], flowers = [];
  for (const l of plan.lakes) for (const ring of l.rings.slice(0, 1)) for (let i = 0; i < ring.length; i++) {
    const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % ring.length], L = Math.hypot(bx - ax, bz - az);
    for (let d = r() * 25; d < L; d += 18 + r() * 30) {
      if (r() < 0.45) continue;
      let nx = -(bz - az) / L, nz = (bx - ax) / L;
      const sx = ax + (bx - ax) * d / L, sz = az + (bz - az) * d / L;
      if (!inside(l.rings, sx + nx, sz + nz)) { nx = -nx; nz = -nz; } // point into the lake
      const cx = sx + nx * (3 + r() * 9), cz = sz + nz * (3 + r() * 9);
      for (let k = 0, n = 6 + Math.floor(r() * 16); k < n; k++) {
        const x = cx + (r() - 0.5) * 7, z = cz + (r() - 0.5) * 7;
        if (!inside(l.rings, x, z) || plan.edge(l, x, z) < 1.2 || l.level - heightAt(x, z) > 1.6) continue;
        const s = 0.6 + r() * 0.9, a = r() * Math.PI * 2;
        pads.push({ x, z, y: l.level + 0.01, s, a });
        if (r() < 0.12) flowers.push({ x: x + Math.cos(a) * 0.05, z: z + Math.sin(a) * 0.05, y: l.level + 0.02, s: 0.8 + r() * 0.5, a });
      }
    }
  }
  // floating weed: irregular mats in the shallows, 1.5 to 10 m out
  const mats = [];
  for (const l of plan.lakes) for (const ring of l.rings.slice(0, 1)) for (let i = 0; i < ring.length; i++) {
    const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % ring.length], L = Math.hypot(bx - ax, bz - az);
    for (let d = r() * 30; d < L; d += 25 + r() * 45) {
      let nx = -(bz - az) / L, nz = (bx - ax) / L;
      const sx = ax + (bx - ax) * d / L, sz = az + (bz - az) * d / L;
      if (!inside(l.rings, sx + nx, sz + nz)) { nx = -nx; nz = -nz; }
      for (let k = 0, n = 1 + Math.floor(r() * 4); k < n; k++) {
        const o = 1.5 + r() * 8.5, x = sx + nx * o + (r() - 0.5) * 6, z = sz + nz * o + (r() - 0.5) * 6;
        if (!inside(l.rings, x, z) || plan.edge(l, x, z) < 1) continue;
        mats.push({ x, z, y: l.level + 0.015, s: 1 + r() * 2.5, a: r() * Math.PI * 2 });
      }
    }
  }
  const lilyMat = solidMaterial({ far });
  const instanced = (g, list, name) => {
    if (!list.length) return null;
    const m = new THREE.InstancedMesh(g, lilyMat, list.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), sc = new THREE.Vector3();
    list.forEach((p, i) => { q.setFromAxisAngle(up, p.a); m.setMatrixAt(i, m4.compose(v.set(p.x, p.y, p.z), q, sc.set(p.s, p.s, p.s))); });
    m.computeBoundingSphere(); m.name = name; group.add(m); return m;
  };
  instanced(lilyPad(), pads, 'water:lilies');
  instanced(lilyFlower(), flowers, 'water:lily-flowers');
  instanced(weedMat(), mats, 'water:weed');

  // how deep the water is here (0 on land)
  const depthAt = (x, z) => { const l = plan.lakeAt(x, z); return l ? Math.max(0, l.level - heightAt(x, z)) : 0; };
  return {
    group, material, depthAt,
    deepAt: (x, z) => Math.max(0, depthAt(x, z) - WADE), // how far past wading depth
    update: dt => { material.uniforms.uTime.value += dt; },
    stats: { lakes: plan.lakes.length, lilyPads: pads.length, lilyFlowers: flowers.length, weed: mats.length, drawCalls: group.children.length },
  };
}
