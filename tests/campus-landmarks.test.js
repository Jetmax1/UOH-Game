// The hand-built UoH landmarks (campus/src/landmarks/), built in Node on the real campus map (geometry only).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { makeHeightField } from '../campus/src/terrain.js';
import { buildBuildings } from '../campus/src/buildings.js';
import { buildLandmarks, LANDMARKS, PLACES } from '../campus/src/landmarks/index.js';
import { clipRing, ringEdges } from '../campus/src/landmarks/kit.js';

const data = JSON.parse(readFileSync(new URL('../campus/public/data/uoh_campus.json', import.meta.url), 'utf8'));
const { heightAt } = makeHeightField(data.terrain);
const buildings = buildBuildings(data, heightAt, new Set(Object.keys(LANDMARKS)));
const landmarks = buildLandmarks(buildings.records, heightAt, data.markers);
const byName = Object.fromEntries(landmarks.group.children.map((o) => [o.name.replace('landmark:', ''), o]));
const tris = (o) => { let n = 0; o.traverse((m) => { if (m.isMesh) n += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; }); return n; };
const calls = (o) => { let n = 0; o.traverse((m) => { if (m.isMesh) n++; }); return n; };
const bounds = (o) => new THREE.Box3().setFromObject(o);

describe('UoH landmarks', () => {
  it('builds the IGM Library and the Main Gate', () => {
    expect(landmarks.stats.landmarks).toEqual(expect.arrayContaining(['r5314109', 'main_gate']));
    expect(Object.keys(PLACES)).toContain('main_gate');
  });

  it('keeps each landmark within the toolkit budget (<= 20k triangles, <= 3 draw calls)', () => {
    for (const o of landmarks.group.children) {
      expect(tris(o), o.name).toBeLessThanOrEqual(20000);
      expect(calls(o), o.name).toBeLessThanOrEqual(3);
    }
  });

  it('has no broken geometry (every vertex a finite number)', () => {
    for (const o of landmarks.group.children) {
      const p = o.geometry.attributes.position.array;
      expect(p.every(Number.isFinite), o.name).toBe(true);
    }
  });

  it('stands the library on its own footprint, at a believable height', () => {
    const rec = buildings.records.find((r) => r.id === 'r5314109');
    const b = bounds(byName.r5314109), [x0, z0, x1, z1] = rec.box;
    expect(b.min.x).toBeGreaterThan(x0 - 2); expect(b.max.x).toBeLessThan(x1 + 2);
    expect(b.min.z).toBeGreaterThan(z0 - 2); expect(b.max.z).toBeLessThan(z1 + 2);
    expect(b.min.y).toBeGreaterThan(rec.base - 2);
    expect(b.max.y - rec.base).toBeGreaterThan(10); // the entrance portal
    expect(b.max.y - rec.base).toBeLessThan(16);
  });

  it('puts the Main Gate at the start of HCU Main Road, with a flagpole far taller than the rest', () => {
    const at = data.markers.main_gate, b = bounds(byName.main_gate);
    expect(Math.hypot((b.min.x + b.max.x) / 2 - at.x, (b.min.z + b.max.z) / 2 - at.z)).toBeLessThan(60);
    expect(b.max.y - heightAt(at.x, at.z)).toBeGreaterThan(25);
  });
});

describe('landmark kit helpers', () => {
  it('clipRing keeps the part of a square on the kept side', () => {
    const sq = [[0, 0], [10, 0], [10, 10], [0, 10]];
    const c = clipRing(sq, (x) => x - 4);
    expect(Math.min(...c.map((p) => p[0]))).toBeCloseTo(4);
    expect(Math.max(...c.map((p) => p[0]))).toBeCloseTo(10);
  });
  it('ringEdges points normals away from the building (north edge of a CCW-positive ring faces -z)', () => {
    const e = ringEdges([[0, 0], [10, 0], [10, 10], [0, 10]]);
    expect(e[0].n[0]).toBeCloseTo(0); expect(e[0].n[1]).toBeCloseTo(-1);
  });
});
