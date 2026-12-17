// Where a walk can begin (campus/src/starts.js), on the real campus map.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { makeHeightField } from '../campus/src/terrain.js';
import { buildBuildings } from '../campus/src/buildings.js';
import { startPoints, STARTS, savedStart, saveStart } from '../campus/src/starts.js';
import { inside, toPts } from '../campus/src/geom.js';

const data = JSON.parse(readFileSync(new URL('../campus/public/data/uoh_campus.json', import.meta.url), 'utf8'));
const { heightAt } = makeHeightField(data.terrain);
const buildings = buildBuildings(data, heightAt, new Set());
const inBuilding = (x, z) => buildings.grid.at(x, z).some(b => inside(b.rings, x, z));
const water = data.areas.filter(a => a.k === 'water').map(a => a.rings.map(toPts));
const wet = (x, z) => water.some(r => inside(r, x, z));
const starts = startPoints(data, { inBuilding, wet });

describe('start points', () => {
  it('offers North Gate, South Junction, the Zakir Hussain complex and IGM Library', () => {
    expect(starts.map(s => s.key)).toEqual(['north_gate', 'south_junction', 'zakir', 'igm']);
    expect(starts[0]).toMatchObject({ x: data.spawn.x, z: data.spawn.z });
  });

  it('puts each one on open ground near its place, facing it', () => {
    for (const s of starts.filter(s => s.place)) {
      const p = data.places.find(q => q.key === s.place);
      expect(inBuilding(s.x, s.z), s.key).toBe(false);
      expect(wet(s.x, s.z), s.key).toBe(false);
      const d = Math.hypot(p.x - s.x, p.z - s.z);
      expect(d, s.key).toBeLessThan(120);
      // facing: the camera's forward (-sin yaw, -cos yaw) points at the place
      expect((-Math.sin(s.yaw) * (p.x - s.x) - Math.cos(s.yaw) * (p.z - s.z)) / d, s.key).toBeGreaterThan(0.99);
    }
  });

  it('remembers the choice on the device', () => {
    const m = new Map(), store = { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
    expect(savedStart(store)).toBe(STARTS[0].key);
    saveStart('igm', store);
    expect(savedStart(store)).toBe('igm');
  });
});
