# UoH campus game: style guide

_First draft, 2026-12-14. Step 1 of [3d-prototype-plan.md](3d-prototype-plan.md). Every colour and number the 3D game uses lives in `campus/src/look.js`; this guide says why they are what they are. Change the guide first, then `look.js`._

## The idea in one line

**A clear Deccan winter morning on a red-earth campus:** cream and grey buildings among olive neem canopies, dusty laterite paths, granite underfoot, a dry pale-blue sky with warm haze at the horizon.

It must read as *UoH*, not as a generic green campus and not as Stanford Simulator. Where the two would look alike (soft two-tone light, flat colour), the colours, the earth and the buildings make the difference.

## Sources

Visual reference only: nothing below is traced or imported, and no photo ships with the game.

- Wikimedia Commons, [Category:University of Hyderabad](https://commons.wikimedia.org/wiki/Category:University_of_Hyderabad), looked at on 2026-12-14. In particular the photos of the School of Social Sciences, the IGM Library, the DST Auditorium, the DCIS AI Lab entrance, and "Trees Along a Campus Road".
- The research notes (`research_notes/.../uoh_student_life_nature_culture.md`): Deccan rock formations, two perennial and three seasonal lakes, neem, cluster fig and gum arabic trees, scrub, peacocks.
- Wikidata names the campus architect as Walter Ferner.

**Still needed:** students and staff who know the campus. The checklist at the end lists what to ask them. Photos people take for the project themselves are better than anything above.

## Buildings

What the photos show: plain reinforced-concrete buildings from the 1980s onward. Painted frames (columns, slabs, parapets) in cream or white, with infill panels that are either a khaki-ochre plaster or rough grey granite cladding. Flat roofs with parapets, often curved or arched at the top. Deep window recesses with grilles. Big round arches at entrances (IGM Library, DCIS). An occasional maroon band. Nothing is glassy or shiny.

| Role | Colour | From |
|---|---|---|
| Cream plaster (most common wall) | `#e6dcc4` | School of Social Sciences frame |
| White plaster | `#e9ebe8` | IGM Library, DCIS |
| Khaki infill | `#c8b78c` | School of Social Sciences panels |
| Granite cladding | `#9a9790` | DST Auditorium, IGM Library panels |
| Trim, parapet bands | `#f0eadb` | painted cornices and slab edges |
| Accent band (rare) | `#8e3d36` | DCIS maroon roof band |
| Base course (grime and splash at the foot of walls) | `#a49480` | every photo: red dust on the lower wall |
| Flat roof | `#b3ada2` | weathered concrete |
| Window | `#4e555c` | deep, dark recesses behind grilles; not reflective |

Each building gets **one** wall family, chosen per building and stable across reloads: cream 45%, white 20%, khaki 20%, granite 15%, each with a little lightness variation. Landmarks (step 3) can be more specific.

## Ground

The campus is mostly not lawn. It is dry scrub on red-brown laterite with granite outcrops, and the lawns are patchy.

| Role | Colour | Notes |
|---|---|---|
| Base ground (scrub earth) | `#a89d6e` | olive-tan: dry grass over dusty earth. A first try with the bare-earth tan of the photo (`#b49d74`) read as desert once the whole campus was covered in it |
| Red-earth patches | `rgba(152, 80, 48, 0.20)`, `rgba(150, 82, 52, 0.14)` | large soft patches (25–115 m) painted on the bare ground only, under lawns and roads: laterite showing through |
| Dry-grass and dust patches | `rgba(104, 118, 58, 0.14)`, `rgba(196, 176, 130, 0.10)` | |
| Lawn (grass) | `#8f9c5a` | olive, never emerald |
| Park, garden | `#839654` | |
| Wood, scrub | `#6f7c48` | |
| Pitch | `#97a35e` | |
| Paving, parking | `#c6bba8` | grey-tan concrete |
| Road (asphalt) | `#76736e` | |
| Footpath (red earth, brick) | `#b07a58` | the laterite paths under the trees |
| Steps | `#c5bba9` | |
| Lake bed (ground under the water) | `#6e6c4c` | wet mud; shows only where a bank rises above the water |
| Water (water.js surface) | `#3c5a42` deep, `#58744f` shallow | still olive-green water, the sky in it at a glancing angle (the owner's reference photos of Buffalo Lake, 2024); no bank reflections, at the owner's request |

## Trees

Twelve common trees of the Deccan, each with its own habit, grown in code (`campus/src/species.js`): neem, rain tree, gulmohar, copper pod, amaltas, banyan, peepal, ashoka, eucalyptus, wild date palm, babul and mango. No conifers grow here. Which kind stands where is the game's guess, not a survey: each road is mostly planted with one kind, eucalyptus comes in plantations, babul and palms on dry ground, and the wide trees only where they have room.

Close to the player every tree is a full model (up to about 3,000 triangles). Beyond that it is a card with a picture of the same model from the right side (`campus/src/impostors.js`), lit by the same sun, so groves keep their true shapes in the distance.

**Real trees first, then dense forest (2026-12-30).** About 78,000 trees stand where the canopy height map of Meta and the World Resources Institute (CC BY 4.0) has a tree top, at about its height (`tools/map3d/fetch-canopy.mjs` writes `campus/public/data/uoh_trees.bin`; `campus/src/treemap.js` reads it). The map comes from a computer model, so a tree can be a few metres off, and which kind stands where is still a guess, by height. The owner wants the campus densely wooded almost everywhere, more than the map shows, so a Poisson-disc scatter (`campus/src/poisson.js`) fills the gaps: 5 m between trunks in the forest and in groves, up to 9 m on open ground (`treeFill`; phones 6.6 and 13), never closer than 4.5 m. In all about 130,000 trees. Between the trunks, where the map shows forest, stand about 42,000 lantana thickets (`thicketGap`): they stop the eye at a person's height. Everything keeps off roads, water, buildings, start views and landmarks. Without the file (`?trees=0`) the scatter alone plants about 50,000 trees. Near the player the ground itself is planted (`campus/src/foliage.js`): ferns, leafy plants and clover under the trees, grass in lush and dry patches with bare earth between, bushes at grove edges, flowers in drifts.

| Role | Colour |
|---|---|
| Crowns and bark | two or three greens and a bark colour for each kind: `KINDS` in `species.js` |
| Blossom | none on gulmohar and amaltas (the game is set on a winter morning; they flower in early summer); a few yellow spikes on copper pod and lantana (`sprigs` in `species.js`) |

## Streets, lawns and colour (polish, 2026-12-15)

**Building colour.** Every ordinary building picks one of eight schemes (`palette.schemes`: wall, accent, floor bands, weight) by its id: cream with terracotta bands, white with a blue-grey cornice, pale yellow with maroon bands, buff with brown, red brick with white bands, peach with white bands, light grey with brick red, granite with light trim. The accent paints the cornice and tints the plinth; schemes with bands also get a painted slab band at every floor (not on houses and sheds). Every window has a concrete sunshade (chajja) over it. Landmarks keep their own colours.

**Streets.** Roads 6 m and wider have a 1.8 m raised pavement on each side, laid with zigzag pavers in faded red and grey (`pavements.js`). Markings, drawn on the near ground only: a dashed white centre line on roads 7 m and wider, white edge lines from 8 m, zebra crossings, and wear: red dust along the edges, patches and cracks. Dual roads, which the map draws as two one-way roads side by side, have a raised divider between the halves (`dividers.js`): yellow-and-black kerbs 35 cm high, round ends, grass and low shrubs, open at every junction. On foot it takes a jump to cross; bicycles go round. Zebra crossings and speed breakers (7 cm high) stand where paths cross and about every 200 m inside the campus: **these places are the game's guess, not surveyed**. Roads 7 m and wider have street lamps every ~36 m, alternating sides, on the pavement, never on another road's carriageway (`streets.js`).

**Close-up greenery (2026-12-15, `campus/src/nature.js`).** Within 90 m (phones 50 m) every tree is a detailed CC0 model (Quaternius Stylized Nature MegaKit: the three lighter broadleaf trees, 3.2–4.1k triangles), the same size, turn and crown colour as its simple stand-in; the two cross-dissolve with one dither over the last 10% so a pixel shows exactly one. Leaves keep the texture's light and shade but take our crown colours, so near and far trees match. Grass tufts and flowers fill the lawns, low plants line the building walls, and bushes ring the lawns' edge, all near the player only. Everything is drawn from pools refilled with only what is near the camera (never whole cells). Beyond 220 m (phones 150 m) the simple trees switch to a ~30-triangle crown. The campus has about 53,000 trees: the real UoH is mostly tree cover.

**Greenery.** Buildings of 150 m² and more sit in a 7 m tended lawn with a soft edge; lake shores have a 9 m belt of grass and reeds. Roads 6 m and wider are lined with trees on both sides every ~15 m, with gaps. These are placed by the game to give the campus its tree-lined feel, not surveyed.

## Rocks and scrub

The campus sits on Deccan granite: rounded, weathered boulders piled into tors, often one balanced on another, broad low "whaleback" domes, and boulder fields with low scrub between them. The climbers' rocks (Mushroom Rock, Cone Rock complex, Horizon Rock and others in the research notes) are landmarks for step 3. Everything here is generic.

| Role | Colour |
|---|---|
| Granite (one per boulder, then a little lightness and hue jitter) | `#a69d93`, `#b0a497` (pinkish), `#9d9890`, `#8f8a80` (weathered, lichen) |
| Scrub (per bush, jittered) | `#6e6f3f`, `#7a7446`, `#5f6a3a`, `#857a52` (dry) |

**Where they go.** Generic, never traced from imagery: outcrops on a 45 m jittered grid, kept where a slow noise field plus the *local relief* of our Copernicus terrain is high, because tors stand on rises. Each outcrop is one core boulder (2–7.5 m, mostly small), often a second one leaning on it, sometimes one resting off-centre on top (rarely two), and 5–15 smaller boulders around it, with scrub huddled at the foot. More scrub is scattered thinly across the campus, denser where it is rocky. Nothing goes on roads, paths, water, inside buildings or outside the campus boundary; trees keep clear of rocks. About 17,000 boulders and 25,000 bushes.

**Shape.** Three lumpy boulder shapes (an icosphere pushed in and out by a few seeded waves, with a flatter base), stretched per boulder, leaning a little (under 0.15 rad). Per-face speckle gives the weathered look; the lower part is darker (dust).

**You can climb them.** The player stands on exactly the drawn surface (a height map read off each boulder shape: median error 3 cm, 95% within 0.21 m). Walks up gentle granite and small ledges; steeper rock blocks like a wall and is climbed by jumping from boulder to boulder. The campus has a climbing culture ("Sunday Climbers"), so this is worth keeping.

## Distance and haze

A computer drawing in software (no usable graphics card: SwiftShader, llvmpipe; GitHub's test machines too) is detected at start-up and gets the phone settings, a 0.6 pixel ratio and no close-up model greenery (`?nature=1` forces it), so it stays playable. Real GPUs are unaffected.

Fog density 0.00025 (phones 0.0003): about 22% at 1 km and 50% at 3 km, capped at 85%. Anything drawn only to a set distance (trees, rocks, scrub) must use `solidMaterial({ far })`, which dissolves it over the last 15% of that distance; never just switch a mesh off where the player can see it. The ground near the player is a sharp texture (4 px/m) that follows them; new ground markings must be painted by `paintRect()` in `ground.js` so both ground layers show them.

## The player and the bicycle (2026-12-15)

**Since 2026-12-15 the player is a modelled person** (`campus/src/person.js`): Quaternius' CC0 Universal Base Characters male body, slimmed to 0.9 × 0.96 (the free kit only has superhero builds), with one hairstyle tinted dark and clothes painted by bone (spine and upper arm to the elbow: T-shirt; pelvis and legs: trousers; feet: trainers), animated with the Universal Animation Library (idle, walk, jog, sprint, jump; a seated clip on the bike, with IK putting the feet on the pedals and the hands on the grips). It loads in the background; until then, or if it cannot load, the figure below stands in. See `tools/assets/README.md` for how the packs are prepared.

The stand-in figure is a low-poly student of our own design (`campus/src/avatar.js`): about 1.75 m, warm brown skin, short dark hair, a teal T-shirt, navy trousers, white trainers and a mustard backpack. Simple faceted shapes, no textures, the same two-tone light as the world. The walk cycle is driven by the distance walked (knees bend, arms swing opposite the legs), with a breathing idle and a tuck in the air. Never copy another game's character.

The bicycle is a plain red roadster with spoked wheels that roll with distance and a crank the feet stay on (two-bone IK). E on a keyboard, or the 🚲 button on a phone, hops on and off anywhere. On the bike: 8.5 m/s cruising, 13 m/s sprinting (walking is 4.2), speed eases up and down, it turns more slowly and leans forward, and the camera pulls back a little and widens with speed. Running into something stops it.

**Bike stands** (`bikes.js`): about twenty, one by the Main Gate where the player starts and others on the pavement nearest each hostel, the library, canteens, shops and sports grounds (never closer than 40 m to each other). Each is a steel hoop rack with three parked bikes in blue, green, yellow or red, and a blue sign with two white wheels. Within ~5 m on foot, a prompt offers the ride ("E Ride a bike", or "Tap 🚲 to ride a bike" on a phone). Trees and lamps keep 4.5 m clear of a stand. The bike can still be taken anywhere with E or 🚲.

## Names, signs and the scooter (2026-12-15)

**Building names** (`campus/src/signs.js`): a building's name is the discovery book's curated name where a place points at it, else its OpenStreetMap name (known misspellings fixed: "Adminsitrative Block", "Acrhem", "Gops"). About 55 of the 357 buildings have one; the rest are never given an invented name: next to one, the HUD says "University building". Walking near a named building shows its name at the top of the screen, and the name stands on top of the building, a board up to 9 m wide on two short posts on the roof edge over the wall facing the nearest road, so it reads from the road and across the campus: a dark navy fascia with gold capitals for administration, the library, halls and services; a white board with dark lettering for schools and departments; white with blue lettering for hostels. English only (translations we cannot check are not guessed). The university's own trilingual name sign at the gate, its crest and the national emblem are never drawn.

**Direction signs**: at the main road junctions (roads 6 m and wider, at least 140 m apart), an orange board on a post lists up to six discovery-book places with ↑ ← → arrows for which way each lies, seen from the junction; a red-bordered warning triangle (speed breaker) stands on one road into the junction. Main roads (8 m and wider) and medians have yellow-and-black painted kerbs on the near ground. These follow the real campus's signs in colour and layout; the university's logo, which the real boards carry, is never drawn. All sign text is one canvas atlas (half size on phones) and all signs one mesh.

**Approach signs**: on the bigger roads to each important place in the discovery book (schools, the library, halls, services, sports, food, shops, hostels, heritage), from both directions: a blue board (2.6 × 1.3 m) on two posts at the kerb with the place's name in white capitals and a white arrow (← or →) for which side of the road it is on, about 25 m before the turning, on the left of the road (traffic keeps left) and facing the traffic coming toward it; never two within 30 m. English only: the real boards also carry Telugu and Hindi, which are not guessed. About 56 on the campus.

**The scooter**: R (or 🛵 on a phone) hops on a motor scooter of our own design; 15 m/s cruising and 22 m/s with Shift (the bicycle is 8.5 and 13, walking 4.2). It accelerates and turns a little more slowly than the bicycle, and the camera pulls further back. The rider sits upright with feet on the floorboard and hands on the bars. Every bike stand has a parked scooter beside its rack, and the stand's prompt offers both.

## The boundary wall and gates (2026-12-15)

A 2.4 m compound wall (`campus/src/walls.js`) runs the whole 19.4 km campus boundary (OSM way 277804473): cream plaster panels between square pillars every ~5 m, a laterite-red plinth and a coping, each panel following the ground. Wherever a road or path crosses the boundary there is an opening (about 54, sized to the road and its pavements; footpaths get a narrow gap), so nothing is walled off. At the Small Gate and the South Gate: a gate structure (4.2 m pillars, steel gate leaves swung open, a guard cabin inside); other roads 7 m and wider get a pair of plain gateposts. The Main Gate keeps its landmark and the wall stays clear of it. The wall is solid: the player slides along it. No name, crest or lettering on any gate.

## Interface

The game is **UOH Stories**. Its screens should feel like the campus, not like a generic game menu: warm paper, dark ink, and one red-earth accent.

| Role | Value |
|---|---|
| Names and headings | Space Grotesk 500/700 |
| Reading text | Inter 400/600, 13–17 px |
| Ink | `#2b2622` |
| Panels | cream `#f4f0e6`, 14 px corners, a soft shadow |
| The one action that matters (Start, Back to the walk) | laterite `#a4502f`, white text, pill shape |
| Secondary actions | cream with an ink outline |
| Focus ring | olive `#6f7c48` |

Rules: buttons at least 44 px tall (thumbs); every panel closes with Esc and has one primary button; the HUD hides while a panel is open; panel text is selectable (the credits get copied); the disclaimer is on the title screen as well as the About page. Fonts are bundled, not loaded from a font CDN.

## Landmarks

Hand-built, one file each in `campus/src/landmarks/`, one draw call each, from ground photos used only as visual reference. Nothing is traced or imported. **Leave out the university's marks**: no logo, no name lettering, no crest. This is an unofficial fan map.

| Landmark | File | Sources | What it is in the game |
|---|---|---|---|
| IGM Library | `igm-library.js` (replaces OSM relation 5314109) | Commons, Category:Indira Gandhi Memorial Library (3 photos) | Two storeys of white plaster (`#ebece8`) with round-arched upper windows, plain lower windows, tall blue-grey granite-clad panels (`#8c949c`), around two courtyards. In front, the map's 10 × 23 m tongue becomes the entrance: a 13 m portal with a big round arch between granite piers and smaller arches beside it, then an arched passage, shaded inside, to the doors. ~4.3k triangles. |
| Main Gate | `main-gate.js` (placed at `data.markers.main_gate`, the start of HCU Main Road) | Commons "HCU.jpg", "University of Hyderabad.jpg", "University Of Hyderabad.jpg"; UoH Herald and Telangana Today on the carved rock (2021) | A grey granite name wall on a paved forecourt (blank), a 28 m flagpole with the national flag, a row of palms, and the rock carved with the university logo in front of the gate (blank, on a planted kerb). The photos show no arch or gatehouse. Where each piece stands is an estimate. ~1.5k triangles. |

**Still to build** (no usable reference yet): the Cup and Saucer junction (OSM names a junction there; nothing says what stands at it), the Administration building (OSM way 356004092, "Adminsitrative Block" in OSM), and the edge of Buffalo Lake (the Buffalo Lake Cliff the climbers name).

## Sky and light

A clear winter morning, the default time of day. At 17.5° N in December the sun stands about 50° high at noon; mid-morning it sits lower in the south-east.

| Role | Value |
|---|---|
| Sky top | `#6ea2d6` |
| Sky middle | `#a9c7e2` |
| Horizon (away from the sun) | `#e4dfd2`, warm dusty haze |
| Horizon (toward the sun) | `#f2e4c8` |
| Sun | `#fff2d8` |
| Sun elevation, azimuth | 40°, 140° (south-east, mid-morning) |
| Sun tint (lit = albedo × tint) | 1.0, 0.96, 0.89 |
| Shade multiplier | 0.63, 0.66, 0.76 (cool sky in shade, a little warmer than the toolkit default) |
| Bounce onto walls | 0.10, 0.06, 0.03 (red earth reflects warm) |
| Fog | distance 0.00012, height 0.00005, falloff 1/40 m, max 0.85; desaturation 0.12 |

The fog is lighter than the toolkit's default because the map is about 5 km across, not 1–2 km. There should still be a soft haze by the far edge: Hyderabad's winter air is dusty.

### Shadows and wind

Everything casts a shadow from the one fixed sun (`campus/src/shadows.js`): trees with gaps in their crowns, so the shade beneath is dappled; buildings, walls, rocks and lamps; and the player, other people and the peacocks. Shadows are sharp near the player and fade out by 245 m (145 m on phones). Shade is never darker than about 60% of the lit colour.

A light breeze blows toward the south-east in broad gusts that cross the ground (`WIND` in `campus/src/look.js`): grass leans and pales, leaves flutter, treetops sway a little. It is gentler for people who ask their device for reduced motion.

## Cost

All in the browser pane, GPU-synced (`toolkit.bench`), against the toolkit's 10 ms budget.

### Rocks and scrub

Measured at 760 × 995 px: 4.4 ms at the Main Gate (3.3 ms with them hidden), 5.0 ms at a tor, 5.6 ms in a wide aerial; load about 1.2 s; JavaScript heap about 106 MB (was ~76 MB). To get there: detailed boulders (320 triangles) only within 160 m and an 80-triangle shape out to 1 km, small boulders within 320 m, scrub within 260 m. Again over the toolkit's "0.5 ms per addition" rule (+1.1 ms), accepted for the same reason as the trees.

### Phones

`LOW` in `look.js`, applied on touch-first devices: trees and big rocks to 650 m, detailed boulders within 100 m, small rocks within 200 m, scrub within 170 m, pixel ratio at most 1.5. What is near the player looks the same; the far view thins out sooner into the haze. In the browser pane at 375 × 812 (pixel ratio 1.5): 3.0 ms a frame at the Main Gate. Not yet measured on a real phone.

### Trees

Measured at 653 × 995 px after this look went in: 2.9–4.3 ms per frame (2.3 ms before), about 1.2 s to load. The scattered trees are almost all of the difference. That is within the toolkit's 10 ms budget but over its "0.5 ms per addition" rule, accepted because trees are most of what makes the campus look like itself. Cheaper far trees (a lower-detail crown past ~300 m) are the first thing to try if phones struggle.

## Later, not yet

- **Seasons.** Monsoon (July–September): lawns and scrub turn green, the lakes fill, the sky is grey-white. A second palette, switched by date or by choice.
- **Time of day.** Golden hour and night (the night photo shows warm sodium-orange lamps against a deep blue sky). This needs the sun to move, which the toolkit does not do yet.
- **Rocks and scrub as objects** are step 2 of the plan, not colours.

## Ask people who know the campus

1. Which buildings are cream, which white, which khaki or stone-clad? (The default spread above is a guess from five photos.)
2. Are the main roads asphalt everywhere, or are some red-earth or concrete?
3. What colour is the ground most of the year, away from lawns: more red, or more tan?
4. What do Buffalo Lake and Peacock Lake look like in December?
5. What is the one view that makes people say "that's UoH"? Build that first.
