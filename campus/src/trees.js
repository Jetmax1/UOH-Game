// trees.js: instanced trees.
//
// This file decides where trees stand and of which kind; species.js grows the kinds, impostors.js draws them from afar
// and nature.js up close. Trees are grouped into 250 m cells, one InstancedMesh each, so whole cells frustum-cull and
// far cells switch off. Each tree gets its own scale, turn, hue and value, so a grove never looks stamped.
//
// Where they come from: OSM natural=tree points first, then the avenues along the bigger roads, then a Poisson-disc
// scatter (poisson.js) over the woods, parks and the whole campus: groves, clearings and lone trees, never a grid.
// Nothing lands on paths, roads, water, pitches, paving or inside buildings.
import * as THREE from 'three';
import { palette } from './look.js';
import { KINDS, named, allTrees, leafAtlas, barkTexture } from './species.js';
import { bakeTrees, cardGeometry, impostorMaterial } from './impostors.js';
import { toPts, inside, rng, Grid } from './geom.js';
import { poissonTile, eachPoint, patches } from './poisson.js';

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

// Which kind stands where (UoH). room: metres to the next trunk; u, w: random numbers 0..1; stand, dry: slow noise over
// the campus, so eucalyptus come in plantations and thorn trees on dry ground. Big trees only where they have room.
const pick = (list, u) => { let t = u * list.reduce((s, [, w]) => s + w, 0); for (const [n, w] of list) if ((t -= w) < 0) return n; return list[0][0]; };
const byName = new Map([...new Set(KINDS.map(k => k.name))].map(n => [n, named(n)]));
export function kindFor({ room = 6, u, w, stand = 0, dry = 0, road = null }) {
  let name;
  if (road !== null) name = w < 0.72 ? ['rain tree', 'neem', 'gulmohar', 'peepal', 'ashoka', 'amaltas'][road % 6] : pick([['neem', 4], ['rain tree', 2], ['gulmohar', 2], ['amaltas', 2], ['mango', 1]], u);
  else if (stand > 0.66 && w < 0.85) name = 'eucalyptus';
  else if (room > 11) name = pick([['rain tree', 4], ['banyan', 3], ['peepal', 3], ['neem', 4], ['mango', 3], ['babul', dry > 0.5 ? 6 : 1]], u);
  else if (room > 7) name = pick([['neem', 6], ['mango', 3], ['peepal', 1.5], ['gulmohar', 1.5], ['amaltas', 1.5], ['wild date palm', 1.5], ['babul', dry > 0.5 ? 7 : 1.5]], u);
  else name = pick([['neem', 6], ['mango', 1.5], ['ashoka', 1.2], ['amaltas', 1.2], ['wild date palm', dry > 0.4 ? 2 : 0.8], ['eucalyptus', 1], ['babul', dry > 0.5 ? 6 : 2]], u);
  const list = byName.get(name);
  return list[Math.floor(((u * 53.7 + w * 7.3) % 1) * list.length)];
}

export function buildTrees(data, heightAt, buildings, ground, avoid = null) {
  const r = rng(42), pts = [];
  const inBuilding = (x, z) => buildings.grid.at(x, z).some(b => inside(b.rings, x, z));
  // UoH: avoid(x, z) keeps trees off the granite outcrops (rocks.js)
  const free = (x, z) => !ground.blocked(x, z) && !avoid?.(x, z) && ![[0, 0], [2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5]].some(([a, b]) => inBuilding(x + a, z + b));
  for (let i = 0; i < data.trees.length; i += 2) if (!inBuilding(data.trees[i], data.trees[i + 1])) pts.push([data.trees[i], data.trees[i + 1], kindFor({ room: 8, u: r(), w: r() })]);
  // a wide crown needs wall-free air: samples round the trunk at most of its reach
  const roomy = (x, z, k) => { const d = (KINDS[k].rx ?? 2) * 0.85; return ![[d, 0], [-d, 0], [0, d], [0, -d]].some(([a, b]) => inBuilding(x + a, z + b)); };
  const slim = [...named('ashoka'), ...named('wild date palm'), ...named('neem')];
  const fit = (x, z, k) => (roomy(x, z, k) ? k : slim.find(s => roomy(x, z, s)) ?? slim[0]);

  // UoH (polish): avenues. Roads 6 m and wider are lined on both sides, just beyond the pavement, every ~15 m with
  // gaps, as the campus's main roads are; some of them flowering. A 6 m occupancy grid keeps junctions from crowding.
  const taken = new Set(), cellOf = (x, z) => `${Math.round(x / 6)},${Math.round(z / 6)}`;
  let avenue = 0, roadNo = 0;
  if (palette.avenueStep) for (const p of data.paths) {
    if (p.k !== 'road' || p.w < 6) continue;
    roadNo++; // each road is mostly planted with one kind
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
        const kind = fit(x, z, kindFor({ u: r(), w: r(), road: roadNo }));
        pts.push([x, z, kind, KINDS[kind].flowers && r() < 0.55 ? 1 : 0]); // [x, z, kind, flowering, size, turn]
      }
    }
  }

  // ---- the scatter: Poisson-disc sampling (poisson.js) with a spacing that changes from place to place, so groves
  // close up, clearings open and lone trees stand between, with no two trunks on top of each other and no rows. The
  // mapped trees and the avenues above come first; the scatter keeps its distance from them.
  const planted = new Grid(16);
  const plantedAdd = p => planted.add(p, p[0] - 5, p[1] - 5, p[0] + 5, p[1] + 5);
  pts.forEach(plantedAdd);
  const crowded = (x, z, gap) => planted.at(x, z).some(p => Math.hypot(p[0] - x, p[1] - z) < gap);
  const stand = patches(71, 130), dry = patches(83, 95);
  const grove = patches(5, 85), tile = poissonTile({ size: 256, rMin: 5, rMax: 48, seed: 42 });
  const areas = data.areas.map(a => {
    const rings = a.rings.map(toPts); let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of rings[0]) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
    return { k: a.k, rings, x0, z0, x1, z1 };
  });
  const within = (a, x, z) => x >= a.x0 && x <= a.x1 && z >= a.z0 && z <= a.z1 && inside(a.rings, x, z);
  const tended = areas.filter(a => a.k === 'wood' || a.k === 'park' || (a.k === 'grass' && data.trees.length === 0));
  const campus = areas.filter(a => a.k === 'campus');
  // UoH: OSM maps almost none of the campus's vegetation, yet trees stand nearly everywhere (docs/style-guide.md)
  const spacingAt = (x, z) => {
    const t = tended.find(a => within(a, x, z));
    if (t) return t.k === 'wood' ? 5.4 : 10;
    const g = grove(x, z), [dense, open] = palette.treeSpacing ?? [6.2, 24]; // metres between trunks: in a grove, in a clearing
    return open + (dense - open) * Math.min(1, Math.max(0, (g - 0.24) / 0.34));
  };
  const zones = campus.length ? campus : tended;
  for (const zone of zones) eachPoint(tile, zone.x0, zone.z0, zone.x1, zone.z1, (x, z, room, u) => {
    const gap = spacingAt(x, z);
    if (room < gap || crowded(x, z, 4.5) || !within(zone, x, z) || !free(x, z)) return;
    // a tree with room to itself grows broad; one in a thicket stays slighter
    const kind = fit(x, z, kindFor({ room, u: (u * 31.3) % 1, w: (u * 17.9) % 1, stand: stand(x, z), dry: dry(x, z) }));
    pts.push([x, z, kind, KINDS[kind].flowers && (u * 11.1) % 1 < 0.45 ? 1 : 0, 0.72 + 0.4 * ((u * 9.7) % 1) + 0.22 * Math.min(1, Math.max(0, (room - 7) / 14))]);
  });

  // ---- drawing: one mesh per cell, all kinds together. Each tree is a card with the picture of its kind (impostors.js);
  // near the player nature.js puts the full model there instead, with the same size, turn and colour.
  const FAR = palette.treeFar ?? 1600; // UoH: shorter on the 5 km campus map and on phones (main.js); trees dissolve before it
  const kinds = allTrees(), material = impostorMaterial(kinds, { far: FAR, near: 0 }), card = cardGeometry(), cells = new Map(); // near: set by nature.js
  const group = new THREE.Group(), casters = new THREE.Group(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  const greens = kinds.map(k => k.spec.greens.map(c => new THREE.Color(c))), blooms = (palette.blooms || []).map(c => new THREE.Color(c));
  const colors = pts.map(p => {
    const [, , kind, bloom] = p, list = bloom && blooms.length ? blooms : greens[kind];
    p[4] ??= 0.78 + r() * 0.42; p[5] = r() * Math.PI * 2;
    return list[Math.floor(r() * list.length)].clone().offsetHSL((r() - 0.5) * 0.035, (r() - 0.5) * 0.08, (r() - 0.5) * 0.06);
  });
  pts.forEach((p, i) => { const k = `${Math.floor(p[0] / CELL)},${Math.floor(p[1] / CELL)}`; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(i); });
  const at = p => m4.compose(new THREE.Vector3(p[0], heightAt(p[0], p[1]) - 0.12, p[1]), q.setFromAxisAngle(up, p[5]), new THREE.Vector3(p[4], p[4], p[4]));
  for (const list of cells.values()) {
    const geo = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(card.attributes)) geo.setAttribute(k, a); geo.boundingSphere = card.boundingSphere;
    geo.setAttribute('aKind', new THREE.InstancedBufferAttribute(new Float32Array(list.map(i => pts[i][2])), 1));
    const mesh = new THREE.InstancedMesh(geo, material, list.length);
    list.forEach((i, n) => { mesh.setMatrixAt(n, at(pts[i])); mesh.setColorAt(n, colors[i]); });
    mesh.computeBoundingSphere(); group.add(mesh);
    // the shapes that cast their shadows (shadows.js), one mesh per kind; never drawn on screen
    const per = new Map(); for (const i of list) { const k = pts[i][2]; if (!per.has(k)) per.set(k, []); per.get(k).push(i); }
    for (const [k, own] of per) { const c = new THREE.InstancedMesh(kinds[k].solid, material, own.length); own.forEach((i, n) => c.setMatrixAt(n, at(pts[i]))); c.computeBoundingSphere(); casters.add(c); }
  }
  /** Photograph the kinds (needs the graphics card; call once before the first frame). */
  const bake = (renderer, tile) => { const tex = { leaves: leafAtlas(tile < 140 ? 128 : 256), bark: barkTexture() }; material.uniforms.uAtlas.value = bakeTrees(renderer, kinds, tex.leaves, tex.bark, tile); return tex; };
  // UoH (greenery): trunks are solid. trunkAt(x, z, r) finds a trunk within r metres of (x, z) (the player walks
  // round them; the camera pulls in rather than sit inside one)
  const trunks = new Grid(8);
  for (const p of pts) { const tr = (KINDS[p[2]].r + 0.04) * p[4]; trunks.add([p[0], p[1], tr], p[0] - tr, p[1] - tr, p[0] + tr, p[1] + tr); }
  // metres to the nearest trunk, looking up to 9 m (Infinity beyond): what grows under it depends on this (foliage.js)
  const around = new Grid(9);
  for (const p of pts) around.add(p, p[0] - 9, p[1] - 9, p[0] + 9, p[1] + 9);
  const distanceTo = (x, z) => { let d = Infinity; for (const p of around.at(x, z)) d = Math.min(d, Math.hypot(p[0] - x, p[1] - z)); return d <= 9 ? d : Infinity; };
  const trunkAt = (x, z, r = 0) => { for (const t of trunks.at(x, z)) if (Math.hypot(x - t[0], z - t[1]) < t[2] + r) return t; return null; };
  const update = cam => { for (const m of group.children) m.visible = m.boundingSphere.center.distanceTo(cam) - m.boundingSphere.radius < FAR; };
  const count = {}; for (const p of pts) { const n = kinds[p[2]].name; count[n] = (count[n] || 0) + 1; }
  return { group, casters, bake, update, points: pts, colors, kinds, material, trunkAt, distanceTo, stats: { trees: pts.length, avenue, kinds: count, drawCalls: group.children.length, triangles: pts.length * 2 } };
}
