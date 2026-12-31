// Poisson-disc planting (campus/src/poisson.js), the trees placed with it (trees.js) and what grows on the ground
// (foliage.js), on the real campus map.
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { poissonTile, eachPoint, patches } from '../campus/src/poisson.js';
import { plantAt, cutoff } from '../campus/src/foliage.js';
import { makeHeightField } from '../campus/src/terrain.js';
import { buildBuildings } from '../campus/src/buildings.js';
import { buildTrees } from '../campus/src/trees.js';
import { decodeTrees, encodeTrees } from '../campus/src/treemap.js';
import { KINDS } from '../campus/src/species.js';
import { inside, toPts, Grid } from '../campus/src/geom.js';

const collect = (tile, x0, z0, x1, z1, keep) => { const out = []; eachPoint(tile, x0, z0, x1, z1, (x, z, r, u) => { if (keep(x, z, r, u)) out.push([x, z, r]); }); return out; };
const nearest = pts => pts.map((p, i) => Math.min(...pts.map((q, j) => (i === j ? Infinity : Math.hypot(p[0] - q[0], p[1] - q[1])))));

describe('Poisson-disc sampling', () => {
  const tile = poissonTile({ size: 60, rMin: 2, rMax: 14, seed: 3 });

  it('never puts two points closer than the spacing, at any spacing, across tile seams too', () => {
    for (const gap of [2, 3, 5]) {
      const pts = collect(tile, -70, -70, 70, 70, (x, z, r) => r >= gap); // spans several tiles
      expect(Math.min(...nearest(pts)), `spacing ${gap}`).toBeGreaterThanOrEqual(gap - 1e-9);
    }
  });

  it('fills the ground: no hole wider than about twice the spacing', () => {
    const pts = collect(tile, -10, -10, 70, 70, () => true);
    let hole = 0;
    for (let x = 0; x < 60; x += 1.5) for (let z = 0; z < 60; z += 1.5) hole = Math.max(hole, Math.min(...pts.map(p => Math.hypot(p[0] - x, p[1] - z))));
    expect(hole).toBeLessThan(4);
  });

  it('is the same every time, and thins to a subset', () => {
    expect(poissonTile({ size: 60, rMin: 2, rMax: 14, seed: 3 }).pts).toEqual(tile.pts);
    const all = new Set(collect(tile, 0, 0, 60, 60, () => true).map(String));
    for (const p of collect(tile, 0, 0, 60, 60, (x, z, r) => r >= 5)) expect(all.has(String(p))).toBe(true);
  });

  it('makes smooth patches between 0 and 1', () => {
    const n = patches(1, 30);
    for (let i = 0; i < 300; i++) { const v = n(i * 3.7, -i * 2.1); expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(1); expect(Math.abs(v - n(i * 3.7 + 0.1, -i * 2.1))).toBeLessThan(0.05); }
  });
});

describe('trees over the campus', () => {
  const data = JSON.parse(readFileSync(new URL('../campus/public/data/uoh_campus.json', import.meta.url), 'utf8'));
  const { heightAt } = makeHeightField(data.terrain), buildings = buildBuildings(data, heightAt, new Set());
  const real = decodeTrees(readFileSync(new URL('../campus/public/data/uoh_trees.bin', import.meta.url)));
  let trees, scatter;
  beforeAll(() => {
    trees = buildTrees(data, heightAt, buildings, { blocked: () => false }, null, real);
    scatter = trees.points.filter(p => !KINDS[p.k].shrub).slice(-20000); // filled in between the real trees
  }, 60000);

  it('plants tens of thousands, inside the campus and out of buildings', () => {
    expect(trees.stats.trees).toBeGreaterThan(90000);
    expect(trees.stats.trees).toBeLessThan(180000); // roads and rocks are not masked here: about 130,000 in the game
    expect(trees.stats.thickets).toBeGreaterThan(20000); expect(trees.stats.thickets).toBeLessThan(80000);
    const campus = data.areas.filter(a => a.k === 'campus').map(a => a.rings.map(toPts));
    for (const p of trees.points.slice(-20000).filter((_, i) => i % 40 === 0)) {
      expect(campus.some(r => inside(r, p.x, p.z))).toBe(true);
      expect(buildings.grid.at(p.x, p.z).some(b => inside(b.rings, p.x, p.z))).toBe(false);
    }
  });

  it('keeps scattered trunks at least 4.5 m apart, from each other and from the avenues', () => {
    const g = new Grid(5); for (const p of trees.points) g.add(p, p.x - 5, p.z - 5, p.x + 5, p.z + 5);
    for (const p of scatter.filter((_, i) => i % 11 === 0)) for (const q of g.at(p.x, p.z)) if (q !== p && !KINDS[q.k].shrub) expect(Math.hypot(p.x - q.x, p.z - q.z)).toBeGreaterThan(4.49);
  });

  it('stands most of the real trees where the map has them, near their real height', () => {
    expect(real.count).toBeGreaterThan(80000); expect(trees.stats.mapped).toBeGreaterThan(real.count * 0.8);
    const g = new Grid(4); for (const p of trees.points) if (p.real) g.add(p, p.x - 1, p.z - 1, p.x + 1, p.z + 1);
    let n = 0, found = 0, off = 0;
    for (let i = 0; i < real.count; i += 97) { const [x, z, h] = real.at(i), p = g.at(x, z).find(q => Math.hypot(q.x - x, q.z - z) < 0.7); n++; if (p) { found++; off += Math.abs(p.s * trees.kinds[p.k].H - h); } }
    expect(found / n).toBeGreaterThan(0.8); expect(off / found).toBeLessThan(2.5);
  });

  it('still plants the campus when the map of real trees is missing', () => {
    const plain = buildTrees(data, heightAt, buildings, { blocked: () => false });
    expect(plain.stats.trees).toBeGreaterThan(30000); expect(plain.stats.thickets).toBe(0);
  });

  it('reads back the tree file as it was written, and refuses anything else', () => {
    const trees = [[5, 900, 7.4], [-3, 2, 2.3], [6, 2, 25.5], [-3, 40, 3]], f = encodeTrees({ x0: -10, z0: 0, w: 1000, trees, cover: { cell: 16, nx: 2, nz: 1, data: new Uint8Array([255, 0]) } }), d = decodeTrees(f);
    expect(Array.from({ length: d.count }, (_, i) => d.at(i))).toEqual([[-3, 2, 2.3], [6, 2, 25.5], [-3, 40, 3], [5, 900, 7.4]]);
    expect(d.coverAt(-2, 8)).toBeCloseTo(1); expect(d.coverAt(6, 8)).toBeCloseTo(0.5); expect(d.coverAt(500, 500)).toBe(0);
    expect(decodeTrees(new TextEncoder().encode('<!DOCTYPE html><html></html>'))).toBeNull(); expect(decodeTrees(f.slice(0, -4))).toBeNull();
  });

  it('knows how far the nearest trunk is', () => {
    const p = scatter.at(-1);
    expect(trees.distanceTo(p.x, p.z)).toBe(0);
    expect(trees.distanceTo(p.x + 1, p.z)).toBeCloseTo(1, 5);
  });
});

describe('the ground layer', () => {
  const tally = env => { const n = {}; const t = poissonTile({ size: 64, rMin: 0.42, rMax: 12, seed: 77 }); eachPoint(t, 0, 0, 192, 192, (x, z, r, u) => { const k = plantAt(x, z, r, u, env)?.kind; if (k) n[k] = (n[k] || 0) + 1; }); return n; };

  it('grows undergrowth beneath trees, short grass on lawns, grass and flowers in the open', () => {
    const shade = tally({ tree: 2 }), lawn = tally({ lawn: true }), open = tally({ tree: 7 });
    expect(shade.fern).toBeGreaterThan(50); expect(shade.leafy).toBeGreaterThan(50);
    expect(Object.keys(lawn).sort()).toEqual(['flower', 'grass']);
    expect(open.grass).toBeGreaterThan(1000); expect(open.bush).toBeGreaterThan(10); expect(open.flower).toBeGreaterThan(20);
    expect(open.fern).toBeUndefined();
  });

  it('leaves the trunk itself clear, and draws plants with more room from further off', () => {
    expect(plantAt(3, 3, 9, 0.3, { tree: 0.2 })).toBeNull();
    const o = { full: 9, thin: 30, far: 70 };
    expect(cutoff(1, 1, o)).toBe(9); expect(cutoff(2, 1, o)).toBe(39); expect(cutoff(9, 1, o)).toBe(70);
  });
});
