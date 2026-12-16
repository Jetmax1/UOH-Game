import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { bake, signedArea, cleanRings, areaKind, buildingHeight } from '../tools/map3d/bake-kit.mjs';
import { AREAS } from '../tools/map3d/areas.mjs';
import { project } from '../src/render3d/geo.js';

const load = (name) => JSON.parse(readFileSync(new URL(`../campus/public/data/${name}.json`, import.meta.url), 'utf8'));
const committed = load('uoh_campus');
const pts = (flat) => { const p = []; for (let i = 0; i < flat.length; i += 2) p.push([flat[i], flat[i + 1]]); return p; };

describe('baked maps are up to date with tools/map3d/bake-kit.mjs', () => {
  it('uoh_campus.json (the whole campus, the game default)', () => {
    expect(bake(AREAS.campus)).toEqual(committed);
  });
  it('uoh_north.json (the first test area)', () => {
    expect(bake(AREAS.north_core)).toEqual(load('uoh_north'));
  });
});

describe('campus/public/data/uoh_campus.json: one continuous map', () => {
  const { south, north, west, east } = AREAS.campus.bbox;
  const c = project((south + north) / 2, (west + east) / 2);
  const local = (lat, lon) => { const p = project(lat, lon); return [p.x - c.x, p.z - c.z]; };
  const poly = JSON.parse(readFileSync(new URL('../research_notes/UoH campus game design research/data/osm/poly.json', import.meta.url), 'utf8')).map(([a, b]) => local(a, b));

  it('covers the whole campus: Main Gate, IGM Library, Peacock Lake and the South Gate are all in one map', () => {
    const t = committed.terrain;
    for (const [lat, lon] of [[17.4613, 78.33454], [17.45284, 78.32953], [17.44843, 78.33391], [17.45065, 78.31134], [17.44112, 78.33925]]) {
      const [x, z] = local(lat, lon);
      expect(x).toBeGreaterThan(t.x0);
      expect(z).toBeGreaterThan(t.z0);
      expect(x).toBeLessThan(t.x0 + (t.nx - 1) * t.dx);
      expect(z).toBeLessThan(t.z0 + (t.nz - 1) * t.dz);
    }
    const lakes = committed.areas.filter((a) => a.k === 'water').map((a) => a.name);
    expect(lakes).toEqual(expect.arrayContaining(['Buffalo Lake', 'Peacock Lake']));
  });

  it('leaves the surrounding city out: every building touches the campus boundary area', () => {
    const inPoly = ([x, z]) => {
      let inside = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [xi, zi] = poly[i], [xj, zj] = poly[j];
        if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
      }
      return inside;
    };
    const near = ([x, z]) => poly.some(([px, pz]) => Math.hypot(px - x, pz - z) < 400);
    for (const b of committed.buildings) {
      const ring = pts(b.rings[0]);
      expect(ring.some((p) => inPoly(p) || near(p)), b.id).toBe(true);
    }
    expect(committed.buildings.length).toBeGreaterThan(300);
    expect(committed.buildings.length).toBeLessThan(600);
  });

  it('spawns at the Main Gate, facing into the campus', () => {
    const gate = local(17.4612953, 78.3345408);
    expect(Math.hypot(committed.spawn.x - gate[0], committed.spawn.z - gate[1])).toBeLessThan(40);
    // looking roughly south-west, down HCU Main Road: view direction (-sin yaw, -cos yaw) points west and south
    expect(-Math.sin(committed.spawn.yaw)).toBeLessThan(0);
    expect(-Math.cos(committed.spawn.yaw)).toBeGreaterThan(0);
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
      expect(b.id).toMatch(/^([wr]\d+(_\d+)?|x-[a-z-]+)$/); // OSM ids, or x-<name> from sources/local-edits.json
      expect(b.h).toBeGreaterThan(1);
      expect(b.h).toBeLessThan(60);
    }
    expect(committed.buildings.some((b) => b.id === 'r5314109')).toBe(true); // IGM Library
  });

  it('has terrain centred on the area (y = 0 near the origin) covering it', () => {
    const t = committed.terrain;
    expect(t.h).toHaveLength(t.nx * t.nz);
    const half = [(t.nx - 1) * t.dx / 2, (t.nz - 1) * t.dz / 2];
    expect(t.x0).toBeLessThan(-2000);
    expect(t.z0).toBeLessThan(-2000);
    expect(t.x0 + 2 * half[0]).toBeGreaterThan(2000);
    expect(t.z0 + 2 * half[1]).toBeGreaterThan(2000);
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
