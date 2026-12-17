// The hand-built UoH landmarks (campus/src/landmarks/), built in Node on the real campus map (geometry only).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { makeHeightField } from '../campus/src/terrain.js';
import { buildBuildings } from '../campus/src/buildings.js';
import { buildLandmarks, LANDMARKS, PLACES } from '../campus/src/landmarks/index.js';
import { clipRing, ringEdges } from '../campus/src/landmarks/kit.js';
import { inside } from '../campus/src/geom.js';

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

  it('stands the Administrative Block on its footprint, arch crown above the roof, porch facing the drop-off loop', () => {
    const rec = buildings.records.find((r) => r.id === 'w356004092');
    expect(landmarks.stats.landmarks).toContain('w356004092');
    const b = bounds(byName.w356004092), [x0, z0, x1, z1] = rec.box;
    expect(b.min.x).toBeGreaterThan(x0 - 2); expect(b.max.x).toBeLessThan(x1 + 2);
    expect(b.min.z).toBeGreaterThan(z0 - 9); // the porch reaches north toward the loop
    expect(b.min.z).toBeLessThan(z0 - 5);
    expect(b.max.z).toBeLessThan(z1 + 2);
    expect(b.max.y - rec.base).toBeGreaterThan(13); expect(b.max.y - rec.base).toBeLessThan(17);
    expect(rec.top - rec.base).toBeCloseTo(byName.w356004092.userData.roof); // rooftop name signs sit on the real roof
  });

  it('stands the DST Auditorium on its footprint, its porch and roof frames within reason', () => {
    const rec = buildings.records.find((r) => r.id === 'w355996008');
    expect(landmarks.stats.landmarks).toContain('w355996008');
    const b = bounds(byName.w355996008), [x0, z0, x1, z1] = rec.box;
    expect(b.min.x).toBeGreaterThan(x0 - 12); expect(b.max.x).toBeLessThan(x1 + 3);
    expect(b.min.z).toBeGreaterThan(z0 - 3); expect(b.max.z).toBeLessThan(z1 + 10); // the porch reaches south over the drive
    expect(b.max.y - rec.base).toBeGreaterThan(12); expect(b.max.y - rec.base).toBeLessThan(15.5);
    expect(rec.top - rec.base).toBeCloseTo(byName.w355996008.userData.roof);
  });

  it('stands the School of Life Sciences on its footprint, three storeys, entrance toward the drop-off loop', () => {
    const rec = buildings.records.find((r) => r.id === 'r11965602');
    expect(landmarks.stats.landmarks).toContain('r11965602');
    const b = bounds(byName.r11965602), [x0, z0, x1, z1] = rec.box;
    expect(b.min.x).toBeGreaterThan(x0 - 10); expect(b.max.x).toBeLessThan(x1 + 2);
    expect(b.min.z).toBeGreaterThan(z0 - 2); expect(b.max.z).toBeLessThan(z1 + 2);
    expect(b.max.y - rec.base).toBeGreaterThan(11); expect(b.max.y - rec.base).toBeLessThan(14);
  });

  it('makes the Student Canteen one storey with a low sheet roof, on its hand-traced outline west of SCIS', () => {
    const rec = buildings.records.find((r) => r.id === 'x-canteen');
    expect(landmarks.stats.landmarks).toContain('x-canteen');
    const b = bounds(byName['x-canteen']), [x0, z0, x1, z1] = rec.box;
    expect(b.min.x).toBeGreaterThan(x0 - 2); expect(b.max.x).toBeLessThan(x1 + 2);
    expect(b.min.z).toBeGreaterThan(z0 - 2); expect(b.max.z).toBeLessThan(z1 + 2);
    expect(b.max.y - rec.base).toBeGreaterThan(5); expect(b.max.y - rec.base).toBeLessThan(7);
  });

  it('replaces the OSM "Student Canteen" footprint with the old SCIS, and leaves out the new building\'s OSM slivers', () => {
    for (const id of ['r5363521', 'w413587490', 'w413587485', 'w413587478']) expect(data.buildings.some((b) => String(b.id) === id)).toBe(false);
    expect(data.credits.join(' ')).toMatch(/hand-traced/);
    const scis = data.places.find((p) => p.key === 'scis'), old = data.buildings.find((b) => b.id === 'x-scis-old');
    expect(old.rings).toHaveLength(2);                                               // the courtyard is kept
    expect(inside([scis.ring.reduce((a, v, i) => (i % 2 ? a : [...a, [v, scis.ring[i + 1]]]), [])], 450, -240)).toBe(true);
  });

  it('makes the old SCIS one storey with its tall arched entrance on the south wall, facing the loop road', () => {
    const rec = buildings.records.find((r) => r.id === 'x-scis-old');
    expect(landmarks.stats.landmarks).toContain('x-scis-old');
    const b = bounds(byName['x-scis-old']), [x0, z0, x1, z1] = rec.box;
    expect(b.min.x).toBeGreaterThan(x0 - 2); expect(b.max.x).toBeLessThan(x1 + 2);
    expect(b.min.z).toBeGreaterThan(z0 - 2); expect(b.max.z).toBeLessThan(z1 + 3);
    expect(b.max.y - rec.base).toBeGreaterThan(8); expect(b.max.y - rec.base).toBeLessThan(9.5);   // the arch crown
    expect(rec.top - rec.base).toBeCloseTo(4.7);
    expect(landmarks.clearAt(445.5, -218)).toBe(true);                                // the approach to the arch
  });

  it('makes the new SCIS two storeys with a canopy porch on the south face, over the entrance recess', () => {
    const rec = buildings.records.find((r) => r.id === 'x-scis-new');
    expect(landmarks.stats.landmarks).toContain('x-scis-new');
    const b = bounds(byName['x-scis-new']), [x0, z0, x1, z1] = rec.box;
    expect(b.min.x).toBeGreaterThan(x0 - 2); expect(b.max.x).toBeLessThan(x1 + 2);
    expect(b.min.z).toBeGreaterThan(z0 - 2); expect(b.max.z).toBeLessThan(z1 + 4);   // the walk and canopy stand out south
    expect(b.max.y - rec.base).toBeGreaterThan(10); expect(b.max.y - rec.base).toBeLessThan(11.5);
    expect(landmarks.clearAt(497, -282)).toBe(true);                                  // under the canopy
  });

  it('makes the School of Management Studies two storeys with a tall porch on its north face', () => {
    const rec = buildings.records.find((r) => r.id === 'r5363520');
    expect(landmarks.stats.landmarks).toContain('r5363520');
    const b = bounds(byName.r5363520), [x0, z0, x1, z1] = rec.box;
    expect(b.min.x).toBeGreaterThan(x0 - 2); expect(b.max.x).toBeLessThan(x1 + 2);
    expect(b.min.z).toBeGreaterThan(z0 - 2); expect(b.max.z).toBeLessThan(z1 + 2);
    expect(b.max.y - rec.base).toBeGreaterThan(9.5); expect(b.max.y - rec.base).toBeLessThan(11.5); // porch top, not OSM's 15.9 m
    expect(rec.top - rec.base).toBeCloseTo(8.7);                                                       // name boards sit on the parapet
  });

  it('makes the School of Social Sciences three storeys, its entrance vaults and porch on the north face', () => {
    const rec = buildings.records.find((r) => r.id === 'r6170913');
    expect(landmarks.stats.landmarks).toContain('r6170913');
    const b = bounds(byName.r6170913), [x0, z0, x1, z1] = rec.box;
    expect(b.min.x).toBeGreaterThan(x0 - 2); expect(b.max.x).toBeLessThan(x1 + 2);
    expect(b.min.z).toBeGreaterThan(z0 - 8); expect(b.min.z).toBeLessThan(z0 - 4);                   // the porch, out north
    expect(b.max.z).toBeLessThan(z1 + 2);
    expect(b.max.y - rec.base).toBeGreaterThan(13.5); expect(b.max.y - rec.base).toBeLessThan(15.5); // vault tops, not OSM's 18.7 m
    expect(rec.top - rec.base).toBeCloseTo(12.0);
  });

  it('makes the Sarojini Naidu School a low brick screen wall with stepped blocks behind it', () => {
    const rec = buildings.records.find((r) => r.id === 'w356021519');
    expect(landmarks.stats.landmarks).toContain('w356021519');
    const b = bounds(byName.w356021519), [x0, z0, x1, z1] = rec.box;
    expect(b.min.x).toBeGreaterThan(x0 - 2); expect(b.max.x).toBeLessThan(x1 + 2);
    expect(b.min.z).toBeGreaterThan(z0 - 2); expect(b.max.z).toBeLessThan(z1 + 2);
    expect(b.max.y - rec.base).toBeGreaterThan(9); expect(b.max.y - rec.base).toBeLessThan(11.5); // not OSM's 19 m
    expect(rec.top - rec.base).toBeCloseTo(5.1);
  });

  it('keeps the ground under the landmark porches clear (no trees or signs growing through them)', () => {
    expect(landmarks.clearAt(285.6, -140)).toBe(true);   // Social Sciences porch
    expect(landmarks.clearAt(269.1, -14)).toBe(true);    // Management Studies porch
    expect(landmarks.clearAt(285.6, -170)).toBe(false);  // the open ground in front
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

describe('the Amphitheatre and the Students Amenities Centre', () => {
  const at = data.markers.amphitheatre;
  const c = Math.cos(at.yaw), s = Math.sin(at.yaw);
  const W = (lx, lz) => [at.x + lx * c + lz * s, at.z - lx * s + lz * c]; // the bowl's frame: +z is the back of the seats
  const ground = (x, z) => Math.max(heightAt(x, z), landmarks.surfaceAt(x, z));

  it('stands on the OSM point of the amphitheatre, next to the Amenities Centre', () => {
    expect(landmarks.stats.landmarks).toEqual(expect.arrayContaining(['amphitheatre', 'w1511551521']));
    const p = data.places.find(q => q.key === 'amphitheatre');
    expect([at.x, at.z]).toEqual([p.x, p.z]);
  });

  it('can be walked: up the middle aisle to the top row, out of the opening and down the back stair', () => {
    let prev = null, worst = 0, top = -Infinity;
    for (let lz = 0; lz <= 40; lz += 0.1) {
      const h = ground(...W(0, lz));
      if (prev !== null) worst = Math.max(worst, h - prev);
      top = Math.max(top, h); prev = h;
    }
    expect(worst).toBeLessThan(0.26);                       // never more than a step (the player's STEP is 0.25 m)
    expect(top - ground(...W(0, 0))).toBeGreaterThan(6.5);  // the top row is well above the floor
    expect(ground(...W(0, 40)) - heightAt(...W(0, 40))).toBeLessThan(0.5); // and the stair comes down to the ground
  });

  it('makes you jump onto a seat row away from the aisles', () => {
    const lo = ground(...W(4, 9.2)), hi = ground(...W(4.3, 10.1)); // across a riser, off the aisles
    expect(hi - lo).toBeGreaterThan(0.3);
  });
});
