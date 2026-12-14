/**
 * Downloads building, water and land-cover outlines plus tree points for the North core from the public
 * Overpass API into tools/map3d/sources/footprints.json. Run it by hand when
 * the map needs refreshing; the build itself never touches the network.
 *
 * One request of roughly 1–2 MB. Please keep it occasional: Overpass is a
 * free, shared service (https://wiki.openstreetmap.org/wiki/Overpass_API).
 *
 * Usage: node tools/map3d/fetch-footprints.mjs
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AREA } from './build.mjs';

const OUT = join(dirname(fileURLToPath(import.meta.url)), 'sources', 'footprints.json');
// The main instance first, then public mirrors listed on the OSM wiki. Override with OVERPASS_URL.
const ENDPOINTS = process.env.OVERPASS_URL
  ? [process.env.OVERPASS_URL]
  : [
      'https://overpass-api.de/api/interpreter',
      'https://overpass.kumi.systems/api/interpreter',
      'https://overpass.private.coffee/api/interpreter'
    ];

const { south, west, north, east } = AREA.bbox;
const bbox = `${south},${west},${north},${east}`;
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
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    json = await res.json();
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
