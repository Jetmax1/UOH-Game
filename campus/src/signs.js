// signs.js: building name signs, direction signs at junctions and warning signs (UoH), in the style of the real
// campus: names on the buildings' road-facing walls (navy fascia with gold capitals, or a white board), orange
// direction boards listing places with arrows, red-bordered triangles before junctions. Our own drawings; never a
// university logo, crest, emblem or the university's own name lettering (the real boards carry those; we never do).
//
// Names: a building's name is the discovery book's curated name where a place points at it (tools/map3d/places.json),
// else its OpenStreetMap name (with known misspellings fixed). Buildings without either are not given a made-up name:
// nameOf() returns null for them and the HUD calls them "University building".
// Directions: at the bigger road junctions, an orange board lists up to six discovery-book places, each with an arrow
// for which way it lies from the junction, as seen by someone standing at the junction facing the board.
// All text is drawn once into one canvas atlas, so every board and sign on campus is one merged mesh, one draw call.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { palette, natureMaterial, solidMaterial, paint } from './look.js';
import { toPts, inside, closest, area, Grid } from './geom.js';

const FIX = { 'Adminsitrative Block': 'Administrative Block', Acrhem: 'ACRHEM', Gops: 'Sukoon Canteen' };
// atlas px: name signs fill rows 0-511, direction signs 512-2047, approach signs 2048-3071 (8 x 8 slots of 256 x 128)
const ATLAS = 2048, ATLAS_H = 3072, NAME_W = 256, NAME_H = 64, SIGN_W = 256, SIGN_H = 384, APP_W = 256, APP_H = 128, MAX_APPROACH = 64;
const MAX_NAMES = 64, MAX_SIGNS = 32;

/** name for every named building: curated place name first, then OSM (fixed) */
export function buildingNames(data) {
  const byId = new Map();
  for (const b of data.buildings) if (b.name) byId.set(String(b.id), FIX[b.name] || b.name);
  for (const p of data.places || []) {
    const id = p.osm.replace(/^way\//, 'w').replace(/^relation\//, 'r');
    if (data.buildings.some(b => String(b.id) === id)) byId.set(id, p.name);
  }
  return byId;
}

function wrap(ctx, text, maxW) {
  const words = text.split(' '), lines = [];
  let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line);
  return lines;
}

export async function buildSigns({ data, heightAt, buildings, free }) {
  await document.fonts?.load?.('600 30px Inter').catch(() => {});
  const font = (px, w = 600) => `${w} ${px}px Inter, system-ui, sans-serif`;
  // drawn in ATLAS units; phones get the canvas at half size (palette.signAtlasScale), the same layout scaled
  const k = palette.signAtlasScale ?? 1, canvas = document.createElement('canvas'); canvas.width = ATLAS * k; canvas.height = ATLAS_H * k;
  const ctx = canvas.getContext('2d'); ctx.scale(k, k);
  const names = buildingNames(data), parts = [], uvs = [];
  const roads = data.paths.filter(p => p.k === 'road').map(p => ({ w: p.w, pts: toPts(p.p) }));
  const nearestRoad = (x, z) => {
    let best = null;
    for (const r of roads) for (let i = 1; i < r.pts.length; i++) { const c = closest(x, z, ...r.pts[i - 1], ...r.pts[i]); if (!best || c[2] < best.d) best = { d: c[2], x: c[0], z: c[1], w: r.w }; }
    return best;
  };
  const pole = '#55585b';
  // exact clearances (the tree mask is too coarse for things that stand at a road's edge): never on a carriageway
  // or a path, never in water; `free` (from main.js) covers buildings, trunks and bike stands
  const segs = new Grid(20);
  for (const p of data.paths) {
    const pts = toPts(p.p), m = p.w / 2 + 0.4;
    for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i]; segs.add([ax, az, bx, bz, m], Math.min(ax, bx) - m, Math.min(az, bz) - m, Math.max(ax, bx) + m, Math.max(az, bz) + m); }
  }
  const water = data.areas.filter(a => a.k === 'water').map(a => a.rings.map(toPts));
  const ok = (x, z) => free(x, z) && !segs.at(x, z).some(([ax, az, bx, bz, m]) => closest(x, z, ax, az, bx, bz)[2] < m * m) && !water.some(r => inside(r, x, z));

  // a textured quad (the board face) with its atlas rectangle, both sides, in local space: centre (0, y), width w
  const face = (w, h, y, slot) => {
    const g = new THREE.PlaneGeometry(w, h).translate(0, y, 0.03), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (slot.x + uv.getX(i) * slot.w) / ATLAS, 1 - (slot.y + (1 - uv.getY(i)) * slot.h) / ATLAS_H);
    g.deleteAttribute('normal'); g.computeVertexNormals();
    return g;
  };
  const place = (geo, x, z, yaw) => geo.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, heightAt(x, z), z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw), new THREE.Vector3(1, 1, 1)));
  const solid = [], textured = [];

  // ---- name signs on the buildings themselves, over the side that faces the nearest road, as on the real campus:
  // a dark navy fascia with gold capitals (administration, library, halls, services), a white board with dark
  // lettering (schools and departments), white with blue lettering (hostels). Never a crest or emblem.
  const STYLE = {
    navy: { bg: '#1c2452', edge: '#121735', ink: '#d9b45b', caps: true, font: (px) => `700 ${px}px "Space Grotesk", Inter, system-ui, sans-serif` },
    white: { bg: '#f2f0e9', edge: '#c9c4b8', ink: '#24211e', caps: false, font: (px) => font(px) },
    hostel: { bg: '#f2f0e9', edge: '#c9c4b8', ink: '#1f4e8c', caps: false, font: (px) => font(px) },
  };
  await document.fonts?.load?.('700 30px "Space Grotesk"').catch(() => {});
  const catOf = new Map((data.places || []).map(p => [p.osm.replace(/^way\//, 'w').replace(/^relation\//, 'r'), p.category]));
  const styleOf = (id, name) => {
    const c = catOf.get(id);
    if (c === 'hostel' || /hostel|hall\b|house/i.test(name)) return 'hostel';
    if (['services', 'library', 'hall', 'heritage'].includes(c) || /block|administrat|library|auditorium|health|guest|complex|stadium/i.test(name)) return 'navy';
    return 'white';
  };
  const records = new Map(buildings.records.map(r => [String(r.id), r]));
  let n = 0;
  const boards = [];
  for (const b of data.buildings) {
    const name = names.get(String(b.id)), rec = records.get(String(b.id));
    if (!name || !rec || n >= MAX_NAMES) continue;
    const ring = toPts(b.rings[0]);
    let cx = 0, cz = 0; for (const [x, z] of ring) { cx += x; cz += z; } cx /= ring.length; cz /= ring.length;
    const road = nearestRoad(cx, cz);
    if (!road || road.d > 150 * 150) continue;
    // the wall to sign: of the edges long enough for a board, the one whose middle is nearest the road
    let best = null;
    for (let i = 0; i < ring.length; i++) {
      const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % ring.length], L = Math.hypot(bx - ax, bz - az);
      if (L < 3.2) continue;
      const mx = (ax + bx) / 2, mz = (az + bz) / 2, d = Math.hypot(mx - road.x, mz - road.z);
      if (!best || d < best.d) best = { d, ax, az, bx, bz, L, mx, mz };
    }
    if (!best) continue;
    let nx = -(best.bz - best.az) / best.L, nz = (best.bx - best.ax) / best.L;
    if (inside([ring], best.mx + nx * 0.5, best.mz + nz * 0.5)) { nx = -nx; nz = -nz; } // point out of the building
    const style = STYLE[styleOf(String(b.id), name)], text = style.caps ? name.toUpperCase() : name;
    const slot = { x: (n % 8) * NAME_W, y: Math.floor(n / 8) * NAME_H, w: NAME_W, h: NAME_H };
    ctx.fillStyle = style.bg; ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
    ctx.strokeStyle = style.edge; ctx.lineWidth = 3; ctx.strokeRect(slot.x + 2, slot.y + 2, slot.w - 4, slot.h - 4);
    ctx.fillStyle = style.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    let px = 24; ctx.font = style.font(px); let lines = wrap(ctx, text, slot.w - 18);
    while ((lines.length > 2 || lines.some(l => ctx.measureText(l).width > slot.w - 18)) && px > 10) { px--; ctx.font = style.font(px); lines = wrap(ctx, text, slot.w - 18); }
    lines.slice(0, 2).forEach((l, i, a) => ctx.fillText(l, slot.x + slot.w / 2, slot.y + slot.h / 2 + (i - (a.length - 1) / 2) * px * 1.12));
    // on top of the building: a board standing on two short posts on the roof edge over the road-facing wall, so it
    // reads from the road and from across the campus. Up to 9 m wide, never wider than the wall
    const w = Math.min(best.L - 0.8, 9), h = w / 4, lift = 0.95; // posts clear the 0.7 m parapet
    const y = rec.top - rec.base + lift + h / 2;
    const at = new THREE.Vector3(best.mx - nx * 0.35, rec.base, best.mz - nz * 0.35), yaw = Math.atan2(nx, nz); // just inside the edge
    const put = geo => geo.applyMatrix4(new THREE.Matrix4().compose(at, new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw), new THREE.Vector3(1, 1, 1)));
    textured.push(put(face(w, h, y, slot)));
    solid.push(put(paint(new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.06).translate(0, y, -0.02), style.edge))); // behind the face (z 0.03)
    for (const sx of [-0.35, 0.35]) solid.push(put(paint(new THREE.BoxGeometry(0.08, lift + 0.1, 0.08).translate(sx * w, rec.top - rec.base + (lift + 0.1) / 2 - 0.05, -0.06), '#4a4d50'))); // posts
    boards.push({ name, x: at.x, z: at.z, y: rec.base + y, nx, nz, id: String(b.id), style: Object.keys(STYLE).find(k => STYLE[k] === style) });
    n++;
  }

  // ---- direction signs at junctions of the bigger roads
  const ends = new Map(), key = (x, z) => `${Math.round(x * 2)},${Math.round(z * 2)}`;
  for (const r of roads) {
    if (r.w < 6) continue;
    r.pts.forEach((p, i) => {
      const k = key(...p); if (!ends.has(k)) ends.set(k, { x: p[0], z: p[1], dirs: [], w: 0 });
      const e = ends.get(k);
      for (const j of [i - 1, i + 1]) if (r.pts[j]) { const q = r.pts[j], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L > 0.5) e.dirs.push([(q[0] - p[0]) / L, (q[1] - p[1]) / L]); }
      e.w = Math.max(e.w, r.w);
    });
  }
  const junctions = [...ends.values()].filter(e => e.dirs.length >= 3).sort((a, b) => b.w - a.w || b.dirs.length - a.dirs.length);
  const chosen = [];
  for (const j of junctions) { if (chosen.length >= MAX_SIGNS) break; if (chosen.every(c => Math.hypot(c.x - j.x, c.z - j.z) > 140)) chosen.push(j); }
  const dests = (data.places || []).map(p => ({ label: p.short || p.name, x: p.x, z: p.z }));
  const signs = [];
  chosen.forEach((j, si) => {
    // the corner between the two branches with the widest gap, set back past the kerb and pavement
    const ang = j.dirs.map(([x, z]) => Math.atan2(z, x)).sort((a, b) => a - b);
    let gap = -1, mid = 0;
    ang.forEach((a, i) => { const b = i + 1 < ang.length ? ang[i + 1] : ang[0] + Math.PI * 2; if (b - a > gap) { gap = b - a; mid = (a + b) / 2; } });
    let sx = 0, sz = 0, placed = false;
    for (const off of [j.w / 2 + 2.6, j.w / 2 + 3.6, j.w / 2 + 5, j.w / 2 + 7]) { sx = j.x + Math.cos(mid) * off; sz = j.z + Math.sin(mid) * off; if (ok(sx, sz)) { placed = true; break; } }
    if (!placed) return;
    // looking from the junction at the board: forward = toward the board
    const fx = Math.cos(mid), fz = Math.sin(mid);
    const picks = dests.map(d => ({ ...d, d: Math.hypot(d.x - j.x, d.z - j.z) })).filter(d => d.d > 60 && d.d < 1600).sort((a, b) => a.d - b.d);
    const rows = [], used = new Set();
    for (const d of picks) {
      if (rows.length >= 6 || used.has(d.label)) continue;
      const vx = (d.x - j.x) / d.d, vz = (d.z - j.z) / d.d, along = vx * fx + vz * fz, side = fx * vz - fz * vx;
      if (along < -0.5) continue; // behind the reader: their own road leads there
      const arrow = along > 0.7 ? '↑' : side > 0 ? '→' : '←';
      rows.push([arrow, d.label]); used.add(d.label);
    }
    if (rows.length < 2) return;
    const slot = { x: (si % 8) * SIGN_W, y: 512 + Math.floor(si / 8) * SIGN_H, w: SIGN_W, h: SIGN_H };
    const rowH = Math.floor((SIGN_H - 16) / rows.length), h = 0.32 * rows.length + 0.1;
    ctx.fillStyle = '#e25a24'; ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
    ctx.fillStyle = '#ffffff'; ctx.textBaseline = 'middle';
    rows.forEach(([arrow, label], i) => {
      const y = slot.y + 8 + rowH * (i + 0.5);
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2; ctx.strokeRect(slot.x + 6, slot.y + 8 + rowH * i + 3, slot.w - 12, rowH - 6);
      ctx.font = font(30, 700); ctx.textAlign = 'center'; ctx.fillText(arrow, slot.x + 26, y);
      let px = 22; ctx.font = font(px); while (ctx.measureText(label).width > slot.w - 62 && px > 12) { px--; ctx.font = font(px); }
      ctx.textAlign = 'left'; ctx.fillText(label, slot.x + 48, y);
    });
    const yaw = Math.atan2(-fx, -fz); // the face (+z) looks back at the junction
    textured.push(place(face(1.3, h, 1.2 + h / 2, slot), sx, sz, yaw));
    solid.push(place(paint(new THREE.BoxGeometry(1.36, h + 0.06, 0.05).translate(0, 1.2 + h / 2, 0), '#b8471d'), sx, sz, yaw));
    solid.push(place(paint(new THREE.CylinderGeometry(0.05, 0.05, 1.2 + h, 6).translate(0, (1.2 + h) / 2, -0.06), pole), sx, sz, yaw));
    // and a red-bordered warning triangle (a speed breaker ahead) on the road into the junction
    const [bx, bz] = j.dirs[si % j.dirs.length], tx = j.x + bx * 28 - bz * (j.w / 2 + 2.6), tz = j.z + bz * 28 + bx * (j.w / 2 + 2.6);
    if (ok(tx, tz)) {
      const tyaw = Math.atan2(bx, bz), tri = new THREE.CylinderGeometry(0.42, 0.42, 0.04, 3).rotateX(Math.PI / 2).rotateZ(Math.PI / 2 + Math.PI / 6);
      solid.push(place(paint(tri.clone().translate(0, 2.0, 0), '#c8312a'), tx, tz, tyaw));
      solid.push(place(paint(new THREE.CylinderGeometry(0.3, 0.3, 0.045, 3).rotateX(Math.PI / 2).rotateZ(Math.PI / 2 + Math.PI / 6).translate(0, 1.98, 0.004), '#f6f3ea'), tx, tz, tyaw));
      solid.push(place(paint(new THREE.CylinderGeometry(0.035, 0.035, 2.0, 6).translate(0, 1.0, -0.04), pole), tx, tz, tyaw));
    }
    signs.push({ x: sx, z: sz, rows });
  });

  // ---- approach signs: a blue board on two posts at the kerb, the building's name in white capitals and an arrow
  // for which side of the road it is on, about 25 m before the turning, on the left of the road (traffic keeps left)
  // and facing the traffic coming toward it. For the discovery book's important places, from both directions.
  const IMPORTANT = new Set(['academic', 'library', 'hall', 'services', 'sports', 'food', 'shop', 'hostel', 'heritage']);
  const approaches = [];
  const bigRoads = roads.filter(r => r.w >= 6);
  for (const p of data.places || []) {
    if (!IMPORTANT.has(p.category) || approaches.length >= MAX_APPROACH) continue;
    let best = null; // the nearest point on a bigger road: the turning
    for (const r of bigRoads) for (let i = 1; i < r.pts.length; i++) { const c = closest(p.x, p.z, ...r.pts[i - 1], ...r.pts[i]); if (c[2] < 110 * 110 && (!best || c[2] < best.d)) best = { d: c[2], x: c[0], z: c[1], r, i }; }
    if (!best) continue;
    const [ax, az] = best.r.pts[best.i - 1], [bx, bz] = best.r.pts[best.i], L = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / L, uz = (bz - az) / L;
    const label = (p.short || p.name).toUpperCase();
    for (const dir of [1, -1]) {
      if (approaches.length >= MAX_APPROACH) break;
      const dx = ux * dir, dz = uz * dir, lx = dz, lz = -dx; // travel direction, and its left (+x east, +z south)
      const side = lx * (p.x - best.x) + lz * (p.z - best.z) > 0 ? '←' : '→';
      let spot = null;
      for (const back of [25, 32, 18, 40]) for (const o of [best.r.w / 2 + 2.4, best.r.w / 2 + 3.4]) {
        const x = best.x - dx * back + lx * o, z = best.z - dz * back + lz * o;
        if (!spot && ok(x, z) && approaches.every(a => Math.hypot(a.x - x, a.z - z) > 30)) spot = [x, z];
      }
      if (!spot) continue;
      const k2 = approaches.length, slot = { x: (k2 % 8) * APP_W, y: 2048 + Math.floor(k2 / 8) * APP_H, w: APP_W, h: APP_H };
      ctx.fillStyle = '#1d3f9a'; ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.strokeRect(slot.x + 5, slot.y + 5, slot.w - 10, slot.h - 10);
      ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      let px = 34; const f = q => `700 ${q}px "Space Grotesk", Inter, system-ui, sans-serif`;
      ctx.font = f(px); let lines = wrap(ctx, label, slot.w - 22);
      while ((lines.length > 2 || lines.some(l => ctx.measureText(l).width > slot.w - 22)) && px > 11) { px--; ctx.font = f(px); lines = wrap(ctx, label, slot.w - 22); }
      lines = lines.slice(0, 2);
      lines.forEach((l, i) => ctx.fillText(l, slot.x + slot.w / 2, slot.y + 40 + (i - (lines.length - 1) / 2) * px * 1.15));
      // the arrow: a white shaft and head under the name
      const ay = slot.y + slot.h - 30, ax0 = slot.x + slot.w / 2 - 70, ax1 = slot.x + slot.w / 2 + 70, tip = side === '←' ? ax0 : ax1, s2 = side === '←' ? 1 : -1;
      ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(ax0, ay); ctx.lineTo(ax1, ay); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(tip, ay); ctx.lineTo(tip + s2 * 20, ay - 13); ctx.lineTo(tip + s2 * 20, ay + 13); ctx.closePath(); ctx.fill();
      const yaw = Math.atan2(-dx, -dz); // the face (+z) looks back at the traffic coming toward it
      textured.push(place(face(2.6, 1.3, 2.9, slot), spot[0], spot[1], yaw));
      solid.push(place(paint(new THREE.BoxGeometry(2.68, 1.38, 0.05).translate(0, 2.9, -0.02), '#163178'), spot[0], spot[1], yaw));
      for (const sx2 of [-0.95, 0.95]) solid.push(place(paint(new THREE.CylinderGeometry(0.045, 0.045, 3.55, 6).translate(sx2, 1.77, -0.07), '#2c2c2e'), spot[0], spot[1], yaw));
      approaches.push({ x: spot[0], z: spot[1], label, arrow: side, key: p.key, dx, dz, lx, lz });
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const group = new THREE.Group(), far = palette.signFar ?? 260;
  const clean = gs => gs.map(g => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k); return g.index ? g.toNonIndexed() : g; });
  if (textured.length) {
    const tg = mergeGeometries(clean(textured).map(g => { g.deleteAttribute('color'); return g; }));
    group.add(new THREE.Mesh(tg, natureMaterial({ map: tex, far, alphaTest: 0 })));
  }
  if (solid.length) {
    const sg = mergeGeometries(clean(solid).map(g => { g.deleteAttribute('uv'); return g; }));
    group.add(new THREE.Mesh(sg, solidMaterial({ far })));
  }
  return { group, boards, signs, approaches, names, stats: { boards: boards.length, signs: signs.length, approaches: approaches.length } };
}

/** The name to show for the building nearest (x, z) within `reach` m, for the HUD: its real name, or null. */
export function nearestBuilding(buildings, names, x, z, reach = 18) {
  let best = null;
  for (const dx of [-reach, 0, reach]) for (const dz of [-reach, 0, reach]) for (const b of buildings.grid.at(x + dx, z + dz)) {
    if (best?.b === b) continue;
    for (const r of b.rings) for (let i = 0; i < r.length; i++) {
      const c = closest(x, z, ...r[i], ...r[(i + 1) % r.length]);
      if (c[2] < reach * reach && (!best || c[2] < best.d)) best = { b, d: c[2] };
    }
  }
  if (!best) return null;
  return { id: String(best.b.id), name: names.get(String(best.b.id)) || null };
}
