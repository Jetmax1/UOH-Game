// nature.js: the campus's greenery up close (UoH), with Quaternius' CC0 "Stylized Nature MegaKit" models
// (slimmed into campus/public/models/nature/ by tools/assets/prepare-models.mjs).
//
// - Model trees: every tree trees.js placed gets its full model (species.js) near the player (palette.modelTreeNear),
//   the same size and turn as its far picture (impostors.js). The two
//   cross-dissolve with the same dither over one band, so each pixel shows exactly one of them: no pop, no doubled tree.
// - Round the buildings: low plants along the walls and bushes in a broken ring at the lawns' edge.
// - The scrub (rocks.js) up close: a leafy model bush in place of each faceted one, by the same dissolve.
// - The ground layer everywhere else (foliage.js): grass, undergrowth beneath the trees, flowers, near the player only.
// - UoH (lake shores): reeds standing in the shallows, pebbles and the odd rock at the water's edge, ferns and clover
//   on the bank, now and then a dead tree (positions from water.js's lakes; placed by the game, not surveyed).
// Everything is drawn from pools (one InstancedMesh per model part) holding only what is near the camera.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { palette, natureMaterial, solidMaterial } from './look.js';
import { toPts, inside, area, rng, closest, Grid } from './geom.js';
import { buildFoliage, tuftGeometry } from './foliage.js';

const BASE = 'models/nature/';

async function loadParts(loader, name) {
  const g = await loader.loadAsync(BASE + name + '.gltf'), parts = [];
  g.scene.updateMatrixWorld(true);
  g.scene.traverse(o => {
    if (!o.isMesh) return;
    const geo = o.geometry.clone().applyMatrix4(o.matrixWorld);
    for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(k)) geo.deleteAttribute(k);
    parts.push({ geo, map: o.material.map || null, name: o.material.name || '' });
  });
  const box = new THREE.Box3(); for (const p of parts) { p.geo.computeBoundingBox(); box.union(p.geo.boundingBox); }
  return { parts, height: box.max.y - box.min.y };
}

// A pool: one InstancedMesh per model part, refilled with only the items within `far` of the camera whenever the
// camera has moved a few metres. So exactly the nearby trees or plants are drawn (the shader dissolves the outermost
// band), whatever the size of the campus: a few dozen trees, not the whole 250 m cells around the player.
class Pool {
  constructor(group, model, items, { far, materialFor, colorFor }) {
    this.items = items; this.far = far; this.last = null;
    this.grid = new Map(); this.cell = 25;
    for (const it of items) { const k = `${Math.floor(it.x / this.cell)},${Math.floor(it.z / this.cell)}`; if (!this.grid.has(k)) this.grid.set(k, []); this.grid.get(k).push(it); }
    // capacity: the most items any disc of radius `far` can hold, estimated from the densest grid cells
    const per = [...this.grid.values()].map(l => l.length).sort((a, b) => b - a), cellsInDisc = Math.ceil(Math.PI * ((far + this.cell) / this.cell) ** 2);
    this.cap = Math.max(1, Math.min(items.length, per.slice(0, cellsInDisc).reduce((a, b) => a + b, 0)));
    this.meshes = model.parts.map(part => {
      const m = new THREE.InstancedMesh(part.geo, materialFor(part), this.cap);
      m.count = 0; m.frustumCulled = false; m.userData.part = part; group.add(m); return m;
    });
    this.colorFor = colorFor;
  }
  update(cam) {
    if (this.last && Math.hypot(cam.x - this.last.x, cam.z - this.last.z) < Math.max(4, this.far * 0.08)) return;
    this.last = { x: cam.x, z: cam.z };
    const R = this.far + 4, c = this.cell, n0 = Math.floor((cam.x - R) / c), n1 = Math.floor((cam.x + R) / c), m0 = Math.floor((cam.z - R) / c), m1 = Math.floor((cam.z + R) / c);
    let n = 0;
    const m4 = Pool.m4, q = Pool.q, col = Pool.col;
    for (let i = n0; i <= n1 && n < this.cap; i++) for (let j = m0; j <= m1 && n < this.cap; j++) {
      for (const it of this.grid.get(`${i},${j}`) || []) {
        if (Math.hypot(it.x - cam.x, it.z - cam.z) > R || n >= this.cap) continue;
        q.setFromAxisAngle(Pool.up, it.a);
        m4.compose(Pool.v.set(it.x, it.y, it.z), q, Pool.s.set(it.s, it.sy ?? it.s, it.s));
        for (const m of this.meshes) { m.setMatrixAt(n, m4); m.setColorAt(n, col.copy(this.colorFor(m.userData.part, it))); }
        n++;
      }
    }
    // upload only the instances in use (a pool can hold thousands: re-sending all of them on every few metres walked
    // cost a slow phone several milliseconds a frame), and nothing at all while the pool stays empty
    if (n || this.drawn) for (const m of this.meshes) {
      m.count = n;
      for (const [a, size] of [[m.instanceMatrix, 16], [m.instanceColor, 3]]) {
        if (!a || !n) continue;
        a.clearUpdateRanges(); a.addUpdateRange(0, n * size); a.needsUpdate = true;
      }
    }
    this.drawn = n;
  }
}
Pool.m4 = new THREE.Matrix4(); Pool.q = new THREE.Quaternion(); Pool.col = new THREE.Color(); Pool.up = new THREE.Vector3(0, 1, 0); Pool.v = new THREE.Vector3(); Pool.s = new THREE.Vector3();

// ---- lake shores (UoH): what grows and lies at the water's edge, by model
const SHORE = ['Bush_Common', 'Grass_Wispy_Tall', 'Grass_Common_Tall', 'Pebble_Round_1', 'Pebble_Round_2', 'Rock_Medium_1', 'Rock_Medium_2', 'Fern_1', 'Clover_1', 'DeadTree_1'];
const SHORE_KIND = { Bush_Common: 'leaf', Grass_Wispy_Tall: 'reed', Grass_Common_Tall: 'reed', Pebble_Round_1: 'stone', Pebble_Round_2: 'stone', Rock_Medium_1: 'stone', Rock_Medium_2: 'stone', Fern_1: 'leaf', Clover_1: 'leaf', DeadTree_1: 'tree' };

// Walk every shoreline every ~1.3 m. "Out" is from the water onto the bank (negative: into the water).
// avoid(x, z): keep clear (UoH: the view from a trip's lakeside goal)
export function shoreCover({ lakes, heightAt, free, r, avoid = () => false }) {
  const out = Object.fromEntries(SHORE.map(n => [n, []]));
  const land = (x, z) => free(x, z) && !lakes.lakeAt(x, z);
  for (const l of lakes.lakes) for (const ring of l.rings) for (let i = 0; i < ring.length; i++) {
    const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % ring.length], L = Math.hypot(bx - ax, bz - az);
    if (L < 0.5) continue;
    let nx = -(bz - az) / L, nz = (bx - ax) / L;
    if (inside(l.rings, ax + (bx - ax) / 2 + nx, az + (bz - az) / 2 + nz)) { nx = -nx; nz = -nz; } // n points onto the bank
    for (let d = r() * 1.3; d < L; d += 0.8 + r()) {
      const sx = ax + (bx - ax) * d / L, sz = az + (bz - az) * d / L;
      const at = (o, j = 0.6) => [sx + nx * o + (r() - 0.5) * j, sz + nz * o + (r() - 0.5) * j];
      const add = (name, x, z, s, sy = s) => { if (!avoid(x, z)) out[name].push({ x, z, y: heightAt(x, z) - 0.04, s, sy, a: r() * Math.PI * 2 }); };
      // reeds: clumps from the bank into water up to 0.6 m deep (rooted on the bed, standing out of the water)
      if (r() < 0.6) for (let k = 0, n = 2 + Math.floor(r() * 4); k < n; k++) {
        const [x, z] = at(-2.6 + r() * 3.6, 1.6), wet = lakes.lakeAt(x, z);
        if (wet ? l.level - heightAt(x, z) > 0.6 : !land(x, z)) continue;
        add(r() < 0.7 ? 'Grass_Wispy_Tall' : 'Grass_Common_Tall', x, z, 1.1 + r() * 0.6, 1.5 + r() * 1.1);
      }
      if (r() < 0.3) for (let k = 0, n = 1 + Math.floor(r() * 3); k < n; k++) { const [x, z] = at(0.3 + r() * 1.6, 1.2); if (land(x, z)) add(r() < 0.5 ? 'Pebble_Round_1' : 'Pebble_Round_2', x, z, 0.5 + r() * 0.8); }
      if (r() < 0.045) { const [x, z] = at(0.8 + r() * 3.5); if (land(x, z)) add(r() < 0.5 ? 'Rock_Medium_1' : 'Rock_Medium_2', x, z, 0.5 + r() * 0.9, 0.4 + r() * 0.7); }
      if (r() < 0.1) { const [x, z] = at(1.8 + r() * 4, 1.5); if (land(x, z)) add('Fern_1', x, z, 0.8 + r() * 0.6); }
      if (r() < 0.16) { const [x, z] = at(1.2 + r() * 4, 1.5); if (land(x, z)) add('Clover_1', x, z, 0.8 + r() * 0.7); }
      if (r() < 0.004) { const [x, z] = at(3 + r() * 6); if (land(x, z)) add('DeadTree_1', x, z, 0.8 + r() * 0.4); }
      // dense green bushes down to the water's edge, in broken stretches (the reference photos)
      if (Math.sin(sx / 23 + sz / 31) > 0.1 && r() < 0.35) { const [x, z] = at(0.8 + r() * 4, 1.5); if (land(x, z)) add('Bush_Common', x, z, 0.9 + r() * 0.9, 0.8 + r() * 0.8); }
    }
  }
  return out;
}

export async function loadNature({ data, heightAt, buildings, trees, free, lakes = null, avoid = () => false, rocks = null, open = free, treeTextures }) {
  const loader = new GLTFLoader(), r = rng(91);
  // the lighter models only (3.2-4.1k triangles a tree): the heavier ones cost too much for the number drawn
  const names = [...new Set(['Bush_Common', 'Bush_Common_Flowers', 'Grass_Common_Short', 'Flower_3_Group', 'Plant_1', 'Plant_7', 'Grass_Wispy_Tall', 'Fern_1', 'Clover_1',
    ...(lakes?.lakes.length ? SHORE : [])])];
  const M = Object.fromEntries(await Promise.all(names.map(async n => [n, await loadParts(loader, n)])));
  const near = palette.modelTreeNear ?? 150, group = new THREE.Group(), pools = [];
  const instance = (g, model, items, opts) => { if (items.length) pools.push(new Pool(g, model, items, opts)); return model.parts.length; };

  // one material per kind of surface, shared by every instance (and so one shader program each)
  const mats = new Map();
  const mat = (key, opts) => { if (!mats.has(key)) mats.set(key, natureMaterial(opts)); return mats.get(key); };
  const white = new THREE.Color(1, 1, 1);
  // recoloured leaves: the texture's light and shade under the instance's own colour (its crown or blossom colour)
  // (how: 'plant' leans from the root in the wind, 'tree' sways from the top, 'bush' only flutters; see look.js)
  const HOW = { plant: { wind: 'plant', leafy: true, shade: 'root' }, tree: { wind: 'tree', leafy: true, shade: 5 }, bush: { wind: 'tree', leafy: true, shade: 1.8 } };
  const leafMat = (p, far, how = 'plant') => mat(`leaf:${p.map?.uuid}:${far}:${how}`, { map: p.map, color: '#ffffff', far, alphaTest: 0.45, recolor: true, ...HOW[how] });
  for (const m of Object.values(M)) for (const p of m.parts) if (p.map) p.map.colorSpace = THREE.SRGBColorSpace;

  // ---- model trees, at trees.js's own points: every kind of species.js, in the colour, size and turn of its far picture
  let draws = 0; const treeCount = trees.points.length;
  const byKind = trees.kinds.map(() => []);
  trees.points.forEach((p, i) => byKind[p[2]].push({ x: p[0], z: p[1], y: heightAt(p[0], p[1]) - 0.12, s: p[4], a: p[5], c: trees.colors[i] }));
  byKind.forEach((items, k) => {
    const { bark, leaf } = trees.kinds[k];
    draws += instance(group, { parts: [{ geo: bark, bark: true }, { geo: leaf }] }, items, {
      far: near, colorFor: (p, it) => it.c,
      materialFor: p => (p.bark ? mat('tree bark', { map: treeTextures.bark, far: near, alphaTest: 0, vcol: true, wind: 'tree', shade: 6 })
        : mat('tree leaves', { map: treeTextures.leaves, far: near, alphaTest: 0.4, vcol: true, wind: 'tree', leafy: true, shade: 6 })),
    });
  });
  trees.material.uniforms.uNear.value = near; // the simple trees now dissolve in only beyond the models

  // ---- ground cover around the buildings' lawns
  const bushCols = [...(palette.crowns || []), ...(palette.scrub || [])].map(c => new THREE.Color(c));
  const plants = [], bushes = [], lawns = new Grid(16), LW = palette.lawnWidth ?? 7;
  const place = (list, x, z, s, extra = {}) => { if (free(x, z)) list.push({ x, z, y: heightAt(x, z) - 0.05, s, a: r() * Math.PI * 2, ...extra }); };
  for (const b of data.buildings) {
    const ring = toPts(b.rings[0]);
    if (Math.abs(area(ring)) < (palette.lawnMinArea ?? 150)) continue;
    const rings = [ring];
    for (let i = 0; i < ring.length; i++) {
      const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % ring.length], L = Math.hypot(bx - ax, bz - az);
      if (L < 1) continue;
      let nx = -(bz - az) / L, nz = (bx - ax) / L;
      lawns.add([ax, az, bx, bz], Math.min(ax, bx) - LW, Math.min(az, bz) - LW, Math.max(ax, bx) + LW, Math.max(az, bz) + LW);
      const mx = (ax + bx) / 2, mz = (az + bz) / 2;
      if (inside(rings, mx + nx, mz + nz)) { nx = -nx; nz = -nz; } // point the normal out of the building
      for (let d = r() * 3; d < L; d += 2.2 + r() * 1.5) {
        const px = ax + (bx - ax) * d / L, pz = az + (bz - az) * d / L;
        if (r() < 0.55) place(plants, px + nx * (0.9 + r() * 0.4), pz + nz * (0.9 + r() * 0.4), 0.9 + r() * 0.5, { kind: r() < 0.5 ? 0 : 1 });
        if (r() < 0.16) place(bushes, px + nx * ((palette.lawnWidth ?? 7) + 0.5 + r() * 2), pz + nz * ((palette.lawnWidth ?? 7) + 0.5 + r() * 2), 0.8 + r() * 0.7, { kind: r() < 0.75 ? 0 : 1 });
      }
    }
  }
  const coverFar = palette.coverFar ?? 90, bushFar = palette.bushFar ?? 160;
  const split = (list, a, b) => [list.filter(it => !it.kind), list.filter(it => it.kind)].map((l, i) => [i ? b : a, l]);
  for (const [name, items] of split(plants, 'Plant_1', 'Plant_7')) draws += instance(group, M[name], items, { far: coverFar, materialFor: p => leafMat(p, coverFar), colorFor: (p, it) => bushCols[Math.abs(Math.floor(it.x * 5 + it.z)) % bushCols.length] });
  for (const [name, items] of split(bushes, 'Bush_Common', 'Bush_Common_Flowers')) draws += instance(group, M[name], items, { far: bushFar, materialFor: p => leafMat(p, bushFar, 'bush'), colorFor: (p, it) => bushCols[Math.abs(Math.floor(it.x * 7 + it.z * 3)) % bushCols.length] });

  // ---- the scrub up close: a model bush at each of rocks.js's bushes, swapped by the same dissolve as the trees
  if (rocks?.scrubs?.length) {
    const cols = (palette.scrub || ['#6e6f3f']).map(c => new THREE.Color(c).offsetHSL(0.02, 0.06, 0.02));
    draws += instance(group, M.Bush_Common, rocks.scrubs.map(b => ({ x: b.x, z: b.z, y: heightAt(b.x, b.z) - 0.08, s: b.s * 0.85, sy: b.s * 0.7, a: b.a })),
      { far: bushFar, materialFor: p => leafMat(p, bushFar, 'bush'), colorFor: (p, it) => cols[Math.abs(Math.floor(it.x * 7 + it.z * 3)) % cols.length] });
    rocks.scrubMaterial.uniforms.uNear.value = bushFar;
  }

  // ---- the ground layer (foliage.js): grass, undergrowth, bushes and flowers on all the open ground near the player
  const tones = (dry, green) => { const a = dry.map(c => new THREE.Color(c)), b = green.map(c => new THREE.Color(c)); return (t, u) => a[Math.floor(u * a.length)].clone().lerp(b[Math.floor(u * b.length)], Math.min(1, t)); };
  const grassTone = tones(['#a19a5c', '#968f52', '#aaa066'], ['#7f9a49', '#728c42', '#89a352']), leafTone = tones(['#77794a', '#6c7142'], ['#5a7c3a', '#658a42', '#4f7036']);
  const low = coverFar <= 50, kind = (name, cap, far, color, material = p => leafMat(p, far)) => ({ parts: M[name].parts.map(p => ({ geo: p.geo, material: material(p) })), cap: Math.round(cap * (low ? 0.4 : 1)), far, color, reach: 0.5 }); // the kit's plants have 50-1,400 triangles each, our grass tuft 48
  const tuftMat = solidMaterial({ far: coverFar, wind: 'plant', shade: 'root' }); tuftMat.side = THREE.DoubleSide;
  const foliage = buildFoliage({
    heightAt, open, tallOk: (x, z) => free(x, z) && !avoid(x, z), treeDistance: trees.distanceTo, full: palette.foliageFull ?? 9, thin: palette.foliageThin ?? 30,
    lawnAt: (x, z) => lawns.at(x, z).some(e => closest(x, z, ...e)[2] < LW * LW),
    kinds: {
      grass: { parts: [{ geo: tuftGeometry(low ? 10 : 16), material: tuftMat }], cap: low ? 4000 : 14000, far: coverFar, color: grassTone },
      blades: kind('Grass_Common_Short', 1100, coverFar, grassTone),
      tall: kind('Grass_Wispy_Tall', 600, coverFar, grassTone),
      leafy: kind('Plant_1', 1300, coverFar, leafTone),
      broad: kind('Plant_7', 1300, coverFar, leafTone),
      fern: kind('Fern_1', 600, coverFar, leafTone),
      clover: kind('Clover_1', 500, coverFar, leafTone),
      bush: kind('Bush_Common', 360, coverFar, leafTone, p => leafMat(p, coverFar, 'bush')),
      flower: kind('Flower_3_Group', 450, coverFar, () => white, p => mat(`flower:${p.map?.uuid}`, { map: p.map, far: coverFar, alphaTest: 0.45, ...HOW.plant })),
    },
  });
  group.add(foliage.group);

  // ---- lake shores
  const shore = lakes?.lakes.length ? shoreCover({ lakes, heightAt, free, r, avoid }) : null;
  if (shore) {
    const granite = (palette.granite || ['#a69d93']).map(c => new THREE.Color(c)), reedCols = ['#7f8f45', '#8d9a52', '#9b9656', '#6f8440'].map(c => new THREE.Color(c));
    const greens = ['#5f7b3e', '#6f8946', '#58733a'].map(c => new THREE.Color(c));
    const pick = (cols, it) => cols[Math.abs(Math.floor(it.x * 3.1 + it.z * 1.7)) % cols.length];
    const stone = (far) => ({ far, materialFor: () => mat(`stone:${far}`, { color: '#ffffff', far }), colorFor: (p, it) => pick(granite, it) });
    for (const [name, items] of Object.entries(shore)) {
      if (!items.length) continue;
      const kind = SHORE_KIND[name];
      const opts = kind === 'stone' ? stone(name.startsWith('Rock') ? bushFar : coverFar)
        : kind === 'reed' ? { far: coverFar + 20, materialFor: p => leafMat(p, coverFar + 20), colorFor: (p, it) => pick(reedCols, it) }
        : kind === 'tree' ? { far: bushFar, materialFor: () => mat(`bark:${bushFar}`, { color: '#6d5a4a', far: bushFar }), colorFor: () => white }
        : { far: coverFar, materialFor: p => leafMat(p, coverFar), colorFor: (p, it) => pick(greens, it) };
      draws += instance(group, M[name], items, opts);
    }
  }

  const update = cam => { for (const p of pools) p.update(cam); foliage.update(cam); };
  return { group, update, pools, foliage, stats: { modelTrees: treeCount, plants: plants.length, bushes: bushes.length, shore: shore ? Object.fromEntries(Object.entries(shore).map(([k, v]) => [k, v.length])) : null, meshes: draws },
    get drawn() { return pools.reduce((a, p) => a + (p.drawn || 0), 0) + foliage.drawn; } };
}
