/**
 * Bakes a map area (tools/map3d/areas.mjs) into the campus toolkit's data format:
 * campus/public/data/<area.kitName>.json, loaded by campus/src/main.js.
 *   --area campus      the whole university as ONE continuous map (default): uoh_campus.json
 *   --area north_core  the first test area: uoh_north.json
 * For the campus, only what lies inside the campus boundary (plus EDGE_M) is kept, so the
 * surrounding city is left out; the terrain still runs on to the horizon.
 *
 * Same inputs as build.mjs (OSM roads, OSM outlines and land cover, Copernicus GLO-30
 * heights), same projection (src/render3d/geo.js), but shaped the way the toolkit expects:
 *   - local metres, +x east, +z south, origin at the area's centre, y = 0 at the centre's ground
 *   - buildings { id: 'w123' | 'r123', h, rings: [flat outer (positive area), flat holes...], lv?, roof?, name?, kind? }
 *   - paths { k: 'road' | 'path' | 'steps', w, p: flat }
 *   - areas { k: 'grass' | 'park' | 'wood' | 'pitch' | 'paving' | 'water' | 'campus', rings, name? }
 *   - trees: flat [x, z, ...]
 *   - terrain { x0, z0, dx, dz, nx, nz, h }
 * The classification rules (road widths, building heights, land-cover kinds) follow the
 * toolkit's tools/fetch_campus.py (MIT), so its shaders and facade grammar behave as designed.
 *
 * Also writes `spawn`: the Main Gate end of HCU Main Road, facing into the campus, and `markers`: points that
 * placed landmarks (campus/src/landmarks/index.js) stand on. markers.main_gate is HCU Main Road's first node (the
 * gate itself has no OSM node), with yaw facing into the campus.
 *
 * Offline. Usage: npm run campus:data  (or node tools/map3d/bake-kit.mjs --area north_core)
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { project, unproject } from '../../src/render3d/geo.js';
import { median3x3 } from './build.mjs';
import { AREAS, areaFromArgs } from './areas.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OSM_DIR = join(ROOT, 'research_notes', 'UoH campus game design research', 'data', 'osm');
const DATA_DIR = join(ROOT, 'campus', 'public', 'data');
const EDGE_M = 40; // keep features this close outside the boundary (perimeter road, gates, walls)
const MAIN_ROAD = 354537957; // HCU Main Road; its first node is at the Main Gate
const PLACES = join(ROOT, 'tools', 'map3d', 'places.json'); // the discovery book's places (curated; see its _comment)

// ---- classification (after the toolkit's fetch_campus.py) ---------------------------------------
const SMALL = new Set(['shed', 'kiosk', 'carport', 'garage', 'hut', 'toilets', 'cabin', 'bunker', 'service', 'transformer_tower']);
const HOUSE = new Set(['house', 'detached', 'semidetached_house', 'terrace', 'bungalow', 'farm']);
const LARGE = new Set(['garages', 'warehouse', 'industrial', 'hangar', 'sports_hall', 'barn']);
const SKIP_BUILDING = new Set(['roof', 'construction', 'no', 'ruins', 'collapsed']);
const ROOFS = { gabled: 'gabled', saltbox: 'gabled', skillion: 'gabled', hipped: 'hipped', 'half-hipped': 'hipped',
  gambrel: 'hipped', mansard: 'hipped', side_hipped: 'hipped', pyramidal: 'pyramidal' };
export const ROAD_W = { motorway: 14, trunk: 12, primary: 11, secondary: 10, tertiary: 8, residential: 7,
  unclassified: 6, service: 4.5, living_street: 5, pedestrian: 5, footway: 2.4, path: 1.8,
  cycleway: 2.4, bridleway: 2, track: 3, steps: 2.4, primary_link: 7, secondary_link: 6, tertiary_link: 5, road: 6 };

const num = (s) => { const v = parseFloat(String(s ?? '').replace(',', '.')); return Number.isFinite(v) ? v : null; };

export function buildingHeight(tags, area) {
  const h = num(tags.height);
  if (h && h > 1) return h;
  const lv = num(tags['building:levels']);
  if (lv) return lv * 3.6 + 1.5;
  const kind = tags.building || 'yes';
  if (HOUSE.has(kind)) return 7;
  if (SMALL.has(kind)) return 3.5;
  if (LARGE.has(kind)) return 9;
  return Math.min(9 + Math.sqrt(area) / 6, 19);
}

export function areaKind(t) {
  const { landuse: lu, leisure: le, natural: na, amenity: am } = t;
  if (na === 'water' || lu === 'reservoir' || lu === 'basin' || 'water' in t) return 'water';
  if (na === 'wood' || na === 'scrub' || lu === 'forest') return 'wood';
  if (le === 'pitch' || le === 'track' || le === 'stadium') return 'pitch';
  if (['park', 'garden', 'common', 'playground'].includes(le)) return 'park';
  if (['grass', 'meadow', 'village_green', 'recreation_ground', 'cemetery'].includes(lu) || na === 'grassland') return 'grass';
  if (am === 'parking' || t.place === 'square') return 'paving';
  return null;
}

// ---- geometry ---------------------------------------------------------------------------------------
/** Positive for the orientation the toolkit expects of outer rings. */
export const signedArea = (r) => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
const perimeter = (r) => r.reduce((s, p, i) => s + Math.hypot(r[(i + 1) % r.length][0] - p[0], r[(i + 1) % r.length][1] - p[1]), 0);
const r1 = (v) => Math.round(v * 10) / 10 || 0; // "|| 0": never -0, which JSON would save as 0
const flat = (r) => r.flatMap(([x, z]) => [r1(x), r1(z)]);

/** Orient outer ring positive and holes negative; drop tiny rings and slivers (as fetch_campus.py's clean()). */
export function cleanRings(rings, minArea) {
  const out = [];
  for (let k = 0; k < rings.length; k++) {
    let r = rings[k];
    if (r.length > 1 && r[0][0] === r.at(-1)[0] && r[0][1] === r.at(-1)[1]) r = r.slice(0, -1);
    const a = r.length >= 3 ? signedArea(r) : 0;
    if (Math.abs(a) < minArea || Math.abs(a) / perimeter(r) < 0.4) {
      if (k === 0) return [];
      continue;
    }
    if ((a > 0) !== (k === 0)) r = [...r].reverse();
    out.push(r);
  }
  return out;
}

/** Join member ways (point lists) into rings; open leftovers are dropped. */
function stitch(segments) {
  const key = (p) => `${p[0]},${p[1]}`;
  const pending = segments.map((s) => [...s]);
  const rings = [];
  while (pending.length) {
    let ring = pending.shift();
    let grown = true;
    while (key(ring[0]) !== key(ring.at(-1)) && grown) {
      grown = false;
      for (let i = 0; i < pending.length; i++) {
        const s = pending[i];
        if (key(s[0]) === key(ring.at(-1))) ring = ring.concat(s.slice(1));
        else if (key(s.at(-1)) === key(ring.at(-1))) ring = ring.concat([...s].reverse().slice(1));
        else continue;
        pending.splice(i, 1);
        grown = true;
        break;
      }
    }
    if (ring.length >= 4 && key(ring[0]) === key(ring.at(-1))) rings.push(ring);
  }
  return rings;
}

// ---- bake -------------------------------------------------------------------------------------------
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));

/** Even-odd point in polygon. */
function inPoly(poly, [x, z]) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}

/** Distance from a point to a polygon's edges. */
function distToPoly(poly, [x, z]) {
  let best = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, az] = poly[j], [bx, bz] = poly[i], dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz;
    const t = L ? Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / L)) : 0;
    best = Math.min(best, Math.hypot(x - (ax + dx * t), z - (az + dz * t)));
  }
  return best;
}

export function bake(AREA = AREAS.campus) {
  const { south, north, west, east } = AREA.bbox;
  const centreLat = (south + north) / 2;
  const centreLon = (west + east) / 2;
  const c = project(centreLat, centreLon);
  const local = (lat, lon) => { const p = project(lat, lon); return [p.x - c.x, p.z - c.z]; };
  const nw = local(north, west);
  const se = local(south, east);
  const halfW = (se[0] - nw[0]) / 2;
  const halfD = (se[1] - nw[1]) / 2;
  const geomPts = (g) => g.map((q) => local(q.lat, q.lon));
  const boundary = readJson(join(OSM_DIR, 'poly.json')).map(([lat, lon]) => local(lat, lon));
  const inRect = (p) => Math.abs(p[0]) <= halfW && Math.abs(p[1]) <= halfD;
  const inside = AREA.clipToBoundary
    ? (p) => inRect(p) && (inPoly(boundary, p) || distToPoly(boundary, p) <= EDGE_M)
    : inRect;

  // terrain: our Copernicus grid, already median-filtered, re-zeroed so the centre is y = 0
  const dem = readJson(AREA.sources.dem);
  const h0 = median3x3(dem.heights, dem.cols, dem.rows);
  const p00 = local(dem.lat0, dem.lon0);
  const p11 = local(dem.lat0 + dem.dLat, dem.lon0 + dem.dLon);
  const terrain = { x0: r1(p00[0]), z0: r1(p00[1]), dx: +(p11[0] - p00[0]).toFixed(3), dz: +(p11[1] - p00[1]).toFixed(3), nx: dem.cols, nz: dem.rows, h: h0 };
  const zero = bilinear(terrain, 0, 0);
  terrain.h = h0.map((v) => r1(v - zero));

  // buildings and land cover from the Overpass "out geom" result
  const buildings = [];
  const areas = [];
  const trees = [];
  const addFeature = (id, tags, rings) => {
    if (tags.building && !SKIP_BUILDING.has(tags.building)) {
      const rs = cleanRings(rings, 12);
      if (!rs.length || !rs[0].some(inside)) return;
      const b = { id, h: r1(buildingHeight(tags, signedArea(rs[0]))), rings: rs.map(flat) };
      if (ROOFS[tags['roof:shape']]) b.roof = ROOFS[tags['roof:shape']];
      const lv = num(tags['building:levels']);
      if (lv) b.lv = Math.trunc(lv);
      if (tags.name) b.name = tags.name;
      if (!['yes', 'university', 'college'].includes(tags.building)) b.kind = tags.building;
      buildings.push(b);
      return;
    }
    const k = areaKind(tags);
    if (!k) return;
    const rs = cleanRings(rings, 20);
    if (!rs.length || !rs[0].some(inside)) return;
    const a = { k, rings: rs.map(flat) };
    if (tags.name) a.name = tags.name;
    areas.push(a);
  };

  for (const el of readJson(AREA.sources.footprints).elements) {
    const t = el.tags || {};
    if (el.type === 'node') {
      if (t.natural === 'tree') { const p = local(el.lat, el.lon); if (inside(p)) trees.push(p); }
      continue;
    }
    if (el.type === 'way' && el.geometry) {
      const pts = geomPts(el.geometry);
      if (t.natural === 'tree_row') { // a tree every ~8 m along the row
        for (let i = 0; i + 1 < pts.length; i++) {
          const [a, b] = [pts[i], pts[i + 1]];
          const k = Math.max(1, Math.trunc(Math.hypot(b[0] - a[0], b[1] - a[1]) / 8));
          for (let j = 0; j < k; j++) { const p = [a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]; if (inside(p)) trees.push(p); }
        }
        continue;
      }
      const closed = el.geometry.length > 3 && el.geometry[0].lat === el.geometry.at(-1).lat && el.geometry[0].lon === el.geometry.at(-1).lon;
      if (closed) addFeature(`w${el.id}`, t, [pts]);
    } else if (el.type === 'relation' && el.members) {
      const seg = (roles) => el.members.filter((m) => m.type === 'way' && roles.includes(m.role) && m.geometry).map((m) => geomPts(m.geometry));
      const outer = stitch(seg(['outer', '']));
      const inner = stitch(seg(['inner']));
      outer.forEach((o, k) => addFeature(`r${el.id}${k ? `_${k}` : ''}`, t, [o, ...(k === 0 ? inner : [])]));
    }
  }

  // the campus outline (OSM way 277804473): a named area for the place label, not painted
  areas.push({ k: 'campus', name: 'University of Hyderabad', rings: [flat(signedArea(boundary) > 0 ? boundary : [...boundary].reverse())] });

  // roads and paths, kept when any point is inside the area
  const paths = [];
  const roads = readJson(join(OSM_DIR, 'roads.json')).elements;
  for (const w of roads) {
    const hw = w.tags?.highway;
    if (!hw || !(hw in ROAD_W) || !w.geometry) continue;
    const width = num(w.tags.width) || ROAD_W[hw];
    const k = hw === 'steps' ? 'steps' : width >= 4.5 && hw !== 'pedestrian' ? 'road' : 'path';
    // keep only the stretches inside the area, with one point beyond each end so roads don't stop short
    const pts = geomPts(w.geometry);
    let run = null;
    const flush = () => { if (run && run.length >= 2) paths.push({ k, w: r1(width), p: flat(run) }); run = null; };
    pts.forEach((q, i) => {
      if (inside(q)) {
        if (!run) run = i > 0 ? [pts[i - 1]] : [];
        run.push(q);
      } else if (run) {
        run.push(q);
        flush();
      }
    });
    flush();
  }

  // spawn: 30 m in from the Main Gate along HCU Main Road, looking down the road into the campus
  const main = geomPts(roads.find((w) => w.id === MAIN_ROAD).geometry);
  let spawn = main[0];
  let walked = 0;
  for (let i = 1; i < main.length && walked < 30; i++) {
    const seg = Math.hypot(main[i][0] - main[i - 1][0], main[i][1] - main[i - 1][1]);
    const t = Math.min(1, (30 - walked) / seg);
    spawn = [main[i - 1][0] + (main[i][0] - main[i - 1][0]) * t, main[i - 1][1] + (main[i][1] - main[i - 1][1]) * t];
    walked += seg;
  }
  const ahead = main[Math.min(main.length - 1, 3)];
  const yaw = Math.atan2(-(ahead[0] - spawn[0]), -(ahead[1] - spawn[1])); // toolkit: view direction = (-sin yaw, -cos yaw)

  // the discovery book: each curated place gets its position from its OSM object only. Outlines (buildings, lakes)
  // come from the campus download, so a place is found by reaching its edge; other objects give a point.
  const places = AREA.clipToBoundary ? bakePlaces(local, readJson(AREA.sources.footprints).elements) : [];

  // hand edits for places OSM gets wrong (sources/local-edits.json; its _comment says where each came from)
  const edited = applyEdits(AREA, { buildings, paths, areas, places });

  const centre = unproject(c.x, c.z);
  return {
    v: 1,
    name: AREA.kitName,
    center: [+centre.lat.toFixed(6), +centre.lon.toFixed(6)],
    bbox: [south, west, north, east],
    credits: [
      '© OpenStreetMap contributors (ODbL)',
      ...(edited ? ['SCIS area: building outlines and roads hand-traced by the project (tools/map3d/sources/local-edits.json)'] : []),
      'Elevation: Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the EU and ESA'
    ],
    spawn: { x: r1(spawn[0]), z: r1(spawn[1]), yaw: +yaw.toFixed(3), label: 'Main Gate' },
    markers: {
      main_gate: { x: r1(main[0][0]), z: r1(main[0][1]), yaw: +Math.atan2(-(main[1][0] - main[0][0]), -(main[1][1] - main[0][1])).toFixed(3) },
      // the Amphitheatre stands on its OSM point; its stage faces north-north-east (the layout in the owner's top view)
      ...((p => p ? { amphitheatre: { x: p.x, z: p.z, yaw: -0.26 } } : {})(places.find((p) => p.key === 'amphitheatre'))),
      // the Megalithic Burial Site: a standing stone in an enclosure on its OSM point
      ...((p => p ? { megalithic: { x: p.x, z: p.z, yaw: 0 } } : {})(places.find((p) => p.key === 'megalithic_site'))),
    },
    terrain,
    buildings,
    paths,
    areas,
    trees: trees.flatMap(([x, z]) => [r1(x), r1(z)]),
    ...(places.length ? { places } : {})
  };
}

/**
 * Applies sources/local-edits.json (when it names this area): drops OSM buildings by id, adds hand-made buildings
 * and land cover, reroutes or adds paths, and ties discovery places to a hand-made building. Returns true if applied.
 */
export function applyEdits(AREA, { buildings, paths, areas, places }) {
  const file = join(dirname(AREA.sources.footprints), 'local-edits.json');
  if (!existsSync(file)) return false;
  const edits = readJson(file);
  if (edits.area !== AREA.id) return false;
  const pos = (f) => { const o = []; for (let i = 0; i < f.length; i += 2) o.push([f[i], f[i + 1]]); return o; };
  const signed = (f) => signedArea(pos(f));
  const drop = new Set(edits.removeBuildings || []);
  for (let i = buildings.length - 1; i >= 0; i--) if (drop.has(String(buildings[i].id))) buildings.splice(i, 1);
  for (const b of edits.buildings || []) {
    const rings = b.rings.map((r, k) => ((signed(r) > 0) === (k === 0) ? r : flat(pos(r).reverse())));
    buildings.push({ id: b.id, h: b.h, rings, ...(b.name ? { name: b.name } : {}) });
  }
  for (const a of edits.areas || []) areas.push({ k: a.k, rings: a.rings.map((r) => (signed(r) > 0 ? r : flat(pos(r).reverse()))), ...(a.name ? { name: a.name } : {}) });
  const at = (f, [x, z]) => { for (let i = 0; i < f.length; i += 2) if (Math.hypot(f[i] - x, f[i + 1] - z) < 1) return i; return -1; };
  for (const e of edits.paths || []) {
    if (e.op === 'add') paths.push({ k: e.k, w: e.w, p: e.p });
    else if (e.op === 'truncate') {
      const hit = paths.find((p) => at(p.p, e.from) >= 0 && at(p.p, e.near) >= 0);
      if (!hit) throw new Error(`local-edits: no path through ${e.from} and ${e.near}`);
      hit.p = [...hit.p.slice(0, at(hit.p, e.from) + 2), ...e.then];
    } else throw new Error(`local-edits: unknown path op ${e.op}`);
  }
  for (const [key, link] of Object.entries(edits.places || {})) {
    const p = places.find((q) => q.key === key), b = buildings.find((q) => q.id === link.building);
    if (!p || !b) throw new Error(`local-edits: place ${key} or building ${link.building} not found`);
    const ring = pos(b.rings[0]);
    p.ring = flat(ring); p.x = r1(ring.reduce((s, q) => s + q[0], 0) / ring.length); p.z = r1(ring.reduce((s, q) => s + q[1], 0) / ring.length);
  }
  return true;
}

/** Resolves tools/map3d/places.json to local positions. Throws if an OSM object cannot be found: never guess. */
export function bakePlaces(local, footprints) {
  if (!existsSync(PLACES)) return [];
  const list = readJson(PLACES).places;
  const geo = new Map(footprints.map((e) => [`${e.type}/${e.id}`, e]));
  const feat = new Map(readJson(join(OSM_DIR, 'features.json')).elements.map((e) => [`${e.type}/${e.id}`, e]));
  const toRing = (g) => g.map((q) => local(q.lat, q.lon));
  const thin = (ring, max = 48) => { const k = Math.ceil(ring.length / max); return ring.filter((_, i) => i % k === 0); };
  return list.map((p) => {
    const g = geo.get(p.osm);
    let ring = null;
    if (g?.geometry) ring = toRing(g.geometry);
    else if (g?.members) { // a relation: its largest outer ring
      const outers = g.members.filter((m) => m.role === 'outer' && m.geometry?.length > 2).map((m) => toRing(m.geometry));
      if (outers.length) ring = outers.sort((a, b) => Math.abs(signedArea(b)) - Math.abs(signedArea(a)))[0];
    }
    let x, z;
    if (p.osmAnchor === 'first') { // a point at the start of a way (the Main Gate is where HCU Main Road begins)
      const w = readJson(join(OSM_DIR, 'roads.json')).elements.find((e) => `way/${e.id}` === p.osm);
      if (!w) throw new Error(`place ${p.key}: way ${p.osm} not in roads.json`);
      ring = null; [x, z] = local(w.geometry[0].lat, w.geometry[0].lon);
    } else if (ring) {
      if (ring.length > 1 && ring[0][0] === ring.at(-1)[0] && ring[0][1] === ring.at(-1)[1]) ring.pop();
      ring = thin(ring);
      [x, z] = [ring.reduce((s, q) => s + q[0], 0) / ring.length, ring.reduce((s, q) => s + q[1], 0) / ring.length];
    } else {
      const f = feat.get(p.osm) || g;
      const lat = f?.lat ?? f?.center?.lat, lon = f?.lon ?? f?.center?.lon;
      if (lat == null) throw new Error(`place ${p.key}: OSM ${p.osm} not found in the campus download or features.json`);
      [x, z] = local(lat, lon);
    }
    return {
      key: p.key, name: p.name, ...(p.short ? { short: p.short } : {}), category: p.category,
      text: p.text, ...(p.trivia ? { trivia: p.trivia } : {}), sources: p.sources || [], osm: p.osm,
      x: r1(x), z: r1(z), ...(ring ? { ring: flat(ring) } : {})
    };
  });
}

function bilinear(t, x, z) {
  const fx = Math.min(Math.max((x - t.x0) / t.dx, 0), t.nx - 1.001);
  const fz = Math.min(Math.max((z - t.z0) / t.dz, 0), t.nz - 1.001);
  const i = Math.trunc(fx), j = Math.trunc(fz), u = fx - i, v = fz - j, h = t.h, n = t.nx;
  return (h[j * n + i] * (1 - u) + h[j * n + i + 1] * u) * (1 - v) + (h[(j + 1) * n + i] * (1 - u) + h[(j + 1) * n + i + 1] * u) * v;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const area = areaFromArgs();
  const data = bake(area);
  const OUT = join(DATA_DIR, `${area.kitName}.json`);
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify(data));
  console.log(`Wrote ${OUT} (${(JSON.stringify(data).length / 1024).toFixed(0)} KB): ${data.buildings.length} buildings, ${data.paths.length} paths, ${data.areas.length} areas, ${data.trees.length / 2} trees, terrain ${data.terrain.nx}×${data.terrain.nz}`);
}
