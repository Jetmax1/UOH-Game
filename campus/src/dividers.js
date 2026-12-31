// dividers.js: the raised dividers between the two carriageways of the campus's dual roads (UoH), with the zebra
// crossings in their gaps and the speed breakers before those.
//
// - Where: OpenStreetMap draws a dual road as two one-way roads. Traffic keeps left, so the other carriageway is always
//   on the right: a road that runs the opposite way there, 4.6 to 18 m off, is the other half, and the divider follows
//   the middle between the two inner edges. (Before, a divider was painted down the middle of each half.)
// - Gaps: wherever a road or path crosses, at the Main Gate, and inside the campus at least every 200 m or so, with a
//   zebra crossing for people on foot. Those crossings and the speed breakers are the game's guess, not surveyed.
// - Shape: striped kerbs RISE (35 cm) high, earth and grass between, round ends; low shrubs come from trees.js.
//   On foot it takes a jump to cross; vehicles go round (player.js, kerbAt).
import * as THREE from 'three';
import { palette, solidMaterial, natureMaterial } from './look.js';
import { toPts, inside, closest, Grid } from './geom.js';

const RISE = 0.35, STEP = 3, MIN = 1.2, MAX = 7, KERB = 0.18, TILE = 400, HUMP = 0.07, HUMP_W = 0.45;

/** Where dividers run, from the map alone: { bands, runs, zebras, humps, inBand(x, z), onDivider(x, z) }.
 *  A point is { x, z, ux, uz (direction), s, hw (half the divider's width), l, r (the outer road edges, left and right) }. */
export function planDividers(data) {
  const roads = data.paths.map((p, id) => ({ id, k: p.k, w: p.w, pts: toPts(p.p) })), segs = new Grid(20);
  for (const o of roads) for (let i = 1; i < o.pts.length; i++) {
    const [ax, az] = o.pts[i - 1], [bx, bz] = o.pts[i], L = Math.hypot(bx - ax, bz - az); if (L < 0.01) continue;
    segs.add({ o, ax, az, bx, bz, ux: (bx - ax) / L, uz: (bz - az) / L }, Math.min(ax, bx) - 19, Math.min(az, bz) - 19, Math.max(ax, bx) + 19, Math.max(az, bz) + 19);
  }
  const campus = data.areas.filter(a => a.k === 'campus').map(a => a.rings.map(toPts)), onCampus = (x, z) => campus.some(r => inside(r, x, z));

  // ---- the middle line, piece by piece along each road that has its other half on the right
  let pieces = [];
  for (const o of roads) {
    if (o.k !== 'road' || o.w < 6) continue;
    let run = [];
    const flush = () => { if (run.length > 2) pieces.push(run); run = []; };
    for (let i = 1; i < o.pts.length; i++) {
      const [ax, az] = o.pts[i - 1], [bx, bz] = o.pts[i], L = Math.hypot(bx - ax, bz - az); if (L < 0.01) continue;
      const ux = (bx - ax) / L, uz = (bz - az) / L, n = Math.max(1, Math.round(L / STEP));
      for (let k = i === 1 ? 0 : 1; k <= n; k++) {
        const x = ax + ux * L * k / n, z = az + uz * L * k / n; let best = null;
        for (const q of segs.at(x, z)) {
          if (q.o.id === o.id || q.o.k !== 'road' || q.o.w < 6 || q.ux * ux + q.uz * uz > -0.94) continue;
          const c = closest(x, z, q.ax, q.az, q.bx, q.bz), D = Math.sqrt(c[2]), side = (c[0] - x) * -uz + (c[1] - z) * ux;
          if (D < 4.6 || D > 18 || side < 0 || Math.abs((c[0] - x) * ux + (c[1] - z) * uz) > 1.5) continue;
          if (!best || D < best.D) best = { D, o: q.o };
        }
        if (!best || best.o.id < o.id) { flush(); continue; } // each pair once, from the road that comes first
        const D = best.D, w = best.o.w, m = (D + o.w / 2 - w / 2) / 2, gap = D - o.w / 2 - w / 2;
        run.push({ x: x - uz * m, z: z + ux * m, hw: Math.min(MAX, Math.max(MIN, gap)) / 2, l: m + o.w / 2, r: D - m + w / 2 });
      }
    }
    flush();
  }
  // ---- joined end to end where the map splits a road into several ways
  const flip = run => run.reverse().map(p => ({ ...p, l: p.r, r: p.l }));
  const dir = (a, b) => { const L = Math.hypot(b.x - a.x, b.z - a.z) || 1; return [(b.x - a.x) / L, (b.z - a.z) / L]; };
  for (let again = true; again;) {
    again = false;
    search: for (let i = 0; i < pieces.length; i++) for (let j = 0; j < pieces.length; j++) {
      if (i === j) continue;
      for (const [turnA, turnB] of [[0, 0], [0, 1], [1, 0]]) {
        const a = turnA ? pieces[i].slice().reverse() : pieces[i], b = turnB ? pieces[j].slice().reverse() : pieces[j], e = a.at(-1), f = b[0], gap = Math.hypot(f.x - e.x, f.z - e.z);
        if (gap > 9) continue;
        const da = dir(a.at(-3), e), db = dir(f, b[2]), d = dir(e, f);
        if (da[0] * db[0] + da[1] * db[1] < 0.85 || (gap > 1.5 && d[0] * da[0] + d[1] * da[1] < 0.8)) continue;
        const A = turnA ? flip(pieces[i].slice()) : pieces[i], B = turnB ? flip(pieces[j].slice()) : pieces[j];
        pieces[i] = [...A, ...(gap < 1.5 ? B.slice(1) : B)]; pieces.splice(j, 1); again = true; break search;
      }
    }
  }
  // smoothed a little, then measured along
  const bands = pieces.map(run => {
    const out = run.map((p, i) => { const near = run.slice(Math.max(0, i - 2), i + 3), avg = k => near.reduce((s, q) => s + q[k], 0) / near.length; return i && i < run.length - 1 ? { ...p, x: near.length === 5 ? (p.x + avg('x')) / 2 : p.x, z: near.length === 5 ? (p.z + avg('z')) / 2 : p.z, hw: avg('hw'), l: avg('l'), r: avg('r') } : { ...p }; });
    let s = 0; out.forEach((p, i) => { if (i) s += Math.hypot(p.x - out[i - 1].x, p.z - out[i - 1].z); p.s = s; [p.ux, p.uz] = dir(out[Math.max(0, i - 1)], out[Math.min(out.length - 1, i + 1)]); });
    return out;
  }).filter(b => b.at(-1).s > 6);
  const at = (band, s) => {
    let i = 1; while (i < band.length - 1 && band[i].s < s) i++;
    const a = band[i - 1], b = band[i], t = Math.min(1, Math.max(0, (s - a.s) / (b.s - a.s || 1))), mix = k => a[k] + (b[k] - a[k]) * t, L = Math.hypot(mix('ux'), mix('uz')) || 1;
    return { x: mix('x'), z: mix('z'), ux: mix('ux') / L, uz: mix('uz') / L, s, hw: mix('hw'), l: mix('l'), r: mix('r') };
  };

  // ---- the gaps
  const gates = [data.markers?.main_gate, data.spawn].filter(Boolean), runs = [], zebras = [], humps = [];
  for (const band of bands) {
    const end = band.at(-1).s, cuts = [];
    for (let i = 1; i < band.length; i++) {
      const a = band[i - 1], b = band[i], [ux, uz] = dir(a, b), L = b.s - a.s, seen = new Set();
      for (const q of segs.at((a.x + b.x) / 2, (a.z + b.z) / 2)) {
        const sin = q.ux * uz - q.uz * ux; if (Math.abs(sin) < 0.34 || seen.has(q)) continue; seen.add(q); // runs alongside
        const M = Math.hypot(q.bx - q.ax, q.bz - q.az), t = ((q.ax - a.x) * q.uz - (q.az - a.z) * q.ux) / (ux * q.uz - uz * q.ux), v = ((q.ax - a.x) * uz - (q.az - a.z) * ux) / (ux * q.uz - uz * q.ux);
        if (t < 0 || t > L || v < -1 || v > M + 1) continue;
        const h = (q.o.w / 2 + (q.o.k === 'road' ? 2.5 : 1)) / Math.abs(sin); cuts.push([a.s + t - h, a.s + t + h, q.o.k !== 'road']);
      }
      for (const g of gates) if (Math.hypot(g.x - a.x, g.z - a.z) < 12) cuts.push([a.s - 2, a.s + 2]);
    }
    cuts.sort((p, q) => p[0] - q[0]);
    const open = []; for (const c of cuts) { const l = open.at(-1); if (l && c[0] < l[1] + 5) { l[1] = Math.max(l[1], c[1]); l[2] &&= c[2]; } else open.push([...c]); }
    let from = 0; const stretch = [];
    for (const c of [...open, [end, end]]) { stretch.push([from, c[0]]); from = Math.max(from, c[1]); }
    for (const [a, b] of stretch) { // a long stretch inside the campus gets crossings for people
      const p = at(band, (a + b) / 2), n = b - a > 120 && onCampus(p.x, p.z) ? Math.floor((b - a) / 200) + 1 : 0; let was = a;
      for (let k = 1; k <= n; k++) { const s = a + (b - a) * k / (n + 1); if (!onCampus(at(band, s).x, at(band, s).z)) continue; runs.push([band, was, s - 1.75]); was = s + 1.75; open.push([s - 1.75, s + 1.75, true]); }
      runs.push([band, was, b]);
    }
    for (const c of open) if (c[2] && c[1] - c[0] < 12) {
      const s = (c[0] + c[1]) / 2, p = at(band, s); zebras.push(p);
      // a speed breaker 14 m before it, for each direction (keep left: the band's own direction drives on its left)
      if (onCampus(p.x, p.z) && p.l > 0) for (const [q, side] of [[s - 14, -1], [s + 14, 1]]) if (q > 2 && q < end - 2 && !open.some(o => q > o[0] - 1 && q < o[1] + 1)) { const h = at(band, q); humps.push({ ...h, from: side < 0 ? -h.l : h.hw, to: side < 0 ? -h.hw : h.r }); }
    }
  }
  // round ends: the width closes over the last half-width
  const shaped = runs.filter(([, a, b]) => b - a > 7).map(([band, a, b]) => {
    const n = Math.max(3, Math.round((b - a) / STEP)), stops = new Set(); for (let k = 0; k <= n; k++) stops.add(a + (b - a) * k / n);
    const ha = at(band, a).hw, hb = at(band, b).hw; for (const f of [0.12, 0.35, 0.65, 1]) { stops.add(a + ha * f); stops.add(b - hb * f); }
    return [...stops].filter(s => s >= a && s <= b).sort((p, q) => p - q).map(s => { const p = at(band, s), e = Math.min(1, (s - a) / ha, (b - s) / hb); p.hw *= Math.sqrt(Math.max(0.01, 1 - (1 - e) ** 2)); return p; });
  });
  return { bands, runs: shaped, zebras, humps, ...lookups(bands, shaped) };
}

// The two questions asked while playing. On their own, so they don't keep planDividers' working data in memory.
function lookups(bands, runs) {
  const grid = (lists, pad) => { const g = new Grid(12); for (const l of lists) for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], m = Math.max(a.hw, b.hw) + pad; g.add([a, b], Math.min(a.x, b.x) - m, Math.min(a.z, b.z) - m, Math.max(a.x, b.x) + m, Math.max(a.z, b.z) + m); } return g; };
  const hit = (g, x, z, pad) => { for (const [a, b] of g.at(x, z)) { const c = closest(x, z, a.x, a.z, b.x, b.z), L = Math.hypot(b.x - a.x, b.z - a.z) || 1, t = Math.min(1, Math.hypot(c[0] - a.x, c[1] - a.z) / L); if (c[2] < (a.hw + (b.hw - a.hw) * t + pad) ** 2) return [a, b, t]; } return null; };
  const wide = grid(bands, 0.6), solid = grid(runs, 0);
  return { inBand: (x, z) => !!hit(wide, x, z, 0.6), onDivider: (x, z) => hit(solid, x, z, 0) };
}

/** Painted kerbs: yellow and black blocks of half a metre (one repeat a metre). */
export function kerbTexture() {
  const cols = (palette.kerbStripe || ['#e4b42a', '#2a2a2a']).map(c => new THREE.Color(c).convertLinearToSRGB()), px = new Uint8Array(16 * 4);
  for (let i = 0; i < 16; i++) { const c = cols[i < 8 ? 0 : 1], k = i % 8 === 0 || i % 8 === 7 ? 0.9 : 1; px.set([c.r * 255 * k, c.g * 255 * k, c.b * 255 * k, 255], i * 4); }
  const t = new THREE.DataTexture(px, 16, 1); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  return t;
}

export function buildDividers(plan, heightAt, { stripes = kerbTexture() } = {}) {
  const group = new THREE.Group(); group.name = 'dividers';
  const tiles = new Map(), far = palette.dividerFar ?? 420, tile = p => { const k = `${Math.floor(p.x / TILE)},${Math.floor(p.z / TILE)}`; if (!tiles.has(k)) tiles.set(k, { kerb: [], uv: [], soil: [], col: [] }); return tiles.get(k); };
  const earth = new THREE.Color('#8d6a4c'), grass = new THREE.Color(palette.median || '#7f9450');
  const topOf = p => Math.max(heightAt(p.x, p.z), heightAt(p.x - p.uz * p.hw, p.z + p.ux * p.hw), heightAt(p.x + p.uz * p.hw, p.z - p.ux * p.hw)) + RISE;
  for (const run of plan.runs) for (const p of run) p.top = topOf(p);
  for (const run of plan.runs) for (let i = 1; i < run.length; i++) {
    const a = run[i - 1], b = run[i], t = tile(a);
    // o: how far to the side (positive: right), dy: above the kerb's top
    const at = (p, o, dy) => [p.x - p.uz * o, p.top + dy, p.z + p.ux * o], foot = (p, o) => { const q = at(p, o, 0); q[1] = heightAt(q[0], q[2]) - 0.1; return q; };
    for (const s of [-1, 1]) {
      const inner = p => Math.max(0, p.hw - KERB) * s, face = [foot(a, a.hw * s), foot(b, b.hw * s), at(a, a.hw * s, 0), at(b, b.hw * s, 0)], top = [at(a, a.hw * s, 0), at(b, b.hw * s, 0), at(a, inner(a), 0), at(b, inner(b), 0)], bed = [at(a, inner(a), -0.05), at(b, inner(b), -0.05), at(a, 0, 0.08), at(b, 0, 0.08)];
      const turn = ([A, B, C, D]) => (s > 0 ? [A, B, C, D] : [B, A, D, C]);
      // (turned quads swap which end is which, so the stripes are taken from the points' own places)
      const put = (q, soil) => { const [A, B, C, D] = turn(q), sa = s > 0 ? a.s : b.s, sb = s > 0 ? b.s : a.s; for (const [v, u] of [[A, sa], [B, sb], [C, sa], [B, sb], [D, sb], [C, sa]]) if (soil) { t.soil.push(...v); t.col.push(soil.r, soil.g, soil.b); } else { t.kerb.push(...v); t.uv.push(u, 0.5); } };
      put(face); put(top); put(bed, Math.floor(a.s / 7) % 5 === 0 ? earth : grass);
    }
  }
  // the speed breakers: a low rounded hump right across one carriageway
  const hump = o => HUMP * Math.max(0, 1 - (o / HUMP_W) ** 2), pieces = new Grid(8);
  for (const h of plan.humps) {
    const t = tile(h), n = 6, rows = [-1, -0.6, -0.2, 0.2, 0.6, 1], pt = (o, k) => { const lat = h.from + (h.to - h.from) * k / n, x = h.x + h.ux * o * HUMP_W - h.uz * lat, z = h.z + h.uz * o * HUMP_W + h.ux * lat; return [[x, heightAt(x, z) + hump(o * HUMP_W) + 0.012, z], lat]; };
    for (let k = 0; k < n; k++) for (let j = 1; j < rows.length; j++) for (const [o, c] of [[rows[j - 1], k], [rows[j - 1], k + 1], [rows[j], k], [rows[j - 1], k + 1], [rows[j], k + 1], [rows[j], k]]) { const [q, lat] = pt(o, c); t.kerb.push(...q); t.uv.push(lat, 0.5); }
    const R = Math.max(Math.abs(h.from), Math.abs(h.to)) + 1; pieces.add(h, h.x - R, h.z - R, h.x + R, h.z + R);
  }
  const kerbMat = natureMaterial({ map: stripes, far, alphaTest: 0 }), soilMat = solidMaterial({ far }); let triangles = 0;
  for (const t of tiles.values()) for (const [pos, extra, name, material] of [[t.kerb, ['uv', t.uv, 2], 'dividers:kerbs', kerbMat], [t.soil, ['color', t.col, 3], 'dividers:beds', soilMat]]) {
    if (!pos.length) continue;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute(extra[0], new THREE.Float32BufferAttribute(extra[1], extra[2]));
    g.computeVertexNormals(); g.computeBoundingSphere(); triangles += pos.length / 9;
    for (const a of Object.values(g.attributes)) a.onUpload(function () { this.array = null; });
    const m = new THREE.Mesh(g, material); m.name = name; group.add(m);
  }
  tiles.clear(); // the working lists: the graphics card has its own copy
  const surfaceAt = (x, z) => {
    const d = plan.onDivider(x, z); if (d) return d[0].top + (d[1].top - d[0].top) * d[2];
    for (const h of pieces.at(x, z)) { const dx = x - h.x, dz = z - h.z, o = dx * h.ux + dz * h.uz, lat = -dx * h.uz + dz * h.ux; if (Math.abs(o) < HUMP_W && lat > h.from && lat < h.to) return heightAt(x, z) + hump(o); }
    return -Infinity;
  };
  // low shrubs along the bed, for trees.js to plant: [x, z, size, foot]
  const shrubs = []; let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const run of plan.runs) { let next = run[0].s + 1.6; for (const [i, p] of run.entries()) while (i && p.s > next && next < run.at(-1).s - 1.4) {
    const a = run[i - 1], k = (next - a.s) / (p.s - a.s || 1), hw = a.hw + (p.hw - a.hw) * k, o = hw > 1.3 ? (rand() - 0.5) * 2 * (hw - 0.8) : 0;
    if (hw > 0.45 && rand() < 0.88) shrubs.push([a.x + (p.x - a.x) * k - p.uz * o, a.z + (p.z - a.z) * k + p.ux * o, 0.2 + rand() * 0.11, a.top + (p.top - a.top) * k - 0.05]);
    next += (hw > 1.3 ? 0.9 : 1.15) + rand() * 0.9;
  } }
  const update = cam => { for (const m of group.children) m.visible = m.geometry.boundingSphere.center.distanceTo(cam) - m.geometry.boundingSphere.radius < far; };
  const metres = plan.runs.reduce((s, r) => s + r.at(-1).s - r[0].s, 0);
  return { group, update, surfaceAt, kerbAt: (x, z) => !!plan.onDivider(x, z), shrubs, stripes, stats: { runs: plan.runs.length, metres: Math.round(metres), zebras: plan.zebras.length, humps: plan.humps.length, shrubs: shrubs.length, triangles, drawCalls: group.children.length } };
}
