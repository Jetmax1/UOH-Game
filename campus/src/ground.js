// ground.js: paint land cover into canvas textures that the terrain shader samples in world space: one for the whole
// map, and (UoH, step 7) a sharp one that follows the player.
//
// Order matters (later paints over earlier): base ground, lawns and parks, woods, pitches, paving, water, then roads,
// paths and steps as round-capped strokes of their real width. Variation at two scales (big soft patches, small dabs)
// keeps large lawns from reading as flat fills. A second, coarse mask (1 px per metre) records where trees must not
// grow (paths, roads, water, pitches, paving); trees.js asks it through blocked(x, z).
import * as THREE from 'three';
import { palette } from './look.js';
import { toPts, rng } from './geom.js';

const AREA_ORDER = ['grass', 'park', 'wood', 'pitch', 'paving', 'water'];
const NO_TREES = new Set(['pitch', 'paving', 'water']);

function paint(ctx, data, rect, s, mask) {
  const { x0, z0 } = rect, X = x => (x - x0) * s, Z = z => (z - z0) * s;
  const ring = r => { ctx.moveTo(X(r[0][0]), Z(r[0][1])); for (const p of r) ctx.lineTo(X(p[0]), Z(p[1])); ctx.closePath(); };
  for (const k of AREA_ORDER) {
    if (mask && !NO_TREES.has(k)) continue;
    ctx.fillStyle = mask ? '#fff' : palette[k];
    for (const a of data.areas) if (a.k === k) { ctx.beginPath(); a.rings.map(toPts).forEach(ring); ctx.fill('evenodd'); }
  }
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const k of ['road', 'path', 'steps']) {
    ctx.strokeStyle = mask ? '#fff' : palette[k];
    for (const p of data.paths) if (p.k === k) {
      const pts = toPts(p.p);
      ctx.lineWidth = (p.w + (mask ? 2 : 0)) * s;
      ctx.beginPath(); ctx.moveTo(X(pts[0][0]), Z(pts[0][1]));
      for (const q of pts) ctx.lineTo(X(q[0]), Z(q[1]));
      ctx.stroke();
    }
  }
}

// Soft patches live in world metres (seeded once), so the coarse whole-map canvas and the sharp near canvas paint
// the very same ground and the switch between them cannot be seen.
function worldDabs(field) {
  const area = field.W * field.D, out = { patches: [], shades: [] };
  const rp = rng(7), cols = palette.groundPatches || [];
  if (cols.length) for (let i = 0; i < area / 62000; i++) out.patches.push([field.x0 + rp() * field.W, field.z0 + rp() * field.D, 25 + rp() * 90, cols[Math.floor(rp() * cols.length)]]);
  const r = rng(1);
  for (let i = 0; i < area / 14000; i++) out.shades.push([field.x0 + r() * field.W, field.z0 + r() * field.D, 8 + r() * 30, r() < 0.5 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,240,0.06)']);
  return out;
}

/** Paints the world rectangle (x0, z0, w, d) at s pixels per metre into ctx (whose canvas is w*s by d*s). */
function paintRect(ctx, data, dabs, rect, s, seed) {
  const { width: cw, height: ch } = ctx.canvas;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = palette.ground; ctx.fillRect(0, 0, cw, ch);
  const soft = list => { for (const [x, z, rad, col] of list) {
    const px = (x - rect.x0) * s, py = (z - rect.z0) * s, pr = rad * s;
    if (px + pr < 0 || py + pr < 0 || px - pr > cw || py - pr > ch) continue;
    const g = ctx.createRadialGradient(px, py, 0, px, py, pr);
    g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(px - pr, py - pr, pr * 2, pr * 2);
  } };
  // UoH: very large soft patches in the palette's ground colours (laterite showing through, dry grass) on the bare
  // ground only, before lawns, water and roads cover it
  soft(dabs.patches);
  paint(ctx, data, rect, s, false);
  soft(dabs.shades); // faint big variation, so the palette still reads
  // fine grain: one faint dab per 120 px; random, which looks the same at any scale
  const r = rng(seed);
  for (let i = 0; i < (cw * ch) / 120; i++) {
    ctx.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.035)' : 'rgba(255,255,255,0.035)';
    ctx.fillRect(r() * cw, r() * ch, 1 + r() * 2 * s, 1 + r() * 2 * s);
  }
}

export function paintGround(data, field, renderer, { nearSize = 2048, nearScale = 4, max = 4096 } = {}) {
  const dabs = worldDabs(field);
  const s = Math.min(2, max / Math.max(field.W, field.D)); // pixels per metre (UoH: ~0.8 over the 5 km campus; phones half)
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(field.W * s); canvas.height = Math.ceil(field.D * s);
  paintRect(canvas.getContext('2d'), data, dabs, { x0: field.x0, z0: field.z0 }, s, 3);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  // UoH: the whole-map canvas never changes, so free its pixels (64 MB at 4096 px) once the GPU has them
  tex.userData.size = [canvas.width, canvas.height];
  tex.onUpdate = () => { canvas.width = canvas.height = 1; tex.onUpdate = null; };

  // UoH (step 7): the near ground. One canvas of nearSize px at nearScale px per metre (2048 px at 4 px/m = 512 m
  // across), centred on the player and repainted when they have walked a quarter of it. Road edges and lawn borders
  // are sharp up close at the cost of one more texture, not the hundreds of MB a sharp texture of the whole map takes.
  const near = { texture: null, rect: { x0: 0, z0: 0, w: 0, d: 0 }, paints: 0, ms: 0 };
  if (nearScale > s * 1.5) {
    const nc = document.createElement('canvas');
    nc.width = nc.height = nearSize;
    const nctx = nc.getContext('2d');
    const span = nearSize / nearScale, snap = span / 4;
    near.texture = new THREE.CanvasTexture(nc);
    near.texture.colorSpace = THREE.SRGBColorSpace;
    near.texture.anisotropy = tex.anisotropy;
    near.update = (x, z, force = false) => {
      const cx = Math.round(x / snap) * snap, cz = Math.round(z / snap) * snap;
      const x0 = cx - span / 2, z0 = cz - span / 2;
      if (!force && near.paints && x0 === near.rect.x0 && z0 === near.rect.z0) return false;
      const t0 = performance.now();
      paintRect(nctx, data, dabs, { x0, z0 }, nearScale, 11);
      near.rect = { x0, z0, w: span, d: span };
      near.texture.needsUpdate = true;
      near.paints++; near.ms = performance.now() - t0;
      return true;
    };
  }

  // tree mask: 1 px per metre on small maps, coarser on big ones (UoH: one continuous ~5 km map) so it stays
  // at most 2048 px a side (16 MB of pixels, not the ~100 MB a 1 px/m mask of 5 km would take on a phone)
  const ms = Math.min(1, 2048 / Math.max(field.W, field.D));
  const m = document.createElement('canvas');
  m.width = Math.ceil(field.W * ms); m.height = Math.ceil(field.D * ms);
  const mc = m.getContext('2d', { willReadFrequently: true });
  paint(mc, data, field, ms, true);
  const px = mc.getImageData(0, 0, m.width, m.height).data;
  const mw = m.width, mh = m.height; m.width = m.height = 1; // the pixels are copied out; free the canvas
  const blocked = (x, z) => {
    const i = Math.floor((x - field.x0) * ms), j = Math.floor((z - field.z0) * ms);
    return i < 0 || j < 0 || i >= mw || j >= mh || px[(j * mw + i) * 4] > 127;
  };
  return { texture: tex, blocked, near };
}
