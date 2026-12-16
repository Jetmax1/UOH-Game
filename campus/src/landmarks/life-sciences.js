// landmarks/life-sciences.js: the School of Life Sciences (OSM relation 11965602), South Campus.
//
// Modelled from ground photos of the front (visual reference only; nothing traced or imported): the Hans India
// article photo ".../h-upload/2024/03/28/1434291-uoh.webp" and frames of two YouTube campus videos (WhTMHwsOKik,
// BMmZX1aEcLI). Wikimedia Commons has nothing of it (checked 2026-12-16). What they show:
// - a long CURVED front: two storeys of blue reflective glass curtain wall in tall bays between square pillars clad
//   in beige stone;
// - above the glass, a band of beige stone panels (a grid of joints) and a thin cap: the top storey reads as solid;
// - the whole front on a raised plinth with steps along it, and a simple flat-roofed entrance frame.
// The map outline agrees: a big rounded block, ~155 m across, around four courtyards. The entrance is the small
// recessed notch on the north-west curve, facing the drop-off loop on the road there. OSM gives 3 levels.
//
// Guessed: that the glass runs all the way round (only the front is photographed), the courtyard walls (plain beige,
// strip windows), the entrance frame's size. Not modelled: the "School of Life Sciences" lettering, the crest board.
// Budget: 1 draw call.
import { edgeQuad, ringEdges, onEdge, extrude, cap, rect, merge } from './kit.js';

const STONE = '#d8ceb9', PILLAR = '#cfc3ab', JOINT = '#b9ae98', GLASS = '#5b8fbd', MULLION = '#c4c8cb', PLINTH = '#b9b2a4';
const FLOOR0 = 0.9, GLASS_TOP = 8.4, TOP = 12.3, STOREY = 3.75;
const BAY = 11, MULL = 1.6;                            // pillar spacing along the front, mullion spacing in the glass

export default function lifeSciences({ THREE, building, palette, paint, mergeGeometries, material }) {
  const y0 = building.base, parts = [];
  const add = (geo, col) => parts.push(paint(geo, col));
  const rings = building.rings, outer = rings[0];

  // ---- body: raised plinth, walls, roof with a thin cap
  add(extrude(rings, y0 - 1, y0 + FLOOR0), PLINTH);
  add(extrude(rings, y0 + FLOOR0, y0 + TOP), STONE);
  add(cap(rings, y0 + TOP + 0.01), palette.roof);

  // ---- the outer walls: glass bays between stone pillars, the panel band above
  const outerEdges = ringEdges(outer);
  outerEdges.forEach((e, k) => {
    const lift = (k % 2) * 0.01;
    add(onEdge(new THREE.BoxGeometry(e.len + 0.4, 0.4, 0.4), e, e.len / 2, 0, y0 + TOP - 0.2 + lift), PILLAR);            // cap
    for (const y of [GLASS_TOP + 1.3, GLASS_TOP + 2.6]) add(onEdge(rect(e.len, 0.06, 0), e, e.len / 2, 0.02, y0 + y), JOINT); // panel joints
    add(onEdge(new THREE.BoxGeometry(e.len + 0.3, 0.3, 0.35), e, e.len / 2, 0, y0 + GLASS_TOP + 0.15 + lift), PILLAR);     // head of the glass
    if (e.len < 2.5) return;
    for (let s = 2.4; s < e.len - 0.5; s += 2.4) add(onEdge(rect(0.06, TOP - GLASS_TOP - 0.7, 0), e, s, 0.02, y0 + GLASS_TOP + 0.3), JOINT);
    const nb = Math.max(1, Math.round(e.len / BAY)), bay = e.len / nb;
    for (let i = 0; i < nb; i++) {
      const s0 = i * bay + 0.8, s1 = (i + 1) * bay - 0.8, w = s1 - s0;
      if (w < 1) continue;
      add(onEdge(rect(w, GLASS_TOP - FLOOR0 - 0.2, 0), e, (s0 + s1) / 2, 0.03, y0 + FLOOR0 + 0.1), GLASS);              // the curtain wall
      add(onEdge(rect(w, 0.12, 0), e, (s0 + s1) / 2, 0.05, y0 + FLOOR0 + STOREY), MULLION);                               // floor transom
      for (let s = s0 + MULL; s < s1 - 0.3; s += MULL) add(onEdge(rect(0.08, GLASS_TOP - FLOOR0 - 0.2, 0), e, s, 0.05, y0 + FLOOR0 + 0.1), MULLION);
    }
    for (let i = 0; i <= nb; i++) {                                                                                       // stone pillars
      const s = Math.min(e.len - 0.6, Math.max(0.6, i * bay));
      add(onEdge(new THREE.BoxGeometry(1.3, GLASS_TOP - FLOOR0 + 0.2, 0.45), e, s, 0, y0 + FLOOR0 + (GLASS_TOP - FLOOR0) / 2), PILLAR);
    }
  });

  // ---- the courtyards: plain beige walls, a strip window per storey
  rings.slice(1).flatMap(ringEdges).forEach((e, k) => {
    add(onEdge(new THREE.BoxGeometry(e.len + 0.3, 0.35, 0.3), e, e.len / 2, 0, y0 + TOP - 0.17 + (k % 2) * 0.01), PILLAR);
    if (e.len < 3) return;
    for (let f = 0; f < 3; f++) add(onEdge(rect(e.len - 1.6, 1.5, 0), e, e.len / 2, 0.03, y0 + FLOOR0 + f * STOREY + 0.9), palette.glass);
  });

  // ---- the entrance: the recessed face of the notch on the north-west curve, the outer edge nearest the drop-off loop
  const LOOP = [-1422, -293];
  const door = outerEdges.filter(e => e.len > 4 && e.len < 14).reduce((m, e) => {
    const d = (q) => Math.hypot(q.a[0] + q.b[0] - 2 * LOOP[0], q.a[1] + q.b[1] - 2 * LOOP[1]);
    return d(e) < d(m) ? e : m;
  });
  const face = (geo, s, out, y) => onEdge(geo, door, s, out, y);
  const mid = door.len / 2, FW = Math.min(9, door.len + 1), FH = 4.6, FD = 3.6;
  add(face(new THREE.BoxGeometry(FW + 1, 0.6, FD), mid, FD / 2, y0 + FLOOR0 + FH + 0.3), STONE);                         // frame roof
  for (const k of [-1, 1]) add(face(new THREE.BoxGeometry(0.6, FH, 0.6), mid + k * (FW / 2), FD - 0.3, y0 + FLOOR0 + FH / 2), STONE);
  add(face(new THREE.PlaneGeometry(FW, FD).rotateX(Math.PI / 2), mid, FD / 2, y0 + FLOOR0 + FH - 0.01), '#bdb4a2');
  add(face(rect(5, 3, 0), mid, 0.06, y0 + FLOOR0), '#3e4f60');                                                           // doors
  for (let i = 0; i < 4; i++) {                                                                                         // steps up to the plinth
    add(face(new THREE.BoxGeometry(FW + 6 - i * 1.2, FLOOR0 * (i + 1) / 4 + 0.5, 1.2), mid, FD + 3.6 - i * 1.2 - 0.6, y0 + (FLOOR0 * (i + 1) / 4 - 0.5) / 2), PLINTH);
  }

  const mesh = new THREE.Mesh(merge(mergeGeometries, parts), material);
  mesh.userData.clear = [edgeQuad(door, mid - FW / 2 - 3.5, mid + FW / 2 + 3.5, 0, FD + 3.8)]; // entrance frame and steps
  mesh.userData.roof = TOP;
  return mesh;
}
