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
| `tools/map3d/` | Our map pipeline: `areas.mjs` (map areas), fetch scripts, `build.mjs`, and `bake-kit.mjs`, which writes `campus/public/data/uoh_campus.json` (the game's map) and `uoh_north.json` (the first test area) |
| `tools/map3d/sources/` | Downloaded OSM outlines, land cover and trees, and Copernicus GLO-30 heights |
| `tests/campus-data.test.js`, `tests/map3d.test.js` | Data checks: real distances, ring orientation, terrain, credits, "committed data matches the bake" |

```
npm run campus         # dev server, http://127.0.0.1:5390 (toolkit.snap() saves to campus/.snaps/)
npm run campus:data    # rebake the maps from tools/map3d/sources (offline)
npm run campus:build   # production build into dist-campus/
```

**Our pipeline replaces the toolkit's `fetch_campus.py`.** It is more accurate here: 30 m Copernicus heights instead of the toolkit's 90 m Open-Meteo samples, and WGS84 metres per degree at Hyderabad's latitude instead of the equator value. It also keeps the links between game locations and OSM. The classification rules (road widths, building heights, land-cover kinds) are the toolkit's, so its shaders behave as designed.

## Done

- **Data (old Milestone 1).** North core, 1.43 × 1.49 km: Main Gate → HCU Main Road → Cup and Saucer → Library Road → IGM Library → Buffalo Lake. 169 buildings, 138 roads and paths, Buffalo Lake, lawns, pitches and the track, 98 trees, 54 × 54 terrain.
- **One continuous map of the whole campus** (decided 2026-12-14): no sections, gates or loading between areas. The bake covers the campus boundary (OSM way 277804473, about 4.5 × 4.3 km) plus a 40 m margin; the city around it is left out (the download itself asks only for what is inside the boundary), and the ground and fog carry on to the horizon. 358 buildings, 548 roads and paths, all 8 named lakes and tanks, 165 × 165 terrain (561–628 m), 275 KB. The player starts just inside the Main Gate, looking down HCU Main Road. Measured in the browser pane: ready in about 1 s, 2.3 ms per frame at the gate and 2.9 ms in a wide overview, 76 MB of JavaScript heap. Two toolkit changes for the bigger map: the tree mask is at most 2048 px a side (it would be ~100 MB at 1 px/m), and a refused pointer lock no longer throws.
- **Toolkit running on UoH data.** Three.js comes from `node_modules` through Vite, not a CDN. The first measurement is 2.1 ms per frame, 16 draw calls, against the toolkit's 10 ms budget.

## Next steps

| # | Step | Done when |
|---|---|---|
| 1 | **A UoH look** — _first pass done 2026-12-14_ | [docs/style-guide.md](style-guide.md) written from Wikimedia Commons photos and the research notes; `campus/src/look.js` set from it: a clear winter morning, olive-tan scrub ground with laterite patches, cream/white/khaki/granite buildings, olive neem-like trees (no pines) scattered over the whole campus. Still open: check it with people who know the campus (the guide's last section), a monsoon palette, golden hour and night. |
| 2 | **Rocks and scrub** — _first pass done 2026-12-15_ | `campus/src/rocks.js`: about 17,000 granite boulders in tors and boulder fields and 25,000 scrub bushes over the whole campus, generic (noise plus terrain relief, never imagery), instanced with two levels of detail. The player can stand on and climb them. +1.1 ms a frame. Still open: real outcrop positions from our own surveys (`data.outcrops` would override the scatter where known); a cheaper far scrub if phones struggle. |
| 3 | **Landmarks** — _2 of 5 done 2026-12-15_ | One file each in `campus/src/landmarks/`, within the toolkit's budget (≤ 20k triangles, ≤ 3 draw calls), from real ground photos; nothing imported. **Done:** IGM Library, Main Gate (a "placed" landmark: `PLACES` in `landmarks/index.js`, positioned by `data.markers`). **Waiting for references:** Cup and Saucer (what stands at the junction?), Administration building, Buffalo Lake's edge. See the style guide's Landmarks section. |
| 4 | **Phones** — _controls done 2026-12-15_ | `campus/src/touch.js`: a floating stick on the left (push harder to walk faster, to the rim to run), drag-to-look on the right (both at once), a Jump button; shown only on touch devices. Phones get the `LOW` preset in `look.js` (shorter draw distances, pixel ratio ≤ 1.5; `?quality=low|high` overrides). Short tappable credit and a fading hint on narrow screens. Tested with real touch input in Playwright (`e2e/campus-touch.spec.js`). **Still open:** measure on a real low-end Android phone; landscape layout check; a settings toggle for quality. |
| 5 | **Our own identity** — _done 2026-12-15, one gap_ | The game is called **UOH Stories** (chosen 2026-12-15). `campus/src/ui.js`: a title screen over a slow flyover of the academic core and Buffalo Lake, an in-game menu (☰ or Esc), and an About page with the disclaimer, all credits and licences, and how to report a problem. Space Grotesk and Inter (OFL, bundled from @fontsource), a warm cream/ink/laterite palette (style guide, "Interface"), a name on the loading screen and a favicon. **Gap:** reports go by email, and the address is not set yet (`GAME.reportEmail` in `ui.js`); until then the page says reporting is coming soon. Fill it in before shipping. |
| 6 | **The UoH-only mechanic** — _done 2026-12-15_ | A discovery book of **49 real places** (`tools/map3d/places.json`): walk up to a place (within 14 m of its outline, or 18 m of a point) to find it; a card shows what it is, and the book (📖 button or B) lists found places with a sourced fact and hints at where the others are. Progress is kept on the device. Positions come only from each place's OSM object (resolved by `bake-kit.mjs`); names and text only from the research report's fact-check, with sources. 17 old places were invented and dropped; others were dropped as wrong, off campus, sensitive (VC residence, staff housing, the North Shopping Complex memorial) or not part of the university. **Needs a survey:** about 20 real places with no OSM object yet (Ladies Hostels 1–6, 8, 10; Men's Hostels A, M; School of Humanities; CNCS; Music; Theatre Arts; Sanskrit; Academic & Examinations Section; Campus School; India Post; BioNEST; South Campus sports; nursery; guest houses). Map them in OSM first, then add them. |
| 7 | **Big-map polish** — _done 2026-12-15, one item left_ | **Sharp ground:** instead of tiles, a second ground texture follows the player (`ground.js`): 512 m at 4 px/m on computers, 341 m at 3 px/m on phones, repainted after a quarter of its width (~11 ms) and faded in at its edges; the whole-map texture stays as the far view. Soft patches are seeded in world metres so both layers paint the same ground. **Fog:** about twice as thick (0.00025; phones 0.0003), so where trees stop melts into haze; trees and rocks now dissolve over the last 15% of their draw distance instead of popping. **Phones:** the whole-map texture is 2048 px (was 4096) and drawing canvases are freed once used. Measured on a 4×-throttled phone profile (`e2e/campus-phone-budget.spec.js`): loads in 2.3 s, 8.5 ms a frame, 72 MB JS heap, 15 MB geometry, 27 MB textures (was ~95 MB); 1.8 MB download. **Fresh outlines:** the main Overpass server has banned this network, so the campus outlines now come from Geofabrik's daily OSM extract, cut with `tools/map3d/extract-campus.py` (OSM data as of 2026-12-14; 2 buildings added, 3 deleted, 1 retagged since June; all 49 places still resolve). **Left:** a check on a real phone. |
| 8 | **Ship** — _live 2026-12-15 at https://uoh-game.vercel.app/ (PR #11)_ | Decided 2026-12-15: **UOH Stories at the main URL, the 2D game kept at `/classic/`** (linked from About). `npm run site:build` builds both and `tools/assemble-site.mjs` puts them in `site/`. **Hosting is Vercel**, which builds `main` with `vercel.json` (GitHub Pages is not enabled for the repository); the GitHub workflow (`.github/workflows/ci.yml`) only runs the tests, on every push and pull request. `e2e/site.spec.js` checks the assembled site (3D game at `/`, all 49 places, 2D game starts at `/classic/`, no missing files). CI has no GPU, so tests were checked under software rendering (~130 ms a frame): `toolkit.step()` now draws only its last frame and CI gets 90 s per test. Launching without a report email (About says reporting is coming soon; set `GAME.reportEmail` in `campus/src/ui.js`). |

### Before going live

- [x] Merged `remap` into `main` (PR #10, then #11 with `vercel.json`); live at https://uoh-game.vercel.app/.
- [x] Hosting: Vercel builds `main` with `vercel.json`; checked live 2026-12-15 (UOH Stories at `/`, the 2D game at `/classic/`, no console errors).
- [ ] Try it on a real phone (step 7's last check): load time, the stick, and the discovery book.
- [ ] Later: a report email address (`GAME.reportEmail`).
- [ ] Optional: list UOH Stories on the toolkit's campus world map (Stanford Simulator's site); only with the owner's go-ahead, and it must stay clear it is unofficial.

Multiplayer and chat are out of scope for now. Stanford Simulator's open chat drew hate posts within 11 days and had to move behind sign-in; any chat here needs moderation and sign-in from the start.

## The first 3D spike (removed)

The first version of this plan added a 3D view inside the old game (`Renderer3D.js`, `coords.js`, a frame-time overlay, the `renderer3d` feature flag and their tests). The new game replaced it, and it was deleted from the old game on 2026-12-14. `src/render3d/geo.js` and `heightmap.js` stay, because the map pipeline uses them. The fix for the interior crash it uncovered (`Interiors.drawInterior` missing its `remotePlayers` parameter) also stays.

## Rules carried over

- Map geometry only from OSM and our own surveys, never from Google-derived pins.
- Visible credits: "© OpenStreetMap contributors" and the Copernicus line. Data files made from OSM are ODbL.
- Original art. No university logos or crest. A fan-tribute name and an "unofficial" disclaimer.
- Places of worship, memorials, the Health Centre and private residences stay out of scoring and events (research report).
