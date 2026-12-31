// prepare-models.mjs: copies the parts of the Quaternius CC0 packs that UOH Stories uses into campus/public/models/,
// slimmed for the web. Run by hand after downloading the packs (see tools/assets/README.md):
//
//   node tools/assets/prepare-models.mjs
//
// - character/: the Universal Base Characters male body and one hairstyle (glTF + .bin), with only base-colour
//   textures (normal and roughness maps dropped: our two-tone shader does not use them), shrunk to 1024 / 512 px;
//   anims.glb: the few Universal Animation Library clips the game plays, cut out of the 7.6 MB library.
// - nature/: the trees, bushes, grass and flowers the campus uses. Bark textures are dropped (bark is coloured in our
//   shader); leaf, grass and flower textures are shrunk to 512 px.
// Images are resized in a headless Edge/Chromium canvas through Playwright (already a dev dependency), so no image
// library is needed. Everything here is CC0 1.0 (licence files in the packs; credited on the About page).
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { load } from './gltf-lite.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SRC = join(ROOT, 'tools', 'assets-src', 'unpacked');
const OUT = join(ROOT, 'campus', 'public', 'models');

const find = (dir, name) => {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) { const r = find(p, name); if (r) return r; } else if (p.replaceAll('\\', '/').endsWith(name)) return p;
  }
  return null;
};
const need = (name) => { const p = find(SRC, name); if (!p) throw new Error(`missing in tools/assets-src/unpacked: ${name}`); return p; };

// ---- image resizing in a headless browser canvas
let browser, page;
async function resize(src, dest, max) {
  if (!page) { browser = await chromium.launch({ channel: process.env.CI ? undefined : 'msedge' }); page = await browser.newPage(); }
  const data = readFileSync(src).toString('base64');
  const out = await page.evaluate(async ({ data, max }) => {
    const img = new Image(); img.src = `data:image/png;base64,${data}`; await img.decode();
    const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/png').split(',')[1];
  }, { data, max });
  writeFileSync(dest, Buffer.from(out, 'base64'));
}

// ---- copy one .gltf: keep base-colour textures (resized), drop the rest; optionally drop textures by name
async function copyGltf(src, destDir, { max = 512, dropImages = [] } = {}) {
  const g = JSON.parse(readFileSync(src, 'utf8'));
  const keepTex = new Set();
  for (const m of g.materials || []) {
    delete m.normalTexture; delete m.occlusionTexture; delete m.emissiveTexture;
    const pbr = m.pbrMetallicRoughness || {};
    delete pbr.metallicRoughnessTexture;
    if (pbr.baseColorTexture) {
      const img = g.images[g.textures[pbr.baseColorTexture.index].source];
      if (dropImages.some(d => img.uri.includes(d))) delete pbr.baseColorTexture; else keepTex.add(pbr.baseColorTexture.index);
    }
  }
  // renumber textures and images to the ones still used
  const texMap = new Map(), imgMap = new Map(), textures = [], images = [];
  for (const t of [...keepTex].sort((a, b) => a - b)) {
    const tex = g.textures[t];
    if (!imgMap.has(tex.source)) { imgMap.set(tex.source, images.length); images.push({ ...g.images[tex.source] }); }
    texMap.set(t, textures.length); textures.push({ ...tex, source: imgMap.get(tex.source) });
  }
  for (const m of g.materials || []) { const b = m.pbrMetallicRoughness?.baseColorTexture; if (b) b.index = texMap.get(b.index); }
  if (textures.length) { g.textures = textures; g.images = images; } else { delete g.textures; delete g.images; delete g.samplers; }
  mkdirSync(destDir, { recursive: true });
  for (const b of g.buffers) writeFileSync(join(destDir, decodeURIComponent(b.uri)), readFileSync(join(dirname(src), decodeURIComponent(b.uri))));
  for (const img of images) {
    const file = decodeURIComponent(img.uri), dest = join(destDir, file);
    if (!existsSync(dest)) await resize(join(dirname(src), file), dest, max);
  }
  writeFileSync(join(destDir, basename(src)), JSON.stringify(g));
}

// ---- cut chosen animations out of a .glb into a small .glb (skeleton nodes + clips only)
function extractClips(src, dest, keep) {
  const { g, bins } = load(src);
  const anims = g.animations.filter(a => keep.includes(a.name));
  const missing = keep.filter(k => !anims.some(a => a.name === k));
  if (missing.length) throw new Error(`clips not found: ${missing}`);
  const chunks = [], accessors = [], views = [], used = new Map();
  let off = 0;
  const take = (i) => {
    if (used.has(i)) return used.get(i);
    const a = g.accessors[i], v = g.bufferViews[a.bufferView], buf = bins[v.buffer];
    const bytes = buf.subarray((v.byteOffset || 0) + (a.byteOffset || 0), (v.byteOffset || 0) + v.byteLength);
    const pad = (4 - (off % 4)) % 4; if (pad) { chunks.push(Buffer.alloc(pad)); off += pad; }
    views.push({ buffer: 0, byteOffset: off, byteLength: bytes.length }); chunks.push(bytes); off += bytes.length;
    const n = accessors.length; accessors.push({ ...a, bufferView: views.length - 1, byteOffset: 0 }); used.set(i, n); return n;
  };
  const out = anims.map(a => ({ name: a.name, channels: a.channels, samplers: a.samplers.map(s => ({ ...s, input: take(s.input), output: take(s.output) })) }));
  const nodes = g.nodes.map(n => { const { mesh, skin, ...rest } = n; return rest; });
  const json = { asset: { version: '2.0', generator: 'UOH Stories prepare-models.mjs (from Quaternius UAL, CC0)' }, scene: 0, scenes: g.scenes, nodes, animations: out, accessors, bufferViews: views, buffers: [{ byteLength: off }] };
  let js = Buffer.from(JSON.stringify(json)); js = Buffer.concat([js, Buffer.alloc((4 - (js.length % 4)) % 4, 0x20)]);
  let bin = Buffer.concat(chunks); bin = Buffer.concat([bin, Buffer.alloc((4 - (bin.length % 4)) % 4)]);
  const head = Buffer.alloc(12); head.write('glTF', 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + js.length + 8 + bin.length, 8);
  const c1 = Buffer.alloc(8); c1.writeUInt32LE(js.length, 0); c1.write('JSON', 4);
  const c2 = Buffer.alloc(8); c2.writeUInt32LE(bin.length, 0); c2.write('BIN\0', 4);
  writeFileSync(dest, Buffer.concat([head, c1, js, c2, bin]));
}

export const CLIPS = ['Idle_Loop', 'Walk_Loop', 'Jog_Fwd_Loop', 'Sprint_Loop', 'Jump_Start', 'Jump_Loop', 'Jump_Land', 'Sitting_Idle_Loop', 'Driving_Loop'];
// UoH (npcs.js): the campus's people, in their own small file, loaded only near them
export const NPC_CLIPS = ['Idle_Loop', 'Walk_Loop', 'Sitting_Idle_Loop', 'Sitting_Talking_Loop', 'Idle_Talking_Loop', 'Interact'];
// UoH (npcs.js): the other hairstyles the campus's people wear
export const HAIR = ['Hair_Long', 'Hair_Buns', 'Hair_Buzzed', 'Hair_Beard'];
export const NATURE = ['CommonTree_3', 'CommonTree_4', 'CommonTree_5', 'Bush_Common', 'Bush_Common_Flowers', 'Grass_Common_Short', 'Flower_3_Group', 'Plant_1', 'Plant_7',
  // UoH (lake shores, water.js / nature.js): reeds, pebbles and rocks at the water's edge, ferns, clover and a dead tree
  'Grass_Wispy_Tall', 'Grass_Common_Tall', 'Rock_Medium_1', 'Rock_Medium_2', 'Pebble_Round_1', 'Pebble_Round_2', 'Fern_1', 'Clover_1', 'DeadTree_1'];

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  rmSync(OUT, { recursive: true, force: true });
  const ch = join(OUT, 'character');
  await copyGltf(need('Godot - UE/Superhero_Male_FullBody.gltf'), ch, { max: 1024 });
  await copyGltf(need('Rigged to Head Bone/glTF (Godot -Unreal)/Hair_SimpleParted.gltf'), ch, { max: 512 });
  await copyGltf(need('Godot - UE/Superhero_Female_FullBody.gltf'), ch, { max: 1024 }); // UoH: npcs.js
  for (const h of HAIR) await copyGltf(need(`Rigged to Head Bone/glTF (Godot -Unreal)/${h}.gltf`), ch, { max: 512 });
  extractClips(need('Unreal-Godot/UAL1_Standard.glb'), join(ch, 'anims.glb'), CLIPS);
  extractClips(need('Unreal-Godot/UAL1_Standard.glb'), join(ch, 'npc-anims.glb'), NPC_CLIPS);
  for (const m of NATURE) await copyGltf(need(`glTF/${m}.gltf`), join(OUT, 'nature'), { max: 512, dropImages: ['Bark_', 'Rocks_Diffuse', 'PathRocks_Diffuse'] }); // bark and stone are coloured in our shader
  await browser?.close();
  await (await import('./slim-models.mjs')).slim(); // WebP pictures, no unused vertex data, fewer animation keys
  const size = (d) => readdirSync(d).reduce((s, f) => s + statSync(join(d, f)).size, 0);
  console.log(`Wrote campus/public/models: character ${(size(ch) / 1e6).toFixed(1)} MB, nature ${(size(join(OUT, 'nature')) / 1e6).toFixed(1)} MB (CC0, Quaternius)`);
}
