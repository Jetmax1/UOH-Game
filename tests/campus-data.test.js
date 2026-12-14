import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { bake, signedArea, cleanRings, areaKind, buildingHeight } from '../tools/map3d/bake-kit.mjs';

const committed = JSON.parse(readFileSync(new URL('../campus/public/data/uoh_north.json', import.meta.url), 'utf8'));
const pts = (flat) => { const p = []; for (let i = 0; i < flat.length; i += 2) p.push([flat[i], flat[i + 1]]); return p; };

describe('campus/public/data/uoh_north.json (toolkit format)', () => {
  it('is up to date with tools/map3d/bake-kit.mjs', () => {
    expect(bake()).toEqual(committed);
  });

  it('credits OpenStreetMap and Copernicus', () => {
    const c = committed.credits.join(' ');
    expect(c).toContain('OpenStreetMap');
    expect(c).toContain('Copernicus');
  });

  it('orients rings the way the toolkit draws walls (outer positive, holes negative)', () => {
    for (const b of committed.buildings) {
      const [outer, ...holes] = b.rings.map(pts);
      expect(signedArea(outer), b.id).toBeGreaterThan(0);
      for (const h of holes) expect(signedArea(h), b.id).toBeLessThan(0);
    }
  });

  it('uses toolkit ids and sensible heights', () => {
    for (const b of committed.buildings) {
      expect(b.id).toMatch(/^[wr]\d+(_\d+)?$/);
      expect(b.h).toBeGreaterThan(1);
      expect(b.h).toBeLessThan(60);
    }
    expect(committed.buildings.some((b) => b.id === 'r5314109')).toBe(true); // IGM Library
  });

  it('has terrain centred on the area (y = 0 near the origin) covering it', () => {
    const t = committed.terrain;
    expect(t.h).toHaveLength(t.nx * t.nz);
    const half = [(t.nx - 1) * t.dx / 2, (t.nz - 1) * t.dz / 2];
    expect(t.x0).toBeLessThan(-700);
    expect(t.z0).toBeLessThan(-700);
    expect(t.x0 + 2 * half[0]).toBeGreaterThan(700);
    expect(t.z0 + 2 * half[1]).toBeGreaterThan(700);
  });

  it('has Buffalo Lake as water and paths of all three kinds', () => {
    expect(committed.areas.some((a) => a.k === 'water' && a.name === 'Buffalo Lake')).toBe(true);
    const kinds = new Set(committed.paths.map((p) => p.k));
    expect(kinds.has('road')).toBe(true);
    expect(kinds.has('path')).toBe(true);
  });
});

describe('bake-kit helpers', () => {
  it('orients and filters rings like the toolkit', () => {
    const cw = [[0, 0], [0, 10], [10, 10], [10, 0]];
    const [outer] = cleanRings([cw], 12);
    expect(signedArea(outer)).toBeGreaterThan(0);
    expect(cleanRings([[[0, 0], [1, 0], [1, 1]]], 12)).toEqual([]); // too small
  });

  it('classifies land cover and building heights', () => {
    expect(areaKind({ natural: 'water' })).toBe('water');
    expect(areaKind({ leisure: 'pitch' })).toBe('pitch');
    expect(areaKind({ natural: 'scrub' })).toBe('wood');
    expect(areaKind({ amenity: 'school' })).toBe(null);
    expect(buildingHeight({ height: '12' }, 100)).toBe(12);
    expect(buildingHeight({ 'building:levels': '3' }, 100)).toBeCloseTo(12.3);
    expect(buildingHeight({ building: 'yes' }, 3600)).toBe(19);
  });
});
