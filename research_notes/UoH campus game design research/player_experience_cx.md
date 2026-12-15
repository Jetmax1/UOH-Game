# Player experience (CX) for a small browser exploration RPG: onboarding, game feel, pacing, the player journey, and an audit of our first session

Research date: 2026-12-10. Confidence tags: **[confirmed]** = two or more independent sources agree; **[single]** = one source; **[unverified]** = the attribution or figure could not be checked (for example it came from a search-result summary and the page could not be opened, or sources conflict). "(fetched)" means the page was read directly; "(search summary)" means the claim comes from search-engine result summaries. The itch.io docs, Poki developer docs, Roblox docs and Poki blog all failed to load in this environment (TLS certificate error), so claims from them are search summaries. Code facts are tagged **[code]** and cite `path:line` relative to the project root. They were read from source, not run in a browser; timings are computed from constants in the code.

## Q1. Onboarding (FTUE) best practices for exploration games: teaching by doing, contextual prompts, first-objective clarity, avoiding text walls and modal spam; the first 60 seconds and first 10 minutes

### Takeaway
Good onboarding puts the player in control within seconds and teaches one idea at a time through play, spaced out and with the reason behind it. It uses in-world prompts and hints rather than text or modals, and gives one clear first goal in a bounded, safe starting area. Watching real players is how you check it works. Web portals add a hard limit: the first ~10 seconds decide whether a visitor stays.

### Cited Findings
- Celia Hodent's GDC 2016 talk "The Gamer's Brain, Part 2: UX of Onboarding and Player Engagement" (Epic Games, with Fortnite examples) covers common onboarding mistakes and guidelines "based on how the brain learns" — [GDC Vault](https://gdcvault.com/play/1022951/contactUs); [Hodent's blog post with the slides (Goodreads mirror)](https://www.goodreads.com/author_blog_posts/21085992-the-gamer-s-brain-part-2-ux-of-onboarding-and-player-engagement-gdc16?tab=author) [confirmed that the talk exists; its content was not opened (search summary)].
- Hodent's book adapts Nielsen's usability heuristics into "Seven Usability Pillars for Game UX" and has chapters on perception, memory, attention, motivation and emotion. A 2nd edition is listed with a 2026 copyright — [Routledge](https://www.routledge.com/The-Gamers-Brain-How-Neuroscience-and-UX-Can-Impact-Video-Game-Design/Hodent/p/book/9780367638184) [single; search summary].
- Lennart Nacke's five-step onboarding plan, which he says follows a Hodent interview:
  1. List what players need to learn.
  2. Sort concepts by difficulty and importance.
  3. "Schedule when each concept appears, so players can absorb one idea before the next arrives."
  4. Teach the why: "Onboarding means more when players understand why a concept matters, not only what it is."
  5. Watch players and adjust.
  — [Acagamic, L. Nacke, 4 Apr 2023](https://acagamic.com/blog/2023/game-onboarding-plan/) [single; fetched].
- Learning by doing: players who practise an action while they learn it remember it better — [Roblox Creator Docs: Onboarding techniques](https://create.roblox.com/docs/production/game-design/onboarding-techniques) (search summary; fetch failed). "Have the user learn by doing" is also listed as an onboarding step — [Crunchbase blog](https://about.crunchbase.com/blog/user-onboarding) [the principle is confirmed by two secondary sources; neither page was opened].
- An exploration-game example is Breath of the Wild's Great Plateau. It is a sheltered starting area you can only leave after a set of tasks, and it gives hints rather than instructions. Players learn to fight, cook, climb, survive and mark locations "without explicit guidance" — [Game Developer: 5 design lessons from BotW](https://gamedeveloper.com/design/5-design-lessons-learned-from-i-the-legend-of-zelda-breath-of-the-wild-i-); [Game Developer: BotW's Montessori method](https://gamedeveloper.com/design/breath-of-the-wild-s-montessori-method); [Game Rant](https://gamerant.com/zelda-breath-of-the-wild-great-plateau-tutorial-introduction-design-effective/); [Wikipedia: Great Plateau](https://en.wikipedia.org/wiki/Great_Plateau) [confirmed; search summaries; the game is from 2017].
  - Counterpoint: The Escapist calls the sequel's Great Sky Island tutorial "obtuse and overwhelming" by comparison — [The Escapist](https://escapistmagazine.com/?p=144243) [single; search summary]. A bounded starting area alone does not prevent overload.
- Web-portal first impressions:
  - Poki's developer guide says first impressions count and recommends progressive loading (fetch only the menu and the opening level at start). It says a tutorial should teach the mechanics without blocking play — [Poki for Developers: Easy access](https://developers.poki.com/guide/easy-access) [single; search summary, fetch failed].
  - A Defold guide for Poki developers sets an ideal download under 20 MB and gameplay starting within seconds. It proposes the test "can the player start having fun within ten seconds?" — [Defold: Poki SDK best practices](https://defold.com/extension-poki-sdk/best-practices) [single; third-party guidance, not an official Poki rule].
  - Meta's Instant Games guidance proposes a 5-second test (would a player know what to do without reading anything?) and loading only the essential assets for the first session — [Meta Instant Games best practices](https://developers.facebook.com/documentation/games/overview/best-practices) [single; search summary; Instant Games is an older platform, but the principle still applies].
  - All three point the same way [confirmed in direction; each number comes from a single source].
- Use modals sparingly. NN/g says modal dialogs "force users away from the tasks they were working on". Use them for critical warnings or errors and for input the user must give. For non-critical items use less intrusive methods (tooltips, small non-modal overlays), and ask for feedback only after the user finishes a key task — [NN/g: Modal & Nonmodal Dialogs](https://www.nngroup.com/articles/modal-nonmodal-dialog/); [NN/g: Popups](https://www.nngroup.com/articles/popups/). The same rule appears in the [IBM Carbon dialog pattern](https://v10.carbondesignsystem.com/patterns/dialog-pattern/) and the [UCL design system](https://www.ucl.ac.uk/brand-and-experience/experience/ucl-design-system/components/dialog) [confirmed; search summaries].
- Our own handoff plan already sets these rules: "Show controls only when relevant; first-time tutorials dismiss and persist"; "Queue notifications with deduplication, priorities and recent-event history"; "Keep world first, menus second"; "Avoid clutter and intrusive overlays"; "prevent input leaking through menus". Source: `UOH_RPG_Developer_Handoff.zip`, file `03_Instructions/MASTER_PROMPT.md` [internal; read directly].
- [code] We already have one good contextual prompt. When something can be used, a bobbing in-world badge reads "[E] TALK / ENTER / READ / SLEEP / QUIZ / EXIT …" (`src/game/Player.js:235-236, 287-320`). It always says "[E]", even on touch devices, where the button is labelled "🅰️ ACTION" (`src/game/Player.js:320`; `index.html:252`).
- [code] Instructions arrive as text toasts. "Use WASD or Arrows to explore. Press E to interact." appears 1 s after page load (`src/main.js:29-32`) and again 400 ms after START (`src/ui/UIManager.js:125-128`). Each shows for 2.4 s in a single toast slot (`src/ui/UIManager.js:420-436`).
- [code] Quest text uses building numbers, e.g. "Visit the Administration Building (Building 36)" (`src/data/quests.json:9-25`). The HUD objective ticker is text only, with no arrow (`src/ui/UIManager.js:239-248`).

### Inferences
- Targets for us, derived from the sources above (not measured):
  - one click from landing page to control;
  - the first player-caused reward within ~10–15 s;
  - the first objective done within ~60 s;
  - at most one new mechanic every ~30–60 s in the first 3 minutes;
  - no modal the player did not open in the first 10 minutes.
- The main campus section can be our "Great Plateau". It has 21 landmarks, 14 of them within 600 px of the spawn (`src/data/locations.json`, computed), and gates bound it. Keep the first quest step entirely inside it and make the first gate the graduation moment.
- Replace text instructions with:
  - idle hints that appear only if the player hasn't done the thing yet (no movement after 4 s → "WASD / arrows" or "Drag to walk");
  - prompt glyphs that match the input device;
  - the objective ticker plus an edge-of-screen arrow and a minimap pin;
  - names instead of numbers ("Admission Office", with the pin shown on the map).
- Teach each HUD feature when it is first needed: the map when the objective is off-screen, the Discovery Book after ~5–9 discoveries, sprint on the first long road. This follows Nacke's spacing step and the plan's "show controls only when relevant".

### Gaps
- Hodent's slides and talk could not be opened. Claims about her rest on descriptions of the talk and book, plus Nacke's attribution.
- The Poki, Roblox and itch.io pages failed to load (TLS certificate error), so their claims rely on search summaries.
- No quantitative first-minute drop-off data was found for browser exploration games specifically. Portal benchmarks are mostly about arcade and casual games.

## Q2. Cheap, high-impact "game feel" techniques for a 2D top-down game

### Takeaway
Juice helps only up to a point, and mainly when it responds to the player's own success. For a calm exploration game the cheapest wins are:
- a camera that is smooth at any frame rate and looks slightly ahead;
- a tiny acceleration ramp;
- forgiving corner collision;
- footstep sounds that change with the surface;
- the same short fade on every scene change;
- one clear discovery moment instead of stacked toasts and sounds.

### Cited Findings
- "Juice It or Lose It" (Martin Jonasson and Petri Purho, GDC Europe 2012 Independent Games Summit) is the classic practitioner talk on small polish effects that make interactions feel satisfying — [GDC Vault](https://gdcvault.com/play/1016487/contactUs); [roblog summary](https://roblog.co.uk/2024/03/juicy-games/); [Wikipedia: Game feel](https://en.wikipedia.org/wiki/Game_feel) [confirmed; from 2012, old but still the standard reference].
  - An academic paper found in search says Swink's book *Game Feel* and the talks by Jonasson & Purho and by Nijman ("The Art of Screenshake") are still the primary sources on juiciness — [arXiv 2011.09201](https://arxiv.org/pdf/2011.09201) [unverified attribution; the search summary did not say which paper].
- More juice is not always better. Kao (2020, *Entertainment Computing*, N = 3,018) tested four versions of one action RPG with none, medium, high or extreme juice. The none and extreme versions both gave lower play time, player experience, intrinsic motivation and performance than medium and high — [Improbable Research](https://improbable.com/tag/rpg/); [X-MOL listing](https://www.x-mol.com/paper/1307980428882448384) [confirmed; search summaries].
- Feedback that responds to success matters more than louder feedback. Kao, Ballou, Gerling, Breitsohl and Deterding (CHI 2024) found that feedback depending on player success raised all measured motives. Simply amplifying feedback lowered them, perhaps because it weakened the player's sense of agency — [Imperial College Spiral](https://spiral.imperial.ac.uk/entities/publication/253c32f5-d124-4a23-88b5-9aaaf114608d) [single; search summary].
- Sceptical views:
  - "Not all juice is good juice"; better game feel comes from "moderation and context awareness" — [Panovski research poster](https://nikolay-panovski.github.io/docs/492686_Panovski_Nikolay_AR_GameFeel_Poster.pdf) [single].
  - A GDC speaker argued that juice can cost immersion — [Game Developer video](https://gamedeveloper.com/design/video-indies-resist-the-urge-to-juice-it-or-lose-it-) [single].
- Forgiveness mechanics: Celeste uses coyote time, jump buffering and corner correction ("If you bonk your head on a corner, the game tries to wiggle you to the side around it"). Its developer presents these as standard, invisible assists — [Maddy Thorson: Celeste & Forgiveness](https://maddymakesgames.com/articles/celeste_and_forgiveness/index.html); [BlizzardWatch](https://blizzardwatch.com/2020/03/13/celeste-developer-game-feel/) [confirmed]. Celeste is a platformer, but corner correction carries over directly to top-down collision.
- Camera: Itay Keren's GDC 2015 guide "Scroll Back" catalogues camera techniques for snapping, smoothing and framing. One is the camera window, where the camera moves only when the player pushes against the window's edge; Keren notes it shows little of what lies ahead — [Game Developer](https://www.gamedeveloper.com/design/scroll-back-the-theory-and-practice-of-cameras-in-side-scrollers); [GDC Vault](https://www.gdcvault.com/play/1022243/contactUs); [mirror](https://icewyrmgames.github.io/research/scroll-back-the-theory-and-practice-of-cameras-in-side-scrollers) [confirmed; written for side-scrollers].
- Look-ahead implementations shift the camera toward the direction of movement and ease it back when the player stops — [Phantom Camera PR #284](https://www.github.com/ramokz/phantom-camera/pull/284); [itch.io devlog post](https://itch.io/post/13191) [confirmed in practice; community sources].
- Smoothing at any frame rate: replace a per-frame `lerp(a, b, k)` with `lerp(a, b, 1 − exp(−rate·dt))` (or the `exp2` form). A fixed per-frame factor behaves differently at different frame rates — [Lembcke, "Improved Lerp Smoothing" (Game Developer)](https://gamedeveloper.com/programming/improved-lerp-smoothing-); [Howling Moon Software](https://howlingmoonsoftware.com/improved-lerp-smoothing/); [lisyarus: Exponential smoothing](https://lisyarus.github.io/blog/posts/exponential-smoothing.html); [Godot docs: Interpolation](https://docs.godotengine.org/en/stable/tutorials/math/interpolation.html) [confirmed].
- [code] Movement: velocity is set instantly from input, with no acceleration or deceleration (`src/game/Player.js:87-121`). Walking is 220 px/s and sprinting 350 px/s (`src/data/gameConfig.json:15-16`). Speed changes with the surface: road 1.10×, path 1.0×, grass 0.82×, field 0.75× (`src/game/Player.js:90-96`).
- [code] Collision: moving each axis separately already lets the player slide along walls (`src/game/Player.js:119-150`). There is no corner nudge. The collision box is 16×14 px (`src/game/Player.js:12-17`). When the player is already stuck, collision is ignored so they can walk out (`src/game/Player.js:126-130`).
- [code] Camera: `camera += (target − camera) * 0.15` runs every frame without delta time (`src/game/Game.js:342-353`), so how it feels depends on the frame rate. There is no look-ahead. Zoom is 2.6 on desktop and tuned to a 300 px virtual width on mobile (`src/game/Game.js:116, 272-284`).
- [code] Transitions: moving between sections fades out and in over 250 ms (`src/game/Game.js:391-436`). Entering or leaving a building (`src/game/Game.js:696-759`) and fast travel (`src/game/Game.js:817-848`) are instant cuts with only a sound and a banner or toast.
- [code] Footsteps are dust particles only, every 0.2 s walking or 0.1 s sprinting, scaled by surface (`src/game/Player.js:153-159`). The sound synthesizer has no footstep sound (method list at `src/game/AudioSynth.js:42-451`).
- [code] Each discovery fires plenty of feedback, but it cancels itself out:
  - a "!" pops over the player for 1.2 s (`src/game/Player.js:47-49`);
  - a star burst plays (`src/game/Game.js:82`);
  - the discovery sound plays twice in the same frame (`src/game/DiscoverySystem.js:50` and `src/ui/UIManager.js:439`);
  - a discovery toast appears (`src/ui/UIManager.js:438-441`) and is replaced in the same frame by a "⭐ +N Reputation!" toast (`src/game/Game.js:86, 148-152` → `src/ui/UIManager.js:424`).

### Inferences
Recommended game-feel pass, cheapest first:
1. One discovery moment. Show a 2.5–3 s "discovery card" with the name, a one-line real fact, the count "12/95" and the XP gained, with one sound. Fold XP and reputation into the card and drop the separate reputation toast. This applies the CHI 2024 finding: celebrate what the player did.
2. Camera. Using `const t = 1 - Math.exp(-9.75 * dt)` reproduces today's 0.15-per-frame feel exactly at 60 Hz (−60·ln 0.85 ≈ 9.75) and fixes 120/144 Hz screens. Add an eased look-ahead of 16–24 world pixels in the facing direction.
3. Corner nudge. When one axis is blocked and the player overlaps the obstacle's edge by 4–6 px or less, move them sideways so they slide around the corner.
4. Acceleration. Reach full speed in ~60–100 ms and stop in ~50–80 ms, so movement stays snappy rather than icy.
5. Footsteps. Add soft synthesized steps that differ by surface (road, path, grass, near water), at the existing dust interval and quieter when walking than sprinting.
6. Use the same 150–250 ms fade for doors and fast travel as for gates.
7. Restraint. No screenshake or flashes for background events; keep the big effects for quest completion, level-ups and rare landmarks, per the inverted-U and success-dependence findings.

### Gaps
- No controlled study was found on look-ahead distances or acceleration curves for top-down exploration. The values above are practitioner rules of thumb to tune in playtests.
- No primary URL was found for Nijman's "Art of Screenshake" talk. Screenshake matters little for a calm exploration game anyway.

## Q3. Pacing and progression: XP curves, reward cadence, interruptions, intrinsic vs extrinsic motivation, grind and dark patterns, session length

### Takeaway
Exploration games run on intrinsic needs: feeling free to choose (autonomy), feeling capable (competence) and feeling connected (relatedness). Extrinsic layers such as XP and reputation should be quiet, informative and tied to what the player chose to do. Our XP curve is fine early on, but the later rank titles cannot be reached without grinding. Rewards are spent before the player has control. The first 6 minutes also pile on an unplayable timed event, a draining meter that does nothing, and nightfall. Browser sessions typically last 10–30 minutes, so the first session should end at a natural, satisfying stopping point around 10–15 minutes.

### Cited Findings
- Self-Determination Theory in games: Ryan, Rigby and Przybylski (2006, *Motivation and Emotion*, four studies) found that both the appeal of games and their effects on well-being rest on satisfying the needs for competence, autonomy and relatedness. They add that "not all video games are created equal" at meeting those needs — [Springer PDF](https://link.springer.com/content/pdf/10.1007%2Fs11031-006-9051-8.pdf); [University of Rochester news](https://www.rochester.edu/news/printable.php?id=2719); [ACU Research Bank](https://acuresearchbank.acu.edu.au/item/8q128/the-motivational-pull-of-video-games-a-self-determination-theory-approach) [confirmed; from 2006 and foundational; listings disagree on page numbers (344–360 vs 347–363)].
- Satisfying those needs explains why games appeal, but not problematic play (Mills et al., 2017) — [Carleton GOAL Lab PDF](https://carleton.ca/goallab/wp-content/uploads/Exploring-the-Pull-and-Push-Underlying-Problem-Video-Game-Use_-A-Self-Determination-Theory-Approach.pdf) [single].
- External rewards can undermine intrinsic motivation. Deci, Koestner and Ryan's 1999 meta-analysis of 128 studies found that rewards for taking part, for finishing and for performance all reduced intrinsic motivation, measured as what people chose to do freely afterwards (d = −0.40, −0.36, −0.28) — [PubMed](https://pubmed.ncbi.nlm.nih.gov/10589297/); [full text](https://depts.washington.edu/techdocs/papers/deciExtrinsicRewardsAndIntrinsicMotivation99.pdf) [confirmed, but contested: Cameron & Pierce (1994) disagreed]. The studies used tangible rewards in lab tasks; applying the result to game XP is an inference.
- Dark patterns: Zagal, Björk and Lewis (FDG 2013) define "dark game design patterns" as patterns a designer uses deliberately against players' interests. They group them as temporal (costing time), monetary and social-capital patterns — [Chalmers research](https://research.chalmers.se/en/publication/177148); [deceptive.design](https://deceptive.design/articles/dark-patterns-in-the-design-of-games) [confirmed]. Critique: Deterding, Stenros and Montola, "Against 'Dark Game Design Patterns'" (DiGRA 2020) — [White Rose eprints](https://eprints.whiterose.ac.uk/156460/1/DiGRA_2020_paper_189.pdf) [single].
- XP-curve practice: start from how long each level should take and the expected XP per hour, then derive the thresholds. Exponential and polynomial curves are the most common in RPGs and slow levelling down over time, and exponential curves need an upper limit — [Davide Aversa: RPG level-based progression](https://davideaversa.it/blog/gamedesign-math-rpg-level-based-progression/); [Graphs for Player Progression, Part I](https://medium.com/@ipooprainbows/graphs-for-player-progression-part-i-c56d83740450) [confirmed by two practitioner sources; search summaries]. Some developers say they set level timing almost entirely through quest-specific XP — [gamedev.net thread](https://gamedev.net/forums/topic/649590-how-to-pace-level-progression-when-a-game-has-no-end/5107549) [single].
- Session length:
  - CrazyGames (May 2026, U.S. telemetry): the average browser session lasts about 30 min, about 40 min in the early morning and over 32 min in summer — [Gamespress media alert](https://www.gamespress.com/Browser-game-platform-CrazyGames-releases-extensive-analysis-of-US-bro) [single; U.S. only; a portal session can span several games].
  - Poki's 2026 State of Web Gaming survey (by Atomik Research): the most common typical session is 11–20 min (29% of respondents) — [Poki report](https://poki.com/blog/state-of-web-gaming-report-2026) [single; self-reported].
  - Per-game playtime example: Smash Karts averages 573 s against a 332 s category average — [Digital Citizen](https://www.digitalcitizen.life/tall-teams-smash-karts-reaches-573-second-average-playtime/) [single; reads like PR].
- Interruptions: see NN/g's modal guidance in Q1 [confirmed].
- [code] XP curve: XP to the next level = floor(100 × L^1.45) (`src/multiplayer/UniversityProgression.js:46-49`). Total XP to reach each level (computed):

  | Level | Total XP |
  |---|---|
  | 2 | 100 |
  | 3 | 373 |
  | 4 | 864 |
  | 5 | 1,610 |
  | 10 | 10,122 |
  | 20 | 59,044 |
  | 30 | 162,850 |

- [code] XP sources:
  - discovery = the landmark's points, 20–100 with a mean of 42 (`src/game/Game.js:85`; `src/data/locations.json`);
  - quest = 2 × its reward points (`src/game/Game.js:98`);
  - quiz = 150 (`src/game/Game.js:625`);
  - class = 180 (`src/game/Game.js:208`);
  - canteen = 60 (`src/game/Game.js:686`);
  - campus events = 300–400 (`src/multiplayer/CampusEventSystem.js:124-157`);
  - achievements = 150 by default (`src/multiplayer/UniversityProgression.js:120`).
- [code] All 95 discoveries (4,035 XP) plus all 7 quests (4,800 XP) total 8,835 XP, which reaches Level 9. Rank titles (`src/multiplayer/UniversityProgression.js:76-82`):
  - "Campus Explorer" at L5;
  - "Active Scholar" at L10;
  - "Campus Veteran" at L20, about 6.7× all the one-off content;
  - "University Legend" at L30, about 18.4×.

  Beyond about L10 the only route is repeating classes and events. That is grind, which the plan rules out ("No mandatory grind").
- [code] Reputation is granted on every discovery (points/2) and every quest (points), each with its own toast and sound (`src/game/Game.js:86, 99, 148-152`). Nothing uses it except the profile display (grep finds only `src/ui/UIManager.js:1135`).
- [code] Timed campus events:
  - The first is announced 180 s after page load, not after START, because the game loop is never gated (`src/multiplayer/CampusEventSystem.js:10, 104-109`; `src/game/Game.js:269, 290`).
  - The announcement lasts 15 s (`:163`), then the event runs for 180, 60 or 90 s (`:132, 143, 154`).
  - The next event comes 240 s plus 12 s after the previous one ends (`:309-316`). So the cycle is not "every 180 s": the first event comes at 3:00, later ones roughly every 5–7.5 minutes.
- [code] Two of the three events cannot be played:
  - The treasure-hunt clues and the quiz-blitz questions have no UI. `getCurrentClue`, `answerQuiz`, `onTreasureHuntProgress`, `onQuizQuestionNext` and `onRaceCheckpointPassed` are not referenced anywhere outside `CampusEventSystem.js` (grep).
  - Sprint checkpoints are checked (`src/game/Game.js:332-335`) but never drawn.
  - Every event ends in a blocking "EVENT LEADERBOARD" modal with a "CLAIM REWARDS & CLOSE" button (`src/ui/UIManager.js:1588-1632`), even on failure. On failure the player is listed "#1" with 320 points, above "#2 Rahul V." with 680 (`src/multiplayer/CampusEventSystem.js:288-293`).
- [code] Energy drains 0.5 per second walking, plus 2.5 per second sprinting (`src/studentlife/StudentStats.js:23-36`), so it empties in 3 min 20 s of walking or 33 s of sprinting, counted from page load. Only canteen food restores it (`src/ui/UIManager.js:887-892`); sleep restores sprint stamina, not energy (`src/game/Game.js:761-772`). No gameplay effect was found, and it isn't saved (`src/game/Game.js:850-861`).
- [code] Day and night: the clock starts at 08:30 and runs 2 game minutes per real second (`src/data/gameConfig.json:23-26`). Counted from page load (`src/game/TimeSystem.js:35-71`; computed):

  | Time from page load | What happens |
  |---|---|
  | 4:15 | evening tint |
  | 5:30 | night lighting |
  | 6:15 | deep night (0.72 dark overlay) |
  | 6:45 | night canteen opens |
  | 10:45 | dawn |
  | 11:45 | full day |

  About 44% of the first 12 minutes is dark.
- [code] Level-ups below Level 5 are toasts; from Level 5 on they are a blocking modal (`src/game/Game.js:135-146`). A new save is already Level 2 before START:
  - #36 is discovered automatically at load (60 XP; `src/game/Game.js:257-259`);
  - #72 (40 XP) is discovered on the very first frame, because its centre is 53 px from the player and its discovery radius is 87.5 px (`src/game/Game.js:516-533`; computed).

### Inferences
- Reward rhythm for the first session (targets):
  - a small reward the player earned every ~20–40 s for the first 2–3 minutes (nearby landmarks already provide this, as long as they are not used up at load);
  - a medium moment at 1–2 min (first objective or first building);
  - a big moment at 5–7 min (first quest done, plus a level-up);
  - a natural stopping point at 10–15 min, matching the portal session data.
- Interruption budget (a proposal):
  - In the first session: no modal the player didn't ask for, and one toast at a time, queued, shown for at least 2.5 s, with same-frame events merged.
  - Timed events stay off until the first quest is done or ~15 min of active play.
  - Later events are announced in a small non-modal panel with "Join / Not now". Results show as a toast unless the player joined.
- XP: the curve is fine up to Level 5. Beyond that, either cap levels near what the content provides (about Level 10), or tie titles to content milestones (for example 10, 25, 50 and 95 discoveries, and all quests). Progress then reflects exploring (competence) rather than repetition (grind). Give reputation a visible use (club ranks, NPC lines) or stop toasting it.
- Treat the recurring timed events with fake leaderboards and "claim rewards" buttons as a trust problem. Even if unintended, they come close to the temporal and social dark patterns described above. Fix them or hide them until they are real.
- Energy: the plan says to "avoid excessive survival meters" and that "energy restores with food/rest/sleep". Hide the bar until the student-life phase (P1) gives it a purpose. When it returns, make it a gentle bonus (chai gives a short sprint boost) rather than a penalty.
- Day and night: start new games at 09:00 in daylight, and pause or slow the clock until Freshman Induction is complete. Night, with the canteen and the party, then becomes a later evening moment the player chooses.

### Gaps
- No authoritative benchmark exists for XP per minute in exploration games; the targets above are design rules of thumb to check in playtests.
- No India-specific data on browser-game session length was found. The portal data is U.S.-only or survey-based.
- Poki's playtest benchmarks (such as average-playtime thresholds) and a Madbox case study (6 MB build, 3.7 s median load, 72% play conversion) appeared in search summaries, but the pages could not be opened (TLS failure) [unverified].

## Q4. Player trust: save indicators, Continue vs New Game, recovery when stuck

### Takeaway
Players trust a game that shows when their progress is saved, separates Continue from New Game, and gets them unstuck without losing anything. We autosave often and have a rescue teleport. But nothing tells the player the game saved, the title screen has no Continue or New Game choice, and several stats on screen quietly reset on reload.

### Cited Findings
- Visibility of system status (Nielsen's heuristic #1): keep users informed about what the system is doing, with feedback as fast as possible, ideally immediately — [NN/g: Visibility of System Status](https://www.nngroup.com/articles/visibility-system-status/); [NN/g: 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) [confirmed; search summaries]. Apps like Google Docs show their save state and last-update time as an example of this — [Vpon](https://vpon.me/articles/visibility-of-system-status) [single].
- Use a modal confirmation for destructive actions that are hard to undo — [NN/g: Modal & Nonmodal Dialogs](https://www.nngroup.com/articles/modal-nonmodal-dialog/); [UCL design system](https://www.ucl.ac.uk/brand-and-experience/experience/ucl-design-system/components/dialog) [confirmed].
- Invisible "forgiveness" assists, as in Celeste: see Q2 [confirmed].
- The handoff QA checklist requires "Save/load inside and outside, old-save migration, corrupted-save recovery, no silent resets". The plan adds "avoid trapping players when buildings close". Sources: `UOH_RPG_Developer_Handoff.zip`, files `03_Instructions/QA_CHECKLIST.md` and `03_Instructions/MASTER_PROMPT.md` [internal; read directly].
- [code] The title screen has one "▶ START ADVENTURE" button plus four quick-jump buttons (`index.html:52-71`). An existing save loads silently at page load (`src/game/Game.js:228-256`). `SaveSystem.hasSavedGame()` exists but is never called (`src/game/SaveSystem.js:56-58`; grep). The only way to start over is Settings → reset, through the browser's `confirm()` box (`src/ui/SettingsUI.js:137-138`).
- [code] Autosave runs on discovery, quest, level-up, reputation gain, gate, entering or leaving a building, fast travel and rescue (`src/game/Game.js:90, 101, 145, 151, 409, 729, 758, 814, 847`), but nothing on screen shows it. Only the sleep toast (`src/game/Game.js:770`) and the manual save in Settings (`src/ui/SettingsUI.js:128`) say "saved".
- [code] Saves are partial. `autoSave()` doesn't pass the student stats, academic or semester data (`src/game/Game.js:850-861`), so `SaveSystem` stores null for them (`src/game/SaveSystem.js:32-34`). Money, energy and CGPA reset on reload without warning.
- [code] Getting unstuck: the "🧭 RESCUE" HUD button and the U key (`index.html:172-174`; `src/game/Game.js:385`) teleport the player to a safe road in the current section (`src/game/Game.js:784-815`). An automatic unstuck check also runs at load (`src/game/Game.js:261-262, 774-782`).
- [code] Trying to enter a closed building shows "🔒 … is CLOSED (Hours …)" (`src/game/Game.js:669-676`). The Admission Office (#37) is quest objective 2 and sits 190 px from the spawn. It opens at 09:00, 15 s after page load, and closes at 17:00, 4:15 after page load (`src/data/locations.json`; computed). Objectives also complete by proximity, so the quest cannot get stuck, but a first "ENTER" can fail.
- [code] The fast-travel list marks undiscovered places "🔒 Unknown", but the buttons still work: they are never disabled (`src/ui/CampusMapUI.js:348-411, 420-453`). Arriving next to the landmark then discovers it by proximity. The lock label misleads, and the travel skips exploring.

### Inferences
- Title screen for returning players: a main button "CONTINUE — Day 3 · 41/95 places · saved 2 min ago" and a secondary "New game". The New Game confirmation says what will be lost and offers to keep the Discovery Book. First-time visitors see only "PLAY".
- After each autosave (no more often than every 5 s), pulse a small pixel "Saved ✓" in a fixed corner for about 1 s, without blocking play.
- Save every value the HUD shows, or stop showing it.
- Recovery: move RESCUE into the pause menu as "I'm stuck", and offer it automatically if the player has pressed movement keys for about 3 s without moving. The pause menu should also show the current objective with a "Show on map" button.
- Make "🔒 Unknown" honest: either really lock fast travel until a place is discovered (preferred), or label it "Travel (skips discovery)".

### Gaps
- No game-specific study was found on the effect of save indicators; this relies on general usability heuristics and the handoff plan.
- Save-system engineering (migrations, recovering corrupted saves) is covered by another researcher.

## Q5. Player journey: discovery and distribution, landing and title, load and size, PWA and offline, shareable moments, feedback, analytics, playtesting, localization

### Takeaway
A game this small (about 105 KB of gzipped JS) with no backend suits instant play on itch.io and GitHub Pages, and word of mouth in campus communities. The journey breaks at the edges:
- no preview card when the link is shared;
- no favicon, install or offline support;
- an artificial loading bar and a menu before play;
- fonts loaded from Google's servers;
- no feedback channel or analytics;
- no way to share a screenshot;
- English-only text, in a pixel font that has no Indian scripts.

### Cited Findings
**Distribution and hosting**
- itch.io HTML5 games: upload a ZIP with `index.html` at its root (file names are case-sensitive), or a single HTML file — [itch.io docs](https://itch.io/docs/creators/html5) [single; search summary, fetch failed]. Forum posts quote conflicting limits: about 1,000 files, a 500 MB ZIP and 200 MB per file, while an older post shows a 500-file cap — [itch.io forum thread](https://itch.io/t/144349/html5-files-limits-are-bugging-me); [itch.io post](https://itch.io/post/2019739) [unverified].
- [code] Our build is tiny (`dist/assets/`):
  - one JS bundle of 404,506 B (106,814 B gzipped, measured);
  - one CSS file of 26,365 B;
  - `index.html` at 12,724 B;
  - an 884 KB source map.

  The setting `base: './'` (`vite.config.js:4`) suits hosting in a subfolder, and a GitHub Pages deploy workflow exists (`.github/workflows/deploy.yml:1-49`).
- First impressions and loading: see Q1 (Poki on progressive loading; Defold's "fun within ten seconds") [single sources].

**Landing and title**
- [code] `index.html` has no Open Graph or Twitter card tags, no favicon, theme colour, web manifest or service worker (grep found none). The meta description and the title-screen chips claim "78" landmarks, but the data has 95 (`index.html:7, 47`; `src/data/locations.json`). The loading bar is simulated: it adds a random 8–25% every 100 ms, then runs 0.7 s of fades (`src/ui/UIManager.js:65-87`).

**PWA and offline**
- web.dev's install criteria for Chromium browsers — [web.dev: Install criteria](https://web.dev/articles/install-criteria) [single; fetched; the page showed no date and did not mention a service-worker requirement]:
  - the site is served over HTTPS;
  - a manifest with `name` or `short_name`, 192 px and 512 px icons, `start_url`, a `display` of fullscreen, standalone, minimal-ui or window-controls-overlay, and `prefer_related_applications` absent or false;
  - the user has clicked or tapped the page at least once and spent at least 30 s on it;
  - the `beforeinstallprompt` event allows a custom install button;
  - Edge and Firefox have their own, similar criteria.

**Fonts, privacy and performance**
- [code] Three Google Fonts families load from fonts.googleapis.com: Press Start 2P, Space Grotesk 500/700 and Inter 400/600/700 (`index.html:9-11`).
- In January 2022 the Munich Regional Court ruled that embedding Google-hosted fonts sent visitors' IP addresses to Google without a legal basis, and awarded €100 in damages. Self-hosting is the usual fix, and the fonts' licences allow it — [The Register](https://www.theregister.com/2022/01/31/website_fine_google_fonts_gdpr/); [The Hacker News](https://thehackernews.com/2022/01/german-court-rules-websites-embedding.html); [WP Tavern](https://wptavern.com/german-court-fines-website-owner-for-violating-the-gdpr-by-using-google-hosted-fonts?nb=1) [confirmed; a single 2022 regional ruling, not binding across the EU]. Evidence that self-hosting is faster is only anecdotal (one developer saw 50–100 ms for Inter) [unverified].

**Analytics**
- Plausible says it uses no cookies or persistent identifiers, so it needs no consent banner under most rules (vendor claim) — [Plausible](https://plausible.io/cookieless-web-analytics).
- GoatCounter says "No tracking of personal data", uses no unique identifiers, and needs no GDPR consent notice (vendor claim) — [GoatCounter](https://goatcounter.com/). An overview list of similar tools — [awesome-privacy-friendly-web-analytics](https://www.github.com/spekulatius/awesome-privacy-friendly-web-analytics) [confirmed as vendor claims; check the current rules in each jurisdiction].

**Playtesting**
- Nielsen (NN/g, 2000): 5 users find about 85% of usability problems (one user finds about 31%), using the model N(1 − (1 − L)^n). Three rounds of 5 users are better than one round of 15. If the audience has distinct groups, test 3–4 users per group — [NN/g](https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/) [single; fetched; 26 years old and the L≈31% assumption is debated, but still standard practice].
- Thinking aloud "may be the single most valuable usability engineering method". Recruit representative users, give them representative tasks, and let them talk as they go. It works from paper prototypes to finished products, but it is qualitative — [NN/g: Thinking Aloud](https://www.nngroup.com/articles/thinking-aloud-the-1-usability-tool/); [Wikipedia: Think-aloud protocol](https://en.wikipedia.org/wiki/Think_aloud_protocol) [confirmed].

**Shareable moments**
- Web Share API: check `navigator.canShare({ files })`, then call `navigator.share({ files })`. It needs a user gesture and HTTPS, and browser support is limited, so a download fallback is needed — [MDN: share()](https://developer.mozilla.org/docs/Web/API/Navigator/share); [MDN: canShare()](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/canShare); [W3C Web Share (Recommendation, 2023)](https://www.w3.org/TR/2023/REC-web-share-20230530/) [confirmed].
- [code] No screenshot or share code exists: `toBlob`, `toDataURL` and `navigator.share` do not appear. The emote tray's "📸 Snap Photo" is only an emote (`index.html:224`).

**Localization**
- Press Start 2P covers Latin, Latin-ext, Cyrillic and Greek; no Indian-script subsets are listed — [Google Fonts](https://fonts.google.com/specimen/Press+Start+2P/about); [Fontsource](https://fontsource.org/fonts/press-start-2p/about) [confirmed for the listed scripts; the absence of Devanagari and Telugu is inferred from the subset lists].
- Language preference in India: a report by Lightbox, "India's Gaming Inflection: Non-RMG at Scale", says Hindi is the dominant language (34%), followed by Tamil and Telugu. Over 45% of gamers prefer regional content, and about 75% prefer Hindi or regional languages — [Social Samosa](https://www.socialsamosa.com/report/india-110-mn-gamers-10501831) [single; secondary coverage; the report is Lightbox's, not Lumikai's].
- Lumikai 2025: 66% of players come from outside the big metros, and women are 44–45% of gamers — [Indian Television](https://indiantelevision.com/news-headline/swipe-right-on-bharat-lumikai-unlocks-the-new-face-of-digital-play-250502/); [Outlook Respawn](https://respawn.outlookindia.com/amp/story/gaming/gaming-news/lumikai-women-now-make-up-45-of-indias-gamers) [confirmed in direction; the two sources give 44% and 45%].
- [code] All UI text is hard-coded English in the HTML, JS template strings and JSON data (for example `index.html`, `src/ui/UIManager.js:1514-1533`, `src/data/quests.json`).

### Inferences
The player journey, with the main fix at each step:
1. **Find.** Publish on an itch.io page (an HTML5 ZIP of `dist/`) and GitHub Pages. Seed it in campus communities: club and hostel WhatsApp groups, department Discords, stalls at fests, alumni groups, and the student newspaper or radio, with hooks like "find your department or hostel". Add a 30–60 s GIF of a discovery.
2. **Land.** Add a link-preview card (1200×630 pixel-art campus scene), a favicon, accurate copy ("95 real landmarks"), and "Play free in your browser · no sign-up · saves on this device".
3. **Load.** Remove the fake loading bar; the real download is about 105 KB of gzipped JS. Self-host a subset of the fonts, or use one pixel font plus the system UI font.
4. **Start.** One "PLAY" or "CONTINUE" button (see Q4).
5. **First session.** See the script in Q7.
6. **Share.** A discovery postcard: draw the canvas to a PNG with the landmark name, the pixel art and the "x/95" count, and share it through the Web Share API with a download fallback. Optionally a "my campus card" with badges and % explored.
7. **Return.** Show the install prompt after a satisfying moment (first quest done, once the 30 s engagement rule is met). Cache the ~450 KB of files for offline play. The Continue screen says what's next.
8. **Feedback.** Add "Feedback" to the pause menu, linking to a 3-question form (what confused you, what did you enjoy, what device), plus an optional Discord server or itch.io comments. Ask after the first quest, not during it (NN/g).

More recommendations:
- **Analytics.** Use aggregate, cookieless events only: page view → PLAY click → first movement → first discovery → objective 1 → Freshman Induction done → session of 10 min or more → return within 7 days. Add a one-line privacy note.
- **Playtesting.** Run 3 rounds of 5 players each, thinking aloud.
  - Groups: freshers or prospective students (who don't know the campus), seniors or alumni (who do), and mobile-only players.
  - Tasks: "start playing and get your student ID", "find your hostel", "show me how you'd share a place you found".
- **Localization.** First move all strings into a JSON dictionary. Then add Hindi and Telugu, using Noto Sans Devanagari and Noto Sans Telugu for body text and keeping Press Start 2P for English headings only. Keep official landmark names in English plus the local script. Check how canvas text renders on Android Chrome.

### Gaps
- itch.io's current official HTML5 limits were not verified (the page failed to load, and forum numbers conflict).
- No data was found on PWA install rates for web games, or on which channels bring players to campus-themed games.
- India's Digital Personal Data Protection Act was not researched with respect to analytics; check it before launch.
- The effect of fonts on load time hasn't been measured; run Lighthouse or WebPageTest before and after the change.

## Q6. Top friction points in our first session (code evidence)

### Takeaway
The biggest problems are about the order of events, not missing features:
- the game simulation starts at page load;
- the first rewards and the first objective are used up before the player has control;
- the single toast slot swallows feedback;
- by minutes 3–6, an unplayable timed event, a draining meter that does nothing and nightfall all compete for attention.

### Cited Findings
All [code]; ranked by impact on a first session.

| # | Friction | Evidence | Player impact |
|---|---|---|---|
| 1 | The simulation isn't gated by START or by pause. `init()` runs inside the constructor, so the game loop starts at page load. `isPaused` is never set true. `isGameStarted` is only checked inside `startGame`. | `src/game/Game.js:127, 217, 269, 290`; `src/ui/UIManager.js:27, 109-116`; grep of InputManager and Game found no blocking of input while a modal is open | The clock, energy and event countdown run during loading, the title screen and every menu. Keys pressed on the title screen probably move the hidden player (not run). |
| 2 | The first rewards are spent off-screen. | `src/game/Game.js:257-259` (#36 discovered at load); `:516-533` (#72 discovered on the first frame) | Level 2 and two discoveries fire behind the loading screen; the first "wow" is lost. |
| 3 | The first objective is completed automatically, and in the wrong place. The objective "Visit the Administration Building (Building 36)" is in `src/data/quests.json:9-13`, but #36 is in the east section (`src/data/locations.json`). The player spawns in the main section at (740, 320), commented "Admin Quad". | `src/game/Game.js:107-110`; the unused `startLocation` in `src/data/gameConfig.json:17-21` | The ticker shows [1/3] with nothing done, and the geography is confusing. |
| 4 | Toasts overwrite each other: there is only one slot. The reputation toast follows each discovery, and sounds play twice. | `src/ui/UIManager.js:424, 433-435`; reputation toast after discovery at `src/game/Game.js:80, 86, 148-152`; double sounds at `src/game/DiscoverySystem.js:50` + `src/ui/UIManager.js:439` and `src/game/QuestSystem.js:98` + `src/ui/UIManager.js:444` | Discovery, quest and level-up messages are replaced by "+N Reputation" in the same frame, and sounds stack up. |
| 5 | The controls text comes at the wrong time, twice. | `src/main.js:29-32` (1 s after load); `src/ui/UIManager.js:125-128` (after START) | The controls hint shows while loading, then again for 2.4 s, where the next toast probably overwrites it. |
| 6 | An artificial loading bar, and a title screen that splits the player's intent. | `src/ui/UIManager.js:65-107`; `index.html:52-71` | About 1–2 s of fake waiting. Four of five buttons open menus on top of the game, and there is no Continue or New Game. |
| 7 | The event at 3:00 can't be played or misleads. | `src/multiplayer/CampusEventSystem.js:10, 104-121, 160-167, 284-316`; `src/ui/UIManager.js:1543-1632`; the UI hooks are missing (grep) | A banner, a panel, then a blocking fake leaderboard with "CLAIM REWARDS" when nothing was earned. |
| 8 | The energy bar empties in 3:20, does nothing, and isn't saved. | `src/studentlife/StudentStats.js:23-36`; `src/ui/UIManager.js:887-892`; `src/game/Game.js:761-772, 850-861` | Players think they are doing something wrong. The tooltip "Restored by sleeping/food" (`index.html:130`) is a broken promise. |
| 9 | Night falls at 5:30. | `src/game/TimeSystem.js:35-71`; `src/data/gameConfig.json:23-26` | Half of the first session is dark, and buildings close (Admission at 4:15, Admin at 4:45). |
| 10 | No in-world guidance to objective 3, which is in another section. MHK Hostel (#13) is in the south section. Main's gates lead only to west, Amphi Valley and east (`src/data/map/worldData.js:37-74`). South is reached through Amphi Valley's trail (`:762-771`) or the Check Dam (`:873-882`). | NavigationEngine is used only for collision and surfaces (`src/game/WorldMap.js:390-405`); the ticker is text only (`src/ui/UIManager.js:239-248`) | Players must work out a route through two gates from text. |
| 11 | The HUD is overloaded from the first frame: 12 action buttons plus score, money, time, ticker, energy, sprint, chat and minimap. | `index.html:81-234` | High mental load. HUD layout is the HUD researcher's scope. |
| 12 | The game claims to be multiplayer. The chat greets "Welcome to UoH Multiplayer Campus! … chat with nearby students" (`index.html:204`). A scripted student walks a route starting at (780, 340), right next to the spawn (`src/multiplayer/NetworkManager.js:47-59`). The "Challenge" option starts a random event (`src/game/Game.js:598-600`). | as listed | Sets an expectation the game can't meet. The first prompt may be "[E] STUDENT" for a fake student rather than the quest. |
| 13 | The Admission Office may be closed when the player first arrives. It opens at 09:00, 15 s after load, and closes at 4:15. | `src/data/locations.json`; `src/game/Game.js:669-676` | The first ENTER can fail. |
| 14 | Fast travel skips exploration, and "🔒 Unknown" isn't actually locked. | `src/ui/CampusMapUI.js:348-411, 420-453`; the effective `fastTravelTo` is `src/game/Game.js:817-848`, which overrides a duplicate at `:438-479` | Undermines the core discovery loop. |
| 15 | The prompt shows "[E]" on touch devices. | `src/game/Player.js:320`; `index.html:252` | Mobile players see a key they don't have. |
| 16 | Buildings and fast travel cut instantly, while gates fade. | `src/game/Game.js:696-759, 817-848` vs the 250 ms gate fades at `:391-436` | Jarring and inconsistent. |
| 17 | The "Sem 1 Wk 1" label never changes. | `src/ui/UIManager.js:233` | The UI promises a semester system that doesn't advance. |

Check of the facts given in the brief:

| Claim in the brief | Result |
|---|---|
| A welcome toast shows after 1 s | Confirmed (`src/main.js:29-32`); a second one appears after START (`src/ui/UIManager.js:125-128`). |
| Preloader, then a title with START plus four quick jumps | Confirmed (`src/ui/UIManager.js:39-129`; `index.html:22-75`). |
| A new game spawns at (740, 320) in "main" and discovers #36 | Spawn and discovery confirmed (`src/game/Game.js:107-110, 257-259`), but #36 itself is in the "east" section. |
| The first quest is "Freshman Induction Trail" | Confirmed (`src/data/quests.json:3-4`). |
| Level-ups below 5 are toasts | Confirmed (`src/game/Game.js:135-146`). |
| A campus event starts every 180 s | Correction: the first comes 180 s after page load, later ones 240 s + 12 s after the previous event ends (`src/multiplayer/CampusEventSystem.js:10, 309-316`). |
| XP curve location | Confirmed (`src/multiplayer/UniversityProgression.js:46-49`). |
| Energy drains with no effect | Confirmed. |
| Movement and camera location | Confirmed (`src/game/Player.js`, `src/game/Game.js`). |
| Sounds | Confirmed in `src/game/AudioSynth.js`; there is no footstep sound. |

### Inferences
- One fix addresses the root cause. Add an explicit state machine (BOOT → TITLE → PLAYING ⇄ PAUSED/MENU) that gates `update()`, input, the clock, energy and the event timers. Also pause when the browser tab is hidden (`visibilitychange`). Set up new-game state (any automatic discoveries) on the first PLAYING frame, so the player sees those rewards.
- The second fix is a notification queue with priorities, merging of same-frame events, a minimum display time and a history. The plan asks for this explicitly.

### Gaps
- Not run in a browser. A quick manual test should confirm whether key presses on the title screen move the player, whether the suspended AudioContext (`src/main.js:18-27`) mutes the sounds fired at load, and whether toasts show above the loading screen.
- Each building interior, and the length of NPC dialogue (risk of text walls), were not audited in detail. It was also not checked whether the Admission Office interior has a clerk NPC.

## Q7 (objective deliverable). Prioritized recommendations and a revised script for the first 10 minutes

### Takeaway
Fix order and trust first; that is cheap and mostly uses existing code. Then add guidance and game feel, then the wider player journey. The revised first 10 minutes:
- keep the player inside the main campus section;
- give an earned first discovery within ~10 s and finish the first objective in under a minute;
- guide the player with an arrow through Amphi Valley to the hostel;
- deliver a big quest-complete moment around 6–7 minutes;
- end at a calm stopping point around 10 minutes.

All of it happens in daylight, with no modal the player didn't ask for.

### Cited Findings
These are the main sources behind the priorities; details are in Q1–Q6.
- Time to fun on web portals: Poki recommends progressive loading and tutorials that don't block play — [Poki for Developers](https://developers.poki.com/guide/easy-access) [single; search summary]. Defold proposes "fun within ten seconds" — [Defold](https://defold.com/extension-poki-sdk/best-practices) [single]. Meta proposes the 5-second test — [Meta](https://developers.facebook.com/documentation/games/overview/best-practices) [single].
- Modals only for critical moments; nonmodal for everything else — [NN/g](https://www.nngroup.com/articles/modal-nonmodal-dialog/); [NN/g Popups](https://www.nngroup.com/articles/popups/) [confirmed].
- A sheltered start that teaches through hints — [Game Developer](https://gamedeveloper.com/design/5-design-lessons-learned-from-i-the-legend-of-zelda-breath-of-the-wild-i-); [Game Rant](https://gamerant.com/zelda-breath-of-the-wild-great-plateau-tutorial-introduction-design-effective/) [confirmed]. Space out concepts and teach the why — [Acagamic](https://acagamic.com/blog/2023/game-onboarding-plan/) [single].
- Moderate juice that responds to the player's success — [Kao 2020 summary](https://improbable.com/tag/rpg/) [confirmed]; [Kao et al. 2024](https://spiral.imperial.ac.uk/entities/publication/253c32f5-d124-4a23-88b5-9aaaf114608d) [single].
- Intrinsic needs (autonomy, competence, relatedness) drive engagement — [Ryan, Rigby & Przybylski 2006](https://link.springer.com/content/pdf/10.1007%2Fs11031-006-9051-8.pdf) [confirmed]. Contingent rewards can undermine intrinsic motivation — [Deci, Koestner & Ryan 1999](https://pubmed.ncbi.nlm.nih.gov/10589297/) [confirmed, but contested].
- Visibility of system status, for save indicators — [NN/g](https://www.nngroup.com/articles/visibility-system-status/) [confirmed].
- Typical browser sessions: 11–20 min self-reported — [Poki 2026](https://poki.com/blog/state-of-web-gaming-report-2026) [single]; about 30 min U.S. telemetry — [CrazyGames via Gamespress](https://www.gamespress.com/Browser-game-platform-CrazyGames-releases-extensive-analysis-of-US-bro) [single].
- Small, iterative think-aloud tests — [NN/g 5 users](https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/) [single]; [NN/g thinking aloud](https://www.nngroup.com/articles/thinking-aloud-the-1-usability-tool/) [confirmed].
- The handoff plan's own UX rules (notification queue, pause, minimal HUD, controls shown only when relevant, no mandatory grind, avoid excessive survival meters) — `UOH_RPG_Developer_Handoff.zip` › `03_Instructions/MASTER_PROMPT.md` [internal].

### Inferences

**Prioritized recommendations.** Effort is a rough guess: S = under 1 day, M = 1–3 days, L = more than 3 days. P0 matches the plan's P0 (stability and UX).

| Pri | # | Recommendation | Effort | Code evidence | Main support |
|---|---|---|---|---|---|
| P0 | 1 | Game states (TITLE / PLAYING / PAUSED / MENU) that gate update, input, clock, energy and events; pause on modals and on `visibilitychange`. | S | Q6 #1 | Plan ("pause/resume", "prevent input leaking through menus"); NN/g |
| P0 | 2 | A notification queue (priority, merging, at least 2.5 s each, history) and a single discovery card; no routine reputation toasts; no duplicate sounds. | S–M | Q6 #4 | Plan; Kao 2024; NN/g nonmodal |
| P0 | 3 | Rebuild the first quest step: everything inside the main section, nothing completed automatically, names instead of numbers, place the spawn ~300 px from the first landmark, start the clock at 09:00. | S | Q6 #2, #3, #13 | BotW's sheltered start; Nacke |
| P0 | 4 | Title screen: "PLAY" for new players, or "CONTINUE" (with status) plus "New game". Remove the fake loading bar and the quick-jump modals; fix "78" to 95. | S | Q6 #5, #6; Q4 | Poki, Defold, Meta; NN/g |
| P0 | 5 | No timed events in the first session. Later events are non-modal with "Join / Not now". Hide the hunt and quiz until their UI exists; no fake leaderboard or "claim rewards" when nothing was earned. | S | Q6 #7 | NN/g; dark-pattern literature; SDT (autonomy) |
| P0 | 6 | Daylight onboarding: freeze or slow the clock until Freshman Induction is done. | S | Q6 #9 | (design inference) |
| P0 | 7 | Hide the energy bar until it does something; save every stat the HUD shows. | S | Q6 #8; Q4 | Plan; NN/g |
| P0 | 8 | A "Saved ✓" indicator after autosaves (throttled). | S | Q4 | NN/g |
| P1 | 9 | Arrow or compass to the tracked objective, or to the next gate when the target is in another section; minimap pin; "Show on map". | M | Q6 #10 | Plan ("map markers, waypoint distance"); BotW |
| P1 | 10 | Prompts that match the device ("Tap Ⓐ" vs "[E]"); just-in-time hints whose dismissal persists. | S | Q6 #15 | Plan; Roblox/Crunchbase (learning by doing) |
| P1 | 11 | Camera smoothing that is frame-rate independent (k ≈ 9.75) plus 16–24 px look-ahead; fades for doors and fast travel. | S | Q2; Q6 #16 | Lembcke; Keren |
| P1 | 12 | 60–100 ms acceleration and deceleration, a 4–6 px corner nudge, footstep sounds by surface. | S–M | Q2 | Celeste; Kao 2020 (moderate juice) |
| P1 | 13 | Reveal HUD buttons gradually: phone, clubs, social and emote appear after their first relevant moment (coordinate with the HUD researcher). | M | Q6 #11 | Nacke's spacing; plan "Minimal HUD" |
| P1 | 14 | Fast travel only to discovered places, never granting a discovery. | S | Q6 #14 | SDT (competence); exploration as the core |
| P1 | 15 | Tie titles to content milestones and cap the level curve (all content ≈ Level 10); give reputation a purpose or stop toasting it. | M | Q3 | Aversa; Deci et al.; plan "No mandatory grind" |
| P1 | 16 | Honest social framing: call the scripted students "campus NPCs" and remove the "Multiplayer Campus" greeting until multiplayer is real. | S | Q6 #12 | (trust; inference) |
| P2 | 17 | Link-preview tags and image, favicon, manifest with 192/512 icons, service worker for offline play; show the install prompt after the first quest. | M | Q5 | web.dev |
| P2 | 18 | Self-host a subset of the fonts, or reduce to one pixel font plus system fonts. | S | Q5 | Coverage of the Munich ruling |
| P2 | 19 | Discovery postcard: canvas to PNG, shared via the Web Share API, with a download fallback. | M | Q5 | MDN; W3C |
| P2 | 20 | Feedback link after the first quest, plus a cookieless analytics funnel. | S | Q5 | NN/g; Plausible, GoatCounter |
| P2 | 21 | 3 rounds of 5 think-aloud playtests per milestone (freshers, seniors or alumni, mobile-only players). | ongoing | — | NN/g |
| P2 | 22 | Move strings to a dictionary, then add Hindi and Telugu with Noto fonts. | L | Q5 | Lightbox/Lumikai; Google Fonts coverage |
| P2 | 23 | itch.io page and campus-community launch (clubs, hostels, fests, alumni). | S | Q5 | itch.io docs (search summary) |

**Revised script for the first 10 minutes** (new player; times count from the PLAY click; desktop with mobile notes). It assumes P0 items 1–8 plus P1 items 9–12 are done.

| Time | What the player sees and does | What the game does | Teaches / rewards | Code to change |
|---|---|---|---|---|
| Before 0:00 | The page loads in about 1–2 s, with no fake bar. The title shows a live, slowly panning pixel view of the Admin quad and one button, "PLAY". Returning players see "CONTINUE · Day 3 · 41/95 places · saved 2 min ago" and "New game". A small line reads: "Explore 95 real places on the UoH campus · saves on this device". | The world is drawn but frozen (TITLE state): no clock, energy, events or input. | Sets the promise: a real campus to explore. | `UIManager.initPreloader` / `startGame`; state machine in `Game.init`; use `SaveSystem.hasSavedGame()` |
| 0:00 | Click or tap PLAY; a 300 ms fade; morning birdsong starts (audio unlocks on this click). | Switch to PLAYING. Set the clock to 09:00 on Day 1 and freeze it, or run it at a quarter speed, until Freshman Induction is complete. Timed events are off for this session. | — | `TimeSystem`; a start flag in `CampusEventSystem` |
| 0:01–0:05 | The player stands on the Admin-quad road. The HUD shows only the objective ticker ("Get your student ID → Admission Office"), the minimap with a pin, and a menu/map/book cluster. If there's no input for 4 s, a hint appears: "WASD / arrow keys" (on mobile: "Drag to walk"). | An arrow at the screen edge points to the Admission Office (#37, ~190 px away). | Moving by doing; one goal. | `UIManager.updateHUD` ticker; new hint system |
| 0:05–0:15 | A few steps on, the player passes the Silver Jubilee Guest House (#72) and gets the first discovery card: "✨ Silver Jubilee Guest House — 1/95", a one-line fact and "+40 XP", with one chime. The card fades after about 3 s. | The discovery is earned now, not set up at load: the spawn sits ~300 px from #72. XP and reputation are folded into the card. | Discovering means walking near places; the count starts a collection. | Discovery callback; notification queue; spawn coordinates |
| 0:15–0:40 | At the Admission Office the badge reads "[E] ENTER" (mobile: "Ⓐ ENTER"). A fade leads into the interior. The clerk says 1–2 short, skippable lines: "Welcome, fresher! Here's your student ID." An optional name field defaults to "Student". (Version without dialogue: the ID is given on entry.) | Objective 1 of 3 is done, shown in a small quest-step banner. The ID CARD button appears in the HUD for the first time. "Saved ✓" pulses. | Interacting and entering buildings; the reward is an identity. | `enterInterior` fade; reveal `showStudentProfile` |
| 0:40–1:00 | Exit with a fade. The next objective is "Check in at MHK Hostel (South Campus)". The ticker and arrow now point to the Amphi Valley Gate, and the clerk's last line hints "take the trail through Amphi Valley". | The arrow targets the next gate, not the far-away building (the route comes from the gate graph in `worldData.js`). | Finding the way across sections; the why is "you need a room". | New objective-target resolver |
| 1:00–3:00 | The player walks freely across the quad toward the gate and finds 4–6 more places (North Shop Complex, CV Raman Auditorium, Hostels C/D/H, SRK Lecture Halls…) as compact cards. Level 2 arrives around the third discovery, shown in the card. On the first long road, a one-time hint: "Hold Shift / RUN to sprint"; the sprint bar appears only while sprinting. If the objective is more than 600 px away and the map hasn't been opened, a hint: "M: campus map". | The queue spaces cards at least 2.5 s apart. Footsteps change with the surface; the camera looks ahead. The game pauses while the map is open. | Sprint and map taught when needed. Curiosity (side discoveries) versus the goal (the arrow) gives the player a choice. | `Player.update`; `InputManager`; `CampusMapUI` |
| 3:00–4:30 | At the Amphi Valley Gate: a 250 ms fade and a "Amphi Valley" zone banner. A scenic lake; an Amphi Lake discovery card with lake sounds. The arrow then points to the South Campus Trail. | The existing gate transition; the queue keeps the banner and the card from colliding. | A new zone feels like a reward. | `transitionToSection`; `showZoneBanner` |
| 4:30–6:00 | South Campus: the arrow points to MHK Hostel; 1–2 more discoveries on the way. | — | — | — |
| ~6:00–7:00 | "[E] ENTER" at MHK Hostel leads to the room (bed and desk). The first big celebration: a QUEST COMPLETE card with fanfare and particles, "+500 XP · Level 3–4". The bed shows "[E] SLEEP — saves and skips to morning". | The clock resumes at normal speed. From 09:00, evening (17:00) is about 4 real minutes away, so the first 10 minutes stay in daylight. | The hostel as home base; how saving works. | `QuestSystem` callback; resume `TimeSystem` |
| 7:00–8:00 | The Discovery Book unlocks: "You've found 9 of 95 places — press J to open your Discovery Book." It opens to categories (Lakes 1/6, Rocks 0/4, Academic …) and offers three next quests to choose from: "Lakes & Dams", "Ancient Deccan Rock Explorer", "Academic Pioneer". | The game pauses while the book is open; the chosen quest becomes the tracked one. | Autonomy: the player picks the next goal; framed as a collection. | `DiscoveryBookUI`; tracked-quest selection in `QuestSystem` |
| 8:00–10:00 | The player follows the chosen quest's arrow. On the way they meet one NPC at a lake or rock, with a single-question fact quiz or a short story line. A one-time teaser toast: "Night canteen opens at 10 PM — come back tonight." Around 10:00, or when the menu opens, a gentle checkpoint: "Progress saved · Next: find Peacock Lake?" | Still no timed events. | A natural stopping point and a reason to return, without FOMO or timers. | Notification queue; save indicator |
| Later sessions | Campus events can now start. They are announced in a small panel with "Join / Not now", and results show as a toast unless the player joined. | The event clock starts only after the first quest is done and at least 15 min of active play. | — | `CampusEventSystem` |

Mobile notes:
- Show the joystick hint "Drag to walk" and the Ⓐ glyph in every prompt.
- Place discovery cards bottom-centre, above the action buttons.
- Keep the chat dock hidden in the first session.
- Make PLAY the only full-width button.

Success measures for the script, to track with cookieless events and to check in think-aloud tests (all inferred targets):
- median time from PLAY to first movement under 5 s;
- first discovery under 20 s;
- objective 1 done under 90 s;
- Freshman Induction done in under 8 min for 70% or more of starters;
- no rescue or teleport use in the first 10 min;
- at least 40% of players still playing at 10 min.

### Gaps
- The effort estimates and success targets are judgement calls, not benchmarks; check them in the first 3 × 5 playtest round.
- Not verified: whether the Admission Office (#37) has an interior with a clerk NPC, and whether the main section has a suitable NPC for an optional greeting (4 NPCs are listed in main; `src/data/npcs.json`).
- The script assumes the HUD researcher agrees to reveal HUD buttons gradually, and that the save-system researcher's design supports a Continue screen with status and a "Saved" indicator.
