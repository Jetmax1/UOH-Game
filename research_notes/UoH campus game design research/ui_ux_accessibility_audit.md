# UI/UX, Touch Controls and Accessibility — Best Practices and Audit of "UOH Campus Adventure"

Researcher notes, 2026-12-10. Scope: UI, input, readability and accessibility only (onboarding, game feel and pacing are covered by another researcher).

- **Code evidence** refers to the repository at HEAD `7ae50a7` (2026-11-10; working tree clean apart from untracked files). Paths are relative to the project root.
- **Runtime evidence** comes from the `dist/` build of the same commit (built 2026-11-10 15:02, one minute before that commit). It was served read-only from localhost and driven with headless Microsoft Edge via the Chrome DevTools Protocol at six viewports. Press Start 2P loaded correctly (`document.fonts.check` = true). All sizes are CSS px.
- **Confidence tags:**
  - **[confirmed]**: two or more independent sources.
  - **[single]**: one source.
  - **[unverified]**: plausible but not verified in this session.
  - **[code]**: verified by reading the code.
  - **[runtime]**: observed in headless Edge.
  - **[computed]**: WCAG contrast formula applied to the CSS colours.
- **Research limits:**
  - The shared web-search budget ran out mid-task.
  - gameaccessibilityguidelines.com and gamedeveloper.com could not be fetched (TLS certificate errors), so the Game Accessibility Guidelines (GAG) claims rely on search-result summaries of the GAG pages. These are flagged "via search summary".
  - The learn.microsoft.com Xbox Accessibility Guidelines (XAG) pages now say they are archives. The current copies are on docs.xbox.com. The XAG set is v3.2, dated 8 June 2023.

---

## 1. HUD density and information hierarchy (contextual HUD, progressive disclosure, diegetic vs non-diegetic UI)

### Takeaway
The guidance agrees on four points:
- Keep only what the player needs right now on screen.
- Use the HUD to reduce memory load (objective plus one key status).
- Push rarely used functions one level down, and never more than two levels.
- Let context (proximity, current activity) bring up UI only when it is relevant.

Our HUD gets this backwards in both directions. On desktop and tablet it shows too much: 12 always-visible buttons, 3 pills, 2 meters and a brand block. On phones it hides too much: the objective is removed.

### Cited Findings
- **Hodent's UX heuristics.** Celia Hodent's game-UX heuristics include "signs and feedback, clarity, and consistency" ("All the stimuli in the game… need to be clear, consistent, and perceived as intended"), "form follows function" and "minimum workload (cognitive and physical)": "We aim to minimize the cognitive load (i.e. memory and attention load)." She also says "The HUD prevents players from remembering elements" such as objectives, so a good HUD reduces memory load. [single; article dated 2019, updated 2020] — [Hodent, Understanding the Success of Fortnite: A UX & Psychology Perspective](https://celiahodent.com/understanding-the-success-of-fortnite-ux/)
- **Progressive disclosure.** It "defers advanced or rarely used features to a secondary screen". The fact that something appears on the initial display tells users it is important. It needs the right split between primary and secondary features plus an obvious path to the secondary ones, and "designs that go beyond 2 disclosure levels typically have low usability." [single; 2006, older but foundational] — [NN/g, Progressive Disclosure](https://www.nngroup.com/articles/progressive-disclosure/)
- **Apple HIG on contextual controls.** Apple's game-controls guidance (updated 9 June 2025):
  - "Look for opportunities to reduce the amount of virtual controls that overlap your game content."
  - "Show and hide virtual controls to reflect gameplay… hide controls when an action isn't available or relevant, letting you reduce clutter."
  - "Place secondary controls, like menus, at the top of the screen."

  [single, platform vendor] — [Apple HIG, Game controls](https://developer.apple.com/design/human-interface-guidelines/game-controls)
- **Notifications cost attention.** "Notifications are disruptive and should be used sparingly." [single] — [Carbon Design System, Notification usage](https://carbondesignsystem.com/components/notification/usage/)
- **Diegetic UI framework.** Fagerholt and Lorentzon's 2009 Chalmers thesis "Beyond the HUD" classifies game UI on two axes: whether an element is part of the fiction, and whether it exists in the game space. That gives four types:
  - Diegetic: both in the fiction and in the space.
  - Non-diegetic: neither.
  - Spatial: in the space but not the fiction, such as outlines and prompts.
  - Meta: in the fiction but not the space, such as blood splatter on the screen plane.

  [single; via search summaries of the thesis record and the DICE slide deck; the PDF itself could not be parsed by the fetch tool] — [Fagerholt & Lorentzon thesis (Chalmers)](https://publications.lib.chalmers.se/records/fulltext/111921.pdf); [DICE slides "Beyond the HUD"](https://www2.slideshare.net/DICEStudio/beyond-the-hud-user-interfaces-for-increased-player-immersion-in-fps-games)
- **XAG 112 (UI navigation).** It calls for:
  - Consistent placement and interaction methods across screens.
  - A persistent way back.
  - "More than one way to locate content" for quest logs and bestiaries.
  - For maps, a text list of points of interest as an alternative to scrolling.

  [single; archived page] — [XAG 112](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112) (current copy: [docs.xbox.com XAG 112](https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-112-ui-navigation))
- **Resizable and movable HUD.** The GAG items "Allow interfaces to be resized" and "Allow interfaces to be rearranged" are framed as helping people who have difficulty seeing small elements or tapping accurately. [single; via search summary] — [GAG: resize](https://gameaccessibilityguidelines.com/allow-interfaces-to-be-resized/); [GAG: rearrange](https://gameaccessibilityguidelines.com/allow-interfaces-to-be-rearranged/)

### Inferences
- For a top-down exploration RPG, the always-on tier should hold about four items: the objective, time and day, one meaningful meter (energy), and the minimap. Everything else should be either:
  - Contextual: the "[E] TALK" prompt (already exists), a sprint-stamina bar only while sprinting or recovering, an event chip only while an event is announced or running.
  - One level down, in the phone hub. This matches NN/g's "two levels max" and Hodent's minimum-workload heuristic.
- Diegetic and spatial options that suit the real-campus identity:
  - The student smartphone as the menu hub (diegetic metaphor, already in the design).
  - Notice boards and signposts for objectives and events.
  - NPC speech bubbles.
  - Landmark name plates (spatial, already present).
  - A subtle screen-edge tint for night or low energy (meta). Use this sparingly and never as the only signal.
- Core information should favour clarity over immersion. The audience includes casual, non-gamer students and visitors, which is the population Hodent's clarity and minimum-workload heuristics protect.

### Gaps
- Not retrieved because of the search budget and TLS errors: Game UI Database examples, GDC talks on HUD design, the thesis full text, and the Game Developer "User interface design in video games" article.
- No player-testing data exists for this game. Element-count targets above are inferences.

---

## 2. Pixel fonts: minimum sizes, pairing with a body font, high-DPI and mobile scaling

### Takeaway
Press Start 2P is a display face. It renders crisply only at multiples of 8 px and is tiring to read in sentences. Accessibility guidance asks for:
- About 18 px minimum text at 1080p on PC.
- Scaling up to 200%.
- A plain sans-serif option.

Use the pixel font only for short labels, numbers and titles at 16 or 24 px. Use the already-loaded Space Grotesk or Inter (index.html:11) for sentences, dialogue, toasts and chat.

### Cited Findings
- **Pixel-grid sizes.** Press Start 2P "works best" at 8 px, 16 px and other multiples of 8 (Google Fonts). Figma likewise says it "shines at 8px or 16px". [confirmed (2 sources, via search summaries)] — [Google Fonts: Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P/about); [Figma fonts: Press Start 2P](https://www.figma.com/fonts/press-start-2p/)
- **Why off-grid sizes blur.** The font is drawn on an 8-unit grid (1 em = 8 font pixels). At in-between sizes, glyph edges fall between screen pixels and get anti-aliased. [unverified: third-party analysis seen only in a search summary]
- **XAG 101 minimum sizes.** These are minimum default sizes, measured as body height from ascender top to descender bottom:
  - PC/VR: ≥ 18 px at 1080p (36 px at 4K).
  - Console: ≥ 26 px at 1080p.
  - Mobile and streaming: 18 px at 100 DPI, 36 px at 200 DPI, 72 px at 400 DPI.

  "Platform-provided screen magnification tools aren't an appropriate mitigation for small text size." [single; archived page] — [XAG 101 Text display](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101) (current: [docs.xbox.com XAG 101](https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-101-text-display))
- **XAG 101 scaling and style.**
  - Text must scale up to 200% of the minimum without loss, and icons and glyphs must scale too.
  - "Include at least one sans serif type-face option."
  - "If stylistic fonts are used… provide a non-stylized font option."
  - Offer sentence case for lines of text rather than all caps.
  - Use line spacing of at least 1.5.
  - Adjustable text settings "should carry over to all important text", including toasts and notifications.

  [single] — [XAG 101](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101)
- **GAG on fonts.** GAG lists "Use an easily readable default font size" as Basic and "Allow the font size to be adjusted" as Advanced. It also recommends simple, clear text formatting. [single; via search summary and the links in XAG 101] — [GAG Basic list](https://gameaccessibilityguidelines.com/basic/); [GAG: font size adjustable](http://gameaccessibilityguidelines.com/allow-the-font-size-to-be-adjusted/); [GAG: simple clear text formatting](http://gameaccessibilityguidelines.com/use-simple-clear-text-formatting/)
- **GAG on subtitles.** Present text at no less than 46 px at 1080p, on a solid or semi-opaque background, with at most about 40 characters per line. This applies if NPC dialogue is treated as subtitled speech. [single; via search summary] — [GAG: subtitles clear and easy to read](https://gameaccessibilityguidelines.com/if-any-subtitles-captions-are-used-present-them-in-a-clear-easy-to-read-way/)
- **Crisp pixel art on canvas (MDN).**
  - Use `image-rendering: pixelated`.
  - Image pixels must be drawn at integer multiples of canvas pixels, or they blur.
  - "When CSS pixels don't align with device pixels (if the devicePixelRatio is not an integer), certain pixels may be drawn larger than others", and "it is impossible to fill device pixels precisely" in that case.
  - Canvas content is invisible to screen readers, so give the canvas an `aria-label` or fallback content.

  [single] — [MDN, Crisp pixel art look](https://developer.mozilla.org/en-US/docs/Games/Techniques/Crisp_pixel_art_look)
- **Zoom must stay available.** WCAG 1.4.4 Resize Text (AA) requires text resizable "up to 200 percent without loss of content or functionality". The axe rule flags `user-scalable=no` or `maximum-scale` below 2 as Critical impact for low-vision users. [confirmed (W3C + Deque)] — [WCAG 2.2](https://www.w3.org/TR/WCAG22/); [Deque axe: meta-viewport](https://dequeuniversity.com/rules/axe/4.10/meta-viewport)

### Inferences
- **Font pairing:**
  - Press Start 2P for numbers (clock, money), button labels of 12 characters or fewer, and modal titles.
  - Space Grotesk or Inter for objective text, dialogue, toasts, chat, card descriptions and settings help.
  - A "Pixel / Clean" font toggle meets XAG's non-stylised-option requirement.
- **Suggested default type scale** at UI scale 100%:
  - Press Start 2P at 16 px for HUD numbers and labels, 24 px for titles.
  - Body font at 18-20 px for dialogue and objective, 16 px minimum anywhere.
  - A UI-scale setting from 100% to 200% built on `rem` and a `--ui-scale` CSS variable.
  - Never use Press Start 2P at 6, 7, 9, 10, 11 or 13 px.

  Caveat: an all-caps Press Start 2P label at 16 px has a cap height of about 14 px, still under XAG's 18 px. So either use 24 px for essential HUD numbers or rely on the scale setting. That is a deliberate trade-off.
- **High-DPI canvas:**
  - Size the canvas backing store to CSS size × `devicePixelRatio`.
  - Choose a zoom so that zoom × DPR is an integer.
  - Keep small text out of the canvas (draw it in the DOM), or draw it at integer multiples.

### Gaps
- No primary source gives an absolute minimum size for pixel fonts on phones. XAG's mobile numbers are framed for game streaming.
- The Google Fonts and Figma claims come from search summaries rather than direct fetches.
- Real-device legibility was not tested on iOS or Android.

---

## 3. Touch controls in browser games (joystick, thumb zones, safe areas, orientation, scroll/zoom, input leaking through menus)

### Takeaway
Current guidance (Apple, June 2025) and the accessibility guidelines favour:
- Movement on the left with a floating thumbstick that appears where the thumb lands.
- Frequent actions near the right thumb at 44 pt or more; menus at the top at 28 pt or more.
- Keeping clear of safe areas and system gestures.
- Showing controls only when relevant, with visible press states and action symbols instead of "A/X" labels.
- Combining walk and sprint into one control.

Web specifics:
- Scope `touch-action: none` to the game surface and controls.
- Don't disable zoom and scrolling globally.
- Make everything outside an open modal inert, including the virtual controls.

### Cited Findings
- **Apple HIG, Game controls (updated 9 June 2025):**
  - Placement: "Take into account the device's boundaries and safe areas… position buttons where they don't overlap system features like the Home indicator or Dynamic Island… Place frequently used buttons near a player's thumb… Place secondary controls, like menus, at the top of the screen."
  - Size: "Make sure frequently used controls are a minimum size of 44x44 pt, and less important controls, such as menus, are a minimum size of 28x28 pt."
  - Feedback: "Always include visible and tactile press states", with a glow visible even under the finger, combined with sound and haptics.
  - Labels: "Use symbols that communicate the actions they perform… Avoid using abstract shapes or controller-based naming like A, X, or R1."
  - Context: "Show and hide virtual controls to reflect gameplay"; consider "hiding movement controls until a player touches the screen."
  - Sprint: "For multiple actions, such as walking or sprinting, consider combining the actions into a single control."
  - Movement: "players expect to control movement using the left side… opt to show a virtual thumbstick wherever the player lands their thumb instead of a static thumbstick position."

  [single, platform vendor] — [Apple HIG, Game controls](https://developer.apple.com/design/human-interface-guidelines/game-controls)
- **Android:** touch targets of at least 48×48 dp, separated by 8 dp or more. [single; via search summary] — [Android Accessibility Help: Touch target size](https://support.google.com/accessibility/android/answer/7101858). Together with Apple's 44 pt, the "≈44-48 px for primary touch targets" rule is **[confirmed]**.
- **WCAG 2.5.8 Target Size (Minimum)**, AA and new in 2.2: pointer targets of at least 24×24 CSS px. Smaller targets are allowed if a 24-px circle centred on each doesn't intersect another target or another such circle. [single (W3C)] — [W3C, What's new in WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/). The AAA criterion 2.5.5 uses 44×44 CSS px. [single; via search summary] — [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- **GAG on target size.** "Ensure interactive elements / virtual controls are large and well spaced, particularly on small or touch screens." It cites 2.4 cm as ideal and 0.96 cm as the recommended minimum on phones, and says closely spaced buttons must be larger. [single; via search summary] — [GAG: large and well spaced](https://gameaccessibilityguidelines.com/ensure-interactive-elements-virtual-controls-are-large-and-well-spaced-particularly-on-small-or-touch-screens/)
- **Floating joystick.** Apple (above) and a December 2025 Phaser write-up both recommend a floating joystick: dynamic repositioning, with the active zone restricted to the left side. [confirmed (2 sources; Phaser via search summary)] — [Phaser news, Dec 2025](https://phaser.io/news/2025/12/i-built-the-best-virtual-joystick-for-phaserjs)
  - Counterpoint: one lab study reportedly found simple buttons beat a floating joystick on efficiency and comfort. [unverified: seen only in a search summary; exact paper not confirmed] — [York University HCI lab](https://www.yorku.ca/mack/hcii2022a.html)
- **`touch-action` (MDN):**
  - `touch-action: none` "disable[s] browser handling of all panning and zooming gestures"; its "most common usage" is on an element "that provides its own dragging and zooming behavior – such as a map or game surface."
  - The browser intersects the `touch-action` values of the touched element and its ancestors "up to… the first containing scrolling element."
  - Apps using Touch events "disable the browser handling of gestures by calling preventDefault(), but should also use touch-action."
  - MDN warns that `none` "may inhibit operating a browser's zooming capabilities."

  [single] — [MDN, touch-action](https://developer.mozilla.org/en-US/docs/Web/CSS/touch-action)
- **Safe areas (WebKit).** `viewport-fit=cover` lets the page use the full screen; the default `auto` insets content and fills the gap with the background colour. Use `env(safe-area-inset-*)` combined with `max()`. [single; 2017 article, old but still the reference explanation] — [WebKit, Designing Websites for iPhone X](https://webkit.org/blog/7929/designing-websites-for-iphone-x/)
- **Stopping input from leaking through menus.** "Windows under a modal dialog are inert"; users "cannot interact with content outside an active dialog window" (WAI-ARIA Authoring Practices). With `showModal()`, "the rest of the page [is] inert… this behavior is provided by the browser" (MDN). [confirmed] — [WAI-ARIA APG, Dialog (Modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/); [MDN, dialog element](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog)
- **Zoom.** Disabling zoom is a Critical-impact failure of WCAG 1.4.4. [confirmed] — [Deque axe: meta-viewport](https://dequeuniversity.com/rules/axe/4.10/meta-viewport); [WCAG 2.2](https://www.w3.org/TR/WCAG22/)

### Inferences
- **Orientation.**
  - Landscape is the natural play orientation for stick plus action; Apple's placement heat map is drawn for landscape.
  - The game must still be fully usable in portrait, because many people open links one-handed in portrait.
  - Layout should switch on input modality and height (`(pointer: coarse)`, `(max-height: 500px)`), not on width alone.
- **Converting GAG's 0.96 cm** at roughly 160 CSS px per inch on iPhone-class screens gives about 60 CSS px, stricter than Apple's 44 pt (about 7 mm). Material's 48 dp is roughly 48 CSS px. These are approximate conversions, not measured on devices.
- **Scroll and zoom.** Block gestures only where the game handles them (canvas, joystick, action buttons). Let menus scroll natively (`touch-action: pan-y`), and keep pinch-zoom available in menus, or at least provide an in-game UI scale.
- **Input leak.** Opening any modal should hide or disable the virtual controls, stop movement and time-critical systems, and return focus to the game on close.

### Gaps
- No controlled studies specific to browser games were found. Joystick evidence is mostly vendor guidance and developer opinion, plus one unverified lab study.
- Not verified in this session:
  - The Screen Orientation API `lock()` and whether iOS Safari supports it.
  - Web haptics (Vibration API) support on iOS.
  - Whether iOS Safari honours `user-scalable=no`.
- Thumb-reach research (for example Hoober) was not retrieved.
- No real-device testing was possible.

---

## 4. What GAG, XAG and WCAG 2.2 require or recommend

### Takeaway
Treat WCAG 2.2 AA as the floor for all DOM UI, since every menu, HUD element and modal is web content. Layer GAG Basic items and the XAG text and navigation guidance on top for game-specific needs. The highest-impact gaps for us:
- Visible focus plus a proper modal pattern.
- Contrast fixes in the button palette.
- Text scaling and a font option.
- Separate volume sliders (the audio plumbing already exists).
- Reduced motion.
- Remappable keys.
- Status messages for screen readers.

### Cited Findings
- **Contrast.**
  - WCAG 1.4.3 (AA): text needs "a contrast ratio of at least 4.5:1". "Large-scale" text is at least 18 pt, or 14 pt bold. 1.4.11 (AA) requires 3:1 for UI components. [single (W3C)] — [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
  - GAG: "Provide high contrast between text/UI and background." [single; via search summary] — [GAG: high contrast](https://gameaccessibilityguidelines.com/provide-high-contrast-between-text-ui-and-background/)
  - Together: [confirmed].
- **Focus.**
  - WCAG 2.4.7 Focus Visible (AA): "keyboard focus indicator is visible."
  - 2.4.11 Focus Not Obscured (Minimum), AA, new in 2.2: a focused component must not be entirely hidden by author-created content.
  - 2.4.13 Focus Appearance (AAA): minimum size and at least 3:1 change between focused and unfocused states.

  [single (W3C)] — [WCAG 2.2](https://www.w3.org/TR/WCAG22/); [What's new in 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/)
- **Keyboard navigation and modals.**
  - WCAG requires 2.1.1 Keyboard (A): "All functionality… operable through a keyboard interface". It also requires 2.1.2 No Keyboard Trap (A) and 2.4.3 Focus Order (A). [single (W3C)] — [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
  - WAI-ARIA Authoring Practices:
    - `role="dialog"` with `aria-modal="true"` and `aria-labelledby`.
    - Initial focus on the first focusable element, or on the title for long content.
    - Tab and Shift+Tab wrap inside the dialog; Escape closes it.
    - Focus "returns to the element that invoked the dialog."

    [single] — [APG Dialog (Modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
  - Native `<dialog>.showModal()` provides inertness, Esc closing (with a `cancel` event), initial focus and `autofocus`. It has been Baseline since March 2022. [single; agrees with APG, so [confirmed] for the pattern] — [MDN dialog](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog)
  - XAG 112:
    - "The UI is fully navigable by keyboard and controller digital input alone."
    - Interaction prompts should be consistent, such as "B" for back.
    - "If focus can be moved to a UI element… focus can be moved away from that element by using the same input."

    [single; archived] — [XAG 112](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112)
- **Screen-reader labels and status messages.**
  - Status messages must be "programmatically determined… without receiving focus" (WCAG 4.1.3, AA).
    - `role="status"` for results.
    - `role="log"` for sequential updates.
    - `role="alert"` or assertive only for important, time-sensitive content. Using it otherwise is listed as a failure.

    [single (W3C)] — [Understanding 4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)
  - Canvas content needs an `aria-label` or fallback content. [single] — [MDN Crisp pixel art](https://developer.mozilla.org/en-US/docs/Games/Techniques/Crisp_pixel_art_look)
  - The 4.1.2 Name, Role, Value text was not retrieved because the fetched page was truncated. [unverified in-session]
- **Reduced motion.**
  - `prefers-reduced-motion` exists because "animations can trigger discomfort for those with vestibular motion disorders". It has been Baseline since January 2020. [single] — [MDN prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
  - WCAG 2.2.2 Pause, Stop, Hide (A) covers moving or blinking content that "starts automatically" and "lasts more than five seconds". 2.3.3 Animation from Interactions is AAA. [single (W3C)] — [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- **Colour-blind-safe feedback.** Three sources agree. [confirmed (3 sources)]
  - WCAG 1.4.1 Use of Color (A). — [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
  - GAG: "Ensure no essential information is conveyed by a fixed colour alone", with colourblind presets plus a custom option as a fallback (via search summary). — [GAG: colour alone](https://gameaccessibilityguidelines.com/ensure-no-essential-information-is-conveyed-by-a-fixed-colour-alone/)
  - Hodent: "we should never convey information exclusively through color." — [Hodent](https://celiahodent.com/understanding-the-success-of-fortnite-ux/)
- **Remappable controls.** [confirmed]
  - GAG: "Allow controls to be remapped / reconfigured", ideally profiles plus a fully custom option (via search summary). — [GAG: remapping](https://gameaccessibilityguidelines.com/allow-controls-to-be-remapped-reconfigured/)
  - Apple: "Let players customize key bindings." — [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/game-controls)
  - XAG 112 cites Grounded's remapping as good practice. — [XAG 112](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112)
  - Hodent lists remapping, subtitles and colourblind mode under flexibility and accessibility. — [Hodent](https://celiahodent.com/understanding-the-success-of-fortnite-ux/)
  - WCAG 2.1.4 Character Key Shortcuts (A): letter-only shortcuts must be turn-off-able, remappable, or active only on focus. — [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- **Text scaling.** XAG 101 asks for 200%; WCAG 1.4.4 for 200%; GAG for an adjustable font size. [confirmed] — sources as in section 2.
- **Audio sliders.** GAG: "Provide separate volume controls or mutes for effects, speech and background / music", because hearing loss can affect some frequencies more than others. Examples cited are Killer Instinct and StarCraft II. [single; via search summary] — [GAG: separate volume controls](https://gameaccessibilityguidelines.com/provide-separate-volume-controls-or-mutes-for-effects-speech-and-background-music/)
- **Captions for important sounds.**
  - GAG: "Provide captions or visuals for significant background sounds", switchable independently of subtitles (via search summary). — [GAG: captions for background sounds](https://gameaccessibilityguidelines.com/provide-captions-or-visuals-for-significant-background-sounds/)
  - XAG 101 notes that players who must mute their TV rely on on-screen text. — [XAG 101](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101)
  - Together: [confirmed].
- **Time limits.** WCAG 2.2.1 Timing Adjustable (A). [single (W3C)] — [WCAG 2.2](https://www.w3.org/TR/WCAG22/). GAG also says to let players progress through text prompts at their own pace. [single; via search summary] — [GAG Basic list](https://gameaccessibilityguidelines.com/basic/)
- **Accessibility settings from the first launch.** XAG 112 asks games either to prompt for accessibility settings first (the example is Minecraft Dungeons) or to meet all guidelines by default. [single] — [XAG 112](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112)

### Inferences
- Because every menu is HTML, most WCAG fixes are cheap here: native `<dialog>`, `:focus-visible`, `role="status"`/`role="log"`, real `<button>` elements and CSS variables for scaling. This gives a browser game an advantage over engine-rendered UIs.
- A minimal "Accessibility" settings tab, saved separately from the game save, should offer:
  - UI scale.
  - Font (Pixel / Clean).
  - High contrast.
  - Reduced motion (defaulting to the OS setting).
  - Text speed (instant / normal).
  - Volume sliders: master, music/ambience, SFX, text blips.
  - Hold or toggle sprint.
  - Key remapping.
  - Notification duration.

### Gaps
- The exact GAG difficulty tier (Basic, Intermediate or Advanced) of several items was not verified, because the GAG site was unreachable.
- XAG 102 (contrast), 103, 104 (subtitles), 107 (input), 117 (visual distractions and motion) and 118 (photosensitivity) were not fetched.
- Legal applicability was not researched: the European Accessibility Act, the US CVAA for in-game chat, and whether WCAG formally applies to games (which is interpretive).

---

## 5. How notifications should work (toast queue, deduplication and priority, history, never blocking input)

### Takeaway
Notifications should be:
- Non-blocking, short and queued.
- On screen long enough to read, and paused while the player can't see them.
- Announced politely to assistive technology.
- Recorded in a history the player can revisit.

Modal interruptions should be reserved for things the player asked for. Our current toast is a single slot that clears itself, lasts a fixed 2.4 s, sits under modals and is silent to screen readers.

### Cited Findings
- **Carbon on toasts.**
  - Toasts are "non-modal, time-based"; "limit toast notifications to two lines of text."
  - They may "dismiss automatically after five seconds" and "should always be easily dismissed."
  - New toasts appear at the top and push older ones down.
  - Users should be able to find the information elsewhere after the toast disappears.
  - "Consider using a notification center where a user can revisit and act on past notifications."
  - Actionable toasts "remain on screen until the user dismisses it."

  [single] — [Carbon, Notification usage](https://carbondesignsystem.com/components/notification/usage/)
- **WCAG 4.1.3 for status messages.** Present them without moving focus: `role="status"` for results, `role="log"` for sequential updates. Using `role="alert"` or `aria-live="assertive"` for content that is "not important and time-sensitive" is a listed failure. [single (W3C)] — [Understanding 4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)
- **Reading time.**
  - WCAG 2.2.1 Timing Adjustable (A) applies to content-imposed time limits. [single (W3C)] — [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
  - GAG: progress through text prompts at your own pace. [single; via search summary] — [GAG Basic](https://gameaccessibilityguidelines.com/basic/)
- **Text settings reach notifications.** XAG 101 says adjustable text settings must apply to "error messages, toasts, and other notifications." [single] — [XAG 101](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101)
- **Use sparingly.** "Notifications are disruptive and should be used sparingly." [single] — [Carbon](https://carbondesignsystem.com/components/notification/usage/)

### Inferences
This notification spec is my synthesis. Priority and deduplication rules were not found in the fetched sources.
- **Single service.** One `notify({key, text, priority, icon, action})` API replaces direct `showToast` calls.
- **Queue.** At most 3 visible, stacked newest-on-top.
- **Priority levels:**
  - P1: errors, save failures, "you are stuck → Rescue".
  - P2: quest complete, discovery, level up.
  - P3: zone entry, XP or reputation ticks.

  Lower priorities can be dropped or merged when the queue is full.
- **Deduplicate and coalesce.**
  - The same `key` within about 5 s updates the existing toast ("+25 XP ×3").
  - Zone-entry messages become a small location label rather than a toast.
- **Duration.** About `clamp(4 s, 60 ms × characters, 10 s)`. Pause the timer on hover or focus, while a modal is open, and while the tab is hidden. Allow a longer-duration setting.
- **Never block input.** Keep `pointer-events: none` except on an optional action button. Never take focus. Render either above modals or deferred until the modal closes.
- **Accessibility.** The container gets `role="status"` and `aria-live="polite"`; the history panel gets `role="log"`.
- **History.** Every notification goes into a "Log" tab in the existing chat dock, with game-time stamps. The chat system already receives event alerts (src/game/Game.js:196).
- **Interruptions.** Level-up and event results become celebratory toasts with a "View" action. A modal is shown only on request, or at a calm moment such as entering a building, never mid-movement or mid-dialogue.

### Gaps
- No fetched source covers deduplication or priority algorithms.
- Material's snackbar guidance ("one at a time") was not retrieved because of the search budget.
- No game-specific research on notification logs was found.

---

## 6. Audit of our UI, and a proposed simplified HUD

### Takeaway
The game's DOM-based UI is a good foundation, and several pieces are well done:
- A contextual "[E] TALK" prompt.
- Toasts that never block clicks.
- Event alerts mirrored into chat.
- Separate audio gain nodes.

The UI has outgrown its layout, though. There are four critical problems:
1. Landscape phones and tablets get the desktop HUD, which covers up to 82% of the screen.
2. Menus don't pause the game or capture input, and touch controls and overlays stay live above them.
3. Phones in portrait lose the objective and most features.
4. Keyboard players can't advance NPC dialogue, and E restarts it.

Most fixes are small and web-native: a modal manager, `:focus-visible`, a contrast-safe palette, a notification queue and a font scale. A simplified HUD would show the objective, time, energy and minimap, plus four primary buttons with the phone as the hub. That fixes density on desktop and reachability on mobile at the same time.

### Cited Findings

#### 6.1 Evidence base and runtime measurements [runtime]
These are headless Edge measurements of the `dist/` build, taken right after pressing START.

| Viewport (CSS px) | Input | HUD height | Share of screen | HUD button rows | Objective shown | HUD buttons visible | Measured overlaps (px²) |
|---|---|---|---|---|---|---|---|
| 1920×1080 | mouse | 67 px | 6% | 2 | yes | 12 (24-28 px tall, 7 px text) | toast/HUD 1,500 |
| 1536×864 | mouse | 99 px | 11% | 3 | yes | 12 | toast/HUD 17,500 |
| 1366×768 | mouse | 95 px | 12% | 3 | yes | 12 | toast/HUD 15,500 |
| 1024×768 | touch (`pointer: coarse`) | 123 px | 16% | 4 | yes | 12 (24-28 px tall, 7 px text) | minimap/action buttons 14,792; chat/joystick 464; toast/HUD 26,500 |
| 844×390 (phone landscape) | touch | **319 px** | **82%** | **10** | yes (mid-screen) | 12 | minimap/HUD 20,184; minimap/action buttons 14,792; chat/joystick 464; toast/HUD 26,500 |
| 390×844 (phone portrait) | touch | 35 px | 4% | 1 | **no** | **0 labelled** (only sound and settings icons) | none |

- **Touch button sizes** (all touch configurations): Map, Book and Quests 40×38, RUN 78×42, ACTION 105×42. The canvas backing store equals its CSS size even at DPR 2 (for example 844×390), so the frame is rendered at half the device resolution.
- **Behaviour checks at 1366×768:**
  - Pressing **P** opens the ID card, not the phone.
  - After a modal opens, `document.activeElement` stays `BODY`, and no element has `role="dialog"` or `aria-modal`.
  - The game clock advanced from **8:38 to 8:44 AM in 3 s while a modal was open**.
  - **Esc** with the ID card open swapped it for Settings; a second Esc closed Settings.
  - With the map open, **Esc** opened Settings on top and left the map open.
  - With the Phone open and chat expanded, the element on top at the chat dock's centre is **the chat dock**, above the modal.
- **Screenshots:**
  - Landscape phone: the HUD stack covers the top four-fifths of the screen. The joystick's "TOUCH & MOVE" hint is drawn over the chat tabs. The action buttons hide the minimap. The welcome toast says "WASD to move, E to interact" on a touch device.
  - 1366×768: three rows of tiny buttons, and the toast overlapping the objective.

#### 6.2 Prioritized problems
Severity scale:
- **Critical**: blocks core play or makes the UI unusable on a supported device class.
- **High**: a major barrier for many players, or a WCAG A/AA failure on a core flow.
- **Medium**: friction, with a workaround available.
- **Low**: polish.

| ID | Severity | Problem (one line) |
|---|---|---|
| C1 | Critical | Touch landscape and tablets get the desktop HUD: 10 rows and 82% of the screen on an 844×390 phone |
| C2 | Critical | Menus don't pause or capture input; touch controls, chat, banners and emotes float above modals |
| C3 | Critical (mobile) | Portrait phones hide the objective, meters and 8 of 10 labelled actions; Phone, Clubs and Social are unreachable |
| H1 | High | Keyboard can't advance NPC dialogue; E/Space restarts it; "ENTER" is advertised but unbound |
| H2 | High | No visible focus, no dialog semantics, no focus management, unlabelled canvas, clickable divs |
| H3 | High | Key conflicts (P = phone + profile; Space = jump + interact); Esc doesn't close; inconsistent toggles |
| H4 | High | Text at 6-9 px, off the pixel-font grid; no text scaling; pinch-zoom disabled |
| H5 | High | Button palette fails contrast: white on green 1.92:1, on blue 2.98:1, on red 3.11:1 |
| H6 | High | Toasts: single slot, fixed 2.4 s, hidden under modals, silent to screen readers, no history |
| H7 | High | Level-up and event-results modals pop up unasked (every few minutes) and overwrite whatever is open |
| H8 | High (verify on device) | A global `touchmove` `preventDefault` likely blocks scrolling inside every modal on touch screens |
| H9 | High | Touch controls: static joystick, sub-44 px buttons, "🅰️ ACTION" label, inconsistent RUN state |
| H10 | High | Settings lack volume sliders, text size, motion, remapping and toggle options, and aren't saved |
| M1 | Medium | No reduced-motion support; banner and level-up pulse forever; forced typewriter with blips |
| M2 | Medium | HUD content noise: brand block, static "Sem 1 Wk 1", four currencies, duplicate and encyclopedic buttons |
| M3 | Medium | Fixed layers collide: toast/HUD, toast/event banner, event widget/HUD buttons, chat/joystick |
| M4 | Medium | Safe areas half-implemented (no `viewport-fit=cover`; top HUD unpadded); no orientation handling |
| M5 | Medium | Canvas ignores devicePixelRatio; non-integer zoom makes pixel sizes uneven |
| M6 | Medium | Keyboard-only prompts on touch devices ("WASD… E", "CLICK / ENTER", "Press Enter to chat") |
| M7 | Medium | Party mini-game modal is unstyled (missing CSS classes) and mouse/touch-only |
| L1-L5 | Low | Minimap colour-only state; close buttons outside frames; stuck keys on blur; chat `innerHTML`; "78 landmarks" copy |

**C1. Touch landscape and tablet layouts use the desktop HUD, which floods the screen (Critical)** [code][runtime]
- **Evidence:**
  - The compact mobile rules are gated on `@media (max-width: 768px)` (src/style.css:1162), but touch controls switch on at `(pointer: coarse), (max-width: 900px)` (src/style.css:662).
  - On desktop widths the button group is allowed to wrap (src/style.css:553-570).
  - The result is 10 rows, 319 px and 82% of the screen on 844×390, and 4 rows, 123 px and 16% on a 1024×768 tablet. Touch users get 24-px-tall buttons with 7 px text. The minimap overlaps both the HUD and the action buttons (table in 6.1).
- **Best practice:**
  - Reduce controls overlapping content, put menus at the top, and size targets at 28 pt or more for menus and 44 pt or more for frequent controls. [single] — [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/game-controls)
  - Large, well-spaced targets on small screens. [single; via search summary] — [GAG](https://gameaccessibilityguidelines.com/ensure-interactive-elements-virtual-controls-are-large-and-well-spaced-particularly-on-small-or-touch-screens/)
  - Minimum workload. [single] — [Hodent](https://celiahodent.com/understanding-the-success-of-fortnite-ux/)
- **Fix:**
  - Choose the touch layout with `(pointer: coarse)`, plus `(max-height: 500px)` for landscape.
  - Forbid wrapping: the HUD is one row of 48-56 px at most, and overflow moves into the phone hub.
  - On touch, place the minimap at top-right below the bar, collapse the chat dock to an icon, and never overlap the bottom thumb zones.

**C2. Menus don't pause the game or capture input; overlays and touch controls stay live above modals (Critical)** [code][runtime]
- **Evidence:**
  - `this.isPaused = false` (src/game/Game.js:127) is checked in the loop (src/game/Game.js:290) but never set anywhere else. A grep finds no other assignment.
  - Player movement, time, events and interactions keep updating under any open menu (src/game/Game.js:299-388, 565-569). The clock advanced 6 game-minutes in 3 real seconds with a modal open.
  - Hotkeys fire behind menus (src/game/Game.js:376-385).
  - Touch controls sit above modals: `#mobile-controls-overlay` is z 990 and the d-pad and action buttons are z 1000 (src/style.css:658, 676, 728), while `.modal-root` is z 200 (src/style.css:831). So the joystick still moves the player behind a menu.
  - Several other layers also sit above modals:
    - Chat dock, z 260 (src/style.css:1436).
    - Event widget, z 270 (src/style.css:1396).
    - Event banner, z 280 (src/style.css:1342).
    - Emote tray, z 290 (src/style.css:1589).
    - Mobile minimap, z 250 (src/style.css:1224).
  - The runtime check confirmed the chat dock is on top of the open Phone modal.
- **Best practice:**
  - "Windows under a modal dialog are inert" (APG), and `showModal()` makes the rest of the page inert (MDN). [confirmed] — [APG](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/); [MDN dialog](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog)
  - WCAG 2.4.11 Focus Not Obscured (AA): once focus works, the chat dock could hide focused modal controls. [single] — [W3C new in 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/)
- **Fix:**
  - Build one `ModalManager` (a stack) that every window uses.
    - On open, it sets `game.isPaused` (or `inputBlocked` plus a time freeze for informational windows) and adds `body.modal-open`. CSS then hides `#mobile-controls-overlay`, the chat dock, the emote tray and the event UI.
    - It uses `<dialog>.showModal()` (or `inert` on the other children of `#game-app`) and restores state on close.
  - Introduce a z-index scale: world 0 < HUD 100 < overlays 200 < touch controls 300 < toasts 400 < modals (top layer).

**C3. Phones in portrait lose the objective, meters and most actions (Critical for mobile)** [code][runtime]
- **Evidence:**
  - At 768 px and below:
    - `.hud-center { display: none; }` hides the objective ticker (src/style.css:1202-1204).
    - Labels, the objective badge and both meters are hidden (src/style.css:1181-1187).
    - Every labelled HUD button is hidden (src/style.css:1206-1208).
  - The mobile row offers only Map, Book and Quests (index.html:246-248). At 390×844 the objective is hidden and only the sound and settings icons remain.
  - Phone, ID card, Clubs, Social, Emote, Tech and Info are unreachable on phones. Unstuck survives only inside Settings (src/ui/SettingsUI.js:87-89). The planned P1 "phone" loop would be invisible to mobile players.
- **Best practice:**
  - The HUD exists so players don't have to remember objectives. [single] — [Hodent](https://celiahodent.com/understanding-the-success-of-fortnite-ux/)
  - Menus at the top; show what's relevant. [single] — [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/game-controls)
  - Consistent navigation across UIs. [single] — [XAG 112](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112)
- **Fix:** add an objective chip under the top bar (tap opens the quest log), a Phone/hub button and a Menu button in the top bar, and a compact energy meter (section 6.5).

**H1. Keyboard players cannot advance NPC dialogue, and E/Space restart it (High)** [code; traced, not executed]
- **Evidence:**
  - Dialogue advances only on a click on the frame `<div>` (src/ui/DialogUI.js:45, 84-85).
  - The box says "CLICK / ENTER ➔" (src/ui/DialogUI.js:52), and the controls guide lists "E / SPACE / ENTER" (src/ui/SettingsUI.js:51). But no Enter handler exists:
    - InputManager handles E and Space only (src/game/InputManager.js:38-44).
    - The only other `keydown` listener resumes audio (src/main.js:26).
  - E and Space are still consumed under the dialogue (src/game/Game.js:565-569). This calls `showNPCDialog` (src/game/Game.js:606-607 → src/ui/UIManager.js:953-954), and `DialogUI.show` resets `dialogueIndex = 0` (src/ui/DialogUI.js:18-20). Multi-line dialogue therefore restarts from line 1.
- **Best practice:**
  - WCAG 2.1.1 Keyboard (A). [single] — [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
  - Fully navigable by keyboard alone. [single] — [XAG 112](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112)
  - Progress through text at your own pace. [single; via search summary] — [GAG Basic](https://gameaccessibilityguidelines.com/basic/)
- **Fix:** while dialogue is open, route E, Space and Enter to `advance()` and Esc to close. Make the box a focused `<dialog>` with a visible "Next ▸" button. Block world interaction while it is open (C2).

**H2. No visible focus, no dialog semantics, no focus management (High)** [code][runtime]
- **Evidence:**
  - `.nes-btn { … outline: none !important; }` (src/style.css:343) and `#chat-input { outline: none }` (src/style.css:1558).
  - There is no `:focus-visible` rule anywhere; the only focus style is `#chat-input:focus` (src/style.css:1561).
  - Runtime: focus stays on `BODY` after a modal opens, and zero elements carry `role="dialog"` or `aria-modal`.
  - Missing or inaccessible elements:
    - The Phone close button "×" has no `aria-label` (src/ui/UIManager.js:1656). Most other close buttons do have one, for example src/ui/SettingsUI.js:35.
    - The dialogue frame (src/ui/DialogUI.js:45) and the party "TAP THE BEAT" target (src/ui/NightActivitiesUI.js:90, 105) are clickable `<div>`s, so they can't be focused.
    - The game canvas has no label or fallback (index.html:78).
    - The toast container is not a live region (index.html:258).
  - Button `title` tooltips (index.html:145-180) are hover-only, so touch and keyboard users never see the key hints.
- **Best practice:**
  - WCAG 2.4.7 (AA), 2.4.3 (A), 2.1.2 (A) and 2.4.13 (AAA). [single] — [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
  - The APG dialog pattern: `role="dialog"`, `aria-modal`, `aria-labelledby`, initial focus, Tab wrap, Esc closes, focus returns to the invoker. MDN `<dialog>` agrees. [confirmed] — [APG](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/); [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog)
  - Canvas `aria-label`. [single] — [MDN](https://developer.mozilla.org/en-US/docs/Games/Techniques/Crisp_pixel_art_look)
- **Fix:**
  - Delete `outline: none !important`.
  - Add `:focus-visible { outline: 3px solid #facc15; outline-offset: 2px }`. Yellow #facc15 against navy #0f172a is well above 3:1.
  - Use `<dialog>` with `autofocus` and `aria-labelledby` pointing to `.big-title`.
  - Use real `<button>`s for clickable areas.
  - Give the canvas an `aria-label` such as "Campus world – use WASD to move, E to interact".
  - Print key hints on the buttons themselves, for example "MAP [M]".

**H3. Key-binding conflicts and inconsistent Escape and toggle behaviour (High)** [code][runtime]
- **Evidence:**
  - **P**: one keypress sets both `profilePressed` and `phonePressed` (src/game/InputManager.js:48-51). The loop then renders the phone and then the profile into the same `#generic-modal` (src/game/Game.js:376-377; src/ui/UIManager.js:1643, 1092), so P always shows the ID card. Yet the tooltips advertise "Student Smartphone (H / P)" and "Student ID & Profile (P)" (index.html:145, 148).
  - **Space** means jump plus interact (src/game/InputManager.js:41-44).
  - **Esc** toggles Settings rather than closing the current window (src/game/Game.js:384; src/ui/SettingsUI.js:13-27). At runtime, Esc on the ID card replaced it with Settings, and Esc with the map open stacked Settings on top of the map.
  - **Toggles are inconsistent.** M, J/B and Q toggle (src/game/Game.js:381-383), but H, P, C and F only open (src/game/Game.js:376-379). Pressing C twice re-renders Clubs instead of closing it.
  - **The controls guide is incomplete.** It lists 6 of about 15 bindings and omits Q, H/P, C, F, Y and Esc (src/ui/SettingsUI.js:39-66).
- **Best practice:**
  - Apple keyboard guidance: single-key commands, mnemonic letters ("M for Map"), keys close to WASD. Its controller conventions: "B: Cancels an action or returns to previous screen"; "Menu: Opens game settings or pauses gameplay." [single] — [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/game-controls)
  - Esc closes the top-most dialog. [confirmed] — [APG](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/); [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog)
  - Consistent interaction methods. [single] — [XAG 112](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112)
- **Fix:**
  - One action per key, defined in a data table.
  - **P** opens the Phone hub (ID card becomes an app inside it; H stays as an alias).
  - **Esc** closes the top window; with nothing open it opens the Menu.
  - Every window hotkey toggles.
  - Generate the controls guide from the same table, and make the table remappable (see H10).

**H4. Text far below readable sizes, off the pixel-font grid, with no scaling and zoom disabled (High)** [code][runtime]
- **Evidence (HUD):**
  - Labels 6 px (src/style.css:477, 487).
  - Objective badge 6 px (src/style.css:509).
  - Objective text 8 px; quest name 6 px (src/style.css:517, 527).
  - Meters 7 px (src/style.css:582).
  - Buttons 7 px (src/style.css:607; runtime 7 px).
  - Minimap title 7 px (src/style.css:632).
  - Mobile overrides: 7 px values and 7 px toasts (src/style.css:1199, 1322).
- **Evidence (elsewhere):**
  - Chat 6-8 px (src/style.css:1471, 1509, 1521, 1528, 1556, 1570).
  - Phone app labels 6 px (src/ui/UIManager.js:1670).
  - Dialogue 9 px (src/ui/DialogUI.js:54).
  - Toasts 9 px (src/style.css:797).
- **Evidence (canvas):**
  - World labels are 7-9 px world units, for example 7.5 px Press Start 2P at src/game/WorldMap.js:1800. They are multiplied by `zoom = clamp(1.2, 3.2, width / (width < 768 ? 300 : 440))` (src/game/Game.js:273-275).
  - That gives about 9 px on a 390-px phone versus about 22 px on desktop. The desktop screenshot shows world labels dwarfing the HUD text.
- **Evidence (zoom):**
  - `maximum-scale=1.0, user-scalable=no` (index.html:5).
  - `touch-action: none` on html and body (src/style.css:49).
  - No text-size setting exists (src/ui/SettingsUI.js:69-79).
- **Best practice:**
  - At least 18 px at 1080p on PC, 200% scaling, and a sans-serif option. [single] — [XAG 101](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101)
  - A readable default and adjustable size. [single; via search summary] — [GAG](https://gameaccessibilityguidelines.com/basic/)
  - Press Start 2P only at multiples of 8. [confirmed] — [Google Fonts](https://fonts.google.com/specimen/Press+Start+2P/about); [Figma](https://www.figma.com/fonts/press-start-2p/)
  - Disabled zoom is a Critical failure. [confirmed] — [Deque](https://dequeuniversity.com/rules/axe/4.10/meta-viewport); [WCAG 1.4.4](https://www.w3.org/TR/WCAG22/)
  - `touch-action: none` can block zoom. [single] — [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/touch-action)
- **Fix:**
  - Apply the type scale from section 2: Press Start 2P at 16/24 px only; Space Grotesk or Inter at 16-20 px for sentences.
  - Add a UI-scale setting (100-200%) using `rem` and `--ui-scale`.
  - Remove `user-scalable=no` and `maximum-scale`.
  - Move `touch-action: none` from html/body to `#game-canvas`, `#mobile-dpad` and `#mobile-action-buttons`.

**H5. The button palette fails text contrast (High)** [computed]
- **Evidence:**
  - White on `.is-success` #92cc41 is **1.92:1** (src/style.css:375-376). This colour is used for CLUBS, BOOK, the mobile Book button and the quiz's correct-answer highlight.
  - White on `.is-primary` #209cee is **2.98:1** (src/style.css:357-358): ID CARD, MAP, the mobile Map button and the Save button.
  - White on `.is-error` #e76e55 is **3.11:1** (src/style.css:366-367): RESCUE, every "×" close button, the mobile ACTION and Quests buttons, and START.
  - `.msg-time` #64748b on navy is **3.75:1** at 6 px (src/style.css:1527-1528).
  - All of this text is far below WCAG's "large text" threshold (18 pt, or 14 pt bold), so 4.5:1 applies.
  - Other HUD pairs pass: grey labels 5.71:1, objective quest name 5.75:1, objective badge 4.83:1.
- **Best practice:**
  - WCAG 1.4.3 (AA). [single] — [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
  - High contrast between text/UI and background. [single; via search summary] — [GAG](https://gameaccessibilityguidelines.com/provide-high-contrast-between-text-ui-and-background/)
- **Fix:** keep the NES fills but switch to dark text #212529, which gives 8.03:1 on green, 5.18:1 on blue and 4.97:1 on red. Alternatively, darken the fills behind white text: #15803d gives 5.02:1, #1d4ed8 gives 6.70:1 and #b91c1c gives 6.47:1. Change `.msg-time` to #94a3b8 (6.96:1). [computed]

**H6. Toasts are a single slot, last a fixed 2.4 s, hide under modals, are silent and have no history (High)** [code][runtime]
- **Evidence:**
  - Every call wipes the container with `container.innerHTML = ''` (src/ui/UIManager.js:424). Each toast is removed after a fixed 2400 ms whatever its length (src/ui/UIManager.js:433-435), even long ones such as discoveries with name, points and total (src/ui/UIManager.js:440).
  - Zone-entry messages reuse the same slot (src/ui/UIManager.js:415-418), so crossing a gate erases a discovery or quest toast.
  - `#toast-container` is z 100 (src/style.css:787), below `.modal-root` at z 200 (src/style.css:831). Feedback triggered inside a modal therefore renders under the dimmed, blurred backdrop. An example is "Progress saved" from Settings (src/ui/SettingsUI.js:128).
  - There is no `role` or `aria-live` (index.html:258).
  - The toast lane at top 64 px (src/style.css:781) overlaps the wrapped HUD at every desktop and tablet size measured, and collides with the event banner at top 60 px (src/style.css:1334).
- **Best practice:**
  - Two lines at most, about 5 s, stacking, and a notification centre. [single] — [Carbon](https://carbondesignsystem.com/components/notification/usage/)
  - `role="status"` and `role="log"`. [single] — [WCAG 4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)
  - Timing adjustable. [single] — [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
  - Notifications honour the text settings. [single] — [XAG 101](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101)
- **Fix:** follow the notification service spec in section 5: queue, priority, deduplication, a duration rule, `role="status"`, a Log tab, and rendering above modals or deferring until they close.

**H7. Unrequested modals interrupt play and overwrite whatever is open (High)** [code]
- **Evidence:**
  - The level-up modal (src/ui/UIManager.js:1509-1540, called from src/game/Game.js:141) and the event-results modal (src/ui/UIManager.js:1588-1632, called from src/game/Game.js:200-201) both render into the shared `#generic-modal`.
  - That same root also hosts Phone, ID card, Clubs, Social, Settings and the party mini-game (src/ui/UIManager.js:1643, 1092; src/ui/SettingsUI.js:15; src/ui/NightActivitiesUI.js:71).
  - Campus events auto-start after a 180 s countdown (src/multiplayer/CampusEventSystem.js:10, 104-109) and every 240 s after each one ends (src/multiplayer/CampusEventSystem.js:312). Every event ends with the results modal, even if the player never joined.
  - The fake leaderboard always ranks the player #1 (src/multiplayer/CampusEventSystem.js:287-293).
  - Because the game isn't paused (C2), these windows appear mid-movement.
- **Best practice:**
  - Notifications are disruptive and should be used sparingly; actionable items should be persistent but non-modal. [single] — [Carbon](https://carbondesignsystem.com/components/notification/usage/)
  - Minimise workload. [single] — [Hodent](https://celiahodent.com/understanding-the-success-of-fortnite-ux/)
- **Fix:**
  - Queue modals in the ModalManager and never replace an open one.
  - Show level-up as a celebratory toast with a "View" action and a Log entry.
  - Show results only to participants, as a toast with "View results".
  - Let players opt into events: an announcement chip with Join / Ignore.

**H8. A global `touchmove` handler likely blocks scrolling in every modal on touch screens (High; verify on a device)** [code]
- **Evidence:**
  - InputManager registers `touchmove` on `window` with `{ passive: false }` (src/game/InputManager.js:132). The handler calls `e.preventDefault()` on every touchmove, before checking whether the joystick is being dragged (src/game/InputManager.js:108-109).
  - Modal content relies on native overflow scrolling (`.frame { overflow-y: auto }`, src/style.css:868, 1297-1298). That includes long lists such as the 95-entry Discovery Book, Settings and the phone apps.
- **Best practice:**
  - Declare gestures with `touch-action` on the custom surface ("map or game surface") so the browser keeps handling everything else. [single] — [MDN touch-action](https://developer.mozilla.org/en-US/docs/Web/CSS/touch-action)
  - A non-passive listener that cancels `touchmove` suppresses native scrolling. [unverified in-session; standard DOM behaviour]
- **Fix:**
  - Call `preventDefault` only while `touchId !== null`, or move to Pointer Events with `touch-action: none` scoped to `#mobile-dpad` and the canvas.
  - Add `touch-action: pan-y` on `.frame`.
  - Test on iOS Safari and Android Chrome.

**H9. Touch controls: static joystick, undersized targets, abstract labels (High)** [code][runtime]
- **Evidence:**
  - **Joystick:** a static 116-px base at the bottom-left (src/style.css:668-677). It reacts only to touches that start on the base, with its centre fixed to the base (src/game/InputManager.js:95-106, 131).
  - **Button sizes (measured):** Map, Book and Quests 40×38; RUN 78×42; ACTION 105×42 (src/style.css:743-754, 770-774). Also: emote buttons 38×38 (src/style.css:1610-1611) and the chat toggle 20×20 (src/style.css:1493-1494). Chat tabs use 6 px text with 4 px padding, an estimated 14-16 px tall (src/style.css:1466-1475; estimate, not measured).
  - **Labels:** the action button reads "🅰️ ACTION" whatever the context (index.html:252).
  - **RUN state:** RUN is a toggle, but its look is inconsistent. It starts with `is-warning` (index.html:251), and the toggle logic strips that class after the first on/off cycle (src/game/InputManager.js:173-174).
- **Best practice:**
  - Floating thumbstick; 44 pt or more for frequent controls and 28 pt or more for menus; visible press states; action symbols rather than "A/X"; combine walk and sprint; hide unavailable actions. [single] — [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/game-controls)
  - 48 dp with 8 dp spacing. [single; via search summary] — [Android](https://support.google.com/accessibility/android/answer/7101858)
  - 0.96 cm minimum on phones. [single; via search summary] — [GAG](https://gameaccessibilityguidelines.com/ensure-interactive-elements-virtual-controls-are-large-and-well-spaced-particularly-on-small-or-touch-screens/)
  - 24 px floor. [single] — [WCAG 2.5.8](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/)
- **Fix:**
  - A floating stick whose active zone covers the left ~45% of the screen, with a faint resting ring for discoverability.
  - Push past about 85% of the stick radius to sprint, keeping a RUN toggle as an option.
  - An ACTION button of 64-72 px labelled with the current verb (TALK, ENTER, READ, ORDER), dimmed when nothing is nearby.
  - Secondary buttons and chat tabs of 44 px or more on touch.

**H10. Settings lack basic accessibility options and aren't saved (High)** [code]
- **Evidence:**
  - Settings offers only a CRT toggle, a mute toggle, Save, Unstuck and Reset (src/ui/SettingsUI.js:69-94).
  - Audio already has master, SFX and ambient gain nodes (src/game/AudioSynth.js:24-34), but the UI exposes only mute (src/game/AudioSynth.js:49-52; index.html:175-177).
  - Missing: volume sliders, text size, a font option, reduced motion, high contrast, remapping, hold/toggle sprint, text speed, and a text-blip mute. Blips currently play on every second character (src/ui/DialogUI.js:67-81).
  - Settings aren't persisted. The save payload has no settings fields (src/game/SaveSystem.js:11-35), and CRT resets to off on every load (src/ui/UIManager.js:28).
- **Best practice:**
  - Separate volume controls. [single; via search summary] — [GAG](https://gameaccessibilityguidelines.com/provide-separate-volume-controls-or-mutes-for-effects-speech-and-background-music/)
  - Remapping. [confirmed] — [GAG](https://gameaccessibilityguidelines.com/allow-controls-to-be-remapped-reconfigured/); [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/game-controls)
  - Character-key shortcuts must be remappable or able to be switched off (WCAG 2.1.4). [single] — [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
  - Accessibility settings reachable from the first launch. [single] — [XAG 112](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112)
  - Remapping, subtitles and colourblind modes. [single] — [Hodent](https://celiahodent.com/understanding-the-success-of-fortnite-ux/)
- **Fix:**
  - Reorganise Settings into tabs:
    - **Display:** UI scale, font, high contrast, reduced motion, CRT.
    - **Audio:** master, music/ambience, SFX and blip sliders.
    - **Controls:** remap table, toggle sprint, joystick size and side, left-handed swap.
    - **Text and notifications:** text speed, notification duration.
  - Store settings in their own localStorage key, loaded before the start screen.
  - Default reduced motion to `prefers-reduced-motion`.

**M1. No reduced-motion support; infinite animations (Medium)** [code]
- **Evidence:**
  - There is no `prefers-reduced-motion` rule; the only media queries are at src/style.css:553, 662, 1162 and 1919.
  - The event banner pulses forever while shown (`animation: pulseBanner 2s infinite`, src/style.css:1347-1353).
  - The level-up emoji pulses forever (src/ui/UIManager.js:1518).
  - The dialogue arrow is set to bounce infinitely (src/ui/DialogUI.js:55). `@keyframes bounce` isn't defined, so this currently does nothing.
  - The typewriter effect with blips is mandatory (src/ui/DialogUI.js:67-81).
- **Best practice:**
  - Vestibular triggers; the `reduce` media query. [single] — [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
  - WCAG 2.2.2 (A) for auto-starting motion over 5 s; 2.3.3 (AAA). [single] — [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- **Fix:** a global `@media (prefers-reduced-motion: reduce)` block that removes pulses, bounces and transforms and switches the typewriter to instant text, plus an in-game toggle that overrides the OS setting.

**M2. HUD content: noise, stale values and duplicates (Medium)** [code][runtime]
- **Evidence:**
  - A brand block takes up in-game HUD space (index.html:83-89).
  - "Sem 1 Wk 1 · Morning" (src/ui/UIManager.js:233) never changes, because semester and attendance don't advance. It also replaced the day counter (index.html:111), and the screenshot shows it cramped into four lines.
  - Four progress currencies compete:
    - Score (index.html:91-97).
    - Money (index.html:99-105), which per the handoff isn't saved.
    - XP/level and reputation, which live in the profile.
  - Two meters are always on (index.html:130-142).
  - Encyclopedic TECH and INFO buttons (index.html:166-171).
  - Duplicates:
    - Rescue also exists in Settings (src/ui/SettingsUI.js:87-89).
    - Sound also exists in Settings (src/ui/SettingsUI.js:75-77).
    - Map is also reachable from a minimap click (src/ui/UIManager.js:207-211) and from M.
- **Best practice:**
  - Minimum workload. [single] — [Hodent](https://celiahodent.com/understanding-the-success-of-fortnite-ux/)
  - At most two disclosure levels, with the right split. [single] — [NN/g](https://www.nngroup.com/articles/progressive-disclosure/)
  - Show or hide controls to reflect gameplay. [single] — [Apple](https://developer.apple.com/design/human-interface-guidelines/game-controls)
- **Fix:** see sections 6.4-6.6. Show "Day N", hide currencies that aren't persisted, move TECH and INFO into the Book, and keep Rescue in the Menu.

**M3. Fixed-position layers collide (Medium)** [runtime + code]
- **Evidence:**
  - The toast lane at top 64 px (src/style.css:781) collides with a 67-123-px-tall HUD; runtime overlaps are in the 6.1 table.
  - The event banner at top 60 px (src/style.css:1334) shares that lane.
  - The event widget sits at top 65 px, right 16 px (src/style.css:1389-1390). That falls over the wrapped right-hand HUD row (Info, Rescue, Sound, Settings at about y 60-85 on 1366 px). This is inferred from measured coordinates; no live event was rendered.
  - On touch landscape and tablet, the desktop-positioned chat dock (src/style.css:1427-1431) sits under the joystick, and the minimap sits under the action buttons (runtime).
- **Fix:**
  - Define layout regions: top bar, a notification lane anchored to the bar's measured height (a CSS variable set by ResizeObserver), and the bottom corners reserved for thumbs and minimap.
  - The event widget lives inside the objective slot.

**M4. Safe areas half-implemented; no orientation handling (Medium)** [code]
- **Evidence:**
  - The controls use `env(safe-area-inset-*)` (src/style.css:670-671, 720-721), but the viewport meta has no `viewport-fit=cover` (index.html:5). Safari therefore letterboxes the page, so those insets do nothing useful.
  - The top HUD has no safe-area padding (src/style.css:413-427). If `cover` is ever added for full-bleed landscape, the HUD would collide with the notch or Dynamic Island.
  - There is no orientation prompt or orientation-specific layout.
- **Best practice:**
  - WebKit (2017). [single] — [WebKit](https://webkit.org/blog/7929/designing-websites-for-iphone-x/)
  - Avoid the Home indicator and Dynamic Island. [single] — [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/game-controls)
- **Fix:** add `viewport-fit=cover`, pad the top bar with `env(safe-area-inset-top/left/right)`, keep the bottom controls' `max()` padding, and test on a notched iPhone in both orientations.

**M5. The canvas ignores devicePixelRatio and uses a non-integer pixel scale (Medium)** [code][runtime]
- **Evidence:**
  - The backing store equals the CSS size (src/game/Game.js:277-280; runtime 844×390 backing on a DPR-2 screen).
  - Zoom = width/300 or width/440, clamped (src/game/Game.js:273-275), for example 1.3 on a 390-px phone. That gives uneven pixel widths under `image-rendering: pixelated` (src/style.css:409-410) and soft or blocky canvas text.
- **Best practice:** use integer multiples; a non-integer DPR gives non-uniform pixels. [single] — [MDN](https://developer.mozilla.org/en-US/docs/Games/Techniques/Crisp_pixel_art_look)
- **Fix:** set the backing store to CSS size × DPR, use `ctx.setTransform(dpr * zoom, …)`, snap zoom so that zoom × DPR is an integer, and keep UI text in the DOM.

**M6. Prompts don't match the input device (Medium)** [code][runtime]
- **Evidence:**
  - The welcome toast "WASD to move, E to interact" appears on phones (src/ui/UIManager.js:126; seen in the landscape screenshot).
  - The dialogue hint says "CLICK / ENTER" (src/ui/DialogUI.js:52).
  - The chat welcome says "Press Enter or type below to chat" (index.html:204), but no Enter-to-chat binding exists.
- **Best practice:**
  - Match prompts to the connected or active input; prefer symbols. [single] — [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/game-controls)
  - Consistent prompts. [single] — [XAG 112](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112)
- **Fix:** track the last-used input mode (touch, keyboard or gamepad) and swap prompt glyphs and text. Coordinate with the onboarding research.

**M7. The party mini-game modal is unstyled and mouse/touch-only (Medium)** [code]
- **Evidence:**
  - The markup uses `party-modal-container`, `glass-panel`, `dance-target-circle` and `btn btn-secondary` (src/ui/NightActivitiesUI.js:80-98). None of these classes exist in src/style.css (grep).
  - The beat target is a clickable `<div>` (src/ui/NightActivitiesUI.js:105).
  - The "rhythm" is simply 5 clicks, with no timing involved.
- **Fix:** rebuild it with the standard frame and `<button>`s, add keyboard support (Space/E), and give it a proper close button.

**Low**
- **L1. Minimap state by colour only.** Discovered and undiscovered landmarks differ only in colour: yellow versus translucent white (src/ui/UIManager.js:387-388). The luminance gap is large, so impact is low. Add a shape or tick, and a legend in the map. Best practice: [WCAG 1.4.1](https://www.w3.org/TR/WCAG22/); [GAG](https://gameaccessibilityguidelines.com/ensure-no-essential-information-is-conveyed-by-a-fixed-colour-alone/); [Hodent](https://celiahodent.com/understanding-the-success-of-fortnite-ux/) [confirmed].
- **L2. Close buttons outside frames.** They are positioned 10-12 px outside the frame (src/style.css:875-885, 1301-1310), which may clip at screen edges on narrow phones [unverified]. At 32 px they are also below Apple's 44 pt for touch.
- **L3. Stuck keys after focus loss.** Nothing clears `keys` on `blur` or `visibilitychange` (src/game/InputManager.js:28-88), so movement can stick after alt-tab [unverified at runtime].
- **L4. Chat `innerHTML` (outside scope, flag for engineering).** Chat renders message text through `innerHTML` (src/ui/UIManager.js:1054-1056), so markup a user types would be interpreted.
- **L5. Landmark count copy.** The start screen and meta description say "78" landmarks (index.html:7, 47), but the game has 95.

#### 6.3 What already works, and should be kept [code][runtime]
- The world-space "[E] TALK" prompt appears only near an interactable. It is a good spatial, contextual element, and it is large on desktop.
- Toasts use `pointer-events: none` (src/style.css:788), so they never block clicks.
- Quiz feedback pairs colour with text ("🎉 Correct Answer!" / "❌ Incorrect!", src/ui/QuizUI.js:129-136), so it is not colour-only.
- Event alerts are mirrored into chat as system messages (src/game/Game.js:196). That is the seed of a notification log.
- Most close buttons have `aria-label="Close"`, for example src/ui/SettingsUI.js:35 and src/ui/QuizUI.js:46.
- The chat input is excluded from hotkeys (src/game/InputManager.js:31).
- Touch controls already respect bottom and side safe-area insets (src/style.css:670-671, 720-721).
- Separate master, SFX and ambient gain nodes exist (src/game/AudioSynth.js:24-34), so volume sliders are a UI-only change.
- Space Grotesk and Inter are already loaded (index.html:11) and used in some body text (for example src/style.css:946, 1023, 1508). The body-font half of the font pairing is already available.

### Inferences

#### 6.4 Proposed simplified HUD for desktop (fine pointer, width ≥ 1024 px)
```
┌──────────────────────────────────────────────────────────────────────────────────────────────┐
│ ☀ DAY 3 · 08:30   ⚡▮▮▮▮▯   │  ★ Find the Administration Office (#36)   1/3  ▸  │  📱PHONE[P] 🗺MAP[M] 📖BOOK[J] ☰[Esc] │
└──────────────────────────────────────────────────────────────────────────────────────────────┘
               ┌ notification lane: max 3, below the bar, newest on top ┐
               │ ✨ Discovered: Silver Jubilee Guest House   +10          │
               └─────────────────────────────────────────────────────────┘

                          (world)          [E] TALK      ← keep: spatial, contextual prompt
                                           ▬▬▬           ← sprint stamina under the player, only while sprinting/recovering

 💬 2  ← chat/log icon with unread badge; expands to dock (Local · Party · Club · Log)          ┌ minimap ┐
                                                                                               └─────────┘
```
- **One row, 56 px tall at most, never wrapping.**
  - Status cluster on the left: day and time with a day/night icon, plus the energy meter. Show money only once it is persisted.
  - The objective in the centre is the visual anchor, in the body font at 18 px. Clicking it, or pressing Q, opens the quest log.
  - **Four primary buttons:** Phone, Map, Book, Menu. Each prints its key and is at least 32-40 px tall.
- **Contextual elements:**
  - The sprint bar appears next to the player only while sprinting or recovering.
  - When an event is announced, it takes over the objective slot as a chip ("🏆 Live quiz at Student Centre · 1:30 · Join / Ignore"), with no pulsing.
  - The emote wheel opens on Y and closes after use.
- **Removed from the HUD:**
  - The brand block.
  - The Score pill, which moves into the Profile/Book progress view.
  - The "Sem/Wk" text until semesters advance.
  - TECH and INFO, which move into the Book.
  - RESCUE and Sound, which move into Menu.
  - Clubs, Social, ID Card and Emote, which become phone apps.

#### 6.5 Proposed simplified HUD for mobile (coarse pointer; portrait and landscape)
```
Landscape (e.g. 844×390)                                   Portrait (e.g. 390×844)
┌────────────────────────────────────────────────────┐     ┌──────────────────────────────┐
│ ☀08:30 ⚡▮▮▮▯  [★ Admin Office · 1/3 ▾]  [📱] [☰] │     │ ☀08:30 ⚡▮▮▮▯       [📱] [☰] │
│                                          ┌mini┐    │     │ [★ Find Admin Office · 1/3 ▾]│
│                                          └────┘    │     │                     ┌mini┐   │
│                                                    │     │          (world)    └────┘   │
│  (floating stick: left 45% of screen)      [🗺]    │     │                              │
│                                        ( TALK )    │     │ (stick zone)          [🗺]   │
└────────────────────────────────────────────────────┘     │                    ( TALK )  │
                                                           └──────────────────────────────┘
```
- **Top bar:** a single row of 44-48 px inside the safe areas, holding status, the objective chip, Phone and Menu. These are menus, so Apple's "top of the screen" and 28 pt or more rules apply. Tapping the objective chip opens the quest log.
- **Bottom left:** a floating joystick zone covering the left 45% of the screen. It shows a faint ring at rest and sprints when pushed to the edge.
- **Bottom right:**
  - A contextual action button of 64-72 px labelled with a verb, hidden or dimmed when nothing is in range.
  - One secondary button (Map) of at least 44 px.
  - Book is reachable via the phone or a long-press on Map.
- **Minimap:** small, at top-right under the bar, tap to open the full map. It may auto-hide in portrait when the joystick is in use.
- **Chat and log:** an icon in the phone or the bar. Opening it pauses movement, which is consistent with the modal rules in C2.
- **All overlays hide while a modal is open.**

#### 6.6 Phone as the hub (information architecture) and key map
- **Phone home screen,** one level deep:
  - Quests.
  - Map (with fast travel).
  - Discovery Book, with Landmarks, Schools & Tech and Heritage tabs.
  - ID / Profile (XP, reputation, achievements).
  - Clubs.
  - Friends & Party.
  - Emotes.
  - Events & Schedule.
  - Messages / Log.
  - Settings, with Display, Audio, Controls, Accessibility, Save and Rescue.
- Two levels at most, per NN/g; hotkeys jump straight to an app.
- **Proposed default keyboard map** (remappable):

| Action | Key |
|---|---|
| Move | WASD / arrows |
| Sprint | Shift (hold, or toggle via a setting) |
| Interact / advance dialogue | E, Space, Enter |
| Phone home (ID card inside) | P (H as alias) |
| Map | M |
| Book | J (B as alias) |
| Quests | Q |
| Clubs | C |
| Friends | F |
| Emotes | Y |
| Unstuck | U (in Menu, with a confirmation) |
| Close top window, or open Menu | Esc |

- Avoid using Tab as a game hotkey; keep it for focus navigation inside menus.

#### 6.7 Suggested implementation order (cheapest, highest impact first)
1. **Quick wins (hours):**
   - Remove `user-scalable=no` and `maximum-scale`.
   - Add `:focus-visible` and delete `outline: none !important`.
   - Contrast palette fix (H5).
   - P and Esc semantics (H3).
   - Guard `touchmove` `preventDefault` (H8).
   - Key the mobile layout on `(pointer: coarse)` and height, and forbid HUD wrapping (C1).
   - Toast z-index above modals or deferred, plus `role="status"`.
   - A `prefers-reduced-motion` block.
2. **ModalManager (1-2 days):**
   - Pause and route input.
   - `<dialog>` with inert background and focus restore.
   - Keyboard dialogue advance (H1).
   - Queue level-up and results (H7).
   - Hide overlays and touch controls while open (C2).
3. **Notification service and log (1 day):** queue, priority, deduplication, duration rule, Log tab (H6).
4. **HUD restructure (2-4 days):**
   - Single-row HUD with four buttons and the phone hub (M2, C3).
   - Mobile objective chip.
   - Floating joystick and contextual action (H9).
   - Layout regions (M3) and safe areas (M4).
5. **Settings and accessibility (2-3 days):** volume sliders, UI scale, font toggle, remap table, toggle sprint, text speed, persistence (H10, H4).
6. **Rendering polish:** DPR-aware canvas and integer zoom (M5); input-aware prompts (M6); party modal rebuild (M7).

### Gaps
- **No real-device or assistive-technology testing.** iOS Safari, Android Chrome, NVDA and VoiceOver were not tested. Touch emulation in headless Edge doesn't reproduce real scrolling or `preventDefault` behaviour. H8 and L2 need device confirmation.
- **Not executed at runtime:**
  - The H1 dialogue-restart path (traced through the code only).
  - The event banner and widget overlap (M3), inferred from coordinates because no campus event was triggered.
  - Chat-tab target height (H9), estimated from CSS.
- **Build versus source.** Runtime numbers come from the `dist/` build dated 2026-11-10 15:02, which should match HEAD; source line numbers refer to HEAD.
- **Dropped from scope:** onboarding, pacing and game feel, which belong to the other researcher.
- **Not researched:** legal accessibility obligations (EAA, CVAA for chat), and whether the fake leaderboard and auto-events harm player trust (a design question).
