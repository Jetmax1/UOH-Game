# Ground detail textures

- `asphalt.webp`, `sidewalk.webp` and `pavers.webp` are made by `tools/assets/road-textures.mjs` from Poly Haven's
  Asphalt 04 (Jenelle van Heerden, Sergej Majboroda), Concrete Pavers and Square Concrete Pavers (Amal Kumar), all CC0
  (polyhaven.com, downloaded 2026-12-30). They replaced textures from Harvard Simulator whose origin was not recorded.
- `gravel.webp` comes from Harvard Simulator (github.com/dev1niscool/harvard-simulator, assets/environment/), used with
  its author's permission (given to the project owner, December 2026). Where the author got it is not recorded:
  confirm it before relying on it long-term.

terrain.js lays them over the sharp near ground by surface kind (roads, paved areas, pavements, paths); see the
classes painted in ground.js. pavements.js lays `sidewalk.webp` along the raised pavements.
