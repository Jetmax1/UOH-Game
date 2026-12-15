// trees.js: instanced trees.
//
// Two low-poly prototypes (a round broadleaf and a conifer), each one merged geometry. Trees are grouped into 250 m
// cells with one InstancedMesh per prototype per cell, so whole cells frustum-cull and far cells switch off. Each
// tree gets its own scale, rotation, hue and value (instanceColor), so a grove never looks stamped.
//
// Where they come from: OSM natural=tree points first. Woods are filled with clustered scatter (a jittered grid
// thinned by low-frequency noise, so you get groves and clearings, never an even grid); parks get a sparser scatter.
// Nothing lands on paths, roads, water, pitches, paving or inside buildings.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { palette, solidMaterial } from './look.js';
import { toPts, inside, rng, Grid } from './geom.js';

const CELL = 250;

// color = per-vertex shade; aTint = how much the per-tree colour applies (crown 1, trunk 0)
export function part(geo, color, tint, smoothFrom = null) {
  if (geo.index) geo = geo.toNonIndexed();
  const n = geo.attributes.position.count, c = new Float32Array(n * 3), t = new Float32Array(n).fill(tint), p = geo.attributes.position;
  const lo = new THREE.Box3().setFromBufferAttribute(p);
  for (let i = 0; i < n; i++) {
    const k = tint ? 0.78 + 0.3 * (p.getY(i) - lo.min.y) / (lo.max.y - lo.min.y || 1) : 1; // crowns darken toward the bottom
    c.set([color.r * k, color.g * k, color.b * k], i * 3);
  }
  if (smoothFrom) { // soft round shading: normals point out from the crown centre
    const nrm = geo.attributes.normal;
    for (let i = 0; i < n; i++) { const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i)).sub(smoothFrom).normalize(); nrm.setXYZ(i, v.x, v.y, v.z); }
  }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
  geo.setAttribute('aTint', new THREE.BufferAttribute(t, 1));
  geo.deleteAttribute('uv');
  return geo;
}

function prototypes() {
  const trunk = new THREE.Color(palette.trunk), white = new THREE.Color(1, 1, 1);
  const stem = h => part(new THREE.CylinderGeometry(0.14, 0.22, h, 6).translate(0, h / 2, 0), trunk, 0);
  const blob = (r, x, y, z) => part(new THREE.IcosahedronGeometry(r, 1).scale(1, 0.85, 1).translate(x, y, z), white, 1, new THREE.Vector3(0, 4.0, 0));
  const broad = mergeGeometries([stem(3.2), blob(2.5, 0, 4.4, 0), blob(1.7, 1.3, 3.6, 0.6), blob(1.6, -1.1, 3.8, -0.7)]);
  // UoH: no conifers grow on campus. The second type is a tall, narrow broadleaf (ashoka and the like): a slim
  // stack of crowns, low-detail so the many scattered trees stay cheap
  const slim = (r, y) => part(new THREE.IcosahedronGeometry(r, 0).scale(0.8, 1.25, 0.8).translate(0, y, 0), white, 1, new THREE.Vector3(0, 5.5, 0));
  const conifer = mergeGeometries([stem(2.4), slim(1.3, 3.4), slim(1.1, 5.2), slim(0.8, 6.8)]);
  // UoH (greenery): far versions, ~30 triangles each, drawn beyond palette.treeLod: one crown and a 4-sided trunk,
  // the same size and colour as the near ones (the forest reads as massed crowns at that distance)
  const stemLo = h => part(new THREE.CylinderGeometry(0.16, 0.24, h, 4).translate(0, h / 2, 0), trunk, 0);
  const broadLo = mergeGeometries([stemLo(3.0), part(new THREE.IcosahedronGeometry(2.9, 0).scale(1.05, 0.85, 1.05).translate(0.1, 4.2, 0), white, 1, new THREE.Vector3(0, 4.0, 0))]);
  const slimLo = mergeGeometries([stemLo(2.4), part(new THREE.IcosahedronGeometry(1.3, 0).scale(0.85, 2.6, 0.85).translate(0, 5.0, 0), white, 1, new THREE.Vector3(0, 5.5, 0))]);
  return [broad, conifer, broadLo, slimLo];
}

export function buildTrees(data, heightAt, buildings, ground, avoid = null) {
  const r = rng(42), pts = [];
  const inBuilding = (x, z) => buildings.grid.at(x, z).some(b => inside(b.rings, x, z));
  // UoH: avoid(x, z) keeps trees off the granite outcrops (rocks.js)
  const free = (x, z) => !ground.blocked(x, z) && !avoid?.(x, z) && ![[0, 0], [2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5]].some(([a, b]) => inBuilding(x + a, z + b));
  for (let i = 0; i < data.trees.length; i += 2) if (!inBuilding(data.trees[i], data.trees[i + 1])) pts.push([data.trees[i], data.trees[i + 1], r() < 0.15 ? 1 : 0]);

  // clustered scatter: jittered grid, kept where a low-frequency noise field is high (groves) and the ground is free
  const ph = [r() * 6.3, r() * 6.3, r() * 6.3];
  const grove = (x, z) => (Math.sin(x / 37 + ph[0]) + Math.sin(z / 29 + ph[1]) + Math.sin((x + z) / 53 + ph[2])) / 3;
  const scatter = (ring, step, keep, conifers) => {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of ring[0]) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
    for (let x = x0; x < x1; x += step) for (let z = z0; z < z1; z += step) {
      const px = x + r() * step, pz = z + r() * step;
      if (grove(px, pz) + r() * 0.5 < keep || !inside(ring, px, pz) || !free(px, pz)) continue;
      pts.push([px, pz, r() < conifers ? 1 : 0]);
    }
  };
  for (const a of data.areas) {
    if (a.k === 'wood') scatter(a.rings.map(toPts), 6, -0.35, 0.35);
    else if (a.k === 'park' || (a.k === 'grass' && data.trees.length === 0)) scatter(a.rings.map(toPts), 13, 0.25, 0.1);
    // UoH: OSM maps almost none of the campus's vegetation, yet trees stand nearly everywhere (docs/style-guide.md).
    // A sparse clustered scatter over the whole campus outline; free() keeps it off roads, water and buildings.
    else if (a.k === 'campus') scatter(a.rings.map(toPts), palette.campusTreeStep || 22, palette.campusTreeKeep ?? 0.05, 0.12);
  }

  // UoH (polish): avenues. Roads 6 m and wider are lined on both sides, just beyond the pavement, every ~15 m with
  // gaps, as the campus's main roads are; some of them flowering. A 6 m occupancy grid keeps junctions from crowding.
  const taken = new Set(), cellOf = (x, z) => `${Math.round(x / 6)},${Math.round(z / 6)}`;
  let avenue = 0;
  if (palette.avenueStep) for (const p of data.paths) {
    if (p.k !== 'road' || p.w < 6) continue;
    const line = toPts(p.p), off = p.w / 2 + (palette.pavementWidth ?? 0) + 2.8; // clear of the tree mask's road margin (~2.5 m pixels)
    for (let i = 1; i < line.length; i++) {
      const [ax, az] = line[i - 1], [bx, bz] = line[i], L = Math.hypot(bx - ax, bz - az);
      if (L < 1) continue;
      const ux = (bx - ax) / L, uz = (bz - az) / L;
      for (let d = r() * palette.avenueStep; d < L; d += palette.avenueStep * (0.85 + r() * 0.3)) for (const side of [-1, 1]) {
        if (r() < 0.12) continue; // a gap now and then
        const o = off + r() * 0.8, x = ax + ux * d - uz * o * side, z = az + uz * d + ux * o * side;
        const c = cellOf(x, z);
        if (taken.has(c) || !free(x, z)) continue;
        taken.add(c); avenue++;
        pts.push([x, z, 0, r() < (palette.bloomShare ?? 0) ? 1 : 0]); // [x, z, prototype, flowering]
      }
    }
  }

  // one InstancedMesh per prototype per cell
  const FAR = palette.treeFar ?? 1600; // UoH: shorter on the 5 km campus map and on phones (main.js); trees dissolve before it
  const protos = prototypes(), material = solidMaterial({ far: FAR, near: 0 }), cells = new Map(); // near: set by nature.js
  for (const p of pts) {
    const k = `${Math.floor(p[0] / CELL)},${Math.floor(p[1] / CELL)}`;
    if (!cells.has(k)) cells.set(k, [[], []]);
    cells.get(k)[p[2]].push(p);
  }
  const group = new THREE.Group(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(), up = new THREE.Vector3(0, 1, 0);
  const crowns = palette.crowns.map(c => new THREE.Color(c)), conifer = new THREE.Color(palette.conifer);
  const blooms = (palette.blooms || []).map(c => new THREE.Color(c));
  let triangles = 0;
  for (const lists of cells.values()) lists.forEach((list, kind) => {
    if (!list.length) return;
    const mesh = new THREE.InstancedMesh(protos[kind], material, list.length);
    list.forEach((p, i) => {
      const [x, z, , bloom] = p;
      const s = 0.75 + r() * 0.55, a = r() * Math.PI * 2;
      p[4] = s; p[5] = a; // nature.js gives the model tree at this point the same size and turn
      q.setFromAxisAngle(up, a);
      m4.compose(new THREE.Vector3(x, heightAt(x, z) - 0.15, z), q, new THREE.Vector3(s, s * (0.9 + r() * 0.25), s));
      mesh.setMatrixAt(i, m4);
      col.copy(kind ? conifer : bloom && blooms.length ? blooms[Math.floor(r() * blooms.length)] : crowns[Math.floor(r() * crowns.length)]).offsetHSL((r() - 0.5) * 0.04, (r() - 0.5) * 0.08, (r() - 0.5) * 0.06);
      mesh.setColorAt(i, col);
    });
    mesh.computeBoundingSphere();
    triangles += list.length * protos[kind].attributes.position.count / 3;
    group.add(mesh);
    // the far version shares the instances (matrices and colours), like rocks.js's two boulder levels
    const lo = new THREE.InstancedMesh(protos[kind + 2], material, list.length);
    lo.instanceMatrix = mesh.instanceMatrix; lo.instanceColor = mesh.instanceColor; lo.boundingSphere = mesh.boundingSphere;
    mesh.userData.lo = lo; lo.userData.isLo = true;
    group.add(lo);
  });
  // UoH (greenery): trunks are solid. trunkAt(x, z, r) finds a trunk within r metres of (x, z) (the player walks
  // round them; the camera pulls in rather than sit inside one)
  const trunks = new Grid(8);
  for (const p of pts) { const tr = 0.25 * (p[4] ?? 1); trunks.add([p[0], p[1], tr], p[0] - tr, p[1] - tr, p[0] + tr, p[1] + tr); }
  const trunkAt = (x, z, r = 0) => { for (const t of trunks.at(x, z)) if (Math.hypot(x - t[0], z - t[1]) < t[2] + r) return t; return null; };
  const LOD = palette.treeLod ?? 250;
  const update = cam => {
    for (const m of group.children) {
      if (m.userData.isLo) continue;
      const d = m.boundingSphere.center.distanceTo(cam) - m.boundingSphere.radius, far = d < FAR;
      m.visible = far && d < LOD; m.userData.lo.visible = far && d >= LOD; // a cell is near or far as a whole
    }
  };
  return { group, update, points: pts, material, trunkAt, stats: { trees: pts.length, avenue, drawCalls: group.children.length, triangles } };
}
