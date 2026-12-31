# Third-party models (CC0)

UOH Stories uses three free packs by **Quaternius**, all **CC0 1.0 (public domain)**: no permission or credit is
required, but the About page credits them.

| Pack | Used for | Free file |
|---|---|---|
| [Universal Base Characters](https://quaternius.itch.io/universal-base-characters) | the player (male body, one hairstyle; clothes are painted in `campus/src/person.js`) | `Universal Base Characters[Standard].zip` |
| [Universal Animation Library](https://quaternius.itch.io/universal-animation-library) | idle, walk, jog, sprint, jump, sitting (the bike) | `Universal Animation Library[Standard].zip` |
| [Stylized Nature MegaKit](https://quaternius.itch.io/stylized-nature-megakit) | close-up trees, bushes, grass, flowers, plants (`campus/src/nature.js`) | `Stylized Nature MegaKit[Standard].zip` |

## Updating them

1. Download the free zips (on itch.io: **Download Now**, then **No thanks, just take me to the downloads**) into
   `tools/assets-src/` and unpack each into `tools/assets-src/unpacked/<name>/` (both folders are git-ignored).
2. `node tools/assets/prepare-models.mjs` copies only what the game uses into `campus/public/models/`: base-colour
   textures only, shrunk to 512–1024 px in a headless browser; bark textures dropped (bark is coloured in our shader);
   the animation clips cut out of the 7.6 MB library into a 0.5 MB `anims.glb`. Edit `CLIPS` and `NATURE` there to
   change what is shipped.
3. `npx vitest run tests/campus-models.test.js` checks the result.

Downloaded 2026-12-15; licence files read then (each says CC0 1.0 Universal).

`slim-models.mjs` (run by `prepare-models.mjs`, or by hand) makes those files smaller to download: WebP pictures, no
unused vertex data, no needless animation keys. 11.3 MB became 4.0 MB, looking the same in the game.
`road-textures.mjs` makes the road, paving and pavement textures.
