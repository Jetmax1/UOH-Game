// landmarks/social-sciences.js: the School of Social Sciences (OSM relation 6170913, "School of Social Sciences and
// Economics"), south of the main academic road.
//
// Modelled from one ground photo (visual reference only; nothing traced or imported): Wikimedia Commons "The School
// of Social Sciences, University of Hyderabad, Hyderabad, India.JPG" by Rr001 (CC BY-SA 3.0). What it shows:
// - three storeys of khaki textured panels inside a white concrete frame: white piers, a white slab edge at every
//   floor, windows as tall strips in the bays;
// - the entrance block standing a little proud of the rest, crowned by two curved vaults that rise above the roof;
// - in front of it a porch: a flat roof on four round white columns with a deep white fascia (the school's name is
//   lettered on it in the photo; we leave it blank), a railed balcony over it, steps and railed ramps up to the door;
// - the long wings running back to the left, behind an open sandy forecourt.
// The map outline: a west block (24 x 52 m) with two long wings running east round a courtyard. The photo's view
// (entrance block in front, the wings stepping back on the left) matches the short north face of the west block,
// facing the open ground towards the road on the north, so the entrance is put there. OSM's height (18.7 m) is more
// than the photo's three storeys, so the photo wins.
//
// Guessed: the back, side and courtyard walls (the same frame all round), the vaults' depth, the bay spacing.
// Not modelled: the lettering, the notice boards, the ramps' exact run, the AC units.
// Budget: 1 draw call.
import { ringEdges, onEdge, extrude, cap, rect, hump, merge } from './kit.js';

const KHAKI = '#bba878', WHITE = '#eeebe3', CREAM = '#e6dfcc', WIN = '#46505a', PLINTH = '#c4bcac', DOOR = '#2f2a26';
const FLOOR0 = 0.5, STOREY = 3.6, TOP = FLOOR0 + 3 * STOREY, PARAPET = 0.7, BAY = 4.2;
const FRONT_Z = -136.6;                                   // the north face of the west block
const TOWER_X0 = 286.0, TOWER_X1 = 297.4, TOWER_OUT = 0.8; // the entrance block, a little proud of the face
const PORCH_X = 285.6, PORCH_W = 13, PORCH_D = 5, PORCH_Y = 4.2;

export default function socialSciences({ THREE, building, palette, paint, mergeGeometries, material }) {
  const y0 = building.base, parts = [];
  const add = (geo, col) => parts.push(paint(geo, col));
  const rings = building.rings;
  // a part drawn facing +z, turned to face north (-z) and put at world (x, y, z)
  const north = (geo, x, y, z) => geo.rotateY(Math.PI).translate(x, y, z);
  const box = (w, h, d, x, y, z, col) => add(new THREE.BoxGeometry(w, h, d).translate(x, y0 + y, z), col);
  const atFront = (x, z) => x > PORCH_X - PORCH_W / 2 - 0.5 && x < TOWER_X1 + 0.5 && z < FRONT_Z + 1;

  // ---- body: plinth, khaki walls, roof
  add(extrude(rings, y0 - 1, y0 + FLOOR0), PLINTH);
  add(extrude(rings, y0 + FLOOR0, y0 + TOP), KHAKI);
  add(cap(rings, y0 + TOP + 0.01), palette.roof);

  // ---- the white frame on every wall: piers, a slab edge at each floor, parapet with coping, window strips
  rings.flatMap(ringEdges).forEach((e, k) => {
    const lift = (k % 2) * 0.01;
    add(onEdge(new THREE.BoxGeometry(e.len + 0.3, PARAPET, 0.3), e, e.len / 2, -0.1, y0 + TOP + PARAPET / 2 + lift), WHITE);
    add(onEdge(new THREE.BoxGeometry(e.len + 0.5, 0.2, 0.45), e, e.len / 2, 0, y0 + TOP + PARAPET + lift), WHITE);
    for (let f = 1; f <= 3; f++) add(onEdge(new THREE.BoxGeometry(e.len + 0.4, 0.24, 0.7), e, e.len / 2, 0.1, y0 + FLOOR0 + f * STOREY - 0.12 + lift), WHITE);
    if (e.len < 2) return;
    const n = Math.max(1, Math.round(e.len / BAY)), bay = e.len / n;
    for (let i = 0; i <= n; i++) {
      const s = Math.min(e.len - 0.25, Math.max(0.25, i * bay));
      add(onEdge(new THREE.BoxGeometry(0.5, TOP - FLOOR0, 0.35), e, s, 0.05, y0 + (TOP + FLOOR0) / 2), WHITE);
    }
    for (let i = 0; i < n; i++) {
      const s = (i + 0.5) * bay, x = e.a[0] + e.t[0] * s, z = e.a[1] + e.t[1] * s;
      if (atFront(x, z) || bay < 1.8) continue;
      const w = Math.min(bay - 1.4, 2.4);
      for (let f = 0; f < 3; f++) {
        add(onEdge(rect(w + 0.3, 2.0, 0), e, s, 0.03, y0 + FLOOR0 + f * STOREY + 0.75), WHITE);    // the strip's frame
        add(onEdge(rect(w, 1.75, 0), e, s, 0.05, y0 + FLOOR0 + f * STOREY + 0.85), WIN);
        add(onEdge(rect(0.06, 1.75, 0), e, s, 0.07, y0 + FLOOR0 + f * STOREY + 0.85), WHITE);       // mullion
      }
    }
  });

  // ---- the entrance block: proud of the face, khaki panels in a white frame, two curved vaults on top
  const tx = (TOWER_X0 + TOWER_X1) / 2, tw = TOWER_X1 - TOWER_X0, tz = FRONT_Z - TOWER_OUT / 2;
  box(tw, TOP - FLOOR0, TOWER_OUT + 0.2, tx, (TOP + FLOOR0) / 2, tz + 0.1, KHAKI);
  for (const x of [TOWER_X0 + 0.3, TOWER_X1 - 0.3]) box(0.6, TOP - FLOOR0 + PARAPET, TOWER_OUT + 0.4, x, (TOP + FLOOR0 + PARAPET) / 2, tz, WHITE);
  for (let f = 1; f <= 3; f++) box(tw + 0.2, 0.3, TOWER_OUT + 0.8, tx, FLOOR0 + f * STOREY - 0.15, tz - 0.1, WHITE);
  const zt = FRONT_Z - TOWER_OUT;
  for (let f = 0; f < 3; f++) {                                                         // the narrow window column
    add(north(rect(1.1, 2.6, 0), TOWER_X1 - 1.4, y0 + FLOOR0 + f * STOREY + 0.5, zt - 0.03), WHITE);
    add(north(rect(0.8, 2.3, 0), TOWER_X1 - 1.4, y0 + FLOOR0 + f * STOREY + 0.65, zt - 0.05), WIN);
  }
  add(north(rect(tw - 3.4, 0.7, 0), tx - 0.6, y0 + TOP - 1.15, zt - 0.03), WIN);         // louvred band under the roof
  for (let x = TOWER_X0 + 1.6; x < TOWER_X1 - 2.6; x += 0.45) add(north(rect(0.08, 0.7, 0), x, y0 + TOP - 1.15, zt - 0.05), WHITE);
  const VW = tw / 2 - 0.2, VD = 7;
  for (const cx of [TOWER_X0 + tw / 4, TOWER_X1 - tw / 4]) {                            // the vaults
    add(north(hump(VW, 2.1, VD, 12), cx, y0 + TOP + PARAPET, zt + VD), CREAM);
    add(north(hump(VW + 0.35, 2.3, 0.3, 12), cx, y0 + TOP + PARAPET - 0.05, zt + 0.15), WHITE);
  }

  // ---- the porch: flat roof on four round columns, a deep blank fascia, a railed balcony, steps, door
  const zf = zt - PORCH_D, pz = (zt + zf) / 2;
  box(PORCH_W, 0.35, PORCH_D, PORCH_X, FLOOR0 + PORCH_Y, pz, WHITE);                                           // roof slab
  box(PORCH_W + 0.2, 1.5, 0.35, PORCH_X, FLOOR0 + PORCH_Y - 0.25, zf, WHITE);                                    // fascia
  for (const k of [-1, 1]) box(0.35, 1.5, PORCH_D, PORCH_X + k * (PORCH_W / 2), FLOOR0 + PORCH_Y - 0.25, pz, WHITE);
  for (const dx of [-5.4, -1.7, 1.7, 5.4]) add(new THREE.CylinderGeometry(0.3, 0.3, PORCH_Y - 0.5, 10).translate(PORCH_X + dx, y0 + FLOOR0 + (PORCH_Y - 0.5) / 2, zf + 0.6), WHITE);
  for (let i = 0; i <= 22; i++) box(0.06, 1.0, 0.06, PORCH_X - PORCH_W / 2 + 0.4 + i * (PORCH_W - 0.8) / 22, FLOOR0 + PORCH_Y + 1.0, zf + 0.5, '#d8d6d0'); // railing
  box(PORCH_W - 0.6, 0.08, 0.08, PORCH_X, FLOOR0 + PORCH_Y + 1.5, zf + 0.5, '#d8d6d0');
  box(PORCH_W, FLOOR0 + 1.5, PORCH_D, PORCH_X, (FLOOR0 - 1.5) / 2, pz, PLINTH);                                   // porch floor (down into the slope)
  for (let i = 1; i <= 3; i++) box(6, FLOOR0 * (4 - i) / 4 + 1.5, 0.4, PORCH_X, (FLOOR0 * (4 - i) / 4 - 1.5) / 2, zf - 0.4 * i + 0.2, PLINTH);
  add(north(rect(3.2, 2.9, 0), PORCH_X - 0.4, y0 + FLOOR0, FRONT_Z - 0.05), DOOR);                              // doorway
  for (const dx of [-4.6, 3.6]) add(north(rect(2.6, 1.8, 0), PORCH_X + dx, y0 + FLOOR0 + 0.9, FRONT_Z - 0.05), WIN); // grilled windows
  for (const k of [-1, 1]) {                                                                                     // ramp rails
    for (let i = 0; i < 6; i++) box(0.05, 0.9, 0.05, PORCH_X + k * (PORCH_W / 2 + 0.2 + i * 0.9), 0.45 + FLOOR0 * (1 - i / 6), zf + 0.4, '#d8d6d0');
    box(5.2, 0.06, 0.06, PORCH_X + k * (PORCH_W / 2 + 2.45), 0.9 + FLOOR0 / 2, zf + 0.4, '#d8d6d0');
  }

  const mesh = new THREE.Mesh(merge(mergeGeometries, parts), material);
  mesh.userData.roof = TOP + PARAPET;
  const cx0 = PORCH_X - PORCH_W / 2 - 5.5, cx1 = PORCH_X + PORCH_W / 2 + 5.5, cz = zf - 1.8; // porch, steps and ramps
  mesh.userData.clear = [[[cx0, cz], [cx1, cz], [cx1, FRONT_Z], [cx0, FRONT_Z]]];
  return mesh;
}
