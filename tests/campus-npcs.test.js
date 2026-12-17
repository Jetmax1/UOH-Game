// The people at the canteens and the library (campus/src/npcs.js): where they stand, on the real campus map.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { spotFrames, SPOTS } from '../campus/src/npcs.js';
import { toPts, inside, closest } from '../campus/src/geom.js';

const data = JSON.parse(readFileSync(new URL('../campus/public/data/uoh_campus.json', import.meta.url), 'utf8'));
const roads = data.paths.filter(p => p.k === 'road').map(p => ({ w: p.w, pts: toPts(p.p) }));
const onRoad = (x, z) => roads.some(r => r.pts.some((q, i) => i && closest(x, z, ...r.pts[i - 1], ...q)[2] < (r.w / 2 + 0.6) ** 2));
const buildings = data.buildings.map(b => b.rings.map(toPts));
const inBuilding = (x, z) => buildings.some(r => inside(r, x, z));
const frames = spotFrames(data, { blocked: (x, z) => inBuilding(x, z) || onRoad(x, z) });

describe('people on campus', () => {
  it('has a group at Sukoon, the NRC canteen, the IGM Library, the North Gate and the LHC', () => {
    expect(frames.map(f => f.place)).toEqual(SPOTS.map(s => s.place));
  });

  it('stands each group just outside its building, off the roads', () => {
    for (const f of frames) {
      const p = data.places.find(q => q.key === f.place);
      expect(inBuilding(f.x, f.z), f.place).toBe(false);
      expect(onRoad(f.x, f.z), f.place).toBe(false);
      expect(Math.hypot(f.x - p.x, f.z - p.z), f.place).toBeLessThan(80);
      expect(Math.hypot(...f.u), f.place).toBeCloseTo(1, 5);
    }
  });
});

describe('people on campus: nobody in the road', () => {
  it('keeps every layout corner of every group off the roads and out of buildings', () => {
    // (the gate's post has its own shape: along the verge, not out from a building)
    for (const f of frames) for (const [a, b] of f.kind === 'gate' ? [[0, 0], [0.4, 2.6], [1.8, 5], [3, 5], [1.6, 8], [0, 9]] : [[-1, -6], [-1, 6], [5, -6], [5, 6], [2, 0]]) {
      const x = f.x + f.u[0] * a + f.v[0] * b, z = f.z + f.u[1] * a + f.v[1] * b;
      expect(onRoad(x, z), `${f.place} ${a},${b}`).toBe(false);
      expect(inBuilding(x, z), `${f.place} ${a},${b}`).toBe(false);
    }
  });
});
