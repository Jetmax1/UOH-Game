// landmarks/admin-building.js: the Administrative Block (OSM way 356004092), just inside the Main Gate, facing the
// round garden of the drop-off loop to its north.
//
// Modelled from two ground photos of the front in the Collegedunia UoH gallery (visual reference only; nothing traced
// or imported): ".../dashboard_upload/1770042306_adminbuilding.jpg" and ".../campusimage/14332372091412056253hu7.jpg".
// Wikimedia Commons and Mapillary have nothing of it (checked 2026-12-16). What they show, east to west:
// - the EAST WING: two storeys of cream plaster with sandstone-coloured slab bands and ground-floor pillars, dark
//   window strips, and a tall plain parapet;
// - a plain white STAIR TOWER, a little proud and taller than the wing, with a column of small windows;
// - the ENTRANCE BLOCK: three storeys, its front a tall round-arched frame in sandstone colour around a full-height
//   grid of glazing with a round disc near the top; the arch's crown stands above the roof. Glazed bays either side;
// - a deep sandstone-coloured PORCH canopy on square pillars across the entrance, the name board on its front.
// The map outline agrees: the deeper 17 m block at the east end is the wing and tower, the entrance sits at its west
// side, in front of the loop. Heights are scaled from the photos (the tower ~12.8 m, the arch crown ~14.8 m).
//
// Guessed (no photo yet): the long WEST RANGE, given three storeys in the wing's style, and every side and back wall.
// Not modelled: the name board's lettering and crest (left blank), the flagpole. Budget: 1 draw call.
import { ringEdges, onEdge, extrude, cap, rect, archWindow, clipRing, merge } from './kit.js';
import { inside } from '../geom.js';

const CREAM = '#e4dcc8', WHITE = '#ebe9e2', OCHRE = '#c49a62', GLASS_ARCH = '#5d6b78', BOARD = '#1f2b45', SHADE = '#b3a58c';
const FLOOR0 = 0.6, STOREY = 3.6;
const WING_TOP = 9.2, ENTRY_TOP = 11.8, TOWER_TOP = 12.8, WEST_TOP = 11.8, CROWN = 14.8;
// east to west along the front (world x)
const ENTRY_X0 = 683, ENTRY_X1 = 696, TOWER_X1 = 700.5, ARCH_X = 689.5;
const ARCH_W = 6.0, ARCH_IN = 4.3, ARCH_Y0 = 5.3;      // the arch frame: outer and glazed width, bottom above the pad
const PORCH_W = 14.5, PORCH_D = 5, PORCH_Y0 = 3.9, PORCH_Y1 = 5.3;

/** A round-topped outline, width w, height h (straight sides then a half circle), bottom at y. */
function roundTop(path, w, h, y = 0, seg = 12) {
  const r = w / 2;
  path.moveTo(-r, y); path.lineTo(r, y); path.lineTo(r, y + h - r);
  for (let i = 1; i <= seg; i++) { const a = (i / seg) * Math.PI; path.lineTo(Math.cos(a) * r, y + h - r + Math.sin(a) * r); }
  path.closePath();
  return path;
}

export default function adminBuilding({ THREE, building, palette, paint, mergeGeometries, material }) {
  const y0 = building.base, parts = [];
  const add = (geo, col) => parts.push(paint(geo, col));
  const outer = building.rings[0];
  const front = Math.min(...outer.map(p => p[1]));                 // the north wall (z)

  // ---- the blocks: the outline cut along x, each with its own height
  const blocks = [
    { ring: clipRing(outer, (x) => ENTRY_X0 - x), top: WEST_TOP, floors: 3, col: CREAM },             // west range
    { ring: clipRing(clipRing(outer, (x) => x - ENTRY_X0), (x) => ENTRY_X1 - x), top: ENTRY_TOP, floors: 3, col: WHITE, entry: true },
    { ring: clipRing(outer, (x) => x - ENTRY_X1), top: WING_TOP, floors: 2, col: CREAM },             // wing (tower added below)
  ];
  const tower = { ring: [[ENTRY_X1, front - 0.4], [TOWER_X1, front - 0.4], [TOWER_X1, front + 6], [ENTRY_X1, front + 6]], top: TOWER_TOP, col: WHITE };
  // a wall face is hidden where a neighbouring block stands in front of it, up to that block's top
  const hidden = (x, z, y) => [...blocks, tower].some(b => y < y0 + b.top && inside([b.ring], x, z));

  for (const b of blocks) {
    add(extrude([b.ring], y0 - 1, y0 + FLOOR0), palette.base);
    add(extrude([b.ring], y0 + FLOOR0, y0 + b.top), b.col);
    add(cap([b.ring], y0 + b.top + 0.01), palette.roof);
    ringEdges(b.ring).forEach((e, k) => {
      const lift = (k % 2) * 0.01, mid = [e.a[0] + e.t[0] * e.len / 2 + e.n[0] * 0.6, e.a[1] + e.t[1] * e.len / 2 + e.n[1] * 0.6];
      if (hidden(mid[0], mid[1], y0 + b.top - 0.5)) return;                                       // a cut face inside a taller block
      add(onEdge(new THREE.BoxGeometry(e.len + 0.3, 0.35, 0.3), e, e.len / 2, 0, y0 + b.top - 0.17 + lift), b.col);  // coping
      if (b.entry && e.n[1] < -0.9) return;                                                       // the entrance front: below
      for (let f = 1; f <= b.floors; f++) {                                                         // sandstone slab bands
        const y = y0 + FLOOR0 + f * STOREY - 0.2;
        if (f === b.floors && b.top - (FLOOR0 + f * STOREY) < 0.6) continue;
        add(onEdge(new THREE.BoxGeometry(e.len + 0.2, 0.45, 0.18), e, e.len / 2, 0, y + lift), OCHRE);
      }
      if (e.len < 3) return;
      const nb = Math.max(1, Math.round(e.len / 4.2)), bay = e.len / nb;
      for (let i = 0; i < nb; i++) {
        const s = (i + 0.5) * bay, px = e.a[0] + e.t[0] * s + e.n[0] * 0.6, pz = e.a[1] + e.t[1] * s + e.n[1] * 0.6;
        for (let f = 0; f < b.floors; f++) {
          const yf = y0 + FLOOR0 + f * STOREY;
          if (hidden(px, pz, yf + 1)) continue;
          add(onEdge(rect(bay - 0.9, 1.8, 0), e, s, 0.03, yf + 0.8), palette.glass);              // window strip
          add(onEdge(new THREE.BoxGeometry(bay - 0.7, 0.08, 0.5), e, s, 0.25, yf + 2.75), WHITE);  // its sunshade
        }
      }
      for (let i = 0; i <= nb; i++) {                                                               // ground-floor pillars
        const s = Math.min(e.len - 0.25, Math.max(0.25, i * bay)), px = e.a[0] + e.t[0] * s + e.n[0] * 0.6, pz = e.a[1] + e.t[1] * s + e.n[1] * 0.6;
        if (hidden(px, pz, y0 + 2)) continue;
        add(onEdge(new THREE.BoxGeometry(0.5, STOREY, 0.22), e, s, 0, y0 + FLOOR0 + STOREY / 2), OCHRE);
      }
    });
  }

  // ---- the stair tower: plain white, a little proud of the wing, a column of small windows on its entrance side
  add(extrude([tower.ring], y0 - 1, y0 + TOWER_TOP), WHITE);
  add(cap([tower.ring], y0 + TOWER_TOP + 0.01), palette.roof);
  add(new THREE.BoxGeometry(TOWER_X1 - ENTRY_X1 + 0.3, 0.3, 6.7).translate((ENTRY_X1 + TOWER_X1) / 2, y0 + TOWER_TOP - 0.15, front + 2.8), WHITE);
  for (let f = 1; f < 3; f++) {
    add(rect(0.9, 1.5, 0).rotateY(Math.PI).translate(ENTRY_X1 + 0.9, y0 + FLOOR0 + f * STOREY + 0.9, front - 0.43), palette.glass);
  }

  // ---- the entrance front: the arch frame, its glazing, and glazed bays either side
  const zf = front - 0.02;                                               // just proud of the front wall
  const face = (geo, x, y, out = 0) => geo.rotateY(Math.PI).translate(x, y0 + y, zf - out); // a part drawn facing +z, turned to face north
  const frame = new THREE.Shape(); roundTop(frame, ARCH_W, CROWN - ARCH_Y0, 0);
  frame.holes.push(roundTop(new THREE.Path(), ARCH_IN, CROWN - ARCH_Y0 - 0.9, 0.35));
  add(face(new THREE.ExtrudeGeometry(frame, { depth: 0.6, bevelEnabled: false, curveSegments: 1 }), ARCH_X, ARCH_Y0), OCHRE);
  add(face(archWindow(ARCH_IN + 0.1, CROWN - ARCH_Y0 - 0.8, 0.3), ARCH_X, ARCH_Y0, 0.05), GLASS_ARCH);
  // the arch rises above the roof: a backing wall behind its upper part, so it reads solid from the side
  const back = new THREE.Shape(); roundTop(back, ARCH_W, CROWN - ENTRY_TOP + ARCH_W / 2, 0);
  add(new THREE.ExtrudeGeometry(back, { depth: 2.5, bevelEnabled: false, curveSegments: 1 }).translate(ARCH_X, y0 + ENTRY_TOP - ARCH_W / 2, front - 0.02), WHITE);
  // mullions: three verticals, a horizontal every storey, and the round disc near the top
  for (const dx of [-ARCH_IN / 4, 0, ARCH_IN / 4]) add(face(new THREE.BoxGeometry(0.09, CROWN - ARCH_Y0 - 1.4, 0.08), ARCH_X + dx, ARCH_Y0 + 0.3 + (CROWN - ARCH_Y0 - 1.4) / 2, 0.1), WHITE);
  for (let y = ARCH_Y0 + 1.6; y < CROWN - ARCH_IN / 2 - 0.6; y += 1.8) add(face(new THREE.BoxGeometry(ARCH_IN, 0.09, 0.08), ARCH_X, y, 0.1), WHITE);
  add(new THREE.CylinderGeometry(0.6, 0.6, 0.25, 16).rotateX(Math.PI / 2).translate(ARCH_X, y0 + CROWN - ARCH_IN / 2 - 0.7, zf - 0.2), OCHRE);
  // glazed bays either side of the arch, one window per storey in a sandstone surround
  for (const [x0, x1] of [[ENTRY_X0, ARCH_X - ARCH_W / 2], [ARCH_X + ARCH_W / 2, ENTRY_X1]]) {
    const w = x1 - x0, cx = (x0 + x1) / 2;
    for (let f = 1; f < 3; f++) {
      const yf = FLOOR0 + f * STOREY;
      add(face(new THREE.BoxGeometry(w - 0.6, 2.9, 0.12), cx, yf + 0.35 + 1.45, 0.06), OCHRE);
      add(face(rect(w - 1.2, 2.5, 0), cx, yf + 0.55, 0.14), palette.glass);
    }
  }

  // ---- the porch: a deep sandstone canopy on square pillars, a blank board on its front, the doors behind
  const pz = front - PORCH_D / 2;
  add(new THREE.BoxGeometry(PORCH_W, PORCH_Y1 - PORCH_Y0, PORCH_D).translate(ARCH_X, y0 + (PORCH_Y0 + PORCH_Y1) / 2, pz), OCHRE);
  add(new THREE.PlaneGeometry(PORCH_W - 0.2, PORCH_D - 0.2).rotateX(Math.PI / 2).translate(ARCH_X, y0 + PORCH_Y0 - 0.01, pz), SHADE);
  add(face(rect(PORCH_W * 0.62, 0.85, 0), ARCH_X, PORCH_Y0 + 0.28, PORCH_D + 0.02), BOARD);
  for (const dx of [-PORCH_W / 2 + 0.5, -PORCH_W / 6, PORCH_W / 6, PORCH_W / 2 - 0.5]) {
    add(new THREE.BoxGeometry(0.6, PORCH_Y0, 0.6).translate(ARCH_X + dx, y0 + PORCH_Y0 / 2, front - PORCH_D + 0.5), OCHRE);
  }
  add(new THREE.BoxGeometry(PORCH_W + 1, FLOOR0 + 0.6, PORCH_D + 1).translate(ARCH_X, y0 + (FLOOR0 - 0.6) / 2, front - (PORCH_D + 1) / 2 + 0.01), palette.steps);
  add(face(rect(6, 3, 0), ARCH_X, FLOOR0, 0.02), palette.glass);                                    // the doors
  for (const dx of [-5.5, 5.5]) add(face(rect(2.4, 2.2, 0), ARCH_X + dx, FLOOR0 + 0.6, 0.02), palette.glass);

  const mesh = new THREE.Mesh(merge(mergeGeometries, parts), material);
  const cx0 = ARCH_X - PORCH_W / 2 - 0.6, cx1 = ARCH_X + PORCH_W / 2 + 0.6, cz = front - PORCH_D - 2.5; // porch and steps
  mesh.userData.clear = [[[cx0, cz], [cx1, cz], [cx1, front], [cx0, front]]];
  mesh.userData.roof = WEST_TOP;
  return mesh;
}
