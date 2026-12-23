# Keys of Aether: working notes for Claude

Keys of Aether is Stefan's own piano and music-theory game: a synthwave, Guitar-Hero-style web game he plays on an 88-key Alesis keyboard over a MIDI cable, on an iPad and a Mac. It is a personal learning project with one player. His goals, in his words: play, understand the theory and history, and feel the music. Reading sheet music is optional. The headline goal is to play All of Me well, on his own, without the game. (Singing it is optional, for later: his decision, 23 Dec 2026.)

Read `docs/DEVELOPMENT_HANDOFF.md` first: it is short and says where the work stands and what is next. Open the others only when the task needs them:
- `docs/AETHER_2_ROADMAP.md`: what exists, the order of batches, where the brief should change.
- `docs/SAVE_ARCHITECTURE.md`: before touching anything that is stored.
- `docs/QA_LOG.md` (known bugs, test baseline), `docs/PRODUCT_DECISIONS.md`, `docs/PLAYER_FEEDBACK.md` (add what he reports from real playing).
- `docs/AETHER_2_MASTER_BRIEF.md`: the 2.0 vision, 2,100 lines. Read only the section you need (`grep -n '^# ' docs/AETHER_2_MASTER_BRIEF.md`).
- `STATUS.md`: the running log, newest at the bottom. Read its last section or two, or search it. `README.md` for the layout.

At the end of a batch, update the handoff, the roadmap table and `STATUS.md`. Work one batch at a time, then stop and report.

## Rules that are not negotiable

1. **His song files never enter this repo.** The repo and its GitHub Pages site are public. Songs he imports (MusicXML or MIDI he bought or downloaded) live in his browser and, with cloud save on, in his own private save repo. Never commit them, never put them in the bundle, fixtures, tests, logs or docs, and never reproduce their notes or lyrics. Test fixtures are public-domain only (`tools/make-import-fixtures.py` builds Ode to Joy).
2. **No transcribing copyrighted music.** Built-in songs are public domain, or CC BY / CC BY-SA with credit (no NC, no ND). Pop songs come in only through his own files.
3. **Never lose his progress.** Saves are in `localStorage` (`koa_save_v1`) and sync through a file in his private repo. Every new saved field must be handled in `mergeSaves` (and `mergeArc` for Arcade records, `mergeWarm` for the warm-up), or it is silently dropped when two devices merge. Prefer deriving state over storing it. `t71` must pass after any change to the merge. Records (a Journey stop, an Arcade rung) are merged field by field: numbers take the larger, flags are kept if either side has one. Choices (piano sound, theme, sheet music, hand card) carry the time they were made in `prefAt`, and the newest wins; set it with `prefSet(name)` wherever a choice is made. XP takes the larger of the two sides, so XP earned on two devices between syncs is not added up (the game syncs when it comes back to the screen, so this only bites with two devices in use at once). Changing the meaning of a stored field needs a migration. Before a cloud merge changes the save, the game keeps the device's previous save (`koa_save_before_sync`, last three, device only, not part of the save); Settings, Backup offers to bring it back, which works like undoing a reset (a newer `resetAt` wins the merge outright, so the cloud and other devices follow). A save that cannot be read is never treated as a new player: `js/store.js` copies it aside and `saveLoad` goes on from the last good copy. Write to storage through `stSet`, never `localStorage.setItem`, for anything of his; it reads back and reports a refusal. Anything new that he owns must also go into the full backup (`js/backup.js`, `test-save.mjs`).
4. **Secrets stay out of chat and out of the repo.** His GitHub token for cloud save is pasted into the game only. Do not ask for it, print it, or name his private save repo in anything committed here.
5. **Say what was really tested.** State plainly whether something was run in a headless browser, in a real browser on his Mac, or on the iPad with the keyboard. Until this file was written, everything had been tested in a simulated browser only: not on his devices, not with a real pedal or microphone.
6. **He decides scope.** If he asks for something to be removed, remove it fully (markup, handlers, functions, tests, docs) and say so. Flag guesses (difficulty numbers, prices, speeds, thresholds) as guesses.

## How the code is laid out

- `index.html`: the page, the styles, a small error-logging script, and one script tag per file below. No build system, no framework.
- `js/*.js`: the game, split by area on 1 Dec 2026, loaded in this order: `core.js` (shared helpers), `store.js` (safe reading and writing, damaged and good copies, the warning bar), `save.js` (save, merge, cloud save, `saveStatus`), `sound-input.js` (piano sound, MIDI, pedal, microphone), `pause.js` (pause, the run-up on resuming), `journey-map.js` (the map, and Settings), `pictures.js` and `pictures-w1.js` (drawings for Learn pages), `journey.js` (Learn, stop page, Feel), `engine.js` (play loop, judging, drawing, engraved staff), `journey-results.js`, `songs.js` (built-in list and rungs, his own files, song sync, difficulty), `arcade.js`, `practice.js` (advice after a failed run, practice without a score), `warmup.js`, `hands.js` (Fix the hands screen for his files), `backup.js` (the full backup and restore, Settings), `menu.js` (today strip, start-up), `backstage.js`, `hooks.js` (`window.__koa`, the hooks the tests use). **These are plain scripts that share one top-level scope**, exactly as when they were one script: a name declared in one file is visible in all of them. The split was a straight cut, so the files still lean on each other; untangling them is later work.
- `import/koa-import.js`: song import (`window.KOA_IMPORT`): its own unzip, XML reader and MIDI reader; `parse`, `build`, `pack`, `unpack`, `guess`.
- `lessons/*.json`: Journey pieces, written by `node tools/make-lessons.mjs`. `learn/r1.js`, `learn/feel-r1.js`, `learn/glossary.js`: lessons, the Feel part, glossary.
- `arcade/songs.js`: built-in Arcade songs, written by `node tools/make-arcade.mjs`, which merges `arcade/real.json` (real scores, from `tools/real2arcade.py`). **Edit the generators, never their output.**
- `tools/bundle.py`: makes the single-file bundle the tests run against. It inlines every local script tag in `index.html` by itself, so a new file needs only its tag; `tools/check-syntax.mjs` fails if one is left behind.
- `assets/`: what the page itself loads: `fonts/` (Cormorant Garamond and Inter, SIL OFL) and `backdrops/` (Stefan's pictures, copied from `design/backdrops/` as each is used). The stylesheet refers to them as `url(assets/...)` and `tools/bundle.py` embeds them.
- The play screen is three layers: the sky (page background), the field canvas `#cv` (falling notes), and the keyboard canvas `#kb`, which is drawn flat and tilted by the stylesheet (`#kbTilt`, rotateX 24deg). `layout()` in `js/engine.js` holds the sizes; `kbPoint` and `kbScreen` are the tilt's maths in both directions. Change the tilt in one place and you must change the other.
- Colours and type are settings in `:root` at the top of the stylesheet; drawing code reads them through `UI` in `js/core.js`. Do not hard-code a palette colour.
- `tools/tests/*.py`: browser tests (Playwright driving Chrome).
- `LICENSE`, `THIRD-PARTY-NOTICES.md`, `arcade/LICENSES.md`: all rights reserved, except four CC-licensed song charts that are documented there and credited on their cards.

The three doors on the menu:
- **Journey**: regions are called worlds (World 1 of 7); each has a mini-boss and a final boss that is a piece of All of Me or Nuvole Bianche from his own file (`fromSong` stops, filled on the device by `songStops()`, never with notes in the repo), so that by the last world he plays both. Stops on a map (a road of small towns winding into the distance over a picture, each town lighting up when its stop is cleared; the 3D map and three.js were removed on 2 Dec 2026); each has Learn, Feel and Play, shown as three cards. Region 1 is built; regions 2 to 7 are planned.
- **Arcade**: every song has five rungs, shown in this order: Easy (right hand, slow), Medium (right hand, full speed), Left hand (alone, slow), Hard (both hands, slow, climbing as it is passed with three stars), Expert (both hands, full speed). Built-in songs sit in hand-set tiers. His imported songs are gold "Your file" cards placed in a tier by a computed difficulty; to play one he needs the tier's stars and an XP unlock. Listening is always free.
- **Warm-up**: the same three drills daily (five-finger drill scored on evenness, chord changes built up step by step, free improvising), with a twelve-week goal sheet.

## Ship routine

1. Checks, all must pass: `node tools/check-lessons.mjs`, `node tools/check-learn.mjs`, `node tools/check-import.mjs`, `node tools/check-names.mjs` (no name declared at the top of two files in `js/`, none of the page's fixed names), `node tools/fast/test-fast.mjs` (the plain rules in Node in a second: merge, stars, difficulty, timing adjustment, the road; add a check there for any new rule that can be tested without playing), `node tools/fast/test-save.mjs` (damaged saves, refused writes, backup and restore, song sync against a simulated GitHub), and `npx prettier@3.10.1 --check .`.
2. Bundle: `python3 tools/bundle.py <somewhere>/index.html`.
3. Syntax-check every inline script in the bundle: `node tools/check-syntax.mjs <bundle>`. A typo here is a blank game.
4. Browser tests against the bundle. Set `KOA_BUNDLE` to the bundle's path and `KOA_CHROME` to the Chrome binary (on a Mac: `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`); the defaults are the paths of the cloud sandbox this was built in. Run the tests that touch what changed, plus one Journey test (`t19.py`) and one Arcade test (`t33.py`). **Run them one at a time**: they play the game in real time and report false misses when they compete for the processor. Each ends with `errors []` or `failed checks: []` when clean. Some take several minutes (`t66.py` plays every song). `t60.py` takes a screen size (`ipad-land`, `phone`).
5. Look at a screenshot for anything visual.
6. Append a dated section to `STATUS.md`: what changed, what was removed, what is not built or not verified.
7. Commit and push to the work branch, never straight to `main`. `main` is the live game on his iPad.
8. Publish a preview for him: `python3 tools/tests/t68.py` must pass, then `tools/publish-preview.sh`. Tell him it is at the game's address plus `preview/`. Merge the branch to `main` only after he says so.

## Automatic checks

`.github/workflows/checks.yml` runs on every push to any branch: the three checkers, the formatting check, the bundle, the syntax check, then `t68`, `t69`, `t71`, `t72`, `t70`, `t64`, `t19` and `t33` one at a time through `tools/run-test.py` (which turns a test's printed verdict into pass or fail; the tests themselves always exit 0; on GitHub each test gets up to three attempts, because a bot on a slow shared machine can miss a note for no reason in the code). A red cross on a commit means it must not be merged. It deploys nothing. The long tests (`t66`, `t67`, `t60`, `t65`) are still run by hand when their area changes.

Themes: the stylesheet's accent settings are `--accent` and `--accent2` (with `-rgb`, `-soft`, `-deep`); a theme other than Neon overrides them on `<html>` (`themeApply` in `fx.js`, through `palUse`) and `uiRead()` refreshes `UI`. Use these settings, never a hard-coded cyan or violet; gold, green and amber keep their meaning in every theme.

Sound: there is one audio engine for the whole visit (`initAudio` reuses it; iPads allow only a few), and `audioRebuild` replaces a dead one from a tap. Anything drawn with a sound goes through `playTimed`, `audAt` or `outLag()`, so it shows when the sound is heard, not when it is sent; he sometimes plays through AirPods, whose delay the iPad may not report (`koa_sndlag_v1`, the Sound delay setting).

Learn pages: the right-hand side should picture what the words say. The words are a list of blocks: paragraphs, with `ul`, `ol`, `tb` (table) and `key` (one line to remember) where they read more easily; he wants a mix, not all prose and not all bullets. World 1's drawings are in `js/pictures-w1.js`. A page names a drawing with `pic` (in `js/pictures.js`); a still keyboard is only for pages that use keys.

Device-only data (not in the save, never merged): `koa_sndlag_v1` (sound delay), `koa_keylag_v1` (the timing adjustment for this screen and cable), `koa_diag_v1` (run lines and the device id for the diagnostics report, which goes to `diag/<device>.json` in his private save repo after a sync), `koa_fx_v1`, `koa_errlog`, `koa_save_before_sync`, `koa_save_good_v1` (last save that loaded soundly), `koa_damaged_v1` (texts that could not be read), `koa_before_restore_v1` (undo of a restore, 14 days), `koa_backup_at`. To see how the game runs on his iPad, read those diagnostics files with his say-so; they hold no notes and no token.

Settings (microphone, drum beat, sheet music, cloud save, backup, reset) is its own screen, opened from the menu; tests reach it with `window.__koa.openSettings()`.

## Preview build

- `tools/preview.py OUTDIR` makes the single-file bundle with `tools/preview-prelude.js` as its first script. `tools/publish-preview.sh` commits that one file to `main` as `preview/index.html` and refuses if anything else on `main` would change.
- The wall is in the prelude, not in the game: it redirects every storage write to `koa_pv:` keys, lets reads fall through to the real save and songs until the preview writes its own, never reads the cloud settings, refuses every request to GitHub, keeps values over 300,000 characters in memory only (so the preview cannot fill the device's storage), and starts again from the real save with each new build. Before any game code runs it tests itself with a trial write; if the wall is not holding, it empties the page and nothing else runs. Do not add preview special cases to the game code.
- `t68.py` serves the live bundle and the preview from one address and checks that nothing done in the preview changes a byte of the real storage. Run it before every publish.
- He will also open the preview in a browser on his Mac to look around, without the keyboard. Every screen must still lay out properly at desktop sizes, and the on-screen keys must still work with a pointer. (The Mac's browser has no save of his, so the preview starts empty there.)
- Each publish adds about 4 MB to the repo's history. If that becomes a nuisance, the fix is to deploy Pages from an Actions workflow instead; that needs a change in the repo's Pages settings, which is Stefan's to make.

Which test covers what: `t64` song import and unlocks, `t65` song sync between two devices against a simulated GitHub, `t66` the five rungs on every built-in song, `t67` warm-up and the menu strip, `t42` shop and daily setlist, `t60` every screen at a given size, `t63` shop song slots, `t68` the preview wall, `t69` the save copy kept before a cloud merge and its undo, `t71` the save merge with thousands of random saves (order does not matter, a self-merge changes nothing, nothing is ever lowered), `t72` a save made by playing the live game on 2 Dec 2026 (`fixtures/save-live-2026-12-02.json`, made by `make-live-save.py`) loads with nothing lost, `t73` (by hand, needs `KOA_LIVE`, a bundle of main) the live version and this one syncing through one simulated repo, `t70` the play screen's hard rules (every falling note centred on its key with no lane lines; the tilted keyboard's top edge on the landing line and touches landing on the right key; no wording about a mouse or computer keyboard). `t77` themes across the app, the Arcade list (rung header, folded tiers, filter) and the timing adjustment, `t78` the diagnostics report against a simulated GitHub, `t79` the road to All of Me. `t80` the hand guess for one-line files and the Fix the hands screen. `t81` World 1's final boss: the two Journey stops made from his All of Me file. `t86` the day streak, `t87` one audio engine, its restart from a tap, lesson lights timed to the sound, the sound delay setting, `t88` lesson pictures, `t90` saves, sync and the full backup in the real page, `t91` pause and interruptions (`KOA_ONLY=byhand|away|stall|cut|rest` runs one part), `t92` the ways on after a failed run. `t89` (by hand, 18 minutes) every World 1 stop played start to finish with its band.

## Things that have bitten before

- **Formatting.** The hand-written code (`js/`, `import/`, `learn/`, `tools/*.mjs`, `tools/*.js`) is formatted with Prettier 3.10.1 (settings in `.prettierrc.json`, scope in `.prettierignore`). After editing, run `npx prettier@3.10.1 --write .`; the automatic checks fail a commit that is not formatted. `index.html`, the Python tools and generated files are not formatted.
- **`index.html` still has very long lines** (markup and styles). Patch it with a script that asserts each target string occurs exactly once. Use a script that asserts each target string occurs exactly once and writes only if every assertion passed. A blind search-and-replace has corrupted it before.
- **Browser support is the iPad on iPadOS 17 (Safari 17) and current Chrome.** Old-Safari support (iOS 12) was dropped on 1 Dec 2026 at his say-so: the fallbacks, `check-compat.mjs` and the `--old` test switches are gone. Newer syntax and CSS are fine if Safari 17 has them.
- **Declarations share one scope across all of `js/`.** A `function` and a `const` of the same name, even in two different files, is a syntax error that stops the second file loading; `node tools/check-names.mjs` catches it (and two top-level functions of one name, where the later silently wins). A top-level `const` or `let` also must not reuse a name the browser fixes on the page (`top`, `location`, `document`, `window`).
- **Load order matters.** Code that runs while a file loads (button wiring, start-up) can only use functions from files listed before it in `index.html`; code inside functions can call anything. The order was kept exactly as it was in the single script.
- **Imported-song cache.** Per-song computed values (`_lv`, `_pk`) are cached on the song object and reset when songs reload; anything derived from tempo or notes must not be stored in the packed song.
- **Sync is one file per song** in the save repo (`songs/<id>.json`, `songs/_gone.json` for removals), and the game refuses to sync songs if that repo is public.
- **Do not special-case a song** in scoring, speeds or difficulty. Tune the rule.

## Agreed next work, in this order (1 Dec 2026)

**A. Make changes safe before making them big.** Done on 1 Dec 2026 on a branch: preview build walled off from the real save, automatic checks on every push, `index.html` split into `js/`, the code reformatted, a save copy before each cloud merge; old-Safari support dropped. See `STATUS.md` for what each does and what is still unverified on the iPad. The standing rule from it: work on a branch, publish a preview, merge to `main` only after Stefan has seen it.

Not wanted: a framework rewrite or a heavy toolchain.

**B. The visual redesign.** All ten designed screens and the undrawn ones were rebuilt on the branch on 2 Dec 2026 (see `STATUS.md`); what remains is Stefan's review in the preview and the merge. The specification is `design/screens/`: ten approved screens as plain HTML, with their values listed at the top of `design/DESIGN.md`. Match them; do not reinterpret the brief PDF, which was only the starting inspiration. The play screen already on the redesign branch was built before these existed and is to be redone to match `design/screens/play.html`. One screen at a time on a branch, each shown to Stefan as the game beside its design file, then in the preview.

## How he likes updates

Short and plain, leading with what is live. Describe changes in his terms, not code terms. Say what was tested and how. End with the one decision or next step that is his.

## Open items when this file was written (1 Dec 2026)

- Nothing has been verified on real hardware: the sustain pedal, the iPad file picker, the microphone, how the slowed Easy rungs and the warm-up evenness score feel under real hands.
- Hit feedback and the Journey map are now settled by the redesign (`design/DESIGN.md`): a hit word with early or late in milliseconds, and a road of towns that light up, with a progress count.
- Offered, not built: a loop-a-section practice tool; more free styles for the Arcade (ragtime, early jazz and blues, carols); both hands together on the five-finger drill; chord names over the falling notes in the chord drill; drills in other keys; staff-reading quiz questions that do not count.
- Later: All of Me as a Journey stop, chord symbols from region 4 on, regions 2 to 7, a note-fix screen for imports, fingering and dynamics for imported songs.
