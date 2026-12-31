// ground.js: paint land cover into canvas textures that the terrain shader samples in world space: one for the whole
// map, and (UoH, step 7) a sharp one that follows the player.
//
// Order matters (later paints over earlier): base ground, lawns and parks, woods, pitches, paving, water, then roads,
// paths and steps as round-capped strokes of their real width. Variation at two scales (big soft patches, small dabs)
// keeps large lawns from reading as flat fills. A second, coarse mask (1 px per metre) records where trees must not
// grow (paths, roads, water, pitches, paving); trees.js asks it through blocked(x, z).
import * as THREE from 'three';
import { palette } from './look.js';
import { toPts, rng, area } from './geom.js';

const AREA_ORDER = ['grass', 'park', 'wood', 'pitch', 'paving', 'water'];
const NO_TREES = new Set(['pitch', 'paving', 'water']);

// UoH (polish): everything paint() draws, converted to points once, each with a bounding box so the near ground's
// repaints skip what is off its square.
function prep(data, dividers) {
  const box = pts => { let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity; for (const [x, z] of pts) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); } return [x0, z0, x1, z1]; };
  const areas = data.areas.map(a => { const rings = a.rings.map(toPts); return { k: a.k, rings, box: box(rings[0]) }; });
  const paths = data.paths.map(p => { const pts = toPts(p.p); return { k: p.k, w: p.w, pts, box: box(pts) }; });
  const lawns = (data.buildings || []).map(b => toPts(b.rings[0])).filter(r => Math.abs(area(r)) >= (palette.lawnMinArea ?? 150)).map(r => ({ pts: r, box: box(r) }));
  // UoH: the dual roads' middles (dividers.js), where feet cross them, and the wear of years: patches and cracks
  const strip = (list, w) => list.map(run => { const pts = run.map(p => [p.x, p.z]); return { pts, w: w(run), box: box(pts) }; });
  const bands = strip(dividers?.bands || [], run => 2 * run[run.length >> 1].hw), beds = strip(dividers?.runs || [], run => 2 * run[run.length >> 1].hw);
  const zebras = [...(dividers?.zebras || []).flatMap(p => [[-p.l, -p.hw], [-p.hw, p.hw], [p.hw, p.r]].map(([a, b]) => ({ ...p, a, b }))), ...footCrossings(paths)];
  return { areas, paths, lawns, bands, beds, zebras, wear: roadWear(paths) };
}

// Where a footpath crosses a road of 6 m or more: a zebra, unless another is near. The game's guess, not surveyed.
function footCrossings(paths) {
  const out = [], roads = paths.filter(p => p.k === 'road' && p.w >= 6 && p.w < 10);
  for (const f of paths) if (f.k === 'path') for (let i = 1; i < f.pts.length; i++) for (const o of roads) {
    const [ax, az] = f.pts[i - 1], [bx, bz] = f.pts[i];
    if (Math.max(ax, bx) < o.box[0] || Math.min(ax, bx) > o.box[2] || Math.max(az, bz) < o.box[1] || Math.min(az, bz) > o.box[3]) continue;
    for (let j = 1; j < o.pts.length; j++) {
      const [px, pz] = o.pts[j - 1], [qx, qz] = o.pts[j], L = Math.hypot(qx - px, qz - pz) || 1, ux = (qx - px) / L, uz = (qz - pz) / L, M = Math.hypot(bx - ax, bz - az) || 1, vx = (bx - ax) / M, vz = (bz - az) / M;
      const cross = vx * uz - vz * ux; if (Math.abs(cross) < 0.6) continue;
      const t = ((px - ax) * uz - (pz - az) * ux) / cross, s = ((px - ax) * vz - (pz - az) * vx) / cross;
      if (t < 0 || t > M || s < 6 || s > L - 6) continue; // not in a junction
      const x = ax + vx * t, z = az + vz * t; if (out.some(q => Math.hypot(q.x - x, q.z - z) < 30)) continue;
      out.push({ x, z, ux, uz, a: -o.w / 2, b: o.w / 2 });
    }
  }
  return out;
}

// Years of repairs, steady from visit to visit: dark cut patches, and cracks that wander along the road.
function roadWear(paths) {
  const r = rng(909), out = [];
  for (const p of paths) if (p.k === 'road' && p.w >= 4.5) for (let i = 1; i < p.pts.length; i++) {
    const [ax, az] = p.pts[i - 1], [bx, bz] = p.pts[i], L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
    for (let d = r() * 22; d < L; d += 12 + r() * 26) {
      const o = (r() - 0.5) * (p.w - 2.4), x = ax + ux * d - uz * o, z = az + uz * d + ux * o;
      if (r() < 0.45) out.push({ x, z, ux, uz, l: 0.8 + r() * 2.6, w: 0.6 + r() * 1.1, dark: r() < 0.7 });
      else { const pts = [[x, z]]; let cx = x, cz = z; for (let k = 0, n = 4 + r() * 7; k < n; k++) { const j = (r() - 0.5) * 1.5; cx += ux * 0.8 - uz * j; cz += uz * 0.8 + ux * j; pts.push([cx, cz]); } out.push({ x, z, pts }); }
    }
  }
  return out;
}

// Miter offset of an open polyline by d metres (left of travel is +d), for lane lines.
function offsetLine(pts, d) {
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let nx = -(b[1] - a[1]), nz = b[0] - a[0]; const L = Math.hypot(nx, nz) || 1; nx /= L; nz /= L;
    let k = d;
    if (i > 0 && i < pts.length - 1) { // miter at corners, capped so hairpins don't spike
      const u = [p[0] - a[0], p[1] - a[1]], lu = Math.hypot(...u) || 1, m = (-(u[1] / lu)) * nx + (u[0] / lu) * nz;
      k = d / Math.max(0.5, m);
    }
    return [p[0] + nx * k, p[1] + nz * k];
  });
}

const pavementOf = w => (w >= 6 ? palette.pavementWidth ?? 0 : 0);

function paint(ctx, P, rect, s, mask) {
  const { x0, z0 } = rect, X = x => (x - x0) * s, Z = z => (z - z0) * s;
  const cw = ctx.canvas.width / s, ch = ctx.canvas.height / s, pad = 30;
  const on = b => b[2] >= x0 - pad && b[0] <= x0 + cw + pad && b[3] >= z0 - pad && b[1] <= z0 + ch + pad;
  const ring = r => { ctx.moveTo(X(r[0][0]), Z(r[0][1])); for (const p of r) ctx.lineTo(X(p[0]), Z(p[1])); ctx.closePath(); };
  const line = pts => { ctx.beginPath(); ctx.moveTo(X(pts[0][0]), Z(pts[0][1])); for (const q of pts) ctx.lineTo(X(q[0]), Z(q[1])); ctx.stroke(); };
  ctx.lineCap = ctx.lineJoin = 'round';
  // UoH (polish): tended lawns around the larger buildings, under everything else (paving, water and roads win),
  // with a soft outer edge
  if (!mask && palette.lawn) {
    const lw = palette.lawnWidth ?? 7;
    for (const [w, alpha] of [[lw + 4, 0.4], [lw, 1]]) {
      ctx.globalAlpha = alpha; ctx.fillStyle = ctx.strokeStyle = palette.lawn; ctx.lineWidth = 2 * w * s;
      for (const l of P.lawns) if (on(l.box)) { ctx.beginPath(); ring(l.pts); ctx.stroke(); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }
  // UoH (polish): a green belt of grass and reeds along every lake shore, painted before the water covers its inner half
  if (!mask && palette.shore) {
    ctx.strokeStyle = palette.shore;
    for (const [w, alpha] of [[(palette.shoreWidth ?? 10) + 6, 0.35], [palette.shoreWidth ?? 10, 1]]) {
      ctx.globalAlpha = alpha; ctx.lineWidth = 2 * w * s;
      for (const a of P.areas) if (a.k === 'water' && on(a.box)) { ctx.beginPath(); a.rings.forEach(ring); ctx.stroke(); }
    }
    ctx.globalAlpha = 1;
  }
  for (const k of AREA_ORDER) {
    if (mask && !NO_TREES.has(k)) continue;
    ctx.fillStyle = mask ? '#fff' : palette[k];
    for (const a of P.areas) if (a.k === k && on(a.box)) { ctx.beginPath(); a.rings.forEach(ring); ctx.fill('evenodd'); }
  }
  const roads = P.paths.filter(p => p.k === 'road' && on(p.box));
  if (!mask) { // UoH (polish): pavements on both sides of the bigger roads, then a light kerb line, then the asphalt
    ctx.strokeStyle = (s >= 2 && palette.pavers) || palette.pavement || palette.paving; // up close: the raised pavers' own colour
    for (const p of roads) if (pavementOf(p.w)) { ctx.lineWidth = (p.w + 2 * pavementOf(p.w)) * s; line(p.pts); }
    ctx.strokeStyle = palette.kerb || palette.paving;
    for (const p of roads) if (s < 2 || !pavementOf(p.w)) { ctx.lineWidth = (p.w + 0.5) * s; line(p.pts); } // up close the raised kerb is the line
  }
  for (const k of ['road', 'path', 'steps']) {
    ctx.strokeStyle = mask ? '#fff' : palette[k];
    for (const p of P.paths) if (p.k === k && on(p.box)) {
      ctx.lineWidth = (p.w + (mask ? 2 + 2 * (k === 'road' ? pavementOf(p.w) : 0) : 0)) * s;
      line(p.pts);
    }
  }
  // UoH: worn roads: red dust gathered along the edges, patches and cracks (near ground only)
  if (!mask && s >= 2) {
    const near = q => q.x > x0 - 12 && q.x < x0 + cw + 12 && q.z > z0 - 12 && q.z < z0 + ch + 12;
    for (const p of roads) for (const d of [-1, 1]) for (const [o, w, a] of [[0.35, 0.7, 0.2], [0.18, 0.36, 0.28]]) { ctx.strokeStyle = `rgba(164, 118, 78, ${a})`; ctx.lineWidth = w * s; line(offsetLine(p.pts, d * (p.w / 2 - o))); }
    ctx.strokeStyle = palette.road; for (const p of roads) { ctx.lineWidth = Math.max(0.5, p.w - 1.4) * s; line(p.pts); } // no dust line across a side road's mouth
    for (const q of P.wear) if (near(q)) {
      if (q.pts) { ctx.strokeStyle = 'rgba(30, 28, 26, 0.42)'; ctx.lineWidth = Math.max(1, 0.09 * s); line(q.pts); continue; }
      ctx.setTransform(q.ux, q.uz, -q.uz, q.ux, X(q.x), Z(q.z)); ctx.fillStyle = q.dark ? 'rgba(32, 31, 30, 0.34)' : 'rgba(196, 186, 170, 0.22)'; ctx.fillRect(-q.l / 2 * s, -q.w / 2 * s, q.l * s, q.w * s);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
  }
  // UoH (polish): road markings, only where the ground is sharp enough to show them (the near ground, >= 2 px/m)
  if (!mask && s >= 2) {
    ctx.lineCap = 'butt';
    for (const p of roads) {
      if (p.w >= 7) { // a dashed white centre line (between the lanes, on one half of a dual road)
        ctx.strokeStyle = palette.marking; ctx.lineWidth = 0.2 * s; ctx.setLineDash([3 * s, 4.5 * s]); line(p.pts); ctx.setLineDash([]);
      }
      if (p.w >= 8) { ctx.strokeStyle = palette.marking; ctx.lineWidth = 0.15 * s; for (const d of [-1, 1]) line(offsetLine(p.pts, d * (p.w / 2 - 0.45))); }
      // (the yellow-and-black kerbs are real ones now: pavements.js, dividers.js)
    }
    // the middle of a dual road: plain asphalt over the two halves' own edge lines, then what the dividers stand on
    ctx.strokeStyle = palette.road;
    for (const b of P.bands) if (on(b.box)) { ctx.lineWidth = (b.w + 1.7) * s; line(b.pts); }
    // zebra crossings: white bars half a metre wide, 3 m long, right across
    ctx.fillStyle = palette.marking; ctx.globalAlpha = 0.85;
    for (const q of P.zebras) if (q.x > x0 - 20 && q.x < x0 + cw + 20 && q.z > z0 - 20 && q.z < z0 + ch + 20) {
      ctx.setTransform(q.ux, q.uz, -q.uz, q.ux, X(q.x), Z(q.z));
      for (let o = Math.ceil(q.a + 0.3); o + 0.5 < q.b; o++) ctx.fillRect(-1.5 * s, o * s, 3 * s, 0.5 * s);
    }
    ctx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.lineCap = 'round';
  }
  if (!mask) { ctx.strokeStyle = palette.median || palette.grass; for (const b of P.beds) if (on(b.box)) { ctx.lineWidth = Math.max(0.6, b.w - 0.5) * s; ctx.lineCap = 'butt'; line(b.pts); } ctx.lineCap = 'round'; }
}

// UoH (ground detail): what kind of surface each pixel of the near ground is, for terrain.js's detail textures:
// red = CLASS * 50 (0 nothing, 1 road: asphalt, 2 paved area: pavers, 3 path: gravel, 4 pavement and steps).
export const CLASS = { road: 1, paving: 2, path: 3, pavement: 4 };
function paintClasses(ctx, P, rect, s) {
  const { x0, z0 } = rect, X = x => (x - x0) * s, Z = z => (z - z0) * s, c = k => `rgb(${k * 50},0,0)`;
  const cw = ctx.canvas.width / s, ch = ctx.canvas.height / s, pad = 30;
  const on = b => b[2] >= x0 - pad && b[0] <= x0 + cw + pad && b[3] >= z0 - pad && b[1] <= z0 + ch + pad;
  const line = pts => { ctx.beginPath(); ctx.moveTo(X(pts[0][0]), Z(pts[0][1])); for (const q of pts) ctx.lineTo(X(q[0]), Z(q[1])); ctx.stroke(); };
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.fillStyle = c(CLASS.paving);
  for (const a of P.areas) if (a.k === 'paving' && on(a.box)) { ctx.beginPath(); for (const r of a.rings) { ctx.moveTo(X(r[0][0]), Z(r[0][1])); for (const q of r) ctx.lineTo(X(q[0]), Z(q[1])); ctx.closePath(); } ctx.fill('evenodd'); }
  const roads = P.paths.filter(p => p.k === 'road' && on(p.box));
  ctx.strokeStyle = c(CLASS.pavement);
  for (const p of roads) if (pavementOf(p.w)) { ctx.lineWidth = (p.w + 2 * pavementOf(p.w)) * s; line(p.pts); }
  for (const [k, cls] of [['road', CLASS.road], ['path', CLASS.path], ['steps', CLASS.pavement]]) {
    ctx.strokeStyle = c(cls);
    for (const p of P.paths) if (p.k === k && on(p.box)) { ctx.lineWidth = p.w * s; line(p.pts); }
  }  ctx.strokeStyle = c(CLASS.road); for (const b of P.bands) if (on(b.box)) { ctx.lineWidth = (b.w + 1.7) * s; line(b.pts); } // the middle of a dual road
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
function paintRect(ctx, P, dabs, rect, s, seed) {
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
  paint(ctx, P, rect, s, false);
  soft(dabs.shades); // faint big variation, so the palette still reads
  // fine grain: one faint dab per 120 px; random, which looks the same at any scale
  const r = rng(seed);
  for (let i = 0; i < (cw * ch) / 120; i++) {
    ctx.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.035)' : 'rgba(255,255,255,0.035)';
    ctx.fillRect(r() * cw, r() * ch, 1 + r() * 2 * s, 1 + r() * 2 * s);
  }
}

export function paintGround(data, field, renderer, { nearSize = 2048, nearScale = 4, max = 4096, dividers = null } = {}) {
  const dabs = worldDabs(field), P = prep(data, dividers);
  const s = Math.min(2, max / Math.max(field.W, field.D)); // pixels per metre (UoH: ~0.8 over the 5 km campus; phones half)
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(field.W * s); canvas.height = Math.ceil(field.D * s);
  paintRect(canvas.getContext('2d'), P, dabs, { x0: field.x0, z0: field.z0 }, s, 3);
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
    // the surface kinds over the same square, one pixel per near-ground pixel, read without blending
    const kc = document.createElement('canvas');
    kc.width = kc.height = nearSize;
    const kctx = kc.getContext('2d');
    near.classes = new THREE.CanvasTexture(kc);
    near.classes.magFilter = near.classes.minFilter = THREE.NearestFilter;
    near.classes.generateMipmaps = false;
    near.update = (x, z, force = false) => {
      const cx = Math.round(x / snap) * snap, cz = Math.round(z / snap) * snap;
      const x0 = cx - span / 2, z0 = cz - span / 2;
      if (!force && near.paints && x0 === near.rect.x0 && z0 === near.rect.z0) return false;
      const t0 = performance.now();
      paintRect(nctx, P, dabs, { x0, z0 }, nearScale, 11);
      paintClasses(kctx, P, { x0, z0 }, nearScale);
      near.rect = { x0, z0, w: span, d: span };
      near.texture.needsUpdate = true; near.classes.needsUpdate = true;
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
  paint(mc, P, field, ms, true);
  const px = mc.getImageData(0, 0, m.width, m.height).data;
  const mw = m.width, mh = m.height; m.width = m.height = 1; // the pixels are copied out; free the canvas
  const blocked = (x, z) => {
    const i = Math.floor((x - field.x0) * ms), j = Math.floor((z - field.z0) * ms);
    return i < 0 || j < 0 || i >= mw || j >= mh || px[(j * mw + i) * 4] > 127;
  };
  return { texture: tex, blocked, near };
}
