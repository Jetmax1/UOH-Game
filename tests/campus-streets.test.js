// Street lamps (campus/src/streets.js) and building colour schemes (campus/src/look.js) on the real campus map,
// built in Node (geometry only, no WebGL).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { makeHeightField } from '../campus/src/terrain.js';
import { buildBuildings } from '../campus/src/buildings.js';
import { buildStreets } from '../campus/src/streets.js';
import { palette } from '../campus/src/look.js';
import { toPts, inside, closest } from '../campus/src/geom.js';

const data = JSON.parse(readFileSync(new URL('../campus/public/data/uoh_campus.json', import.meta.url), 'utf8'));
const { heightAt } = makeHeightField(data.terrain);
const buildings = buildBuildings(data, heightAt);
const streets = buildStreets(data, heightAt, buildings);

const lamps = [];
const m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
for (const mesh of streets.group.children) for (let i = 0; i < mesh.count; i++) { mesh.getMatrixAt(i, m); m.decompose(p, q, s); lamps.push([p.x, p.y, p.z]); }
const roads = data.paths.filter((r) => r.k === 'road' && r.w >= 7).map((r) => ({ w: r.w, pts: toPts(r.p) }));
const toRoad = (x, z) => Math.min(...roads.map((r) => {
  let best = Infinity;
  for (let i = 1; i < r.pts.length; i++) best = Math.min(best, Math.sqrt(closest(x, z, ...r.pts[i - 1], ...r.pts[i])[2]) - r.w / 2);
  return best;
}));

describe('street lamps', () => {
  it('line the bigger roads: over a thousand, one draw call per cell', () => {
    expect(streets.stats.lamps).toBeGreaterThan(1000);
    expect(lamps.length).toBe(streets.stats.lamps);
    expect(streets.stats.drawCalls).toBeLessThan(200);
  });

  it('stand on the pavement beside a road, never in the carriageway or inside a building', () => {
    for (const [x, y, z] of lamps.filter((_, i) => i % 7 === 0)) {
      const d = toRoad(x, z);
      expect(d, `lamp at ${x.toFixed(1)}, ${z.toFixed(1)}`).toBeGreaterThan(-0.05); // never on the asphalt
      expect(d).toBeLessThan(1.5);                                                    // on the pavement
      expect(buildings.grid.at(x, z).some((b) => inside(b.rings, x, z))).toBe(false);
      expect(Math.abs(y - heightAt(x, z))).toBeLessThan(0.2);                         // on the ground
    }
  });
});

describe('building colour schemes', () => {
  it('are valid colours with weights, and give the campus several schemes', () => {
    expect(palette.schemes.length).toBeGreaterThanOrEqual(6);
    for (const [wall, accent, bands, w] of palette.schemes) {
      expect(wall).toMatch(/^#[0-9a-f]{6}$/i); expect(accent).toMatch(/^#[0-9a-f]{6}$/i);
      expect([0, 1]).toContain(bands); expect(w).toBeGreaterThan(0);
    }
    const accents = new Set();
    for (const mesh of buildings.group.children) {
      const a = mesh.geometry.attributes.aAccent;
      for (let i = 0; i < a.count; i += 50) accents.add([a.getX(i), a.getY(i), a.getZ(i)].map((v) => v.toFixed(2)).join());
    }
    expect(accents.size).toBeGreaterThanOrEqual(5);
  });
});
