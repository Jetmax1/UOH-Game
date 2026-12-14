# 3D campus game plan

_Rewritten 2026-12-14. Supersedes the first version of this plan, which put a 3D view on top of the old 2D game._

## Decision

UOH becomes a **new 3D campus game**, close in spirit to Stanford Simulator (stanfordsimulator.com): the real campus at real scale, walkable in the browser, in a readable stylised look. It is built on that project's MIT-licensed **campus-toolkit** starter (stanfordsimulator.com/toolkit), which is made for exactly this: other universities building their own campus.

It is **not** a copy of Stanford Simulator. The toolkit's own README asks every campus to have its own name, title screen, font, UI and look, taken from photos of its own campus, plus "one mechanic only your campus has". We follow that, and we never import Stanford Simulator's palette, landmarks, assets or name. The toolkit's licence notice stays with its code (`campus/LICENSE-campus-toolkit`).

The old 2D game stays as it is on `main`. Nothing in the new game depends on it.

## Where things are

| Path | What |
|---|---|
| `campus/` | The new game: the toolkit's engine (`src/`), page (`index.html`), Vite config, data (`public/data/`) |
| `campus/TOOLKIT-README.md` | The toolkit's own README: budgets, restyling, landmarks, `window.toolkit` debug hooks |
| `tools/map3d/` | Our map pipeline: fetch scripts, `build.mjs`, and `bake-kit.mjs`, which writes `campus/public/data/uoh_north.json` |
| `tools/map3d/sources/` | Downloaded OSM outlines, land cover and trees, and Copernicus GLO-30 heights |
| `tests/campus-data.test.js`, `tests/map3d.test.js` | Data checks: real distances, ring orientation, terrain, credits, "committed data matches the bake" |

```
npm run campus         # dev server, http://127.0.0.1:5390 (toolkit.snap() saves to campus/.snaps/)
npm run campus:data    # rebake the map from tools/map3d/sources (offline)
npm run campus:build   # production build into dist-campus/
```

**Our pipeline replaces the toolkit's `fetch_campus.py`.** It is more accurate here: 30 m Copernicus heights instead of the toolkit's 90 m Open-Meteo samples, and WGS84 metres per degree at Hyderabad's latitude instead of the equator value. It also keeps the links between game locations and OSM. The classification rules (road widths, building heights, land-cover kinds) are the toolkit's, so its shaders behave as designed.

## Done

- **Data (old Milestone 1).** North core, 1.43 × 1.49 km: Main Gate → HCU Main Road → Cup and Saucer → Library Road → IGM Library → Buffalo Lake. 169 buildings, 138 roads and paths, Buffalo Lake, lawns, pitches and the track, 98 trees, 54 × 54 terrain.
- **Toolkit running on UoH data.** Three.js comes from `node_modules` through Vite, not a CDN. The first measurement is 2.1 ms per frame, 16 draw calls, against the toolkit's 10 ms budget.

## Next steps

| # | Step | Done when |
|---|---|---|
| 1 | **A UoH look** | `docs/style-guide.md` written from UoH photos and from people who know the campus: laterite red soil, dry-season and monsoon grass, Deccan granite, the sandstone-and-concrete buildings. `campus/src/look.js` set from it. Default clay look gone. |
| 2 | **Rocks and scrub** | OSM has no woods or rocks mapped here, yet boulders and scrub define the campus. Instanced granite boulder clusters and scrub, placed from our own notes and surveys, never from Google imagery. |
| 3 | **Landmarks** | 4–6 hand-built, one file each in `campus/src/landmarks/`, within the toolkit's budget (≤ 20k triangles, ≤ 3 draw calls): Main Gate, Cup and Saucer, IGM Library, Administration building, Buffalo Lake's edge. Modelled from real ground photos; nothing imported. |
| 4 | **Phones** | The toolkit only has mouse and keyboard controls. Most players will be on phones, so add an on-screen stick and drag-to-look, and measure on a low-end Android phone. |
| 5 | **Our own identity** | Name, title screen, font, UI, and an About page with the credits, the "unofficial fan game" disclaimer, and how to report a problem. |
| 6 | **The UoH-only mechanic** | A discovery book of real places: walk to a place to find it, with its trivia (carried over from the old game's `locations.json` after the research report's fact-check). Uses `tools/map3d/links.json` for positions. |
| 7 | **The whole campus** | The campus is about 4.5 × 4.3 km, beyond the toolkit's 1–2 km sweet spot. Bake more areas (south campus, the science hill, Peacock Lake and Mushroom Rock) and load them as the player walks, or join them into one larger bake if the budgets allow. |
| 8 | **Ship** | GitHub Pages workflow builds `campus/`; decide whether it replaces the 2D game at the main URL. Then optionally list it on the toolkit's campus world map. |

Multiplayer and chat are out of scope for now. Stanford Simulator's open chat drew hate posts within 11 days and had to move behind sign-in; any chat here needs moderation and sign-in from the start.

## The first 3D spike (removed)

The first version of this plan added a 3D view inside the old game (`Renderer3D.js`, `coords.js`, a frame-time overlay, the `renderer3d` feature flag and their tests). The new game replaced it, and it was deleted from the old game on 2026-12-14. `src/render3d/geo.js` and `heightmap.js` stay, because the map pipeline uses them. The fix for the interior crash it uncovered (`Interiors.drawInterior` missing its `remotePlayers` parameter) also stays.

## Rules carried over

- Map geometry only from OSM and our own surveys, never from Google-derived pins.
- Visible credits: "© OpenStreetMap contributors" and the Copernicus line. Data files made from OSM are ODbL.
- Original art. No university logos or crest. A fan-tribute name and an "unofficial" disclaimer.
- Places of worship, memorials, the Health Centre and private residences stay out of scoring and events (research report).
