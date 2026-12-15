// discovery.js: the discovery book's rules (step 6 of docs/3d-prototype-plan.md), UOH Stories' own mechanic.
//
// data.places comes from the bake (tools/map3d/places.json, positions from OSM only). A place with an outline
// (a building, a lake) is found by reaching its edge (REACH metres, or stepping inside); a place given as a point is
// found within NEAR metres. What has been found is kept on this device (localStorage), under a versioned key.
import { toPts, inside, closest } from './geom.js';

const REACH = 14, NEAR = 18;
export const STORE = 'uohstories.found.v1';

export const CATEGORIES = [
  ['academic', 'Schools and departments'], ['library', 'Libraries'], ['hall', 'Halls and auditoriums'],
  ['hostel', 'Hostels'], ['food', 'Food'], ['shop', 'Shops'], ['services', 'Services'], ['sports', 'Sports'],
  ['nature', 'Lakes and rocks'], ['heritage', 'Heritage'], ['gate', 'Gates'],
];

/** Is (x, z) close enough to the place to count as found? */
export function reached(place, x, z) {
  if (place.pts) {
    if (inside([place.pts], x, z)) return true;
    for (let i = 0; i < place.pts.length; i++) {
      const a = place.pts[i], b = place.pts[(i + 1) % place.pts.length];
      if (closest(x, z, a[0], a[1], b[0], b[1])[2] <= REACH * REACH) return true;
    }
    return false;
  }
  return Math.hypot(x - place.x, z - place.z) <= NEAR;
}

/** "about 1.2 km north-east": where a place lies from (x, z), for the book's hints (+x east, +z south). */
export function direction(place, x, z) {
  const dx = place.x - x, dz = place.z - z, d = Math.hypot(dx, dz);
  if (d < 60) return 'very close';
  const names = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
  const k = Math.round(((Math.atan2(dx, -dz) / (Math.PI * 2)) * 8 + 8)) % 8;
  const dist = d < 950 ? `${Math.round(d / 50) * 50} m` : `${(d / 1000).toFixed(1)} km`;
  return `about ${dist} ${names[k]}`;
}

export function installDiscovery({ places = [], player, onFind = () => {}, storage = globalThis.localStorage }) {
  const list = places.map(p => ({ ...p, pts: p.ring ? toPts(p.ring) : null }));
  const known = new Set(list.map(p => p.key));
  const load = () => { try { return JSON.parse(storage?.getItem(STORE) || '[]').filter(k => known.has(k)); } catch { return []; } };
  const found = new Set(load());
  const save = () => { try { storage?.setItem(STORE, JSON.stringify([...found])); } catch { /* private mode: progress lasts the visit */ } };

  let last = 0;
  const update = (now = performance.now()) => {
    if (now - last < 250) return; last = now;
    const { x, z } = player.pos;
    for (const p of list) {
      if (found.has(p.key) || !reached(p, x, z)) continue;
      found.add(p.key); save(); onFind(p);
    }
  };
  return {
    places: list, found, update,
    get count() { return found.size; }, get total() { return list.length; },
    reset() { found.clear(); save(); },
  };
}
