// bikes.js: bike stands around the campus (UoH). Walk up to one and the HUD offers a ride (E, or the 🚲 button).
//
// A stand is a low rack with three parked bicycles of different colours and a blue sign post. Stands go by the Main
// Gate (where the player starts) and by the hostels, the library, canteens, shops and sports grounds: each on the
// pavement of the nearest road, the bikes square to the kerb. Never on a road's carriageway, in a building or in water.
// The player can still ride from anywhere (E / 🚲); the stands make the bike something you find in the world.
// Each stand is one merged mesh (one draw call) that dissolves out at palette.bikeStandFar.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { palette, solidMaterial, paint } from './look.js';
import { buildBike, buildScooter } from './avatar.js';
import { toPts, inside, closest, Grid } from './geom.js';

const NEAR = 3.5;                                            // how close the player must be for the prompt (m)
const KINDS = new Set(['hostel', 'library', 'food', 'shop', 'sports']);
const FRAMES = ['#2f6f9a', '#4f7f3a', '#d1a23a', '#b8402f']; // blue, green, yellow, red

function rod(a, b, r, hex) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B);
  const g = new THREE.CylinderGeometry(r, r, L, 6);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()));
  g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
  const out = paint(g, hex); out.deleteAttribute('uv'); return out.index ? out.toNonIndexed() : out;
}

// One stand in local space: the row runs along x, bikes face -z (toward the road), the sign at the row's end.
function standGeometry(seed) {
  const parts = [], steel = '#8e9194', mat = new THREE.MeshBasicMaterial();
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 0.75;
    // a hoop to lean on, then the bike in it
    parts.push(rod([x - 0.03, 0, 0.1], [x - 0.03, 0.62, 0.1], 0.025, steel), rod([x - 0.03, 0.62, 0.1], [x - 0.03, 0.62, -0.25], 0.025, steel),
      rod([x - 0.03, 0.62, -0.25], [x - 0.03, 0, -0.25], 0.025, steel));
    const { bike } = buildBike(mat, FRAMES[(seed + i) % FRAMES.length]);
    bike.position.set(x + 0.06, 0, 0); bike.rotation.z = 0.04; // leaning very slightly on the hoop
    bike.updateMatrixWorld(true);
    bike.traverse(o => { if (o.isMesh) parts.push(o.geometry.clone().applyMatrix4(o.matrixWorld)); });
  }
  parts.push(rod([-1.3, 0, 0.1], [1.3, 0, 0.1], 0.03, steel));                       // ground rail
  // and a parked scooter beside the rack (UoH): R rides one
  const { scooter } = buildScooter(mat, ['#c3c9cf', '#9c2f2a', '#2f5d8a', '#e8e3d6'][seed % 4]);
  scooter.position.set(-2.3, 0, 0); scooter.rotation.y = 0.2; scooter.updateMatrixWorld(true);
  scooter.traverse(o => { if (o.isMesh) parts.push(o.geometry.clone().applyMatrix4(o.matrixWorld)); });
  parts.push(rod([1.6, 0, 0], [1.6, 2.2, 0], 0.035, '#55585b'));                      // sign post
  const sign = paint(new THREE.BoxGeometry(0.5, 0.5, 0.04).translate(1.6, 2.0, -0.02), '#2f5d8a'); sign.deleteAttribute('uv');
  const mark = paint(new THREE.TorusGeometry(0.09, 0.022, 4, 12).translate(1.49, 1.95, -0.045), '#f4f0e6'); mark.deleteAttribute('uv'); // a white wheel
  const mark2 = paint(new THREE.TorusGeometry(0.09, 0.022, 4, 12).translate(1.71, 1.95, -0.045), '#f4f0e6'); mark2.deleteAttribute('uv');
  parts.push(sign.toNonIndexed(), mark.toNonIndexed(), mark2.toNonIndexed());
  return mergeGeometries(parts);
}

export function buildBikeStands(data, heightAt, buildings) {
  const group = new THREE.Group(), stands = [];
  const inBuilding = (x, z) => buildings.grid.at(x, z).some(b => inside(b.rings, x, z));
  const water = data.areas.filter(a => a.k === 'water').map(a => a.rings.map(toPts));
  const wet = (x, z) => water.some(rings => inside(rings, x, z));
  const roads = data.paths.filter(p => p.k === 'road').map(p => ({ w: p.w, pts: toPts(p.p) }));
  const segs = new Grid(20);
  for (const p of data.paths) {
    const pts = toPts(p.p), m = p.w / 2 + 0.4;
    for (let i = 1; i < pts.length; i++) {
      const [ax, az] = pts[i - 1], [bx, bz] = pts[i];
      segs.add([ax, az, bx, bz, m], Math.min(ax, bx) - m, Math.min(az, bz) - m, Math.max(ax, bx) + m, Math.max(az, bz) + m);
    }
  }
  const onRoad = (x, z) => segs.at(x, z).some(([ax, az, bx, bz, m]) => closest(x, z, ax, az, bx, bz)[2] < m * m);
  // a stand's footprint: the rack row (±1.4 m) and the bikes' length (±1 m) must all be clear
  const clear = (x, z, ux, uz) => [-2.9, -1.7, 0, 1.7].every(s => [-1, 0, 0.9].every(t => {
    const px = x + ux * s - uz * t, pz = z + uz * s + ux * t;
    return !inBuilding(px, pz) && !onRoad(px, pz) && !wet(px, pz);
  }));

  // anchors: the spawn (the Main Gate) first, then places from the discovery book
  const anchors = [];
  if (data.spawn) anchors.push({ key: 'main_gate', name: 'Main Gate', x: data.spawn.x, z: data.spawn.z });
  for (const p of data.places || []) if (KINDS.has(p.category)) anchors.push({ key: p.key, name: p.short || p.name, x: p.x, z: p.z });

  for (const a of anchors) {
    // the nearest road within 80 m; try spots along it, nearest first, on the side facing the place
    let best = null;
    for (const r of roads) for (let i = 1; i < r.pts.length; i++) {
      const c = closest(a.x, a.z, ...r.pts[i - 1], ...r.pts[i]);
      if (c[2] < 80 * 80 && (!best || c[2] < best.d)) best = { d: c[2], r, i, c };
    }
    if (!best) continue;
    const [ax, az] = best.r.pts[best.i - 1], [bx, bz] = best.r.pts[best.i], L = Math.hypot(bx - ax, bz - az) || 1;
    const ux = (bx - ax) / L, uz = (bz - az) / L;
    let side = Math.sign(-uz * (a.x - best.c[0]) + ux * (a.z - best.c[1])) || 1; // which side of the road the place is on
    const off = best.r.w / 2 + (best.r.w >= 6 ? (palette.pavementWidth ?? 1.8) : 0) + 1.6;
    let spot = null;
    for (const t of [0, 6, -6, 12, -12, 20, -20]) for (const s of [side, -side]) {
      const x = best.c[0] + ux * t - uz * off * s, z = best.c[1] + uz * t + ux * off * s;
      if (!spot && clear(x, z, ux, uz)) spot = { x, z, s };
    }
    if (!spot || stands.some(o => Math.hypot(o.x - spot.x, o.z - spot.z) < 40)) continue; // no two stands within 40 m
    // bikes face the road: local -z points from the stand toward the road, i.e. (uz * s, -ux * s)
    const yaw = Math.atan2(-uz * spot.s, ux * spot.s); // local -z → (-sin, -cos) of yaw = toward the road
    stands.push({ key: a.key, name: a.name, x: spot.x, z: spot.z, yaw });
  }

  const far = palette.bikeStandFar ?? 300, material = solidMaterial({ far });
  const shapes = new Map(); // only FRAMES.length colour orders exist: share their geometry between stands
  const shapeOf = i => { const k = i % FRAMES.length; if (!shapes.has(k)) { const g = standGeometry(k); g.computeBoundingSphere(); shapes.set(k, g); } return shapes.get(k); };
  stands.forEach((s, i) => {
    const mesh = new THREE.Mesh(shapeOf(i), material);
    mesh.position.set(s.x, heightAt(s.x, s.z) - 0.02, s.z); mesh.rotation.y = s.yaw;
    group.add(mesh);
  });
  const update = cam => { for (const m of group.children) m.visible = m.position.distanceTo(cam) < far; };
  /** Is (x, z) within a stand's clear zone? Trees (with their crowns) and lamps keep out of it. */
  const places = new Grid(10); for (const s of stands) places.add(s, s.x - 4.5, s.z - 4.5, s.x + 4.5, s.z + 4.5);
  const occupied = (x, z) => places.at(x, z).some(s => Math.hypot(s.x - x, s.z - z) < 4.5);
  /** The stand the player is standing at, or null. */
  const near = (x, z) => stands.find(s => Math.hypot(s.x - x, s.z - z) < NEAR + 1.4) || null;
  return { group, stands, update, near, occupied, stats: { stands: stands.length, drawCalls: stands.length } };
}
