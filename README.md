# UoH Campus Adventure

A top-down pixel-art exploration game set on the University of Hyderabad campus. You play a new student. You register at the Academic Section, pick your hostel, and explore the campus on foot to fill your Discovery Book.

This is an unofficial fan project. The University of Hyderabad did not make or endorse it and has not checked it. Places are simplified and the layout is not to scale. The people in the game are made up.

## What is in the game

- **95 places** in the Discovery Book: 88 on campus and 7 outside it. The outside ones are the stadiums and other venues next door, marked "Not part of the university". The map is split into six areas (main, west, east, south, Amphi valley and the Check Dam area) joined by roads.
- **10 interiors you can enter**:
  - IGM Library (#51)
  - Administration Building (#36)
  - Academic & Examinations Section (#37)
  - SCIS (#45)
  - School of Life Sciences (#3)
  - Sukoon Canteen (#59)
  - South Shopping Complex (#9)
  - Health Centre (#38)
  - Indoor Stadium & Gym (#30)
  - your hostel room

  A School of Management Studies interior exists in the code but has no place on the map yet.
- **7 quests**:
  - Freshman Induction Trail
  - The Lakes & Dams of UoH
  - Ancient Deccan Rock Explorer
  - Academic Pioneer
  - The Scholar's Classroom Trial
  - Campus Sports Tour
  - Night Owl's Chai & Beats
- **Classroom quizzes** for Computer Science, Management, Life Sciences and campus heritage.
- **Day and night cycle.** The first day starts at 09:00. Time runs at quarter speed until the induction quest is done.
- **Fast travel** from the campus map to places you have already found on foot.

Several systems are switched off by default because they are not finished: campus events, cross-tab presence, chat, squads, the energy meter and the semester calendar. See [Feature flags](#feature-flags).

## Controls

| Key | Action |
| --- | --- |
| W A S D / arrow keys | Walk |
| Shift (hold) | Sprint |
| E / Space / Enter | Talk, open doors, use objects; advance dialogue |
| M | Campus map and fast travel |
| J / B | Discovery Book |
| Q | Quest log |
| H / P | Student phone |
| U | Unstuck: move to the nearest road |
| Esc | Close the open window; with none open, Settings |

On touch screens, the joystick is on the left, the RUN and E buttons are on the right, and the other buttons run along the top. The ID card opens from its HUD button.

## Running it

You need Node.js 20 (the version the test workflow uses) and npm.

```bash
npm install
npm run dev        # dev server on http://localhost:3000
npm run build      # production build in dist/
npm run preview    # serve the build
```

The live site is **https://uoh-game.vercel.app/**. It puts **UOH Stories** (the 3D game in `campus/`) at the main URL and this 2D game at `/classic/`; `npm run site:build` builds both into `site/` the same way. **The live site is hosted on Vercel**, which builds from `main` with the settings in [`vercel.json`](vercel.json) (`npm run site:build`, publishing `site/`); without that file Vercel builds only the 2D game. Every push and pull request runs the unit and browser tests on GitHub ([the test workflow](.github/workflows/ci.yml)); it does not deploy.

## Tests

```bash
npm test           # unit tests (Vitest), tests/**/*.test.js
npm run test:e2e   # browser smoke tests (Playwright), e2e/
```

Add `?debug=1&seed=2026` to repeat the gameplay random sequence with the same inputs. Each fresh session otherwise starts with a random seed.

## Before the map rebuild

[The P0 map snapshot](docs/map-baseline.json) captures the six sections, all 95 landmark records and the outdoor NPC placements. To compare changes against it, run `node scratch/snapshot_map.mjs`.

The opening walk on 10 December 2026 produced 300 frame intervals in five seconds, with a 16.7 ms median and 95th percentile and no interval over 33.4 ms. The run used desktop Edge 158.0.4370.61 with a Pixel 5 viewport and 4× CPU throttling. A baseline on a physical low-end Android phone is still pending.

To rerun the desktop measurement, set `UOH_PERF_BASELINE=1` and run `npm run test:e2e -- --grep "opening walk"`. Playwright attaches the timing record as JSON.

The browser tests build the game and serve it with `vite preview` on port 4173. Locally they run in Microsoft Edge, which comes with Windows. When the `CI` environment variable is set, they run in Playwright's Chromium instead. Install it with `npx playwright install chromium`.

## Saves

Progress is stored in the browser's `localStorage`:

- `uoh_campus_save_v2`: the current save, with a schema number, game version and checksum.
- `uoh_campus_save_v2_backup`: the previous good save, used if the main save is damaged.
- `uoh_campus_save_v2_quarantine`: a save that could not be read, kept so it is not lost.

Saves in the old format (`uoh_campus_adventure_save_v1`) are converted on first load. The game will not overwrite a save written by a newer version. Only one browser tab saves at a time. Settings can export the save to a file and import it again.

When you change what is saved, update [src/game/SaveData.js](src/game/SaveData.js). If old saves need converting, bump `SAVE_SCHEMA` and add a migration in [src/game/SaveSystem.js](src/game/SaveSystem.js). Add a test in [tests/](tests/).

## Feature flags

Unfinished systems are behind flags in [src/config/features.js](src/config/features.js), and all of them are off by default. To try one in a build, add `?debug=1&features=chat,squads` to the URL. Put `-` before a name to force it off. With `?debug=1`, the game object is also available as `window.__uohGame` in the browser console.

## Project layout

```
index.html                 HUD, modals and title screen markup
src/main.js                entry point
src/config/features.js     feature flags
src/data/                  places, quests, quizzes, NPCs, game config, map geometry
src/game/                  game loop, world map, interiors, player, time, discovery,
                           quests, input, save system, audio
src/ui/                    HUD, modal manager, notifications, map, Discovery Book,
                           quiz, settings
src/multiplayer/           clubs, chat, campus events, simulated players (mostly off)
src/studentlife/           phone, schedule, academics, semester, social feed, stats
tests/                     unit tests
e2e/                       browser smoke tests
reports/, research_notes/  campus and design research (December 2026)
```

`scratch/generate_canonical_data.mjs` is retired. Running it would overwrite the hand-corrected data in `src/data/`, so it now refuses to run.

## Accuracy

Place names and facts were checked in December 2026 against the university's own pages and other public sources. See [reports/UoH campus game design research.md](reports/UoH%20campus%20game%20design%20research.md).

Some known gaps remain. The map layout is invented and will be redrawn from OpenStreetMap, and some rocks and lakes have made-up names. If you know the campus and spot a mistake, please open an issue.
