// landmarks/igm-library.js: the Indira Gandhi Memorial (IGM) Library, OSM relation 5314109.
//
// Modelled from Wikimedia Commons ground photos (visual reference only; nothing traced or imported):
// "Indira Gandhi Memorial Library.jpg", "INDIRA GANDHI MEMORIAL LIBRARY UNIVERSITY OF HYDERABAD.jpg" and
// "IGM LIBRARY ENTRY.jpg" (Category:Indira Gandhi Memorial Library). What they show:
// - a two-storey body of white/cream plaster walls with round-arched upper windows in deep reveals and plain ground-
//   floor windows, broken by tall blue-grey granite-clad panels;
// - an entrance block in front: a tall portal with a big round arch through it, smaller arches either side, and a
//   long passage behind it with tall arched openings down its sides.
// The map footprint agrees: a 10 x 23 m tongue reaches north from the body toward the road. Here it is that arched
// entrance passage; the rest of the footprint (two courtyards included) is the body.
//
// Not modelled: the name lettering (text reads badly at a distance and the game names places itself), the flagpole,
// planting. Heights are estimates from the photos (storeys ~4.4 m); OSM has no height or levels for it.
// Budget: 1 draw call, ~10k triangles (toolkit limit 20k, 3 calls).
import { ringEdges, onEdge, extrude, cap, archWindow, rect, archedWall, clipRing, merge } from './kit.js';

const WHITE = '#ebece8', GRANITE = '#8c949c', TRIM = '#f2efe6', SHADE = '#a7a59e'; // SHADE: the passage inside, out of the sun
const STOREY = 4.4, BODY = 2 * STOREY + 1.2;   // two storeys and a parapet
const PORTAL = 13, PASSAGE = 9.5;              // entrance portal and passage heights

export default function igmLibrary({ THREE, building, palette, paint, mergeGeometries, material }) {
  const y0 = building.base, parts = [];
  const add = (geo, col) => parts.push(paint(geo, col));

  // the entrance tongue is the part of the outline north of the body's front wall
  const outer = building.rings[0];
  const tongue = outer.filter(([, z]) => z < -6);
  const tx0 = Math.min(...tongue.map(p => p[0])), tx1 = Math.max(...tongue.map(p => p[0]));
  const tz0 = Math.min(...tongue.map(p => p[1]));
  const front = -3.3; // the body's north wall: the outline is cut here, and the passage runs from the portal to it
  const body = [clipRing(outer, (x, z) => z - front), ...building.rings.slice(1)];

  // ---- body: plinth, walls, roof, bands, windows, granite panels
  add(extrude(body, y0 - 1, y0 + 0.6), palette.base);
  add(extrude(body, y0 + 0.6, y0 + BODY), WHITE);
  add(cap(body, y0 + BODY + 0.01), palette.roof);
  const edges = body.flatMap(ringEdges);
  edges.forEach((e, k) => {
    const lift = (k % 2) * 0.01; // corner overlaps at alternating heights, so no two top faces z-fight
    add(onEdge(new THREE.BoxGeometry(e.len + 0.3, 0.5, 0.3), e, e.len / 2, 0, y0 + BODY - 0.25 + lift), TRIM);           // parapet coping
    add(onEdge(new THREE.BoxGeometry(e.len + 0.2, 0.22, 0.22), e, e.len / 2, 0, y0 + STOREY + 0.1 + lift), TRIM);        // floor band
    if (e.len < 3.5) return;
    const nb = Math.max(1, Math.round(e.len / 4)), bay = e.len / nb;
    for (let i = 0; i < nb; i++) {
      const s = (i + 0.5) * bay;
      if (nb >= 5 && i % 4 === 1) { // a granite-clad panel: full height, a little proud of the wall
        add(onEdge(new THREE.BoxGeometry(Math.min(2.6, bay * 0.75), BODY - 0.9, 0.16), e, s, 0, y0 + 0.6 + (BODY - 0.9) / 2), GRANITE);
        continue;
      }
      add(onEdge(rect(1.5, 1.7, 1.1), e, s, 0.03, y0 + 0.6), palette.glass);                       // ground floor
      add(onEdge(archWindow(1.4, 2.4, 0), e, s, 0.03, y0 + STOREY + 1.0), palette.glass);           // arched upper window
      add(onEdge(new THREE.BoxGeometry(1.9, 0.12, 0.25), e, s, 0, y0 + STOREY + 0.94), TRIM);        // its sill
    }
  });

  // ---- entrance: a portal at the north end and an arched passage back to the body
  const w = tx1 - tx0, cx = (tx0 + tx1) / 2, depth = front - tz0, t = 0.9;
  // portal: tall central arch, a smaller arch each side (seen from the north, so it faces -z)
  const portal = archedWall(w + 1.2, PORTAL, 1.4, [
    { x: 0, r: w * 0.2, spring: 7.2 },
    { x: -w * 0.36, r: w * 0.11, spring: 3.4 }, { x: w * 0.36, r: w * 0.11, spring: 3.4 },
  ]);
  add(portal.rotateY(Math.PI).translate(cx, y0, tz0 + 1.4), WHITE);
  // its granite piers, framing the big arch
  for (const k of [-1, 1]) add(new THREE.BoxGeometry(w * 0.1, PORTAL - 1.6, 1.6).translate(cx + k * w * 0.27, y0 + (PORTAL - 1.6) / 2, tz0 + 0.7), GRANITE);
  add(new THREE.BoxGeometry(w + 1.6, 0.6, 1.8).translate(cx, y0 + PORTAL + 0.3, tz0 + 0.7), TRIM);   // coping
  // side walls: tall narrow arches down the passage
  const n = Math.max(3, Math.round((depth - 1.4) / 4.2)), span = (depth - 1.4) / n;
  for (const side of [-1, 1]) {
    const len = depth - 1.4;
    const wall = archedWall(len, PASSAGE, t, Array.from({ length: n }, (_, i) => ({ x: -len / 2 + (i + 0.5) * span, r: span * 0.3, spring: 5.6 })));
    // wall plane x across -> along z; its +z face outward (east for side 1, west for side -1)
    wall.translate(0, 0, -t / 2).rotateY(side * Math.PI / 2).translate(cx + side * (w / 2 - t / 2), y0, tz0 + 1.4 + len / 2);
    add(wall, WHITE);
  }
  add(new THREE.BoxGeometry(w, 0.5, depth - 1.4).translate(cx, y0 + PASSAGE - 0.25, tz0 + 1.4 + (depth - 1.4) / 2), SHADE);  // passage roof (seen from below)
  // the passage's inner wall faces, a few cm in from the side walls: in shadow, so the arches read from outside
  for (const side of [-1, 1]) add(new THREE.PlaneGeometry(depth - 1.4, PASSAGE - 0.5).rotateY(-side * Math.PI / 2).translate(cx + side * (w / 2 - t - 0.03), y0 + (PASSAGE - 0.5) / 2, tz0 + 1.4 + (depth - 1.4) / 2), SHADE);
  add(new THREE.PlaneGeometry(w - 2 * t, PASSAGE - 0.5).rotateY(Math.PI).translate(cx, y0 + (PASSAGE - 0.5) / 2, front - 0.02), SHADE);   // back wall
  add(new THREE.BoxGeometry(w + 0.4, 0.45, depth - 1.2).translate(cx, y0 + PASSAGE + 0.2, tz0 + 1.3 + (depth - 1.4) / 2), TRIM);
  add(new THREE.BoxGeometry(w - 2 * t, 0.12, depth).translate(cx, y0 + 0.02, tz0 + depth / 2), palette.paving);              // passage floor
  add(rect(w * 0.5, 3.2, 0).rotateY(Math.PI).translate(cx, y0 + 0.6, front - 0.05), palette.glass);                           // entrance doors at the back

  const mesh = new THREE.Mesh(merge(mergeGeometries, parts), material);
  mesh.userData.roof = BODY;
  return mesh;
}
