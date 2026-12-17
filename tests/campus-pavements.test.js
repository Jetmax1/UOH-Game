// Raised pavements along the roads (campus/src/pavements.js), on the real campus map.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { makeHeightField } from '../campus/src/terrain.js';
import { buildBuildings } from '../campus/src/buildings.js';
import { buildPavements } from '../campus/src/pavements.js';
import { toPts, inside } from '../campus/src/geom.js';

const data = JSON.parse(readFileSync(new URL('../campus/public/data/uoh_campus.json', import.meta.url), 'utf8'));
const { heightAt } = makeHeightField(data.terrain);
const buildings = buildBuildings(data, heightAt, new Set());
const pav = buildPavements(data, heightAt, buildings);

describe('raised pavements', () => {
  it('lines most of the roads 6 m and wider, in tiles drawn only near the camera', () => {
    expect(pav.stats.pieces).toBeGreaterThan(15000);
    expect(pav.stats.tiles).toBeGreaterThan(20);
  });

  it('stands about 20 cm above the road: a step up, never a wall', () => {
    let n = 0;
    for (const p of data.paths.filter(q => q.k === 'road' && q.w >= 7).slice(0, 40)) {
      const pts = toPts(p.p), [ax, az] = pts[0], [bx, bz] = pts[1], L = Math.hypot(bx - ax, bz - az);
      if (L < 10) continue;
      const ux = (bx - ax) / L, uz = (bz - az) / L, mx = (ax + bx) / 2, mz = (az + bz) / 2;
      const x = mx - uz * (p.w / 2 + 0.9), z = mz + ux * (p.w / 2 + 0.9), top = pav.surfaceAt(x, z);
      if (top === -Infinity) continue; // cut at a junction
      const rise = top - heightAt(mx - uz * (p.w / 2 - 0.2), mz + ux * (p.w / 2 - 0.2));
      expect(rise).toBeGreaterThan(0.1);
      expect(rise).toBeLessThan(0.25); // the player's STEP: walked up without a jump
      n++;
    }
    expect(n).toBeGreaterThan(10);
  });

  it('keeps off the carriageways at junctions and out of buildings', () => {
    for (const p of data.paths.filter(q => q.k === 'road').slice(0, 200)) {
      const [x, z] = toPts(p.p)[0]; // a road's own centreline end, often a junction
      expect(pav.surfaceAt(x, z)).toBe(-Infinity);
    }
    for (const b of data.buildings.slice(0, 200)) {
      const r = toPts(b.rings[0]), cx = r.reduce((s, q) => s + q[0], 0) / r.length, cz = r.reduce((s, q) => s + q[1], 0) / r.length;
      if (inside([r], cx, cz)) expect(pav.surfaceAt(cx, cz)).toBe(-Infinity);
    }
  });
});
