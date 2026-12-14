# 3D prototype plan

_Drafted 2026-12-14. Status: proposal, nothing built yet._

## Goal

Find out, in about two to three weeks, whether UOH should move from its 2D pixel-art view to a 3D, real-geography campus in the spirit of Stanford Simulator (matthewyu.dev/work/stanford-simulator). That project is the reference for the direction. It is not a source to copy: its palette, assets and code stay out of this repo.

The prototype must answer four questions:

1. **Does it run?** Targets: 60 fps on desktop and a steady 30 fps on a low-end (2–4 GB) Android phone, with 95th-percentile frame time under 33 ms. These are the targets from the research report.
2. **Does it feel like UoH?** Can five people who know the campus recognise the Main Gate, Cup and Saucer, the IGM Library and Buffalo Lake without labels?
3. **Does the existing game still work in 3D?** Walking, discovery, interaction prompts, quests and the HUD should all work without being rewritten.
4. **What would the full build cost?** Write down real effort per section, based on what one section took.

If the answer to 1 or 3 is no, we keep 2D and carry the real-map remap (roadmap item 10) into the pixel-art engine instead.

## Key idea: a 3D view over the existing 2D simulation

The game already keeps the simulation and the drawing apart:

- `Game.update()` moves the player on a flat x/y plane. It uses `WorldMap.checkCollision()`, `getSurfaceModifier()` and `getInteractableAt()`, and none of them draw anything.
- `Game.render()` is the only place that draws: `worldMap.draw()` / `interiors.drawInterior()` onto a 2D canvas.
- `Player.js` imports `pixelEngine` only for its `draw()` method.

So the prototype keeps the simulation in 2D and adds a second renderer that maps it into 3D:

```
sim x  ->  3D x (east)
sim y  ->  3D z (south)
terrain height(x, y)  ->  3D y (up)
player.z (jump)  ->  added to 3D y
```

Quests, discovery, saves, `TimeSystem`, the DOM HUD and every UI modal stay as they are. Interiors stay 2D for the prototype: entering a building fades to the existing 2D interior canvas, and leaving fades back to 3D.

The switch is a new renderer flag in `src/config/features.js` (`renderer3d`, off by default), used as `?debug=1&features=renderer3d`. With the flag off, the game is byte-for-byte what ships today.

## Scope

**In:** one area, the **North core**: Main Gate → HCU Main Road → Cup and Saucer → Library Road → IGM Library → Buffalo Lake. The research map render `research_notes/.../data/map_renders/north_core.png` covers it.

**Out:** the other sections, interiors in 3D, multiplayer, NPC models (NPCs show as simple markers), vehicles, wildlife, mobile touch-control redesign.

## Units and scale

- **1 world unit = 1 metre**, north-up, from the origin the research report already fixed (17.4700 N, 78.3080 E):
  `x = (lon − 78.3080) × 106,226`, `z = (17.4700 − lat) × 110,674`: WGS84 metres per degree at the campus's middle latitude, computed in `src/render3d/geo.js`. (The research report's 110,574 is the equator value and makes north–south distances about 0.1% short.)
- Real distances are kept (1:1). Walking pace is a single tunable value; we start at a brisk 6 m/s and sprint at 10 m/s, which makes Main Gate → Cup and Saucer (about 1 km) roughly 2½ minutes. Whether 1:1 feels too big is one of the things the playtest decides. If it does, scaling the whole world down is one constant.
- The game clock's 120× speed is unchanged.

## Data pipeline

Everything comes from sources we are allowed to use. **Geometry comes only from OSM and our own surveys, never from Google-derived pins** (see `research_notes/.../data/README.md`).

| Layer | Source | Notes |
|---|---|---|
| Buildings | OSM extract already on disk (`data/osm/features.json`) | About 326 outlines inside the campus polygon; only 30 named. Few have heights (in the whole extract: 137 with `building:levels`, 9 with `height`), so the default is 2 floors × 3.5 m, with hand-set heights for landmarks. |
| Roads, paths | `data/osm/roads.json` | Flat ribbons draped on the terrain, width by OSM `highway` type. |
| Water | OSM water polygons | Flat planes at the lake surface height. |
| Boundary | OSM way 277804473 (`poly.json`) | Defines where the playable area ends. |
| Terrain | **Copernicus GLO-30 DEM** (30 m, free, attribution required) | USGS LiDAR does not cover India. 30 m is too coarse for boulders, so rocks like Mushroom Rock are hand-made props on top of the terrain, not terrain. |
| Names | `locations.json` + `places.csv` | Only to label and link game locations to OSM buildings. |

A build script `tools/map3d/build.mjs` (Node, runs offline, no network at game time) turns these into one compact file, `src/data/map3d/north_core.json`: building footprints in metres, road polylines, water polygons, a small heightmap grid, and a table that links each `locations.json` id to an OSM id or a point. The processed file is an ODbL "derivative database", so we publish it under the ODbL and add the "© OpenStreetMap contributors" credit (and the Copernicus credit) to the title screen and an About page.

Collision is built from the same footprints, so the 3D world and the simulation never disagree about where walls are.

## Look

- A short **style guide** (`docs/style-guide-3d.md`) written before any art: our own palette taken from the campus itself (Deccan granite, red laterite soil, dry scrub green, monsoon green, sandstone-and-concrete buildings), one font family (Inter is already self-hosted), and fixed numbers for outline widths, fog and sun angles. Every agent and every landmark follows it.
- **Low-poly, flat colour**, buildings as extruded footprints with a simple roof, plus 4–6 hand-modelled landmarks: Main Gate, Cup and Saucer, IGM Library, Buffalo Lake edge, one rock formation.
- **Lighting from `TimeSystem`**: four keyed looks (morning, noon, golden hour, night) blended by game hour, replacing today's full-screen tint.
- **Labs**: small dev-only pages (`?lab=tree`, `?lab=rock`, `?lab=lighting`) with sliders, so looks are tuned by eye against our own campus photos rather than by editing numbers blind.

## Tech

- **Three.js** (new dependency; about 150 KB gzipped, which more than doubles today's 107 KB of game JavaScript). Load it with a dynamic `import()` only when the 3D flag is on, so the 2D build doesn't get bigger.
- Buildings merged into a few meshes by material; trees as instanced meshes; no real-time shadows on low-end phones (baked blob shadows instead).
- New files under `src/render3d/`: `Renderer3D.js` (scene, camera, loop hook), `TerrainMesh.js`, `BuildingMeshes.js`, `PlayerAvatar3D.js`, `Lighting.js`, `Labels3D.js` (projects the existing building badges as DOM labels).
- `Game.render()` gets one branch: if `renderer3d`, call `renderer3d.render(...)`, otherwise do what it does today.

## Milestones

| # | Milestone | Done when | Rough size |
|---|---|---|---|
| 0 | **Spike** | Flag on → Three.js scene with a flat ground and a capsule player driven by the existing `Player`/`InputManager`; third-person camera follows. Frame-time overlay (`?debug=1`) shows numbers on desktop and one Android phone. | 2–3 days |
| 1 | **Data** | `tools/map3d/build.mjs` produces `north_core.json` from the files on disk plus one DEM tile; a test checks known distances (Main Gate ↔ Cup and Saucer within ±20 m of OSM). | 2–3 days |
| 2 | **World** | Terrain, roads, water and extruded buildings render; the player collides with real footprints; the existing discovery and interaction prompts fire at the right buildings. | 3–4 days |
| 3 | **Look** | Style guide written; 4–6 landmarks modelled; time-of-day lighting; labs for rocks and trees. | 4–5 days |
| 4 | **Check** | Performance numbers on desktop and a low-end Android phone; five think-aloud playtests (the method from the research report); a one-page go/no-go note with the cost estimate for all sections. | 2 days |

About 2½–3½ weeks in total. Milestones 1 and 3 are independent of each other once 0 is done, so they can run in parallel, split by file ownership (data/tools vs. render3d/art).

## Risks

- **Phones.** The current game is small and fast; 3D is the biggest threat to that. Milestone 0 measures it before anything else is built.
- **Thin OSM data.** Only 30 of ~326 buildings are named and almost none have heights. Unnamed buildings get default heights; anything that matters to gameplay gets checked on the ground. Adding the missing names to OSM from first-hand knowledge also improves the data for everyone.
- **Coarse terrain.** 30 m DEM smooths the rocky landscape that makes the campus distinctive. Boulders have to be props, which is art time.
- **Two renderers.** Keeping 2D and 3D side by side doubles visual work until a decision is made. The prototype keeps 2D untouched and is meant to end in a decision, not to live on as a second mode.
- **Names and branding.** Same rules as today: original art, no university logos or crest, a fan-tribute title and an "unofficial" disclaimer (research report, legal section).

## Open decisions

1. 1:1 scale or a compressed world? (Decided by the playtest.)
2. Camera: third-person follow, or a high angled camera closer to today's top-down view?
3. Mobile controls: on-screen stick, or tap-to-walk?
4. If 3D is a go: do interiors also become 3D, or stay 2D scenes?
