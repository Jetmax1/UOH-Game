// routes.js: getting somewhere on foot or by bicycle (UoH, first five minutes). A graph of every road and footpath,
// shortest routes on it, and the spots routes lead to.
//
// - The graph: every road and path vertex is a node (ways that share a vertex are joined there); edges are the
//   segments between them. A point off the network joins it at the nearest point of the nearest segment.
// - route(a, b): the shortest way from a to b along the network, as a polyline that starts at a and ends at b (the
//   last leg off the network is a straight line, so the goal must be chosen where that leg is clear: see viewSpot).
// - viewSpot(lake, ...): where a route to a lake should end: on the bank, a short clear walk (no boulders, no
//   buildings, not too steep) from the network, looking out over a wide stretch of water, as close as possible
//   (along the network) to where the player comes from. The playtest's route ran into boulders on the shore.
import { toPts, inside, closest, Grid } from './geom.js';

export function buildGraph(data) {
  const nodes = [], keyOf = new Map(), adj = [], segs = new Grid(25), list = [];
  const node = (x, z) => {
    const k = `${Math.round(x * 2)},${Math.round(z * 2)}`;
    if (!keyOf.has(k)) { keyOf.set(k, nodes.length); nodes.push([x, z]); adj.push([]); }
    return keyOf.get(k);
  };
  for (const p of data.paths) {
    const pts = toPts(p.p);
    for (let i = 1; i < pts.length; i++) {
      const a = node(...pts[i - 1]), b = node(...pts[i]);
      if (a === b) continue;
      const L = Math.hypot(nodes[b][0] - nodes[a][0], nodes[b][1] - nodes[a][1]);
      adj[a].push([b, L]); adj[b].push([a, L]);
      const s = { a, b, L, k: p.k, w: p.w };
      list.push(s);
      const [ax, az] = nodes[a], [bx, bz] = nodes[b];
      segs.add(s, Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz));
    }
  }
  // the nearest point on the network to (x, z): its segment and the point (a coarse grid search widening outward)
  const attach = (x, z) => {
    let best = null;
    for (let r = 25; r <= 800 && !best; r *= 2) {
      for (let gx = x - r; gx <= x + r; gx += 25) for (let gz = z - r; gz <= z + r; gz += 25) for (const s of segs.at(gx, gz)) {
        const c = closest(x, z, ...nodes[s.a], ...nodes[s.b]);
        if (!best || c[2] < best.d2) best = { s, x: c[0], z: c[1], d2: c[2] };
      }
    }
    return best;
  };
  return { nodes, adj, segs, list, attach };
}

// Dijkstra from a point (joined to the network) over every node: distances along the network
export function distancesFrom(g, x, z) {
  const at = g.attach(x, z), dist = new Float64Array(g.nodes.length).fill(Infinity), prev = new Int32Array(g.nodes.length).fill(-1);
  const heap = []; // a small binary heap of [d, node]
  const push = (d, n) => { heap.push([d, n]); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  const off = Math.sqrt(at.d2);
  for (const n of [at.s.a, at.s.b]) { const d = off + Math.hypot(g.nodes[n][0] - at.x, g.nodes[n][1] - at.z); if (d < dist[n]) { dist[n] = d; push(d, n); } }
  while (heap.length) {
    const [d, n] = pop();
    if (d > dist[n]) continue;
    for (const [m, L] of g.adj[n]) if (d + L < dist[m]) { dist[m] = d + L; prev[m] = n; push(d + L, m); }
  }
  return { dist, prev, at };
}

/** The shortest way from (ax, az) to (bx, bz): [[x, z], ...] from a to b, and its length in metres. */
export function route(g, ax, az, bx, bz) {
  const D = distancesFrom(g, ax, az), end = g.attach(bx, bz);
  // into the goal's segment from whichever end is nearer along the network
  const via = [end.s.a, end.s.b].map(n => ({ n, d: D.dist[n] + Math.hypot(g.nodes[n][0] - end.x, g.nodes[n][1] - end.z) })).sort((p, q) => p.d - q.d)[0];
  // the same segment as the start: walk straight along it
  const same = D.at.s === end.s;
  const pts = [[bx, bz], [end.x, end.z]];
  if (!same) for (let n = via.n; n !== -1; n = D.prev[n]) pts.push(g.nodes[n]);
  pts.push([D.at.x, D.at.z], [ax, az]);
  pts.reverse();
  const out = pts.filter((p, i) => !i || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > 0.3);
  let len = 0; for (let i = 1; i < out.length; i++) len += Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]);
  return { pts: out, length: len };
}

/**
 * Where a trip to a lake should end. lake: water.js's { rings, level }. from: [x, z] where the trip starts.
 * clear(x, z): ground you can walk over (no boulder, building or other water). heightAt for slope.
 * Returns { x, z (the goal, a few metres back from the water), shore: [x, z], view (m of open water ahead), leg (m
 * off the network), route (m along it) } or null.
 */
export function viewSpot(g, lake, from, { clear, heightAt, lakeAt }) {
  const D = distancesFrom(g, ...from), ring = lake.rings[0];
  const shoreOf = (x, z) => {
    let best = null;
    for (const r of lake.rings) for (let i = 0; i < r.length; i++) { const c = closest(x, z, ...r[i], ...r[(i + 1) % r.length]); if (!best || c[2] < best[2]) best = c; }
    return best;
  };
  let xs = Infinity, xe = -Infinity, zs = Infinity, ze = -Infinity;
  for (const [x, z] of ring) { xs = Math.min(xs, x); xe = Math.max(xe, x); zs = Math.min(zs, z); ze = Math.max(ze, z); }
  let best = null;
  for (const s of g.list) {
    const [ax, az] = g.nodes[s.a], [bx, bz] = g.nodes[s.b];
    if (Math.max(ax, bx) < xs - 70 || Math.min(ax, bx) > xe + 70 || Math.max(az, bz) < zs - 70 || Math.min(az, bz) > ze + 70) continue;
    for (let t = 0; t <= s.L; t += 5) {
      const cx = ax + (bx - ax) * t / s.L, cz = az + (bz - az) * t / s.L;
      if (lakeAt(cx, cz)) continue;
      const sh = shoreOf(cx, cz), leg = Math.sqrt(sh[2]);
      if (leg > 50 || leg < 2) continue;
      const ux = (sh[0] - cx) / leg, uz = (sh[1] - cz) / leg;
      // the walk to the bank: clear ground, never steeper than a step every metre
      let ok = true, prevH = heightAt(cx, cz);
      for (let d = 1; d < leg - 1 && ok; d += 1) {
        const x = cx + ux * d, z = cz + uz * d, h = heightAt(x, z);
        if (!clear(x, z) || Math.abs(h - prevH) > 0.6) ok = false;
        prevH = h;
      }
      if (!ok) continue;
      // how much open water lies straight ahead from the bank
      let view = 0;
      while (view < 400 && (lake === lakeAt(sh[0] + ux * (view + 2), sh[1] + uz * (view + 2)))) view += 4;
      if (view < 60) continue;
      const along = Math.min(D.dist[s.a] + t, D.dist[s.b] + (s.L - t));
      const score = along + 2 * leg - 0.6 * view;
      if (!best || score < best.score) best = { score, x: sh[0] - ux * 3, z: sh[1] - uz * 3, shore: [sh[0], sh[1]], view, leg, route: along, from: [cx, cz] };
    }
  }
  return best;
}

/** Where a route turns at a junction: [{ x, z, inDir: [dx, dz], outDir, turn: 'left' | 'right' | 'straight' }]. */
export function turnsOf(g, pts, { minTurn = 0.45, minGap = 60 } = {}) {
  const degree = new Map(g.nodes.map((n, i) => [`${Math.round(n[0] * 2)},${Math.round(n[1] * 2)}`, g.adj[i].length]));
  const out = [];
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, pz] = pts[i - 1], [x, z] = pts[i], [nx, nz] = pts[i + 1];
    const deg = degree.get(`${Math.round(x * 2)},${Math.round(z * 2)}`) || 0;
    if (deg < 3) continue; // not a junction: no choice to make here
    let ix = x - px, iz = z - pz, ox = nx - x, oz = nz - z;
    const li = Math.hypot(ix, iz), lo = Math.hypot(ox, oz);
    if (li < 0.5 || lo < 0.5) continue;
    ix /= li; iz /= li; ox /= lo; oz /= lo;
    const cross = ix * oz - iz * ox, dot = ix * ox + iz * oz;
    const turn = Math.acos(Math.max(-1, Math.min(1, dot))) < minTurn ? 'straight' : cross > 0 ? 'right' : 'left'; // +x east, +z south
    if (out.some(t => Math.hypot(t.x - x, t.z - z) < minGap)) continue;
    out.push({ x, z, inDir: [ix, iz], outDir: [ox, oz], turn });
  }
  return out;
}

/** A clear straight walk from (ax, az) to (bx, bz)? (every metre on clear ground, no step steeper than 0.6 m) */
export function clearLeg(ax, az, bx, bz, { clear, heightAt, ground = heightAt }) {
  const L = Math.hypot(bx - ax, bz - az);
  let prev = ground(ax, az);
  for (let d = 1; d < L; d += 1) {
    const x = ax + (bx - ax) * d / L, z = az + (bz - az) * d / L, h = ground(x, z);
    if (!clear(x, z) || Math.abs(h - prev) > 0.6) return false;
    prev = h;
  }
  return true;
}

/**
 * Where each tip's trip ends (tips.js TIPS): { key: { x, z, y } }, only for trips that can be made.
 * - buffalo_lake: viewSpot from the library start (the first trip).
 * - cliff: the foot of Buffalo Lake Cliff's boulder steps (rocks.lookouts), if a clear walk reaches it from the paths.
 * - admin: in front of the Administration Building, on the side nearest the paths.
 * - megalithic: the site itself if a clear walk reaches it from the paths, else the nearest point on them.
 */
export function planGoals({ data, graph, lakes, heightAt, clear, ground, lookouts = [], from }) {
  const goals = {}, at = (x, z) => ({ x, z, y: ground(x, z) });
  const buffalo = lakes.lakes.find(l => l.name === 'Buffalo Lake');
  if (buffalo) {
    const v = viewSpot(graph, buffalo, from, { clear, heightAt, lakeAt: lakes.lakeAt });
    if (v) goals.buffalo_lake = { ...at(v.x, v.z), shore: v.shore, view: v.view };
  }
  const L = lookouts[0];
  if (L) { // walk out from the lookout along the line of steps (4.5 m to the side) until back on the ground
    const tx = -L.nz, tz = L.nx;
    for (let d = 8; d < 70; d += 1) {
      const x = L.x + tx * 4.5 + L.nx * d, z = L.z + tz * 4.5 + L.nz * d;
      if (ground(x, z) - heightAt(x, z) > 0.05) continue;
      const gx = x + L.nx * 2, gz = z + L.nz * 2, j = graph.attach(gx, gz);
      if (j && Math.sqrt(j.d2) < 200 && clear(gx, gz) && clearLeg(j.x, j.z, gx, gz, { clear, heightAt, ground })) goals.cliff = at(gx, gz);
      break;
    }
  }
  // the cliff is a next stop only if it is near the lake's spot along the way there (the network can go a long way
  // round the lake: then it is not offered, and the lake's card just tells of it)
  if (goals.cliff && goals.buffalo_lake) {
    const r = route(graph, goals.buffalo_lake.x, goals.buffalo_lake.z, goals.cliff.x, goals.cliff.z);
    goals.cliff.route = r.length;
    if (r.length > 1000) delete goals.cliff;
  }
  const place = k => data.places.find(p => p.key === k);
  const admin = place('administration_building');
  if (admin?.ring) {
    const ring = [];
    for (let i = 0; i < admin.ring.length; i += 2) ring.push([admin.ring[i], admin.ring[i + 1]]);
    const j = graph.attach(admin.x, admin.z), ux = admin.x - j.x, uz = admin.z - j.z, L2 = Math.hypot(ux, uz) || 1;
    let d = 0; while (d < L2 && !inside([ring], j.x + ux / L2 * d, j.z + uz / L2 * d)) d += 0.5;
    const back = Math.max(0, d - 6);
    goals.admin = at(j.x + ux / L2 * back, j.z + uz / L2 * back);
  }
  const ms = place('megalithic_site');
  if (ms) {
    const j = graph.attach(ms.x, ms.z);
    goals.megalithic = clearLeg(j.x, j.z, ms.x, ms.z, { clear, heightAt, ground }) ? at(ms.x, ms.z) : at(j.x, j.z);
    goals.megalithic.direct = goals.megalithic.x === ms.x;
  }
  return goals;
}
