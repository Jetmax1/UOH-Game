// fetch-canopy.mjs: real trees for the campus, from the 1 m canopy height map of Meta and the World Resources
// Institute (CC BY 4.0, https://registry.opendata.aws/dataforgood-fb-forests, version 2).
//
//   node tools/map3d/fetch-canopy.mjs
//
// Only the campus's piece is read (about 2.6 MB of a 103 MB file) and kept in tools/map3d/.cache/, outside the repository. Every
// local top of the canopy becomes a tree: position and height. The map is made by a model from satellite pictures, so
// single trees can be a few metres off and close crowns can count as one. Written: campus/public/data/uoh_trees.bin (the format is in campus/src/treemap.js).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { fromUrl } from 'geotiff';
import { M_PER_DEG_LAT, M_PER_DEG_LON } from '../../src/render3d/geo.js';
import { toPts, inside } from '../../campus/src/geom.js';
import { encodeTrees } from '../../campus/src/treemap.js';

const URL_ = 'https://dataforgood-fb-data.s3.amazonaws.com/forests/v2/global/dinov3_global_chm_v2_ml3/chm/1233013312.tif';
const data = JSON.parse(readFileSync('campus/public/data/uoh_campus.json', 'utf8'));
const [lat0, lon0] = data.center, [south, west, north, east] = data.bbox, R = 20037508.342789;
const merc = (lat, lon) => [lon * R / 180, Math.log(Math.tan((90 + lat) * Math.PI / 360)) / Math.PI * R];

// ---- the raw piece, cached
const cache = 'tools/map3d/.cache/canopy'; mkdirSync(cache, { recursive: true });
let meta, px;
if (existsSync(`${cache}/campus.json`)) { meta = JSON.parse(readFileSync(`${cache}/campus.json`)); px = readFileSync(`${cache}/campus.raw`); }
else {
  const im = await (await fromUrl(URL_)).getImage(0), bb = im.getBoundingBox(), res = im.getResolution()[0];
  const [x0, y1] = merc(north, west), [x1, y0] = merc(south, east);
  const win = [Math.floor((x0 - bb[0]) / res), Math.floor((bb[3] - y1) / res), Math.ceil((x1 - bb[0]) / res), Math.ceil((bb[3] - y0) / res)];
  [px] = await im.readRasters({ window: win });
  meta = { w: win[2] - win[0], h: win[3] - win[1], x: bb[0] + win[0] * res, y: bb[3] - win[1] * res, res, nodata: im.getGDALNoData() };
  writeFileSync(`${cache}/campus.raw`, Buffer.from(px.buffer, px.byteOffset, px.byteLength)); writeFileSync(`${cache}/campus.json`, JSON.stringify(meta));
}
const { w, h } = meta;
const hist = new Map(); for (const v of px) hist.set(v, (hist.get(v) || 0) + 1);
console.log(meta, [...hist].sort((a, b) => a[0] - b[0]).map(([v, n]) => `${v}m:${(100 * n / px.length).toFixed(1)}%`).join(' '));

// ---- into local metres
const at = (x, z) => { // height (m) at a place, blended between the map's cells
  const [mx, my] = merc(lat0 - z / M_PER_DEG_LAT, lon0 + x / M_PER_DEG_LON), c = (mx - meta.x) / meta.res - 0.5, r = (meta.y - my) / meta.res - 0.5;
  const i = Math.floor(c), j = Math.floor(r), u = c - i, v = r - j;
  if (i < 0 || j < 0 || i + 1 >= w || j + 1 >= h) return 0;
  const p = (a, b) => px[(j + b) * w + i + a];
  return (p(0, 0) * (1 - u) + p(1, 0) * u) * (1 - v) + (p(0, 1) * (1 - u) + p(1, 1) * u) * v;
};
const campus = data.areas.filter(a => a.k === 'campus').map(a => a.rings.map(toPts)), rings = campus.flatMap(r => r[0]);
const X0 = Math.floor(Math.min(...rings.map(p => p[0]))), X1 = Math.ceil(Math.max(...rings.map(p => p[0]))), Z0 = Math.floor(Math.min(...rings.map(p => p[1]))), Z1 = Math.ceil(Math.max(...rings.map(p => p[1])));
const W = X1 - X0 + 1, H = Z1 - Z0 + 1, g = new Float32Array(W * H);
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) g[j * W + i] = at(X0 + i, Z0 + j);

// ---- tops: from the highest down, each keeps a clear circle that grows with its height (a taller tree has a wider
// crown). Whole metres make flat tops, so a cell's own height is topped up with its surroundings' average.
const cand = [];
for (let j = 2; j < H - 2; j++) for (let i = 2; i < W - 2; i++) {
  const v = g[j * W + i]; if (v < 2.2) continue;
  let s = 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) s += g[(j + b) * W + i + a];
  cand.push([v + s / 25, i, j, v]);
}
cand.sort((a, b) => b[0] - a[0] || a[2] - b[2] || a[1] - b[1]);
const taken = new Uint8Array(W * H), trees = [];
for (const [, i, j, v] of cand) {
  if (taken[j * W + i]) continue;
  const x = X0 + i, z = Z0 + j; if (!campus.some(r => inside(r, x, z))) continue;
  const gap = Math.max(4.5, 3 + 0.35 * v), R = Math.ceil(gap); trees.push([x, z, v]);
  for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) if (a * a + b * b < gap * gap && i + a >= 0 && i + a < W && j + b >= 0 && j + b < H) taken[(j + b) * W + i + a] = 1;
}

// ---- cover: the share of each 16 m square under trees
const CELL = 16, nx = Math.ceil(W / CELL), nz = Math.ceil(H / CELL), cover = new Uint8Array(nx * nz);
for (let q = 0; q < nz; q++) for (let p = 0; p < nx; p++) {
  let n = 0, t = 0; for (let j = q * CELL; j < Math.min(H, (q + 1) * CELL); j++) for (let i = p * CELL; i < Math.min(W, (p + 1) * CELL); i++) { n++; if (g[j * W + i] >= 2) t++; }
  cover[q * nx + p] = Math.round(255 * t / n);
}
const out = encodeTrees({ x0: X0, z0: Z0, w: W, trees, cover: { cell: CELL, nx, nz, data: cover } });
writeFileSync('campus/public/data/uoh_trees.bin', out);
const hs = trees.map(t => t[2]).sort((a, b) => a - b);
console.log(`${trees.length} trees, ${(out.length / 1024).toFixed(0)} KB; heights: median ${hs[hs.length >> 1].toFixed(1)}, tallest tenth above ${hs[Math.floor(hs.length * 0.9)].toFixed(1)} m; cover ${(100 * cover.reduce((a, b) => a + b, 0) / 255 / cover.length).toFixed(0)}%`);
