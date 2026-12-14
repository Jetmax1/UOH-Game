/**
 * Builds src/data/map3d/north_core.json, the 3D prototype's map of the North
 * core (docs/3d-prototype-plan.md, Milestone 1). Runs offline from files in
 * the repo; it never fetches anything.
 *
 * Inputs
 *   research_notes/.../data/osm/roads.json     OSM roads with geometry (required)
 *   research_notes/.../data/osm/features.json  OSM feature centres (required)
 *   research_notes/.../data/osm/poly.json      campus boundary, OSM way 277804473 (required)
 *   tools/map3d/links.json                     game location ↔ OSM links (required)
 *   tools/map3d/sources/footprints.json        building and water outlines, an Overpass
 *                                              "out geom" result (optional; see README)
 *   tools/map3d/sources/dem.json               Copernicus GLO-30 heights (optional; see README)
 *
 * Usage: node tools/map3d/build.mjs
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { project, GEO_ORIGIN } from '../../src/render3d/geo.js';
import { sampleHeight } from '../../src/render3d/heightmap.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OSM_DIR = join(ROOT, 'research_notes', 'UoH campus game design research', 'data', 'osm');
const FOOTPRINTS = join(ROOT, 'tools', 'map3d', 'sources', 'footprints.json');
const DEM = join(ROOT, 'tools', 'map3d', 'sources', 'dem.json');
const OUT = join(ROOT, 'src', 'data', 'map3d', 'north_core.json');

/** The North core: Main Gate → HCU Main Road → Cup and Saucer → Library Road → IGM Library → Buffalo Lake. */
export const AREA = Object.freeze({
  id: 'north_core',
  name: 'North core',
  bbox: { south: 17.45, north: 17.4635, west: 78.3235, east: 78.337 }
});

/** Carriageway width in metres by OSM highway type (typical Indian campus roads, not measured). */
const ROAD_WIDTH = {
  primary: 10, primary_link: 7, secondary: 8, secondary_link: 6, tertiary: 7, tertiary_link: 5,
  unclassified: 6, residential: 6, living_street: 5, road: 6, service: 4, pedestrian: 4,
  track: 3, path: 2, footway: 2, steps: 2, construction: 5
};

const DEFAULT_LEVEL_HEIGHT = 3.5;
const DEFAULT_LEVELS = 2;
const EDGE_MARGIN_M = 30; // keep road points this far outside the box, so roads don't stop short at the edge

const round = (v) => Math.round(v * 10) / 10;
const pt = (lat, lon) => {
  const p = project(lat, lon);
  return [round(p.x), round(p.z)];
};

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function areaBoundsMetres(bbox) {
  const nw = project(bbox.north, bbox.west);
  const se = project(bbox.south, bbox.east);
  return { minX: round(nw.x), maxX: round(se.x), minZ: round(nw.z), maxZ: round(se.z) };
}

function inBounds([x, z], b, margin = 0) {
  return x >= b.minX - margin && x <= b.maxX + margin && z >= b.minZ - margin && z <= b.maxZ + margin;
}

/** Split a polyline into the runs that fall inside the area, keeping one point beyond each end. */
export function clipPolyline(points, bounds, margin = EDGE_MARGIN_M) {
  const runs = [];
  let run = null;
  points.forEach((p, i) => {
    if (inBounds(p, bounds, margin)) {
      if (!run) {
        run = [];
        if (i > 0) run.push(points[i - 1]);
      }
      run.push(p);
    } else if (run) {
      run.push(p);
      runs.push(run);
      run = null;
    }
  });
  if (run) runs.push(run);
  return runs.filter((r) => r.length >= 2);
}

/** Join relation member ways (each a list of points) into closed rings. */
export function joinRings(segments) {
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
    if (ring.length >= 4 && key(ring[0]) === key(ring.at(-1))) rings.push(ring.slice(0, -1));
  }
  return rings;
}

function buildRoads(bounds) {
  const roads = [];
  for (const w of readJson(join(OSM_DIR, 'roads.json')).elements) {
    const kind = w.tags?.highway;
    if (!kind || !w.geometry) continue;
    const pts = w.geometry.map((g) => pt(g.lat, g.lon));
    for (const run of clipPolyline(pts, bounds)) {
      roads.push({ id: w.id, name: w.tags.name || null, kind, width: ROAD_WIDTH[kind] ?? 5, points: run });
    }
  }
  return roads;
}

function heightOf(tags) {
  const h = parseFloat(tags.height);
  if (Number.isFinite(h) && h > 0) return { height: round(h), heightSource: 'osm:height' };
  const lv = parseFloat(tags['building:levels']);
  if (Number.isFinite(lv) && lv > 0) return { height: round(lv * DEFAULT_LEVEL_HEIGHT), heightSource: 'osm:building:levels' };
  return { height: DEFAULT_LEVELS * DEFAULT_LEVEL_HEIGHT, heightSource: 'default' };
}

/** Building and water outlines, if the optional Overpass result is present. */
function buildFootprints(bounds) {
  if (!existsSync(FOOTPRINTS)) return { buildings: [], water: [], present: false };
  const buildings = [];
  const water = [];
  for (const el of readJson(FOOTPRINTS).elements || []) {
    const tags = el.tags || {};
    let outer = [];
    let inner = [];
    if (el.type === 'way' && el.geometry) {
      const ring = el.geometry.map((g) => pt(g.lat, g.lon));
      if (ring.length >= 4) outer = [ring.slice(0, -1)];
    } else if (el.type === 'relation' && el.members) {
      const seg = (role) => el.members.filter((m) => m.role === role && m.geometry).map((m) => m.geometry.map((g) => pt(g.lat, g.lon)));
      outer = joinRings(seg('outer'));
      inner = joinRings(seg('inner'));
    }
    for (const ring of outer) {
      if (!ring.some((p) => inBounds(p, bounds))) continue;
      const base = { id: `${el.type}/${el.id}`, name: tags.name || null, outline: ring };
      if (tags.building) {
        buildings.push({ ...base, kind: tags.building, ...heightOf(tags), holes: inner });
      } else if (tags.natural === 'water' || tags.water) {
        water.push({ ...base, kind: tags.water || 'water', holes: inner });
      }
    }
  }
  return { buildings, water, present: true };
}

function buildPlaces(bounds, links) {
  const features = readJson(join(OSM_DIR, 'features.json')).elements;
  const roads = readJson(join(OSM_DIR, 'roads.json')).elements;
  const places = [];
  const problems = [];

  for (const link of links.linked) {
    const [type, idStr] = link.osm.split('/');
    const f = features.find((e) => e.type === type && e.id === Number(idStr));
    if (!f) {
      problems.push(`${link.key}: ${link.osm} not in features.json`);
      continue;
    }
    const c = f.center || { lat: f.lat, lon: f.lon };
    const [x, z] = pt(c.lat, c.lon);
    places.push({
      key: link.key, name: f.tags?.name || link.key, osm: link.osm, gameLocationId: link.gameLocationId,
      x, z, insideArea: inBounds([x, z], bounds), ...(link.note ? { note: link.note } : {})
    });
  }

  for (const link of links.fromRoads || []) {
    const w = roads.find((r) => r.id === link.road);
    if (!w?.geometry) {
      problems.push(`${link.key}: road ${link.road} not in roads.json`);
      continue;
    }
    const g = link.end === 'last' ? w.geometry.at(-1) : w.geometry[0];
    const [x, z] = pt(g.lat, g.lon);
    places.push({
      key: link.key, name: link.key, osm: `way/${link.road}#${link.end}`, gameLocationId: link.gameLocationId,
      x, z, insideArea: inBounds([x, z], bounds), ...(link.note ? { note: link.note } : {})
    });
  }

  return { places, problems };
}

/** 3×3 median: removes single-sample spikes from tree canopies and rooftops in the surface model. */
export function median3x3(values, cols, rows) {
  const out = new Array(values.length);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const win = [];
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const rr = Math.min(rows - 1, Math.max(0, r + dr));
          const cc = Math.min(cols - 1, Math.max(0, c + dc));
          win.push(values[rr * cols + cc]);
        }
      }
      win.sort((a, b) => a - b);
      out[r * cols + c] = win[4];
    }
  }
  return out;
}

/** Ground heights as a metre grid, relative to the lowest sample (`base`, metres above sea level). */
function buildHeightmap() {
  if (!existsSync(DEM)) return null;
  const dem = readJson(DEM);
  const p00 = project(dem.lat0, dem.lon0);
  const p11 = project(dem.lat0 + dem.dLat, dem.lon0 + dem.dLon);
  const smoothed = median3x3(dem.heights, dem.cols, dem.rows);
  const base = Math.floor(Math.min(...smoothed));
  return {
    source: dem.source,
    attribution: dem.attribution,
    base,
    x0: round(p00.x),
    z0: round(p00.z),
    dx: Math.round((p11.x - p00.x) * 1000) / 1000,
    dz: Math.round((p11.z - p00.z) * 1000) / 1000,
    cols: dem.cols,
    rows: dem.rows,
    heights: smoothed.map((h) => round(h - base))
  };
}

/** Lowest ground height under an outline, so a building or lake sits on the slope without floating. */
function groundUnder(hm, outline) {
  if (!hm) return 0;
  return round(Math.min(...outline.map(([x, z]) => sampleHeight(hm, x, z))));
}

function buildBoundary() {
  return readJson(join(OSM_DIR, 'poly.json')).map(([lat, lon]) => pt(lat, lon));
}

/** Building centres from features.json, so we know how many footprints the area should have. */
function countBuildingCentres(bounds) {
  return readJson(join(OSM_DIR, 'features.json')).elements.filter((e) => {
    if (!e.tags?.building) return false;
    const c = e.center || { lat: e.lat, lon: e.lon };
    return c.lat != null && inBounds(pt(c.lat, c.lon), bounds);
  }).length;
}

export function build() {
  const bounds = areaBoundsMetres(AREA.bbox);
  const links = readJson(join(ROOT, 'tools', 'map3d', 'links.json'));
  const roads = buildRoads(bounds);
  const { buildings, water, present } = buildFootprints(bounds);
  const heightmap = buildHeightmap();
  for (const b of buildings) b.ground = groundUnder(heightmap, b.outline);
  for (const w of water) w.surface = groundUnder(heightmap, w.outline);
  const { places, problems } = buildPlaces(bounds, links);

  const map = {
    version: 1,
    area: AREA.id,
    name: AREA.name,
    units: 'metres; x east, z south, from origin',
    origin: GEO_ORIGIN,
    bbox: AREA.bbox,
    bounds,
    attribution: [
      '© OpenStreetMap contributors (ODbL 1.0)',
      ...(heightmap ? [heightmap.attribution] : [])
    ],
    license: 'This file is a Derivative Database of OpenStreetMap data and is available under the Open Database License 1.0 (https://opendatacommons.org/licenses/odbl/1-0/). Made by tools/map3d/build.mjs.',
    status: {
      footprints: present ? 'present' : 'missing: tools/map3d/sources/footprints.json not found (see tools/map3d/README.md)',
      buildingCentresInArea: countBuildingCentres(bounds),
      heightmap: heightmap ? `present: ${heightmap.cols} × ${heightmap.rows} samples, ${heightmap.base} m base` : 'missing: tools/map3d/sources/dem.json not found (see tools/map3d/README.md)'
    },
    boundary: buildBoundary(),
    roads,
    buildings,
    water,
    places,
    unlinked: links.unlinked,
    outsideArea: links.outsideArea,
    heightmap
  };

  return { map, problems };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { map, problems } = build();
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify(map));
  const kb = (Buffer.byteLength(JSON.stringify(map)) / 1024).toFixed(0);
  console.log(`Wrote ${OUT} (${kb} KB)`);
  console.log(`  area ${map.bounds.maxX - map.bounds.minX} × ${map.bounds.maxZ - map.bounds.minZ} m`);
  console.log(`  roads ${map.roads.length}, buildings ${map.buildings.length} (centres in area: ${map.status.buildingCentresInArea}), water ${map.water.length}, places ${map.places.length}`);
  console.log(`  footprints: ${map.status.footprints}`);
  console.log(`  heightmap: ${map.status.heightmap}`);
  if (problems.length) {
    console.error('Problems:\n  ' + problems.join('\n  '));
    process.exitCode = 1;
  }
}
