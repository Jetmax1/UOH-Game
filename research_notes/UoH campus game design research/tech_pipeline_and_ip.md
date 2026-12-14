# Technical foundations (map pipeline, engine, performance, testing, saves) and legal/ethical considerations for a game set on the real University of Hyderabad campus

Research date: 2026-12-10. Confidence tags: **[confirmed]** = 2+ independent sources; **[single source]**; **[unverified]** = not checked against a primary source, or seen only in a search-result summary; **[project code]** = observed directly in the read-only project files (paths relative to the project root). Page dates are given where the page showed one. This is not legal advice. The shared web-search budget ran out near the end, so two Indian-law points could not be checked; they are listed under Gaps.

---

## 1. Map authoring: Tiled/LDtk, loading maps in JavaScript, OSM-to-tilemap conversion, ODbL duties, and why tracing Google Maps is not allowed

### Takeaway
Move the campus out of hand-written JS (worldData.js plus about 3,400 runtime colliders) into editor-authored data: LDtk (IntGrid surfaces, rule-based auto-tiling, entity layers) or Tiled (a "world" of linked maps for the 6 sections, plus object layers). Seed the geometry from OpenStreetMap with a small Overpass → GeoJSON → grid script. OSM already has the campus polygon, 326 building outlines and 352 road ways, but only 30 of those buildings are named, so landmark names and gameplay data stay hand-curated. Under the ODbL you must show "© OpenStreetMap contributors" in a visible place (for games a splash screen, credits or menu is acceptable). The processed map JSON is probably a Derivative Database, so publish it, or the method used to make it, under the ODbL. Game code and art can stay under any licence. Never trace Google Maps or Google Earth: their terms forbid copying the content and using it to build other mapping datasets.

### Cited Findings
**Where the project stands today**
- The world is hand-coded. `masterWorldConfig` is 2400×1600 and `sectionConfigs` holds six sections (main, south, west, east, amphi_valley, checkdam_buffer). Each section has inline arrays for water bodies, checkpoints/gates and so on, plus emoji labels such as "⛩️ West Gate". [project code: `src/data/map/worldData.js` lines 7–60, 202–846]
- Colliders are pushed one by one into `this.colliders` in `WorldMap.js` and then indexed with `navigationEngine.buildSpatialGrid(...)`, which uses 64×64 px cells. The surface types are road/path/plaza/trail/grass/field/blocked, each with a speed multiplier (road 1.10 down to field 0.75). [project code: `src/game/WorldMap.js` lines 317–390; `src/game/NavigationEngine.js` lines 11–36]

**Tiled**
- Tiled "worlds" (since Tiled 1.2) are JSON `.world` files with `"type": "world"` and a list of maps, each with a `fileName` and a global pixel position (x, y). They let you split a large game map across several map files and view or edit them together. A World Tool for moving maps arrived in Tiled 1.4. Worlds can also be pattern-based (regex on filenames), and `onlyShowAdjacentMaps` limits loading to neighbouring maps. — [Tiled manual: Working with Worlds](https://doc.mapeditor.org/en/stable/manual/worlds/) **[single source, official docs]**
- Phaser has a built-in Tiled JSON loader: `this.load.tilemapTiledJSON('level1','maps/Level1.json')`, then `this.make.tilemap({ key: 'level1' })`. Phaser 4 also accepts a config object. The built-in loader does not support external tileset files; a third-party loader adds that. — [Phaser API docs: TilemapJSONFile](https://docs.phaser.io/api-documentation/class/loader-filetypes-tilemapjsonfile); [npm: phaser-tiled-json-external-loader](https://npmjs.com/package/phaser-tiled-json-external-loader) **[unverified, seen via search summary of the docs]**
- Excalibur has official plugins for Tiled (`@excaliburjs/plugin-tiled`: orthogonal and isometric maps; `TiledResource`; CSV/Base64/GZIP/ZLIB/ZStandard encodings) and for LDtk (`@excaliburjs/plugin-ldtk`: `LdtkResource`; supports LDtk 1.5.3). — [Excalibur Tiled plugin docs](https://excaliburjs.com/docs/tiled-plugin); [Excalibur LDtk plugin docs](https://excaliburjs.com/docs/ldtk-plugin) **[unverified, search summary]**

**LDtk**
- An IntGrid layer stores one integer per grid cell (for example a "collision" value). An auto-layer is an IntGrid layer with a tileset and pattern rules that paint tiles automatically. "Pure" auto-layers take their input from a separate IntGrid layer, which lets one IntGrid source drive separate foreground and background tile layers. — [LDtk docs: Auto-layers](https://ldtk.io/docs/general/auto-layers/) (page says "Updated on April 4, 2022"; footer © 2019–2026, so possibly dated) **[single source, official docs]**

**Phaser 4 tilemap rendering (relevant only if you migrate)**
- Phaser 4's new `TilemapGPULayer` "renders an entire tilemap layer as a single quad via a specialized shader". It is limited to orthographic maps, at most 4096×4096 tiles, and a single tileset image. The changelog calls it a superior choice "particularly on mobile platforms". — [Phaser v4.0.0 changelog](https://raw.githubusercontent.com/phaserjs/phaser/HEAD/changelog/v4/4.0/CHANGELOG-v4.0.0.md) **[single source, vendor]**

**Converting OSM data into a stylized grid map**
- The common OSM tile tools (tilemaker, Planetiler, OpenMapTiles) produce vector or raster web-map tiles (.mbtiles/PBF), not game tilemaps. I found no maintained OSM → Tiled/TMX or OSM → LDtk converter. — [OSM wiki: Planetiler](https://wiki.openstreetmap.org/wiki/Planetiler); [OSM wiki: OpenMapTiles](https://wiki.openstreetmap.org/wiki/OpenMapTiles); [tilemaker (GitHub)](https://github.com/geofabrik/tilemaker) **[unverified that no converter exists; negative search result]**
- There is mature prior art for turning OSM into a grid world. Arnis is a free, open-source Rust app that fetches OSM features (roads, buildings and more) for a bounding box through the Overpass API, adds elevation data, and generates Minecraft Java or Bedrock worlds. — [GitHub: louis-e/arnis](https://github.com/louis-e/arnis); [GitHub Blog](https://github.blog/open-source/maintainers/arnis-turns-any-place-on-earth-into-a-minecraft-world); [Tom's Hardware](https://www.tomshardware.com/video-games/pc-gaming/minecraft-tool-lets-you-create-scale-replicas-of-real-world-locations-arnis-uses-geospatial-data-from-openstreetmap-to-generate-minecraft-maps) **[confirmed]**
- **Primary-data check I ran (Overpass API, OSM base timestamp 2026-12-10T07:03Z).** The campus is mapped as OSM way 277804473: `amenity=university`, `name=University of Hyderabad`, `website=https://uohyd.ac.in/`, `wikidata=Q1191166`. Inside that polygon are **326 building ways (only 30 with a `name` tag)**, **352 `highway` ways**, and **13 `natural=water` ways**. These counts cover ways only; buildings mapped as multipolygon relations were not counted. — [Overpass API](https://overpass-api.de/api/interpreter); [OSM way 277804473](https://www.openstreetmap.org/way/277804473) **[single source, primary data]**

**What the ODbL requires (the licence text)**
- Definitions: a **Produced Work** is "a work (such as an image, audiovisual material, text, or sounds) resulting from using the whole or a Substantial part of the Contents". A **Derivative Database** is "a database based upon the Database, and includes any translation, adaptation, arrangement, modification, or any other alteration of the Database or of a Substantial part of the Contents". — [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) **[single source, primary text]**
- §4.3: if you Publicly Use a Produced Work, you must include a notice "reasonably calculated to make any Person that uses, views, accesses, interacts with, or is otherwise exposed to the Produced Work aware" of the source and licence. §4.4 (share-alike): any Derivative Database you Publicly Use must be offered under the ODbL or a compatible licence. Per §4.4(c), a Derivative Database counts as Publicly Used when a Produced Work made from it is Publicly Used. §4.5(b): creating a Produced Work does not by itself create a Derivative Database. §4.6: if you publicly use a Derivative Database, or a Produced Work made from one, you must offer the derivative database or "a file containing all of the alterations… or the method of making the alterations", free of charge if distributed over the internet. — [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) **[single source, primary text]**
- The OSM Legal FAQ says that for a game or artistic map "only the data is covered by the license". A database that combines OSM with other data, or adapts it (for example for routing), is a derivative database that "must be available under the same licence". Software that uses OSM data may be under "any license you like, including proprietary". Licensing questions go to the OSMF Licensing Working Group (legal-questions@osmfoundation.org). — [OSM wiki: Legal FAQ](https://wiki.openstreetmap.org/wiki/Legal_FAQ) **[confirmed together with the ODbL text]**
- An unofficial 2021 community answer about game maps says that if you curate or transform the data you should publish it as ODbL, and that "a few links to download the game's map data from your website would be enough". Raster maps rendered from OSM are Produced Works that need attribution. — [help.openstreetmap.org Q78764](https://help.openstreetmap.org/questions/78764/how-does-the-license-apply-to-my-project-if-i-generate-game-maps-from-osm-data) **[single source, non-official]**

**OSMF attribution guidelines**
- Adopted by the OSMF board on 2021-06-25. Attribution is needed when a Produced Work is used publicly. It must name "OpenStreetMap" and make clear the data is under the ODbL. "© OpenStreetMap contributors" remains acceptable, and restyled maps may say "Map data from OpenStreetMap". Attribution must reach users without them having to interact, and licence details must be reachable (for example via a link or an About menu). — [OSMF Attribution Guidelines](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines) **[confirmed together with the Legal FAQ]**
- **Video games and simulations**: attribution may go on a startup splash screen, in the game view, during gameplay, on the credits page, in the menu, or elsewhere suitable. "Detailed information must be provided in a suitable location" if the first attribution is brief. A splash screen must keep it readable long enough for a typical viewer to take in. For interactive apps, startup attribution "does not need to be presented to the user every time". If OSM data covers only some areas, attribute only where OSM data is used. — [OSMF Attribution Guidelines](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines) **[single source, official]**
- Dissent: OSM contributor imagico argues that the guideline is wrong to say only Produced Works need attribution, because the ODbL also requires notices for other public uses of the database. — [imagico's OSM diary](https://www.openstreetmap.org/user/imagico/diary/397033) **[unverified, search summary]**

**Why tracing Google Maps is not allowed**
- The Google Maps/Google Earth Additional Terms of Service (last modified 27 January 2026), §2 "Prohibited Conduct", forbid users to "copy the content" (except where separately permitted), "mass download or create bulk feeds of the content", "use Google Maps to create or augment any other mapping-related dataset", and "create a new product or service based on Google Maps". Compliance with §2 is a condition of the licence. — [Google Maps/Earth Additional Terms](https://www.google.com/help/terms_maps/) **[single source, primary]**
- OSM's Legal FAQ: "Most maps cannot be used as the base of any data uploaded to OSM", because their licences and terms of use prohibit it. The exceptions are imagery whose owners gave OSM specific permission (Bing and Esri aerial imagery) and out-of-copyright maps. The FAQ advises surveying yourself where possible. — [OSM wiki: Legal FAQ](https://wiki.openstreetmap.org/wiki/Legal_FAQ) **[confirmed together with Google's terms]**

### Inferences
- **Recommended pipeline (P1):**
  1. Run a scripted Overpass query on the campus polygon (way 277804473) for highways, buildings, water, landuse/leisure, barriers and trees.
  2. Convert to GeoJSON.
  3. Project to local metres with an equirectangular projection around the campus centroid (accurate enough at about 5 km scale).
  4. Pick a scale, for example 1 tile (16 px) = 3–4 m, then tune it so that walking time feels right.
  5. Rasterize into an **IntGrid whose values match the existing `SURFACE_TYPES`** (road, path, plaza, trail, grass, field, blocked/water/building). Buffer each road by its highway class.
  6. Snap and simplify (minimum feature size, merge tiny buildings), because pixel-art readability matters more than survey accuracy.
  7. Import into LDtk as the IntGrid base layer and let auto-layer rules paint the pixel-art tiles. Hand-place entities for landmarks (95), NPC spawns, gates and interior doors.
  8. Export JSON and load it at runtime.

  This keeps the "real campus" layout accurate and makes edits a matter of painting, not code.
- **LDtk vs Tiled for this game.** LDtk's IntGrid plus auto-rules maps one-to-one onto the existing surface-type and collision model, which makes it the better fit for terrain. Tiled's worlds map neatly onto the 6 gated sections, and Tiled has the larger loader ecosystem (Phaser built in, Excalibur plugin). Either works with a plain Canvas loader, because both formats are documented JSON. The simplest path is LDtk with one level per section, keeping the current gate/checkpoint objects as entities.
- **Keeping procedural art.** Because all art is generated in code (`PixelArtEngine` already caches each procedural sprite in an offscreen canvas; [project code: `src/game/PixelArtEngine.js` lines 8–41]), add a small build script that renders the procedural tiles into a PNG atlas used only inside the editor. The shipped game can keep generating the tiles at runtime. No image assets need to ship.
- **Colliders from data.** Build collision from the IntGrid at load time by greedily merging blocked cells into rectangles. Surface lookup then becomes an O(1) grid read instead of thousands of rectangle tests. This should cut the roughly 3,400 hand-generated colliders sharply and remove a class of "invisible wall" bugs.
- **ODbL compliance at low cost.** (a) Put a short "Map data © OpenStreetMap contributors (ODbL)" on the title or loading screen, with a full credit and a link to https://www.openstreetmap.org/copyright in About/Credits. (b) Treat the processed map JSON derived from OSM as a probable Derivative Database: keep it in its own folder with an ODbL notice and link to it (or to the conversion script and parameters) from Credits. The game code, procedural art and story can stay under the project's own licence. If in doubt, email the OSMF Licensing Working Group.
- **Ethical data sourcing.** Never trace Google Maps, Google Earth, Street View or the university's own campus map PDF, which is presumably copyrighted. Use OSM plus your own on-campus surveys, photos you took yourself, and memory. Adding missing building names to OSM from first-hand knowledge gives back to the community and improves the game's base data. Bing/Esri imagery permissions apply to editing OSM, not to tracing directly into a private game dataset.

### Gaps
- No maintained OSM → Tiled/LDtk converter was found, and no KAPLAY Tiled/LDtk loader was verified.
- The Google Maps **Platform** (API) terms clause on "no creating content from Google Maps Content" could not be retrieved (page truncated). Only the end-user terms were verified.
- No official OSMF ruling was found on whether a heavily hand-stylized, snapped-to-grid game map still counts as a Derivative Database. The recommendation above is the conservative reading.

---

## 2. Engine choice: stay vanilla, or move to Phaser 3/4, KAPLAY, PixiJS or Excalibur? Costs, benefits and an incremental path

### Takeaway
Stay on vanilla Canvas 2D through P0–P1. The current pain points are authoring, correctness, saves and tests, not missing engine features. Do refactor rendering behind a thin interface so a later swap stays possible: PixiJS as a renderer only, or Phaser 4 if P2 needs a framework with a headless simulation. Phaser 4 (stable since 10 April 2026, now 4.2.x) is the strongest full-framework choice, but its Canvas renderer is deprecated, so the Canvas-2D procedural art would have to become textures. KAPLAY is still in its v4000 alpha and performs worst in the available benchmarks. Excalibur is capable but has a smaller community.

### Cited Findings
- **Phaser 4 status.** v4.0.0 "Caladan" was released on 10 April 2026, "built on a brand-new, highly efficient WebGL renderer". "The Canvas renderer is still available but should be considered deprecated", and almost all new v4 features are WebGL-only. — [Phaser v4.0.0 changelog](https://raw.githubusercontent.com/phaserjs/phaser/HEAD/changelog/v4/4.0/CHANGELOG-v4.0.0.md); release corroborated by [gamedev.net: Phaser 4 released](https://gamedev.net/news/2759-phaser-4-released/) **[confirmed]**
- The Phaser download page lists **v4.2.1 "Giedi", released 9 July 2026**, installable via npm, with a "Create Game App" template that includes Vite. — [phaser.io/download/stable](https://phaser.io/download/stable) **[single source]**. Phaser 4 went through release candidates throughout 2025 (RC5 in Aug 2025 was called production-ready; RC6 Dec 2025; RC7 Mar 2026). — [Phaser RC5 news](https://phaser.io/news/2025/08/phaser-v4-release-candidate-5-is-out) **[unverified, search summary]**
- **Phaser 3 → 4 breaking changes**: pipelines replaced by RenderNodes; FX and masks unified into "Filters" (BitmapMask removed); tint API changes; camera matrix rewrite; textures use GL orientation (Y=0 at the bottom); DynamicTexture/RenderTexture must call `render()`; `Geom.Point` replaced by `Vector2`; Mesh/3D objects removed. A migration guide is provided. — [Phaser v4.0.0 changelog](https://raw.githubusercontent.com/phaserjs/phaser/HEAD/changelog/v4/4.0/CHANGELOG-v4.0.0.md) **[single source, vendor]**
- **Benchmark (sprite stress test, 10,000 moving sprites)**: Babylon.js 56 FPS, PixiJS 47 FPS, Phaser 43 FPS, Kontra 60 FPS (fixed timestep, so not directly comparable), Kaboom/KAPLAY 3 FPS. Hardware: Ryzen 5 4500U, Edge 109 (Edge 109 dates from early 2023, so **probably outdated**). The author warns that Canvas vs WebGL comparisons can be biased and that speed is not everything. — [Shirajuki/js-game-rendering-benchmark](https://github.com/Shirajuki/js-game-rendering-benchmark) **[single source, likely outdated]**
- **Hands-on comparison (16 Feb 2026)**: the same game was built in Phaser, KAPLAY and Excalibur. The author recommends Phaser for stability, performance and mobile (strong on Safari/WebKit, which iOS requires), for its popularity, and for its headless server mode, which helps multiplayer. KAPLAY is the easiest to learn, but its "performance still doesn't come anywhere close" to Phaser. Excalibur has a slightly more concise API and a good debug extension but "not different enough" to justify switching. — [JSLegendDev Substack](https://jslegenddev.substack.com/p/i-tried-3-web-game-frameworks-so) **[single source, independent]**; Phaser's own April 2026 comparison reaches similar conclusions but is a vendor source — [phaser.io news](https://phaser.io/news/2026/04/phaser-vs-kaplay-vs-excalibur-2d-web-game-framework) **[unverified, search summary, vendor]**
- **KAPLAY**: v4000 is still in alpha (Alpha 26 dated 2026-01-20, Alpha 27 later). The v3001 line is the non-breaking stable series. — [KAPLAY v4000 Alpha 26](https://kaplay4000.pages.dev/blog/release-v4000-alpha-26); [KAPLAY @next](https://kaplay4000.pages.dev/next); [Web Game Dev Newsletter #031](https://buttondown.com/webgamedev/archive/issue-031/) **[unverified, search summary]**
- **PixiJS v8**: a major rewrite with WebGPU support and performance gains over v7, with breaking changes and a migration guide. Point releases continued into 8.17+ (2026). PixiJS is a rendering library, not a game framework. — [PixiJS: v8 launches](https://pixijs.com/blog/pixi-v8-launches); [PixiJS 8.17.0](https://pixijs.com/blog/8.17.0); [OpenReplay: JS game engines compared](https://blog.openreplay.com/javascript-game-engines-compared/) **[unverified, search summary]**
- **Excalibur 0.30**: new image renderer with "2x performance of draws". 0.30.1 adds a pixel-ratio API. It has official Tiled and LDtk plugins (see Q1). — [Excalibur 0.30.0 release post](https://excaliburjs.com/blog/excalibur-0-30-0-released); [NuGet Excalibur 0.30.1](https://feed.nuget.org/packages/Excalibur/0.30.1) **[unverified, search summary]**
- **The current stack**: vanilla JS with only one dev dependency (`vite ^5.4.2`), deployed to GitHub Pages by a workflow. Rendering is Canvas 2D with `imageSmoothingEnabled = false`. The procedural art lives in `PixelArtEngine` and is cached in offscreen canvases. [project code: `package.json`; `.github/workflows/deploy.yml`; `src/game/Game.js` line 870; `src/game/PixelArtEngine.js`]

### Inferences
- **Costs of migrating now.** A move to Phaser 4 would mean rewriting the game loop, camera, input (including touch), interiors, UI overlays and collision. It would also mean turning procedural canvases into textures, because Phaser's Canvas renderer is deprecated. On a codebase of about 17k lines with **no tests**, a big-bang migration is the riskiest option and gives the player nothing new in P0–P1.
- **Benefits of migrating** (if P2 or P3 need them): GPU tile layers and sprite batching for many simultaneous players on mobile; mature Tiled loaders; scenes; a large community; and a headless mode that could run the same simulation on a server for authoritative multiplayer. Multiplayer itself is covered by another researcher.
- **Recommended incremental path (a "strangler" approach):**
  1. Extract pure systems (time, quests, discovery, progression, saves, navigation) into modules with no DOM or canvas dependencies, and cover them with tests.
  2. Make maps data-driven (Q1), loaded by a small vanilla loader.
  3. Put a thin `Renderer` interface (drawChunk, drawSprite, drawText, overlay) between game logic and Canvas 2D.
  4. Profile on low-end Android (Q3).
  5. **Decision gate before P2.** If Canvas 2D cannot hold the target frame rate with the planned number of on-screen players and effects, swap the renderer to PixiJS. It is renderer-only, so you keep your own loop and systems, and the procedural canvases can be uploaded as textures. Move to Phaser 4 only if you also want its scene, physics and headless-server stack.
- KAPLAY is not recommended for this project: weak performance evidence and a major version still in alpha. Excalibur is a reasonable TypeScript choice but brings no decisive advantage over Phaser for this game.

### Gaps
- No recent (2025–2026) benchmark was found that measures Canvas 2D against WebGL engines **on low-end Android phones**.
- Bundle sizes, GitHub-star and community metrics, and PixiJS tilemap plugin status were not obtained.
- The 2023 sprite benchmark is likely outdated for Phaser 4, KAPLAY v4000 and PixiJS v8.

---

## 3. Canvas performance practices that matter most, and how to measure FPS and memory on low-end Android

### Takeaway
For this codebase the biggest wins are:
- pre-render static terrain into chunked offscreen canvases;
- render pixel art at a fixed internal resolution, scaled up by **integer** factors, with a devicePixelRatio cap (the current zoom is a non-integer 1.2–3.2 and DPR is ignored);
- cache text and labels;
- keep render and update loops allocation-free;
- build colliders from grid data.

Measure on a real low-end Android phone using `chrome://inspect` remote DevTools, a scripted benchmark route, and frame-time percentiles rather than average FPS.

### Cited Findings
- **MDN "Optimizing canvas"** (last modified 25 Aug 2026) recommends:
  - pre-render repeated drawing on an offscreen canvas;
  - avoid floating-point coordinates (round them);
  - don't scale images in `drawImage` (cache pre-scaled copies);
  - use multiple layered canvases for complex scenes;
  - use CSS for large static backgrounds;
  - scale the canvas with CSS transforms ("have a smaller canvas and scale up rather than a bigger canvas and scale down");
  - use `getContext('2d', { alpha: false })` when transparency isn't needed;
  - scale the backing store by `devicePixelRatio` for sharpness;
  - batch calls; avoid unnecessary state changes; render only screen differences;
  - avoid `shadowBlur`; avoid text rendering where possible;
  - use `requestAnimationFrame`.

  — [MDN: Optimizing canvas](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas) **[single source, authoritative]**
- **MDN "Crisp pixel art look"**: keep the canvas's intrinsic size at the low resolution and enlarge it with CSS `image-rendering: pixelated`. Drawing at non-integer sizes, or with `ctx.scale` by non-integer factors, causes blur. When `devicePixelRatio` is not an integer, "certain pixels may be drawn larger than others". Browser zoom changes DPR. MDN also advises an `aria-label` or fallback content for accessibility. — [MDN: Crisp pixel art look](https://developer.mozilla.org/en-US/docs/Games/Techniques/Crisp_pixel_art_look) **[single source, authoritative]**
- **What the project does today**:
  - `resizeCanvas()` sets `canvas.width/height` to the visual viewport size in CSS pixels, with **no devicePixelRatio handling** anywhere in `src`.
  - World zoom is `Math.max(1.2, Math.min(3.2, innerWidth / desiredVirtualWidth))`, a **non-integer** scale.
  - `imageSmoothingEnabled = false` is set, and some CSS elements use `image-rendering: pixelated`.
  - Render code in `WorldMap.js` contains a few `.filter/.map` calls.
  - Randomness uses `Math.random` throughout (particles, events, fake students).

  [project code: `src/game/Game.js` lines 272–280, 865–870; `src/style.css` lines 149, 409–410; `src/game/WorldMap.js`; `src/game/ParticleSystem.js`]
- **Remote debugging Android**: enable USB debugging on the phone, open `chrome://inspect#devices` in desktop Chrome, then "Inspect" the phone's tab to get a full DevTools instance (its version follows the phone's Chrome). Screencasting lowers frame rates, so turn it off while measuring animation. — [Chrome DevTools: Remote debug Android devices](https://developer.chrome.com/docs/devtools/remote-debugging) **[single source, official]**
- **Memory API**: `performance.measureUserAgentSpecificMemory()` estimates memory for a page including iframes and workers. It requires a **secure context and cross-origin isolation**, is experimental and not Baseline, and should be called periodically to spot leaks. Byte counts aren't comparable across browsers. — [MDN: measureUserAgentSpecificMemory](https://developer.mozilla.org/en-US/docs/Web/API/Performance/measureUserAgentSpecificMemory) (last modified 30 Nov 2025) **[single source]**
- The vendor claims Phaser 4's GPU tile layer has a fixed cost per screen pixel and is preferable "particularly on mobile platforms". — [Phaser v4.0.0 changelog](https://raw.githubusercontent.com/phaserjs/phaser/HEAD/changelog/v4/4.0/CHANGELOG-v4.0.0.md) **[single source, vendor]**

### Inferences
- **Priority 1: a chunked static-layer cache.** Render each section's static ground, roads, water and building exteriors once into 256–512 px chunk canvases. Each frame, blit only the visible chunks, then draw dynamic sprites (player, NPCs, particles) and labels on top. Do the day/night cycle as one full-screen tinted overlay, not by recolouring tiles. Rebuild a chunk only when its content changes.
- **Priority 2: fixed internal resolution with integer scaling.** Draw the world into an offscreen buffer at a fixed low resolution, for example 320–480 px tall, then upscale by an integer factor (`floor(min(viewportW/bufferW, viewportH/bufferH))`), with letterboxing or a slightly larger buffer to fill the screen. Snap the camera to whole buffer pixels. This fixes uneven pixels at non-integer zoom (MDN) and greatly cuts fill cost on high-DPR phones. If you keep full-resolution drawing, set the backing store to `cssSize × min(devicePixelRatio, 2)`; the cap is a heuristic. Also try `{ alpha: false }` on the main context.
- **Priority 3: text.** Labels, emoji and HUD text are expensive on canvas (MDN). Cache each landmark label in a small canvas once, or move HUD text to DOM overlays, which the game already partly uses.
- **Priority 4: allocations.** Remove per-frame `.filter/.map`, object spreads and temporary arrays from `update` and `render`. Pool particles. Reuse query arrays from the spatial hash. The aim is to avoid GC pauses, which show up as p95/p99 frame-time spikes on low-end phones.
- **Priority 5: collision data.** Keep the spatial hash for dynamic objects, but generate static collision from the IntGrid as merged rectangles or direct cell lookups (Q1).
- **Measurement protocol.**
  1. Add a debug overlay (`?debug=1`) that records frame times from `performance.now()` deltas and shows p50/p95/p99 and the share of frames over 33 ms.
  2. Add a deterministic "benchmark route": scripted input that walks the same path through main → east → south, triggers a section transition and an interior, and runs for 60–120 s.
  3. Run it on one or two real low-end Android phones (2–4 GB RAM, budget SoC) through `chrome://inspect`, recording the Performance panel with screencast off.
  4. Take Memory-panel heap snapshots before and after 5–10 section transitions to catch leaked canvases or listeners.
  5. Repeat after 10+ minutes to see thermal throttling.
  6. Log the device, Chrome version, DPR and results in a perf log for each phase, as the handoff QA checklist requires ("Measure frame rate, memory… on representative devices; document actual limits").

  Suggested targets: about 60 fps on desktop, and on low-end Android a stable 30 fps or better with p95 frame time under 33 ms. These are common practice, not sourced.
- `measureUserAgentSpecificMemory` needs COOP/COEP headers. GitHub Pages reportedly cannot set custom headers **[unverified]**, so use it only in a local `vite preview` with headers, and rely on DevTools heap snapshots in the field.

### Gaps
- No authoritative source was fetched for Chrome's frame-rendering-stats overlay or CPU throttling presets.
- No data was found on typical DPR or GPU class of the phones UoH students actually use.
- I could not verify whether GitHub Pages can serve COOP/COEP headers.

---

## 4. Testing a canvas game (unit, Playwright with deterministic seeds, golden images) and save versioning, migration and corrupted-save recovery in localStorage

### Takeaway
Add Vitest for pure systems and content validation. Add Playwright for seeded end-to-end smoke tests and golden screenshots: pin the OS and browser, and drive the 12-minute day/night cycle with `page.clock`. Replace the single v1 save key with an envelope that has a schema version and stepwise migrations, a backup slot, validation, a quarantine slot for corrupt saves, export/import, and explicit handling of `QuotaExceededError` and Safari's 7-day eviction. The handoff QA checklist already asks for "old-save migration, corrupted-save recovery, no silent resets".

### Cited Findings
**Current state of the code**
- There are no tests and no test runner; `package.json` scripts are only dev, build and preview. [project code: `package.json`]
- `SaveSystem` writes `{ version: 1, timestamp, currentSection, player, time, discovery, quests, quizProgress, progression, clubs, social, studentStats, academic, semester }` to the key `uoh_campus_adventure_save_v1`. `loadGame()` returns `JSON.parse(raw)` or **`null` on any parse error**, so a corrupt save silently becomes "no save". There is no migration or validation code. `Game.js` deserializes each subsystem only if its blob is present. [project code: `src/game/SaveSystem.js`; `src/game/Game.js` lines 229–256]
- Same-browser "multiplayer" uses `BroadcastChannel('uoh_campus_multiplayer')`, so several tabs of the game can be open at once. [project code: `src/multiplayer/NetworkManager.js` lines 29–42]

**Playwright and Vitest**
- **Playwright visual comparisons**: the first `toHaveScreenshot()` run saves a baseline once two consecutive screenshots match. Baselines live in a `*-snapshots` folder that should be committed. Default names include browser and platform. "Screenshots differ between browsers and platforms due to different rendering, fonts and more", and "Browser rendering can vary based on the host OS, version, settings, hardware, power source… headless mode". Run tests in the same environment that produced the baselines. Options are `threshold` (default 0.2), `maxDiffPixels` and `stylePath`. `--update-snapshots` refreshes baselines. — [Playwright: Visual comparisons](https://playwright.dev/docs/test-snapshots) **[single source, official]**
- **Playwright Clock**: `page.clock` overrides `Date`, `setTimeout/clearTimeout`, `setInterval/clearInterval`, `requestAnimationFrame/cancelAnimationFrame`, `requestIdleCallback/cancelIdleCallback`, `performance` and `Event.timeStamp`. The methods are `install`, `pauseAt`, `fastForward`, `runFor`, `resume`, `setFixedTime` and `setSystemTime`, and `install` must be called before anything else. — [Playwright: Clock](https://playwright.dev/docs/clock) **[single source, official]**
- **Vitest Browser Mode** (docs for Vitest v5.1.2) runs tests in a real browser. Its providers are Playwright (recommended, parallel), WebdriverIO, and "preview" (simulated events, not for CI). — [Vitest: Browser Mode](https://vitest.dev/guide/browser/) **[single source, official]**

**Browser storage limits**
- Web Storage is capped at 10 MiB, which browsers split as 5 MiB localStorage plus 5 MiB sessionStorage per origin. Exceeding it throws `QuotaExceededError`, which "should be handled by using a try...catch block". `navigator.storage.persist()` asks for persistent storage: Firefox prompts the user, while Chrome and Safari decide automatically from engagement. Eviction is LRU and removes all of an origin's data at once. — [MDN: Storage quotas and eviction criteria](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) (last modified 5 Jan 2026) **[single source, authoritative]**
- **Safari's 7-day rule**: when cross-site tracking prevention is on and an origin has had no user interaction in the last seven days of browser use, its script-created data (localStorage included) is deleted. — [MDN: Storage quotas](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria). WebKit introduced the cap in 2020 and later said home-screen web apps "have their own days of use counter". — [WebKit Bugzilla 209501](https://bugs.webkit.org/show_bug.cgi?id=209501); [Ionic blog (2020)](https://ionic.io/blog/?p=3240); [The Register (2020)](https://www.theregister.com/2020/03/26/apple_relax_were_not_totally/) **[confirmed for the rule; the home-screen details are from 2020–2022 and may be outdated]**

**Save-migration and recovery patterns**
- Store a schema version inside the save and run a chain of small per-version migrations until the save is current, then write it back. **Refuse** saves from a newer schema rather than downgrading them. Wrap every load in try/catch, validate the structure, and fall back to defaults. — [Playgama: corrupted saves, migration and versioning](https://playgama.com/blog/business-faqs/how-to-handle-corrupted-save-files-migration-and-versioning/); [SaveSystemPro docs: version migration](https://decnet-games.github.io/SaveSystemPro-Doc/docs/features/version-migration.html); [Knights of Crystalis devlog (itch.io)](https://itch.io/devlog/1624238/version-1303-released.amp) **[confirmed in substance, game-dev sources, not specifications]**
- Keep at least two alternating save files and don't delete the old one. Write to a temp file and swap. Fall back main → backup → new game. Take a pre-migration snapshot. Deliberately test truncated JSON, missing keys and old-version objects to make sure the game still boots. — [Meta Horizon: save game best practices](https://developers.meta.com/horizon/documentation/unity/ps-save-game-best-practices/); [uhiyama-lab: safe writes, backups and version migration](https://uhiyama-lab.com/en/notes/unity/unity-save-data-versioning-migration/) **[confirmed in substance]**
- One localStorage save library wraps each payload as `{ version, timestamp, data }` and plans compression (for example LZ-string) only if it gets near the roughly 5 MB budget. A browser game's devlog describes a "writer lease" so that only one browser instance writes the primary save. — [zx-kit save docs](https://raw.githubusercontent.com/zrebec/zx-kit/HEAD/docs/save.md); [Knights of Crystalis devlog](https://itch.io/devlog/1624238/version-1303-released.amp) **[single source each]**

### Inferences
- **Test pyramid for this project:**
  1. **Vitest unit tests (node environment)** for TimeSystem (day rollover at a 12-minute day), QuestSystem and DiscoverySystem state machines, progression and XP math, NavigationEngine (surface lookup, collision, A*), the save migrations, and (P1) the map loader (IntGrid → colliders).
  2. **Content-validation tests** over `locations.json`, `npcs.json`, `quests.json`, `quizQuestions.json` and map data:
     - schema checks;
     - every landmark and NPC spawn sits on a walkable cell and can be reached by A* from the spawn point;
     - every gate's target lands on walkable ground and has a return gate;
     - every quest's references (NPC ids, location ids) exist.
  3. **Playwright end-to-end smoke tests**: boot → new game → walk to a landmark through a test hook → save → reload → assert the restored state. Use `page.clock` to fast-forward to night and check that the night canteen opens.
  4. **Golden images**: deterministic scenes (title screen, each section at noon and at night, one interior, the Discovery Book) plus **an atlas snapshot of every procedural sprite**. This is high value for the 2,500-line `PixelArtEngine`, where small code changes silently change art. Run them only in a pinned Linux container in CI and use a small `maxDiffPixels`.
- **Determinism prerequisite.** Add a seedable PRNG (mulberry32 or sfc32), inject it into particles, events, fake-student AI and any random art variation, and expose a `?seed=` parameter plus a `window.__TEST__` hook for tests. Keep `Math.random` only for unique IDs. Without this, golden tests will flake.
- **Save design (schema 2):**
  - **Envelope**: `{ schema: 2, gameVersion, savedAt, data, checksum }`, where checksum is a cheap hash of the data string so truncation is detected.
  - **Keys**: `uoh_save_primary`, `uoh_save_backup` and `uoh_save_quarantine`. Read the legacy `uoh_campus_adventure_save_v1` key once to migrate.
  - **Load**:
    1. Parse and verify the checksum.
    2. If `schema > CURRENT`, refuse with a message ("this save is from a newer version") and never overwrite.
    3. Run migrations step by step (1→2, 2→3, …), each a pure function with a fixture test.
    4. Validate the result and fill defaults for missing fields.
    5. On any failure, try the backup. If that fails too, copy the raw string to quarantine, tell the player, offer "export broken save" for bug reports, and start a new game. No silent resets.
  - **Write**: rotate primary → backup, then write the new primary inside try/catch. On `QuotaExceededError`, drop the cosmetic or cache data and retry, and show a warning if it still fails.
  - **Multi-tab**: elect a single writer tab (BroadcastChannel or the `storage` event) so two open tabs don't clobber each other's autosaves.
  - **Durability**: call `navigator.storage.persist()` after meaningful engagement. Add **Export/Import save** as a file or copyable code, because localStorage can be wiped (Safari's 7-day rule, users clearing site data). Suggest "Add to Home Screen" on iOS.
- The handoff notes say money, energy and CGPA are "not saved", yet `SaveSystem` already writes `studentStats`, `academic` and `semester` blobs. The bug is therefore probably inside those classes' `serialize()`/`deserialize()` or in load order. A round-trip unit test (serialize → deserialize → deep-equal) for each subsystem would catch it.

### Gaps
- I found no specification-level statement on the atomicity of localStorage writes under crashes.
- Safari's current (2026) eviction behaviour for home-screen web apps was not verified beyond 2020–2022 sources.
- The Vitest Browser Mode docs did not say whether it is stable.
- The Playwright version that introduced the Clock API was not confirmed.

---

## 5. Using a real university's name, emblem and building names in a free unofficial game in India: norms, risks, when to seek permission, and how universities have reacted to fan or campus games

### Takeaway
Naming the University of Hyderabad and its buildings to identify the real places, and drawing those buildings in original pixel art, is the low-risk core. Indian copyright law expressly allows drawings of works of architecture. The risk rises sharply if you use the **emblem, logo, seal or official imagery**, monetize, or present the game so that it looks official or endorsed. Indian courts have restrained unofficial use of institutions' names and crests in passing-off cases, while accepting disclaimers as a remedy. Hyderabad's own Osmania University registered its Arts College facade as a trademark in 2025 to stop marketing misuse. Universities abroad have embraced student-built campus recreations (UC Berkeley's Chancellor spoke at the student "Blockeley" Minecraft commencement) while still policing their marks. Get a written no-objection from UoH before any logo use, monetization, use of university channels or depiction of real staff.

### Cited Findings
**UoH and nearby universities**
- No University of Hyderabad brand or logo-usage guideline was found. The only related item was the university unveiling an Institution of Eminence (IoE) logo. — [UoH Herald](https://herald.uohyd.ac.in/?p=17424) **[unverified negative finding]**
- Other Hyderabad institutions do publish rules. IIT Hyderabad has a logo booklet governing logo use — [IITH Logo Booklet](https://iith.ac.in/assets/files/pdf/IITH-Logo-Booklet.pdf). Osmania University says third-party commercial use of its building image for marketing or branding (T-shirts, lockets, souvenirs) is not permitted without prior permission — [Osmania University logo page](https://www.osmania.ac.in/oulogo.php) **[unverified, search summary]**
- **Osmania University trademarked a building facade.** Its DPIIT-funded IPR Chair filed in April 2024 to register the exterior of the Arts College building, because private institutions were using the facade in their marketing. The mark was reported registered on 19 April 2025, the third trademarked building in India after the Taj Mahal Palace Hotel and the Bombay Stock Exchange. — [Telangana Today](https://telanganatoday.com/osmania-universitys-arts-college-set-to-become-indias-third-trademarked-building); [The Hans India](https://www.thehansindia.com/news/cities/hyderabad/arts-college-building-at-osmania-university-receives-trademark-status-965120); [Siasat](https://www.siasat.com/osmania-university-to-trademark-its-arts-college-building-3013774); [Deccan Chronicle](https://deccanchronicle.com/southern-states/telangana/ou-arts-college-is-indias-third-trademarked-landmark-1873936) **[confirmed]**

**Indian law that applies**
- **Drawings of buildings are allowed.** Section 52(1)(s) of the Copyright Act, 1957 treats making or publishing a painting, drawing, engraving or photograph of a work of architecture, or displaying a work of architecture, as non-infringing. Section 52(1)(t) covers sculptures and artistic works permanently situated in a public place. Commentators differ on which sub-clauses are cited for which works. — [S.S. Rana & Co.: Freedom of panorama](https://ssrana.in/articles/freedom-of-panorama/); [iPleaders: freedom of panorama](https://blog.ipleaders.in/doctrine-freedom-panorama-copyright-act/); [SpicyIP (2021)](https://spicyip.com/2021/05/freedom-of-panorama-ananlysing-the-term-permanently-situate-under-the-copyright-act.html); Act text: [India Code PDF](https://www.indiacode.nic.in/bitstream/123456789/1367/1/a195714.pdf) **[confirmed in substance; exact sub-clause wording not checked against the consolidated text]**
- **Passing off of an institution's name (St. Stephen's, 2011).** In *St. Stephen's College v. St. Stephen's College Alumni Association* (Delhi HC, CS(OS) 2364/2011, 28 Sep 2011), the court restrained an unofficial alumni body from using the college's name, crest, logo, motto and domain. It allowed the group to continue as "Association of Old Stephanians" with a **website disclaimer**, which it considered prima facie enough to avoid confusion. — [Nishith Desai Associates](https://nishithdesai.com/research-and-articles/hotline/ip-hotline/ex-students-of-st-stephens-college-may-form-an-alumnus-association-but-may-not-use-name-of-st-stephens-delhi-high-court-5815); [SpicyIP (2011)](https://spicyip.com/2011/10/of-ties-school-ties-and-alumni.html); [TaxGuru](https://taxguru.in/corporate-law/students-st-stephens-college-form-alumnus-association-st-stephens.html) **[confirmed via secondary summaries; full judgment not read]**
- **Princeton (2025).** In *Princeton University v. Vagdevi Educational Society*, a Delhi HC Division Bench barred the respondents from opening new institutions named "Princeton" while the suit is pending. It rejected the argument that different logos defeat passing off. — [SCC Online blog](https://www.scconline.com/blog/post/2025/09/30/del-hc-grants-princeton-relief-trade-mark-infringement-case/); [Chambers](https://chambers.com/articles/the-princeton-trademark-case-reassessing-the-balance-between-international-goodwill-and-domestic-us) **[confirmed]**
- Other Indian cases protect educational and institutional names, for example an interim injunction for the registered "Amity" mark and the Max Mueller Bhavan prior-use ruling. Courts weigh prior use, field of activity and manner of use. — [Mondaq: Max Mueller Bhavan](https://www.mondaq.com/india/trademark/1650492/delhi-high-court-max-mueller-bhavan-has-substantial-reputation-and-is-not-merely-a-building-name) **[unverified, search summary]**

**How universities have reacted to campus games**
- **Endorsement.** UC Berkeley's "Blockeley" (2020) was built by more than 100 students and alumni, recreated about 100 buildings, and hosted a virtual commencement on 16 May 2020 that included remarks from Chancellor Carol Christ, whose avatar appeared on stage. It became a student organization and ran again in 2021. Berkeley News and the Berkeley Library covered it positively. — [Berkeley News (2020)](https://news.berkeley.edu/2020/05/16/watch-blockeley-uc-berkeleys-online-minecraft-commencement); [UC Berkeley Library: Fiat Blocks](https://www.lib.berkeley.edu/about/news/fiat-blocks); [KQED](https://kqed.org/arts/13879036/for-graduation-cal-students-build-blockeley-university-campus-in-minecraft); [Berkeley News (2021)](https://news.berkeley.edu/2021/05/07/blockeleys-back-with-an-1893-campus-and-a-bancroft-library-archive/) **[confirmed]**
- MIT, RIT and Boston University all featured student Minecraft recreations of their campuses on official university sites. — [MIT Facts: MIT Minecraft](https://facts.mit.edu/surprise/mit-minecraft/); [RIT News](https://www.rit.edu/news/rit-students-alumni-rebuild-campus-using-minecraft); [BU Today](https://www.bu.edu/articles/2020/minecraft-national-commencement-bu-campus) **[confirmed]**
- In India, IITs ran **official** virtual and VR convocations rather than endorsing fan builds: IIT Bombay gave avatars to 2,000+ graduates in 2020, and IIT Madras used mixed reality. No Indian campus Minecraft or fan-game example was found. — [The Quint](https://www.thequint.com/amp/story/news/education/iit-bombay-beats-covid-with-virtual-convocation-vr-campus-tour); [IIT Madras ACR](https://acr.iitm.ac.in/iitm_news_repository/real-and-virtual-blend-in-iit-convocation-ceremonies) **[confirmed]**
- **Objection.** The University of Wisconsin threatened legal action against the unofficial "College Cards" card game; its trademark office said it "was illegally using the university's name and marks". UCLA sent a 2009 cease-and-desist to a critic's website over "UCLA". US colleges routinely send such letters about logos and mascots. — [Badger Herald](https://badgerherald.com/?p=225357); [FIRE](https://www.thefire.org/nine-years-later-ucla-complains-again-about-online-critic); [NFHS](https://nfhs.org/stories/trademark-issues-with-use-of-college-names-logos-mascots) **[unverified individually, search summaries; no video-game-specific university objection found]**

### Inferences
- **Risk ladder:**
  - **Low:** factual references to the university, its location and building names; original pixel-art depictions of buildings; positive and respectful tone; free and non-commercial; clear disclaimer.
  - **Medium:** "UOH" or "University of Hyderabad" as the **leading words of the game's title or branding**, or the university's official colours and typography on the title screen. These raise the chance players assume it is official (the passing-off concern in St. Stephen's and Princeton).
  - **High:** the official emblem, logo or seal; official photographs or the official campus map; claiming partnership; ads, in-app purchases, sponsorship or merchandise; content that could embarrass the university (for example party or alcohol framing at named real venues); depicting real staff.
- **When to ask UoH for permission** (written, ideally an NOC from the Public Relations Office or the Registrar):
  1. before using any emblem, logo, seal, official photos or the campus map PDF;
  2. before any monetization, sponsorship or merchandise;
  3. before promoting through official university channels, clubs or events, or naming the game in a way that implies official status;
  4. before featuring any real, identifiable staff or students;
  5. before connecting to real university data (timetables, notices).

  Offer a review build, the disclaimer text and a takedown contact. Approaching early also opens a path to official support, which Berkeley shows is possible.
- Practical branding: make the title read as a fan tribute, for example "Campus Adventure: a fan-made tribute to the University of Hyderabad campus". Do not use the crest, and draw the main gate and buildings in your own pixel art.
- **Ethics beyond law:** avoid trivializing sites linked to real tragedies or protests. Keep the night canteen and party content light and non-alcoholic. Don't map restricted or sensitive areas (labs, security posts, hostels' private interiors) in detail. Present the "16 fake students" and campus feed as clearly fictional.

### Gaps
- Whether the University of Hyderabad holds registered trademarks in its name or emblem (IP India search not run).
- Whether a free, non-commercial game counts as use "in the course of trade" under the Trade Marks Act, 1999 (§29). I could not search this; the shared web-search budget ran out.
- Whether the Emblems and Names (Prevention of Improper Use) Act, 1950 or the University of Hyderabad Act, 1974 restricts use of the university's name or emblem. Not verified; the search budget ran out.
- No Indian university response to a student-made campus video game was found.

---

## 6. Depicting real living people (faculty): consent, privacy, personality rights and defamation; and what the DPDP Act 2023 means if the game stores personal data

### Takeaway
Don't put identifiable real faculty, staff or students in the game without written consent. Use fictional composite characters instead. Indian law protects private life (R. Rajagopal: publishing about someone's private matters without consent, "whether laudatory or critical", can attract damages), 2025 Delhi HC orders protect name and likeness, and defamation is both civil and criminal (BNS §356, up to 2 years). Today all game data stays in the player's own browser, so the DPDP Act very likely imposes no duties on the developer. Any P2 server, chat, accounts, leaderboards or analytics would make the operator a Data Fiduciary. Core obligations apply from 13 May 2027, and any user under 18 would need verifiable parental consent.

### Cited Findings
**Privacy and personality rights**
- *R. Rajagopal v. State of Tamil Nadu* (Supreme Court, 7 Oct 1994): the right to privacy is implicit in Article 21. On personal matters, "none can publish anything concerning the above matters without his consent—whether truthful or otherwise and whether laudatory or critical", and doing so exposes the publisher to damages. Material drawn from public records is an exception. — [Columbia Global Freedom of Expression](https://globalfreedomofexpression.columbia.edu/cases/r-rajagopal-v-state-of-t-n); [Indian Kanoon](https://future.indiankanoon.org/doc/501107); [Supreme Court digital report](https://digiscr.sci.gov.in/admin/judgement_file/judgement_pdf/1994/Supp.%20(4)/Part%20I/S_1994_353-377_1702288271.pdf) **[confirmed]**
- No statute codifies personality rights in India. Courts protect them through constitutional, statutory and judge-made law. In 2025 the Delhi High Court issued orders protecting name, image, likeness, voice and signature from unauthorized use (Sadhguru, Abhishek Bachchan, Raj Shamani, R. Madhavan; several aimed at AI deepfakes). These are mostly interim or ex parte orders about celebrities. — [Nyaaya (Oct 2025)](https://nyaaya.org/nyaaya-weekly/protecting-celebrity-identity-personality-rights-in-india/); [SCC Online: Raj Shamani](https://www.scconline.com/blog/post/2025/11/22/delhi-hc-protects-raj-shamanis-personality-rights/); [Chambers: Bachchan cases](https://chambers.com/articles/personality-rights-and-the-bachchan-cases-a-new-chapter-in-indian-jurisprudence); [Mondaq: Sadhguru](https://www.mondaq.com/india/ip/1643398/the-delhi-high-court-steps-in-to-protect-sadhguru-jagadish-vasudevs-personality-rights); [Hogan Lovells tracker: Madhavan](https://digital-client-solutions.hoganlovells.com/resources/ai-litigation-case-law-tracker/case/ranganathan-madhavan-v-g-filmz-studioz) **[confirmed]**

**Defamation**
- Bharatiya Nyaya Sanhita §356 replaced IPC §499 from 1 July 2024. Criminal defamation is punishable by simple imprisonment of up to two years, a fine, both, or community service, and the section has ten exceptions. Defamation also supports a civil claim for damages. — [Devgan: BNS §356](https://devgan.in/bns/section/356/); [Nishith Desai: BNS review](https://www.nishithdesai.com/research-and-articles/hotline/dispute-resolution-hotline/navigating-through-criminal-law-reforms-part-i-review-of-bharatiya-nyaya-sanhita-2023-13888); [LegalServiceIndia](https://www.legalserviceindia.com/Legal-Articles/defamation-under-bhartiya-nyaya-sanhita/) **[confirmed]**. A September 2025 editorial reports judicial debate about whether §356 is still needed, in a case involving a JNU professor. — [Drishti IAS](https://www.drishtiias.com/daily-updates/daily-news-editorials/time-to-reform-defamation-laws-in-india/print_manually) **[single source]**

**Real names in the project**
- 3 of the 14 NPC records carry academic titles (Prof./Dr./Dean-type). `AcademicSystem` lists named course professors, for example "Dr. Ananya Sen" for MGT202. I could not tell whether any of these are real people and did not search their names, to protect privacy. [project code: `src/data/npcs.json`; `src/studentlife/AcademicSystem.js` line 39]

**DPDP Act 2023 and DPDP Rules 2025**
- **Scope.** The Act covers digital personal data processed in India (collected online, or collected offline and digitised). A Data Fiduciary is whoever determines the purpose and means of processing. A **child is anyone under 18**, and verifiable parent or guardian consent is required before processing a child's data. Data Principals have rights to information, correction and erasure, nomination and grievance redress. Penalties reach **₹250 crore** for security failures leading to breaches and **₹200 crore** for breaching obligations about children. — [PRS Legislative Research](https://prsindia.org/billtrack/digital-personal-data-protection-bill-2023) **[single source, reputable]**
- **DPDP Rules 2025 timeline.** The Rules were notified by Gazette dated 13 Nov 2025 (some reports say 14 Nov). Board provisions (Rules 1, 2, 17–21) applied immediately. Consent-manager rules (Rule 4) apply from **13 Nov 2026**. Most fiduciary obligations, including notice, security (Rule 6), breach reporting, retention and erasure, and verifiable parental consent (Rule 10), apply from **13 May 2027** (Mondaq gives 12 May 2027). — [Bar & Bench](https://www.barandbench.com/view-point/meity-notifies-final-digital-personal-data-protection-rules-2025); [Storyboard18](https://www.storyboard18.com/amp/digital/breaking-govt-notifies-final-dpdp-rules-sets-staggered-rollout-with-key-obligations-for-data-fiduciaries-84201.htm); [Mondaq/AZB](https://webiis08.mondaq.com/india/data-protection/1706878/indias-digital-personal-data-protection-act-phased-rollout-and-key-compliance-milestones) **[confirmed; check the one-day date discrepancy against the Gazette]**
- **Other duties.** Breaches must be reported within 72 hours. Rule 8(3) requires keeping personal data, traffic data and processing logs for at least one year for the purposes in the Seventh Schedule, then erasing them. The Act and Rules restrict tracking and behavioural monitoring of children, with limited exceptions. — [Bar & Bench](https://www.barandbench.com/view-point/meity-notifies-final-digital-personal-data-protection-rules-2025) **[single source]**
- **What the game sends today.** It has no analytics and no server. Its only network traffic is the Google Fonts stylesheet and font files (`fonts.googleapis.com` and `fonts.gstatic.com` for Press Start 2P, Space Grotesk and Inter). "Multiplayer" is a `BroadcastChannel` inside one browser. [project code: `index.html` lines 9–11; `src/multiplayer/NetworkManager.js`]

### Inferences
- **Real people.** Fictionalize everyone: invented names, no recognizable likeness or catchphrases, and generic roles such as "Ecology professor". Write a "characters are fictional" line into the disclaimer.
  - If you want to honour a real person (for example a retired founder figure on a plaque), stick to **public-record, respectful, factual** content (the R. Rajagopal public-records exception), and still ask the person or their family where you can.
  - For any living staff or student who agrees to appear, get **written consent** that covers name, likeness, dialogue and the right to withdraw. Never put them in negative, comic or romantic storylines.
  - Add a contact for takedown requests.
- **DPDP today.** The developer probably isn't processing anyone's personal data. Saves stay in localStorage on the player's device and are never sent to the developer. This is an inference, not legal advice; the Act's personal/domestic-use exemption and its application to purely client-side storage were not verified.
  - Even now, don't ask players for real names, roll numbers, phone numbers or photos. Use nicknames.
  - Self-hosting the fonts removes the one third-party request (Google receiving visitors' IP addresses). A 2022 German court ruling found remote Google Fonts embedding breached the GDPR **[unverified here; EU law, not Indian]**.
- **DPDP once P2 adds a server, chat, accounts, leaderboards or analytics.** The operator, even an individual, becomes a Data Fiduciary. Build privacy in from the start:
  - minimal data (anonymous session IDs, an optional display name);
  - a plain-language notice and consent screen;
  - an age gate. If under-18 players are allowed, either get verifiable parental consent or limit minors to data-free modes (no free-text chat, preset emotes only, no tracking);
  - retention and deletion rules, a breach-response plan (72 h), and a grievance contact.

  Plan to comply before launch, and no later than 13 May 2027. Real-time chat may also bring IT Act intermediary rules into play (not researched).

### Gaps
- No Indian case was found on depicting real non-celebrity persons in video games.
- No source was found on how DPDP treats data that never leaves the user's device. The Act's §3 exemptions (personal/domestic purpose; data made public by the person) were not verified in a fetched source.
- IT Rules 2021 intermediary duties for in-game chat were not researched.

---

## 7. Font and asset licences, avoiding Pokémon trade dress, and wording an "unofficial, not affiliated" disclaimer

### Takeaway
Press Start 2P is under the OFL 1.1 and is fine to use. If you self-host or bundle it, ship its copyright notice and licence text (for example in Credits/About plus a `licenses/` folder), and don't distribute a modified or subsetted version under the reserved name "Press Start 2P". The bigger risk is imitation. Code comments call the art, audio and UI "Pokémon FireRed GBA-style", the Discovery Book "Pokédex-style", and the title screen "peteroravec.com style", and the build publishes these sources through source maps. Nintendo routinely takes down Pokémon fan games, and US courts have found look-and-feel clones infringing. Keep only the generic retro genre, compose original jingles, rename franchise terms, and redesign anything copied from the third-party site. Use a short and a long disclaimer modelled on Minecraft's "NOT AN OFFICIAL…" wording and on the St. Stephen's ruling.

### Cited Findings
**Fonts**
- Press Start 2P was designed by Cody "CodeMan38" Boisclair. It is licensed under the **SIL Open Font License 1.1**, its Reserved Font Name is "Press Start 2P", and it was added to Google Fonts in 2012. — [Google Fonts: Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P/about); [Fontsource](https://fontsource.org/fonts/press-start-2p/about); [Font Alternatives](https://fontalternatives.com/fonts/press-start-2p/) **[confirmed]**
- What the OFL FAQ says:
  - Software, including games, may bundle OFL fonts and may even be sold (FAQ 1.4), but the fonts may not be sold on their own (1.6).
  - For a bundled app, "At a minimum you must include the copyright statement, the license notice and the license text" (1.20). An About box is suggested.
  - Loading the font as a webfont through CSS `@font-face` is recommended (2.1), and webfont delivery is not "embedding" (2.10).
  - **Subsetting a webfont counts as modification** and normally rules out using the Reserved Font Name (2.6).
  - Rendered output such as images, logos and screenshots needs no licence or credit (1.1, 1.1.2).

  — [OFL FAQ](https://openfontlicense.org/ofl-faq/) **[single source, official]**
- The game loads Press Start 2P, Space Grotesk and Inter from the Google Fonts CDN. [project code: `index.html` line 11]

**Pokémon and look-and-feel imitation**
- Nintendo's lawyers sent takedown notices to *Pokémon Uranium*, a free fan RPG downloaded over 1.5 million times, in August 2016; the developers pulled the downloads. — [Game Informer (2016)](https://gameinformer.com/b/news/archive/2016/08/14/fan-game-pok-233-mon-uranium-gets-takedown-notices-from-nintendo); [GameSpot](https://www.gamespot.com/articles/impressive-fan-made-pokemon-rpg-released-after-9-y/1100-6442564/) **[confirmed]**
- Nintendo has also had hundreds of fan games removed from Game Jolt, both in 2016 and in December 2020. Sources disagree on the 2020 count (379 vs. more than 500). — [Wikipedia: Nintendo and fan games](https://en.wikipedia.org/wiki/Nintendo_and_fan_games); [Twinfinite](https://twinfinite.net/news/nintendo-dmca-500-fan-games/) **[confirmed that takedowns happened; the count conflicts]**
- *Tetris Holding v. Xio Interactive* (D.N.J., 30 May 2012): a clone that copied Tetris's look and feel infringed both copyright and trade dress. The court rejected the defence that only unprotected functional elements had been copied, and a permanent injunction followed in 2013. This is US law, cited here only as an analogy. — [Loeb & Loeb](https://www.loeb.com/en/insights/publications/2012/06/tetris-holding-llc-v-xio-interactive-inc); [Proskauer New Media & Technology Law blog](https://newmedialaw.proskauer.com/2012/06/19/videogame-app-developer-breaks-the-rules-on-copyright-infringement/); [IPWatchdog (2013)](https://ipwatchdog.com/2013/02/12/tetris-gets-permanent-injunction-against-xio/) **[confirmed]**

**References in this project's code**
- Comments include "16-Bit Pokémon FireRed GBA-Style Chiptune Audio Synthesizer", "Iconic FireRed 4-Note Discovery / Item Fanfare", "Classic FireRed / NES A-button Select Blip", "Pokémon FireRed Pokédex-Style Campus Discovery Book", and many "peteroravec.com style" notes. Those notes cover the preloader, the "Play Box", the custom pixel glove cursor, the modal frames and the vehicle traffic system. — [project code: `src/game/AudioSynth.js` lines 2, 59, 155; `src/ui/DiscoveryBookUI.js` line 4; `src/style.css` lines 3–25, 101, 176, 823–969; `index.html` lines 22, 35; `src/game/PixelArtEngine.js` line 2281]
- The Vite config sets `build.sourcemap: true`, which per the Vite docs creates a separate sourcemap file, so the original sources and their comments are published with the deployed site. `'hidden'` generates maps without the reference comment; the default is `false`. — [project code: `vite.config.js`]; [Vite: build options](https://vite.dev/config/build-options) **[single source, official]**

**Disclaimer models**
- Minecraft's usage guidelines ask for a disclaimer "similar to" "NOT AN OFFICIAL MINECRAFT [PRODUCT/SERVICE/EVENT/etc.]. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT". Minecraft's EULA lets people build tools and services "as long as they do not seem official or approved by us, such as by using our logos". — [ConductAtlas summary of Minecraft Usage Guidelines](https://conductatlas.com/platform/minecraft/minecraft-usage-guidelines/mandatory-not-official-disclaimer-requirement/); [Minecraft Usage Guidelines](https://www.minecraft.net/en-us/usage-guidelines) (direct fetch failed with a certificate error); [Minecraft EULA](https://minecraft.net/eula) **[unverified exact current wording]**
- The St. Stephen's court accepted a disclaimer, together with a distinguishable name and no crest or logo, as enough to avoid confusion (see Q5). — [Nishith Desai Associates](https://nishithdesai.com/research-and-articles/hotline/ip-hotline/ex-students-of-st-stephens-college-may-form-an-alumnus-association-but-may-not-use-name-of-st-stephens-delhi-high-court-5815) **[confirmed via secondary summaries]**

### Inferences
- **Fonts.** Self-host Press Start 2P, and Space Grotesk and Inter if kept, for offline/PWA use and to drop the third-party request. Use **unmodified** font files, or rename a subset, because subsetting counts as modification under the OFL. Put each font's copyright line and OFL text in `licenses/` and show them in an in-game Credits screen. The OFL status of Space Grotesk and Inter was not verified here.
- **Audio.** If the "FireRed 4-note fanfare" or any jingle reproduces a Pokémon melody note for note, it copies a musical work even though it is synthesized. Replace it with an original motif; chiptune timbres themselves are generic.
- **Trade dress hygiene.**
  - No Pokémon or Nintendo names anywhere players can see them ("Pokédex", "Poké", "FireRed", "Game Boy").
  - No recreation of FireRed's specific UI chrome: dialogue-box borders, menu layouts, the Pokédex screen layout, battle-style transitions, or sprites traced from FireRed.
  - Describe the style publicly as "16-bit-era-inspired pixel art".
  - Remove the "Pokémon FireRed" and "peteroravec.com style" phrasing from comments, or at least stop publishing source maps (`sourcemap: 'hidden'` or `false`). Published comments that state an intent to imitate could be used as evidence of intent in a dispute.
  - Redesign the preloader, play box, cursor and modal frames so they are clearly original. If any graphics or CSS were copied from the third-party website, replace them or get the owner's written permission. Inspiration is fine; copying expression is not.
- **Short disclaimer** for the title or loading screen footer, the README and store or social posts:
  > *Unofficial, non-commercial fan game. Not affiliated with, endorsed by, or sponsored by the University of Hyderabad.*
- **Long disclaimer** for About/Credits:
  > *[Game title] is an unofficial, non-commercial fan project created by [students/alumni]. It is not affiliated with, endorsed by, sponsored by, or approved by the University of Hyderabad. The name "University of Hyderabad" and the names of campus buildings and places are used only to identify the real campus that inspired this game. All buildings are original pixel-art interpretations; no official logos, emblems or photographs are used. All characters, students and staff in the game are fictional; any resemblance to real persons is unintended [except where credited with permission]. Map data © OpenStreetMap contributors, available under the Open Database License (openstreetmap.org/copyright) [if OSM data is used]. Fonts: Press Start 2P © 2012 The Press Start 2P Project Authors, SIL Open Font License 1.1 [plus other fonts]. To report an error or request removal of content, contact [email].*

  Do **not** name Pokémon or Nintendo in the disclaimer; that would only underline an association. Add Telugu and Hindi versions if you localize.

### Gaps
- The exact current Minecraft disclaimer wording was not fetched directly (certificate error).
- peteroravec.com could not be fetched (certificate error), so I couldn't check its licence terms or how closely the game's UI copies it.
- The Pokémon Company's written policy on fan games was not retrieved.
- The licences of Space Grotesk and Inter were not checked.

---

## 8. Staged technical plan aligned with the handoff phases

### Takeaway
- **P0 (handoff phases 0–2):** build the safety net before adding features: tests and a seeded RNG, save schema 2 with migration and recovery, legal hygiene (disclaimer, credits, removing franchise and third-party imitation, auditing real names), the top performance fixes with a device baseline, and a JSON snapshot of the current map.
- **P1 (phases 3–4, and 5):** move the world to a data-driven LDtk/Tiled pipeline seeded from OSM, with content-validation tests.
- **P2 (phases 5–9):** design privacy in before any server, re-check the engine choice against device profiling, and get UoH's written no-objection before public social features.
- **P3 (phase 10):** cosmetics with no university or franchise marks; get permission before any monetization.

### Cited Findings
- The handoff's MASTER_PROMPT lists phases 0 (audit/baseline), 1 (UX foundation), 2 (buildings), 3 (student life), 4 (phone), 5 (NPC relationships/clubs/reputation), 6 (activities/events/semester), 7 (multiplayer foundation), 8 (social/moderation/chat), 9 (multiplayer events/load testing) and 10 (optional cosmetics). It asks for "a persistent fictional student profile" and a "fictional campus feed initially". [project file: `UOH_RPG_Developer_Handoff.zip` → `03_Instructions/MASTER_PROMPT.md`]
- The handoff QA checklist requires:
  - "Save/load inside and outside, old-save migration, corrupted-save recovery, no silent resets";
  - "Measure frame rate, memory, network traffic and server load on representative devices; document actual limits";
  - "Verify asset licenses and remove secrets before distribution";
  - server-side rejection of forged rewards;
  - chat moderation.

  [project file: `UOH_RPG_Developer_Handoff.zip` → `03_Instructions/QA_CHECKLIST.md`]
- Key external dates and constraints:
  - Phaser 4 has been stable since 10 April 2026, with its Canvas renderer deprecated — [Phaser v4.0.0 changelog](https://raw.githubusercontent.com/phaserjs/phaser/HEAD/changelog/v4/4.0/CHANGELOG-v4.0.0.md).
  - Most DPDP obligations apply from 13 May 2027 — [Bar & Bench](https://www.barandbench.com/view-point/meity-notifies-final-digital-personal-data-protection-rules-2025).
  - Safari may evict localStorage after 7 days without interaction — [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria).
  - OSM attribution for games may sit on a splash screen, credits or menu — [OSMF Attribution Guidelines](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines).
  - Playwright baselines must be generated in the same environment the tests run in — [Playwright docs](https://playwright.dev/docs/test-snapshots).

### Inferences
**P0: stability, UX, buildings, save/load (handoff phases 0–2)**
1. **Test harness.** Add Vitest and Playwright as dev dependencies and run both in the existing GitHub Actions workflow before the Pages deploy. Write unit tests for TimeSystem, QuestSystem, DiscoverySystem, NavigationEngine and each subsystem's serialize/deserialize round trip. Add one Playwright smoke test (boot → new game → move → save → reload → same state).
2. **Determinism.** Add a seedable PRNG plus `?seed=` and `window.__TEST__` hooks. Add golden screenshots of the title screen, one section at noon and at night, one interior, and the procedural sprite atlas, generated and compared in a pinned Linux container.
3. **Save schema 2.** Envelope plus checksum; migration from the v1 key; primary/backup/quarantine keys; refuse saves with a newer schema; handle `QuotaExceededError`; single writer tab; `navigator.storage.persist()`; Export/Import save. Commit v1 fixture saves from the current build and test migrations against them. Fix the money/energy/CGPA persistence bug through round-trip tests.
4. **Legal hygiene.**
   - Short disclaimer on the title screen and long disclaimer plus Credits in About (fonts, and OSM if used).
   - Rename player-facing "Pokédex"/FireRed terms, replace any Pokémon-derived jingles, and redesign UI elements copied from the third-party site.
   - Set `build.sourcemap` to `'hidden'` or `false`.
   - Audit NPC and professor names: fictionalize them, or get written consent.
   - Self-host the fonts with their OFL texts.
5. **Performance quick wins.** Integer zoom and a fixed internal buffer; a DPR cap; cached static chunks; cached label text; allocation-free loops. Add the debug frame-time overlay and the benchmark route, and record a baseline on at least one low-end Android phone via `chrome://inspect`.
6. **Map snapshot.** Add a script that dumps today's `worldData.js` sections and the runtime colliders to JSON and commit it as a reference fixture, so the P1 pipeline can be checked for parity.

**P1: student-life loop and phone (phases 3–4, and 5)**
1. **Map pipeline pilot on the "main" section.**
   - Overpass query on way 277804473 → GeoJSON → IntGrid using the existing surface types.
   - Hand-stylize in LDtk (auto-layer rules; entities for landmarks, NPCs, gates and doors) using an editor-only PNG atlas exported from `PixelArtEngine`.
   - Runtime loader in vanilla JS; colliders built by rectangle merging.
   - Parity check against the P0 snapshot. Extend to all six sections once it works.
2. **ODbL.** Add attribution on the title/loading screen and in Credits. Publish the processed map JSON, or the conversion script plus parameters, under the ODbL and link it from Credits. Contribute surveyed building names back to OSM.
3. **Content-validation tests**: reachability of all 95 landmarks, gate pairs, quest references, and spawn points not inside walls.
4. **Save schema 3** for semester, attendance, phone and schedule state, with migration tests.

**P2: social, events, multiplayer (phases 5–9)**
1. **Privacy by design** before any backend: minimal data, notice and consent, an age gate, a policy for minors (no free-text chat, or parental consent), retention and deletion, a 72 h breach plan, and a grievance contact. Target DPDP readiness before 13 May 2027.
2. **Engine decision gate.** Profile the planned player counts and effects on low-end Android. If Canvas 2D can't hold its targets, swap the renderer to PixiJS behind the P0/P1 renderer interface. Choose Phaser 4 only if its scene and headless-server stack is wanted for authoritative multiplayer.
3. **University permission.** Get a written NOC from UoH (PRO or Registrar) before public multiplayer events, club integrations, or promotion through university channels.

**P3: cosmetics (phase 10)**
1. Data-driven cosmetics with save migrations for the inventory.
2. No university crest or logo on cosmetics, since that is merchandise-like use.
3. No outfits or items copied from Pokémon or other franchises.
4. Any monetization or sponsorship requires written university permission first, plus a fresh legal and privacy review.

### Gaps
- The P0–P3 to phase-number mapping is my interpretation; the coordinator's P0–P3 labels do not appear in the handoff zip, which uses phases 0–10.
- Effort estimates were not researched.
- Target device models for the performance baseline still need to be chosen with the team.
