// starts.js: where a walk can begin (UoH). The title screen offers these; the choice is kept on this device and
// ?start=<key> picks one from a link.
//
// Each start comes from the map: the Main Gate from data.spawn (the start of HCU Main Road); the others from a
// discovery place (positions from OSM): the player stands by the nearest road or path to it, stepped back up to 10 m so
// the building is in view, facing the place.
import { toPts, inside, closest } from './geom.js';

export const STARTS = [
  { key: 'north_gate', label: 'North Gate', hint: 'The main gate on the highway' },
  { key: 'south_junction', label: 'South Junction', hint: 'South Campus, by the shopping complex', place: 'south_shopping_complex' },
  { key: 'zakir', label: 'Zakir Hussain complex', hint: 'The Lecture Hall Complex, academic core', place: 'lecture_hall_complex' },
  { key: 'igm', label: 'IGM Library', hint: 'The main library', place: 'igm_library' },
];
const KEY = 'uoh-stories:start';

/** The start points as { key, label, hint, x, z, yaw } (yaw: the camera yaw that faces the place). */
export function startPoints(data, { inBuilding = () => false, wet = () => false } = {}) {
  const paths = data.paths.map(p => ({ k: p.k, w: p.w, pts: toPts(p.p) }));
  const ok = (x, z) => !inBuilding(x, z) && !wet(x, z);
  return STARTS.map(s => {
    if (!s.place) return { ...s, x: data.spawn.x, z: data.spawn.z, yaw: data.spawn.yaw };
    const p = data.places.find(q => q.key === s.place);
    if (!p) return null;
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
  try { return store?.getItem(KEY) || STARTS[0].key; } catch { return STARTS[0].key; }
}
export function saveStart(key, store = globalThis.localStorage) {
  try { store?.setItem(KEY, key); } catch { /* private mode */ }
}
