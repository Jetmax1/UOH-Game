// slim-models.mjs: makes the files in campus/public/models/ smaller to download, without changing how they look in
// the game. prepare-models.mjs runs it at the end; it can also be run by hand, and running it twice does no harm:
//
//   node tools/assets/slim-models.mjs
//
// - pictures: PNG to WebP, the hair's (grey strands, seen small) shrunk to 512 px
// - meshes: vertex data the game never reads is dropped (spare texture coordinates, vertex colours, tangents)
// - animations: keys that lie on the line between their neighbours are dropped (within 0.0005: a hair's breadth), and
//   a bone that never moves keeps one key
import { readFileSync, writeFileSync, readdirSync, statSync, unlinkSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { load } from './gltf-lite.mjs';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'campus', 'public', 'models');
const KEEP = ['POSITION', 'NORMAL', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0'], TOL = 5e-4;

// packs byte ranges one after another, 4-byte aligned; the same range asked for twice is stored once
function packer() {
  const chunks = [], views = []; let off = 0; const seen = new Map();
  return { views, add(bytes, extra = {}) {
    const key = `${bytes.length}:${Buffer.from(bytes).toString('base64')}`; if (seen.has(key)) return seen.get(key);
    const pad = (4 - (off % 4)) % 4; if (pad) { chunks.push(Buffer.alloc(pad)); off += pad; }
    views.push({ buffer: 0, byteOffset: off, byteLength: bytes.length, ...extra }); chunks.push(Buffer.from(bytes)); off += bytes.length; seen.set(key, views.length - 1); return views.length - 1;
  }, bytes: () => Buffer.concat(chunks) };
}

function slimMesh(file) {
  const { g, bytes } = load(file), p = packer(), used = new Map(), accessors = [], stride = new Set(g.bufferViews.filter(v => v.byteStride));
  if (stride.size || g.animations) return; // interleaved or animated files are left alone
  const take = (i, target) => {
    if (used.has(i)) return used.get(i);
    const a = g.accessors[i]; if (a.sparse) throw new Error(`${file}: sparse accessor`);
    const size = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[a.type] * { 5126: 4, 5125: 4, 5123: 2, 5122: 2, 5121: 1, 5120: 1 }[a.componentType] * a.count, from = a.byteOffset || 0;
    accessors.push({ ...a, byteOffset: 0, bufferView: p.add(bytes(i).subarray(from, from + size), target ? { target } : {}) }); used.set(i, accessors.length - 1); return accessors.length - 1;
  };
  for (const m of g.meshes) for (const q of m.primitives) {
    if (q.targets) throw new Error(`${file}: morph targets`);
    q.attributes = Object.fromEntries(Object.entries(q.attributes).filter(([k]) => KEEP.includes(k)).map(([k, i]) => [k, take(i, 34962)]));
    if (q.indices !== undefined) q.indices = take(q.indices, 34963);
  }
  for (const s of g.skins || []) if (s.inverseBindMatrices !== undefined) s.inverseBindMatrices = take(s.inverseBindMatrices);
  const bin = p.bytes(), dest = join(dirname(file), decodeURIComponent(g.buffers[0].uri));
  if (g.buffers.length !== 1 || bin.length >= g.buffers[0].byteLength) return;
  g.accessors = accessors; g.bufferViews = p.views; g.buffers[0].byteLength = bin.length;
  writeFileSync(dest, bin); writeFileSync(file, JSON.stringify(g));
}

function slimAnims(file) {
  const { g, read } = load(file), p = packer(), accessors = [], seen = new Map();
  const put = (rows, type, minmax) => {
    const view = p.add(Buffer.from(new Float32Array(rows.flat()).buffer)), key = `${view}:${type}`; if (seen.has(key)) return seen.get(key);
    accessors.push({ bufferView: view, byteOffset: 0, componentType: 5126, count: rows.length, type, ...(minmax ? { min: [Math.min(...rows.map(r => r[0]))], max: [Math.max(...rows.map(r => r[0]))] } : {}) }); seen.set(key, accessors.length - 1); return accessors.length - 1;
  };
  for (const a of g.animations) {
    const end = Math.max(...a.samplers.map(s => { const t = read(s.input); return t[t.length - 1][0]; })); let longest = 0;
    a.samplers.forEach((s, n) => {
      const type = g.accessors[s.output].type, t = read(s.input).map(r => r[0]), v = read(s.output);
      if ((s.interpolation || 'LINEAR') !== 'LINEAR') { s.input = put(t.map(x => [x]), 'SCALAR', true); s.output = put(v, type); return; }
      const line = (i, j, k) => { const f = (t[k] - t[i]) / (t[j] - t[i]); const w = v[i].map((x, c) => x + (v[j][c] - x) * f); if (type !== 'VEC4') return w; const L = Math.hypot(...w) || 1; return w.map(x => x / L); };
      const fits = (i, j) => { for (let k = i + 1; k < j; k++) { const w = line(i, j, k); if (w.some((x, c) => Math.abs(x - v[k][c]) > TOL)) return false; } return true; };
      const keep = [0]; let i = 0;
      while (i < t.length - 1) { let j = i + 1; while (j + 1 < t.length && fits(i, j + 1)) j++; keep.push(j); i = j; }
      const still = v.every(r => r.every((x, c) => Math.abs(x - v[0][c]) <= TOL)), rows = still && n > 0 ? [0] : keep; // (the first keeps its end: the clip's length)
      longest = Math.max(longest, t[rows[rows.length - 1]]);
      s.input = put(rows.map(k => [t[k]]), 'SCALAR', true); s.output = put(rows.map(k => v[k]), type);
    });
    if (longest < end - 1e-4) throw new Error(`${file} ${a.name}: got shorter`);
  }
  const bin = p.bytes(); if (bin.length >= g.buffers[0].byteLength) return;
  g.accessors = accessors; g.bufferViews = p.views; g.buffers = [{ byteLength: bin.length }];
  let js = Buffer.from(JSON.stringify(g)); js = Buffer.concat([js, Buffer.alloc((4 - (js.length % 4)) % 4, 0x20)]);
  const body = Buffer.concat([bin, Buffer.alloc((4 - (bin.length % 4)) % 4)]), head = Buffer.alloc(20), mid = Buffer.alloc(8);
  head.write('glTF', 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + js.length + body.length, 8); head.writeUInt32LE(js.length, 12); head.write('JSON', 16);
  mid.writeUInt32LE(body.length, 0); mid.write('BIN\0', 4, 'latin1'); writeFileSync(file, Buffer.concat([head, js, mid, body]));
}

async function slimPictures(dir, page) {
  for (const f of readdirSync(dir).filter(n => n.endsWith('.png'))) {
    const out = await page.evaluate(async ([b64, max]) => {
      const img = new Image(); img.src = `data:image/png;base64,${b64}`; await img.decode();
      const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height); return c.toDataURL('image/webp', 0.88).split(',')[1];
    }, [readFileSync(join(dir, f)).toString('base64'), f.startsWith('T_Hair') ? 512 : 1024]);
    writeFileSync(join(dir, f.replace(/\.png$/, '.webp')), Buffer.from(out, 'base64')); unlinkSync(join(dir, f));
  }
  for (const f of readdirSync(dir).filter(n => n.endsWith('.gltf'))) {
    const g = JSON.parse(readFileSync(join(dir, f), 'utf8')); if (!g.images?.some(i => i.uri.endsWith('.png'))) continue;
    // named as the glTF extension for WebP pictures asks, so other tools can open the files too
    for (const i of g.images) { i.uri = i.uri.replace(/\.png$/, '.webp'); i.mimeType = 'image/webp'; if (!existsSync(join(dir, decodeURIComponent(i.uri)))) throw new Error(`${f}: ${i.uri} missing`); }
    for (const t of g.textures) { t.extensions = { EXT_texture_webp: { source: t.source } }; delete t.source; }
    for (const k of ['extensionsUsed', 'extensionsRequired']) g[k] = [...new Set([...(g[k] || []), 'EXT_texture_webp'])];
    writeFileSync(join(dir, f), JSON.stringify(g));
  }
}

export async function slim() {
  const dirs = ['character', 'nature'].map(d => join(OUT, d)), size = () => dirs.reduce((s, d) => s + readdirSync(d).reduce((q, f) => q + statSync(join(d, f)).size, 0), 0), before = size();
  const browser = await chromium.launch({ channel: process.env.CI ? undefined : 'msedge' }), page = await browser.newPage();
  for (const d of dirs) await slimPictures(d, page);
  await browser.close();
  for (const d of dirs) for (const f of readdirSync(d)) { if (f.endsWith('.gltf')) slimMesh(join(d, f)); if (f.endsWith('.glb')) slimAnims(join(d, f)); }
  console.log(`models: ${(before / 1e6).toFixed(1)} MB -> ${(size() / 1e6).toFixed(1)} MB`);
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await slim();
