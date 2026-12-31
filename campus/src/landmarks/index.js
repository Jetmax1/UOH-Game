// landmarks/index.js: the registry of hand-built landmarks. UoH: two kinds. LANDMARKS replace a map building (below);
// PLACES stand on a named point the bake writes into data.markers ({ x, z, yaw }, yaw facing into the campus) for
// landmarks that are not buildings (the Main Gate). A place's builder gets `at` instead of `building`.
// One builder file per landmark, keyed here by the id of
// the map building it replaces (OSM "w<way id>" / "r<relation id>", "x-<name>" for a hand-traced one, or "s<n>" in
// the offline sample). The extruded
// building with that id is skipped (buildings.js), its footprint still blocks the player, and the builder's merged
// mesh stands in its place. See README.md in this folder for the workflow and the budget.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { inside, Grid } from '../geom.js';
import { palette, paint, solidMaterial } from '../look.js';
import exampleTower from './example.js';
import igmLibrary from './igm-library.js';
import mainGate from './main-gate.js';
import adminBuilding from './admin-building.js';
import dstAuditorium from './dst-auditorium.js';
import lifeSciences from './life-sciences.js';
import studentCanteen from './student-canteen.js';
import managementStudies from './management-studies.js';
import socialSciences from './social-sciences.js';
import snSchool from './sn-school.js';
import scisOld from './scis-old.js';
import scisNew from './scis-new.js';
import amphitheatre from './amphitheatre.js';
import studentsAmenitiesCentre from './students-amenities-centre.js';
import megalithicSite from './megalithic-site.js';

export const PLACES = {
  main_gate: mainGate,
  amphitheatre,          // the open-air theatre (a raised bowl you can walk into and climb)
  megalithic: megalithicSite, // the Megalithic Burial Site near the Main Gate (a standing stone in a fenced enclosure)
};

export const LANDMARKS = {
  s4: exampleTower,     // "Tower" in data/sample.json (the toolkit's example)
  r5314109: igmLibrary, // Indira Gandhi Memorial Library
  w356004092: adminBuilding, // Administrative Block
  w355996008: dstAuditorium, // Savitribai Phule DST Auditorium
  r11965602: lifeSciences,   // School of Life Sciences
  'x-canteen': studentCanteen, // Students' Centre canteen (hand-traced: tools/map3d/sources/local-edits.json)
  'x-scis-old': scisOld,       // School of Computer and Information Sciences, old building (hand-traced)
  'x-scis-new': scisNew,       // SCIS new building (hand-traced)
  r5363520: managementStudies, // School of Management Studies
  r6170913: socialSciences,    // School of Social Sciences
  w356021519: snSchool,        // Sarojini Naidu School of Arts and Communication
  w1511551521: studentsAmenitiesCentre, // Vivekananda Students Amenities Centre
};

export function buildLandmarks(records, heightAt, markers = {}) {
  const material = solidMaterial(), group = new THREE.Group(), built = [], clear = [], surfaces = [];
  for (const [key, at] of Object.entries(markers)) {
    const build = PLACES[key];
    if (!build) continue;
    try {
      const obj = build({ THREE, at, heightAt, palette, paint, mergeGeometries, material });
      obj.name = `landmark:${key}`;
      for (const ring of obj.userData.clear || []) clear.push(ring);
      if (obj.userData.surface) surfaces.push(obj.userData.surface); // UoH: ground you can stand on (the amphitheatre's seats)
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
      // the model's real roof edge, so rooftop name signs sit on it and not at the map's guessed height
      if (obj.userData.roof) rec.top = rec.base + obj.userData.roof;
      // ground the model covers outside the map outline (porches, steps): trees, plants and signs keep off it
      for (const ring of obj.userData.clear || []) clear.push(ring);
      group.add(obj);
      built.push(rec.id);
    } catch (e) { console.warn(`landmark ${rec.id} failed to build:`, e); } // a silent failure is easy to miss: check toolkit.info.landmarks
  }
  let triangles = 0, drawCalls = 0;
  group.traverse(o => { if (o.isMesh) { drawCalls++; const g = o.geometry; triangles += (g.index ? g.index.count : g.attributes.position.count) / 3; } });
  const surfaceAt = (x, z) => { let h = -Infinity; for (const f of surfaces) h = Math.max(h, f(x, z)); return h; };
  const near = new Grid(24); // the cleared outlines by place: asked for every tree, plant and rock
  for (const r of clear) { let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity; for (const [x, z] of r) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); } near.add([r], x0, z0, x1, z1); }
  return { group, clearAt: (x, z) => near.at(x, z).some(r => inside(r, x, z)), surfaceAt, stats: { landmarks: built, drawCalls, triangles } };
}
