// walls.js: the campus compound wall and its gates (UoH), along the real boundary (OSM way 277804473, the outline the
// map is clipped to). Our own simple models; no university name, crest or lettering on any gate.
//
// - The wall: 2.4 m of plastered panels between square pillars every ~5 m, a laterite-red plinth and a coping, each
//   panel following the ground at both ends; only its two sides and top are built (pillars hide the ends). One merged mesh per ~300 m (one draw call each).
// - Openings: wherever a road or path crosses the boundary (about forty places: the boundary has notches round land
//   that is not the university's), sized to the road and its pavements; footpaths get a narrow gap. Nothing is ever
//   walled off.
// - Gates: at the HCU Small Gate and the South Gate (discovery-book places on the boundary), a gate structure: tall
//   pillars, steel gate leaves swung open, and a guard cabin inside. Other roads 7 m and wider get a pair of plain
//   gateposts. The Main Gate has its own landmark (landmarks/main-gate.js); the wall keeps clear of it.
// - Solid: blocked(x, z, r) tells the player whether a circle of radius r overlaps a wall panel.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { palette, solidMaterial, paint } from './look.js';
import { toPts, closest, inside, Grid } from './geom.js';

const PANEL = 5, HIGH = 2.4, THICK = 0.24, CHUNK = 300; // panels 5 m: every face of the wall counts on phones

function crossing(p, q, r, s) {
  const d = (q[0] - p[0]) * (s[1] - r[1]) - (q[1] - p[1]) * (s[0] - r[0]);
  if (Math.abs(d) < 1e-9) return null;
  const t = ((r[0] - p[0]) * (s[1] - r[1]) - (r[1] - p[1]) * (s[0] - r[0])) / d, u = ((r[0] - p[0]) * (q[1] - p[1]) - (r[1] - p[1]) * (q[0] - p[0])) / d;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1]), Math.atan2(q[1] - p[1], q[0] - p[0])] : null;
}

// a box from a to b (x/z), bottom y0a/y0b to top y1a/y1b at each end, `t` thick: a sloped-top prism following ground
function prism(a, b, y0a, y0b, y1a, y1b, t, hex) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, nx = -dz / L * t / 2, nz = dx / L * t / 2;
  const v = [
    [a[0] - nx, y0a, a[1] - nz], [b[0] - nx, y0b, b[1] - nz], [b[0] + nx, y0b, b[1] + nz], [a[0] + nx, y0a, a[1] + nz],
    [a[0] - nx, y1a, a[1] - nz], [b[0] - nx, y1b, b[1] - nz], [b[0] + nx, y1b, b[1] + nz], [a[0] + nx, y1a, a[1] + nz],
  ];
  const f = [[0, 1, 5, 4], [2, 3, 7, 6], [4, 5, 6, 7]]; // the two sides and the top (pillars cover the ends)
  const pos = [];
  for (const [i, j, k, l] of f) pos.push(...v[i], ...v[j], ...v[k], ...v[i], ...v[k], ...v[l]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  return paint(g, hex);
}
const block = (w, h, d, x, y, z, hex, yaw = 0) => { const g = new THREE.BoxGeometry(w, h, d).rotateY(yaw).translate(x, y, z); g.deleteAttribute('uv'); return paint(g.toNonIndexed(), hex); };

export function buildWalls(data, heightAt) {
  const plaster = palette.wallPlaster || '#d8ccb0', plinth = palette.wallPlinth || '#9a5a3c', coping = palette.wallCoping || '#bcb09a', steel = '#2e3236';
  const ring = toPts(data.areas.find(a => a.k === 'campus').rings[0]);
  const group = new THREE.Group();

  // ---- openings: every road and path crossing, merged when close
  const openings = [];
  for (const p of data.paths) {
    const pts = toPts(p.p);
    for (let i = 1; i < pts.length; i++) for (let j = 0; j < ring.length; j++) {
      const h = crossing(pts[i - 1], pts[i], ring[j], ring[(j + 1) % ring.length]);
      if (!h) continue;
      const half = p.k === 'road' ? p.w / 2 + (p.w >= 6 ? (palette.pavementWidth ?? 1.8) : 0) + 1.2 : p.w / 2 + 0.9;
      const near = openings.find(o => Math.hypot(o.x - h[0], o.z - h[1]) < 12);
      if (near) { near.half = Math.max(near.half, half); near.road = near.road || p.k === 'road'; near.w = Math.max(near.w, p.w); }
      else openings.push({ x: h[0], z: h[1], half, road: p.k === 'road', w: p.w, dir: h[2] });
    }
  }
  const mg = data.markers?.main_gate;
  const gates = (data.places || []).filter(p => p.category === 'gate' && p.key !== 'main_gate');
  const gap = (x, z) => (mg && Math.hypot(x - mg.x, z - mg.z) < 28) || openings.some(o => Math.hypot(x - o.x, z - o.z) < o.half);

  // ---- the wall: panels and pillars along the ring, skipping openings
  const chunks = new Map(), segs = new Grid(10), panels = [];
  const add = (x, z, g) => { const k = `${Math.floor(x / CHUNK)},${Math.floor(z / CHUNK)}`; if (!chunks.has(k)) chunks.set(k, []); chunks.get(k).push(g); };
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.round(L / PANEL));
    for (let k = 0; k < n; k++) {
      const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n], q = [a[0] + (b[0] - a[0]) * (k + 1) / n, a[1] + (b[1] - a[1]) * (k + 1) / n];
      const mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2;
      if (gap(mx, mz) || gap(p[0], p[1]) || gap(q[0], q[1])) continue;
      const hp = heightAt(...p), hq = heightAt(...q);
      add(mx, mz, prism(p, q, hp - 0.6, hq - 0.6, hp + 0.5, hq + 0.5, THICK + 0.06, plinth));
      add(mx, mz, prism(p, q, hp + 0.5, hq + 0.5, hp + HIGH - 0.12, hq + HIGH - 0.12, THICK, plaster));
      add(mx, mz, prism(p, q, hp + HIGH - 0.12, hq + HIGH - 0.12, hp + HIGH, hq + HIGH, THICK + 0.1, coping));
      add(p[0], p[1], block(0.42, HIGH + 0.9, 0.42, p[0], hp + (HIGH + 0.9) / 2 - 0.6, p[1], plaster, -Math.atan2(q[1] - p[1], q[0] - p[0])));
      add(p[0], p[1], block(0.5, 0.12, 0.5, p[0], hp + HIGH + 0.36, p[1], coping, -Math.atan2(q[1] - p[1], q[0] - p[0])));
      segs.add([p[0], p[1], q[0], q[1]], Math.min(p[0], q[0]) - 1, Math.min(p[1], q[1]) - 1, Math.max(p[0], q[0]) + 1, Math.max(p[1], q[1]) + 1);
      panels.push(1);
    }
  }

  // ---- gates and gateposts at the openings
  let gateCount = 0, posts = 0;
  for (const o of openings) {
    if (!o.road) continue;
    // the boundary's direction here (the wall runs along it); the road crosses it
    let best = null;
    for (let j = 0; j < ring.length; j++) { const c = closest(o.x, o.z, ...ring[j], ...ring[(j + 1) % ring.length]); if (!best || c[2] < best.c) best = { c: c[2], j }; }
    const A = ring[best.j], B = ring[(best.j + 1) % ring.length], L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, ux = (B[0] - A[0]) / L, uz = (B[1] - A[1]) / L;
    const yaw = -Math.atan2(uz, ux), h0 = heightAt(o.x, o.z);
    const isGate = gates.some(g => Math.hypot(g.x - o.x, g.z - o.z) < 40);
    if (!isGate && o.w < 7) continue;
    const off = o.half - 0.4;
    for (const s of [-1, 1]) {
      const px = o.x + ux * off * s, pz = o.z + uz * off * s, hp = heightAt(px, pz), H = isGate ? 4.2 : 3.2, W = isGate ? 1.0 : 0.7;
      add(px, pz, block(W, H, W, px, hp + H / 2 - 0.4, pz, plaster, yaw));
      add(px, pz, block(W + 0.2, 0.18, W + 0.2, px, hp + H - 0.3, pz, coping, yaw));
      add(px, pz, block(W + 0.08, 0.5, W + 0.08, px, hp - 0.15, pz, plinth, yaw));
      posts++;
      if (!isGate) continue;
      // a steel gate leaf swung open inward (toward the campus side of the wall), bars and a frame
      const leaf = new THREE.Group(), lw = Math.max(1.5, off - 0.6), inward = 1;
      leaf.add(new THREE.Mesh(block(lw, 0.08, 0.06, -s * lw / 2, 0.3, 0, steel)), new THREE.Mesh(block(lw, 0.08, 0.06, -s * lw / 2, 2.1, 0, steel)));
      for (let k = 0; k <= Math.floor(lw / 0.18); k++) leaf.add(new THREE.Mesh(block(0.035, 1.9, 0.035, -s * k * 0.18, 1.2, 0, steel)));
      leaf.position.set(px - ux * s * (W / 2), hp, pz - uz * s * (W / 2));
      leaf.rotation.y = yaw + s * inward * 1.35;
      leaf.updateMatrixWorld(true);
      leaf.traverse(m => { if (m.isMesh) add(px, pz, m.geometry.clone().applyMatrix4(m.matrixWorld)); });
    }
    if (isGate) {
      // a guard cabin just inside, beside the opening
      const ix = -uz, iz = ux, side = inside([ring], o.x + ix * 6, o.z + iz * 6) ? 1 : -1; // the campus side of the wall
      const kx = o.x + ux * (o.half + 2.2) + ix * side * 3.5, kz = o.z + uz * (o.half + 2.2) + iz * side * 3.5, hk = heightAt(kx, kz);
      add(kx, kz, block(2.6, 2.7, 2.4, kx, hk + 1.25, kz, plaster, yaw));
      add(kx, kz, block(3.0, 0.18, 2.8, kx, hk + 2.68, kz, coping, yaw));
      add(kx, kz, block(2.62, 0.7, 2.42, kx, hk + 1.55, kz, '#4e555c', yaw)); // the window band
      add(kx, kz, block(2.64, 0.5, 2.44, kx, hk + 0.05, kz, plinth, yaw));
      gateCount++;
    }
  }

  const material = solidMaterial({ far: palette.wallFar ?? 1400 });
  for (const list of chunks.values()) {
    const mesh = new THREE.Mesh(mergeGeometries(list.map(g => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k); return g.index ? g.toNonIndexed() : g; })), material);
    mesh.geometry.computeBoundingSphere(); group.add(mesh);
  }
  const FAR = palette.wallFar ?? 1400;
  const update = cam => { for (const m of group.children) m.visible = m.geometry.boundingSphere.center.distanceTo(cam) - m.geometry.boundingSphere.radius < FAR; };
  /** Does a circle at (x, z) of radius r touch a wall panel? Returns the panel's closest point, or null. */
  const blocked = (x, z, r) => {
    for (const s of segs.at(x, z)) { const c = closest(x, z, ...s); if (c[2] < (r + THICK / 2) ** 2) return c; }
    return null;
  };
  return { group, update, blocked, openings, stats: { panels: panels.length, openings: openings.length, gates: gateCount, gateposts: posts, drawCalls: group.children.length } };
}
