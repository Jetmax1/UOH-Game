# Social and multiplayer browser worlds: lessons, safety baseline, technology and phased plan

Research notes prepared 2026-12-10 for the multiplayer roadmap of a vanilla-JS + Canvas 2D campus exploration RPG (static site, no backend, localStorage saves).

Confidence tags used on every finding:
- **[confirmed]**: two or more independent sources agree.
- **[single source]**: one source only. "(official)" means the source is the vendor's or developer's own page.
- **[unverified]**: only a search-engine summary, an aggregator or a fan page, or the sources conflict.

Prices are list prices as shown on vendor pages when checked on 2026-12-10. Most vendor pages show no effective date, so read "(seen 2026-12-10)" as the date of each price. Anything not verified for 2026 is marked. "Inferences" are my own reasoning, not claims made by the sources.

What the local code shows (read-only, not a web source):
- `src/multiplayer/NetworkManager.js` opens `BroadcastChannel('uoh_campus_multiplayer')`, sends every 65 ms (about 15 Hz), makes a random id on each page load, and seeds 16 scripted "students" with realistic full names, levels, clubs and departments.
- The same folder holds `RemotePlayer.js`, `ChatSystem.js`, `SocialSystem.js`, `ClubSystem.js`, `CampusEventSystem.js` and `UniversityProgression.js`.

---

## 1. What made Club Penguin, Habbo, Toontown, Graal Online, Gather, WorkAdventure and Roblox/Minecraft campus experiences work socially, and what failed?

### Takeaway
The worlds that lasted shared four traits:
- **Being together was easy.** You could join a stranger by walking up, with no talking or planning (Toontown battles, Club Penguin parties).
- **Talk had a safe ladder.** Expressive messages that cannot carry personal data came first (menu chat, emotes). Open chat came only behind real-world trust (Toontown's one-time "Secret Friends" codes) or heavy moderation (Club Penguin's 100+ moderators).
- **Places had identity.** Habbo rooms, igloos and accurately rebuilt real campuses gave people somewhere to be.
- **Shared moments recurred.** Monthly parties and virtual commencements gave people a reason to come back.

The failures were:
- open or poorly moderated chat in youth communities (Habbo's 2012 "Great Mute", the Club Penguin Online clone in 2020);
- cosmetics behind a paywall, which bred a "caste system";
- products tied to one temporary use case (Gather's pandemic-era events business, pandemic-era campus replicas);
- clones built on someone else's IP (Club Penguin Rewritten was raided by police in 2022).

### Cited Findings

#### Toontown Online (Disney, 2003): the developers' own ACM paper
Source for this subsection: Mine, Shochet and Hughston, "Building a Massively Multiplayer Game for the Million: Disney's Toontown Online", *ACM Computers in Entertainment* 1(1), Oct 2003 ([PDF mirror](https://www.cp.eng.chula.ac.th/~vishnu/gameResearch/design/toontownJournal.pdf)). Each finding is **[single source, primary]** unless marked otherwise.

- Toontown was built for children aged seven and older, and it aimed to bring "kid-friendly socialization" into an MMO.
- **SpeedChat** was a hierarchical, context-sensitive menu of preselected phrases.
  - The developers "initially feared that menu-based chat would be overly restrictive", but most user feedback was positive. Phrases stayed on theme, canned phrases avoided jargon, novice typists had no spelling worries, and focus tests showed it "helped to overcome shy players' inhibitions".
  - Players could not divulge personal information through SpeedChat, and chat strings were encrypted to prevent tampering.
- **Secret Friends** allowed open keyboard chat only between people who already knew each other.
  - The password could not be exchanged inside the game; players had to swap it by phone, email or ICQ.
  - Each password worked once and expired after 48 hours if unused, and the number of secret friends per player was capped.
  - Servers filtered all chat for profanity and logged open chat for use in customer complaints.
  - SpeedChat and Secret Friends (later renamed "True Friends") are also described by [toontown.wiki.gg](https://toontown.wiki.gg/wiki/Early_Development_of_Player_Communication) and [Habitat Chronicles (2007)](https://habitatchronicles.com/2007/03), which adds that the codes needed parental permission. Existence of the two systems: **[confirmed]**.
- **Players got around these limits anyway.** They "found ways to pass code strings to strangers anyway", for example by forming letters and numbers with picture frames in their houses. This comes from [Schneier on Security, 20 Jun 2007](https://www.schneier.com/blog/archives/2007/06/ubiquity_of_com.html), quoting Randy Farmer and a fan wiki. **[single source, secondary]**
- **Names.**
  - The developers found it "impossible to create an automatic filter that adequately prevented players from creating inappropriate names".
  - They added a humorous name generator drawing on "several million possible combinations".
  - Custom names had to pass client-side and server-side filters and then be approved by a customer service representative.
- **Cooperation over competition.**
  - You joined a minigame by hopping on the same trolley, and a battle "just by walking up to it". "No verbal communication or preplanning is required."
  - All players received rewards "proportional to their contribution" (which avoids kill-stealing), and experienced players were explicitly rewarded for helping newcomers.
  - There was no player-vs-player combat, no stealing or hoarding, and no trading. Every item had a fixed price.
  - A friends list showed who was online, and a "portable hole" let a player teleport straight to a friend, even on another server.
- **Short sessions.** Fishing and minigames took "just a few minutes", and Toon Tasks gave clear goals such as "Defeat 3 Cogs".
- **Architecture and trust.**
  - "The client process and communication stream cannot be trusted. All transactions from a client are treated as requests for action."
  - Client Agents validated traffic. Message Directors routed messages to processes that had "registered interest" in an area. State servers, AI (game-logic) servers and a database server sat behind them.
  - A "district" was one copy of the world holding "up to a thousand players". The current district was just an attribute on the player, so friends could chat and teleport across districts.
  - Average traffic per active user was 2 kbps in and 3 kbps out.
  - The database budget was "1 update every 5 seconds per active player". The whole system was estimated to handle about 50,000 concurrent players.

#### Club Penguin (2005–2017) and its unofficial clones
- **Launch and chat modes.** Club Penguin went public on 24 Oct 2005 ([Wikipedia](https://en.wikipedia.org/wiki/Club_Penguin)). **[single source]**
  - "Ultimate Safe Chat" limited players to a phrase menu.
  - "Standard Safe Chat" let players type, but a filter blocked profanity (including workarounds), some innocuous words, phone numbers and email addresses.
  - Blocked messages were shown to the sender but hidden from everyone else. **[single source]**
- **Moderation and bans.** In May 2007 about 70 of its roughly 100 staff policed the game. Profanity often triggered an automatic 24-hour ban, and other bans ran "from 24 hours to forever" ([Wikipedia](https://en.wikipedia.org/wiki/Club_Penguin)). **[single source]**
- **Moderation in 2013**, per [IT Pro, 2 Aug 2013, p.1](https://www.itpro.com/security/20321/club-penguin-making-child-s-play-online-safety) and [p.2](https://www.itpro.com/security/20321/club-penguin-making-child-s-play-online-safety/2):
  - More than 200 live moderators covered 190 countries, and a moderator reviewed every penguin name so it could not reveal a real identity.
  - The filter combined a blacklist with tagging: each word was tagged as a noun, verb, location, pet and so on, and combinations of tags were approved or rejected.
  - A "highly visible moderator alert button" on almost every screen sent a transcript to a moderator, who then warned or banned the player.
  - Moderators were background-checked and given six weeks of training.

  Heavy human moderation is **[confirmed]** (Wikipedia and IT Pro). The specific numbers are **[single source]**.
- **Paid membership.** Membership was required for clothing, furniture, puffles and igloo decoration. The Washington Post estimated that 90% of users did not pay, and critics described a resulting "caste system" between paid and free players ([Wikipedia](https://en.wikipedia.org/wiki/Club_Penguin)). **[single source]**
- **Parties.** There was "at least one party per month, usually with a free clothing item", plus annual Halloween, Winter Holiday and April Fools parties. Mascot characters gave items when players met them ([Wikipedia](https://en.wikipedia.org/wiki/Club_Penguin)).
  - A fan wiki says parties usually lasted about two weeks, and that monthly parties were not planned at first; they began after the success of the first three parties in 2005 ([Club Penguin Wiki](https://clubpenguin.fandom.com/wiki/Portal:Parties)).
  - Monthly cadence: **[confirmed]**. Two-week length and origin story: **[single source, fan wiki]**.
- **Scale.** About 30 million accounts by late 2007 and over 200 million registered accounts by July 2013 ([Wikipedia](https://en.wikipedia.org/wiki/Club_Penguin)). **[single source]**
- **Acquisition.** Disney bought the company in Aug 2007 for $350M plus up to $350M in earn-outs ([Wikipedia](https://en.wikipedia.org/wiki/Club_Penguin); [TechCrunch 2017](https://techcrunch.com/2017/01/31/club-penguin-is-shutting-down/), which gives a "$700 million" valuation). **[confirmed, with that nuance]**
- **Closure.** Shutdown was announced 30 Jan 2017 and servers closed 29–30 Mar 2017. The game was replaced by the mobile "Club Penguin Island", which closed in 2018 ([Variety](https://variety.com/2017/digital/games/disney-club-penguin-shut-down-1201974233); [Wikipedia](https://en.wikipedia.org/wiki/Club_Penguin)). **[confirmed]**
- **Club Penguin Online clone (May 2020).** A BBC investigation found the offensive-language filter disabled, sexual role-play, and racist and homophobic messages reaching minors. A man linked to the server was arrested on suspicion of possessing child abuse images. Disney removed the site with a DMCA notice ([GameSpot](https://gamespot.com/articles/disney-has-shut-down-a-club-penguin-clone-for-bein/1100-6477367/); [PC Gamer](https://www.pcgamer.com/uk/club-penguin-clone-with-rampant-penguin-e-sex-shut-down); [WDWNT](https://wdwnt.com/2020/05/disney-shuts-down-unauthorized-club-penguin-reboot-due-to-copyright-claims-and-child-pornography-scandal/)). **[confirmed]**
- **Club Penguin Rewritten clone (April 2022).** Three people were arrested in London on suspicion of distributing copyright-infringing material, and the City of London Police took over the site ([Kotaku](https://kotaku.com/club-penguin-rewritten-disney-arrests-shutdown-london-p-1848794609); [NME](https://www.nme.com/news/club-penguin-fan-remake-closed-as-police-make-three-arrests-3204722); [Wikipedia](https://en.wikipedia.org/wiki/Club_Penguin_Rewritten)). **[confirmed]**
- **Origin.** The creator of Penguin Chat 3, Club Penguin's precursor, says a late-2004 design document named safety as one of three problems to solve, alongside scale and revenue. Their lesson was not to design in isolation: ship something real, watch how people use it, and listen ([RocketSnail](https://rocketsnail.com/penguin-chat/)). **[single source, first-hand]**

#### Habbo (Sulake, 2000–present)
- **The June 2012 investigation.** Channel 4 News reporters posing as children found sexual and pornographic chat ([Channel 4, 12 Jun 2012](https://www.channel4.com/news/striptease-and-cyber-sex-my-stay-at-habbo-hotel); [NBC News](https://www.nbcnews.com/tech/tech-news/social-game-teens-accused-violent-pornographic-chat-flna824969)). Sulake then muted all chat site-wide, an event the community calls "The Great Mute" ([ITV, 13 Jun 2012](https://www.itv.com/news/story/2012-06-13/web-chats-halted-over-porn-claim/); [The Next Web](https://thenextweb.com/news/amidst-child-sex-scandal-habbo-mutes-its-entire-site-while-it-investigates-its-users-behavior); [Habbo Wiki](https://habbo.fandom.com/wiki/The_Great_Mute)). **[confirmed]**
- **Sulake's response.** The CEO called safety "non-negotiable" and the report a "global wake-up call". He said Sulake was working "to ensure that best-in-class moderation and detection systems are in place", which The Register read as a sign that such systems had not existed before ([The Register, 18 Jun 2012](https://www.theregister.com/2012/06/18/habbo_great_unmute/)). **[single source]**
- **Commercial fallout.** Retailers Tesco, WHSmith and GAME stopped selling Habbo gift cards ([HuffPost UK](https://huffingtonpost.co.uk/amp/entry/habbo-hotel-backlash-tesco-whsmith-game_n_1593630)). The main investor reportedly pulled out ([The Next Web](https://thenextweb.com/news/habbo-caught-up-in-child-sex-scandal-main-investor-runs-for-the-hills-ceo-pledges-to-tighten-security)). **[single source each; seen as headlines and search summaries only]**
- **Habbo Hotel: Origins (June 2024).** A near-copy of the 2005 game, it brought back public rooms such as the Welcome Lounge and Lido. Player-made guest rooms filled with "furni" appeared within hours of launch ([MacRumors](https://macrumors.com/2024/06/18/habbo-hotel-origins); [GamesRadar](https://gamesradar.com/games/mmo/habbo-hotel-returns-in-origins-a-lovingly-restored-version-of-the-iconic-mmo-as-it-was-19-years-ago-but-this-time-with-a-fresh-community-led-approach); [GamesHub](https://www.gameshub.com/news/opinions-analysis/habbo-hotel-origins-review-2642378/)). **[confirmed]**
  - One outlet warned that the classic version's thin moderation features could cause trouble ([Insider Gaming](https://insider-gaming.com/habbo-hotel-origins-2005-game)). **[single source]**

#### Graal Online (1997–present)
- Graal dates back to 1997. Its built-in level editor let non-technical players build their own levels, which were shared as "Playerworlds" ([MMOHuts review](https://mmohuts.com/review/graal-online-classic)). **[single source]**
- "Classic", the oldest world, had about 7,000 levels by mid-2003 ([GraalOnline Classic Wiki](https://goclassic.fandom.com/wiki/GraalOnline_Classic)). Today it is a 2D, Zelda-like browser and mobile game ([GraalOnline](https://graalonline.net/Worlds/Classic)). **[single source, fan wiki]**
- Who originally developed Graal is disputed between sources. **[unverified]**

#### Gather (gather.town, 2020–present)
- **Origins and funding.** Gather was founded in May 2020 in response to the pandemic. It is a 2D world where avatars interact by proximity. It raised a $26M Series A led by Sequoia in Mar 2021 and a $50M Series B in Nov 2021 ([TechCrunch, 11 Mar 2021](https://techcrunch.com/2021/03/11/sequoia-capital-puts-millions-of-dollars-into-gather-a-virtual-hq-platform/); [LiveDesign](https://www.livedesignonline.com/b2b-experience/gather-raises-50m-series-b-funding-build-its-metaverse); [YC profile](https://ycombinator.com/companies/gather-2)). **[confirmed]**
- **Market collapse.** The virtual-office category collapsed as offices reopened in 2022 ([Sacra](https://sacra.com/chat/h/f1c1c17b-9051-46ec-aa14-6cd94e3aec7d/)). Layoff figures come only from a competitor's blog. **[unverified]**
- **Gather 2.0** is a complete rebuild for remote teams ([Gather support: 1.0 vs 2.0](https://support.gather.town/hc/en-us/articles/40236526012948)). **[single source, official]**
  - New pricing from 15 Sep 2025: $15 per user per month, or $12 billed annually.
  - Recommended office size is up to 500 people on 1.0 and up to 200 on 2.0.
  - 2.0 drops custom map uploads (a "Studio" editor replaces Mapmaker) and adds features for overhearing and joining nearby conversations.
- **Spin-out.** A Gather blog post says the company becomes a "non-venture-backed", profitable small-business software company, and its AI team joins Figma. The stated reason: the remote-work product is profitable and growing but not "venture-scale" ([Gather blog](https://www.gather.town/blog/new-chapter)). **[single source, official]** The post is dated 9 Feb 2026 in search listings, but the page metadata shows a different date.

#### WorkAdventure (social design side; architecture is in section 5)
- Walking up to someone starts a video call inside a "proximity bubble" ([README](https://cdn.jsdelivr.net/gh/workadventure/workadventure@master/README.md)). **[single source, official]**
- Bubbles used to be limited to 4 people because of full-mesh WebRTC. Conversations now start peer-to-peer and move to a LiveKit media server once they pass four people. The early switch caused a 500 ms–2 s flicker, which was later made "almost seamless" ([WorkAdventure 1.31 release notes](https://workadventu.re/release/workadventure-1-31-polishing-the-user-experience/); [WorkAdventure article](https://workadventu.re/article-en/improving-the-virtual-conversation-and-communication-experience-with-workadventure/)). **[single source: two official posts from one organization]**

#### Roblox, Minecraft and Fortnite campus and school experiences
- **Blockeley (UC Berkeley in Minecraft).** Students started building on 15 Mar 2020, and more than 100 took part. The virtual commencement on 16 May 2020 included conferring of degrees, a choir and the Chancellor speaking as an avatar ([Berkeley News, 16 May 2020](https://news.berkeley.edu/2020/05/16/watch-blockeley-uc-berkeleys-online-minecraft-commencement); [KQED](https://kqed.org/arts/13879036/for-graduation-cal-students-build-blockeley-university-campus-in-minecraft)). **[confirmed]**
  - Blockeley became a student organization, held a second commencement on 15 May 2021, and started a world showing the 1893 campus and an official archive ([Berkeley News, 7 May 2021](https://news.berkeley.edu/2021/05/07/blockeleys-back-with-an-1893-campus-and-a-bancroft-library-archive/)). **[single source]**
- **Princeton on Roblox (2020).** Members of the Class of 2024 built a virtual Princeton on Roblox to keep admitted students connected during quarantine ([Daily Princetonian, Jun 2020](https://dailyprincetonian.com/article/2020/06/members-of-the-princeton-class-of-2024-unveil-virtual-interactive-campus-in-roblox)). **[single source]**
- **Utah State's "Aggie Campus Life" (Roblox).** A recruitment experience where players hang out, shoot hoops, deliver ice cream and play minigames. Sources disagree on whether it is in beta or launched in fall 2026 ([USU Today](https://www.usu.edu/today/story/usu-offers-virtual-campus-experience-through-roblox/); [Salt Lake Tribune, 18 Oct 2026](https://www.sltrib.com/news/2026/10/18/utah-state-university-creates/); [KSL](https://www.ksl.com/article/51636125/usu-uses-roblox-and-minecraft-to-reach-potential-students-in-the-virtual-world)). **[unverified: sources conflict on status]**
- **Staffordshire University (Fortnite)** describes itself as the UK's first university campus rebuilt in Fortnite, with minigames ([Staffordshire University](https://www.staffs.ac.uk/london/news/university-launches-game-changing-virtual-campus-in-fortnite)). **[single source, official]**
- **Roblox age checks for chat.** Since Jan 2026, Roblox requires a facial age estimate or ID check before any chat, worldwide ([Roblox newsroom, Jan 2026](https://about.roblox.com/newsroom/2026/01/roblox-age-checks-required-to-chat); [TechCrunch, 7 Jan 2026](https://techcrunch.com/2026/01/07/roblox-now-requires-all-users-globally-to-complete-age-checks-to-access-chat/); [Roblox newsroom, Nov 2025](https://about.roblox.com/newsroom/2025/11/roblox-requires-age-checks-limits-minor-and-adult-chat)). **[confirmed]**
  - Users are placed in six age bands: under 9, 9–12, 13–15, 16–17, 18–20 and 21+.
  - Chat is generally limited to the same or adjacent bands, with "Trusted Connections" as the exception.
  - Chat is off by default for under-9s unless a parent consents.

### Inferences
- **Co-presence is the core value; talk is secondary.** Toontown designed play so that strangers needed no conversation, and Club Penguin's menu chat was well received. For our game, seeing other real students walk past real landmarks, with emotes and a campus-themed quick-chat menu, can deliver most of the social fun before any free-text chat exists.
- **Build a communication ladder.** Emotes, then a quick-chat phrase menu, then filtered free text (adults only, moderated), then open chat only between mutual friends via one-time codes (Toontown's Secret Friends pattern). In 2026, Roblox's age-banded chat shows the industry still uses tiered chat.
- **Make cooperation the default.** Use walk-up joining, rewards proportional to contribution, and no PvP, stealing, trading or body-blocking. This copies Toontown's anti-griefing design and fits the handoff plan's "avoid grind" goal.
- **Use the real campus as the identity.** Blockeley and the Princeton and USU replicas show students value faithful campus places. Our 95 landmarks and 11 interiors are our version of Habbo's rooms.
- **Campus replicas peak around one-off moments,** such as a pandemic commencement, and then become archives or recruitment tools. Plan recurring reasons to return: weekly events, club activities and the academic calendar.
- **Club Penguin's paywall "caste system" is a warning.** Cosmetics should be earned, which matches the plan to defer monetization.
- **Name generators beat name filters.** Give players a generated fictional campus name and make custom names opt-in with filter plus manual approval. This also meets the handoff plan's "fictional display names" requirement.
- **Label the bots.** The 16 scripted students have realistic names, levels and departments. If they are shown as "online students" next to real players, users will feel misled. They should be labelled as campus NPCs and kept out of "players online" counts.
- **Don't copy, and moderate from day one.** The clone failures (CPO, CPR) show the cost of unmoderated chat among minors and of copying someone else's IP. This matches the handoff plan's rule never to copy from "University Simulator".

### Gaps
- The Game Developer (Gamasutra) Toontown postmortem could not be fetched (TLS certificate error). The ACM paper was used instead.
- I found no first-party Club Penguin engineering postmortem or GDC talk. Wikipedia and IT Pro were used.
- I found no Gather engineering write-up on its game server or networking.
- Graal Online sources are reviews and fan wikis, and its developer history conflicts between sources.
- I found no data on retention or social metrics for student-built campus replicas.

---

## 2. What is the minimal viable safety set for a public web game aimed at university students who may include minors (chat filtering, block/mute/report, rate limits, moderation workflow, privacy basics including India's DPDP Act 2023)?

### Takeaway
Build the minimum before any public chat:
- fictional, generated display names;
- emotes and phrase-menu chat for everyone;
- filtered free text only for accounts that declare they are 18+;
- block, mute and a report button that captures a transcript;
- server-side rate limits and a global chat "kill switch";
- a small human moderation queue with a published grievance contact (IT Rules 2021: acknowledge within 24 h, resolve within 15 days);
- strict data minimization.

Under India's DPDP Act, anyone under 18 is a child. Processing a child's data needs verifiable parental consent, and tracking, behavioural monitoring and targeted advertising of children are banned. These core obligations, from the DPDP Rules notified in Nov 2025, take effect about 13 May 2027, so the game should be built to comply now. Peer-to-peer networking should be avoided because it exposes players' IP addresses.

### Cited Findings

#### India: the DPDP Act 2023 and the DPDP Rules 2025
- **Children's data.** A child is anyone under 18. Data fiduciaries must get verifiable consent from a parent or guardian before processing a child's data, and must not do processing with a "detrimental effect on well-being of child" ([PRS Legislative Research](https://prsindia.org/billtrack/digital-personal-data-protection-bill-2023)). **[confirmed]** Also [Bar & Bench](https://www.barandbench.com/law-firms/view-point/childs-personal-data-and-privacy-analysing-the-draft-dpdp-rules-2025) and [Taxmann](https://www.taxmann.com/post/blog/childrens-data-verifiable-parental-consent-dpdp).
- **No tracking of children.** Section 9(3) bars tracking, behavioural monitoring and targeted advertising directed at children, whether or not consent is given ([Bar & Bench](https://www.barandbench.com/law-firms/view-point/childs-personal-data-and-privacy-analysing-the-draft-dpdp-rules-2025); [Chambers](https://chambers.com/articles/child-s-personal-data-and-privacy-analysing-the-draft-dpdp-rules-2025); [Taxmann](https://www.taxmann.com/post/blog/childrens-data-verifiable-parental-consent-dpdp)). **[confirmed by several legal commentaries; the statute text itself was not fetched]**
- **Penalties.** Up to ₹250 crore for failing to take security safeguards, ₹200 crore for breaching obligations on children, and ₹10,000 for breaching a data principal's duties ([PRS](https://prsindia.org/billtrack/digital-personal-data-protection-bill-2023)). [India Briefing](https://www.india-briefing.com/news/dpdp-rules-2025-india-data-protection-law-compliance-40769.html) gives "up to INR 2.5 billion" per breach. **[confirmed]**
- **The Rules and their phase-in.** The DPDP Rules 2025 were notified on 13–14 Nov 2025; sources give either date ([India Briefing](https://www.india-briefing.com/news/dpdp-rules-2025-india-data-protection-law-compliance-40769.html); [Legal500 / Saga Legal](https://www.legal500.com/firms/237811-saga-legal/c-india/news-and-developments/the-privacy-timer-starts-now-analysing-the-dpdp-rules-and-its-18-month-countdown); [Tribune](https://www.tribuneindia.com/news/business/govt-notifies-digital-personal-data-protection-rules-rollout-in-phases-specified-obligations-for-data-fiduciaries)). **[confirmed]**
  - The Data Protection Board took effect immediately.
  - Consent Manager rules take effect after 12 months.
  - The core duties take effect after 18 months: notices, children's data, retention and erasure, and security safeguards.
  - Sources give the 18-month date as 12 or 13 May 2027 (the DSCI brief marks Rule 10 for 13 May 2027: [DSCI insight brief](https://www.dsci.in/files/content/knowledge-centre/2025/Insight-Brief-on-DPDP-Rules.pdf)).
- **How parental consent is verified (Rule 10).** The service must check that the person consenting is an identifiable adult. It can do this with reliable identity or age details it already holds or that are given voluntarily, or with a virtual token from an authorised entity such as a DigiLocker-verified credential ([India Briefing](https://www.india-briefing.com/news/dpdp-rules-2025-india-data-protection-law-compliance-40769.html); [Bar & Bench](https://www.barandbench.com/law-firms/view-point/childs-personal-data-and-privacy-analysing-the-draft-dpdp-rules-2025); [dpdpa.com Rule 10 text, unofficial](https://dpdpa.com/dpdparules/rule10.html)). **[confirmed]**
- **Exemptions.** The Fourth Schedule exempts certain classes, such as healthcare, educational institutions and childcare, for specified purposes ([India Briefing](https://www.india-briefing.com/news/dpdp-rules-2025-india-data-protection-law-compliance-40769.html); [Gulf News](https://gulfnews.com/world/asia/india/new-law-for-digital-data-privacy-in-india-what-social-media-users-need-to-know-1.500347835)). **[confirmed]**
- **Breaches.** Affected people must be told "immediately". The Board gets an initial notice "without delay" and a detailed report within 72 hours ([India Briefing](https://www.india-briefing.com/news/dpdp-rules-2025-india-data-protection-law-compliance-40769.html)). **[single source]**
- **Notices and consent.** Notices must be clear, plain-language and itemized by purpose. There must be an easy link to withdraw consent and a published contact person ([India Briefing](https://www.india-briefing.com/news/dpdp-rules-2025-india-data-protection-law-compliance-40769.html)). **[single source]**
- **Retention.** India Briefing says data cannot be kept beyond one year of user inactivity and that users get 48 hours' notice before erasure ([India Briefing](https://www.india-briefing.com/news/dpdp-rules-2025-india-data-protection-law-compliance-40769.html)). **[unverified: other summaries tie inactivity-erasure periods to specific large platform classes, so this may be oversimplified]**

#### India: online gaming law and intermediary rules
- **Online Gaming Act 2025.** The Promotion and Regulation of Online Gaming Act 2025 (assented 22 Aug 2025) defines an "online social game" as one "offered solely for recreation, entertainment, or skill development". It may charge subscription or access fees but involves no stakes or winnings ([PRS](https://prsindia.org/billtrack/the-promotion-and-regulation-of-online-gaming-bill-2025); [India Code](https://www.indiacode.nic.in/bitstream/123456789/22148/1/a2025-32.pdf)). **[confirmed]**
  - Offering online money games carries up to 3 years in prison and/or a fine of up to ₹1 crore.
- **Online Gaming Rules 2026.** The Rules came into force on 1 May 2026 ([PIB explainer, Apr 2026](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/apr/doc2026430859401.pdf)). **[single source, official]**
  - Registration is "required only when notified by the Central Government". All e-sports must register.
  - User-safety features include "age verification, age gating, time restrictions and parental controls", reporting tools and fair-play monitoring.
  - "Every online game service provider must establish and maintain a functional grievance redressal system". Users can appeal to the Online Gaming Authority within 30 days.
- **IT Rules 2021.** Intermediaries must publish a grievance officer's name and contact details, acknowledge complaints within 24 hours and resolve them within 15 days ([MeitY FAQ mirror](https://static-ai.asianetnews.com/FAQ_Intermediary_Rules_2021.pdf); [The Next Web](https://thenextweb.com/news/what-is-grievance-officer-do-social-networks-india)). **[confirmed]**
  - Users can appeal to a Grievance Appellate Committee within 30 days; this was added by a later amendment ([MeitY FAQ mirror](https://static-ai.asianetnews.com/FAQ_Intermediary_Rules_2021.pdf)). **[single source]**

#### Industry safety patterns and tools
- **Club Penguin:** filtering, blocking of phone numbers and emails, a report button on every screen that captures a transcript, moderator review of every name, and 24-hour automatic bans. **[confirmed; see section 1]**
- **Toontown:** menu chat, one-time open-chat codes with a 48-hour expiry and a cap, logging of open chat for complaints, and a name generator with manual approval of custom names. **[single source, primary; see section 1]**
- **Habbo's 2012 crisis** forced a site-wide chat mute. **[confirmed; see section 1]**
- **Roblox Sentinel.** Roblox open-sourced Sentinel in Aug 2025. It looks for early signs of grooming across whole conversations, not single words, and humans review its flags. Roblox says it helped produce about 1,200 reports to NCMEC in the first half of 2025 ([Roblox newsroom](https://about.roblox.com/newsroom/2025/08/open-sourcing-roblox-sentinel-preemptive-risk-detection); [CTV/AP](https://www.ctvnews.ca/sci-tech/article/roblox-rolls-out-open-source-ai-system-to-protect-kids-from-predators-in-chats/)). **[confirmed]**
- **Fair Play Alliance and ADL framework.** The "Disruption and Harms in Online Gaming" framework was released in Dec 2020 ([ADL](https://www.adl.org/resources/report/disruption-and-harms-online-gaming-framework)). Its companion guide on penalty and reporting systems ([ADL](https://adl.org/resources/reports/games-framework-resource-penalty-and-reporting-systems)) makes three points relevant to us. **[single source]**
  - Players will "fit their complaints into the language you select", and may not report at all if they cannot find a matching category.
  - Some conduct is better handled by encouragement than by penalties.
  - Bad habits get harder to fix the longer they last.
- **Profanity filter library.** `obscenity` (MIT licence) matches variants such as stretched letters and Unicode lookalikes from a single pattern. Its author deliberately left out leetspeak decoding as "too error-prone" ([README](https://unpkg.com/obscenity@0.4.3/README.md); [ecosyste.ms](https://awesome.ecosyste.ms/projects/github.com%2Fjo3-l%2Fobscenity)). **[single source]**
- **Peer-to-peer exposes IP addresses.** WebRTC connection setup can reveal a user's IP addresses to other peers, and a local IP can act as a persistent identifier ([RFC 8828](https://www.rfc-editor.org/rfc/rfc8828.html); [W3C Privacy wiki](https://www.w3.org/wiki/Privacy/IPAddresses)). **[confirmed]**
- **Rate limits in existing platforms.** Supabase limits Presence to 5 calls per client per 30 s ([Supabase limits](https://supabase.com/docs/guides/realtime/limits)). Nakama recommends about one message per tick per player and drops excess input ([Nakama docs](https://heroiclabs.com/docs/nakama/concepts/multiplayer/authoritative/)). **[single source, official each]**
- **Reconnects can bypass bans.** Socket.IO warns that `skipMiddlewares: true` on reconnect can let users who were blocked during the disconnection skip validation ([Socket.IO docs](https://socket.io/docs/v4/connection-state-recovery)). **[single source, official]**

### Inferences
**Minimum safety set to build before any public chat.** This is my synthesis, mapped to the existing `ChatSystem.js` and `SocialSystem.js`.

1. **Identity**
   - Generate fictional names from campus-flavoured word lists. Custom names go through the filter and then manual approval, as at Toontown and Club Penguin.
   - No real names, photos, free-text bios, or department or year of study.
   - Profiles show only the name, a cosmetic avatar, a club badge and a level.
2. **Age gate and chat tiers**
   - At sign-up, ask "Are you 18 or older?" and store only that flag, not a date of birth.
   - Under 18 or not stated: emotes plus a phrase menu ("Campus Safe Chat"), no free text, and no friend requests except by out-of-game code.
   - 18+: filtered free text in the local and party channels, with friend-only open chat unlocked by a one-time code.
   - The DPDP requirement for verifiable parental consent starts about May 2027. Until there is a Rule 10 flow, the simplest compliant posture is probably to make server-side accounts 18+ and keep under-18 play to guest or offline modes that store as little as possible. This needs legal review.
3. **Filter**
   - Filter on the server; the client is never trusted.
   - Use a variant-aware profanity matcher plus custom Hinglish, Telugu-English and campus-slang lists.
   - Use pattern blocks for personal data: Indian mobile numbers (10 digits, including digits written out as words), emails, URLs, @handles, UPI-style IDs and "insta/snap" mentions.
   - Cap message length at about 80–100 characters.
   - Optionally show a blocked message only to its sender (Club Penguin's approach) so filter probing is less rewarding.
4. **Block, mute and report**
   - Block is stored on the server and hides chat, emotes, invites and party requests in both directions.
   - Mute is a local, per-session hide.
   - Report is one button on every player card and chat line. It sends the last 20–50 messages around the incident, player ids, room and timestamps to a moderation queue.
   - Offer a short category list (harassment, sexual content, sharing personal information, spam, cheating, other), following the FPA/ADL advice on report language.
5. **Rate limits** (server-side token buckets)
   - Chat: about 1 message per 1.5 s, burst of 3, 20 per minute, with duplicate suppression.
   - Emotes: 1 per second. Invites: about 10 per hour. Reports: about 10 per day.
   - Room joins: about 30 per minute. Movement input capped at the server tick rate.
   - Stricter limits for new accounts.
   - Automatic 10-minute mute after repeated filter hits.
6. **Kill switches** (feature flags read by the server)
   - Global free-text off, per-room chat off, new sign-ups off, events off.
   - Habbo had to mute its whole site in 2012; switches make partial shutdowns possible.
7. **Moderation workflow**
   - An admin page lists reports and transcripts, with actions: warn, 24-hour mute, 7-day ban, permanent ban.
   - Every action goes in an audit log, and there is an appeal route through a published grievance email.
   - Acknowledge within 24 h and resolve within 15 days (IT Rules), and remove sexual content much faster.
   - Name at least two moderators, so a volunteer student team is the realistic minimum.
   - Store only short chat logs: for example 30 days, or 90 days when attached to a report.
8. **Privacy basics (DPDP-ready)**
   - Collect only: account id, auth identifier, display name, the 18+ flag, game progress, and block and report records.
   - No behavioural analytics profiling, and none at all for minors (Section 9(3)). No third-party ad or tracking scripts.
   - Publish a plain-language notice and a "delete my account" button.
   - Have a breach plan that meets the 72-hour report to the Board.
   - Never use peer-to-peer connections, because they expose IPs.
9. **Gaming-law hygiene**
   - Keep in-game money non-purchasable, non-redeemable and non-tradeable, with no paid loot boxes. This keeps the game clearly an "online social game" with no stakes.
   - The project should check whether any registration category for its kind of game has been notified.
10. **Grievance contact**
    - Publish one grievance and data-protection contact, which satisfies the IT Rules and the Gaming Rules' grievance requirement at the same time.

### Gaps
- I did not fetch the official DPDP Act and Rules gazette text. Statutory wording, the exact 18-month date and the details of retention should be checked against the gazette.
- I found no authoritative answer on two legal questions:
  - whether a free student hobby project is in practice a "Data Fiduciary" with full obligations, or an "intermediary" under the IT Rules;
  - whether the educational-institution exemption could apply if the university itself operated the game.

  Both need legal advice.
- I found no well-maintained open-source profanity or PII lists for Hindi, Telugu or Hinglish.
- I found no source on the moderator-to-player staffing ratio a small game needs.
- I found no data on whether menu-only chat for under-18s reduces engagement among older teens.

---

## 3. How do these games design live events and their cadence (announcement, registration, countdown, play, results, rewards) without notification spam?

### Takeaway
Successful worlds run a few predictable big events with long windows, plus always-available small activities:
- Club Penguin held monthly parties that lasted about two weeks and gave a free item.
- Pokémon GO's Community Day is monthly, about three hours long, and announced 2–4 weeks ahead.

"Registration" is usually implicit: you walk into the area or hop on the trolley. Announcements live inside the world (newspaper, notice board), not in push notifications. Browser data shows why push should be opt-in and rare: under 1% of notifications get any interaction, and Chrome now quiets or revokes permissions for sites that over-notify. The game's current 180-second "events" are really a minigame rotation and should not be announced as events.

### Cited Findings
- **Club Penguin parties.** At least one party a month, usually with a free clothing item, plus annual Halloween, Winter Holiday and April Fools parties. Mascots appeared and handed out items ([Wikipedia](https://en.wikipedia.org/wiki/Club_Penguin)). **[single source]**
  - Parties usually lasted about two weeks ([Club Penguin Wiki](https://clubpenguin.fandom.com/wiki/Portal:Parties)). **[single source, fan wiki]**
  - In the fan remake Club Penguin Rewritten, parties were usually announced in the in-game newspaper 1–2 weeks ahead, with one party a month and a minor event in other months ([CPR fan wiki](https://clubpenguinrewritten.fandom.com/wiki/Parties_and_Events)). **[single source, fan wiki; describes the fan remake]**
- **Pokémon GO Community Day.**
  - A monthly worldwide event since Jan 2018 ([pokemongo.com](https://pokemongo.com/news/communityday)).
  - The usual window is 3 hours, sometimes 6 ([Nintendo Life](https://www.nintendolife.com/guides/pokemon-go-community-day-october-2026-time-date-and-all-previous-community-day-pokemon)).
  - Announcements come about 2–4 weeks ahead (same source), and several dates are sometimes announced at once ([PhoneArena](https://www.phonearena.com/news/Niantic-announces-the-next-three-Community-Days-for-Pokemon-GO-and-the-next-featured-pocket-monster_id107805)).

  Monthly cadence and advance notice: **[confirmed]**. Current event length: **[unverified]**, because sources show both 3 and 6 hours in 2026.
- **Toontown joining and late arrival.** Players joined a battle "just by walking up to it". A player who teleported to a friend mid-battle had the battle animation played "midstream" from the elapsed time ([ACM paper](https://www.cp.eng.chula.ac.th/~vishnu/gameResearch/design/toontownJournal.pdf)). Activities were designed to take "just a few minutes" (same paper). **[single source, primary]**
- **Blockeley's commencement** worked as a one-off live event with ceremonial structure: degrees, choir, wind ensemble and the Chancellor's address ([Berkeley News](https://news.berkeley.edu/2020/05/16/watch-blockeley-uc-berkeleys-online-minecraft-commencement)). **[confirmed; see section 1]**
- **Chrome's quieter prompts (2020).** Since Chrome 80 in Jan 2020, Chrome automatically shows quieter prompts for sites with very low notification-acceptance rates. It notes that sites asking on first arrival often have very low acceptance ([Chromium Blog](https://blog.chromium.org/2020/01/introducing-quieter-permission-ui-for.html)). **[single source, official]**
  - A USENIX Security 2021 study found that notification prompts are 74% of all permission prompts but are granted only 12% of the time on desktop and 23% on Android ([USENIX](https://www.usenix.org/conference/usenixsecurity21/presentation/bilogrevic)). **[single source; seen via search summary]**
- **Chrome auto-revocation (2025).** On 10 Oct 2025, Chrome announced on Android and desktop that it automatically revokes notification permission from sites with low engagement and high notification volume. Installed web apps are excluded. "Less than 1% of all notifications receive any interaction from users", and sites that sent fewer notifications saw higher click-through ([Google blog](https://blog.google/chromium/automatic-notification-permission/)). **[single source, official]**
- **Ready-made event building blocks.** Nakama ships tournaments that can be linked into leagues, seasonal leaderboards, and in-app notifications pushed to connected sockets ([Nakama README](https://cdn.jsdelivr.net/gh/heroiclabs/nakama@master/README.md)). **[single source, official]**

### Inferences
**Recommended event design for our game:**
- **Two tiers.**
  - "Activities": the treasure hunt, quiz blitz and sprint race can keep rotating every few minutes as ambient, opt-in things on a notice board, with no toast and no announcement.
  - "Campus Events": one weekly scheduled event (for example Friday evening IST, about 30 minutes, with repeated rounds) and one monthly "festival" (2–3 hour window, themed to the real academic calendar).
- **Lifecycle for Campus Events.**
  1. **Announce** at least a week ahead for monthly events and at least a day ahead for weekly ones. Use a notice-board object in each section, a "Campus News" app on the in-game phone, and a calendar page in the Discovery Book.
  2. **Registration** is optional. A "Remind me" toggle only produces an in-game reminder while the player is playing.
  3. **Countdown**: a non-modal clock-tower banner in the last 10 minutes, plus an ambient synthesized chime.
  4. **Play**: walk into the event zone to join, and joining mid-event is allowed (Toontown style).
  5. **Results**: posted on the board and in each player's personal summary.
  6. **Rewards**: cosmetic badges, titles or photo frames. Everyone gets a participation reward and the top contributors a small bonus, with no exclusive power items. Event cosmetics should come back later to limit fear of missing out.
- **Notification budget.**
  - At most one in-game toast per event phase, and none during quizzes, minigames or dialogue.
  - A "Do not disturb" switch in the phone app.
  - No browser push by default. If push is ever added, ask only after a player has opted into events several times, and limit it to monthly festivals.
- **Server authority.**
  - The server schedules events in UTC and computes results and rewards.
  - Treasure pickups are checked against the player's position, and quiz answers carry timestamps.
  - If more than about 50 players join, the event spills into parallel instances (Toontown-style "districts").
- **Day/night cycle.** The 12-minute in-game day is too short to anchor announced events. "Nightly" content such as the night canteen should stay ambient.

### Gaps
- I found no primary (Disney or Sulake) documentation of event-calendar practice. Club Penguin cadence details come from fan wikis.
- I found no quantitative data on the best event frequency for small social games, or on how retention responds to event cadence.
- The Chrome Security post of 11 Aug 2026 on notification permissions was only partly visible in search, so its changes are not included.

---

## 4. How do Colyseus, PartyKit / Cloudflare Durable Objects, Socket.IO on Node, Supabase Realtime, Nakama, Firebase and peer-to-peer WebRTC compare for rooms of 2–50 players with about 15 Hz movement sync?

Comparison criteria: server-authoritative validation, interest management by zone, reconnects, hosting cost on free or low tiers (dated), fit with a static GitHub Pages frontend, and authentication with minimal personal data.

### Takeaway
For a static frontend and server-authoritative 2–50 player rooms at about 15 Hz:
- **Lowest cost and least operations work:** Cloudflare Durable Objects, using the PartyServer and PartySocket libraries. There is a free tier for prototyping and the paid plan starts at $5/month. You write the sync, interpolation and social features yourself.
- **Richest game-room framework:** Colyseus, with rooms, delta state sync, per-client state views, reconnection and load-test tooling. It can be self-hosted on a VM costing a few dollars a month, or run on Colyseus Cloud from $15/month per location.
- **Most built-in social features:** Nakama (friends, groups, chat with history, parties, notifications, tournaments, device auth). It needs a Postgres-compatible database and more operations work, and hosted pricing is not public.
- **Not suitable for 15 Hz movement:** Supabase Realtime and Firebase Realtime Database are relays and data stores billed per message or per byte, with no authoritative game loop. At 15 Hz the cost grows with the square of player count. They are still useful for authentication (Supabase) or low-rate data.
- **Avoid for public play:** peer-to-peer WebRTC, which leaks IPs, scales as n², and has no authority.

### Cited Findings

#### Cloudflare Durable Objects (DO) and PartyKit / PartyServer
All DO facts below are **[single source, official]** from the [pricing page](https://developers.cloudflare.com/durable-objects/platform/pricing/) (page metadata modified 2026-11-13; prices seen 2026-12-10).
- **Plans.** Durable Objects are available on Workers Free (SQLite storage backend only) and Workers Paid.
- **Free tier, per day:** 100,000 requests and 13,000 GB-s of duration. When a limit is exceeded, further operations of that type fail.
- **Paid tier, per month:**
  - Requests: 1M included, then $0.15 per million.
  - Duration: 400,000 GB-s included, then $12.50 per million GB-s.
  - Each object is billed as 128 MB regardless of real use, and billable usage is rounded up to the next unit.
  - The page's worked examples include a "$5/mo minimum".
- **WebSockets.**
  - Incoming WebSocket messages count as requests at a 20:1 ratio. Outgoing messages and protocol pings are not charged.
  - With the Hibernation API, idle objects that can hibernate are not billed for duration. Using `accept()` without hibernation bills the whole connection time.
  - Worked example on the page: 100 objects with 100 connections each, hibernation enabled, comes to $20.65/month.
- **SQLite storage on Paid.** Billing started Jan 2026. Included per month: 25 billion rows read, 50 million rows written and 5 GB-month stored. Beyond that: $0.001 per million rows read, $1.00 per million rows written and $0.20 per GB-month.
- **PartyKit acquisition.** Cloudflare acquired PartyKit on 5 Apr 2024. Existing projects keep working, and developers can deploy to their own Cloudflare account and pay only for resources used ([Cloudflare blog](https://blog.cloudflare.com/cloudflare-acquires-partykit); [PartyKit blog](https://blog.partykit.io/posts/partykit-is-joining-cloudflare/)). **[confirmed]**
- **PartyServer and PartySocket.** PartyServer is a room-based library on Durable Objects: each room maps to one DO, it has lifecycle hooks, and hibernation is switched on with an option. PartySocket is the client, with reconnection and buffering ([cloudflare/partykit repo](https://github.com/cloudflare/partykit); [npm partyserver](https://npmjs.com/package/partyserver)). **[single source; seen via search summary; version numbers on npm and GitHub conflict]**

#### Colyseus
- **Per-client visibility and reconnection.** Version 0.16 replaced the `@filter` decorators with **StateView**, which adds or removes state items visible to a given client. This is the hook for zone-based interest management, but the docs warn it is "not optimized" for large datasets ([Colyseus docs: State View](https://docs.colyseus.io/state/view)). **[single source, official; seen via search snippet because fetching the docs failed with a TLS error]**
  - Reconnection holds a player's seat with `allowReconnection(client, seconds)`; the FAQ example uses 30 s.
  - On reconnect the `sessionId`, `auth`, `userData` and `view` are kept ([Reconnection](https://docs.colyseus.io/room/reconnection); [FAQ](https://docs.colyseus.io/faq)). **[single source, official; search snippet]**
- **Current version.** Version 0.17 has been released and changes the client package name ([Colyseus 0.17 blog](https://colyseus.io/blog/colyseus-017-is-here/); [migration guide](https://docs.colyseus.io/migrating/0.17)). **[single source, official]**
- **Colyseus Cloud pricing (seen 2026-12-10).** From $15/month per location, depending on the CPU and memory plan. Pricing is per server, with "no CCU, DAU or MAU limits" and unlimited bandwidth, and there is no free hosting tier ([colyseus.io/pricing](https://colyseus.io/pricing); [tech-insider 2026 article](https://tech-insider.org/colyseus-cloud-setup-2026/)). **[confirmed for the $15 entry price; other tiers unverified because the official page could not be fetched]**
- **Load testing.** The `@colyseus/loadtest` package runs bot clients with `--room`, `--numClients` and `--endpoint` options. About 200 connections per Node process is cited as comfortable ([Colyseus docs: Load Testing](https://docs.colyseus.io/tools/loadtest)). **[single source; search snippet]**
- **Licence.** Colyseus is widely described as MIT-licensed open source. **[unverified this session]**

#### Socket.IO on Node
- **Connection state recovery** restores a socket's `id`, its rooms, its `data` and any missed packets after a temporary disconnect ([Socket.IO docs](https://socket.io/docs/v4/connection-state-recovery)). **[single source, official]**
  - It is configured with `maxDisconnectionDuration` (the example uses 2 minutes).
  - Recovery "will not always be successful". It works with the in-memory, Redis Streams and MongoDB adapters, but not with the Redis pub/sub adapter.

#### Hosting a Node server (for Colyseus, Socket.IO or Nakama), seen 2026-12-10
- **Fly.io.** A shared-cpu-1x, 256 MB machine costs $0.0030/hour, about $2.19/month ([Fly.io pricing](https://fly.io/pricing); [2026 pricing update](https://fly.io/pricing-update/)). **[single source, official: two Fly.io pages agree]**
  - The older docs page still shows $1.94/month, which appears outdated.
  - Third-party analyses say there is no standing free allowance. **[unverified]**
  - Prices for larger machines and for data egress were not checked.
- **Render free web services.** They spin down after 15 minutes without inbound HTTP or WebSocket traffic and take about a minute to wake. Render may restart them at any time ([Render docs: free](https://render.com/docs/free); [Render changelog](https://render-www.onrender.com/changelog/free-web-services-now-remain-active-while-receiving-websocket-messages)). **[single source, official]**
  - Users have reported free-tier WebSockets closing after about 5 minutes ([Render community](https://community.render.com/t/node-js-websocket-connections-closing-after-5-minutes/4500)). **[single source]**

#### Nakama (Heroic Labs)
- **Licence and features.** Nakama is Apache-2.0 open source ([README](https://cdn.jsdelivr.net/gh/heroiclabs/nakama@master/README.md)). **[single source, official]**
  - Sign-in with a social login, email or device ID.
  - Friends and groups.
  - One-to-one, group and global chat with stored history.
  - Parties.
  - Realtime and turn-based multiplayer.
  - Leaderboards and tournaments.
  - In-app notifications.
  - Server code in Go, TypeScript or Lua.
  - Requires CockroachDB or another Postgres-compatible database.
- **Authoritative matches** ([Nakama docs](https://heroiclabs.com/docs/nakama/concepts/multiplayer/authoritative/)). **[single source, official]**
  - A match runs a server-side loop at a configured tick rate. Client messages are batched for each tick and must be validated and broadcast explicitly.
  - Best practice is about one message per tick per player, with payloads under 1,500 bytes. Excess messages may be dropped.
  - Unlike relayed matches, authoritative matches keep running after all players leave.
- **Heroic Cloud pricing.** The page shows no price ("contact sales"); plans have "No DAU/MAU/CCU limits" ([Heroic Labs pricing](https://heroiclabs.com/pricing)). **[single source, official]**
  - Aggregator sites quote "$600/month", but tie it inconsistently to Satori rather than Nakama ([toolradar](https://toolradar.com/tools/nakama/pricing)). **[unverified]**

#### Supabase Realtime and Auth (seen 2026-12-10; the pages show no dates)
- **Plan limits** ([Supabase limits](https://supabase.com/docs/guides/realtime/limits)). **[single source, official]**

  | | Free | Pro |
  |---|---|---|
  | Concurrent connections | 200 | 10,000 |
  | Messages per second | 100 | 2,500 |
  | Presence messages per second | 20 | 1,000 |
  | Broadcast payload | 256 KB | 3,000 KB |

  When throughput is too high, the server disconnects clients with a `tenant_events` error.
- **Pricing** ([Realtime pricing](https://supabase.com/docs/guides/realtime/pricing); [Supabase pricing](https://supabase.com/pricing)). **[single source, official]**
  - Free: 2M messages and 200 peak connections per month.
  - Pro: $25/month, with 5M messages and 500 peak connections included, then $2.50 per million messages and $10 per 1,000 peak connections.
  - Free projects are "paused after 1 week of inactivity".
- **How messages are counted.** "Each broadcast message counts as one message sent plus one message per subscribed client that receives it". Overage is billed in rounded-up 1M packages ([Realtime messages usage](https://supabase.com/docs/guides/platform/manage-your-usage/realtime-messages)). **[single source, official]**
- **Auth.** Free includes 50,000 monthly active users and Pro 100,000, then $0.00325 per MAU ([pricing](https://supabase.com/pricing)). **[single source, official]**
  - The built-in email provider sends only 2 emails per hour, so magic links in production need custom SMTP ([Auth rate limits](https://supabase.com/docs/guides/auth/rate-limits)). **[single source, official]**

#### Firebase (seen 2026-12-10; the page shows no effective dates for these products)
- **Realtime Database** ([Firebase pricing](https://firebase.google.com/pricing)). **[single source, official]**
  - Spark (free) plan: 100 simultaneous connections, 1 GB stored and 10 GB/month downloaded.
  - Blaze plan: $5/GB stored and $1/GB downloaded beyond the free amounts, with 200,000 connections per database.
- **Authentication.** 50,000 MAU free on both plans ([Firebase pricing](https://firebase.google.com/pricing)). **[single source, official]**
- Anonymous auth and email-link sign-in limits were not shown on the page. **[unverified]**

#### Peer-to-peer WebRTC
- **IP exposure.** Peer connections can reveal users' IP addresses to each other ([RFC 8828](https://www.rfc-editor.org/rfc/rfc8828.html); [W3C](https://www.w3.org/wiki/Privacy/IPAddresses)). **[confirmed]**
- **Scaling.** A full mesh needs n(n−1)/2 connections, and the uplink becomes the bottleneck ([freeCodeCamp](https://www.freecodecamp.org/news/how-webrtc-scales-signaling-nat-traversal-and-the-mesh-sfu-mcu-tradeoff/); [BlogGeek.me](https://bloggeek.me/webrtc-p2p-mesh/)). **[confirmed]**
- **Practical cap.** WorkAdventure capped full-mesh bubbles at 4 people ([release notes](https://workadventu.re/release/workadventure-1-31-polishing-the-user-experience/)). **[single source, official]**

#### Static frontend (GitHub Pages)
- **Limits.** Published sites can be at most 1 GB, with a soft bandwidth limit of 100 GB/month ([GitHub docs](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)). **[single source, official]**
- **Restrictions.** Pages is "not intended for or allowed to be used as a free web-hosting service to run your online business", and sites "shouldn't be used for sensitive transactions like sending passwords or credit card numbers" (same page).

#### Smoothing and bandwidth references
- **Interpolation.** Remote players are drawn about 100 ms "late", blending between two authoritative snapshots ("show the other players in the past relative to the user's player"). Dead reckoning fails when movement changes abruptly ([Gabriel Gambetta](https://www.gabrielgambetta.com/entity-interpolation.html)). **[single source; a widely used reference]**
- **Bandwidth benchmark.** Toontown averaged 2 kbps in and 3 kbps out per active user in 2003 ([ACM paper](https://www.cp.eng.chula.ac.th/~vishnu/gameResearch/design/toontownJournal.pdf)). **[single source, primary]**

### Inferences
**Comparison for our case:** 2–50 players, about 15 Hz, a static frontend, a JavaScript team and a near-zero budget.

| Option | Server authority | Zone interest management | Reconnect | Cost, free or low tier (2026-12-10 prices) | Static-site fit | Minimal-PII auth |
|---|---|---|---|---|---|---|
| **Cloudflare DO + PartyServer** | Yes. One DO per room runs our JS validation. | Build it yourself: one DO per section or instance plus an in-room zone grid. | PartySocket auto-reconnects; we restore state ourselves. | Free: about one always-on room. Paid: $5/month base, then very cheap per player-hour (calculations below). | Excellent: WSS to `*.workers.dev` or a custom domain. | Build it: signed guest tokens. Can verify Supabase or OAuth JWTs. |
| **Colyseus** | Yes, built in (rooms and state). | StateView per client. | `allowReconnection` built in. | VM about $2–6/month (256 MB is $2.19; 512 MB–1 GB not verified). Colyseus Cloud from $15/month. Render free tier unreliable. | Good: needs a TLS domain for WSS. | Use our own tokens or an external provider. |
| **Socket.IO + Node** | Yes, but we write the game loop. | Rooms only; zones built by us. | Connection state recovery (does not work with the Redis pub/sub adapter). | Same VM costs as Colyseus. | Good. | Our own. |
| **Nakama** | Yes (authoritative matches). | Match labels; zones built by us. | Socket reconnects; match rejoin logic is ours. | VM plus Postgres (not costed). Heroic Cloud price not public. | Good (nakama-js client). | Device-ID auth is built in, which is ideal for minimal PII. |
| **Supabase Realtime** | No, relay only. | Channels per zone. | supabase-js reconnects. | Free 2M messages per month. 15 Hz broadcast costs grow with N² (below). | Excellent. | Strong: magic link or OAuth, 50k MAU free (custom SMTP needed). |
| **Firebase RTDB** | No (only rule-based write checks; not verified here). | Data paths per zone. | SDK reconnects. | Spark: 100 connections and 10 GB/month. Cost grows with N² bytes (below). | Excellent. | Firebase Auth, 50k MAU free. |
| **WebRTC P2P** | No (some peer is trusted). | None. | Hard. | Signaling and TURN still needed. | OK. | Leaks IPs, so unsuitable. |

**Cost calculations.** These are my arithmetic using the dated prices above; message sizes are assumptions.
- **Cloudflare DO, requests.**
  - One player sending 15 messages per second for an hour sends 54,000 incoming messages, which bill as 2,700 requests at the 20:1 ratio.
  - So the 1M included requests cover about 370 player-hours a month.
  - Beyond that, every 1,000 player-hours cost about $0.41.
- **Cloudflare DO, duration (worst case).** A room that never idles, for example because it runs a server tick loop, uses 0.125 GB × 3,600 s = 450 GB-s per room-hour.
  - The 400,000 GB-s included covers about 889 room-hours a month, roughly one room running 24/7.
  - Beyond that it costs about $0.0056 per room-hour.
- **Cloudflare DO scenarios.**

  | Scenario | Usage | Monthly cost |
  |---|---|---|
  | Closed beta | 1 room, 20 players × 2 h/day (1,200 player-hours) | ≈ $5 + $0.45 = **$5.45** |
  | Public, worst case | 6 section rooms always on, 10,000 player-hours | ≈ $5 + $25 + $3.90 = **≈ $34** |
  | Public, event-driven rooms | Same, but rooms process messages without a tick loop, so they hibernate between messages | Closer to **$5–10** (estimate) |

- **Cloudflare DO, free plan.** 13,000 GB-s/day is about 29 room-hours a day, so roughly one always-on room.
  - The 100,000 requests/day allow 2M incoming messages a day if the 20:1 ratio also applies on Free. That is about 37 player-hours a day at 15 Hz. Whether the ratio applies on Free is not verified.
  - This is enough for a two-client prototype and small playtests.
- **Supabase Realtime.** With N players each broadcasting at 15 Hz in one channel, the billed count is 15N (sent) + 15N(N−1) (received) = **15N² messages per second**.

  | Players (N) | Billed messages | What it means |
  |---|---|---|
  | 2 | 60/s, 216k/hour | The Free quota (2M/month) lasts about 9 hours of play |
  | 10 | 1,500/s, 5.4M/hour | Pro's 5M included lasts about 55 minutes; then about $13.50 per hour of play |
  | 50 | 37,500/s, 135M/hour | About $337 per hour |

  The per-second caps (Free 100/s, Pro 2,500/s) may also be exceeded at about 3 and 13 players respectively, depending on how the cap counts fan-out (not verified). Supabase should be kept for authentication and low-rate features.
- **Firebase RTDB.** Assuming about 100 bytes per position update delivered, including overhead, download volume is N(N−1) × 5.4 MB per hour.

  | Players (N) | Download per hour | What it means |
  |---|---|---|
  | 2 | 10.8 MB | Negligible |
  | 10 | 486 MB | Spark's 10 GB/month lasts about 20 hours of play; on Blaze about $0.49 per hour |
  | 50 | 13.2 GB | About $13 per hour |

  Spark also caps the game at 100 concurrent connections.
- **Bandwidth for the server options.** Assume the server sends batched snapshots at 15 Hz with about 12 bytes per visible player in binary plus a 20-byte header.
  - 10 visible players: about 17 kbps per client.
  - 50 visible players: about 74 kbps per client, or about 1.7 GB/hour of egress for 50 clients.
  - JSON is roughly 3–5× larger.
  - Zone interest management, sending only when something changes, and binary encoding matter well before 50 players. Toontown's 2–3 kbps per user shows what event-driven updates can achieve.
- **Recommended architecture (primary).** A static site on GitHub Pages, Cloudflare Pages or similar, plus a Cloudflare Worker and Durable Objects.
  - A Worker acts as the gateway: it checks the origin, verifies tokens and applies rate limits.
  - A `SectionRoom` DO is keyed `section:instance`, for example `main:1` or `east:2`. Interiors are zones inside the section DO.
  - A `Player` DO, or SQLite in DO storage, holds progress: XP, currency, inventory, reputation and club membership.
  - A `Social` DO holds friends, parties and blocks. A `Moderation` store holds reports and audit logs.
  - The client keeps its existing renderer and gets a `WebSocketTransport` alongside the current `BroadcastChannelTransport`, so the BroadcastChannel transport stays available for offline development.
- **Fallback architecture.** Colyseus on one small VM (Fly.io or similar) if the team prefers a classic Node server and built-in schema sync, or Colyseus Cloud ($15/month) to avoid running servers.
- **When to pick Nakama.** Only if ready-made friends, groups, chat history, parties and tournaments outweigh running Postgres and learning its runtime.
- **Authentication with minimal personal data.**
  - Phases M1–M2: start with a server-issued signed guest token stored in localStorage, holding no personal data.
  - For accounts, add magic link or Google OAuth through Supabase Auth (free for 50k MAU). Keep only the provider's user ID and a generated display name in game storage.
  - Never build password forms on GitHub Pages (GitHub's own guidance).
  - Email is personal data, so it must be covered by the privacy notice and by account erasure.

### Gaps
- The Colyseus docs and pricing pages could not be fetched (TLS certificate errors). Its tier prices beyond $15, its licence, and the exact StateView and reconnection APIs in 0.17 were taken from search snippets.
- I did not verify whether Cloudflare's 20:1 WebSocket ratio applies to the Free plan's 100,000 requests/day, or whether Cloudflare charges egress for WebSocket traffic.
- Fly.io prices for machines larger than 256 MB, egress charges, and current free credits were not verified. Hetzner, Oracle Cloud free tier and Railway were not checked.
- Heroic Cloud (Nakama) prices are not public. The $600/month figure is unverified.
- I found no first-hand benchmarks of CPU per room for Durable Objects or Colyseus at 50 players × 15 Hz. A load test is required.
- Firebase anonymous auth and Supabase anonymous sign-ins were not verified for 2026.
- How Supabase's per-second message cap counts fan-out is not documented on the pages read.

---

## 5. WorkAdventure is open source: what can be learned from its architecture, without copying code?

### Takeaway
WorkAdventure separates responsibilities:
- a web client (Svelte plus the Phaser game engine);
- a connection hub, the "pusher", that talks to clients over WebSockets;
- a "back" server that manages rooms and proximity groups;
- a map-storage service;
- a shared Protocol Buffers message schema.

It manages interest with a grid of rectangular zones: each client subscribes to the zones its viewport covers, and enter, move, leave and emote events go only to a zone's listeners. It went from peer-to-peer bubbles capped at 4 people to automatic hand-off to a media server. Most of the code is AGPL-3.0 with the Commons Clause, so the lesson is the patterns, not the code.

### Cited Findings
- **Repository layout** ([README via jsDelivr mirror of the GitHub repo](https://cdn.jsdelivr.net/gh/workadventure/workadventure@master/README.md)). **[single source, official]**
  - `play/`: the web app (Svelte and Phaser), the pusher, and the Room API server.
  - `back/`: "manages rooms and proximity groups".
  - `map-storage/`: used by the map editor.
  - `messages/`: Protocol Buffers definitions shared by the services.
  - `desktop/`: an Electron app.
  - `tests/`: end-to-end tests using Playwright.
- **Licence.** "Most of WorkAdventure is licensed under the GNU Affero General Public License v3 with the Commons Clause." The Room API client library is MIT, and the Enterprise edition and admin dashboard are separate ([README](https://cdn.jsdelivr.net/gh/workadventure/workadventure@master/README.md)). **[single source, official]**
- **The pusher's role (older developer docs).** It centralizes connections, talks to clients over WebSocket tunnels, and calls the back server and an optional admin API for data and permissions ([developer docs on a fork mirror, possibly outdated (2020–2022)](https://git.bstly.de/_Bastler/partey_workadventure/raw/branch/main/docs/dev/README.md)). **[unverified: seen via search summary of a fork]**
- **Zone-based interest management**, from the back server's `PositionNotifier` module, described in prose here and not copied ([source file](https://cdn.jsdelivr.net/gh/workadventure/workadventure@master/back/src/Model/PositionNotifier.ts)). **[single source, primary code]**
  - The map is divided into a grid of zones of fixed width and height. A position maps to a zone by integer-dividing its coordinates, and zones are created lazily.
  - When a player crosses a zone border, they leave the old zone (told where they are going) and enter the new one (told where they came from). Moves within one zone notify only that zone.
  - A client's connection subscribes to each zone it watches and receives the zone's current occupants as an initial snapshot. Which zones to watch is decided outside this module, from the player's viewport.
  - Emotes and player-detail updates go to the zone of the player's current position.
  - A helper returns all users in the 3×3 block of zones around a given zone.
- **Proximity bubbles.** Bubbles were capped at 4 by full-mesh WebRTC. Now a conversation starts peer-to-peer and moves to LiveKit (a selective forwarding unit) once it passes four people. The LiveKit side is brought up before P2P is shut down, so the switch is "almost seamless" ([1.31 release](https://workadventu.re/release/workadventure-1-31-polishing-the-user-experience/); [article](https://workadventu.re/article-en/improving-the-virtual-conversation-and-communication-experience-with-workadventure/)). **[single source: two official posts]**
- **Migration from Gather.** WorkAdventure markets itself to teams moving off gather.town ([1.27 release page](https://workadventu.re/release/workadventure-1-27-0-the-road-to-workadventure-2/)). **[single source; page title seen in search only]**

### Inferences
**Patterns to reuse, in our own clean-room code:**
1. **Separate the gateway from the simulation.**
   - Gateway (the Worker, or the Colyseus `onAuth` hook): authentication, origin check, rate limiting, message validation and fan-out.
   - Room simulation: positions, zones, proximity groups, events.
   - Persistence and admin: progress, reports, moderation.

   This mirrors Toontown's client agent, state and AI servers, and database, and WorkAdventure's pusher, back server and storage.
2. **Two-level interest management.**
   - Level 1: our six campus sections (main, east, south, west, amphi_valley, checkdam_buffer) are separate rooms.
   - Level 2: inside a section, a zone grid of about one screen per cell. The client sends its current zone or viewport, and the server sends full-rate updates only for the 3×3 neighbourhood. Further-away players get low-rate presence (1–2 Hz) or just a count.
   - Interiors are zones within their section room.
   - Going through a gate means leaving one room and joining another, after the server checks the gate's adjacency and the player's position.
3. **A "local" chat channel defined by server-side zone or proximity membership,** never by the client. This fits the existing local, party, club and event channels in `ChatSystem.js`.
4. **One shared, versioned message schema.**
   - WorkAdventure uses Protocol Buffers. We can start with JSON messages carrying `type` and `v` fields, defined in one module shared by client and server.
   - Move to a compact binary encoding only if bandwidth measurements require it.
5. **Map data on the server.**
   - WorkAdventure works from map files (a map-storage service). Our maps are generated by code.
   - To validate movement, the walkability and collision grid must be exported, or the deterministic map-generation module shared, so the server knows which tiles are walkable.
6. **Voice and video are a separate, large infrastructure step:** P2P only up to about 4 people, then a media server, with IP-exposure risk on P2P. This supports deferring voice, as the handoff plan says.
7. **End-to-end multi-client tests with Playwright,** as in WorkAdventure's `tests/` folder.
8. **Do not copy code.** Because of the AGPL-3.0 + Commons Clause licence, copying code would bring copyleft obligations and sale restrictions. Studying the structure and writing our own implementation is the safe route, and it matches the handoff plan's "never copy code" rule.

### Gaps
- I could not find current official architecture documentation (the `docs/dev` path returned 404 in the official repo). The description of the pusher comes from an older fork mirror.
- I did not confirm WorkAdventure's zone size, how clients compute their viewport and send it to the pusher, or how multiple back servers are sharded.
- WorkAdventure's chat (a Matrix hostname appears in its local setup notes) and its moderation features were not researched.

---

## 6. What phased plan is recommended: what to build first, what to defer, and how to test with two clients?

### Takeaway
1. **M0:** refactor behind a transport interface; no server.
2. **M1:** a private two-client prototype with server-authoritative movement, presence, emotes and quick-chat phrases only, so no free-text moderation is needed. Cloudflare's free tier costs $0.
3. **M2:** an invite-only closed beta (18+ accounts, at most about 20 per room) adding friends, parties, block/mute/report, filtered chat, a moderation queue, and a server-owned clock, economy and events. About $5/month.
4. **M3:** public instances of 10–50 players, only after load tests. About $5–35/month plus moderator time.

Deferred: voice and video, trading, housing, monetization, direct messages between strangers, free text for under-18s, user-generated content and web push.

Testing: start with two isolated browser sessions on two different networks, then move to scripted multi-client tests (Playwright contexts or WebSocket bots), latency and packet-loss injection, reconnect drills, and a 50-bot load test per room.

### Cited Findings
- **Local code.** The current prototype sends about every 65 ms over a BroadcastChannel, which only links tabs in the same browser profile, and adds 16 scripted students with realistic profiles (`src/multiplayer/NetworkManager.js`: channel and send interval at lines 13–45, scripted students from line 47). **[local code]**
- **Sync and reconnection references.**
  - Remote interpolation of about 100 ms ([Gambetta](https://www.gabrielgambetta.com/entity-interpolation.html)). **[single source]**
  - Nakama's tick-rate advice: start low and raise it in steps of 1–2; about one message per tick per player ([Nakama docs](https://heroiclabs.com/docs/nakama/concepts/multiplayer/authoritative/)). **[single source, official]**
  - Colyseus reconnection holds a seat for N seconds, with 30 s in the FAQ ([FAQ](https://docs.colyseus.io/faq)). **[single source; snippet]**
  - Socket.IO's recovery window example is 2 minutes, and its docs warn that recovery can fail ([Socket.IO](https://socket.io/docs/v4/connection-state-recovery)). **[single source, official]**
- **Testing references.**
  - Colyseus's load-test tool runs about 200 bot connections comfortably per process ([Colyseus loadtest](https://docs.colyseus.io/tools/loadtest)). **[single source; snippet]**
  - A multiplayer-testing guide warns that local testing has "zero latency between" clients on one machine, and suggests headless Playwright or Puppeteer clients alongside one manual tab ([Abratabia guide](https://www.abratabia.com/game-testing/multiplayer-testing.php)). **[single source]**
  - WorkAdventure runs end-to-end tests with Playwright ([README](https://cdn.jsdelivr.net/gh/workadventure/workadventure@master/README.md)). **[single source, official]**
- **Precedents for scale and safety.**
  - Toontown capped each copy of the world at about 1,000 players and let friends teleport across copies ([ACM paper](https://www.cp.eng.chula.ac.th/~vishnu/gameResearch/design/toontownJournal.pdf)). **[single source, primary]**
  - Habbo's whole-site mute ([ITV](https://www.itv.com/news/story/2012-06-13/web-chats-halted-over-porn-claim/)) is the reason to build chat kill switches. **[confirmed; see section 1]**
- **Legal milestones.**
  - The DPDP core obligations take effect around 13 May 2027 ([India Briefing](https://www.india-briefing.com/news/dpdp-rules-2025-india-data-protection-law-compliance-40769.html); [DSCI](https://www.dsci.in/files/content/knowledge-centre/2025/Insight-Brief-on-DPDP-Rules.pdf)). **[confirmed]**
  - The Gaming Rules' grievance requirement has applied since 1 May 2026 ([PIB](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/apr/doc2026430859401.pdf)). **[single source, official]**

### Inferences

#### M0: groundwork, no backend (about 1–2 weeks of work)
- **Transport interface.** Add a `Transport` interface (`connect`, `send`, `onMessage`, `close`) with two implementations: the existing BroadcastChannel transport for offline and local development, and a new WebSocket transport.
- **Protocol v1.**

  | Direction | Messages |
  |---|---|
  | Client to server | `hello`, `join{section, instance}`, `input{seq, t, x, y, dir, anim}`, `emote{id}`, `quick{phraseId}`, `leave` |
  | Server to client | `welcome{you, serverTime, worldEpoch, rate}`, `snapshot{tick, players[]}`, `presence`, `error` |

- **Movement on the client.**
  - Send movement only while the player is moving or has just stopped, at most 15 Hz.
  - Draw remote players about 100 ms in the past with an interpolation buffer.
  - Snap the local player back gently when the server corrects it.
- **Bots.** Re-label the 16 scripted students as NPCs ("Campus NPC" tag), keep them out of any "players online" figure, and disable them while real players are present in a section.
- **World time.** Derive the time of day from server time when online (`worldTime = (serverNow − worldEpoch) × rate`). Sleeping only restores the player's own energy and fades their own screen; it never advances shared time (handoff requirement).
- **Events.** Rename the 180-second events as "activities" (see section 3).

#### M1: two-client prototype (private URL, no accounts, $0)
- **Server.**
  - One room per section (Cloudflare DO through PartyServer, or a Colyseus room).
  - Validates every input: maximum speed with about 20% tolerance, walkable tiles from the shared collision grid, section bounds, and gate transitions only at gate tiles.
  - Owns positions and broadcasts batched snapshots at 10–15 Hz.
  - Handles join and leave presence, emotes and quick-chat phrase IDs. There is no free text, so no moderation is needed yet.
- **Identity.** A server-signed guest token plus a generated fictional name, stored in localStorage. No personal data.
- **Two-client test matrix.**
  1. Two isolated sessions on one PC: a normal and a private window, or two browser profiles.
  2. PC plus phone on a different network, such as a mobile hotspot, to get real latency.
  3. A Playwright script with two browser contexts that walk scripted paths. It checks that each sees the other within X px after Y ms, that gate transitions and interiors work, and that emotes and quick-chat are delivered.
  4. Injected latency (100–300 ms) and packet loss: a server-side delay switch plus Chrome DevTools throttling.
  5. Reconnect drills: airplane mode for 5–30 s, backgrounding the mobile tab, a laptop sleeping, a server restart.
  6. Cheat probes: send teleport and speed-hack inputs by hand and confirm the server rejects them.
- **Exit criteria.**
  - Remote movement looks smooth at 150 ms RTT.
  - No invalid position is ever accepted.
  - Reconnecting within 30 s puts the player back in the same room and position.
  - Measured message rates and cost per player-hour are recorded.

#### M2: closed beta (invite codes, 18+ accounts, at most about 20 per room, about $5/month)
- **Accounts.** Magic link or Google OAuth through Supabase Auth (free tier, custom SMTP), or our own email-less tokens. Store only the auth subject ID, display name, the 18+ flag and progress.
- **Social.** Mutual friends, server-side parties, block, mute, and report with transcript. Free-text chat with filtering for 18+ in the local and party channels. Club channels later.
- **Safety operations.** Moderation dashboard, rate limits, kill switches, privacy notice, a published grievance and data contact, short log retention, account deletion.
- **Moved to the server.** The world clock; event scheduling, results and rewards; XP, currency, inventory and reputation changes (the server computes them and the client only displays them). Anti-cheat checks on treasure pickups and timestamps on quiz answers.
- **Load test.** 50 WebSocket bots per room moving realistically at 15 Hz, using the Colyseus loadtest tool or a small Node script with a WebSocket library. Measure server CPU, messages per second, egress and cost, and find where smoothness breaks down.

#### M3: public launch (instances of 10–50 players, set from load-test results; about $5–35/month plus moderator time)
- **Instances.** Spawn instances such as `main:2` automatically when a room reaches its cap. "Go to friend" works across instances (Toontown's districts).
- **Events.** Events can spill into parallel instances.
- **Operations.** Monitoring and alerting, abuse-trend review, and a weekly moderator rota.
- **Under-18 path.** Either stay 18+ for accounts, or build a Rule 10 verifiable-parental-consent flow before May 2027, with under-18 accounts limited to phrase chat. Get legal advice.

#### Deferred (all phases)
- Voice and video.
- Trading and player markets.
- Housing or room decorating.
- Real-money purchases or any monetization.
- Direct messages between non-friends.
- Free text for under-18s.
- Custom names without approval, and other user-generated content.
- Global cross-instance chat.
- Browser push notifications.
- Cross-device account linking beyond the single auth provider.

#### What to build first
Presence plus emotes plus quick-chat phrases on server-authoritative movement. It has the highest social payoff for the lowest safety and moderation risk, and it exercises the whole network stack, including interpolation, reconnect and zones, before any persistence or economy work.

### Gaps
- There are no measured numbers yet for our own message sizes, CPU per room or smoothness under latency on Indian mobile networks. Those come from the M1 and M2 tests.
- I did not fetch Playwright's official docs on browser contexts, so the two-context test approach is based on general practice plus WorkAdventure's use of Playwright.
- Moderator staffing needs and legal review costs are unknown.
- I found no data on how campus-based players actually split between under-18 and 18+.
