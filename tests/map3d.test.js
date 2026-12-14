import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { project, unproject, haversine, ellipsoidDistance } from '../src/render3d/geo.js';
import { build, clipPolyline, joinRings, median3x3 } from '../tools/map3d/build.mjs';
import { sampleHeight } from '../src/render3d/heightmap.js';
import map from '../src/data/map3d/north_core.json';
import locations from '../src/data/locations.json';

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const place = (key) => map.places.find((p) => p.key === key);

describe('geo projection', () => {
  it('round-trips lat/lon', () => {
    const ll = unproject(project(17.45618, 78.3273013).x, project(17.45618, 78.3273013).z);
    expect(ll.lat).toBeCloseTo(17.45618, 9);
    expect(ll.lon).toBeCloseTo(78.3273013, 9);
  });

  it('matches ellipsoid distance across the campus to within 0.05%', () => {
    const pairs = [
      [{ lat: 17.46143, lon: 78.33519 }, { lat: 17.45065, lon: 78.31134 }], // Main Gate ↔ South Gate, ~2.8 km
      [{ lat: 17.4733967, lon: 78.3267842 }, { lat: 17.4325977, lon: 78.3281513 }] // boundary N ↔ S extremes, ~4.5 km
    ];
    for (const [a, b] of pairs) {
      const pa = project(a.lat, a.lon);
      const pb = project(b.lat, b.lon);
      expect(Math.abs(dist(pa, pb) / ellipsoidDistance(a, b) - 1)).toBeLessThan(0.0005);
      // and is within the sphere formula's own error
      expect(Math.abs(dist(pa, pb) / haversine(a, b) - 1)).toBeLessThan(0.006);
    }
  });
});

describe('north_core.json', () => {
  it('is up to date with the build script', () => {
    // Fails if links.json, the OSM files or build.mjs changed without re-running `node tools/map3d/build.mjs`.
    const { map: fresh, problems } = build();
    expect(problems).toEqual([]);
    expect(fresh).toEqual(JSON.parse(readFileSync(new URL('../src/data/map3d/north_core.json', import.meta.url), 'utf8')));
  });

  it('carries the OSM credit and ODbL licence', () => {
    expect(map.attribution.join(' ')).toContain('© OpenStreetMap contributors');
    expect(map.license).toContain('Open Database License');
  });

  it('puts the Main Gate and Cup and Saucer at their real distance (±20 m)', () => {
    // OSM positions: HCU Main Road's first node and node 631489551. Straight-line distance ≈ 955 m.
    const real = ellipsoidDistance({ lat: 17.4612953, lon: 78.3345408 }, { lat: 17.45618, lon: 78.3273013 });
    expect(Math.abs(dist(place('main_gate'), place('cup_and_saucer')) - real)).toBeLessThan(20);
  });

  it('keeps the research report’s landmark relationships', () => {
    // Buffalo Lake is about 300 m west of the IGM Library (research report, OSM coordinates).
    const lake = place('buffalo_lake');
    const lib = place('igm_library');
    expect(lake.x).toBeLessThan(lib.x);
    expect(dist(lake, lib)).toBeGreaterThan(200);
    expect(dist(lake, lib)).toBeLessThan(400);
  });

  it('has every North-core landmark inside the area, except the SBI branch just outside the gate', () => {
    for (const p of map.places) {
      if (p.key === 'sbi_branch') continue;
      expect(p.insideArea, p.key).toBe(true);
    }
  });

  it('has HCU Main Road and Library Road', () => {
    const names = new Set(map.roads.map((r) => r.name));
    expect([...names].some((n) => /HCU Main Road/i.test(n || ''))).toBe(true);
    expect(names.has('Library Road')).toBe(true);
    for (const r of map.roads) expect(r.width).toBeGreaterThan(0);
  });

  it('accounts for every main-section game location exactly once', () => {
    const ids = [
      ...map.places.map((p) => p.gameLocationId).filter((id) => id != null),
      ...map.unlinked.map((u) => u.gameLocationId),
      ...map.outsideArea.map((u) => u.gameLocationId)
    ];
    const mainIds = locations.filter((l) => l.section === 'main').map((l) => l.id);
    expect([...ids].sort((a, b) => a - b)).toEqual([...mainIds].sort((a, b) => a - b));
  });
});

describe('north_core.json outlines and terrain', () => {
  it('has building outlines for the area (OSM had 164 building centres here)', () => {
    expect(map.status.footprints).toBe('present');
    expect(map.buildings.length).toBeGreaterThanOrEqual(150);
    for (const b of map.buildings) {
      expect(b.outline.length, b.id).toBeGreaterThanOrEqual(3);
      expect(b.height, b.id).toBeGreaterThan(0);
      expect(Number.isFinite(b.ground), b.id).toBe(true);
    }
  });

  it('has the IGM Library and Buffalo Lake as real outlines', () => {
    expect(map.buildings.some((b) => b.id === 'relation/5314109')).toBe(true);
    expect(map.water.some((w) => w.id === 'way/989815631')).toBe(true);
  });

  it('has a heightmap covering the whole area, with the Copernicus credit', () => {
    const hm = map.heightmap;
    expect(hm).not.toBeNull();
    expect(hm.heights).toHaveLength(hm.cols * hm.rows);
    expect(hm.x0).toBeLessThanOrEqual(map.bounds.minX);
    expect(hm.z0).toBeLessThanOrEqual(map.bounds.minZ);
    expect(hm.x0 + (hm.cols - 1) * hm.dx).toBeGreaterThanOrEqual(map.bounds.maxX);
    expect(hm.z0 + (hm.rows - 1) * hm.dz).toBeGreaterThanOrEqual(map.bounds.maxZ);
    expect(hm.dx).toBeGreaterThan(25);
    expect(hm.dx).toBeLessThan(35);
    expect(map.attribution.join(' ')).toContain('Copernicus');
  });

  it('has believable heights: Deccan plateau, and Buffalo Lake lower than the land around it', () => {
    const hm = map.heightmap;
    const asl = (p) => sampleHeight(hm, p.x, p.z) + hm.base;
    for (const p of map.places.filter((q) => q.insideArea)) {
      expect(asl(p), p.key).toBeGreaterThan(540);
      expect(asl(p), p.key).toBeLessThan(640);
    }
    const lake = asl(place('buffalo_lake'));
    const others = map.places.filter((q) => q.insideArea && q.key !== 'buffalo_lake').map(asl);
    expect(lake).toBeLessThan(Math.min(...others));
  });
});

describe('build helpers', () => {
  const bounds = { minX: 0, maxX: 100, minZ: 0, maxZ: 100 };

  it('clips a polyline to the area, keeping one point beyond each edge', () => {
    const line = [[-500, 50], [-200, 50], [50, 50], [80, 50], [400, 50], [900, 50]];
    expect(clipPolyline(line, bounds, 0)).toEqual([[[-200, 50], [50, 50], [80, 50], [400, 50]]]);
  });

  it('samples the heightmap bilinearly and clamps outside it', () => {
    const hm = { x0: 0, z0: 0, dx: 10, dz: 10, cols: 2, rows: 2, heights: [0, 10, 20, 30] };
    expect(sampleHeight(hm, 5, 5)).toBe(15);
    expect(sampleHeight(hm, -50, -50)).toBe(0);
    expect(sampleHeight(hm, 99, 99)).toBe(30);
    expect(sampleHeight(null, 1, 1)).toBe(0);
  });

  it('removes a single-sample spike with the median filter', () => {
    const flat = new Array(9).fill(5);
    flat[4] = 40; // a tree top in the middle
    expect(median3x3(flat, 3, 3)[4]).toBe(5);
  });

  it('joins split relation members into one ring', () => {
    const rings = joinRings([[[0, 0], [10, 0], [10, 10]], [[0, 0], [0, 10], [10, 10]]]);
    expect(rings).toHaveLength(1);
    expect(rings[0]).toHaveLength(4);
  });
});
