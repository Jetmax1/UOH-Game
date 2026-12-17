// starts.js: where a walk can begin (UoH). The title screen offers these; the choice is kept on this device and
// ?start=<key> picks one from a link.
//
// UoH (first five minutes): IGM Library is the default for a first visit: the player stands across the road from its
// entrance (approach), facing it, with students on the lawn in front, and finds the library within a few seconds of
// walking forward. A returning player keeps the start they chose.
//
// Each start comes from the map: the Main Gate from data.spawn (the start of HCU Main Road); the others from a
// discovery place (positions from OSM): the player stands by the nearest road or path to it, stepped back up to 10 m so
// the building is in view, facing the place.
import { toPts, inside, closest } from './geom.js';

export const STARTS = [
  { key: 'igm', label: 'IGM Library', hint: 'The main library', place: 'igm_library', approach: [0, -1], back: 40 },
  { key: 'north_gate', label: 'North Gate', hint: 'The main gate on the highway' },
  { key: 'south_junction', label: 'South Junction', hint: 'South Campus, by the shopping complex', place: 'south_shopping_complex' },
  { key: 'zakir', label: 'Zakir Hussain complex', hint: 'The Lecture Hall Complex, academic core', place: 'lecture_hall_complex' },
];
export const DEFAULT_START = 'igm';
const KEY = 'uoh-stories:start';

/** The start points as { key, label, hint, x, z, yaw } (yaw: the camera yaw that faces the place). */
export function startPoints(data, { inBuilding = () => false, wet = () => false, onRoad = () => false } = {}) {
  const paths = data.paths.map(p => ({ k: p.k, w: p.w, pts: toPts(p.p) }));
  const ok = (x, z) => !inBuilding(x, z) && !wet(x, z);
  return STARTS.map(s => {
    if (!s.place) return gateStart(s, data, ok);
    const p = data.places.find(q => q.key === s.place);
    if (!p) return null;
    if (s.approach && p.ring) { // out from the building along `approach`, past its edge by `back` m, off any road
      // the outline's furthest point that way (for the library, the tip of its entrance block), then straight out
      const ring = toPts(p.ring), [ax, az] = s.approach;
      const tip = ring.reduce((b, q) => (q[0] * ax + q[1] * az > b[0] * ax + b[1] * az ? q : b));
      const tipsAt = ring.filter(q => (tip[0] - q[0]) * ax + (tip[1] - q[1]) * az < 1.5), ex = tipsAt.reduce((n, q) => n + q[0], 0) / tipsAt.length, ez = tipsAt.reduce((n, q) => n + q[1], 0) / tipsAt.length;
      for (const back of [s.back, s.back + 3, s.back - 3, s.back + 6, s.back - 6]) {
        const x = ex + ax * back, z = ez + az * back;
        if (ok(x, z) && !onRoad(x, z)) return { ...s, x, z, yaw: Math.atan2(ax, az), edge: [ex, ez] }; // facing back along -approach
      }
    }
    // the nearest point on a road or path, then stepped to its edge, toward the place
    let best = null;
    for (const path of paths) for (let i = 1; i < path.pts.length; i++) {
      const c = closest(p.x, p.z, ...path.pts[i - 1], ...path.pts[i]);
      if (!best || c[2] < best.d2) best = { x: c[0], z: c[1], d2: c[2], w: path.k === 'road' ? path.w : 0 };
    }
    let x = best.x, z = best.z;
    const d = Math.sqrt(best.d2);
    if (d > 1) { const k = Math.min(d - 0.5, best.w / 2 + 1); x += (p.x - x) / d * k; z += (p.z - z) / d * k; }
    // still somewhere awkward (inside a building or in water): spiral out from there
    for (let k = 0, a = 0; !ok(x, z) && k < 300; k++, a += 0.7) { x = best.x + Math.cos(a) * k * 0.6; z = best.z + Math.sin(a) * k * 0.6; }
    // step back from the place (up to 10 m, while the ground stays clear) so the building is in view, not a wall
    const dx = x - p.x, dz = z - p.z, L = Math.hypot(dx, dz) || 1;
    for (let k = 0; k < 20 && ok(x + dx / L * 0.5, z + dz / L * 0.5); k++) { x += dx / L * 0.5; z += dz / L * 0.5; }
    return { ...s, x, z, yaw: Math.atan2(-(p.x - x), -(p.z - z)) };
  }).filter(Boolean);
}

export function savedStart(store = globalThis.localStorage) {
  try { return store?.getItem(KEY) || DEFAULT_START; } catch { return DEFAULT_START; }
}

// North Gate: stand inside the gate on the main road, facing back toward the gate itself (its flag, wall and rock),
// close enough to read it and to find it in a few steps forward; the campus is behind (turn round to go in).
function gateStart(s, data, ok) {
  const m = data.markers?.main_gate || { x: data.spawn.x, z: data.spawn.z, yaw: data.spawn.yaw };
  const f = [-Math.sin(m.yaw), -Math.cos(m.yaw)]; // into the campus
  for (const back of [34, 30, 38, 26, 42]) {
    const x = m.x + f[0] * back, z = m.z + f[1] * back;
    if (ok(x, z)) return { ...s, x, z, yaw: Math.atan2(f[0], f[1]), gate: [m.x, m.z] }; // camera faces -f: the gate
  }
  return { ...s, x: data.spawn.x, z: data.spawn.z, yaw: data.spawn.yaw };
}
export function saveStart(key, store = globalThis.localStorage) {
  try { store?.setItem(KEY, key); } catch { /* private mode */ }
}
