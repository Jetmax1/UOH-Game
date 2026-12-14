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
| Water | `#5f8784` | Buffalo and Peacock Lake read green-grey, not blue |

## Trees

Neem, rain trees and cluster figs: broad, dense, olive-green crowns on dark red-brown trunks. No conifers grow here, so the toolkit's pine is replaced by a tall, narrow broadleaf (ashoka and the like), about one tree in eight.

**Trees are everywhere.** OpenStreetMap maps almost none of the campus's trees, and without them the map reads as desert. So the whole campus outline gets a sparse, clustered scatter (a 24 m jittered grid thinned by low-frequency noise into groves and clearings), kept off roads, water and buildings: about 24,000 trees. They are drawn out to 1 km (the toolkit's 1,600 m suits a 1–2 km map); fog covers the rest. Real tree positions, where someone maps them, always win over the scatter.

| Role | Colour |
|---|---|
| Crowns (per tree, one of) | `#5f7b3e`, `#6f8946`, `#7b9350` |
| Narrow tall trees | `#4f6a3a` |
| Trunks | `#5c3b2b` |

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

## Cost

Measured in the browser pane at 653 × 995 px after this look went in: 2.9–4.3 ms per frame (2.3 ms before), about 1.2 s to load. The scattered trees are almost all of the difference. That is within the toolkit's 10 ms budget but over its "0.5 ms per addition" rule, accepted because trees are most of what makes the campus look like itself. Cheaper far trees (a lower-detail crown past ~300 m) are the first thing to try if phones struggle.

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
