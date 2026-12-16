// landmarks/sn-school.js: the Sarojini Naidu School of Arts and Communication (OSM way 356021519), east campus.
//
// Modelled from one ground photo (visual reference only; nothing traced or imported): Wikimedia Commons "The
// Sarojini Naidu School of Arts and Communication.jpg" by Rr001 (CC BY-SA 3.0). What it shows:
// - everything in exposed red laterite brick, coursed, on a base of grey rubble stone;
// - in front, a low brick screen wall (about one storey) that runs long and turns a corner in a curve;
// - behind it, flat-topped brick blocks stepping up to different heights, no two alike;
// - long salmon-red concrete sunshades jutting out over dark window strips, grey downpipes down the brick;
// - no visible roof: plain brick parapets.
// The map outline is one big irregular footprint (about 117 x 106 m) with several small round bays. Only one corner
// is photographed, so the same language is used all round: the whole footprint as the low screen-wall storey, and the
// blocks set back behind each long stretch of wall, each raised to its own height, for the stepped masses behind. OSM's 19 m is more than the photo shows (about 10 m at the highest), so the photo wins.
//
// Guessed: which blocks are tall (a fixed pattern, not surveyed), the set-backs, where the sunshades and windows are.
// Not modelled: the lettering and emblem on the screen wall.
// Budget: 1 draw call.
import { ringEdges, onEdge, extrude, cap, rect, edgeQuad, merge } from './kit.js';
import { inside } from '../geom.js';

const BRICK = '#8f4b3d', BRICK_DARK = '#7b4034', COURSE = '#9b584a', RUBBLE = '#8d8a84', SHADE = '#c0574c';
const WIN = '#3a3634', PIPE = '#a9adb0';
const BASE = 0.6, LOW = 4.6, PARAPET = 0.5;          // the rubble base, the screen-wall storey, its parapet
const SETBACK = 2.6;                                  // how far the stepped blocks sit back from the screen wall
const HEIGHTS = [7.4, 9.8, 8.4, 10.4, 7.8, 9.0];      // block tops, in turn (a fixed pattern, not surveyed)
const DEPTHS = [6, 8, 5, 7];                          // and their depths back from the wall

export default function snSchool({ THREE, building, palette, paint, mergeGeometries, material }) {
  const y0 = building.base, parts = [];
  const add = (geo, col) => parts.push(paint(geo, col));
  const rings = building.rings, outer = rings[0];

  // ---- the screen-wall storey: rubble base, brick wall, coursing bands, parapet, slit windows, sunshades
  add(extrude(rings, y0 - 1.2, y0 + BASE), RUBBLE);
  add(extrude(rings, y0 + BASE, y0 + LOW), BRICK);
  add(cap(rings, y0 + LOW + 0.02), palette.roof);
  ringEdges(outer).forEach((e, k) => {
    const lift = (k % 2) * 0.01;
    for (const y of [1.7, 2.9, 4.1]) add(onEdge(rect(e.len, 0.12, 0), e, e.len / 2, 0.02, y0 + y + lift), COURSE);
    add(onEdge(new THREE.BoxGeometry(e.len + 0.2, PARAPET, 0.3), e, e.len / 2, -0.1, y0 + LOW + PARAPET / 2 + lift), BRICK);    // parapet
    add(onEdge(new THREE.BoxGeometry(e.len + 0.2, 0.14, 0.4), e, e.len / 2, 0, y0 + LOW + PARAPET + lift), BRICK_DARK);  // coping
    if (e.len < 8) return;
    const n = Math.floor(e.len / 9);
    for (let i = 0; i < n; i++) {
      const s = (i + 0.5) * (e.len / n);
      if ((i + k) % 3 === 0) {                                       // a window strip under a long sunshade
        add(onEdge(rect(5, 1.1, 0), e, s, 0.03, y0 + 2.2), WIN);
        add(onEdge(new THREE.BoxGeometry(6.4, 0.22, 1.1), e, s, 0.55, y0 + 3.45), SHADE);
      } else add(onEdge(rect(0.45, 2.0, 0), e, s, 0.03, y0 + BASE + 0.8), WIN);                                       // a slit
    }
    if (k % 4 === 0) add(onEdge(new THREE.CylinderGeometry(0.09, 0.09, LOW + PARAPET - BASE, 6), e, 0.6, 0.15, y0 + (LOW + PARAPET + BASE) / 2), PIPE);
  });

  // ---- the stepped blocks: behind each long stretch of screen wall, set back from it, one or two brick blocks of
  // their own heights (kept only where they fit inside the footprint, clear of every other wall)
  const edges = ringEdges(outer);
  const far = ([px, pz]) => inside([outer], px, pz) && edges.every(e => {
    const t = Math.max(0, Math.min(e.len, (px - e.a[0]) * e.t[0] + (pz - e.a[1]) * e.t[1]));
    return Math.hypot(px - e.a[0] - e.t[0] * t, pz - e.a[1] - e.t[1] * t) > SETBACK - 0.05;
  });
  const sign = r => Math.sign(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0));
  const turn = sign(outer);
  let block = 0;
  edges.forEach(e => {
    if (e.len < 12) return;
    const n = e.len > 30 ? 2 : 1, len = (e.len - 2 * SETBACK) / n;
    for (let i = 0; i < n; i++, block++) {
      const D = DEPTHS[block % DEPTHS.length], s0 = SETBACK + i * len + (i ? 0.6 : 0), s1 = SETBACK + (i + 1) * len;
      let r = edgeQuad(e, s0, s1, -SETBACK, -SETBACK - D);
      if (!r.every(far) || !far([(r[0][0] + r[2][0]) / 2, (r[0][1] + r[2][1]) / 2])) continue;
      if (sign(r) !== turn) r = r.reverse();
      const top = HEIGHTS[block % HEIGHTS.length];
      add(extrude([r], y0 + LOW, y0 + top), BRICK);
      add(cap([r], y0 + top + 0.01), palette.roof);
      ringEdges(r).forEach((f, k) => {
        add(onEdge(new THREE.BoxGeometry(f.len + 0.2, 0.14, 0.35), f, f.len / 2, 0, y0 + top + 0.07), BRICK_DARK);  // coping
        add(onEdge(rect(f.len, 0.12, 0), f, f.len / 2, 0.02, y0 + top - 1.2), COURSE);
        if (f.len < 6) return;
        const ym = y0 + LOW + 1.0;
        add(onEdge(rect(f.len - 3, 1.0, 0), f, f.len / 2, 0.03, ym), WIN);                                         // window strip
        add(onEdge(new THREE.BoxGeometry(f.len - 1.6, 0.22, 1.0), f, f.len / 2 + ((k + block) % 2 ? 0.6 : -0.6), 0.5, ym + 1.25), SHADE);
        if ((k + block) % 3 === 0) add(onEdge(new THREE.CylinderGeometry(0.09, 0.09, top - LOW, 6), f, 0.5, 0.15, y0 + (top + LOW) / 2), PIPE);
      });
    }
  });

  const mesh = new THREE.Mesh(merge(mergeGeometries, parts), material);
  mesh.userData.roof = LOW + PARAPET;
  return mesh;
}
