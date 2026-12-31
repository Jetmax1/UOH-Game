// trees.js: instanced trees.
//
// This file decides where trees stand and of which kind; species.js grows the kinds, impostors.js draws them from afar
// and nature.js up close. Trees are grouped into 250 m cells, one InstancedMesh each, so whole cells frustum-cull and
// far cells switch off. Each tree gets its own scale, turn, hue and value, so a grove never looks stamped.
//
// Where they come from: OSM natural=tree points first, then the real trees of the canopy height map (treemap.js), at
// their real heights, then the avenues along the bigger roads where the map shows no tree, then a Poisson-disc scatter
// (poisson.js) that fills the gaps, so that the forest closes: thick where the map is green, looser on open ground.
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
// h: a real tree's height (m), where it is known.
export function kindFor({ room = 6, u, w, stand = 0, dry = 0, road = null, h = null }) {
  let name;
  if (h !== null && stand > 0.66 && h > 4 && w < 0.85) name = 'eucalyptus';
  else if (h !== null) name = pick(h > 9 ? [['rain tree', 4], ['copper pod', 4], ['peepal', 3], ['banyan', 2], ['eucalyptus', 2], ['neem', 3]]
    : h > 6 ? [['neem', 6], ['copper pod', 4], ['mango', 3], ['gulmohar', 2], ['ashoka', 1], ['peepal', 1]]
      : h > 3.6 ? [['neem', 5], ['gulmohar', 2], ['mango', 2], ['amaltas', 2], ['babul', dry > 0.5 ? 6 : 2], ['wild date palm', 1]]
        : [['babul', 6], ['neem', 2], ['amaltas', 1], ['wild date palm', dry > 0.4 ? 1.5 : 0.6]], u);
  else if (road !== null) name = w < 0.72 ? ['rain tree', 'neem', 'gulmohar', 'peepal', 'copper pod', 'ashoka'][road % 6] : pick([['neem', 4], ['rain tree', 2], ['copper pod', 3], ['gulmohar', 1], ['mango', 1]], u);
  else if (stand > 0.66 && w < 0.85) name = 'eucalyptus';
  else if (room > 11) name = pick([['rain tree', 4], ['banyan', 3], ['peepal', 3], ['neem', 4], ['mango', 3], ['babul', dry > 0.5 ? 6 : 1]], u);
  else if (room > 7) name = pick([['neem', 6], ['mango', 3], ['peepal', 1.5], ['copper pod', 2], ['gulmohar', 1.5], ['amaltas', 1.5], ['wild date palm', 1.5], ['babul', dry > 0.5 ? 7 : 1.5]], u);
  else name = pick([['neem', 6], ['mango', 1.5], ['ashoka', 1.2], ['amaltas', 1.2], ['wild date palm', dry > 0.4 ? 2 : 0.8], ['eucalyptus', 1], ['babul', dry > 0.5 ? 6 : 2]], u);
  const list = byName.get(name);
  return list[Math.floor(((u * 53.7 + w * 7.3) % 1) * list.length)];
}

/** real: the trees of the canopy height map (treemap.js), or null: then the whole campus is scattered. */
export function buildTrees(data, heightAt, buildings, ground, avoid = null, real = null, extra = []) {
  // one record per tree, shared by everything that needs it (nature.js too): there are well over 100,000 of them.
  // k: its kind; real: from a map (1) or filled in (0); s: size; a: turn; y: its foot; i: its place in `tints`
  const r = rng(42), pts = [], tree = (x, z, k, real = 0, s = 0.78 + r() * 0.42) => ({ x, z, k, real, s, a: 0, y: 0, i: 0 });
  const inBuilding = (x, z) => buildings.grid.at(x, z).some(b => inside(b.rings, x, z));
  // UoH: avoid(x, z) keeps trees off the granite outcrops (rocks.js)
  const free = (x, z) => !ground.blocked(x, z) && !avoid?.(x, z) && ![[0, 0], [2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5]].some(([a, b]) => inBuilding(x + a, z + b));
  for (let i = 0; i < data.trees.length; i += 2) if (!inBuilding(data.trees[i], data.trees[i + 1])) pts.push(tree(data.trees[i], data.trees[i + 1], kindFor({ room: 8, u: r(), w: r() }), 1));
  // a wide crown needs wall-free air: samples round the trunk at most of its reach
  const roomy = (x, z, k) => { const d = (KINDS[k].rx ?? 2) * 0.85; return ![[d, 0], [-d, 0], [0, d], [0, -d]].some(([a, b]) => inBuilding(x + a, z + b)); };
  const slim = [...named('ashoka'), ...named('wild date palm'), ...named('neem')];
  const fit = (x, z, k) => (roomy(x, z, k) ? k : slim.find(s => roomy(x, z, s)) ?? slim[0]);

  const planted = new Grid(16);
  const plantedAdd = p => planted.add(p, p.x - 7, p.z - 7, p.x + 7, p.z + 7);
  const crowded = (x, z, gap) => planted.at(x, z).some(p => (p.x - x) ** 2 + (p.z - z) ** 2 < gap * gap); // gap: up to 7 m
  const stand = patches(71, 130), dry = patches(83, 95), grown = allTrees();
  pts.forEach(plantedAdd);

  // UoH: the real trees. The map's heights are those of the leaves its satellite saw, a little under the tips.
  const sized = (k, h) => Math.min(1.35, Math.max(0.42, h / grown[k].H));
  if (real) for (let i = 0; i < real.count; i++) {
    const [x0, z0, h] = real.at(i), x = x0 + (r() - 0.5) * 0.8, z = z0 + (r() - 0.5) * 0.8, u = r(), w = r(); // off the map's metre grid
    if (crowded(x, z, 3.6) || !free(x, z)) continue;
    const kind = fit(x, z, kindFor({ u, w, stand: stand(x, z), dry: dry(x, z), h })), p = tree(x, z, kind, 1, sized(kind, h * 1.12 + 1.2));
    pts.push(p); plantedAdd(p);
  }
  const mapped = pts.length;

  // UoH (polish): avenues. Roads 6 m and wider are lined on both sides, just beyond the pavement, every ~15 m with
  // gaps, as the campus's main roads are, wherever the map has no tree already. A 6 m occupancy grid keeps junctions from crowding.
  const taken = new Set(), cellOf = (x, z) => `${Math.round(x / 6)},${Math.round(z / 6)}`;
  let avenue = 0, roadNo = 0; const rows = [];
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
        if (taken.has(c) || crowded(x, z, 7) || !free(x, z)) continue;
        taken.add(c); avenue++;
        const kind = fit(x, z, kindFor({ u: r(), w: r(), road: roadNo }));
        rows.push(tree(x, z, kind));
      }
    }
  }

  // ---- the scatter: Poisson-disc sampling (poisson.js) with a spacing that changes from place to place, so groves
  // close up, clearings open and lone trees stand between, with no two trunks on top of each other and no rows. The
  // mapped trees and the avenues above come first; the scatter keeps its distance from them.
  for (const p of rows) { pts.push(p); plantedAdd(p); }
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
    if (real) { // forest wherever the map shows some, and in our groves; looser on what is really open ground
      const [thick, loose] = palette.treeFill ?? [5.6, 10], c = Math.min(1, real.coverAt(x, z) / 0.3), v = Math.min(1, Math.max(0, (g - 0.3) / 0.3));
      return loose + (thick - loose) * Math.max(c, v * 0.75);
    }
    return open + (dense - open) * Math.min(1, Math.max(0, (g - 0.24) / 0.34));
  };
  const zones = campus.length ? campus : tended;
  for (const zone of zones) eachPoint(tile, zone.x0, zone.z0, zone.x1, zone.z1, (x, z, room, u) => {
    const gap = spacingAt(x, z);
    if (room < gap || crowded(x, z, 4.5) || !within(zone, x, z) || !free(x, z)) return;
    // a tree with room to itself grows broad; one in a thicket stays slighter
    const kind = fit(x, z, kindFor({ room, u: (u * 31.3) % 1, w: (u * 17.9) % 1, stand: stand(x, z), dry: dry(x, z) }));
    pts.push(tree(x, z, kind, 0, 0.72 + 0.4 * ((u * 9.7) % 1) + 0.22 * Math.min(1, Math.max(0, (room - 7) / 14))));
  });

  // UoH: the lower storey. Under a closed canopy, thickets fill the space between the trunks, so that one cannot see
  // far into the forest; they keep off trunks, paths and everything else the trees keep off.
  const shrubs = named('lantana'), shrubGap = palette.thicketGap ?? 5; let thickets = 0;
  if (real && shrubGap) for (const zone of zones) eachPoint(tile, zone.x0 + 77, zone.z0 + 131, zone.x1, zone.z1, (x0, z0, room, u) => {
    const x = x0 + 2.3, z = z0 + 1.7, c = real.coverAt(x, z); // off the trees' own points of the same tile
    if (c < 0.3 || room < shrubGap + (1 - Math.min(1, c / 0.65)) * 5 || crowded(x, z, 1.9) || !within(zone, x, z) || !free(x, z) || ![[2.2, 0], [-2.2, 0], [0, 2.2], [0, -2.2]].every(([a, b]) => free(x + a, z + b))) return;
    pts.push(tree(x, z, shrubs[0], 0, 0.7 + 0.55 * ((u * 13.1) % 1))); thickets++;
  });

  // UoH: the shrubs along the roads' dividers (dividers.js): small thickets that stand on the bed, not on the ground
  for (const [x, z, s, y] of extra) { const p = tree(x, z, shrubs[0], 0, s); p.y = y; pts.push(p); thickets++; }

  // ---- drawing: one mesh per cell, all kinds together. Each tree is a card with the picture of its kind (impostors.js);
  // near the player nature.js puts the full model there instead, with the same size, turn and colour.
  const FAR = palette.treeFar ?? 1600; // UoH: shorter on the 5 km campus map and on phones (main.js); trees dissolve before it
  const kinds = allTrees(), material = impostorMaterial(kinds, { far: FAR, near: 0 }), card = cardGeometry(), cells = new Map(); // near: set by nature.js
  const group = new THREE.Group(), casters = new THREE.Group(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  const greens = kinds.map(k => k.spec.greens.map(c => new THREE.Color(c)));
  const tints = new Float32Array(pts.length * 3), tint = new THREE.Color();
  pts.forEach((p, i) => {
    const list = greens[p.k]; p.i = i; p.a = r() * Math.PI * 2; p.y ||= heightAt(p.x, p.z) - 0.12;
    tint.copy(list[Math.floor(r() * list.length)]).offsetHSL((r() - 0.5) * 0.035, (r() - 0.5) * 0.08, (r() - 0.5) * 0.06).toArray(tints, i * 3);
    const k = `${Math.floor(p.x / CELL)},${Math.floor(p.z / CELL)}`; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(p);
  });
  const tintOf = p => tint.fromArray(tints, p.i * 3), foot = new THREE.Vector3(), size = new THREE.Vector3();
  const at = p => m4.compose(foot.set(p.x, p.y, p.z), q.setFromAxisAngle(up, p.a), size.setScalar(p.s));
  for (const list of cells.values()) {
    const geo = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(card.attributes)) geo.setAttribute(k, a); geo.boundingSphere = card.boundingSphere;
    geo.setAttribute('aKind', new THREE.InstancedBufferAttribute(new Float32Array(list.map(p => p.k)), 1));
    const mesh = new THREE.InstancedMesh(geo, material, list.length);
    list.forEach((p, n) => { mesh.setMatrixAt(n, at(p)); mesh.setColorAt(n, tintOf(p)); });
    mesh.computeBoundingSphere(); group.add(mesh);
    // the shapes that cast their shadows (shadows.js), one mesh per kind; never drawn on screen
    const per = new Map(); for (const p of list) { if (!per.has(p.k)) per.set(p.k, []); per.get(p.k).push(p); }
    for (const [k, own] of per) { const c = new THREE.InstancedMesh(kinds[k].solid, material, own.length); own.forEach((p, n) => c.setMatrixAt(n, at(p))); c.computeBoundingSphere(); casters.add(c); }
  }
  /** Photograph the kinds (needs the graphics card; call once before the first frame). */
  const bake = (renderer, tile) => { const tex = { leaves: leafAtlas(tile < 140 ? 128 : 256), bark: barkTexture() }; material.uniforms.uAtlas.value = bakeTrees(renderer, kinds, tex.leaves, tex.bark, tile); return tex; };
  // the trunks by 9 m square. Thickets are left out: one can push through them, and they give no shade to grow in
  const around = new Grid(9);
  for (const p of pts) if (!KINDS[p.k].shrub) around.add(p, p.x, p.z, p.x, p.z);
  // metres to the nearest trunk, looking up to 9 m (Infinity beyond): what grows under it depends on this (foliage.js)
  const distanceTo = (x, z) => { let d = 81; for (let i = -9; i <= 9; i += 9) for (let j = -9; j <= 9; j += 9) for (const p of around.at(x + i, z + j)) d = Math.min(d, (p.x - x) ** 2 + (p.z - z) ** 2); return d < 81 ? Math.sqrt(d) : Infinity; };
  // UoH (greenery): trunks are solid. trunkAt(x, z, r) finds a trunk [x, z, radius] within r metres (up to 7) of (x, z):
  // the player walks round them; the camera pulls in rather than sit inside one
  const trunkAt = (x, z, r = 0) => {
    for (let i = -9; i <= 9; i += 9) for (let j = -9; j <= 9; j += 9) for (const p of around.at(x + i, z + j)) { const t = (KINDS[p.k].r + 0.04) * p.s; if ((x - p.x) ** 2 + (z - p.z) ** 2 < (t + r) ** 2) return [p.x, p.z, t]; }
    return null;
  };
  const update = cam => { for (const m of group.children) m.visible = m.boundingSphere.center.distanceTo(cam) - m.boundingSphere.radius < FAR; };
  const count = {}; for (const p of pts) { const n = kinds[p.k].name; count[n] = (count[n] || 0) + 1; }
  return { group, casters, bake, update, points: pts, tintOf, kinds, material, trunkAt, distanceTo, stats: { trees: pts.length - thickets, thickets, mapped, avenue, kinds: count, drawCalls: group.children.length, triangles: pts.length * 2 } };
}
