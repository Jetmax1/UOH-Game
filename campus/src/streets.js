// streets.js: street furniture along the campus roads (UoH polish). For now, street lamps.
//
// Roads 7 m and wider get a lamp every palette.lampStep metres, on the pavement just behind the kerb, alternating
// sides, its arm reaching over the road. One merged lamp geometry, instanced per 250 m cell (one draw call each);
// lamps dissolve out at palette.lampFar like trees and rocks (solidMaterial({ far })).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { palette, solidMaterial, paint } from './look.js';
import { toPts, inside, rng, closest, Grid } from './geom.js';

const CELL = 250;

// A lamp in local space: pole at the origin, arm along +x (toward the road).
function lamp() {
  const pole = '#55585b', head = '#e9e4d6';
  const parts = [
    paint(new THREE.CylinderGeometry(0.06, 0.09, 6.6, 6).translate(0, 3.3, 0), pole),
    paint(new THREE.CylinderGeometry(0.16, 0.2, 0.5, 6).translate(0, 0.25, 0), pole), // base
    paint(new THREE.BoxGeometry(1.5, 0.07, 0.07).translate(0.72, 6.5, 0), pole),     // arm
    paint(new THREE.BoxGeometry(0.55, 0.12, 0.26).translate(1.45, 6.44, 0), head),    // lamp head
  ].map(g => { g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; });
  return mergeGeometries(parts);
}

export function buildStreets(data, heightAt, buildings, avoid = null, middle = null) {
  const group = new THREE.Group(), step = palette.lampStep;
  if (!step) return { group, update() {}, stats: { lamps: 0, drawCalls: 0 } };
  const r = rng(77), cells = new Map(), off = palette.pavementWidth ? 0.7 : 0.5;
  const inBuilding = (x, z) => buildings.grid.at(x, z).some(b => inside(b.rings, x, z));
  // every road and path segment, so a lamp placed beside one road never lands on another at a junction
  const segs = new Grid(20);
  for (const p of data.paths) {
    const pts = toPts(p.p), m = p.w / 2 + 0.3;
    for (let i = 1; i < pts.length; i++) {
      const [ax, az] = pts[i - 1], [bx, bz] = pts[i];
      segs.add([ax, az, bx, bz, m], Math.min(ax, bx) - m, Math.min(az, bz) - m, Math.max(ax, bx) + m, Math.max(az, bz) + m);
    }
  }
  const onRoad = (x, z) => segs.at(x, z).some(([ax, az, bx, bz, m]) => closest(x, z, ax, az, bx, bz)[2] < m * m);
  const taken = new Set();
  let n = 0;
  for (const p of data.paths) {
    if (p.k !== 'road' || p.w < 7) continue;
    const line = toPts(p.p);
    let side = r() < 0.5 ? -1 : 1, carry = r() * step;
    for (let i = 1; i < line.length; i++) {
      const [ax, az] = line[i - 1], [bx, bz] = line[i], L = Math.hypot(bx - ax, bz - az);
      if (L < 0.5) continue;
      const ux = (bx - ax) / L, uz = (bz - az) / L;
      for (let d = carry; d < L; d += step) {
        side = -side;
        const o = p.w / 2 + off; if (middle?.(ax + ux * d - uz * o * side, az + uz * d + ux * o * side)) side = -side; // on a dual road: the outer side
        const x = ax + ux * d - uz * o * side, z = az + uz * d + ux * o * side;
        const key = `${Math.round(x / 12)},${Math.round(z / 12)}`; // no two lamps within ~12 m (junctions)
        if (taken.has(key) || inBuilding(x, z) || onRoad(x, z) || avoid?.(x, z)) continue;
        taken.add(key);
        // the arm (+x) points back across the road: toward (uz * side, -ux * side)
        const yaw = Math.atan2(-(-ux * side), uz * side);
        const k = `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;
        if (!cells.has(k)) cells.set(k, []);
        cells.get(k).push([x, z, yaw]); n++;
      }
      carry = (carry - L) % step; if (carry < 0) carry += step;
    }
  }
  const geo = lamp(), material = solidMaterial({ far: palette.lampFar ?? 320 }), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  for (const list of cells.values()) {
    const mesh = new THREE.InstancedMesh(geo, material, list.length);
    list.forEach(([x, z, yaw], i) => { q.setFromAxisAngle(up, yaw); mesh.setMatrixAt(i, m4.compose(new THREE.Vector3(x, heightAt(x, z) - 0.05, z), q, new THREE.Vector3(1, 1, 1))); });
    mesh.computeBoundingSphere();
    group.add(mesh);
  }
  const FAR = palette.lampFar ?? 320;
  const update = cam => { for (const m of group.children) m.visible = m.boundingSphere.center.distanceTo(cam) - m.boundingSphere.radius < FAR; };
  return { group, update, stats: { lamps: n, drawCalls: group.children.length, triangles: n * geo.attributes.position.count / 3 } };
}
