# Indian campus games (and Harvard Simulator) compared with UOH Stories

Checked 17 December 2026 by playing each game's public website in a browser: its menus, settings and help screens,
and its first minutes of play. These notes are about ideas only. We copy no code, art, sounds or text from these
games.

| Game | Campus | Address |
|---|---|---|
| Tiger Days | MAHE Bengaluru | enthusiastic-gentleness-production-315b8b8f.up.railway.app |
| ManipalVerse | MIT Manipal | manipalverse.vercel.app/play |
| Pilani Simulator | BITS Pilani | pilani.space |
| Harvard Simulator (added for comparison; not Indian) | Harvard, Cambridge, USA | dev1niscool.github.io/harvard-simulator |

## What UOH Stories already has

- The real campus layout from OpenStreetMap.
- 11 hand-built landmarks.
- A discovery book of 49 places.
- A minimap and a full campus map.
- A bicycle and a scooter.
- Phone touch controls.
- Peacocks.
- Sound made in code.
- Lakes with real water and a climbable cliff.
- A form for reporting problems and requesting buildings, open to @uohyd.ac.in accounts only.

None of the three games has a discovery book with sourced facts, the wildlife, or a request form tied to a
university login. Those are ours to keep.

## Tiger Days (MAHE Bengaluru)

**What it does**

- **Start in your own hostel room.** You begin in "HB4 · Room 612", on a 6th floor whose corridor has numbered doors
  and a lift. You can also pick any of 16 starting points from a list on the title screen.
- **"Race all 32".** A timed run through 32 places, with a **shared online leaderboard** (top 100 and your rank, one
  best run per browser).
- **Explore counter.** "Explore 1/32" and a tiger collectible counter, shown on screen all the time.
- **Time of day and a clock.** A slider, and a clock you can pause or set to normal or fast speed. The time shows on
  screen (for example 5:14 pm).
- **People on campus.** You choose how busy the campus is: Calm, Lively or Packed.
- **Customise.** Guy or girl, skin, hair, top, shorts, a cap (on or off, with a colour) and a backpack.
- **Settings.** Quality (Auto, Low, Med, High), look speed and invert look.
- **Built as a single page.** One HTML file of about 800 KB with all models made in code, which keeps loading fast.
  It also runs Google Analytics.

**Better than us:** the indoor start (you begin as a student, in your room), races with a leaderboard, a living
campus with people and a clock, and character customisation.

## ManipalVerse (MIT Manipal)

**What it does**

- **Title screen with live IST time and weather** ("12:27 IST · Clear", 32°C), over a photo of the coast.
- **Weather.** One slider from a clear sky through cloud and light rain to a monsoon downpour. It changes the sky,
  fog, light, rain, wet roads and the rain sound together.
- **Campus clock.** It follows the real IST time, or you set it yourself. A "Mood" menu has presets: golden hour,
  monsoon, early morning and night.
- **Getting around.**
  - Walk, a bike, and a flying "copter" (F).
  - A list of places with **Go** (jump there) or **Walk there** (a route shown as a floating arrow or arrows on the
    ground, with distance and walking time).
  - A guided walk of 5 stops ("Show me around").
- **Welcome card.** It shows once per visit and offers the tour or a list of places to visit.
- **Highlights.** Four starter goals: visit the Student Plaza, find the lake, take a photo, wave to someone. They're
  saved on the device only.
- **Photo mode.** Photos can carry a small watermark, and they stay on your device.
- **Audio settings.** Separate volume sliders for the master volume, character and vehicles, nature, campus, weather,
  interface sounds and music; spatial sound on or off. It uses 23 free (CC0) recorded sounds.
- **Accessibility and phones.**
  - "Reduce motion" (the camera never turns by itself).
  - Touch controls: joystick or arrow pad, a left-handed layout, control size and opacity, a dead zone, auto-sprint.
  - A **battery saver** that caps the game at 30 FPS, and vibration.
  - Automatic quality that lowers itself while the frame rate is low.
- **Multiplayer, on by default.**
  - Nearby players, names and emotes, plus friends and a party feature.
  - Optional chat with players within 30 m, filtered for abuse and personal details and never saved, with a mode
    that only allows quick phrases.
  - Your position goes only to nearby players and is never stored.
- **Credits.** Every map source and each sound file is credited.

**Better than us:** weather and time of day, the route guide and "Go" jumps, the welcome card and starter goals,
photo mode, a very complete settings screen, and phone comfort options.

**Weaker:** it is very heavy. During play it showed 500–670 draw calls and 700,000–950,000 triangles, and it ran at
1 FPS in our test browser. It also put me online straight away under a random name before I chose to play with
others.

## Pilani Simulator (BITS Pilani)

**What it does**

- **Title screen.** A detailed Clock Tower landmark, the live Pilani time, a **visitor counter** ("10,238 visitors
  so far") and "1 BITSian on campus right now".
- **Name and batch.** You type a name and your batch year before you play.
- **Challenges.** You walk into a gold beacon and press Z to start one: races, "a dog to chase", with medals and
  winnings.
- **Campus life.**
  - The All Night Canteen has a menu with prices and a ₹500 wallet: Maggi ₹35, aloo paratha ₹45, egg mayo sandwich
    ₹55, cold coffee ₹40, chai ₹15.
  - A notice board where you can pin a note.
  - A security check at the main gate.
  - Dogs you can pet and toss biscuits to; they come running.
- **Cycling.** F gets on the cycle, Space does a bunny hop, B rings the bell.
- **Search the map** for any place and jump straight there.
- **Read about a place** (E) when its name appears.
- **The camera** zooms all the way in to first person.
- **Chat for everyone on campus**, a list of who's here, waving.
- **Customise.** Hair styles, and tops including a **kurta** and a hoodie, glasses, a backpack.
- **"Request a feature"** right in the menu: a text box that goes straight to the developer.
- **Settings.** Graphics quality up to Ultra, a minimap that stays north-up, a frame-rate counter and the master
  volume.

**Better than us:** the strongest feel of real campus life (canteen menu, notice board, dogs, the gate), challenges
with medals, clothes that feel Indian (the kurta), the visitor counter, and in-game feedback.

**Riskier:** open chat for everyone on campus. Stanford Simulator's open chat drew hate posts within 11 days.

## Harvard Simulator (Harvard, USA)

Not an Indian campus, but the most polished of the four, so it's here as the quality bar.

**What it does**

- **Data.** The most source data of any of them, from public US records.
  - The City of Cambridge's 3D building model: 2,635 building pieces, with roofs measured from the air.
  - 8.3 million laser-scan (LiDAR) points.
  - 8,210 trees from the city's tree inventory.
  - 2,192 reference photographs, each one credited.
  - A public **"Source statistics" page** shows what every part of the game comes from.
- **Arriving somewhere feels like a film.** Walk into an area and its name appears large in the middle of the screen
  ("Harvard Yard · Tercentenary Theatre"), then fades.
- **"Nearby detail · Look closer".** A card for a detail close to you (for example "The Widener steps"). It has a
  reference photo and an archive photo with its source, a line telling you what to notice ("Count the twelve columns
  across the portico..."), and which way to look next.
- **Campus walks.** Themed routes with their stops and length, for example "Through the Old Yard: 4 stops, 308 m",
  "Gates of the River Houses: 5 stops, 622 m" and "Signs of Harvard Square: 4 stops, 824 m".
- **Field guide.** About 100 places, sorted into types: halls, Houses, gates, shops and cafés, clubs, streets.
  - Compare each with its source photographs.
  - "Go here", with a sentence on what you'll see when you arrive.
  - "Copy location link" to share a spot.
  - "0 of 100 places visited".
- **Map.** Tap anywhere to go there. Street-photo and aerial views, and a list of undiscovered landmarks.
- **Inside buildings.** A dining hall, a House library, the Lampoon building (hold E at the door). A campus shuttle you
  can ride, small objects to pick up, and details to examine.
- **Camera.** First or third person, a field-of-view slider, and P to hide the interface for clean screenshots.
- **Moving around.** Walk, run, fly and a playful web-swing mode. Touch: drag on the left half to move, right thumb to
  look.
- **Customise.** A player tag, jacket, skin, hair and trousers, and an "Explore together" option.

**Better than us:** the sense of arrival (the big place titles), the "look closer" cards, themed walks with
distances, shareable location links, interiors, and being open about its sources (we already credit ours; a page like
theirs would build trust).

**Not for us:** the data. Indian cities don't publish 3D building models, LiDAR or tree inventories like Cambridge
does, so we can't match that from public records. Showing photos in the game would also need photos we're allowed
to show: Wikimedia Commons with credit, or photos students send with clear permission to display them. Our request
form promises photos are **not** shown in the game, so it would need a separate opt-in.

## What we can use, best first

Effort: S is a day or less, M is a few days, L is a week or more.

| # | Idea | Seen in | Effort | Why it fits UOH Stories |
|---|---|---|---|---|
| 1 | **Time of day, starting at the real IST time**, with golden hour and night (T key, plus presets in settings) | all three | M | It's already in our plan (step 1). Sunset over Buffalo Lake makes good screenshots for Reddit. |
| 2 | **Settings screen**: quality, look speed, invert look, separate volumes (nature, vehicles, peacocks), left-handed touch layout, battery saver | ManipalVerse, Tiger Days | S–M | Today we only have Sound on/off. Most players will be on phones. |
| 3 | **Map search, with "Go" for places you've found and "Walk there" with a route arrow** | ManipalVerse, Pilani | M | It makes the 49-place book useful for freshers finding their way. |
| 4 | **Welcome card and 3–5 starter goals** (find Buffalo Lake, climb the cliff, photograph a peacock, ride to SCIS) | ManipalVerse | S | It gives a reason to move in the first minute. |
| 5 | **Photo mode** (hide the interface, free camera, save a picture) | ManipalVerse, Pilani | S–M | Shareable pictures bring players back from Reddit and Instagram. |
| 6 | **Races through checkpoints** with your personal best, later a shared leaderboard | Tiger Days, Pilani | M (L for the online board) | Bike races around the lakes and the cliff. A shared board needs a small server. |
| 7 | **Campus life spots**: a canteen menu (chai, Maggi) with a play wallet, a notice board | Pilani | M | Strong nostalgia for students. Prices and menus must be real or clearly marked as made up. |
| 8 | **Students walking around**, with a calm, lively or packed setting | Tiger Days | L | The campus feels empty without them. Phones need a low default. |
| 9 | **More character choices**: kurta, saree or salwar, hoodie, glasses, backpack | Pilani, Tiger Days | M | Our player is a single fixed figure. |
| 10 | **Weather**, at least monsoon rain with wet roads and the sound of rain | ManipalVerse | L | Hyderabad's monsoon season makes for a beautiful campus. |
| 11 | **Start in your hostel room** (one interior) | Tiger Days | L | Strong, but each interior is a lot of building work. Start with one room. |
| 12 | **Visitor counter on the title screen** | Pilani | S (needs a tiny counter service) | Social proof for Reddit visitors. |
| 13 | **Multiplayer with nearby chat, quick phrases first** | ManipalVerse, Pilani | L | Only with moderation and sign-in from the start, as our plan already says. ManipalVerse's limits are a good model: 30 m range, filtered messages, nothing stored, quick phrases only by default, solo play offered first. |
| 14 | **Big place titles when you arrive somewhere** (the area name large in the middle of the screen, then fading) | Harvard | S | Cheap, and it makes the 49 discovery places feel like arrivals rather than pop-ups. |
| 15 | **"Look closer" detail cards**: something to notice, and which way to look next | Harvard | M | It fits our discovery book. Photos only from Wikimedia Commons with credit, or with the sender's explicit permission. |
| 16 | **Themed campus walks with stops and distance** ("The lakes and rocks walk, 5 stops, 1.4 km") | Harvard, ManipalVerse | M | It goes with idea 3 (routes). Good for freshers and Reddit visitors. |
| 17 | **"Copy location link"** that opens the game at a spot | Harvard | S | Shareable. It was already on our list from the earlier research ("meet me here" links). |
| 18 | **First-person camera, field-of-view slider, hide-interface key** | Harvard, Pilani | S | Small and useful, especially for screenshots. |
| 19 | **"Sources" page** listing what each part of the game comes from | Harvard | S | We have the data (OSM, Copernicus, places.json sources, the SCIS exception). It builds trust that it's honest. |

## What to avoid

- **Heavy scenes.** ManipalVerse's 700,000+ triangles and 500+ draw calls ran at 1 FPS in our test browser. Our
  budget (about 100 draw calls, 13 ms a frame on a throttled phone) is a strength to keep.
- **Joining people online without asking first.** Ask, or start solo.
- **Open chat for everyone.** See the Stanford Simulator lesson above.
- **Hidden analytics.** If we ever add analytics, say so on the About page.
- **Needing a name before play.** Let people walk in straight away.

## Suggested next steps

1. Time of day starting at the real IST time (idea 1). It uses work already planned, and it changes the whole look.
2. The settings screen (idea 2), together with the welcome card and starter goals (idea 4), and the big place
   titles (idea 14), which are cheap and very noticeable.
3. Map search with "Go" and "Walk there" (idea 3).
4. Then photo mode and races.
