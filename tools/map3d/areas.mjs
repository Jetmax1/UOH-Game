/**
 * The map areas the pipeline knows. Every script takes --area <id>.
 *
 * - campus: the whole university as one continuous map. The bbox is the campus
 *   boundary (OSM way 277804473) plus ~200 m; the bake keeps only what is inside
 *   the boundary (plus a thin margin), so the surrounding city is left out.
 * - north_core: the first test area (Main Gate to Buffalo Lake). Kept because
 *   src/data/map3d/north_core.json and its tests are built from it.
 */
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const SOURCES = join(dirname(fileURLToPath(import.meta.url)), 'sources');

export const AREAS = Object.freeze({
  campus: Object.freeze({
    id: 'campus',
    name: 'University of Hyderabad campus',
    // boundary extremes N 17.4733967, S 17.4325977, E 78.3481119, W 78.3078653, padded ~200 m
    bbox: Object.freeze({ south: 17.4308, north: 17.4752, west: 78.3058, east: 78.3502 }),
    clipToBoundary: true,
    sources: { footprints: join(SOURCES, 'campus-footprints.json'), dem: join(SOURCES, 'campus-dem.json') },
    kitName: 'uoh_campus'
  }),
  north_core: Object.freeze({
    id: 'north_core',
    name: 'North core',
    bbox: Object.freeze({ south: 17.45, north: 17.4635, west: 78.3235, east: 78.337 }),
    clipToBoundary: false,
    sources: { footprints: join(SOURCES, 'footprints.json'), dem: join(SOURCES, 'dem.json') },
    kitName: 'uoh_north'
  })
});

/** Reads --area <id> (or --area=<id>) from argv; falls back to `fallback`. */
export function areaFromArgs(argv = process.argv, fallback = 'campus') {
  const i = argv.findIndex((a) => a === '--area' || a.startsWith('--area='));
  const id = i < 0 ? fallback : argv[i].includes('=') ? argv[i].split('=')[1] : argv[i + 1];
  const area = AREAS[id];
  if (!area) throw new Error(`Unknown area "${id}". Known: ${Object.keys(AREAS).join(', ')}`);
  return area;
}
