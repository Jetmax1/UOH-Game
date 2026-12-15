// landmarks/index.js: the registry of hand-built landmarks. UoH: two kinds. LANDMARKS replace a map building (below);
// PLACES stand on a named point the bake writes into data.markers ({ x, z, yaw }, yaw facing into the campus) for
// landmarks that are not buildings (the Main Gate). A place's builder gets `at` instead of `building`.
// One builder file per landmark, keyed here by the id of
// the map building it replaces (OSM "w<way id>" / "r<relation id>", or "s<n>" in the offline sample). The extruded
// building with that id is skipped (buildings.js), its footprint still blocks the player, and the builder's merged
// mesh stands in its place. See README.md in this folder for the workflow and the budget.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { palette, paint, solidMaterial } from '../look.js';
import exampleTower from './example.js';
import igmLibrary from './igm-library.js';
import mainGate from './main-gate.js';

export const PLACES = {
  main_gate: mainGate,
};

export const LANDMARKS = {
  s4: exampleTower,     // "Tower" in data/sample.json (the toolkit's example)
  r5314109: igmLibrary, // Indira Gandhi Memorial Library
};

export function buildLandmarks(records, heightAt, markers = {}) {
  const material = solidMaterial(), group = new THREE.Group(), built = [];
  for (const [key, at] of Object.entries(markers)) {
    const build = PLACES[key];
    if (!build) continue;
    try {
      const obj = build({ THREE, at, heightAt, palette, paint, mergeGeometries, material });
      obj.name = `landmark:${key}`;
      group.add(obj);
      built.push(key);
    } catch (e) { console.warn(`landmark ${key} failed to build:`, e); }
  }
  for (const rec of records) {
    const build = LANDMARKS[rec.id];
    if (!build) continue;
    try {
      const obj = build({ THREE, building: rec, heightAt, palette, paint, mergeGeometries, material });
      obj.name = `landmark:${rec.id}`;
      group.add(obj);
      built.push(rec.id);
    } catch (e) { console.warn(`landmark ${rec.id} failed to build:`, e); } // a silent failure is easy to miss: check toolkit.info.landmarks
  }
  let triangles = 0, drawCalls = 0;
  group.traverse(o => { if (o.isMesh) { drawCalls++; const g = o.geometry; triangles += (g.index ? g.index.count : g.attributes.position.count) / 3; } });
  return { group, stats: { landmarks: built, drawCalls, triangles } };
}
