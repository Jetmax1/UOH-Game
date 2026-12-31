// pavements.js: raised pavements along the campus roads (UoH). Before, the pavements were only paint on the ground;
// now every road 6 m and wider has a pavement on both sides, palette.pavementWidth wide and RAISE (20 cm) above the road,
// with a kerb face at the road edge (yellow-and-black on the main roads, as on the real campus) and a small step down
// on the outer side.
//
// - The strips follow the terrain (sampled every STEP metres) and stop where they would cross another road (so
//   junctions stay open), a building or a lake; each run gets end caps.
// - The tops carry zigzag pavers in faded red and grey (tools/assets/road-textures.mjs), laid along the road; striped
//   kerbs share the dividers' texture (dividers.js), the rest is plain vertex colours. Up to three meshes per 400 m tile, drawn only within
//   palette.pavementFar of the camera.
// - surfaceAt(x, z) gives the pavement top, so the player (and the peacocks) step up onto it.
import * as THREE from 'three';
import { palette, solidMaterial, natureMaterial } from './look.js';
import { toPts, inside, closest, Grid } from './geom.js';

const RAISE = 0.2, STEP = 4, TILE = 400, PAVER = 1.5;

export function buildPavements(data, heightAt, buildings, { wet = () => false, dividers = null, stripes = null } = {}) {
  const group = new THREE.Group(); group.name = 'pavements';
  const pw = palette.pavementWidth ?? 0;
  if (!pw) return { group, update() {}, surfaceAt: () => -Infinity, stats: { pieces: 0, drawCalls: 0 } };
  const inBuilding = (x, z) => buildings.grid.at(x, z).some(b => inside(b.rings, x, z));
  // every road segment, to keep pavements off other roads' carriageways at junctions
  const roads = data.paths.map((p, id) => ({ id, k: p.k, w: p.w, pts: toPts(p.p) })).filter(p => p.k === 'road');
  const segs = new Grid(20);
  for (const r of roads) for (let i = 1; i < r.pts.length; i++) {
    const [ax, az] = r.pts[i - 1], [bx, bz] = r.pts[i], m = r.w / 2 + 0.3;
    segs.add([ax, az, bx, bz, m, r.id], Math.min(ax, bx) - m, Math.min(az, bz) - m, Math.max(ax, bx) + m, Math.max(az, bz) + m);
  }
  const onOtherRoad = (x, z, id) => segs.at(x, z).some(([ax, az, bx, bz, m, rid]) => rid !== id && closest(x, z, ax, az, bx, bz)[2] < m * m);
  const bad = (x, z, id) => onOtherRoad(x, z, id) || inBuilding(x, z) || wet(x, z) || !!dividers?.inBand(x, z); // (no pavement in the middle of a dual road)

  const tiles = new Map(), pieces = new Grid(10);
  const tile = (x, z) => { const k = `${Math.floor(x / TILE)},${Math.floor(z / TILE)}`; if (!tiles.has(k)) tiles.set(k, { top: [], uv: [], side: [], col: [], kerb: [], kuv: [] }); return tiles.get(k); };
  const kerbPlain = new THREE.Color('#9d998f'), sideCol = new THREE.Color('#a39d90'); // weathered concrete kerb stones
  const pushQuad = (t, a, b, c, d, col) => { // a-b along the top edge, c-d below them; wound to face away from the strip
    for (const p of [a, c, b, b, c, d]) { t.side.push(...p); t.col.push(col.r, col.g, col.b); }
  };
  let count = 0;

  for (const r of roads) {
    if (r.w < 6) continue;
    // sample the centreline every STEP metres, with the direction there
    const samples = [];
    for (let i = 1; i < r.pts.length; i++) {
      const [ax, az] = r.pts[i - 1], [bx, bz] = r.pts[i], L = Math.hypot(bx - ax, bz - az);
      if (L < 0.01) continue;
      const ux = (bx - ax) / L, uz = (bz - az) / L, n = Math.max(1, Math.round(L / STEP));
      for (let k = (i === 1 ? 0 : 1); k <= n; k++) samples.push({ x: ax + ux * L * k / n, z: az + uz * L * k / n, ux, uz, s: 0 });
    }
    for (let i = 1; i < samples.length; i++) samples[i].s = samples[i - 1].s + Math.hypot(samples[i].x - samples[i - 1].x, samples[i].z - samples[i - 1].z);
    const striped = stripes && r.w >= 8;
    for (const side of [-1, 1]) {
      // each sample's inner (kerb) and outer edge points, kept only where the whole width is clear
      const edge = samples.map(q => {
        const nx = -q.uz * side, nz = q.ux * side, i0 = r.w / 2, o0 = r.w / 2 + pw;
        const inner = [q.x + nx * i0, q.z + nz * i0], outer = [q.x + nx * o0, q.z + nz * o0], mid = [q.x + nx * (i0 + o0) / 2, q.z + nz * (i0 + o0) / 2];
        const ok = ![inner, outer, mid].some(([x, z]) => bad(x + nx * 0.05, z + nz * 0.05, r.id));
        const gi = heightAt(...inner), go = heightAt(...outer), top = gi + RAISE; // RAISE above the road edge (where the ground rises behind, it simply meets it)
        return { ok, inner, outer, gi, go, top, s: q.s };
      });
      for (let i = 1; i < edge.length; i++) {
        const a = edge[i - 1], b = edge[i];
        if (!a.ok || !b.ok) continue;
        const t = tile((a.inner[0] + b.outer[0]) / 2, (a.inner[1] + b.outer[1]) / 2);
        // top (textured): two triangles; the pavers run along the road, one repeat every PAVER metres
        const A = [a.inner[0], a.top, a.inner[1]], B = [b.inner[0], b.top, b.inner[1]], C = [a.outer[0], a.top, a.outer[1]], D = [b.outer[0], b.top, b.outer[1]];
        const tri = side > 0 ? [A, B, C, B, D, C] : [A, C, B, B, C, D];
        for (const p of tri) { t.top.push(...p); t.uv.push((p === A || p === C ? a.s : b.s) / PAVER, (p === A || p === B ? 0 : pw) / PAVER); }
        // the kerb face toward the road (striped on the main roads) and the small face on the outer side
        const Ag = [a.inner[0], a.gi - 0.05, a.inner[1]], Bg = [b.inner[0], b.gi - 0.05, b.inner[1]];
        if (striped) for (const p of side > 0 ? [B, Bg, A, A, Bg, Ag] : [A, Ag, B, B, Ag, Bg]) { t.kerb.push(...p); t.kuv.push(p === A || p === Ag ? a.s : b.s, 0.5); }
        else if (side > 0) pushQuad(t, B, A, [b.inner[0], b.gi - 0.05, b.inner[1]], [a.inner[0], a.gi - 0.05, a.inner[1]], kerbPlain);
        else pushQuad(t, A, B, [a.inner[0], a.gi - 0.05, a.inner[1]], [b.inner[0], b.gi - 0.05, b.inner[1]], kerbPlain);
        if (side > 0) pushQuad(t, C, D, [a.outer[0], a.go - 0.05, a.outer[1]], [b.outer[0], b.go - 0.05, b.outer[1]], sideCol);
        else pushQuad(t, D, C, [b.outer[0], b.go - 0.05, b.outer[1]], [a.outer[0], a.go - 0.05, a.outer[1]], sideCol);
        // end caps where a run starts or stops
        const cap = (e, front) => {
          const I = [e.inner[0], e.top, e.inner[1]], O = [e.outer[0], e.top, e.outer[1]], Ib = [e.inner[0], e.gi - 0.05, e.inner[1]], Ob = [e.outer[0], e.go - 0.05, e.outer[1]];
          if ((side > 0) === front) pushQuad(t, O, I, Ob, Ib, sideCol); else pushQuad(t, I, O, Ib, Ob, sideCol);
        };
        if (i === 1 || !edge[i - 2].ok) cap(a, true);
        if (i === edge.length - 1 || !edge[i + 1].ok) cap(b, false);
        // for standing on: the band's centreline, half its width, and the top at both ends
        const ma = [(a.inner[0] + a.outer[0]) / 2, (a.inner[1] + a.outer[1]) / 2], mb = [(b.inner[0] + b.outer[0]) / 2, (b.inner[1] + b.outer[1]) / 2], h = pw / 2;
        pieces.add([...ma, ...mb, h, a.top, b.top], Math.min(ma[0], mb[0]) - h, Math.min(ma[1], mb[1]) - h, Math.max(ma[0], mb[0]) + h, Math.max(ma[1], mb[1]) + h);
        count++;
      }
    }
  }

  // ---- meshes: per tile, the textured tops and the coloured kerbs
  const far = palette.pavementFar ?? 260;
  const topMat = natureMaterial({ color: palette.pavement || '#bdb3a1', far }), sideMat = solidMaterial({ far }), kerbMat = stripes && natureMaterial({ map: stripes, far, alphaTest: 0 });
  let triangles = 0;
  for (const t of tiles.values()) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(t.top, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(t.uv, 2));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(t.top.length).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    g.computeBoundingSphere();
    const top = new THREE.Mesh(g, topMat); top.name = 'pavements:top';
    const s = new THREE.BufferGeometry();
    s.setAttribute('position', new THREE.Float32BufferAttribute(t.side, 3));
    s.setAttribute('color', new THREE.Float32BufferAttribute(t.col, 3));
    s.computeVertexNormals(); s.computeBoundingSphere();
    const side = new THREE.Mesh(s, sideMat); side.name = 'pavements:kerbs';
    // once a tile's buffers are on the GPU, drop the CPU copies (bounds are already computed): ~14 MB on a phone
    for (const geo of [g, s]) for (const attr of Object.values(geo.attributes)) attr.onUpload(function () { this.array = null; });
    group.add(top, side);
    if (t.kerb.length) {
      const k = new THREE.BufferGeometry(); k.setAttribute('position', new THREE.Float32BufferAttribute(t.kerb, 3)); k.setAttribute('uv', new THREE.Float32BufferAttribute(t.kuv, 2)); k.computeVertexNormals(); k.computeBoundingSphere();
      for (const attr of Object.values(k.attributes)) attr.onUpload(function () { this.array = null; });
      const kerbs = new THREE.Mesh(k, kerbMat); kerbs.name = 'pavements:striped'; group.add(kerbs);
    }
    triangles += (t.top.length + t.side.length + t.kerb.length) / 9;
  }
  const tileCount = tiles.size;
  tiles.clear(); // the build lists (plain number arrays, tens of MB) are in the GPU buffers now: let them go
  const update = cam => { for (const m of group.children) m.visible = m.geometry.boundingSphere.center.distanceTo(cam) - m.geometry.boundingSphere.radius < far; };

  // the sidewalk detail on the tops, once loaded (the strips show plain pavement colour until then)
  const setTexture = tex => {
    topMat.uniforms.map.value = tex; topMat.defines.USE_TEX = 1; topMat.uniforms.uColor.value.set('#ffffff'); // the pavers bring their own faded red and grey
    topMat.needsUpdate = true;
  };
  const surfaceAt = (x, z) => {
    let h = -Infinity;
    for (const [ax, az, bx, bz, hw, ya, yb] of pieces.at(x, z)) {
      const c = closest(x, z, ax, az, bx, bz);
      if (c[2] > hw * hw) continue;
      const L2 = (bx - ax) ** 2 + (bz - az) ** 2, t = L2 ? Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / L2)) : 0;
      h = Math.max(h, ya + (yb - ya) * t);
    }
    return h;
  };
  return { group, update, surfaceAt, setTexture, stats: { pieces: count, tiles: tileCount, drawCalls: group.children.length, triangles: Math.round(triangles) } };
}
