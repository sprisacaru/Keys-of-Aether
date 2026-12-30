# Keys of Aether: visual redesign

Stefan has a design brief: a PDF of mockups ("Design Brief Final", 1 Dec 2026). He calls it inspiration: he wants a big visual lift with a more realistic, premium feel, kept functional and true to what the game is. The PDF is `Keys_of_Aether_Design_Brief_Final.pdf` in this folder. This file says how to read it and how to carry it out. Where the two disagree, ask him.

## The approved screens are the specification (2 Dec 2026)

The first attempt at the play screen, built from the mockup picture and the written plan, did not come close. So the look was designed in code instead, and Stefan approved it: "everything looks fantastic", no changes. **`design/screens/` now overrides everything below it in this file wherever they differ.**

- `design/screens/*.html`: ten screens as plain HTML with inline styles, 1112 by 834 (iPad landscape). Open them in a browser. Every colour, size, radius, gradient, glow and spacing value is in the markup: copy the values, do not reinterpret them.
- `design/screens/shots/*.jpg`: what each looked like when rendered here. The display font had not loaded in these shots (the sandbox blocks font downloads), so titles show in a fallback serif; the real face is Cormorant Garamond.
- The screens: `play`, `menu`, `arcade`, `results`, `warmup`, `journey`, `lesson` (a Journey stop with Learn, Feel, Play), `backstage` (shop tab), `settings`, `import` (the check screen).

**How to use them**
- Match each screen so that a screenshot of the game beside a screenshot of its HTML file is hard to tell apart at a glance: same layout, same colours, same weight of glow, same amount of text. Put the two side by side for Stefan on every screen.
- The data in them is sample data. Use the game's real data, real wording and real states. Where a screen shows something the game does not have, leave it out and say so; where the game has something the screen does not show (the list under "Must survive the redesign"), fit it in the same style.
- Screens not drawn (the Learn and Feel steps themselves, glossary, mastery, player card, health, the hand card and count-in, the multi-file import message): build them from the same parts: the top bar, the glass panel, the three button kinds, the label style, the chips.

**The parts, with their values**
- Ground `#04050c`. Text `#e9e6ff`, quiet text `#aab2d6`, dim `#7c85b0`. Cyan `#35d7ff` (right hand, primary, done). Violet `#9a6bff` (left hand, current). Gold `#f2c14e` (his files, XP, unlocks). Green `#3ddc97` (done today, backed up). Amber `#ffb86b` (difficulty dots, streak).
- Type: Cormorant Garamond for the wordmark and screen and piece titles (self-host it); Inter for everything else. Labels are 10px, weight 600, letter-spacing 0.22em, capitals. Buttons are 12px, weight 600, letter-spacing 0.16em, capitals.
- Glass panel: radius 14px, border `1px solid rgba(160,170,230,0.22)`, fill `rgba(10,12,28,0.6)`, inner top highlight `inset 0 1px 0 rgba(255,255,255,0.06)`.
- Buttons, 44px high, radius 12px: ghost (panel fill, soft border), primary (cyan border, cyan-to-violet wash, cyan glow), gold (gold border and text).
- Backdrops: the image, brightened, under a dark gradient that is lightest where the picture should show. Each file's first two layers give the exact filter and gradient.
- **Play screen** (the anchor, `play.html`):
  - Notes: width 62% of a white key, radius 7px, a white-hot core fading to the hand's colour at both edges, a 1px light border, and three stacked glows of 10, 28 and 60px in the hand's colour. Length still shows how long to hold.
  - Keyboard: 196px tall, **dark**: white keys run from `#2a2f4e` at the top through `#98a1c2` to `#6c7496`, black keys near black with a lighter lower lip. It is tilted toward the player about 24 degrees around its top edge, so the top edge, where notes land, stays exactly aligned with the notes. A key being played takes the note's colour at its top and glows; the next key to be played is tinted at its top only.
  - A 2px landing line across the top of the keyboard, violet to cyan to violet, glowing; a soft radial burst where a note meets it.
  - Hit word: 26px, letter-spacing 0.42em, with a violet glow, and the early or late figure under it in cyan, at 150px from the top, clear of the panels. No large streak banner; the streak is a number in the right panel.
  - Two glass panels in the top corners (score, multiplier and crowd bar; song, rung, tempo, bar and streak with a progress bar), a 44px close button, and the small wordmark between them.
- **Play screen, added 30 Dec 2026** (`js/air.js`): northern lights over the ridge, coloured by the chord that sounds (major near the right hand's colour, minor near the left hand's, turned by distance from home), mirrored in the lake; hits glitter on the water. The whole layer stays at 80% or less, so a note is always the brightest thing.
- **Journey map** (`journey.html`, redrawn twice on 2 Dec at Stefan's direction: first from dots to a lit road, then from spheres to towns). The idea: **each stop is a small town on a road that winds into the distance. Towns ahead are dark; a town lights up when he reaches it, and every town behind him stays lit.**
  - The road is one smooth curve from the foreground to the horizon. In the file it is `x = 575 + (d + 0.05)^0.5 * (1 - d) * 1000 * sin(2.6 * pi * d + 0.35)`, `y = 786 - 456 * (1 - (1 - d)^1.4)`, with `d` from 0 to 1 and stop `i` of `n` at `d = i / (n - 1)`. Everything shrinks with distance by `1 - 0.58 * d`. The road swings the full width of the screen so the towns have room; that is why the separate "Next" card is gone and its line sits in the current-stop card.
  - **Changed 30 Dec 2026:** with fifteen stops the towns, numbers and panels overlapped. The road is now the curve in `roadAt` (`js/journey-map.js`), stops are spaced evenly as the eye sees them (`roadStops`), towns are about 126px wide in the foreground (134 for the current one), and "You are here" stands beside the number in place of the floating card. Stars, mist and a light on the road move (`js/air.js`).
  - The travelled road is three strokes: a wide blurred violet one, a blurred cyan one, a thin near-white core. The road ahead is a faint haze with a thin dotted line.
  - **A town** (made bigger and more detailed at Stefan's request) is drawn in a 160 by 130 box, about 132px wide in the foreground (150 for a boss or the last stop, 176 for the current one). It has: a back row of plain blocks for depth; a front row of five or six buildings chosen from house (gabled roof, chimney, arched lit door), block (parapet, aerial with a small red light), tower (ledge, spire, light at the tip) and hall (dome, three lit arches); two street lamps and two trees on the ground line. A boss town and the last stop also get a clock tower with a lit dial, the tallest thing in the town. Each town is drawn from a fixed seed, its stop number, so it is always the same town. `journey.html` holds thirteen finished examples; the generator's logic is described here because the real map must draw towns for any stop.
  - **Dark town (not reached):** near-black fill, a faint grey-blue outline, no windows, no glow, a soft shadow on the ground.
  - **Lit town (done):** deep blue buildings with a cyan outline, many small lit windows (mostly near-white, some cyan and pale violet), a cyan pool of light on the ground, a soft halo behind, and a cyan number badge with its stars underneath.
  - **Current town:** the same but larger and in violet, with two thin rings on the ground, a thin beam rising from its tallest building, and a floating name card joined by a hairline.
  - **Boss and last stop:** a bigger town with six buildings and a tall spire.
  - When a stop is cleared, its town should light up as a moment worth seeing: windows coming on over about a second, then the road to the next town.
  - Far towns are drawn first so near ones overlap them. Two soft bands of mist sit across the valley behind the road. The tappable area of a small far town must still be at least 44px.
  - The same function and the same town-drawing rule must work for a region with a different number of stops.
- **Arcade** (`arcade.html`): one row per song, not a card grid. Title, kind and difficulty on the left; the five rungs as connected nodes with stars or the rung's speed under each; best score or the gold unlock button on the right; a round Listen button. His files have a gold border and a "YOUR FILE" tag. Tier headings are a spaced label with a hairline.

## What the brief asks for

- Neon synthwave, but grounded: a real-piano practice tool, not a fantasy game. Classy, premium, moderate flash (streaks, Perfect hits, soft glows).
- Instrument first: the keyboard and the falling notes are the heroes of every playing screen.
- Dark background, soft cyan and purple neon accents.
- Keep every current mode, and all progression, XP, stars and ranks. Keep all current functionality.
- **The play screen mockup is the style anchor.** Every other screen should look as if it belongs to that one.
- Hard rule: falling notes line up exactly with their piano keys.
- Hard rule: notes only, no long vertical lane lines (see "Decisions made" for exactly what that means).
- Hard rule: the real piano is the input. No wording about a mouse or a computer keyboard.

## How to read the mockups

They are **direction, not specification**. They were made as pictures, one screen at a time, so they disagree with each other (three different logos, several typefaces) and with the game. Take from them the palette, the mood, the layout ideas and the hierarchy. Do not copy them literally.

**Take:**
- Palette: near-black blue background, cyan as the main accent, violet as the second, magenta sparingly. Much less pink and sunset orange than the game has now. Gold stays reserved for "yours" (his imported songs, unlocks) and for XP.
- Thin-bordered, slightly glassy panels with a soft outer glow; generous spacing; one clear main action per screen.
- Wide-tracked small capitals for labels, a light elegant display face for titles. Pick one display face and one text face and use them everywhere.
- Menu: the three doors stacked, Warm-up first and highlighted, with the day streak and today's progress beside them.
- Journey map: a glowing path with done, current and locked stops, a "7 / 12" progress panel, and cards for the current and next stop.
- Play screen (the anchor): soft glowing note blocks in cyan and violet with a light bloom; the key under a note lights in the note's colour; no lane lines; a calm horizon behind (dark sky, distant ridge line, faint stars); small glass panels in the top corners, score and accuracy on one side, song, tempo and bar count on the other; the keyboard full width at the bottom, drawn to look like a real instrument (key gaps, shading, a lit edge), not flat rectangles.
- **New, and in scope because it is in the anchor:** the hit word in the centre ("Perfect", "Good") with how early or late the note was in milliseconds, fading fast. The game already measures this at each hit. It answers his open question about hits feeling flat. Keep it quiet enough not to distract: one word, one number.
- Arcade: the mockup's best idea is the rung row, where each song is one line with its five rungs as connected nodes. Use it, inside the existing tiers, with the lock, difficulty and "Your file" states the game has.
- Results: big stars, accuracy, score, one primary button.
- Lesson intro: three large Learn, Feel, Play cards.

**Do not take:**
- **Features that do not exist.** The camera and download buttons on the play screen, song search, song artwork, letter grades (S, A, B), gems or a second currency, cards and crafting, "aether alignment", a journal, focus mode, weekly-focus rewards, a microphone device picker, a profile menu. Do not build any of these unless Stefan asks. Do not draw placeholders for them either.
- **Invented songs and names** in the mockups. Use the game's real data.
- **Computer-keyboard hints** ("SPACE play/pause", "ESC back"). They break the brief's own hard rule.
- **Photographic or painted scenery, as code.** The grand piano on the menu, the cloudscape behind the play screen and the terrain under the Journey path are pictures; code cannot draw them at that quality and should not try. See "What code can build" below.
- **"Single index.html"** in the brief's implementation notes. That was true when it was written. Follow the structure in `CLAUDE.md`, which is being split into files.
- **"Cloud save prompted after first progress."** He already uses cloud save; the menu shows the save state. Not needed unless he asks.

**Must survive the redesign** (the mockups leave these out, the game needs them):
- Arcade cards: five rungs with their current speed, stars and best score per rung; tier locks; the XP unlock and "good one to unlock first" on his files; Listen; the folded details with rename, speed and remove.
- Play screen: the optional staff strip, loudness marks and pedal brackets, the words line for sing-and-play songs, the crowd meter and multiplier in the Arcade, the hand card before a run, the count-in.
- Warm-up: the three real drills (five-finger drill per hand with its speed, chord changes with its step, improvise) and the twelve-week goal sheet. The mockup's drill names are placeholders.
- The menu's today strip, the save state and the sound-paused notice.
- Everything in Backstage: player card, shop, glossary, mastery.

## What code can build, and what needs a picture

**Code can build all of this, and it is most of the premium feel:**
- The palette, glass panels, borders, glows and spacing, on every screen.
- Typography, with one display face and one text face, self-hosted from files under an open licence (no font loaded from another site at run time).
- The whole play screen: note blocks with bloom, lit keys, a realistic drawn keyboard, the hit word and timing readout, the corner panels, particles on Perfect.
- A drawn horizon: sky gradient, a ridge silhouette or two, slow stars, a soft glow at the horizon line. Stylised, not painted.
- The Arcade rung row, results, Warm-up, lesson cards, Backstage and settings layouts.
- The Journey path as a glowing line with stop markers, in the existing 3D scene or flat.
- Motion: short fades and eases on screen changes and on hits. No long animations between him and the keys.

**Stefan has supplied three backdrops** (1 Dec 2026), in `design/backdrops/`: `menu.jpg` (a grand piano on the right, the left half empty), `play.jpg` (night sky, a ridge at mid-height, the lower half near black) and `journey.jpg` (a misty valley with an open centre). They are 1152 by 864, generated images with their hidden file data removed. They are not wired into the game yet; when you use one, copy it to where the game loads its assets and add it to `tools/bundle.py`.
- They are small for a 2224 by 1668 screen. They are dark and soft, so scaling them to cover the screen is fine; do not sharpen them. Anchor `menu.jpg` to the right edge and `play.jpg` so its ridge sits behind the upper part of the note area, never behind the keyboard.
- Lay a dark gradient over each so text and notes stay readable, and check the falling notes against `play.jpg` in particular: nothing in the picture may be brighter than a note.
- `journey.jpg` has rocks in the foreground: the path and its stop markers must stay readable over them, so dim the picture further under the path if needed.

**The rules for any further image he supplies:**
- A menu backdrop (for example the grand piano), a play-screen backdrop (sky and ridge), and a Journey backdrop (terrain). Three to five images in all.
- Each one with **no text, logo or interface drawn into it**, dark and quiet in the lower third where the keyboard and controls sit, at 2224 by 1668 or larger, saved as WebP or JPEG under about 400 KB.
- The game lays its live interface over them. Every screen must still look finished with the drawn backdrop alone, so the images are an upgrade and never a dependency. Until he supplies them, build with the drawn versions.

**Do not** generate, download or trace artwork to stand in for these, and do not add song artwork.

## How to carry it out

1. **Not before the safety work.** Branch workflow, automatic checks, the file split and the reformat come first (see `CLAUDE.md`). A redesign across one 4,000-characters-a-line file is how things break.
2. **Tokens first.** Put the palette, type, spacing, radius and glow into CSS variables and one set of canvas constants, and move the existing screens onto them without changing layout. That alone delivers most of the new look and is easy to review.
3. **Then one screen at a time**, using the supplied backdrop where there is one,, each on a branch, in this order: play screen (the style anchor, and where he spends his time; get it approved before touching anything else), menu, Arcade list, results, Warm-up, Journey map, lesson screens, Backstage, settings, song import.
4. **For every screen:** a before and an after screenshot at iPad landscape (1112 by 834) and phone size, shown to Stefan before merging. `tools/tests/t60.py` already walks every screen at a given size.
5. **Tests stay green.** They find elements by id and data attributes; keep those. If a test must change, say why.
6. **Check the two hard rules mechanically:** a test that compares each falling bar's x position with its key's x position, and a search of all on-screen text for "click", "mouse", "press space", "keyboard shortcut" and similar.
7. **Performance:** the iPad Pro 10.5 is the target. Glows and blurs are the expensive part; measure the play screen's frame rate before and after.

## Decisions made (Stefan, 1 Dec 2026; he left the judgment calls to the plan)

- **Title and logo:** the light, wide serif "AETHER" wordmark from the menu mockup, with small wide-tracked capitals for "KEYS OF" and labels. One open-licence display face and one text face, self-hosted. No emblem or crest; the wordmark is the logo.
- **Note length shows how long to hold.** Long notes are long. Do not shorten notes to match the mockup's small blocks.
- **Lanes:** no vertical lane lines. To keep the link between a falling note and its key, the target key glows softly in the note's colour as the note approaches, and brightens on the hit. Keep the horizontal bar lines, very faint, because they show the beat; drop the lines for individual beats.
- **Journey map:** a flat glowing path with stop markers laid over `backdrops/journey.jpg`, replacing the 3D scene. Keep every behaviour of the current map (done, current and locked stops, the stop card, colours that carry meaning).
- **Devices:** the iPad on iPadOS 17 is the only device he plays on. Old-Safari support is dropped.
- **Backdrops:** use the three supplied images.

There are no open questions. If something in the brief is not covered here, choose the option that keeps the game functional and the instrument the focus, say what you chose, and carry on; he reviews each screen in the preview before it is merged.

## Notes from the 2.0 review (23 Dec 2026)

This file is the design system; the values live in `:root` in `index.html` and in `design/screens/`. Three things to hold new work to, measured on the live game at 1112 by 834:

- **Reading from a music stand.** 26 to 30% of the text on the menu and the map is under 12px, and the theme prices are 8.5px. New screens: nothing he must read while seated at the piano under 14px; labels under 12px only for decoration.
- **Room on the map.** With 15 stops the towns overlap: stop 3 covers stop 4's badge, 7 to 9 and 11 to 14 bunch up, and the "Stop N" card can float over a different town. Any new map must lay out 15 stops with no town, badge or label touching another.
- **Pictures** still come from Stefan, or are drawn in code in the style of the towns. The 2.0 brief asks for song artwork, which this file rules out; see `docs/PRODUCT_DECISIONS.md`.
