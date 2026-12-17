// Getting somewhere (campus/src/routes.js) and the tips that send the player (campus/src/tips.js), on the real map.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { makeHeightField } from '../campus/src/terrain.js';
import { buildBuildings } from '../campus/src/buildings.js';
import { buildRocks } from '../campus/src/rocks.js';
import { planLakes, steepestBank } from '../campus/src/water.js';
import { startPoints } from '../campus/src/starts.js';
import { buildGraph, route, planGoals, turnsOf, clearLeg } from '../campus/src/routes.js';
import { TIPS, NEXT, loadTipState, relativeDir } from '../campus/src/tips.js';
import { inside } from '../campus/src/geom.js';

const data = JSON.parse(readFileSync(new URL('../campus/public/data/uoh_campus.json', import.meta.url), 'utf8'));
const lakes = planLakes(data, makeHeightField(data.terrain).heightAt), { heightAt } = makeHeightField(data.terrain, lakes.carve);
const buildings = buildBuildings(data, heightAt, new Set());
const buffalo = lakes.lakes.find(l => l.name === 'Buffalo Lake');
const rocks = buildRocks(data, heightAt, buildings, { blocked: () => false }, { lakes, cliffs: [steepestBank(buffalo, heightAt)] });
const inB = (x, z) => buildings.grid.at(x, z).some(b => inside(b.rings, x, z));
const clear = (x, z) => !inB(x, z) && !rocks.occupied(x, z, 1.1) && !lakes.lakeAt(x, z);
const ground = (x, z) => Math.max(heightAt(x, z), rocks.surfaceAt(x, z));
const graph = buildGraph(data);
const igm = startPoints(data).find(s => s.key === 'igm');
const goals = planGoals({ data, graph, lakes, heightAt, clear, ground, lookouts: rocks.lookouts, from: [igm.x, igm.z] });

describe('routes', () => {
  it('joins every road and path into one network', () => {
    expect(graph.nodes.length).toBeGreaterThan(2000);
    expect(graph.list.length).toBeGreaterThan(2000);
  });

  it('finds a way from the library to Buffalo Lake along it, a few minutes long', () => {
    const g = goals.buffalo_lake, r = route(graph, igm.x, igm.z, g.x, g.z);
    expect(r.pts[0]).toEqual([igm.x, igm.z]);
    expect(r.pts.at(-1)).toEqual([g.x, g.z]);
    expect(r.length).toBeGreaterThan(300);
    expect(r.length).toBeLessThan(1500); // about two minutes by bicycle
    expect(turnsOf(graph, r.pts).length).toBeGreaterThan(1);
  });

  it('ends the lake trip on the bank, by open water, after a clear walk from the path', () => {
    const g = goals.buffalo_lake, j = graph.attach(g.x, g.z);
    expect(lakes.lakeAt(g.x, g.z)).toBeNull();
    expect(Math.hypot(g.x - g.shore[0], g.z - g.shore[1])).toBeLessThan(5); // within reach of discovery (14 m)
    expect(g.view).toBeGreaterThanOrEqual(60);
    expect(clearLeg(j.x, j.z, g.x, g.z, { clear, heightAt, ground })).toBe(true); // no boulders on the way to the water
  });

  it('plans the history outing: the Administration Building, then the Megalithic Burial Site', () => {
    expect(goals.admin).toBeTruthy();
    expect(goals.megalithic).toBeTruthy();
    const admin = data.places.find(p => p.key === 'administration_building');
    expect(Math.hypot(goals.admin.x - admin.x, goals.admin.z - admin.z)).toBeLessThan(120);
    expect(NEXT.administration_building).toBe('megalithic');
  });

  it('offers the cliff after the lake only when it is a short trip from there', () => {
    if (goals.cliff) expect(goals.cliff.route).toBeLessThanOrEqual(1000);
  });
});

describe('tips', () => {
  it('names a place in the book for every place tip', () => {
    for (const [k, t] of Object.entries(TIPS)) if (t.place) expect(data.places.some(p => p.key === t.place), k).toBe(true);
  });

  it('keeps heard tips and the pin on the device, ignoring anything unknown', () => {
    const store = { getItem: () => JSON.stringify({ heard: ['buffalo_lake', 'nope'], pinned: 'nope' }) };
    expect(loadTipState(store)).toEqual({ heard: ['buffalo_lake'], pinned: null });
  });

  it('says which way a place lies from where the player looks', () => {
    // looking north (yaw 0): east is to the right, south behind
    expect(relativeDir(10, 0, 0).word).toBe('right');
    expect(relativeDir(0, 10, 0).word).toBe('behind');
    expect(relativeDir(0, -10, 0).word).toBe('ahead');
  });
});
