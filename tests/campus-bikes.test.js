// Bike stands (campus/src/bikes.js) on the real campus map, built in Node (geometry only, no WebGL).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { makeHeightField } from '../campus/src/terrain.js';
import { buildBuildings } from '../campus/src/buildings.js';
import { buildBikeStands } from '../campus/src/bikes.js';
import { toPts, inside, closest } from '../campus/src/geom.js';

const data = JSON.parse(readFileSync(new URL('../campus/public/data/uoh_campus.json', import.meta.url), 'utf8'));
const { heightAt } = makeHeightField(data.terrain);
const buildings = buildBuildings(data, heightAt);
const bikes = buildBikeStands(data, heightAt, buildings);
const toAnyRoad = (x, z) => Math.min(...data.paths.map((p) => {
  const pts = toPts(p.p); let d = Infinity;
  for (let i = 1; i < pts.length; i++) d = Math.min(d, Math.sqrt(closest(x, z, ...pts[i - 1], ...pts[i])[2]) - p.w / 2);
  return d;
}));

describe('bike stands', () => {
  it('stand at the Main Gate, near where the player starts, and around the campus', () => {
    expect(bikes.stands.length).toBeGreaterThanOrEqual(10);
    const gate = bikes.stands.find((s) => s.key === 'main_gate');
    expect(gate).toBeTruthy();
    expect(Math.hypot(gate.x - data.spawn.x, gate.z - data.spawn.z)).toBeLessThan(25);
    expect(bikes.stands.some((s) => s.key === 'igm_library')).toBe(true);
  });

  it('are beside a road, never on one, in a building or too close to each other', () => {
    for (const s of bikes.stands) {
      const d = toAnyRoad(s.x, s.z);
      expect(d, s.key).toBeGreaterThan(0.8);
      expect(d, s.key).toBeLessThan(5);
      expect(buildings.grid.at(s.x, s.z).some((b) => inside(b.rings, s.x, s.z)), s.key).toBe(false);
      for (const o of bikes.stands) if (o !== s) expect(Math.hypot(o.x - s.x, o.z - s.z)).toBeGreaterThanOrEqual(40);
    }
  });

  it('offer a ride only within a few metres', () => {
    const s = bikes.stands[0];
    expect(bikes.near(s.x + 2, s.z)).toBe(s);
    expect(bikes.near(s.x + 10, s.z)).toBe(null);
    expect(bikes.occupied(s.x + 1, s.z)).toBe(true);
  });
});
