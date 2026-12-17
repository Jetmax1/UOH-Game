// The lakes (campus/src/water.js), the shore cover (nature.js shoreCover) and Buffalo Lake Cliff (rocks.js), on the
// real campus map.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { makeHeightField } from '../campus/src/terrain.js';
import { buildBuildings } from '../campus/src/buildings.js';
import { buildRocks } from '../campus/src/rocks.js';
import { planLakes, buildWater, steepestBank } from '../campus/src/water.js';
import { shoreCover } from '../campus/src/nature.js';
import { inside, rng } from '../campus/src/geom.js';

const data = JSON.parse(readFileSync(new URL('../campus/public/data/uoh_campus.json', import.meta.url), 'utf8'));
const raw = makeHeightField(data.terrain);
const lakes = planLakes(data, raw.heightAt);
const { heightAt } = makeHeightField(data.terrain, lakes.carve);
const water = buildWater(lakes, heightAt);
const buffalo = lakes.lakes.find(l => l.name === 'Buffalo Lake');

describe('UoH lakes', () => {
  it('turns every OSM water area into a lake with its water just below the lowest point of its shore', () => {
    expect(lakes.lakes.length).toBe(data.areas.filter(a => a.k === 'water').length);
    for (const l of lakes.lakes) for (const [x, z] of l.rings[0]) expect(raw.heightAt(x, z)).toBeGreaterThan(l.level);
  });

  it('digs the bed under the water and leaves the land alone', () => {
    const [x0, z0, x1, z1] = buffalo.box;
    let wet = 0;
    for (let x = x0; x < x1; x += 7) for (let z = z0; z < z1; z += 7) {
      // (within a lattice cell of the shore the bank still slopes; further in, all of it is under water)
      if (lakes.lakeAt(x, z) && lakes.edge(buffalo, x, z) > 10) { wet++; expect(heightAt(x, z)).toBeLessThan(buffalo.level); }
    }
    expect(wet).toBeGreaterThan(500);
    // far from any lake, the ground is unchanged
    expect(heightAt(data.spawn.x, data.spawn.z)).toBeCloseTo(raw.heightAt(data.spawn.x, data.spawn.z), 5);
  });

  it('lets the player wade at the edge but not walk into deep water', () => {
    const centre = [buffalo.box[0] + (buffalo.box[2] - buffalo.box[0]) / 2, buffalo.box[1] + (buffalo.box[3] - buffalo.box[1]) / 2];
    // somewhere well inside is too deep, the shoreline is not
    let deep = false;
    for (let k = 0; k < 400 && !deep; k++) { const px = centre[0] + (k % 20 - 10) * 15, pz = centre[1] + (Math.floor(k / 20) - 10) * 15; if (lakes.lakeAt(px, pz) && water.deepAt(px, pz) > 0) deep = true; }
    expect(deep).toBe(true);
    // the bank, a few metres out from the shoreline, is dry
    let dry = 0;
    for (const [sx, sz] of buffalo.rings[0]) for (const [dx, dz] of [[8, 0], [-8, 0], [0, 8], [0, -8]]) if (!lakes.lakeAt(sx + dx, sz + dz) && lakes.edge(buffalo, sx + dx, sz + dz) > 7) { dry++; expect(water.deepAt(sx + dx, sz + dz)).toBe(0); }
    expect(dry).toBeGreaterThan(20);
  });

  it('floats lily pads on the shallows, inside the lakes', () => {
    expect(water.stats.lilyPads).toBeGreaterThan(200);
    expect(water.stats.drawCalls).toBeLessThanOrEqual(4); // surface, lily pads, their flowers, weed
  });

  it('plants reeds in the shallows and stones and ferns on the bank, never in buildings', () => {
    const buildings = buildBuildings(data, heightAt, new Set());
    const inBuilding = (x, z) => buildings.grid.at(x, z).some(b => inside(b.rings, x, z));
    const cover = shoreCover({ lakes, heightAt, free: (x, z) => !inBuilding(x, z), r: rng(5) });
    expect(cover.Grass_Wispy_Tall.length).toBeGreaterThan(1000);
    for (const it of cover.Grass_Wispy_Tall.slice(0, 2000)) {
      const l = lakes.lakeAt(it.x, it.z);
      if (l) expect(l.level - heightAt(it.x, it.z)).toBeLessThanOrEqual(0.6 + 1e-6);
      else expect(inBuilding(it.x, it.z)).toBe(false);
    }
    for (const k of ['Pebble_Round_1', 'Fern_1', 'Clover_1', 'Rock_Medium_1']) for (const it of cover[k]) expect(lakes.lakeAt(it.x, it.z)).toBeNull();
  });
});

describe('Buffalo Lake Cliff', () => {
  const site = steepestBank(buffalo, heightAt);
  const buildings = buildBuildings(data, heightAt, new Set());
  const ground = { blocked: () => false };
  const rocks = buildRocks(data, heightAt, buildings, ground, { cliffs: [site], lakes });
  const L = rocks.lookouts[0];

  it('stands on the bank of Buffalo Lake, on its steepest rise', () => {
    expect(site.rise).toBeGreaterThan(3);
    expect(lakes.lakeAt(site.x, site.z) === buffalo || buffalo.rings.some(r => r.some(([x, z]) => Math.hypot(x - site.x, z - site.z) < 30))).toBe(true);
  });

  it('rises well above the water, with a lookout on top', () => {
    expect(L.y - buffalo.level).toBeGreaterThan(7);
    expect(rocks.surfaceAt(L.x, L.z)).toBeCloseTo(L.y, 3);
  });

  it('can be climbed from behind: no step up the back is higher than a jump', () => {
    // walk from 30 m behind the summit to it, in 0.5 m steps: every rise must be under 0.9 m (the jump height)
    let prev = null, worst = 0;
    for (let d = 30; d >= 0; d -= 0.5) {
      // follow the line of steps (4.5 m along the shore from the summit's axis), then turn onto the summit
      const off = d > 4 ? 4.5 : 4.5 * d / 4;
      const x = L.x + L.nx * d - L.nz * off, z = L.z + L.nz * d + L.nx * off;
      const h = Math.max(heightAt(x, z), rocks.surfaceAt(x, z));
      if (prev !== null) worst = Math.max(worst, h - prev);
      prev = h;
    }
    expect(worst).toBeLessThan(0.9);
  });
});
