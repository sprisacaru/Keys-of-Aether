# Keys of Aether: visual redesign

Stefan has a design brief: a PDF of mockups, first version 1 Dec 2026, which he is still revising. It is not kept in this repo yet; ask him for the current version before starting. This file says how to read it and how to carry it out. Where the two disagree, ask him.

## What the brief asks for

- Neon synthwave, but grounded: a real-piano practice tool, not a fantasy game. Classy, premium, moderate flash (streaks, Perfect hits, soft glows).
- Instrument first: the keyboard and the falling notes are the heroes of every playing screen.
- Dark background, soft cyan and purple neon accents.
- Keep every current mode, and all progression, XP, stars and ranks. Keep all current functionality.
- Hard rule: falling bars line up exactly with their piano keys.
- Hard rule: the real piano is the input. No wording about a mouse or a computer keyboard.

## How to read the mockups

They are **direction, not specification**. They were made as pictures, one screen at a time, so they disagree with each other (three different logos, several typefaces) and with the game. Take from them the palette, the mood, the layout ideas and the hierarchy. Do not copy them literally.

**Take:**
- Palette: near-black blue background, cyan as the main accent, violet as the second, magenta sparingly. Much less pink and sunset orange than the game has now. Gold stays reserved for "yours" (his imported songs, unlocks) and for XP.
- Thin-bordered, slightly glassy panels with a soft outer glow; generous spacing; one clear main action per screen.
- Wide-tracked small capitals for labels, a light elegant display face for titles. Pick one display face and one text face and use them everywhere.
- Menu: the three doors stacked, Warm-up first and highlighted, with the day streak and today's progress beside them.
- Journey map: a glowing path with done, current and locked stops, a "7 / 12" progress panel, and cards for the current and next stop.
- Play screen: score and streak at the edges, a large hit word ("Perfect") in the centre that fades fast, the keyboard full width at the bottom.
- Arcade: the mockup's best idea is the rung row, where each song is one line with its five rungs as connected nodes. Use it, inside the existing tiers, with the lock, difficulty and "Your file" states the game has.
- Results: big stars, accuracy, score, one primary button.
- Lesson intro: three large Learn, Feel, Play cards.

**Do not take:**
- **Features that do not exist.** Song search, song artwork, letter grades (S, A, B), gems or a second currency, cards and crafting, "aether alignment", a journal, focus mode, weekly-focus rewards, a microphone device picker, a profile menu. Do not build any of these unless Stefan asks. Do not draw placeholders for them either.
- **Invented songs and names** in the mockups. Use the game's real data.
- **Computer-keyboard hints** ("SPACE play/pause", "ESC back"). They break the brief's own hard rule.
- **Photographic pianos.** They cannot be drawn in code. If a hero image is wanted, Stefan supplies one image file he has the rights to; otherwise draw the keyboard in canvas or CSS.
- **"Single index.html"** in the brief's implementation notes. That was true when it was written. Follow the structure in `CLAUDE.md`, which is being split into files.
- **"Cloud save prompted after first progress."** He already uses cloud save; the menu shows the save state. Not needed unless he asks.

**Must survive the redesign** (the mockups leave these out, the game needs them):
- Arcade cards: five rungs with their current speed, stars and best score per rung; tier locks; the XP unlock and "good one to unlock first" on his files; Listen; the folded details with rename, speed and remove.
- Play screen: the optional staff strip, loudness marks and pedal brackets, the words line for sing-and-play songs, the crowd meter and multiplier in the Arcade, the hand card before a run, the count-in.
- Warm-up: the three real drills (five-finger drill per hand with its speed, chord changes with its step, improvise) and the twelve-week goal sheet. The mockup's drill names are placeholders.
- The menu's today strip, the save state and the sound-paused notice.
- Everything in Backstage: player card, shop, glossary, mastery.

## How to carry it out

1. **Not before the safety work.** Branch workflow, automatic checks, the file split and the reformat come first (see `CLAUDE.md`). A redesign across one 4,000-characters-a-line file is how things break.
2. **Tokens first.** Put the palette, type, spacing, radius and glow into CSS variables and one set of canvas constants, and move the existing screens onto them without changing layout. That alone delivers most of the new look and is easy to review.
3. **Then one screen at a time**, each on a branch, in this order: play screen (it is where he spends his time), menu, Arcade list, results, Warm-up, Journey map, lesson screens, Backstage, settings, song import.
4. **For every screen:** a before and an after screenshot at iPad landscape (1112 by 834) and phone size, shown to Stefan before merging. `tools/tests/t60.py` already walks every screen at a given size.
5. **Tests stay green.** They find elements by id and data attributes; keep those. If a test must change, say why.
6. **Check the two hard rules mechanically:** a test that compares each falling bar's x position with its key's x position, and a search of all on-screen text for "click", "mouse", "press space", "keyboard shortcut" and similar.
7. **Performance:** the iPad Pro 10.5 is the target. Glows and blurs are the expensive part; measure the play screen's frame rate before and after.

## Open questions for Stefan

- One display typeface and one logo: which of the mockups' versions?
- A real hero image on the menu, or a drawn keyboard?
- Should the Journey map keep its 3D scene restyled, or become the flat glowing path of the mockup?
- Does any old device still need to run the game? (It currently avoids newer browser features for iOS 12.)
