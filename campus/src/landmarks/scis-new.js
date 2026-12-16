// landmarks/scis-new.js: the School of Computer and Information Sciences, new building (hand-traced "x-scis-new").
//
// Outline: traced from a Google Maps screenshot supplied by the project owner, used at the owner's instruction (see
// tools/map3d/sources/local-edits.json); OSM has only slivers of it. Look: from two visitor photos on Google Maps
// (Sep 2021, Nov 2026) the owner supplied, looked at only: nothing traced or imported. What they show:
// - TWO storeys, white with pale grey, a flat roof; deep square window boxes standing out from the wall;
// - tall strips of grey horizontal louvres at the corners of the blocks;
// - the entrance in a recess between two forward wings, under a flat concrete canopy on square pillars (its fascia
//   carries the school's name: left blank here), the centre block behind it rising above the wings;
// - a raised walk of red and orange chequered paving along the front, with ramps and steel railings.
// Guessed: window spacing, the louvre strips' places on the rear blocks, the canopy depth. Not modelled: the name
// lettering, lamp posts, AC units. Budget: 1 draw call.
import { ringEdges, onEdge, extrude, cap, rect, edgeQuad, merge } from './kit.js';

const WHITE = '#e8eae8', GREY = '#c4c9cb', LOUVRE = '#8b9094', WIN = '#2f3a42', TILE_A = '#c0623c', TILE_B = '#d99a52', RAIL = '#b9bec2';
const FLOOR0 = 0.5, STOREY = 3.7, H = FLOOR0 + 2 * STOREY, PARAPET = 0.6, CENTRE_TOP = 10.2;
const ENTRY = [497, -287];   // the entrance recess on the south face (see local-edits.json)

/** The entrance wall: the south-facing wall nearest the entrance recess. */
export function scisNewEntrance(rings) {
  const mid = (e) => [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
  return ringEdges(rings[0]).filter(e => e.n[1] > 0.8)
    .reduce((m, e) => (Math.hypot(...mid(e).map((v, i) => v - ENTRY[i])) < Math.hypot(...mid(m).map((v, i) => v - ENTRY[i])) ? e : m));
}

export default function scisNew({ THREE, building, palette, paint, mergeGeometries, material }) {
  const y0 = building.base, parts = [], rings = building.rings;
  const add = (geo, col) => parts.push(paint(geo, col));
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const front = scisNewEntrance(rings), mid = front.len / 2;

  // ---- body: two storeys, a grey band at each floor, parapet
  add(extrude(rings, y0 - 1, y0 + FLOOR0), palette.base);
  add(extrude(rings, y0 + FLOOR0, y0 + H), WHITE);
  add(cap(rings, y0 + H + 0.01), palette.roof);
  rings.flatMap(ringEdges).forEach((e, k) => {
    const lift = (k % 2) * 0.01;
    add(onEdge(box(e.len + 0.2, PARAPET, 0.25), e, e.len / 2, -0.12, y0 + H + PARAPET / 2 + lift), WHITE);
    add(onEdge(box(e.len + 0.06, 0.25, 0.06), e, e.len / 2, 0, y0 + FLOOR0 + STOREY + lift), GREY);       // floor band
    if (e === front) return;                                                                              // the recess
    const strips = e.len >= 9 ? [1.0, e.len - 1.0] : [];
    for (const s of strips) {                                                                             // louvre strips
      add(onEdge(rect(1.1, H - FLOOR0, 0), e, s, 0.03, y0 + FLOOR0), LOUVRE);
      for (let y = FLOOR0 + 0.2; y < H; y += 0.45) add(onEdge(box(1.1, 0.06, 0.12), e, s, 0.08, y0 + y), WHITE);
    }
    if (e.len < 3) return;
    const lo = strips.length ? 2.2 : 0, span = e.len - 2 * lo, n = Math.max(1, Math.round(span / 4)), bay = span / n;
    for (let i = 0; i < n; i++) for (let f = 0; f < 2; f++) {
      const s = lo + (i + 0.5) * bay, y = y0 + FLOOR0 + f * STOREY + 0.9;
      if (bay < 2.4) continue;
      // a window box standing out from the wall: top, bottom and sides, the window set back inside
      add(onEdge(box(2.1, 0.16, 0.45), e, s, 0.22, y + 1.75), WHITE);
      add(onEdge(box(2.1, 0.16, 0.45), e, s, 0.22, y - 0.08), WHITE);
      for (const x of [-0.97, 0.97]) add(onEdge(box(0.16, 1.85, 0.45), e, s + x, 0.22, y + 0.84), WHITE);
      add(onEdge(rect(1.78, 1.68, 0), e, s, 0.03, y), WIN);
      add(onEdge(box(0.05, 1.68, 0.05), e, s, 0.06, y + 0.84), GREY);
    }
  });

  // ---- the centre block over the entrance, taller than the wings, louvres at both sides
  const cw = front.len + 2.6;
  add(onEdge(box(cw, CENTRE_TOP - H, 6), front, mid, -3, y0 + H + (CENTRE_TOP - H) / 2), WHITE);
  add(onEdge(box(cw + 0.2, 0.3, 6.2), front, mid, -3, y0 + CENTRE_TOP + 0.15), GREY);
  add(onEdge(rect(cw - 3.4, 0.7, 0), front, mid, 0.02, y0 + CENTRE_TOP - 1.4), WIN);                     // high window
  for (const side of [-1, 1]) {
    const s = mid + side * (cw / 2 - 0.8);
    add(onEdge(rect(1.0, CENTRE_TOP - FLOOR0 - 0.4, 0), front, s, 0.03, y0 + FLOOR0), LOUVRE);
    for (let y = FLOOR0 + 0.2; y < CENTRE_TOP - 0.4; y += 0.45) add(onEdge(box(1.0, 0.06, 0.12), front, s, 0.08, y0 + y), WHITE);
  }
  add(onEdge(rect(4.2, 2.8, 0), front, mid, 0.03, y0 + FLOOR0), WIN);                                    // glass doors
  for (const x of [-1.4, 0, 1.4]) add(onEdge(box(0.08, 2.8, 0.06), front, mid + x, 0.06, y0 + FLOOR0 + 1.4), GREY);

  // ---- the porch: a flat canopy on four square pillars, its fascia blank
  const PD = 8.5, PW = front.len - 0.2, CY = y0 + FLOOR0 + 4.0;
  add(onEdge(box(PW, 0.75, PD), front, mid, PD / 2, CY + 0.37), GREY);
  add(onEdge(box(PW - 0.6, 0.05, PD - 0.4), front, mid, PD / 2, CY - 0.02), '#d8b48a');                 // soffit
  for (const out of [3.2, PD - 0.4]) for (const side of [-1, 1]) {
    add(onEdge(box(0.6, 4.0, 0.6), front, mid + side * (PW / 2 - 0.4), out, y0 + FLOOR0 + 2.0), GREY);
  }
  add(onEdge(box(PW, FLOOR0 + 1, PD), front, mid, PD / 2, y0 + FLOOR0 / 2 - 0.5), palette.base);         // porch floor

  // ---- the raised walk of chequered tiles along the south-facing walls, with railings
  const tile = 1.0;
  for (const e of ringEdges(rings[0]).filter(e => e.n[1] > 0.8 && e !== front && e.len > 4)) {
    const D = 3;
    add(onEdge(box(e.len, FLOOR0 + 1, D), e, e.len / 2, D / 2, y0 + FLOOR0 / 2 - 0.5), palette.base);
    for (let s = 0, i = 0; s < e.len - 0.01; s += tile, i++) for (let o = 0, j = 0; o < D - 0.01; o += tile, j++) {
      const w = Math.min(tile, e.len - s), d = Math.min(tile, D - o);
      add(onEdge(box(w, 0.04, d), e, s + w / 2, o + d / 2, y0 + FLOOR0 + 0.02), (i + j) % 2 ? TILE_A : TILE_B);
    }
    add(onEdge(box(e.len, 0.05, 0.05), e, e.len / 2, D - 0.1, y0 + FLOOR0 + 0.95), RAIL);                  // railing
    for (let s = 0.2; s < e.len; s += 2) add(onEdge(box(0.05, 0.95, 0.05), e, s, D - 0.1, y0 + FLOOR0 + 0.48), RAIL);
  }

  const mesh = new THREE.Mesh(merge(mergeGeometries, parts), material);
  mesh.userData.roof = H + PARAPET;
  mesh.userData.clear = [edgeQuad(front, -1, front.len + 1, 0, PD + 3)];
  return mesh;
}
