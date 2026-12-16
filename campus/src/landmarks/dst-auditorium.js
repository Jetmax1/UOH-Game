// landmarks/dst-auditorium.js: the Savitribai Phule DST Auditorium (OSM way 355996008).
//
// Modelled from the Wikimedia Commons photo "DST Auditorium.jpg" (Rr001, 25 Nov 2010, CC BY-SA 3.0; visual reference
// only, nothing traced or imported), taken from the drive in front of the entrance. What it shows:
// - walls clad in grey granite, the long wall broken into shallow vertical piers;
// - a pale yellow band running round the building at about 5.3-6.9 m, standing proud of the granite;
// - granite again above it, with the hall's bulk set back and rising higher behind;
// - at the entrance, a drive-through porch: a flat canopy on square granite pillars, its fascia a colourful tile
//   mural; steps up to glazed doors in a granite lobby with two small grilled windows;
// - open pyramid frames of white concrete struts, one on the porch canopy and one on the roof corner beside it.
// The map outline agrees: a small block juts from the south side to the road, the entrance lobby; the porch canopy
// reaches out from it over the drive. Heights are scaled from the photo (the entrance doors ~2.6 m).
//
// Guessed: the sides and back the photo does not show (given the same granite, band and piers), the hall's raised
// roof, the mural's pattern (random tiles in its colours). Not modelled: lettering, planters, lamps. 1 draw call.
import { edgeQuad, ringEdges, onEdge, extrude, cap, rect, merge } from './kit.js';

const GRANITE = '#8f9192', GRANITE_DARK = '#7f8283', BAND = '#ddd6a8', CONCRETE = '#e6e3da', TRIM = '#a4a5a3';
const MURAL = ['#6d8fb0', '#cdb26a', '#b5735a', '#ddd8c8', '#7f9a76', '#56657a', '#c39a6a', '#a7b9c6', '#e3dccb', '#d8cfb7'];
const FLOOR0 = 0.5, BAND_Y0 = 5.3, BAND_Y1 = 6.9, WALL_TOP = 9.5, HALL_TOP = 12.4;
const PORCH_LEN = 15, PORCH_OUT = 8, PORCH_Y0 = 3.8, PORCH_Y1 = 5.0, PORCH_SHIFT = 3; // canopy along/out of the lobby face

/** A square bar from a to b (THREE.Vector3s), t thick. */
function strut(THREE, a, b, t) {
  const d = new THREE.Vector3().subVectors(b, a), m = new THREE.Matrix4().lookAt(new THREE.Vector3(), d, Math.abs(d.y) > 0.99 * d.length() ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0));
  m.setPosition(new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5));
  return new THREE.BoxGeometry(t, t, d.length()).applyMatrix4(m);
}

/** An open pyramid frame: square base side s at height y, apex h above, turned to angle ang; struts and a centre post. */
function pyramidFrame(THREE, add, cx, cz, y, s, h, ang, col) {
  const c = Math.cos(ang), sn = Math.sin(ang), r = s / 2;
  const corners = [[-r, -r], [r, -r], [r, r], [-r, r]].map(([u, v]) => new THREE.Vector3(cx + u * c - v * sn, y, cz + u * sn + v * c));
  const apex = new THREE.Vector3(cx, y + h, cz);
  corners.forEach((p, i) => { add(strut(THREE, p, corners[(i + 1) % 4], 0.3), col); add(strut(THREE, p, apex, 0.32), col); });
  add(strut(THREE, new THREE.Vector3(cx, y, cz), apex, 0.24), col);
}

export default function dstAuditorium({ THREE, building, palette, paint, mergeGeometries, material }) {
  const y0 = building.base, parts = [];
  const add = (geo, col) => parts.push(paint(geo, col));
  const rings = building.rings, outer = rings[0];
  const edges = ringEdges(outer);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // ---- body: plinth, granite walls, roof
  add(extrude(rings, y0 - 1, y0 + FLOOR0), palette.base);
  add(extrude(rings, y0 + FLOOR0, y0 + WALL_TOP), GRANITE);
  add(cap(rings, y0 + WALL_TOP + 0.01), palette.roof);

  // ---- the hall's bulk, set back and higher: the outline shrunk toward its middle
  let cx = 0, cz = 0; for (const [x, z] of outer) { cx += x; cz += z; } cx /= outer.length; cz /= outer.length;
  const hall = outer.map(([x, z]) => [cx + (x - cx) * 0.62, cz + (z - cz) * 0.62]);
  add(extrude([hall], y0 + WALL_TOP - 0.2, y0 + HALL_TOP), GRANITE_DARK);
  add(cap([hall], y0 + HALL_TOP + 0.01), palette.roof);
  ringEdges(hall).forEach((e, k) => add(onEdge(new THREE.BoxGeometry(e.len + 0.3, 0.35, 0.35), e, e.len / 2, 0, y0 + HALL_TOP - 0.17 + (k % 2) * 0.01), TRIM));

  // ---- every outer wall: the yellow band, a coping, and shallow granite piers
  edges.forEach((e, k) => {
    const lift = (k % 2) * 0.01;
    add(onEdge(new THREE.BoxGeometry(e.len + 0.7, BAND_Y1 - BAND_Y0, 0.4), e, e.len / 2, 0.05, y0 + (BAND_Y0 + BAND_Y1) / 2 + lift), BAND);
    add(onEdge(new THREE.BoxGeometry(e.len + 0.3, 0.35, 0.35), e, e.len / 2, 0, y0 + WALL_TOP - 0.17 + lift), TRIM);
    if (e.len < 6) return;
    const n = Math.floor(e.len / 3.2);
    for (let i = 1; i < n; i++) {
      const g = 0.92 + rnd() * 0.12, col = '#' + new THREE.Color(GRANITE).multiplyScalar(g).getHexString();
      add(onEdge(new THREE.BoxGeometry(1.1, BAND_Y0 - FLOOR0, 0.3), e, i * e.len / n, 0, y0 + FLOOR0 + (BAND_Y0 - FLOOR0) / 2), col);       // lower pier
      add(onEdge(new THREE.BoxGeometry(1.1, WALL_TOP - BAND_Y1 - 0.4, 0.3), e, i * e.len / n, 0, y0 + BAND_Y1 + (WALL_TOP - BAND_Y1 - 0.4) / 2), col); // upper pier
    }
  });

  // ---- the entrance: the lobby face is the outline's southernmost edge
  const lobby = edges.reduce((m, e) => (e.a[1] + e.b[1] > m.a[1] + m.b[1] ? e : m));
  const face = (geo, s, out, y) => onEdge(geo, lobby, s, out, y);
  add(face(rect(4.2, 2.6, 0), lobby.len / 2 + 1.5, 0.03, y0 + FLOOR0), palette.glass);                    // glazed doors
  for (const s of [2.0, 3.2]) {                                                                            // two grilled windows, east of the doors
    add(face(rect(0.9, 1.9, 0), s, 0.03, y0 + FLOOR0 + 0.7), palette.glass);
    for (let k = 1; k < 4; k++) add(face(new THREE.BoxGeometry(0.06, 1.9, 0.06), s - 0.45 + k * 0.225, 0.08, y0 + FLOOR0 + 0.7 + 0.95), TRIM);
  }
  // steps across the lobby front
  add(face(new THREE.BoxGeometry(lobby.len + 2, FLOOR0 + 0.6, 2.4), lobby.len / 2, 1.2, y0 + (FLOOR0 - 0.6) / 2), palette.steps);

  // ---- the porch: a flat canopy on four granite pillars, its fascia a tile mural, reaching out over the drive
  const sMid = lobby.len / 2 + PORCH_SHIFT; // s runs east to west along this face, so + is west, the photo's left
  add(face(new THREE.BoxGeometry(PORCH_LEN, PORCH_Y1 - PORCH_Y0, PORCH_OUT), sMid, PORCH_OUT / 2, y0 + (PORCH_Y0 + PORCH_Y1) / 2), CONCRETE);
  add(face(new THREE.PlaneGeometry(PORCH_LEN - 0.2, PORCH_OUT - 0.2).rotateX(Math.PI / 2), sMid, PORCH_OUT / 2, y0 + PORCH_Y0 - 0.01), '#bdb9ae');
  // the mural: two rows of tiles on the canopy's outer face and its two ends
  const TILE = 0.38, rows = 3, th = (PORCH_Y1 - PORCH_Y0) / rows;
  for (let r = 0; r < rows; r++) {
    for (let i = 0; i < Math.round(PORCH_LEN / TILE); i++) {
      const s = sMid - PORCH_LEN / 2 + (i + 0.5) * TILE;
      add(face(rect(TILE, th, 0), s, PORCH_OUT + 0.02, y0 + PORCH_Y0 + r * th), MURAL[Math.floor(rnd() * MURAL.length)]);
    }
  }
  for (const end of [-1, 1]) {                                                                             // its ends, along the depth
    for (let r = 0; r < rows; r++) for (let i = 0; i < Math.round(PORCH_OUT / TILE); i++) {
      const g = rect(TILE, th, 0).rotateY(end * Math.PI / 2).translate(end * (PORCH_LEN / 2 + 0.02), 0, PORCH_OUT - (i + 0.5) * TILE);
      add(face(g, sMid, 0, y0 + PORCH_Y0 + r * th), MURAL[Math.floor(rnd() * MURAL.length)]);
    }
  }
  for (const ds of [-PORCH_LEN / 2 + 0.8, PORCH_LEN / 2 - 0.8]) {                                           // pillars at the outer corners
    add(face(new THREE.BoxGeometry(1.0, PORCH_Y0, 1.0), sMid + ds, PORCH_OUT - 1.0, y0 + PORCH_Y0 / 2), GRANITE);
    add(face(new THREE.BoxGeometry(1.0, PORCH_Y0, 1.0), sMid + ds, 2.2, y0 + PORCH_Y0 / 2), GRANITE);
  }

  // ---- the open pyramid frames: one on the canopy, one on the roof corner beside the entrance
  const ang = Math.atan2(lobby.t[1], lobby.t[0]);
  const at = (s, out) => [lobby.a[0] + lobby.t[0] * s + lobby.n[0] * out, lobby.a[1] + lobby.t[1] * s + lobby.n[1] * out];
  const [px, pz] = at(sMid - 2, PORCH_OUT / 2);
  pyramidFrame(THREE, add, px, pz, y0 + PORCH_Y1, 3.6, 3.2, ang, CONCRETE);
  const [rx, rz] = at(-4, -5);
  pyramidFrame(THREE, add, rx, rz, y0 + WALL_TOP, 4.2, 3.8, ang, CONCRETE);

  const mesh = new THREE.Mesh(merge(mergeGeometries, parts), material);
  mesh.userData.clear = [edgeQuad(lobby, sMid - PORCH_LEN / 2 - 0.5, sMid + PORCH_LEN / 2 + 0.5, 0, PORCH_OUT + 0.5), edgeQuad(lobby, -1, lobby.len + 1, 0, 2.6)];
  mesh.userData.roof = WALL_TOP;
  return mesh;
}
