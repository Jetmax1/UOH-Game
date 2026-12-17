// The campus's peafowl (campus/src/peacocks.js), on the real campus map: where they live, and how they behave.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { makeHeightField } from '../campus/src/terrain.js';
import { buildBuildings } from '../campus/src/buildings.js';
import { buildPeacocks } from '../campus/src/peacocks.js';
import { toPts, inside, rng } from '../campus/src/geom.js';

const data = JSON.parse(readFileSync(new URL('../campus/public/data/uoh_campus.json', import.meta.url), 'utf8'));
const { heightAt } = makeHeightField(data.terrain);
const buildings = buildBuildings(data, heightAt, new Set());
const campus = data.areas.filter(a => a.k === 'campus').map(a => a.rings.map(toPts));
const water = data.areas.filter(a => a.k === 'water').map(a => a.rings.map(toPts));
const free = (x, z) => campus.some(r => inside(r, x, z)) && !water.some(r => inside(r, x, z)) && !buildings.grid.at(x, z).some(b => inside(b.rings, x, z));
const spawn = data.spawn;
const make = (opts = {}) => buildPeacocks({ free, groundAt: heightAt, rand: rng(7), ...opts });
const run = (p, s, x, z, opts) => { for (let i = 0; i < s * 20; i++) p.update(0.05, x, z, opts); };

describe('UoH peacocks', () => {
  it('fills the pool round the player, on open ground inside the campus', () => {
    const p = make();
    run(p, 1, spawn.x, spawn.z);
    const alive = p.birds.filter(b => b.alive);
    expect(alive.length).toBeGreaterThan(15);
    expect(alive.some(b => b.male) && alive.some(b => !b.male)).toBe(true);
    for (const b of alive) {
      expect(free(b.x, b.z)).toBe(true);
      expect(Math.hypot(b.x - spawn.x, b.z - spawn.z)).toBeLessThan(140);
    }
    // some close enough to meet in the first minute
    expect(alive.some(b => Math.hypot(b.x - spawn.x, b.z - spawn.z) < 60)).toBe(true);
  });

  it('stays within the draw budget: six instanced meshes, small models', () => {
    const p = make();
    expect(p.stats.drawCalls).toBe(6);
    for (const [k, t] of Object.entries(p.stats.triangles)) expect(t, k).toBeLessThan(5000);
  });

  it('runs from a player who comes too close, and keeps to open ground', () => {
    const p = make();
    run(p, 1, spawn.x, spawn.z);
    const b = p.birds.find(x => x.alive);
    const d0 = 2;
    const px = b.x + d0, pz = b.z;
    run(p, 2, px, pz, { threat: 4.5 });
    expect(Math.hypot(b.x - px, b.z - pz)).toBeGreaterThan(d0 + 2);
    run(p, 60, px, pz);
    for (const x of p.birds.filter(x => x.alive)) expect(free(x.x, x.z)).toBe(true);
  });

  it('lets a peacock fan his train and close it again', () => {
    const q = make();
    run(q, 1, spawn.x, spawn.z, { playing: false });
    const m = q.birds.find(x => x.alive && x.male);
    Object.assign(m, { state: 'display', timer: 3, called: false });
    run(q, 2, spawn.x, spawn.z, { playing: false });
    expect(m.fan).toBeGreaterThan(0.95);
    expect(q.mesh.fan.count).toBeGreaterThan(0);
    run(q, 3, spawn.x, spawn.z, { playing: false });
    expect(m.state).not.toBe('display');
  });

  it('calls through the audio when a peacock displays', () => {
    const calls = [];
    const q = make({ audio: { peacockCall: (x, y, z) => { calls.push([x, y, z]); return true; } }, rand: () => 0.01 });
    run(q, 1, spawn.x, spawn.z, { playing: false });
    const m = q.birds.find(x => x.alive && x.male);
    Object.assign(m, { state: 'display', timer: 5, called: false });
    run(q, 2, spawn.x, spawn.z, { playing: false });
    expect(calls.length).toBeGreaterThan(0);
  });
});
