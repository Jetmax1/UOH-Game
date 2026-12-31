# 3D map data pipeline

Milestone 1 of [docs/3d-prototype-plan.md](../../docs/3d-prototype-plan.md). Turns OpenStreetMap data and Copernicus heights into two files:

- `campus/public/data/uoh_campus.json`: the **whole campus as one continuous map**, which the new 3D game (`campus/`, built on the campus-toolkit) loads. `uoh_north.json` is the smaller first test area (`?data=uoh_north`). Both are made by `bake-kit.mjs` (`npm run campus:data`).
- `src/data/map3d/north_core.json`: the same area in campus-origin metres, with the game-location links. Made by `build.mjs`.

```
npm run campus:data                   # offline; rebakes campus/public/data/uoh_north.json
node tools/map3d/build.mjs            # offline; rebuilds src/data/map3d/north_core.json
node tools/map3d/fetch-footprints.mjs [--area campus|north_core] # online; outlines, land cover, trees (occasional)
node tools/map3d/fetch-dem.mjs        [--area campus|north_core] # online; ground heights (rarely needed)
node tools/map3d/fetch-canopy.mjs     # online the first time (2.6 MB); real tree positions and heights, campus/public/data/uoh_trees.bin
tools/map3d/.venv/Scripts/python tools/map3d/extract-campus.py [file.osm.pbf]  # offline; campus outlines from a downloaded OSM extract
```

**Refreshing the campus outlines without Overpass.** The main Overpass server has banned this office network (2026-12-15), and the mirrors lag by months. Instead, download Geofabrik's daily extract of southern India (`https://download.geofabrik.de/asia/india/southern-zone-latest.osm.pbf`, ~540 MB; check it against the `.md5` next to it) into `tools/map3d/.cache/`, run `extract-campus.py` (needs pyosmium: `python -m venv tools/map3d/.venv` then `tools/map3d/.venv/Scripts/python -m pip install osmium==4.4.0`; both folders are git-ignored), then re-bake and delete the extract. The script applies the same selection as `fetch-footprints.mjs` and writes the same file: on 2026-12-15, 398 of 402 objects matched the June mirror download exactly, and the rest were real edits in OSM.

Map areas are defined in `areas.mjs`. `campus` (the default) is clipped to the campus boundary: its Overpass query asks only for what lies inside OSM way 277804473, and the bake keeps only features within 40 m of it, so the city around the campus is never part of the map.

## Inputs

| File | What | Where it comes from |
|---|---|---|
| `research_notes/.../data/osm/roads.json` | Roads with full geometry | Overpass extract, 2026-12-10 |
| `research_notes/.../data/osm/features.json` | Centres of named features | Same extract (centres only, no outlines) |
| `research_notes/.../data/osm/poly.json` | Campus boundary, OSM way 277804473 | Same extract |
| `links.json` | Which OSM object each game location is | Hand-made; positions still come only from OSM |
| `sources/campus-footprints.json`, `sources/campus-dem.json` | Outlines and heights for the whole campus. Outlines: `extract-campus.py` from Geofabrik's southern-zone extract, OSM data as of 2026-12-14 21:21 UTC (refreshed 2026-12-15). Heights: 165 × 165 samples, fetched 2026-12-14 |
| `sources/footprints.json` | North core: building, lake and land-cover outlines, and tree points | `fetch-footprints.mjs`, fetched 2026-12-14 from the private.coffee Overpass mirror (OSM data as of 2026-07-24; the main instance was unreachable). Optional: without it the map has no buildings. |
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
