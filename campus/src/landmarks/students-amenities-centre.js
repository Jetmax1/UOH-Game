// landmarks/students-amenities-centre.js: the Vivekananda Students Amenities Centre (OSM way 1511551521), beside
// the Amphitheatre.
//
// What the owner's photos show (July 2025 and July 2022; looked at, nothing traced or imported):
// - two storeys of cream-beige render, with brown panels between the window bands and dark glazing;
// - at the front, facing the plaza and the amphitheatre: a broad straight stair up to the first-floor entrance, with
//   steel railings, and beside it a projecting single-storey block with a name band over a long window (the name is
//   left blank, as everywhere in the game);
// - a paved path in red and grey pavers between lawns and low hedges up to the stair; a blue sheet structure on the
//   roof.
// The outline is OSM's (a stepped shape about 33 x 53 m). Which side is the front is chosen as the long edge facing
// most toward the west-south-west, the plaza's side in the top view (not traced). OSM's 13.7 m is more than the two
// storeys in the photos, so the photos win (about 8 m).
// Budget: 1 draw call.
import { ringEdges, onEdge, extrude, cap, rect, merge } from './kit.js';

const H = 7.8, FLOOR = 3.9, PARAPET = 0.6;
const RENDER = '#e2cfab', RENDER_DK = '#cdb791', PANEL = '#8b5d3d', GLASS = '#3e4852', FRAME = '#e9e2d4';
const STEP = '#8d9295', RAIL = '#c4c7c9', PAVER = '#b57a65', PAVER2 = '#9d9a92', LAWN = '#7f9a4c', HEDGE = '#4f7236', BLUE = '#3f6fae';

export default function studentsAmenitiesCentre({ THREE, building, palette, paint, mergeGeometries, material }) {
  const y0 = building.base, parts = [], clear = [];
  const add = (geo, col) => { parts.push(paint(geo, col)); return geo; };
  const rings = building.rings, edges = ringEdges(rings[0]);

  add(extrude(rings, y0 - 1.5, y0 + H), RENDER);
  add(cap(rings, y0 + H + 0.02), palette.roof);
  // the front: the longest edge facing west-south-west
  const want = [-0.88, 0.47];
  const front = edges.filter(e => e.len >= 8).sort((a, b) => (b.n[0] * want[0] + b.n[1] * want[1]) * Math.min(1, b.len / 15) - (a.n[0] * want[0] + a.n[1] * want[1]) * Math.min(1, a.len / 15))[0];

  edges.forEach(e => {
    add(onEdge(new THREE.BoxGeometry(e.len + 0.2, PARAPET, 0.25), e, e.len / 2, -0.1, y0 + H + PARAPET / 2), RENDER);
    add(onEdge(new THREE.BoxGeometry(e.len + 0.3, 0.12, 0.4), e, e.len / 2, 0, y0 + H + PARAPET), RENDER_DK);
    add(onEdge(rect(e.len, 0.5, 0), e, e.len / 2, 0.02, y0), RENDER_DK); // plinth
    if (e.len < 4) return;
    const n = Math.max(1, Math.floor(e.len / 4.2));
    for (let i = 0; i < n; i++) {
      const s = (i + 0.5) * (e.len / n);
      if (e === front && Math.abs(s - e.len * 0.62) < 5) continue; // leave the stair's bay clear
      for (const fy of [0.9, FLOOR + 0.9]) {
        add(onEdge(rect(2.6, 1.7, 0), e, s, 0.05, y0 + fy), FRAME);
        add(onEdge(rect(2.3, 1.45, 0), e, s, 0.07, y0 + fy + 0.12), GLASS);
      }
      if ((i % 2) === 0) add(onEdge(rect(2.6, 1.1, 0), e, s, 0.05, y0 + 2.75), PANEL); // brown spandrel panels
    }
  });

  // ---- the front stair to the first floor, its railings, the landing and the entrance
  const sAt = front.len * 0.62, W = 4.2, steps = Math.round(FLOOR / 0.18), run = 0.3;
  add(onEdge(new THREE.BoxGeometry(W + 1, 0.3, 2.2), front, sAt, 1.1, y0 + FLOOR - 0.3), STEP);        // landing
  for (let k = 0; k < steps; k++) {
    const h = FLOOR - 0.3 - k * 0.18;
    add(onEdge(new THREE.BoxGeometry(W, h, run).translate(0, h / 2, 0), front, sAt, 2.2 + k * run + run / 2, y0), k % 2 ? STEP : '#979c9e');
  }
  const L = 2.2 + steps * run;
  for (const dx of [-W / 2, W / 2]) {
    const g = new THREE.CylinderGeometry(0.03, 0.03, Math.hypot(steps * run, FLOOR), 5).rotateX(Math.atan2(-steps * run, FLOOR)); // rising toward the wall
    add(onEdge(g.translate(dx, 0, 0), front, sAt, 2.2 + steps * run / 2, y0 + FLOOR / 2 + 0.95), RAIL);
    add(onEdge(new THREE.BoxGeometry(0.15, FLOOR, 0.15).translate(dx, FLOOR / 2, 0), front, sAt, 2.3, y0), RENDER_DK);
  }
  add(onEdge(rect(3.2, 2.6, 0), front, sAt, 0.06, y0 + FLOOR), GLASS);                                  // the entrance
  add(onEdge(new THREE.BoxGeometry(W + 2, 0.25, 2.4), front, sAt, 1.2, y0 + FLOOR + 3), RENDER_DK);     // its canopy

  // ---- the projecting block beside the stair: a long window under a blank name band
  const bAt = Math.max(4, sAt - 7.5);
  add(onEdge(new THREE.BoxGeometry(6.5, 4.4, 3).translate(0, 2.2, 0), front, bAt, 1.5, y0), RENDER);
  add(onEdge(rect(6.5, 0.9, 0), front, bAt, 3.02, y0 + 3.1), RENDER_DK);                              // name band, blank
  add(onEdge(rect(5.6, 1.6, 0), front, bAt, 3.02, y0 + 1.0), GLASS);
  add(onEdge(rect(5.6, 0.7, 0), front, bAt, 3.03, y0 + 2.35), PANEL);

  // ---- the paved path, lawns and hedges in front of the stair; a blue sheet structure on the roof
  add(onEdge(new THREE.BoxGeometry(W + 0.6, 0.06, 14).translate(0, 0.03, 0), front, sAt, L + 7, y0), PAVER);
  add(onEdge(new THREE.BoxGeometry(0.5, 0.07, 14).translate(0, 0.035, 0), front, sAt - W / 2 - 0.1, L + 7, y0), PAVER2);
  add(onEdge(new THREE.BoxGeometry(0.5, 0.07, 14).translate(0, 0.035, 0), front, sAt + W / 2 + 0.1, L + 7, y0), PAVER2);
  for (const side of [-1, 1]) {
    add(onEdge(new THREE.BoxGeometry(6, 0.05, 14).translate(0, 0.025, 0), front, sAt + side * (W / 2 + 3.4), L + 7, y0), LAWN);
    add(onEdge(new THREE.BoxGeometry(0.6, 0.6, 13).translate(0, 0.3, 0), front, sAt + side * (W / 2 + 0.75), L + 7, y0), HEDGE);
  }
  const roofEdge = edges.sort((a, b) => b.len - a.len)[0];
  add(onEdge(new THREE.BoxGeometry(8, 1.6, 5).translate(0, 0.8, 0), roofEdge, roofEdge.len / 2, -5, y0 + H), BLUE);

  // ground the stair and path cover, outside the outline: keep trees and signs off it
  const q = (s0, s1, o0, o1) => [[s0, o0], [s1, o0], [s1, o1], [s0, o1]].map(([s, o]) => [front.a[0] + front.t[0] * s + front.n[0] * o, front.a[1] + front.t[1] * s + front.n[1] * o]);
  clear.push(q(sAt - 9, sAt + W / 2 + 7, 0, L + 14));
  const mesh = new THREE.Mesh(merge(mergeGeometries, parts), material);
  mesh.userData.roof = H + PARAPET;
  mesh.userData.clear = clear;
  return mesh;
}
