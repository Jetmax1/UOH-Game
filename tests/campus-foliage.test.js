// Poisson-disc planting (campus/src/poisson.js), the trees placed with it (trees.js) and what grows on the ground
// (foliage.js), on the real campus map.
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { poissonTile, eachPoint, patches } from '../campus/src/poisson.js';
import { plantAt, cutoff } from '../campus/src/foliage.js';
import { makeHeightField } from '../campus/src/terrain.js';
import { buildBuildings } from '../campus/src/buildings.js';
import { buildTrees } from '../campus/src/trees.js';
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
  let trees;
  beforeAll(() => { trees = buildTrees(data, heightAt, buildings, { blocked: () => false }); }, 60000);

  it('plants tens of thousands, inside the campus and out of buildings', () => {
    expect(trees.points.length).toBeGreaterThan(30000);
    expect(trees.points.length).toBeLessThan(90000); // roads and rocks are not masked here: about 65,000 in the game
    const campus = data.areas.filter(a => a.k === 'campus').map(a => a.rings.map(toPts));
    for (const p of trees.points.slice(-20000).filter((_, i) => i % 40 === 0)) {
      expect(campus.some(r => inside(r, p[0], p[1]))).toBe(true);
      expect(buildings.grid.at(p[0], p[1]).some(b => inside(b.rings, p[0], p[1]))).toBe(false);
    }
  });

  it('keeps scattered trunks at least 4.5 m apart, from each other and from the avenues', () => {
    const g = new Grid(5); for (const p of trees.points) g.add(p, p[0] - 5, p[1] - 5, p[0] + 5, p[1] + 5);
    const first = trees.points.length - 20000; // the last ones are all scatter
    for (const p of trees.points.slice(first).filter((_, i) => i % 11 === 0)) for (const q of g.at(p[0], p[1])) if (q !== p) expect(Math.hypot(p[0] - q[0], p[1] - q[1])).toBeGreaterThan(4.49);
  });

  it('knows how far the nearest trunk is', () => {
    const p = trees.points.at(-1);
    expect(trees.distanceTo(p[0], p[1])).toBe(0);
    expect(trees.distanceTo(p[0] + 1, p[1])).toBeCloseTo(1, 5);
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
