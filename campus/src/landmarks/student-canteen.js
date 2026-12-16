// landmarks/student-canteen.js: the Students' Centre canteen (hand-traced "x-canteen"), North Campus.
//
// Moved on 2026-12-16: it first stood on OSM relation 5363521, which OSM tags "Student Canteen", but the owner's map
// shows that footprint is the old SCIS building; the canteen is the smaller building to its west, by the canteen road.
// Its outline is traced from that map (see tools/map3d/sources/local-edits.json) and is rough: labels covered it.
// Modelled from the Wikimedia Commons photo "Students Centre Canteen.JPG" (Rr001, 30 Jan 2011, CC BY-SA 3.0; visual
// reference only, nothing traced or imported). What it shows:
// - ONE storey: pale yellow plaster walls with a brown painted band along the bottom (a dado), wooden doors and
//   grilled windows;
// - a low pitched roof of grey metal sheets over the canteen wing, its ribs running down the slope, eaves overhanging;
// - beside it, flat concrete slab roofs with a thin overhang.
// The map gave it 18 m (no levels in OSM); it is a low building around a courtyard. The pitched roof is put over the
// wing whose outer wall is nearest the road, where the gated forecourt is.
//
// Guessed: which wing carries the sheet roof, the other wings (flat slabs), window spacing, the courtyard walls.
// Not modelled: the shop signs and posters, the gate. Budget: 1 draw call.
import { ringEdges, onEdge, extrude, cap, rect, merge } from './kit.js';

const WALL = '#e4d49c', DADO = '#9b5c34', SLAB = '#ece8dc', SHEET = '#a7aaa8', RIB = '#8f9391', WOOD = '#6b4a2e';
const FLOOR0 = 0.3, H = 4.0, DADO_H = 1.1;
const ROAD = [[372, -258.5], [371.8, -252.4], [371.2, -235.5]];     // the canteen road, south-east of it

export default function studentCanteen({ THREE, building, palette, paint, mergeGeometries, material }) {
  const y0 = building.base, parts = [];
  const add = (geo, col) => parts.push(paint(geo, col));
  const rings = building.rings;

  // ---- body: one storey, a flat slab roof with a thin overhang
  add(extrude(rings, y0 - 1, y0 + FLOOR0), palette.base);
  add(extrude(rings, y0 + FLOOR0, y0 + H), WALL);
  add(cap(rings, y0 + H + 0.01), palette.roof);

  rings.flatMap(ringEdges).forEach((e, k) => {
    const lift = (k % 2) * 0.01;
    add(onEdge(new THREE.BoxGeometry(e.len + 0.6, 0.18, 0.6), e, e.len / 2, 0.15, y0 + H + 0.09 + lift), SLAB);              // slab edge
    add(onEdge(new THREE.BoxGeometry(e.len + 0.04, DADO_H, 0.04), e, e.len / 2, 0, y0 + FLOOR0 + DADO_H / 2 + lift), DADO);  // brown dado
    if (e.len < 3) return;
    const n = Math.max(1, Math.round(e.len / 3.6)), bay = e.len / n;
    for (let i = 0; i < n; i++) {
      const s = (i + 0.5) * bay;
      if (i % 4 === 1) add(onEdge(rect(1.1, 2.3, 0), e, s, 0.05, y0 + FLOOR0), WOOD);                                      // a door
      else add(onEdge(rect(1.3, 1.3, 0), e, s, 0.05, y0 + FLOOR0 + 1.3), palette.glass);                                   // a window
    }
  });

  // ---- the sheet roof: a low gable over the wing behind the outer wall nearest the road
  const distRoad = (x, z) => Math.min(...ROAD.slice(1).map((b, i) => {
    const a = ROAD[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)));
    return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz);
  }));
  const front = ringEdges(rings[0]).filter(e => e.len > 15).reduce((m, e) => {
    const d = (q) => distRoad((q.a[0] + q.b[0]) / 2, (q.a[1] + q.b[1]) / 2);
    return d(e) < d(m) ? e : m;
  });
  const D = 9, L = front.len + 0.8, RISE = 1.5, ov = 0.6;
  // two slopes, each a thin slab tilted up from the eaves to a ridge along the wing's middle
  const slope = Math.atan2(RISE, D / 2), sl = Math.hypot(RISE, D / 2) + ov;
  for (const side of [-1, 1]) {
    const g = new THREE.BoxGeometry(L, 0.08, sl).rotateX(side * slope);
    add(onEdge(g, front, front.len / 2, -D / 2 + side * (D / 4 + ov / 2 * Math.cos(slope)), y0 + H + 0.2 + RISE / 2 - ov / 2 * Math.sin(slope)), SHEET);
    for (let s = 0.6; s < L - 0.3; s += 0.9) {                                                                             // ribs
      const r = new THREE.BoxGeometry(0.06, 0.06, sl).rotateX(side * slope);
      add(onEdge(r, front, s - 0.4, -D / 2 + side * (D / 4 + ov / 2 * Math.cos(slope)), y0 + H + 0.26 + RISE / 2 - ov / 2 * Math.sin(slope)), RIB);
    }
  }
  // gable ends: triangles of wall under the sheets
  for (const s of [0, front.len]) {
    const tri = new THREE.Shape([new THREE.Vector2(-D / 2, 0), new THREE.Vector2(D / 2, 0), new THREE.Vector2(0, RISE)]);
    const g = new THREE.ShapeGeometry(tri).rotateY(Math.PI / 2);
    add(onEdge(g, front, s, -D / 2, y0 + H + 0.18), WALL);
  }

  const mesh = new THREE.Mesh(merge(mergeGeometries, parts), material);
  mesh.userData.roof = H;
  return mesh;
}
