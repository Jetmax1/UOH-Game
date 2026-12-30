// foliage.js: the ground layer of the campus's plant life: grass, undergrowth, ferns, bushes and wild flowers
// everywhere the ground is open, not only round the buildings.
//
// What grows where (plantAt) follows the place, not chance alone:
// - under and just outside a tree's crown: ferns, broad-leaved plants, clover, longer green grass;
// - on a building's lawn: short even grass, a few flowers;
// - in the open: grass in lush and dry patches with bare earth between, bushes at the edge of a grove, wild flowers
//   in drifts.
// Positions come from one Poisson-disc tile (poisson.js), so tufts never overlap or line up, and the larger plants
// take the points with the most room.
//
// The whole campus would be millions of plants, so only the ground near the camera exists: 16 m cells are planted as
// the player nears them (a few a frame) and dropped behind them. A cell always grows back the same. Further off,
// fewer plants are drawn: each has its own distance at which it shrinks away, those with the least room first.
import * as THREE from 'three';
import { poissonTile, eachPoint, patches } from './poisson.js';
import { rng } from './geom.js';

export const CELL = 16;

/** The plants' own spacing tile, shared by every cell. */
export const foliageTile = () => poissonTile({ size: 64, rMin: 0.42, rMax: 12, seed: 77 });

const lushAt = patches(11, 26), flowerAt = patches(23, 34), bareAt = patches(37, 19);

/**
 * A grass tuft of our own: a spray of tapering, bent blades (3 triangles each), dark at the root and pale at the tip,
 * lit like the ground it stands on. A quarter of the triangles of the kit's tuft, so there can be thousands.
 */
export function tuftGeometry(blades = 13, seed = 9) {
  const r = rng(seed), pos = [], col = [];
  for (let i = 0; i < blades; i++) {
    const a = (i / blades) * Math.PI * 2 + r() * 0.5, d = 0.4 * Math.sqrt(r()), out = 0.06 + r() * 0.2, h = 0.55 + r() * 0.45, w = 0.02 + r() * 0.012;
    const x = Math.cos(a) * d, z = Math.sin(a) * d, dx = Math.cos(a), dz = Math.sin(a), sx = -dz * w, sz = dx * w;
    const at = (t, k) => [x + dx * out * t * t + sx * k, h * t, z + dz * out * t * t + sz * k];
    const A = at(0, -1), B = at(0, 1), C = at(0.55, -0.75), D = at(0.55, 0.75), E = at(1, 0);
    for (const [q, shade] of [[A, 0.6], [B, 0.6], [C, 0.78], [B, 0.6], [D, 0.78], [C, 0.78], [C, 0.78], [D, 0.78], [E, 1.12]]) { pos.push(...q); col.push(shade, shade, shade); }
  }
  const n = pos.length / 3, g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(n * 3).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  g.setAttribute('aTint', new THREE.Float32BufferAttribute(new Float32Array(n).fill(1), 1));
  return g;
}

/**
 * What grows at a Poisson point, or null. r: the room the point has (m); u: its random number.
 * tree: metres to the nearest trunk (Infinity if none near); lawn: on a building's lawn.
 * Returns { kind, s, sy, tone, gap }: gap is the spacing asked for there, tone 0 (dry) .. 1 (green).
 */
export function plantAt(x, z, r, u, { tree = Infinity, lawn = false } = {}) {
  const lush = Math.min(1, Math.max(0, (lushAt(x, z) - 0.25) / 0.45)), size = 0.8 + ((u * 7.13) % 1) * 0.45;
  if (tree < 0.55) return null; // the trunk itself
  if (lawn) {
    const gap = 0.44;
    if (r > 2 && flowerAt(x, z) > 0.6 && u < 0.4) return { kind: 'flower', s: 0.24 * size, tone: 1, gap };
    return r < gap ? null : { kind: 'grass', s: 0.85 * size, sy: 0.24 * size, tone: 1, gap };
  }
  if (tree < 4.6) {
    const gap = 0.52;
    if (r < gap) return null;
    if (r > 0.98) { // the points with room: undergrowth
      if (r > 2.2 && u < 0.36) return { kind: 'fern', s: 0.2 * size, tone: 0.8, gap };
      if (u < 0.3) return { kind: 'leafy', s: 0.6 * size, tone: 0.75, gap };
      if (u < 0.55) return { kind: 'broad', s: 0.75 * size, tone: 0.7, gap };
      if (u < 0.62) return { kind: 'clover', s: 0.34 * size, tone: 0.9, gap };
      if (u > 0.84) return { kind: 'blades', s: 0.42 * size, tone: 0.5 + 0.4 * lush, gap };
    }
    return { kind: 'grass', s: 0.85 * size, sy: 0.42 * size, tone: 0.4 + 0.45 * lush, gap };
  }
  const bare = bareAt(x, z); // red earth showing through
  if (bare > 0.76) return null;
  const gap = 0.82 - 0.38 * lush + Math.max(0, bare - 0.58) * 4;
  if (r < gap) return null;
  if (r > 2.7 && tree < 9 && u < 0.5) return { kind: 'bush', s: 0.62 * size, sy: 0.55 * size, tone: 0.3 + 0.5 * lush, gap: 2.7 };
  if (r > 1.2 && flowerAt(x, z) > 0.62 && u < 0.45) return { kind: 'flower', s: 0.27 * size, tone: 1, gap };
  if (r > 1.2 && u < 0.16) return { kind: 'tall', s: 0.4 * size, sy: 0.42 * size, tone: 0.25 * lush, gap };
  if (r > 1.2 && u < 0.32) return { kind: 'blades', s: 0.4 * size, sy: 0.36 * size, tone: 0.9 * lush, gap };
  return { kind: 'grass', s: (0.75 + 0.2 * lush) * size, sy: (0.26 + 0.2 * lush) * size, tone: 0.9 * lush, gap };
}

/** How far off a plant is still drawn: one with just enough room goes at `full` m, one with twice it further out. */
export const cutoff = (r, gap, { full, thin, far }) => Math.min(far, full + thin * (r / gap - 1));

/**
 * The planted ground round the camera.
 * open(x, z): plants can grow there; tallOk(x, z): so can something that blocks the view (bushes, ferns).
 * kinds: { name: { parts: [{ geo, material }], cap, far, reach, color(tone, u) -> THREE.Color } }; reach < 1 thins a
 * costly model out sooner.
 */
export function buildFoliage({ kinds, heightAt, open, tallOk, treeDistance, lawnAt, full, thin }) {
  const tile = foliageTile(), cells = new Map(), group = new THREE.Group(); group.name = 'foliage';
  const names = Object.keys(kinds), far = Math.max(...names.map(n => kinds[n].far));
  // tile points by the cell of the tile they fall in: a cell looks up its own few dozen, not all of them
  const per = tile.size / CELL, bins = Array.from({ length: per * per }, () => []);
  for (const p of tile.pts) bins[Math.floor(p.x / CELL) * per + Math.floor(p.z / CELL)].push(p);
  const binTile = (i, j) => ({ size: tile.size, pts: bins[((i % per) + per) % per * per + ((j % per) + per) % per] });

  for (const k of Object.values(kinds)) k.meshes = k.parts.map(({ geo, material }) => {
    const m = new THREE.InstancedMesh(geo, material, k.cap);
    m.setColorAt(0, new THREE.Color(1, 1, 1)); // so the colour attribute exists from the first compile
    m.count = 0; m.frustumCulled = false; m.visible = false; group.add(m); return m;
  });

  const plant = (i, j) => {
    const out = [];
    eachPoint(binTile(i, j), i * CELL, j * CELL, (i + 1) * CELL, (j + 1) * CELL, (x, z, r, u) => {
      const p = plantAt(x, z, r, u, { tree: treeDistance(x, z), lawn: lawnAt(x, z) });
      if (!p || !kinds[p.kind] || !open(x, z)) return;
      if ((p.kind === 'bush' || p.kind === 'fern' || p.kind === 'tall') && !tallOk(x, z)) return;
      const k = kinds[p.kind];
      out.push({ x, z, y: heightAt(x, z) - 0.04, a: u * 40, s: p.s, sy: p.sy ?? p.s, k, cut: cutoff(r, p.gap, { full: full * (k.reach ?? 1), thin: thin * (k.reach ?? 1), far: k.far }), c: k.color(p.tone, (u * 13.7) % 1) });
    });
    return out;
  };

  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), sc = new THREE.Vector3();
  let last = null, pending = [], drawn = 0;
  function refill(cam) {
    for (const k of Object.values(kinds)) k.n = 0;
    for (const list of cells.values()) for (const p of list) {
      const d = Math.hypot(p.x - cam.x, p.z - cam.z), k = p.k;
      if (d >= p.cut || k.n >= k.cap) continue;
      const g = Math.min(1, (p.cut - d) / 6); // grows over its last 6 m, so nothing pops
      m4.compose(v.set(p.x, p.y, p.z), q.setFromAxisAngle(up, p.a), sc.set(p.s * g, p.sy * g, p.s * g));
      for (const m of k.meshes) { m.setMatrixAt(k.n, m4); m.setColorAt(k.n, p.c); }
      k.n++;
    }
    drawn = 0;
    for (const k of Object.values(kinds)) {
      drawn += k.n;
      for (const m of k.meshes) {
        m.count = k.n; m.visible = k.n > 0;
        if (k.n) for (const [a, size] of [[m.instanceMatrix, 16], [m.instanceColor, 3]]) { a.clearUpdateRanges(); a.addUpdateRange(0, k.n * size); a.needsUpdate = true; }
      }
    }
  }
  function update(cam) {
    const moved = !last || Math.hypot(cam.x - last.x, cam.z - last.z) > 2.5;
    if (moved) {
      last = { x: cam.x, z: cam.z };
      const R = far + CELL, i0 = Math.floor((cam.x - R) / CELL), i1 = Math.floor((cam.x + R) / CELL), j0 = Math.floor((cam.z - R) / CELL), j1 = Math.floor((cam.z + R) / CELL);
      const dist = (i, j) => Math.hypot((i + 0.5) * CELL - cam.x, (j + 0.5) * CELL - cam.z);
      for (const key of cells.keys()) { const [i, j] = key.split(',').map(Number); if (dist(i, j) > R + 2 * CELL) cells.delete(key); }
      pending = [];
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) if (dist(i, j) < R && !cells.has(`${i},${j}`)) pending.push([dist(i, j), i, j]);
      pending.sort((a, b) => b[0] - a[0]); // nearest last: planted first
    }
    const some = pending.length > 0;
    for (let n = 0; n < 2 && pending.length; n++) { const [, i, j] = pending.pop(); cells.set(`${i},${j}`, plant(i, j)); }
    if (moved || (some && (pending.length % 8 < 2))) refill(cam);
  }
  return { group, update, cells, get drawn() { return drawn; }, get pending() { return pending.length; } };
}
