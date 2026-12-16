// The campus boundary wall and its gates (campus/src/walls.js) on the real campus map, built in Node (no WebGL).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { makeHeightField } from '../campus/src/terrain.js';
import { buildWalls } from '../campus/src/walls.js';
import { toPts } from '../campus/src/geom.js';

const data = JSON.parse(readFileSync(new URL('../campus/public/data/uoh_campus.json', import.meta.url), 'utf8'));
const { heightAt } = makeHeightField(data.terrain);
const walls = buildWalls(data, heightAt);
const ring = toPts(data.areas.find((a) => a.k === 'campus').rings[0]);

describe('the boundary wall', () => {
  it('runs round the campus in panels, with an opening at every road and path crossing', () => {
    expect(walls.stats.panels).toBeGreaterThan(3000); // ~19 km of boundary in 5 m panels, less the openings
    expect(walls.stats.openings).toBeGreaterThanOrEqual(30);
    for (const o of walls.openings) expect(walls.blocked(o.x, o.z, 0.35), `opening at ${o.x.toFixed(0)}, ${o.z.toFixed(0)}`).toBe(null);
  });

  it('is solid along the boundary away from openings and the Main Gate', () => {
    let solid = 0, tried = 0;
    for (let i = 0; i < ring.length; i += 3) {
      const [x, z] = ring[i], mg = data.markers.main_gate;
      if (walls.openings.some((o) => Math.hypot(o.x - x, o.z - z) < o.half + 4) || Math.hypot(x - mg.x, z - mg.z) < 35) continue;
      tried++; if (walls.blocked(x, z, 0.35)) solid++;
    }
    expect(tried).toBeGreaterThan(10);
    expect(solid / tried).toBeGreaterThan(0.9);
  });

  it('has gate structures at the Small Gate and the South Gate, and keeps clear of the Main Gate landmark', () => {
    expect(walls.stats.gates).toBeGreaterThanOrEqual(2);
    const mg = data.markers.main_gate;
    expect(walls.blocked(mg.x, mg.z, 3)).toBe(null);
  });
});
