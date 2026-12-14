# 3D map data pipeline

Milestone 1 of [docs/3d-prototype-plan.md](../../docs/3d-prototype-plan.md). Turns OpenStreetMap data and Copernicus heights into two files:

- `campus/public/data/uoh_north.json`: the map the new 3D game (`campus/`, built on the campus-toolkit) loads. Made by `bake-kit.mjs` (`npm run campus:data`).
- `src/data/map3d/north_core.json`: the same area in campus-origin metres, with the game-location links. Made by `build.mjs`.

```
npm run campus:data                   # offline; rebakes campus/public/data/uoh_north.json
node tools/map3d/build.mjs            # offline; rebuilds src/data/map3d/north_core.json
node tools/map3d/fetch-footprints.mjs # online; refreshes building/water outlines (occasional)
node tools/map3d/fetch-dem.mjs        # online; refreshes ground heights (rarely needed)
```

## Inputs

| File | What | Where it comes from |
|---|---|---|
| `research_notes/.../data/osm/roads.json` | Roads with full geometry | Overpass extract, 2026-12-10 |
| `research_notes/.../data/osm/features.json` | Centres of named features | Same extract (centres only, no outlines) |
| `research_notes/.../data/osm/poly.json` | Campus boundary, OSM way 277804473 | Same extract |
| `links.json` | Which OSM object each game location is | Hand-made; positions still come only from OSM |
| `sources/footprints.json` | Building, lake and land-cover outlines, and tree points | `fetch-footprints.mjs`, fetched 2026-12-14 from the private.coffee Overpass mirror (OSM data as of 2026-07-24; the main instance was unreachable). Optional: without it the map has no buildings. |
| `sources/dem.json` | Ground heights, 54 × 54 samples at ~30 m | `fetch-dem.mjs`: Copernicus DEM GLO-30 tile N17 E078 from the AWS Open Data registry. Optional: without it the ground is flat. |

## Output: `src/data/map3d/north_core.json`

- Units are **metres**, x east and z south, from the campus origin 17.4700 N, 78.3080 E (`src/render3d/geo.js`).
- `roads`: polylines with a width by OSM `highway` type.
- `buildings`: outline, optional holes, and a height from OSM `height`, else `building:levels` × 3.5 m, else 2 floors (7 m). `heightSource` says which.
- `water`: lake and pond outlines, with `surface` (ground height at the shore).
- `heightmap`: ground heights in a metre grid, relative to `base` (metres above sea level). A 3×3 median filter removes spikes, because GLO-30 is a *surface* model that reads tree tops and roofs. Buildings get `ground`, the lowest terrain under their outline. Look heights up with `sampleHeight()` in `src/render3d/heightmap.js`.
- `places`: linked landmarks and game locations, with their OSM id.
- `unlinked` / `outsideArea`: game locations that have no real position yet, and why.
- `status`: what is missing.

## Rules

- **Geometry only from OSM or our own surveys.** Never from the Google-derived directory pins (`qr_points.json`, `maps.app.goo.gl` rows). Google's terms forbid it.
- **Credit and licence.** The output is a Derivative Database of OSM, so it is under the ODbL 1.0, and anything players see that uses it must show "© OpenStreetMap contributors". The heights need the Copernicus credit too; both lines are in the file's `attribution` field and must appear on the title screen or About page.
- The build never uses the network. Fetching is a separate, manual step.
