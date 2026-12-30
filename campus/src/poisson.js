// poisson.js: Poisson-disc ("blue noise") planting. Random scatter clumps and a jittered grid still reads as rows;
// here no two plants stand closer than the spacing asked for, and nothing lines up.
//
// The sampler is progressive. Darts are thrown at one square tile (its edges wrap, so tiles join without a seam)
// with a large exclusion radius first, then smaller and smaller ones, and every point keeps the radius `r` it went
// in at: nothing placed before it is nearer than r. So keeping only the points with r >= spacing(x, z) gives a
// Poisson-disc set at ANY spacing, even one that changes from place to place:
// - groves, clearings and lone trees come from one tile and a spacing function;
// - raising the spacing with distance thins far plants evenly, and never adds one that was not there close up;
// - r also says how much room a plant has: the big plants go where it is large.
// The tile is computed once from a seed, so the campus is the same on every visit.
import { rng } from './geom.js';

/** Points [{ x, z, r, u }] on a wrapping size x size tile. u: a steady random number 0..1 for each point. */
export function poissonTile({ size, rMin, rMax = size / 5, seed = 1, shrink = 0.92, tries = 1.6 }) {
  const rand = rng(seed), n = Math.max(1, Math.floor(size / rMin)), cell = size / n, grid = Array.from({ length: n * n }, () => []);
  const pts = [];
  const clear = (x, z, r) => {
    const reach = Math.ceil(r / cell), ci = Math.floor(x / cell), cj = Math.floor(z / cell);
    if (reach * 2 + 1 >= n) return pts.every(p => wrapped(x - p.x, size) ** 2 + wrapped(z - p.z, size) ** 2 >= r * r);
    for (let i = -reach; i <= reach; i++) for (let j = -reach; j <= reach; j++) {
      for (const p of grid[((ci + i + n) % n) * n + (cj + j + n) % n]) if (wrapped(x - p.x, size) ** 2 + wrapped(z - p.z, size) ** 2 < r * r) return false;
    }
    return true;
  };
  for (let r = rMax; ; r = Math.max(rMin, r * shrink)) {
    // the last radius gets more darts: it fills the gaps that are left
    const darts = Math.ceil((size * size) / (r * r) * tries * (r === rMin ? 4 : 1));
    for (let k = 0; k < darts; k++) {
      const x = rand() * size, z = rand() * size;
      if (!clear(x, z, r)) continue;
      const p = { x, z, r, u: rand() };
      pts.push(p); grid[Math.min(n - 1, Math.floor(x / cell)) * n + Math.min(n - 1, Math.floor(z / cell))].push(p);
    }
    if (r === rMin) break;
  }
  return { size, rMin, rMax, pts };
}
const wrapped = (d, size) => d - size * Math.round(d / size);

/** Calls fn(x, z, r, u) for every tile point in the world rectangle [x0, x1) x [z0, z1). */
export function eachPoint(tile, x0, z0, x1, z1, fn) {
  const S = tile.size;
  for (let i = Math.floor(x0 / S); i * S < x1; i++) for (let j = Math.floor(z0 / S); j * S < z1; j++) {
    for (const p of tile.pts) {
      const x = i * S + p.x, z = j * S + p.z;
      if (x >= x0 && x < x1 && z >= z0 && z < z1) fn(x, z, p.r, (p.u + i * 0.618 + j * 0.414 + 100) % 1); // u differs from tile to tile
    }
  }
}

/** Smooth value noise, 0..1, about `scale` metres from one patch to the next, with a finer octave on top. */
export function patches(seed, scale) {
  const h = (i, j) => { let v = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(seed, 1274126177); v = Math.imul(v ^ (v >>> 13), 1103515245); return ((v ^ (v >>> 16)) >>> 0) / 4294967296; };
  const f = t => t * t * (3 - 2 * t);
  const layer = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = f(x - i), v = f(z - j); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; };
  return (x, z) => 0.7 * layer(x / scale, z / scale) + 0.3 * layer(x / scale * 2.7 + 31.7, z / scale * 2.7 - 17.3);
}
