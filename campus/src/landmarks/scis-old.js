// landmarks/scis-old.js: the School of Computer and Information Sciences, old building (hand-traced "x-scis-old").
//
// Outline: traced from a Google Maps screenshot supplied by the project owner, used at the owner's instruction (see
// tools/map3d/sources/local-edits.json). OSM tags this footprint "Student Canteen" (relation 5363521).
// Look: from Google Maps photos the owner supplied (Street View, and a visitor photo of Feb 2025), looked at only:
// nothing traced or imported. What they show:
// - ONE storey wings with a flat roof and a plain parapet, painted pale blue (white in older photos), brown window
//   frames, solar panels on the roof;
// - the entrance: a tall round-topped white arch frame, fully glazed with a fan of mullions over a grille door and a
//   transom; a terracotta barrel vault runs back from behind the arch; plain white blocks stand either side.
// The entrance is put in the middle of the long south wall, facing the loop road (the photos show a road and a wide
// paved approach in front; the map shows the loop road passing the south side).
// Guessed: window spacing, the vault's length, the side blocks' sizes, the panel rows. Not modelled: the name board
// (left blank on purpose), posters, AC units, the courtyard planting. Budget: 1 draw call.
import { ringEdges, onEdge, extrude, cap, rect, edgeQuad, merge } from './kit.js';

const WALL = '#a9c6df', WHITE = '#eef0ee', FRAME = '#6e4a32', VAULT = '#b4553c', GRILLE = '#5b6168', PANEL = '#34506e';
const FLOOR0 = 0.3, H = 4.2, PARAPET = 0.5;
const ARCH_W = 5.6, ARCH_R = 2.8, ARCH_SPRING = 5.6, ARCH_D = 1.2;    // outer frame: 8.4 m to the crown
const GLASS_W = 4.0;

/** The entrance wall: the longest wall facing the loop road (south, +z). */
export function scisEntrance(rings) {
  return ringEdges(rings[0]).filter(e => e.n[1] > 0.8).reduce((m, e) => (e.len > m.len ? e : m));
}

export default function scisOld({ THREE, building, palette, paint, mergeGeometries, material }) {
  const y0 = building.base, parts = [], rings = building.rings;
  const add = (geo, col) => parts.push(paint(geo, col));
  const front = scisEntrance(rings), mid = front.len / 2;

  // ---- body: one storey, flat roof, parapet
  add(extrude(rings, y0 - 1, y0 + FLOOR0), palette.base);
  add(extrude(rings, y0 + FLOOR0, y0 + H), WALL);
  add(cap(rings, y0 + H + 0.01), palette.roof);
  rings.flatMap(ringEdges).forEach((e, k) => {
    const lift = (k % 2) * 0.01;
    add(onEdge(new THREE.BoxGeometry(e.len + 0.2, PARAPET, 0.22), e, e.len / 2, -0.1, y0 + H + PARAPET / 2 + lift), WALL);
    add(onEdge(new THREE.BoxGeometry(e.len + 0.3, 0.08, 0.3), e, e.len / 2, -0.1, y0 + H + PARAPET + lift), WHITE);   // coping
    if (e.len < 3) return;
    const n = Math.max(1, Math.round(e.len / 3.4)), bay = e.len / n;
    for (let i = 0; i < n; i++) {
      const s = (i + 0.5) * bay;
      if (e === front && Math.abs(s - mid) < ARCH_W / 2 + 3) continue;                                     // the entrance
      add(onEdge(rect(1.6, 1.5, 0), e, s, 0.04, y0 + FLOOR0 + 1.0), FRAME);
      add(onEdge(rect(1.36, 1.26, 0), e, s, 0.05, y0 + FLOOR0 + 1.12), palette.glass);
      add(onEdge(rect(0.06, 1.26, 0), e, s, 0.06, y0 + FLOOR0 + 1.12), FRAME);                              // the mullion
    }
  });

  // ---- the entrance arch: a white round-topped frame standing proud of the wall
  const outer = new THREE.Shape(), inner = new THREE.Path(), ro = ARCH_W / 2, ri = GLASS_W / 2;
  outer.moveTo(-ro, 0); outer.lineTo(ro, 0); outer.lineTo(ro, ARCH_SPRING);
  for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI; outer.lineTo(Math.cos(a) * ro, ARCH_SPRING + Math.sin(a) * ARCH_R); }
  outer.closePath();
  inner.moveTo(-ri, 0.01); inner.lineTo(ri, 0.01); inner.lineTo(ri, ARCH_SPRING);
  for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI; inner.lineTo(Math.cos(a) * ri, ARCH_SPRING + Math.sin(a) * ri); }
  inner.closePath(); outer.holes.push(inner);
  add(onEdge(new THREE.ExtrudeGeometry(outer, { depth: ARCH_D, bevelEnabled: false, curveSegments: 1 }), front, mid, 0, y0), WHITE);
  // the glazing set back in the frame, its fan of mullions, the transom band and the grille door
  const back = 0.35, gy = y0 + FLOOR0;
  const glass = new THREE.Shape(); glass.moveTo(-ri, 0); glass.lineTo(ri, 0); glass.lineTo(ri, ARCH_SPRING - FLOOR0);
  for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI; glass.lineTo(Math.cos(a) * ri, ARCH_SPRING - FLOOR0 + Math.sin(a) * ri); }
  add(onEdge(new THREE.ShapeGeometry(glass), front, mid, back, gy), palette.glass);
  const fanY = ARCH_SPRING - FLOOR0;
  for (let i = 1; i < 6; i++) {                                                                             // radial bars
    const a = (i / 6) * Math.PI, bar = new THREE.BoxGeometry(0.07, ri, 0.06).translate(0, ri / 2, 0).rotateZ(a - Math.PI / 2);
    add(onEdge(bar, front, mid, back + 0.04, gy + fanY), WHITE);
  }
  for (const r of [ri * 0.45, ri * 0.8]) {                                                                  // arcs of the fan
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * Math.PI, seg = (Math.PI / 8) * r;
      const g = new THREE.BoxGeometry(seg, 0.07, 0.06).rotateZ(a - Math.PI / 2).translate(Math.cos(a) * r, Math.sin(a) * r, 0);
      add(onEdge(g, front, mid, back + 0.04, gy + fanY), WHITE);
    }
  }
  for (const y of [fanY, 3.2, 2.7]) add(onEdge(new THREE.BoxGeometry(GLASS_W, 0.1, 0.08), front, mid, back + 0.04, gy + y), WHITE);
  for (const x of [-1.3, -0.65, 0.65, 1.3]) add(onEdge(new THREE.BoxGeometry(0.07, fanY - 2.7, 0.06), front, mid - x, back + 0.04, gy + 2.7), WHITE);
  add(onEdge(rect(2.1, 2.6, 0), front, mid, back + 0.05, gy), GRILLE);                                    // grille door
  add(onEdge(new THREE.BoxGeometry(ARCH_W + 1.2, 0.15, 3.0), front, mid, 1.5 - 0.6, y0 + FLOOR0 - 0.07), palette.base); // landing
  // the terracotta barrel vault running back from behind the arch
  const vault = new THREE.CylinderGeometry(ri + 0.3, ri + 0.3, 7, 14, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2);
  add(onEdge(vault, front, mid, -3.5, y0 + ARCH_SPRING - 0.3), VAULT);
  add(onEdge(new THREE.BoxGeometry(GLASS_W + 0.6, ARCH_SPRING - 0.3 - H, 7), front, mid, -3.5, y0 + H + (ARCH_SPRING - 0.3 - H) / 2), WHITE);
  // plain white blocks either side, taller than the wings
  for (const side of [-1, 1]) {
    add(onEdge(new THREE.BoxGeometry(1.8, 6.0, 2.4), front, mid + side * (ro + 1.6), 0.2, y0 + 3.0), WHITE);
    add(onEdge(new THREE.BoxGeometry(1.2, 5.2, 1.6), front, mid + side * (ro + 3.3), 0.0, y0 + 2.6), WHITE);
  }

  // ---- solar panels on the roof: rows along the longest north wall, tilted to the south
  const north = ringEdges(rings[0]).filter(e => e.n[1] < -0.8).reduce((m, e) => (e.len > m.len ? e : m));
  for (const row of [3, 6]) for (let s = 2; s < north.len - 2; s += 2.2) {
    add(onEdge(new THREE.BoxGeometry(2.0, 0.06, 1.4).rotateX(-0.3), north, s, -row, y0 + H + 0.9), PANEL);
  }

  const mesh = new THREE.Mesh(merge(mergeGeometries, parts), material);
  mesh.userData.roof = H + PARAPET;
  mesh.userData.clear = [edgeQuad(front, mid - 6, mid + 6, 0, 11)];
  return mesh;
}
