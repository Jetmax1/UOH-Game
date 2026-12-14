/**
 * Downloads building, water and land-cover outlines plus tree points for one map area (areas.mjs) from the public
 * Overpass API into that area's sources file (areas.mjs). Run it by hand when
 * the map needs refreshing; the build itself never touches the network.
 *
 * One request of a few MB at most. Please keep it occasional: Overpass is a
 * free, shared service (https://wiki.openstreetmap.org/wiki/Overpass_API).
 *
 * Usage: node tools/map3d/fetch-footprints.mjs [--area campus|north_core]   (default: campus)
 */
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { areaFromArgs } from './areas.mjs';

const AREA = areaFromArgs();

const OUT = AREA.sources.footprints;
// The main instance first, then public mirrors listed on the OSM wiki. Override with OVERPASS_URL.
const ENDPOINTS = process.env.OVERPASS_URL
  ? [process.env.OVERPASS_URL]
  : [
      'https://overpass-api.de/api/interpreter',
      'https://overpass.kumi.systems/api/interpreter',
      'https://overpass.private.coffee/api/interpreter'
    ];

// For the whole campus, ask only for what lies inside the campus boundary (OSM way 277804473), so the
// surrounding city is never downloaded. Anything with a node inside the polygon comes back whole.
const POLY = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'research_notes', 'UoH campus game design research', 'data', 'osm', 'poly.json');
const { south, west, north, east } = AREA.bbox;
const bbox = AREA.clipToBoundary
  ? `poly:"${JSON.parse(readFileSync(POLY, 'utf8')).map(([lat, lon]) => `${lat} ${lon}`).join(' ')}"`
  : `${south},${west},${north},${east}`;
const query = `[out:json][timeout:90];
(
  way["building"](${bbox});
  relation["building"](${bbox});
  way["natural"~"^(water|wood|scrub|grassland|tree_row|bare_rock)$"](${bbox});
  relation["natural"~"^(water|wood|scrub|bare_rock)$"](${bbox});
  way["landuse"~"^(grass|meadow|village_green|recreation_ground|forest|reservoir|basin|cemetery)$"](${bbox});
  relation["landuse"~"^(grass|meadow|forest|reservoir)$"](${bbox});
  way["leisure"~"^(park|garden|pitch|track|stadium|common|playground)$"](${bbox});
  relation["leisure"~"^(park|garden|pitch|stadium)$"](${bbox});
  way["amenity"="parking"](${bbox});
  way["place"="square"](${bbox});
  node["natural"~"^(tree|stone|rock)$"](${bbox});
);
out geom;`;

let json = null;
for (const endpoint of ENDPOINTS) {
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'uoh-campus-game-map-build/1.0' },
      body: new URLSearchParams({ data: query }),
      signal: AbortSignal.timeout(120_000)
    });
    const text = await res.text();
    // Overpass reports errors (timeouts, rate limits, bad queries) as an HTML/XML page: show its message.
    const reason = () => text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 300);
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}: ${reason()}`);
    try {
      json = JSON.parse(text);
    } catch {
      throw new Error(`not JSON: ${reason()}`);
    }
    if (json.remark) throw Object.assign(new Error(`Overpass remark: ${json.remark}`), { partial: json });
    console.log(`Fetched from ${endpoint}`);
    break;
  } catch (err) {
    console.warn(`${endpoint}: ${err.cause?.code || err.message}`);
  }
}
if (!json) {
  console.error('No Overpass endpoint answered.');
  process.exit(1);
}
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(json));
console.log(`Wrote ${OUT}: ${json.elements?.length ?? 0} elements (OSM data © OpenStreetMap contributors, ODbL).`);
