# Research data: campus map sources

Raw material behind `reports/UoH campus game design research.md`, collected on 2026-12-10.

## `osm/`: OpenStreetMap extract

- `places.csv` lists 98 real campus places with latitude/longitude, zone, distance from the Main Gate, nearest road and junction, sources and confidence. It is the starting point for the remap.
- `features.json` and `roads.json` are the raw Overpass API results inside the campus polygon. `poly.json`, `boundary.json` and `boundary_full.json` hold the polygon itself (OSM way 277804473).
- `named_inside.txt` and `an2.txt` are the analysis logs: boundary extremes, area, and the named features inside and outside the polygon.
- `qr_points.json` holds coordinates resolved from the Google Maps links in the university's Campus QR Code Directory (14-08-2026).

Data from OpenStreetMap is © OpenStreetMap contributors and available under the Open Database License (ODbL). Anything built from it that players see needs the credit "© OpenStreetMap contributors", and a derived map database must also be offered under the ODbL. See the report's licensing section.

**Do not use the Google-derived coordinates as map geometry.** That means `qr_points.json` and any `places.csv` row whose only source is a `maps.app.goo.gl` link. Google's Maps terms forbid using its content to create or augment another mapping dataset. Use those rows only to confirm names and that a place exists, and take positions from OSM or your own survey.

## `map_renders/`

Images of the OSM data: `campus_full.png`, `north_core.png`, `south_campus.png` and `southeast.png`. They are for reference while redrawing the map. Do not ship them in the game.

## `../ui_audit/`

Headless-browser measurements of the `dist/` build at commit `7ae50a7`: four screenshots plus `results.json` (HUD heights, button sizes and font sizes at several viewport sizes). `cdp_audit.mjs` is the script that produced them. It starts a local headless Edge and a local file server, and its paths still point at the original temporary folder, so edit them before re-running.
