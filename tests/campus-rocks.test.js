// The granite tors and scrub (campus/src/rocks.js) on the real campus map, built in Node (geometry only, no WebGL).
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { makeHeightField } from '../campus/src/terrain.js';
import { buildBuildings } from '../campus/src/buildings.js';
import { buildRocks } from '../campus/src/rocks.js';
import { toPts, inside, Grid, closest } from '../campus/src/geom.js';

const data = JSON.parse(readFileSync(new URL('../campus/public/data/uoh_campus.json', import.meta.url), 'utf8'));
const field = makeHeightField(data.terrain);
const { heightAt } = field;
const buildings = buildBuildings(data, heightAt);
// ground.js paints on a canvas (browser only); stand in for its "no trees here" mask with roads and paths
const roadGrid = new Grid(20);
for (const p of data.paths) {
  const pts = toPts(p.p);
  for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1], [bx, bz] = pts[i], m = p.w / 2 + 1;
    roadGrid.add([ax, az, bx, bz, m], Math.min(ax, bx) - m, Math.min(az, bz) - m, Math.max(ax, bx) + m, Math.max(az, bz) + m);
  }
}
const onRoad = (x, z) => roadGrid.at(x, z).some(([ax, az, bx, bz, m]) => closest(x, z, ax, az, bx, bz)[2] < m * m);
const ground = { blocked: onRoad };
const campus = data.areas.filter((a) => a.k === 'campus').map((a) => a.rings.map(toPts));

let rocks;
beforeAll(() => { rocks = buildRocks(data, heightAt, buildings, ground); }, 60000);

describe('rocks and scrub over the whole campus', () => {
  it('places thousands of boulders and bushes, the same ones every time', () => {
    expect(rocks.stats.boulders).toBeGreaterThan(3000);
    expect(rocks.stats.scrub).toBeGreaterThan(5000);
    const again = buildRocks(data, heightAt, buildings, ground);
    expect(again.boulders.length).toBe(rocks.boulders.length);
    expect(again.boulders.slice(0, 50).map((b) => [b.x, b.z, b.rx])).toEqual(rocks.boulders.slice(0, 50).map((b) => [b.x, b.z, b.rx]));
  }, 60000);

  it('keeps boulder centres off roads and out of buildings, and inside the campus', () => {
    for (const b of rocks.boulders.filter((_, i) => i % 7 === 0)) {
      expect(onRoad(b.x, b.z), `boulder at ${b.x.toFixed(0)}, ${b.z.toFixed(0)} on a road`).toBe(false);
      expect(buildings.grid.at(b.x, b.z).some((r) => inside(r.rings, b.x, b.z))).toBe(false);
      expect(campus.some((rings) => inside(rings, b.x, b.z))).toBe(true);
    }
  });

  it('gives every boulder a standable top above its centre, and nothing well away from rocks', () => {
    for (const b of rocks.boulders.filter((_, i) => i % 11 === 0)) {
      expect(rocks.surfaceAt(b.x, b.z)).toBeGreaterThan(b.cy);
      expect(rocks.occupied(b.x, b.z)).toBe(true);
    }
    // the Main Gate spawn is on a road: no rock there
    expect(rocks.surfaceAt(data.spawn.x, data.spawn.z)).toBe(-Infinity);
  });

  it('has tall tors somewhere: at least one rock surface 6 m or more above the ground', () => {
    const tallest = Math.max(...rocks.boulders.map((b) => rocks.surfaceAt(b.x, b.z) - heightAt(b.x, b.z)));
    expect(tallest).toBeGreaterThan(6);
    expect(tallest).toBeLessThan(20);
  });
});
