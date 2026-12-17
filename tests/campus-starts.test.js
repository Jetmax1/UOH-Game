// Where a walk can begin (campus/src/starts.js), on the real campus map.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { makeHeightField } from '../campus/src/terrain.js';
import { buildBuildings } from '../campus/src/buildings.js';
import { startPoints, STARTS, DEFAULT_START, savedStart, saveStart } from '../campus/src/starts.js';
import { reached } from '../campus/src/discovery.js';
import { closest } from '../campus/src/geom.js';
import { inside, toPts } from '../campus/src/geom.js';

const data = JSON.parse(readFileSync(new URL('../campus/public/data/uoh_campus.json', import.meta.url), 'utf8'));
const { heightAt } = makeHeightField(data.terrain);
const buildings = buildBuildings(data, heightAt, new Set());
const inBuilding = (x, z) => buildings.grid.at(x, z).some(b => inside(b.rings, x, z));
const water = data.areas.filter(a => a.k === 'water').map(a => a.rings.map(toPts));
const wet = (x, z) => water.some(r => inside(r, x, z));
const roads = data.paths.filter(p => p.k === 'road').map(p => ({ w: p.w, pts: toPts(p.p) }));
const onRoad = (x, z) => roads.some(r => r.pts.some((q, i) => i && closest(x, z, ...r.pts[i - 1], ...q)[2] < (r.w / 2 + 0.6) ** 2));
const starts = startPoints(data, { inBuilding, wet, onRoad });
const fwd = s => [-Math.sin(s.yaw), -Math.cos(s.yaw)];

describe('start points', () => {
  it('offers IGM Library (the default for a first visit), North Gate, South Junction and the Zakir Hussain complex', () => {
    expect(starts.map(s => s.key)).toEqual(['igm', 'north_gate', 'south_junction', 'zakir']);
    expect(DEFAULT_START).toBe('igm');
  });

  it('frames the library: across the road from its entrance, facing it, found within ~30 m of walking forward', () => {
    const s = starts.find(q => q.key === 'igm'), p = { ...data.places.find(q => q.key === 'igm_library') };
    p.pts = toPts(p.ring);
    expect(reached(p, s.x, s.z)).toBe(false); // not found at the very start: the player finds it by walking
    const [fx, fz] = fwd(s);
    let d = 0; while (d < 60 && !reached(p, s.x + fx * d, s.z + fz * d)) d += 0.5;
    expect(d).toBeGreaterThan(5);
    expect(d).toBeLessThan(32);
    expect(onRoad(s.x, s.z)).toBe(false);
  });

  it('frames the North Gate: inside it, facing it, found by walking forward', () => {
    const s = starts.find(q => q.key === 'north_gate'), g = data.places.find(q => q.key === 'main_gate');
    const [fx, fz] = fwd(s), d = Math.hypot(g.x - s.x, g.z - s.z);
    expect(((g.x - s.x) * fx + (g.z - s.z) * fz) / d).toBeGreaterThan(0.95); // looking at the gate
    expect(reached(g, s.x, s.z)).toBe(false);
    expect(d).toBeLessThan(45);
  });

  it('puts each one on open ground near its place, facing it', () => {
    for (const s of starts.filter(s => s.place && s.key !== 'igm')) {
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
    expect(savedStart(store)).toBe('igm'); // a first visit starts at the library
    saveStart('igm', store);
    expect(savedStart(store)).toBe('igm');
  });
});
