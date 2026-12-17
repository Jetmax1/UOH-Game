// landmarks/amphitheatre.js: the Amphitheatre (open-air theatre) beside the Vivekananda Students Amenities Centre,
// on the main road between North and South Campus. A placed landmark: data.markers.amphitheatre (the OSM point of
// way 1511551518, amenity=theatre, theatre:type=amphi), its yaw pointing from the seats to the stage.
//
// What the references show (the owner's photos, July and August 2025, and a top view; looked at, nothing traced or
// imported):
// - a raised round bowl: about 18 rows of grey stone seating (Kota-like slabs, streaked lighter) stepping up from a
//   small round floor, wrapping round about two thirds of a circle;
// - a raised half-round stage at the open side, and behind it a cream backdrop block with a dark panel in the middle,
//   a door on each side and three black water tanks on its roof; lower cream walls step down beside the stage;
// - stairs down through the seats; at the top a stair comes up from outside inside a steel railing;
// - outside, a tall cream wall following the curve, with a large painted mural of boulders on the side by the road;
// - red and grey pavers round it, and a big concrete plaza with yellow-black kerbs (the plaza is the map's).
// Estimated: the size (about 44 m across, from the OSM buildings next to it and the photos), the number of rows, the
// stage's direction (north, from the top view's layout, not traced), the mural's design (our own boulders, not a copy
// of the painting). Not modelled: the "OPEN AIR THEATRE" lettering.
// Walkable: userData.surface gives the seats, aisles, stage, floor, the top walk and the back stair as ground
// (index.js joins it to the rocks' surface for the player). The aisles have half steps; the seats need a jump.
// Budget: 1 draw call, about 8k triangles.
import { merge } from './kit.js';

const N = 18, R0 = 8.5, T = 0.7, RISE = 0.4, FIRST = 0.45; // rows, first row's radius, tread, rise, first row height
const A = 2.0;                                              // the seats span -A..A radians round the back
const ROUT = R0 + N * T, WALK = 1.3, WALL = 0.4;            // outer edge of the seats, top walkway, outer wall
const TOP = FIRST + (N - 1) * RISE;                         // the top row's height above the floor
const AISLES = [-1.15, 0, 1.15];                            // aisle angles
const STAIR_W = 2.4, STAIR_RISE = 0.22, STAIR_RUN = 0.45;   // the stair up the back, from outside
const STONE = ['#a3abad', '#9aa3a5', '#acb3b3'], RISER = '#899193', AISLE = '#8f9494';
const CREAM = '#e6d6b8', CREAM_DK = '#d2c0a0', STAGE = '#c9c3b5', DARK = '#2c2c2c', DOOR = '#6b4a34', TANK = '#1d1d1d';
const PAVER = '#b27a66', PAVER2 = '#a8a196', STEEL = '#c9ccce';

const rowTop = i => FIRST + i * RISE;

export default function amphitheatre({ THREE, at, heightAt, paint, mergeGeometries, material }) {
  // the floor sits on the highest ground under the inner bowl, so the slope never buries it (the walls go well down)
  let base = -Infinity;
  for (let r = 0; r <= R0 + 4; r += 2) for (let k = 0; k < 12; k++) base = Math.max(base, heightAt(at.x + Math.cos(k * 0.52) * r, at.z + Math.sin(k * 0.52) * r));
  const parts = [];
  const add = (geo, col) => { parts.push(paint(geo, col)); return geo; };
  // a quad from four local points, wound to face `n` (so the single-sided material shows it)
  const quad = (a, b, c, d, n, col) => {
    const g = new THREE.BufferGeometry();
    const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const cross = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]];
    const flip = cross[0] * n[0] + cross[1] * n[1] + cross[2] * n[2] < 0;
    const pts = flip ? [a, c, b, b, c, d] : [a, b, c, b, d, c];
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3));
    g.computeVertexNormals();
    add(g, col);
  };
  // local frame: forward (to the stage) is -z, right is +x; angle phi from +z (the back of the seats) toward +x
  const P = (r, phi, y) => [r * Math.sin(phi), y, r * Math.cos(phi)];
  const out = phi => [Math.sin(phi), 0, Math.cos(phi)];
  const box = (w, h, d, x, y, z, col) => add(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), col);
  const seg = n => Array.from({ length: n + 1 }, (_, k) => -A + (2 * A * k) / n);

  // ---- ground: pavers all round, the floor, the stage
  add(new THREE.CylinderGeometry(ROUT + WALK + 7, ROUT + WALK + 7, 3, 40).translate(0, -1.52, 0), PAVER);
  add(new THREE.CylinderGeometry(ROUT + WALK + 2.5, ROUT + WALK + 2.5, 0.06, 40).translate(0, 0.0, 0), PAVER2);
  add(new THREE.CylinderGeometry(R0, R0, 0.1, 32).translate(0, 0.02, 0), STAGE);
  add(new THREE.CylinderGeometry(7, 7, 0.9, 24, 1, false, -Math.PI / 2, Math.PI).translate(0, 0.45, -8.5), STAGE);   // the stage, round side to the seats
  box(14, 0.9, 1.6, 0, 0, -9.3, STAGE);

  // ---- the seats: per row a tread and its riser, in 40 slices, the slab colour varied slice by slice (streaks)
  const angles = seg(40);
  for (let i = 0; i < N; i++) {
    const r0 = R0 + i * T, r1 = r0 + T, y = rowTop(i), yb = i ? rowTop(i - 1) : 0;
    for (let k = 0; k < 40; k++) {
      const a0 = angles[k], a1 = angles[k + 1], col = STONE[(i * 7 + k * 3 + (k % 5 === 0 ? 1 : 0)) % STONE.length];
      quad(P(r0, a0, y), P(r0, a1, y), P(r1, a0, y), P(r1, a1, y), [0, 1, 0], col);
      quad(P(r0, a0, yb), P(r0, a1, yb), P(r0, a0, y), P(r0, a1, y), [-Math.sin((a0 + a1) / 2), 0, -Math.cos((a0 + a1) / 2)], RISER);
    }
  }
  // the top walk and the outer wall (inside face, top, outside face down below the ground), the parapet
  for (let k = 0; k < 40; k++) {
    const a0 = angles[k], a1 = angles[k + 1], m = (a0 + a1) / 2, rw = ROUT + WALK, ro = rw + WALL, yt = TOP + 1.0;
    quad(P(ROUT, a0, TOP), P(ROUT, a1, TOP), P(rw, a0, TOP), P(rw, a1, TOP), [0, 1, 0], STONE[k % 3]);
    const gap = Math.abs(m) < 0.06; // the opening where the back stair arrives
    if (!gap) {
      quad(P(rw, a0, TOP), P(rw, a1, TOP), P(rw, a0, yt), P(rw, a1, yt), [-Math.sin(m), 0, -Math.cos(m)], CREAM);
      quad(P(rw, a0, yt), P(rw, a1, yt), P(ro, a0, yt), P(ro, a1, yt), [0, 1, 0], CREAM_DK);
    }
    quad(P(ro, a0, -6), P(ro, a1, -6), P(ro, a0, gap ? TOP : yt), P(ro, a1, gap ? TOP : yt), out(m), CREAM);
  }
  // the side walls at both ends of the seats, stepping down with the rows
  for (const s of [-1, 1]) {
    const phi = s * A;
    for (let i = 0; i <= N; i++) {
      const r0 = i ? R0 + (i - 1) * T + (i === 1 ? -0.4 : 0) : R0 - 0.4, r1 = i < N ? R0 + i * T : ROUT + WALK + WALL;
      const y = (i < N ? rowTop(i) : TOP) + 0.9;
      const g = new THREE.BoxGeometry(WALL, y + 3, r1 - r0).translate(0, (y - 3) / 2, (r0 + r1) / 2).rotateY(phi);
      add(g, i % 2 ? CREAM : CREAM_DK);
    }
    // the low wall from the end of the seats to the stage block
    const e = P(R0 - 0.4, phi, 0);
    box(WALL, 1.4, Math.abs(e[2] + 9.3) + 0.4, e[0], 0, (e[2] - 9.3) / 2, CREAM);
  }

  // ---- aisles: half steps down each aisle (two to a row)
  for (const phi of AISLES) for (let i = 0; i < N; i++) {
    const r = R0 + i * T + T * 0.25, y = rowTop(i) - RISE / 2;
    add(new THREE.BoxGeometry(1.2, y + 0.02, T * 0.5).translate(0, (y + 0.02) / 2, r).rotateY(phi), AISLE);
  }

  // ---- the stage block: cream backdrop with a dark panel, a door either side, lower wings, three tanks on the roof
  box(16, 5.4, 5, 0, 0, -12.6, CREAM);
  box(16.4, 0.35, 5.4, 0, 5.4, -12.6, CREAM_DK);
  add(new THREE.PlaneGeometry(5.2, 3.8).translate(0, 2.9, -10.08), DARK);
  for (const x of [-5.2, 5.2]) add(new THREE.PlaneGeometry(1.3, 2.3).translate(x, 2.05, -10.08), DOOR);
  for (const x of [-9.8, 9.8]) { box(3.6, 4.2, 5, x, 0, -12.2, CREAM_DK); box(3.9, 0.3, 5.3, x, 4.2, -12.2, CREAM); }
  for (const x of [-1.6, 0, 1.6]) add(new THREE.CylinderGeometry(0.6, 0.6, 1.3, 12).translate(x, 6.4, -13.6), TANK);

  // ---- the stair up the back from outside, and the steel railing round where it arrives
  const r0 = ROUT + WALK + WALL, steps = Math.ceil(TOP / STAIR_RISE);
  for (let k = 0; k < steps; k++) {
    const y = TOP - (k + 1) * STAIR_RISE, h = Math.max(0.05, y + 3);
    box(STAIR_W, h, STAIR_RUN, 0, -3, r0 + k * STAIR_RUN + STAIR_RUN / 2, k % 2 ? STONE[0] : STONE[1]);
  }
  for (const x of [-STAIR_W / 2, STAIR_W / 2]) {
    for (let k = 0; k <= steps; k += 4) box(0.05, 1.0, 0.05, x, TOP - k * STAIR_RISE, r0 + k * STAIR_RUN, STEEL);
    const L = steps * STAIR_RUN, ang = Math.atan2(TOP, L);
    add(new THREE.CylinderGeometry(0.03, 0.03, Math.hypot(L, TOP), 5).rotateX(Math.PI / 2 - ang).translate(x, TOP / 2 + 1.0, r0 + L / 2), STEEL);
  }
  for (const x of [-STAIR_W / 2 - 0.1, STAIR_W / 2 + 0.1]) { box(0.05, 1.0, 1.6, x, TOP, ROUT + 0.8, STEEL); box(0.05, 0.05, 1.6, x, TOP + 1.0, ROUT + 0.8, STEEL); }
  box(STAIR_W + 0.2, 0.05, 0.05, 0, TOP + 1.0, ROUT, STEEL);

  // ---- the mural on the outside of the wall, on the side facing west (our own boulders, not the real painting)
  const west = Math.atan2(-Math.cos(at.yaw), -Math.sin(at.yaw)); // world -x in the local frame (phi from +z toward +x)
  const wm = Math.max(-A + 0.35, Math.min(A - 0.35, west)), span = 0.55, ro = ROUT + WALK + WALL + 0.03;
  for (let k = 0; k < 12; k++) {
    const a0 = wm - span + (2 * span * k) / 12, a1 = a0 + (2 * span) / 12, n = out((a0 + a1) / 2);
    quad(P(ro, a0, 3.6), P(ro, a1, 3.6), P(ro, a0, TOP - 0.3), P(ro, a1, TOP - 0.3), n, '#a9c4d6'); // sky
    quad(P(ro, a0, 0.6), P(ro, a1, 0.6), P(ro, a0, 3.6), P(ro, a1, 3.6), n, '#b49a6c');             // ground
  }
  const rock = (a, y, w, h, col) => { // an oval boulder painted on the wall
    const g = new THREE.CircleGeometry(1, 14).scale(w, h, 1);
    const m = new THREE.Matrix4().makeRotationY(a).setPosition(...P(ro + 0.02, a, y));
    add(g.applyMatrix4(m), col);
  };
  [[-0.38, 3.4, 2.4, 1.7, '#8f8a83'], [-0.2, 4.6, 1.8, 1.3, '#a29d95'], [-0.05, 3.2, 3.0, 2.0, '#7f7b75'], [0.12, 4.9, 1.6, 1.1, '#9b968e'],
   [0.28, 3.5, 2.2, 1.5, '#8a857e'], [0.42, 4.4, 1.3, 1.0, '#a7a198'], [-0.3, 5.6, 1.2, 0.8, '#9a958d'], [0.05, 5.5, 1.5, 0.9, '#8d8881']]
    .forEach(([da, y, w, h, c]) => rock(wm + da, y, w, h, c));
  for (let k = 0; k < 9; k++) rock(wm - span + 0.08 + k * 0.13, 1.6, 0.9, 1.1, k % 2 ? '#4f7a3a' : '#5e8744'); // shrubs along the foot

  // ---- into the world
  const mesh = new THREE.Mesh(merge(mergeGeometries, parts), material);
  mesh.rotation.y = at.yaw; mesh.position.set(at.x, base, at.z);

  // ground the player can stand on, in world x, z (or -Infinity): seats, aisles, floor, stage, walk, stair, walls
  const cos = Math.cos(at.yaw), sin = Math.sin(at.yaw);
  const local = (x, z) => { const dx = x - at.x, dz = z - at.z; return [dx * cos - dz * sin, dx * sin + dz * cos]; };
  const surfaceLocal = (lx, lz) => {
    const r = Math.hypot(lx, lz), phi = Math.atan2(lx, lz);
    if (Math.abs(lx) < 8 && lz < -10.1 && lz > -15.1) return 5.75;                       // the stage block (a wall)
    if (Math.abs(lx) < 11.6 && lz < -9.7 && lz > -14.7) return 4.5;                       // its wings
    if (lz < -8.5 && lz > -10.1 && Math.abs(lx) < 7) return 0.9;                          // the stage's straight back
    if (lz >= -8.5 && Math.hypot(lx, lz + 8.5) < 7) return 0.9;                           // the half-round stage
    const ro = ROUT + WALK + WALL;
    // the back stair (it goes out along +z from the opening in the wall)
    if (Math.abs(lx) < STAIR_W / 2 && lz > ro - 0.05 && lz < ro + Math.ceil(TOP / STAIR_RISE) * STAIR_RUN) {
      const k = Math.floor((lz - ro) / STAIR_RUN);
      return TOP - (k + 1) * STAIR_RISE;
    }
    if (Math.abs(phi) <= A) {
      if (r < R0) return 0.07;
      if (r < ROUT) {
        const i = Math.min(N - 1, Math.floor((r - R0) / T)), f = (r - R0) / T - i;
        const onAisle = AISLES.some(a => Math.abs(Math.sin(phi - a) * r) < 0.6 && Math.cos(phi - a) > 0);
        return onAisle && f < 0.5 ? rowTop(i) - RISE / 2 : rowTop(i);
      }
      if (r < ROUT + WALK) return TOP;
      if (r < ro + 0.05) return Math.abs(lx) < STAIR_W / 2 && lz > 0 ? TOP : TOP + 1.0;   // the parapet (the opening is level)
      return -Infinity;
    }
    if (Math.abs(Math.abs(phi) - A) < 0.04 && r < ro) return TOP + 0.9;                     // a side wall
    if (r < R0) return 0.07;
    return -Infinity;
  };
  mesh.userData.surface = (x, z) => { const [lx, lz] = local(x, z), h = surfaceLocal(lx, lz); return h === -Infinity ? h : base + h; };
  // keep trees, bushes and rocks off it: a ring round the whole bowl and the stage block
  const ring = [], R = ROUT + WALK + 8;
  for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2, lx = Math.sin(a) * R, lz = Math.cos(a) * R + (Math.cos(a) < 0 ? Math.cos(a) * 4 : 0); ring.push([at.x + lx * cos + lz * sin, at.z - lx * sin + lz * cos]); }
  mesh.userData.clear = [ring];
  return mesh;
}
