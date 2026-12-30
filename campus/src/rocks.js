// rocks.js: UoH's granite boulder tors and the scrub around them (step 2 of docs/3d-prototype-plan.md).
//
// The campus sits on Deccan granite: rounded boulders piled into tors, some balanced on others, with low scrub
// between them. OSM maps none of it, so this places GENERIC outcrops, not real ones: positions come from a seeded
// noise field nudged toward local high ground in our Copernicus terrain (tors stand on rises), never from imagery.
// Named rocks (Mushroom Rock, the climbers' Cone Rock complex and others) are landmarks for step 3, placed from
// our own surveys.
//
// Drawing: three boulder shapes and one scrub shape, each merged geometry, instanced per 250 m cell like trees.
// Every boulder is also an ellipsoid the player can stand on and climb (surfaceAt), and trees keep clear of them
// (occupied).
import * as THREE from 'three';
import { mergeVertices, mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { palette, solidMaterial } from './look.js';
import { part } from './trees.js';
import { toPts, inside, rng, Grid } from './geom.js';
import { poissonTile, eachPoint } from './poisson.js';

const CELL = 250;
const SMALL = 1.3;       // boulders smaller than this (largest radius, m) count as small and are only drawn near

// A lumpy unit boulder: an icosphere pushed in and out by a few seeded waves, smooth-shaded, flat-ish underneath.
export function boulder(seed, detail = 2) {
  const r = rng(seed), waves = [];
  for (let i = 0; i < 5; i++) waves.push([new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), 1.5 + r() * 3, r() * 6.3, 0.05 + r() * 0.06]);
  let g = new THREE.IcosahedronGeometry(1, detail);
  g.deleteAttribute('normal'); g.deleteAttribute('uv');
  g = mergeVertices(g);
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    let k = 1;
    for (const [d, f, ph, a] of waves) k += a * Math.sin(v.dot(d) * f + ph);
    v.multiplyScalar(k);
    if (v.y < -0.35) v.y = -0.35 + (v.y + 0.35) * 0.3; // a flatter base, so it sits rather than balances
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  g = g.toNonIndexed();
  // granite: per-vertex speckle (lichen, weathering), darker toward the dusty base; part() adds the height shading
  const out = part(g, new THREE.Color(1, 1, 1), 1);
  const c = out.attributes.color, s = rng(seed + 99);
  for (let i = 0; i < c.count; i += 3) { const k = 0.93 + s() * 0.12; for (let j = 0; j < 3; j++) c.setXYZ(i + j, c.getX(i + j) * k, c.getY(i + j) * k, c.getZ(i + j) * k); }
  return out;
}

// The top surface of a unit boulder as a TOP_N x TOP_N grid over x, z in [-TOP_R, TOP_R]: the highest point of the
// drawn geometry over each cell (-Infinity off the rock). The player stands on exactly what is drawn.
const TOP_N = 40, TOP_R = 1.4;
function topMap(geo) {
  const p = geo.attributes.position, h = new Float32Array(TOP_N * TOP_N).fill(-Infinity), cell = (2 * TOP_R) / TOP_N;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    const n = 8; // sample each triangle on a barycentric lattice
    for (let u = 0; u <= n; u++) for (let v = 0; u + v <= n; v++) {
      q.set(0, 0, 0).addScaledVector(a, u / n).addScaledVector(b, v / n).addScaledVector(c, (n - u - v) / n);
      const gi = Math.floor((q.x + TOP_R) / cell), gj = Math.floor((q.z + TOP_R) / cell);
      if (gi >= 0 && gj >= 0 && gi < TOP_N && gj < TOP_N) { const k = gj * TOP_N + gi; if (q.y > h[k]) h[k] = q.y; }
    }
  }
  return h;
}
const topAt = (map, lx, lz) => {
  const gi = Math.floor((lx + TOP_R) / (2 * TOP_R) * TOP_N), gj = Math.floor((lz + TOP_R) / (2 * TOP_R) * TOP_N);
  return gi < 0 || gj < 0 || gi >= TOP_N || gj >= TOP_N ? -Infinity : map[gj * TOP_N + gi];
};

// Low scrub: three squashed blobs, low detail (there are many).
function scrub() {
  const blob = (rad, x, y, z) => part(new THREE.IcosahedronGeometry(rad, 0).scale(1, 0.7, 1).translate(x, y, z), new THREE.Color(1, 1, 1), 1, new THREE.Vector3(0, 0.2, 0));
  return mergeGeometries([blob(0.75, 0, 0.45, 0), blob(0.55, 0.6, 0.35, 0.25), blob(0.5, -0.5, 0.3, -0.35)]);
}

// UoH (lakes): cliffs: [{ x, z, nx, nz, level }], a shore point, the inland direction and the water level. Each
// becomes a near-vertical granite face rising straight out of the water (a row of tall pillars), a rocky top you can
// stand on with a slab for a lookout, and boulder steps up its back; a big pale block sits in the water beside it.
// lakes (water.js planLakes): pale granite boulders along every shoreline, on the bank and standing in the shallows,
// as in the owner's reference photos. Both are placed by the game, not surveyed.
export function buildRocks(data, heightAt, buildings, ground, { cliffs = [], lakes = null, avoid = null } = {}) {
  // draw distances, read at build time so the phone preset in main.js applies
  const ROCK_FAR = palette.rockFar ?? 1000, SCRUB_FAR = palette.scrubFar ?? 260, SMALL_FAR = palette.smallRockFar ?? 320;
  const ROCK_NEAR = palette.rockNear ?? 160; // closer: the detailed boulder (320 triangles); beyond: an 80-triangle one
  const r = rng(7331);
  const campus = data.areas.filter(a => a.k === 'campus').map(a => a.rings.map(toPts));
  const inBuilding = (x, z) => buildings.grid.at(x, z).some(b => inside(b.rings, x, z));
  const inCampus = (x, z) => campus.some(rings => inside(rings, x, z));
  const clear = (x, z, m) => inCampus(x, z) && !ground.blocked(x, z) && !(avoid && avoid(x, z)) && ![[0, 0], [m, 0], [-m, 0], [0, m], [0, -m]].some(([a, b]) => inBuilding(x + a, z + b));

  // where tors stand: low-frequency noise plus local relief (how far this point rises above the ground 90 m around)
  const ph = [r() * 6.3, r() * 6.3, r() * 6.3, r() * 6.3];
  const noise = (x, z) => (Math.sin(x / 210 + ph[0]) + Math.sin(z / 170 + ph[1]) + Math.sin((x - z) / 260 + ph[2]) + 0.6 * Math.sin((x + 2 * z) / 90 + ph[3])) / 3.6;
  const relief = (x, z) => heightAt(x, z) - (heightAt(x + 90, z) + heightAt(x - 90, z) + heightAt(x, z + 90) + heightAt(x, z - 90)) / 4;
  const rocky = (x, z) => noise(x, z) + relief(x, z) * (palette.rockReliefWeight ?? 0.06);

  const near = [boulder(1), boulder(2), boulder(3)], tops = near.map(topMap);
  const boulders = [], bushes = [], grid = new Grid(16);
  // tilt is kept small (< 0.15 rad) because the top surface below ignores it: a 3 m boulder is then off by < 0.3 m
  const addBoulder = (x, z, rx, ry, rz, cy, kind, tilt = 0) => {
    const a = r() * Math.PI * 2, b = { x, z, rx, ry, rz, cy, cos: Math.cos(a), sin: Math.sin(a), a, kind, tilt, shape: boulders.length % 3 };
    boulders.push(b);
    const m = Math.max(rx, rz) * TOP_R;
    grid.add(b, x - m, z - m, x + m, z + m);
    return b;
  };
  // the boulder's drawn top surface over (x, z), or -Infinity off it
  const top = (b, x, z) => {
    const dx = x - b.x, dz = z - b.z, lx = dx * b.cos - dz * b.sin, lz = dx * b.sin + dz * b.cos;
    return b.cy + b.ry * topAt(tops[b.shape], lx / b.rx, lz / b.rz);
  };
  const surfaceAt = (x, z) => { let h = -Infinity; for (const b of grid.at(x, z)) h = Math.max(h, top(b, x, z)); return h; };
  // within the boulder's outline grown by `margin` (for keeping trees and scrub clear)
  const occupied = (x, z, margin = 1.4) => grid.at(x, z).some(b => {
    const dx = x - b.x, dz = z - b.z, lx = dx * b.cos - dz * b.sin, lz = dx * b.sin + dz * b.cos;
    return (lx / (b.rx * margin)) ** 2 + (lz / (b.rz * margin)) ** 2 < 1.1;
  });

  // ---- cliffs (before the outcrops, so the generic tors keep clear of them)
  const lookouts = [];
  for (const c of cliffs) {
    const tx = -c.nz, tz = c.nx; // along the shore
    const P = (t, n) => [c.x + tx * t + c.nx * n, c.z + tz * t + c.nz * n];
    const restOn = (x, z) => Math.max(heightAt(x, z), surfaceAt(x, z));
    const level = c.level ?? heightAt(c.x, c.z);
    // the top of the face: well above the water and above the bank behind it
    const T = Math.max(level + 10, heightAt(...P(0, 12)) + 3.5);
    // the face: tall pillars side by side at the water's edge, their feet under the water
    for (let t = -9; t <= 9; t += 2.6 + r() * 0.6) {
      const [x, z] = P(t, 0.6 + r() * 0.8), top = T - r() * 1.4 - Math.abs(t) * 0.12, ry = (top - (level - 1.5)) / 2;
      addBoulder(x, z, 1.7 + r() * 0.6, ry, 2 + r() * 0.4, top - ry, 0, (r() - 0.5) * 0.06);
    }
    // the rocky top behind it: broad flat-topped boulders level with the face
    for (const [t, n] of [[-6, 3.5], [-2, 3.8], [2, 3.6], [6, 3.4], [-4, 7], [0, 7.4], [4, 7]]) {
      const [x, z] = P(t + (r() - 0.5), n), ry = 2.2 + r() * 0.4;
      addBoulder(x, z, 3 + r() * 0.6, ry, 2.8 + r() * 0.4, T - 0.4 - r() * 0.3 - ry, 1);
    }
    const [sx, sz] = P(0, 4.5);
    const slab = addBoulder(sx, sz, 3.4, 0.7, 2.8, restOn(sx, sz) - 0.15, 0);
    const summit = top(slab, sx, sz);
    // steps down the back, about 0.75 m each (a jump, or a scramble)
    for (let k = 0, h = T - 1.1; h > restOn(...P(4.5, 11 + k * 2.3)) + 0.5 && k < 20; k++, h -= 0.75) {
      const [x, z] = P(4.5 + (r() - 0.5), 11 + k * 2.3), ry = 1.1 + r() * 0.3;
      addBoulder(x, z, 1.9 + r() * 0.4, ry, 1.7 + r() * 0.3, h - ry, 2);
    }
    // a big pale block standing in the water beside the face
    { const [x, z] = P(12.5, -2.5); addBoulder(x, z, 2.4, 2.6, 2.1, level + 1.2 - 2.6 * 0.15, 0, 0.05).pale = true; }
    lookouts.push({ x: sx, y: summit, z: sz, nx: c.nx, nz: c.nz });
  }

  // ---- pale boulders along the lake shores: a cluster every 10 to 35 m, from 4 m out in the water to 2 m up the bank
  if (lakes) for (const l of lakes.lakes) for (const ring of l.rings) for (let i = 0; i < ring.length; i++) {
    const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % ring.length], L = Math.hypot(bx - ax, bz - az);
    if (L < 1) continue;
    let nx = -(bz - az) / L, nz = (bx - ax) / L;
    if (inside(l.rings, (ax + bx) / 2 + nx, (az + bz) / 2 + nz)) { nx = -nx; nz = -nz; } // onto the bank
    for (let d = r() * 15; d < L; d += 10 + r() * 25) {
      if (r() < 0.4) continue;
      const sx = ax + (bx - ax) * d / L, sz = az + (bz - az) * d / L;
      if (lookouts.some(o => Math.hypot(sx - o.x, sz - o.z) < 22)) continue;
      for (let k = 0, n = 1 + Math.floor(r() * 3); k < n; k++) {
        const o = -4 + r() * 6, x = sx + nx * o + (r() - 0.5) * 3, z = sz + nz * o + (r() - 0.5) * 3, t = 0.45 + r() ** 1.5 * 1.8;
        const wet = lakes.lakeAt(x, z), g = heightAt(x, z);
        if (wet ? l.level - g > t * 1.3 : !clear(x, z, t)) continue; // not drowned, not on a road or in a building
        if (inBuilding(x, z) || occupied(x, z, 1)) continue;
        addBoulder(x, z, t * (1 + r() * 0.4), t * (0.6 + r() * 0.3), t * (0.85 + r() * 0.25), g - t * 0.25, 2, (r() - 0.5) * 0.1).pale = true;
      }
    }
  }

  // outcrops on a jittered grid, kept where it is rocky enough
  const step = palette.rockStep ?? 60, keep = palette.rockKeep ?? 0.32;
  for (const rings of campus) {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of rings[0]) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
    for (let gx = x0; gx < x1; gx += step) for (let gz = z0; gz < z1; gz += step) {
      const x = gx + r() * step, z = gz + r() * step;
      if (rocky(x, z) + r() * 0.35 < keep || !inside(rings, x, z) || !clear(x, z, 9) || lookouts.some(l => Math.hypot(x - l.x, z - l.z) < 40)) continue;
      const s = 2 + r() ** 2 * 5.5; // core radius 2..7.5 m: mostly modest, a few big tors
      const g = heightAt(x, z);
      const core = addBoulder(x, z, s * (1 + r() * 0.3), s * (0.65 + r() * 0.3), s * (0.8 + r() * 0.25), g - s * 0.25, 0);
      // a boulder resting off-centre on top, leaning outward (a second one rarely): tors are piles, not stacks
      for (let n = r() < 0.4 ? (r() < 0.15 ? 2 : 1) : 0, base = core; n > 0; n--) {
        const t = s * (0.3 + r() * 0.25), ang = r() * Math.PI * 2, k = 0.25 + r() * 0.35;
        const bx = base.x + Math.cos(ang) * base.rx * k, bz = base.z + Math.sin(ang) * base.rz * k;
        const h = top(base, bx, bz);
        if (h === -Infinity || !inCampus(bx, bz)) break;
        base = addBoulder(bx, bz, t * (1.1 + r() * 0.4), t * (0.6 + r() * 0.3), t * (0.9 + r() * 0.2), h + t * 0.3, 1, (0.05 + r() * 0.09) * (r() < 0.5 ? -1 : 1));
      }
      // a second big boulder leaning against the core, often
      if (r() < 0.55) {
        const ang = r() * Math.PI * 2, t = s * (0.55 + r() * 0.3), bx = x + Math.cos(ang) * s * 0.95, bz = z + Math.sin(ang) * s * 0.95;
        if (clear(bx, bz, t)) addBoulder(bx, bz, t * (1 + r() * 0.3), t * (0.7 + r() * 0.3), t * (0.85 + r() * 0.2), heightAt(bx, bz) - t * 0.2, 2, (0.04 + r() * 0.08) * (r() < 0.5 ? -1 : 1));
      }
      // satellites around the core: a boulder field, some of them half-buried slabs
      for (let n = 5 + Math.floor(r() * 10); n > 0; n--) {
        const ang = r() * Math.PI * 2, d = s * (0.9 + r() * 1.8), t = s * (0.12 + r() * 0.38);
        const bx = x + Math.cos(ang) * d, bz = z + Math.sin(ang) * d;
        if (!clear(bx, bz, t)) continue;
        addBoulder(bx, bz, t * (1 + r() * 0.4), t * (0.6 + r() * 0.35), t * (0.8 + r() * 0.3), heightAt(bx, bz) - t * 0.3, 2);
      }
      // scrub huddled around the outcrop
      for (let n = 5 + Math.floor(r() * 9); n > 0; n--) {
        const ang = r() * Math.PI * 2, d = s * (1.6 + r() * 2.2), bx = x + Math.cos(ang) * d, bz = z + Math.sin(ang) * d;
        if (clear(bx, bz, 1) && !occupied(bx, bz, 1.15)) bushes.push([bx, bz]);
      }
    }
  }

  // scrub in the open: Poisson-disc over the campus (poisson.js), closer where it is rocky, none in the bare patches
  const [near0, open0] = palette.scrubSpacing ?? [8, 26], scrubTile = poissonTile({ size: 320, rMin: near0, rMax: 60, seed: 19 });
  for (const rings of campus) {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of rings[0]) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
    eachPoint(scrubTile, x0, z0, x1, z1, (x, z, room) => {
      const k = rocky(x, z) * 0.8 + Math.sin(x / 23 + ph[1]) * Math.sin(z / 19 + ph[2]) * 0.3;
      if (room < open0 + (near0 - open0) * Math.min(1, Math.max(0, (k + 0.25) / 0.6))) return;
      if (!inside(rings, x, z) || !clear(x, z, 1.5) || occupied(x, z, 1.15)) return;
      bushes.push([x, z]);
    });
  }

  // ---- meshes: per 250 m cell, one InstancedMesh per kind. Big boulders have two levels of detail that share one
  // set of instances; small boulders and scrub are only drawn near (most of the count, little of the view).
  const far = [boulder(1, 1), boulder(2, 1), boulder(3, 1)], bush = scrub();
  const material = solidMaterial({ far: ROCK_FAR }), smallMat = solidMaterial({ far: SMALL_FAR }), scrubMat = solidMaterial({ far: SCRUB_FAR, near: 0, shade: 1.8 }); // near: set by nature.js, whose model bushes replace the scrub close up
  const group = new THREE.Group(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ');
  const col = new THREE.Color(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), sc = new THREE.Vector3();
  const pale = ['#d8d4ca', '#cdc8bd', '#e1ddd4', '#c6c0b3'].map(c => new THREE.Color(c)); // weathered, sun-bleached granite by the water
  const granite = (palette.granite || ['#a59c92']).map(c => new THREE.Color(c)), scrubCols = (palette.scrub || ['#6e6f3f']).map(c => new THREE.Color(c));
  const cells = new Map();
  // kinds: 0-2 big boulders (by shape), 3-5 small boulders, 6 scrub
  const cellOf = (x, z) => { const k = `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`; if (!cells.has(k)) cells.set(k, [[], [], [], [], [], [], []]); return cells.get(k); };
  boulders.forEach(b => cellOf(b.x, b.z)[b.shape + (Math.max(b.rx, b.rz) < SMALL ? 3 : 0)].push(b));
  const scrubs = bushes.map(([x, z]) => ({ x, z }));
  for (const b of scrubs) cellOf(b.x, b.z)[6].push(b);
  let triangles = 0;
  const lods = [];
  for (const lists of cells.values()) lists.forEach((list, kind) => {
    if (!list.length) return;
    const shape = kind % 3, geo = kind < 3 ? near[shape] : kind < 6 ? far[shape] : bush;
    const mesh = new THREE.InstancedMesh(geo, kind < 3 ? material : kind < 6 ? smallMat : scrubMat, list.length);
    list.forEach((b, i) => {
      if (kind < 6) {
        q.setFromEuler(e.set(b.tilt, b.a, b.tilt * 0.5));
        m4.compose(v.set(b.x, b.cy, b.z), q, sc.set(b.rx, b.ry, b.rz));
        col.copy((b.pale ? pale : granite)[Math.floor(r() * (b.pale ? pale : granite).length)]).offsetHSL((r() - 0.5) * 0.02, (r() - 0.5) * 0.04, (r() - 0.5) * 0.06);
      } else {
        const s = 0.6 + r() * 0.9;
        b.s = s; b.a = r() * Math.PI * 2; // nature.js puts the model bush here with the same size and turn
        q.setFromAxisAngle(up, b.a);
        m4.compose(v.set(b.x, heightAt(b.x, b.z) - 0.1, b.z), q, sc.set(s, s * (0.7 + r() * 0.5), s));
        col.copy(scrubCols[Math.floor(r() * scrubCols.length)]).offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.08, (r() - 0.5) * 0.06);
      }
      mesh.setMatrixAt(i, m4);
      mesh.setColorAt(i, col);
    });
    mesh.computeBoundingSphere();
    triangles += list.length * geo.attributes.position.count / 3;
    group.add(mesh);
    if (kind < 3) { // the far version shares the instances
      const lo = new THREE.InstancedMesh(far[shape], material, list.length);
      lo.instanceMatrix = mesh.instanceMatrix; lo.instanceColor = mesh.instanceColor;
      lo.boundingSphere = mesh.boundingSphere;
      group.add(lo);
      lods.push([mesh, lo]);
    } else mesh.userData.far = kind < 6 ? SMALL_FAR : SCRUB_FAR;
  });
  const update = cam => {
    for (const m of group.children) if (m.userData.far) m.visible = m.boundingSphere.center.distanceTo(cam) - m.boundingSphere.radius < m.userData.far;
    for (const [hi, lo] of lods) {
      const d = hi.boundingSphere.center.distanceTo(cam) - hi.boundingSphere.radius;
      hi.visible = d < ROCK_NEAR; lo.visible = d >= ROCK_NEAR && d < ROCK_FAR;
    }
  };

  return { group, update, surfaceAt, occupied, boulders, lookouts, scrubs, scrubMaterial: scrubMat, stats: { boulders: boulders.length, scrub: bushes.length, drawCalls: group.children.length, triangles } };
}
