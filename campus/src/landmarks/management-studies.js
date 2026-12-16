// landmarks/management-studies.js: the School of Management Studies (OSM relation 5363520), north of the main
// academic road.
//
// Modelled from one ground photo (visual reference only; nothing traced or imported): Wikimedia Commons "School of
// Management, University of Hyderabad, Hyderabad, India.jpg" by Rr001 (CC BY-SA 3.0). What it shows:
// - two storeys of buff cream wall with a thin white band at the first floor and a white cornice;
// - small round-topped windows, each in a white surround, set in a steady rhythm;
// - by the entrance, bays whose parapet rises in a low curve, with terracotta arches drawn round the windows;
// - a tall porch of square buff pillars carrying a deep frieze, a big round arch cut into it (the school's name runs
//   round that arch in the photo; we leave it blank), open below.
// The map outline: a block about 47 x 61 m round one long courtyard, with a small round bump on the north face of
// its eastern part: the porch, facing the open ground towards the road on the north. OSM's height (15.9 m) is more
// than the photo's two storeys, so the photo wins.
//
// Guessed: the courtyard walls (same windows), the back and side walls (only the front is photographed), the porch's
// depth, how many curved bays there are. Not modelled: the lettering and roundel on the porch, the round garden and
// railing in front, the AC units.
// Budget: 1 draw call.
import { ringEdges, onEdge, extrude, cap, rect, archWindow, archedWall, hump, merge } from './kit.js';

const WALL = '#e8dcc0', WHITE = '#f3eee2', TERRA = '#c47a55', BUFF = '#d8c29a', WIN = '#4b5561', PLINTH = '#c9bca2';
const FLOOR0 = 0.4, STOREY = 3.6, TOP = 8.0, PARAPET = 0.7;
const CURVED = [[264.0, -10.1, 3.6], [276.5, -9.0, 3.4]]; // the curved bays either side of the porch: centre x, wall z, width
const PORCH_X = 269.1, WALL_Z = -10, PORCH_W = 8.6, PORCH_D = 7, PORCH_TOP = 9.8;

/** A ring-shaped arch band (inner radius r0, outer r1) from the springing line y = 0 up, facing +z, depth d. */
function archBand(THREE, r0, r1, d, seg = 16) {
  const s = new THREE.Shape();
  s.moveTo(r1, 0);
  for (let i = 0; i <= seg; i++) { const a = (i / seg) * Math.PI; s.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); }
  s.lineTo(-r0, 0);
  for (let i = seg; i >= 0; i--) { const a = (i / seg) * Math.PI; s.lineTo(Math.cos(a) * r0, Math.sin(a) * r0); }
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 1 });
}

export default function managementStudies({ THREE, building, palette, paint, mergeGeometries, material }) {
  const y0 = building.base, parts = [];
  const add = (geo, col) => parts.push(paint(geo, col));
  // the small round bump on the north face is where the porch stands: the walls run straight past it
  const inPorch = (x, z) => Math.abs(x - PORCH_X) < PORCH_W / 2 + 0.6 && z < WALL_Z + 2 && z > WALL_Z - PORCH_D - 3;
  const outer = building.rings[0].filter(([x, z]) => !(Math.abs(x - PORCH_X) < 3.4 && z < WALL_Z - 2.5));
  const rings = [outer, ...building.rings.slice(1)];
  // a part drawn facing +z, turned to face north (-z) and put at world (x, y, z)
  const north = (geo, x, y, z) => geo.rotateY(Math.PI).translate(x, y, z);

  // ---- body: plinth, walls, roof
  add(extrude(rings, y0 - 1, y0 + FLOOR0), PLINTH);
  add(extrude(rings, y0 + FLOOR0, y0 + TOP), WALL);
  add(cap(rings, y0 + TOP + 0.01), palette.roof);

  // ---- every wall: parapet and cornice, the first-floor band, round-topped windows in white surrounds
  rings.flatMap(ringEdges).forEach((e, k) => {
    const lift = (k % 2) * 0.01;
    add(onEdge(new THREE.BoxGeometry(e.len + 0.3, PARAPET, 0.3), e, e.len / 2, -0.1, y0 + TOP + PARAPET / 2 + lift), WALL);     // parapet
    add(onEdge(new THREE.BoxGeometry(e.len + 0.5, 0.18, 0.5), e, e.len / 2, 0, y0 + TOP + PARAPET + 0.05 + lift), WHITE);       // coping
    add(onEdge(new THREE.BoxGeometry(e.len + 0.4, 0.3, 0.4), e, e.len / 2, 0, y0 + TOP - 0.15 + lift), WHITE);                   // cornice
    add(onEdge(new THREE.BoxGeometry(e.len + 0.3, 0.16, 0.3), e, e.len / 2, 0, y0 + FLOOR0 + STOREY + 0.05 + lift), WHITE);      // floor band
    if (e.len < 2.5) return;
    const n = Math.max(1, Math.floor((e.len - 0.8) / 3.2)), step = e.len / n;
    for (let i = 0; i < n; i++) {
      const s = (i + 0.5) * step, x = e.a[0] + e.t[0] * s, z = e.a[1] + e.t[1] * s;
      if (inPorch(x, z)) continue;
      const curved = CURVED.some(([cx, cz, w]) => Math.abs(x - cx) < w / 2 && Math.abs(z - cz) < 1);
      for (let f = 0; f < 2; f++) {
        const y = y0 + FLOOR0 + f * STOREY + 0.95;
        add(onEdge(archWindow(1.4, 2.1, 0, 6), e, s, 0.03, y - 0.15), WHITE);
        add(onEdge(archWindow(1.0, 1.8, 0, 6), e, s, 0.05, y), WIN);
        if (curved) add(onEdge(archBand(THREE, 0.72, 0.98, 0.06, 10), e, s, 0.03, y + 1.25), TERRA);   // terracotta arch
      }
    }
  });

  // ---- the curved bays either side of the porch: the parapet rises in a low curve, terracotta arches on the wall
  for (const [x, z, w] of CURVED) {
    add(north(hump(w, 1.1, 0.3), x, y0 + TOP + PARAPET, z + 0.15), WALL);
    add(north(hump(w + 0.3, 1.3, 0.25), x, y0 + TOP + PARAPET, z + 0.15), WHITE);                         // its white rim
  }

  // ---- the porch: four square buff pillars, a deep frieze with a big round arch cut into it, a flat roof
  const zf = WALL_Z - PORCH_D, H = PORCH_TOP - FLOOR0;
  for (const dx of [-1, 1]) for (const z of [zf + 0.45, WALL_Z - 0.6]) {
    add(new THREE.BoxGeometry(0.9, H, 0.9).translate(PORCH_X + dx * (PORCH_W / 2 - 0.45), y0 + FLOOR0 + H / 2, z), BUFF);
  }
  const FR0 = 4.4;                                                                    // frieze bottom, above the floor line
  const front = archedWall(PORCH_W - 1.8, PORCH_TOP - FR0 - FLOOR0, 0.6, [{ x: 0, r: 2.5, spring: 1.6 }]);
  add(north(front, PORCH_X, y0 + FLOOR0 + FR0, zf + 0.6), BUFF);
  add(north(archBand(THREE, 2.5, 3.05, 0.12), PORCH_X, y0 + FLOOR0 + FR0 + 1.6, zf - 0.05), TERRA); // the (blank) name band
  for (const dx of [-1, 1]) {                                                         // the frieze on the sides
    add(new THREE.BoxGeometry(0.6, PORCH_TOP - FR0 - FLOOR0, PORCH_D - 0.9).translate(PORCH_X + dx * (PORCH_W / 2 - 0.3), y0 + (PORCH_TOP + FR0 + FLOOR0) / 2, WALL_Z - PORCH_D / 2), BUFF);
  }
  add(new THREE.BoxGeometry(PORCH_W + 0.6, 0.45, PORCH_D + 0.6).translate(PORCH_X, y0 + PORCH_TOP + 0.2, WALL_Z - PORCH_D / 2), WHITE);
  add(new THREE.BoxGeometry(PORCH_W - 1.2, 0.05, PORCH_D - 0.6).translate(PORCH_X, y0 + PORCH_TOP - 0.03, WALL_Z - PORCH_D / 2), '#cdbf9f'); // ceiling
  add(new THREE.BoxGeometry(PORCH_W, FLOOR0 + 0.3, PORCH_D).translate(PORCH_X, y0 + (FLOOR0 - 0.3) / 2, WALL_Z - PORCH_D / 2), PLINTH);
  for (let i = 1; i <= 2; i++) add(new THREE.BoxGeometry(PORCH_W - 2, FLOOR0 * (3 - i) / 3 + 0.3, 0.6).translate(PORCH_X, y0 + (FLOOR0 * (3 - i) / 3 - 0.3) / 2, zf - 0.3 * (2 * i - 1)), PLINTH);
  // behind it: the doorway under a terracotta arch, and an arched window above
  add(north(archWindow(3.0, 3.6, 0, 10), PORCH_X, y0 + FLOOR0, WALL_Z - 0.04), TERRA);
  add(north(archWindow(2.3, 3.1, 0, 10), PORCH_X, y0 + FLOOR0, WALL_Z - 0.07), '#5a4634');
  add(north(archWindow(2.0, 2.4, 0, 8), PORCH_X, y0 + FLOOR0 + STOREY + 0.7, WALL_Z - 0.04), WHITE);
  add(north(archWindow(1.6, 2.1, 0, 8), PORCH_X, y0 + FLOOR0 + STOREY + 0.85, WALL_Z - 0.07), WIN);
  for (const dx of [-2.6, 2.6]) add(north(rect(1.4, 0.9, 0), PORCH_X + dx, y0 + FLOOR0 + 1.3, WALL_Z - 0.05), '#e4e0d2'); // notice boards

  const mesh = new THREE.Mesh(merge(mergeGeometries, parts), material);
  mesh.userData.roof = TOP + PARAPET;
  const cx0 = PORCH_X - PORCH_W / 2 - 0.6, cx1 = PORCH_X + PORCH_W / 2 + 0.6, cz = WALL_Z - PORCH_D - 1.8; // porch and steps
  mesh.userData.clear = [[[cx0, cz], [cx1, cz], [cx1, WALL_Z], [cx0, WALL_Z]]];
  return mesh;
}
