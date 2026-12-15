// nature.js: the campus's greenery up close (UoH), with Quaternius' CC0 "Stylized Nature MegaKit" models
// (slimmed into campus/public/models/nature/ by tools/assets/prepare-models.mjs).
//
// - Model trees: every tree trees.js placed gets a detailed model near the player (palette.modelTreeNear), the same
//   size and turn as its simple stand-in. The two cross-dissolve with the same dither over one band (natureMaterial's
//   FADE out, solidMaterial's FADEIN in), so each pixel shows exactly one of them: no pop, no doubled tree. Leaves are
//   recoloured with the tree's own crown colour (or its blossom), so near and far trees match.
// - Ground cover, near the player only: grass tufts on the lawns round the buildings, flowers here and there in them,
//   low plants along building walls, and bushes in a broken ring at the lawns' edge.
// Everything is drawn from pools (one InstancedMesh per model part) holding only what is near the camera.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { palette, natureMaterial } from './look.js';
import { toPts, inside, area, rng } from './geom.js';

const BASE = 'models/nature/';
const TREE_H = [6.8, 7.6]; // heights of trees.js's two simple prototypes (broadleaf, slim): the models match them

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
    for (const m of this.meshes) { m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    this.drawn = n;
  }
}
Pool.m4 = new THREE.Matrix4(); Pool.q = new THREE.Quaternion(); Pool.col = new THREE.Color(); Pool.up = new THREE.Vector3(0, 1, 0); Pool.v = new THREE.Vector3(); Pool.s = new THREE.Vector3();

export async function loadNature({ data, heightAt, buildings, trees, free }) {
  const loader = new GLTFLoader(), r = rng(91);
  // the lighter models only (3.2-4.1k triangles a tree): the heavier ones cost too much for the number drawn
  const names = ['CommonTree_3', 'CommonTree_4', 'CommonTree_5', 'Bush_Common', 'Bush_Common_Flowers', 'Grass_Common_Short', 'Flower_3_Group', 'Plant_1', 'Plant_7'];
  const M = Object.fromEntries(await Promise.all(names.map(async n => [n, await loadParts(loader, n)])));
  const near = palette.modelTreeNear ?? 150, group = new THREE.Group(), pools = [];
  const instance = (g, model, items, opts) => { if (items.length) pools.push(new Pool(g, model, items, opts)); return model.parts.length; };

  // one material per kind of surface, shared by every instance (and so one shader program each)
  const mats = new Map();
  const mat = (key, opts) => { if (!mats.has(key)) mats.set(key, natureMaterial(opts)); return mats.get(key); };
  const trunk = new THREE.Color(palette.trunk), white = new THREE.Color(1, 1, 1);
  const isBark = p => !p.map || /bark/i.test(p.name);
  // recoloured leaves: the texture's light and shade under the instance's own colour (its crown or blossom colour)
  const leafMat = (p, far) => mat(`leaf:${p.map?.uuid}:${far}`, { map: p.map, color: '#ffffff', far, alphaTest: 0.45, recolor: true });
  for (const m of Object.values(M)) for (const p of m.parts) if (p.map) p.map.colorSpace = THREE.SRGBColorSpace;

  // ---- model trees, at trees.js's own points
  const crowns = palette.crowns.map(c => new THREE.Color(c)), blooms = (palette.blooms || []).map(c => new THREE.Color(c)), slimCol = new THREE.Color(palette.conifer);
  const broad = ['CommonTree_4', 'CommonTree_5'];
  const byModel = new Map();
  trees.points.forEach((p, i) => {
    const [x, z, kind, bloom, s = 1, a = 0] = p, name = kind ? 'CommonTree_3' : broad[i % broad.length], m = M[name];
    const k = (TREE_H[kind] / m.height) * s;
    // leaves take the crown colour scaled so the (bright) texture lands near it; blossom trees take their blossom
    const c = kind ? slimCol : bloom && blooms.length ? blooms[i % blooms.length] : crowns[i % crowns.length];
    if (!byModel.has(name)) byModel.set(name, []);
    byModel.get(name).push({ x, z, y: heightAt(x, z) - 0.15, s: k, a, c });
  });
  let draws = 0, treeCount = 0;
  for (const [name, items] of byModel) {
    treeCount += items.length;
    draws += instance(group, M[name], items, {
      far: near,
      materialFor: p => isBark(p) ? mat(`bark:${near}`, { color: palette.trunk, far: near }) : leafMat(p, near),
      colorFor: (p, it) => isBark(p) ? white : it.c,
    });
  }
  trees.material.uniforms.uNear.value = near; // the simple trees now dissolve in only beyond the models

  // ---- ground cover around the buildings' lawns
  const lawnCol = new THREE.Color(palette.lawn), bushCols = [...(palette.crowns || []), ...(palette.scrub || [])].map(c => new THREE.Color(c));
  const grass = [], flowers = [], plants = [], bushes = [];
  const place = (list, x, z, s, extra = {}) => { if (free(x, z)) list.push({ x, z, y: heightAt(x, z) - 0.05, s, a: r() * Math.PI * 2, ...extra }); };
  for (const b of data.buildings) {
    const ring = toPts(b.rings[0]);
    if (Math.abs(area(ring)) < (palette.lawnMinArea ?? 150)) continue;
    const rings = [ring];
    for (let i = 0; i < ring.length; i++) {
      const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % ring.length], L = Math.hypot(bx - ax, bz - az);
      if (L < 1) continue;
      let nx = -(bz - az) / L, nz = (bx - ax) / L;
      const mx = (ax + bx) / 2, mz = (az + bz) / 2;
      if (inside(rings, mx + nx, mz + nz)) { nx = -nx; nz = -nz; } // point the normal out of the building
      for (let d = r() * 3; d < L; d += 2.2 + r() * 1.5) {
        const px = ax + (bx - ax) * d / L, pz = az + (bz - az) * d / L;
        if (r() < 0.55) place(plants, px + nx * (0.9 + r() * 0.4), pz + nz * (0.9 + r() * 0.4), 0.9 + r() * 0.5, { kind: r() < 0.5 ? 0 : 1 });
        for (let k = 0; k < 2; k++) { const o = 2 + r() * ((palette.lawnWidth ?? 7) - 2.5); place(grass, px + nx * o + (r() - 0.5) * 2, pz + nz * o + (r() - 0.5) * 2, 0.7 + r() * 0.6, { kind: r() < 0.5 ? 0 : 1 }); }
        if (r() < 0.07) place(flowers, px + nx * (2.5 + r() * 3), pz + nz * (2.5 + r() * 3), 0.6 + r() * 0.4, { kind: r() < 0.5 ? 0 : 1 });
        if (r() < 0.16) place(bushes, px + nx * ((palette.lawnWidth ?? 7) + 0.5 + r() * 2), pz + nz * ((palette.lawnWidth ?? 7) + 0.5 + r() * 2), 0.8 + r() * 0.7, { kind: r() < 0.75 ? 0 : 1 });
      }
    }
  }
  const coverFar = palette.coverFar ?? 90, bushFar = palette.bushFar ?? 160;
  const split = (list, a, b) => [list.filter(it => !it.kind), list.filter(it => it.kind)].map((l, i) => [i ? b : a, l]);
  for (const [name, items] of split(grass, 'Grass_Common_Short', 'Grass_Common_Short')) draws += instance(group, M[name], items, { far: coverFar, materialFor: p => leafMat(p, coverFar), colorFor: () => lawnCol });
  for (const [name, items] of split(plants, 'Plant_1', 'Plant_7')) draws += instance(group, M[name], items, { far: coverFar, materialFor: p => leafMat(p, coverFar), colorFor: (p, it) => bushCols[Math.abs(Math.floor(it.x * 5 + it.z)) % bushCols.length] });
  for (const [name, items] of split(flowers, 'Flower_3_Group', 'Flower_3_Group')) draws += instance(group, M[name], items, { far: coverFar, materialFor: p => mat(`flower:${p.map?.uuid}`, { map: p.map, far: coverFar, alphaTest: 0.45 }), colorFor: () => white });
  for (const [name, items] of split(bushes, 'Bush_Common', 'Bush_Common_Flowers')) draws += instance(group, M[name], items, { far: bushFar, materialFor: p => leafMat(p, bushFar), colorFor: (p, it) => bushCols[Math.abs(Math.floor(it.x * 7 + it.z * 3)) % bushCols.length] });

  const update = cam => { for (const p of pools) p.update(cam); };
  return { group, update, pools, stats: { modelTrees: treeCount, grass: grass.length, plants: plants.length, flowers: flowers.length, bushes: bushes.length, meshes: draws },
    get drawn() { return pools.reduce((a, p) => a + (p.drawn || 0), 0); } };
}
