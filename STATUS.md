# Keys of Aether: where we are (23 Nov 2026)

Plan: the "Master plan" tab of the Keys of Aether doc (eight regions, ten theory units, song roadmap).

## Built and live (main branch, GitHub Pages)
- Region 1, Middle C Village (v2, harder): 9 stops of 8 bars each incl. half beats, left hand, hands together, position shifts; boss = full 16-bar Ode to Joy; Heroic stop; 2 Für Elise song quests
- 7 theory shrines (incl. How the staff works, with read-the-note test questions): sound, letters and why C, black and white keys, pulse, why 7 white and 5 black (circle of fifths), why notes blend
- 3D synthwave path (flat-map fallback), neon highway with staff, 88-key finder, staff pictures
- Inputs: USB-MIDI (via MIDIWeb Browser on iOS), microphone (single notes, Safari), touch
- Practice / Perform / Listen, Fast and Staff-only challenge runs, free play, drum beat
- Progress: one star (Practice or Perform) opens the next stop. Save is in the browser (localStorage key koa_save_v1), with manual backup text and optional cloud save (save.json in the player's private GitHub repo via a fine-grained token; merge = best of both)

## Next, in order
2. Region 1 engine work: shrines as data files, the Forge, rune review, first Trial, hold-length judging
4. Add-to-Home-Screen polish: app icon, offline loading
5. Region 2, Bass Boulevard, when Ode to Joy is beaten
6. Song import (MusicXML/MIDI, stored privately) with region 4; All of Me comes then

## Untested on real hardware
- Cloud save against the real GitHub API (tested against a simulated one)
- USB-MIDI with the Alesis through MIDIWeb (cable and adapter not yet in hand)
- Perform mode with the microphone (tested with simulated delay only)

## Tools
- node tools/make-lessons.mjs, node tools/check-lessons.mjs, python3 tools/bundle.py OUT.html (single-file build for the Claude page)

## 23 Nov, later: more reps
- Stop 1 is now sixteen bars over all five notes C to G (was a short two-note lesson).
- Endless reps: every stop whose hand stays in one position has "∞ Reps" (waits for you / in time). Each round is a new generated sixteen-bar exercise from that lesson's notes, fingering and rhythms. Reps give XP and count rounds (`save.reps`) but never change stars. Not offered on r1-13, r1-09, r1-10 (hand moves).
- Tested in a simulated browser only (200 generated exercises per lesson pass the lesson rules). Not yet tried on the phone.

## 24 Nov: iPad
- Stefan's iPad is an A1701 (iPad Pro 10.5", 2017), currently on iOS 12; can update to iPadOS 17. The 23 Nov old-Safari fixes made the game load there.
- Tablet layouts added: 700px+ wide gets larger type and full-width map; 1000px+ wide gets a side panel with the map filling the rest. Play screen uses a taller staff and keyboard on tall screens. Rules sit at the end of the stylesheet so they win over base rules.
- Agreed direction (not built): each stop becomes Learn (about 10 min of real theory, all in one place) then Play (10 to 15 min). Rune shrines fold into the Learn part.
- 24 Nov, later: finish line set (theory, reading, Für Elise complete, All of Me full = end of region 7; Nuvole Bianche and Kygo are an encore). Master plan doc updated with a "finish line" section.
- New stop format: Part 1 Learn (10 min) then Part 2 Play. Sample built for stop 1: `ln-r1-01` "What is a note?" (10 pages, 4 try-it tasks, 8-question check, pass mark 6 first-try). Lives in SHRINES with `learn: <lesson id>`; engine gained multi-paragraph pages (`t` array), `do` tasks (span / octs / seq), exact-key answers (`midi`), `pass`, fail/retake. Old shrine `sh-sound` is `retired` (hidden from the map; save key kept). Other shrines still on the map until their stops get Learn parts. Learn is recommended, not a gate.
- Awaiting Stefan's verdict on depth/length of the sample before writing lessons 2 to 10.
- 24 Nov, later still: Stefan approved the Learn format and asked for history + deep "why". Lessons 2 (`ln-r1-02`, black keys / stacked fifths / comma / temperament / Halberstadt) and 3 (`ln-r1-03`, letters / Guido / modes / why C) written; shrines `sh-letters` and `sh-seven` retired. New task kind `pcs`. Results screen has "Next stop ▶" to chain stops into a long session. Target per stop: ~15 min Learn + ~15 min Play. Lessons 4 to 10 still to write (4 staff, 5 beat, 6 clefs, 7 major scale, 8 two notes at once, 9 melody and bass, boss: how Ode to Joy is built).
- 24 Nov: stop page simplified to two cards. Part 1 Learn (the lesson, or the old short theory notes where no lesson exists yet). Part 2 Play (idea, Listen/Practice/Perform, foldaway "Where your hands go" = finder + technique + staff, foldaway "More practice" = reps + challenge runs). "Reset progress" on the map (two taps; sets `save.resetAt`, later reset wins in `mergeSaves` so the cloud and other devices reset too; pre-reset save kept in localStorage `koa_save_before_reset`, restorable from Backup save).
- Voice (24 Nov): Stefan wants lessons in an enthusiastic, witty professor voice (he named Rory Sutherland as the flavour): asides, vivid everyday analogies, opinions, delight. Lesson 1 rewritten that way as the sample; lessons 2 and 3 still in the plainer first-draft voice pending his verdict.
- 24 Nov: at Stefan's request there is no waiting mode in the UI any more (Guitar Hero rule: miss it and it is gone). Buttons: Listen first, ▶ Play (in time), Slow run (70% speed, in time, max 1 star), and in-time reps. Wait-mode code and hidden buttons (#btnPractice, #btnRepsW) remain for tests. 40% accuracy = 1 star = next stop opens.
- 24 Nov: wide screens (1000px+): stop page puts Learn and Play side by side at full width; lesson pages put the text on the left and the picture, keys, prompt and Next button on the right so a lesson page fits one iPad screen with no scrolling. Stefan suggested plain stretching instead; side by side was kept because stretching alone leaves the keys below the fold. Revisit if he dislikes it.
- 24 Nov QC (Stefan spotted): wave picture drew the two notes with zero crossings aligned, so peaks did not coincide as the text claims. Now cosine-phased so peaks meet, with dotted gold guide lines at each meeting point (every swing for an octave, every 2nd for a fifth, etc). He likes the two-column iPad lesson layout: keep it.
- 24 Nov QC pass on lessons 1 to 3 (text vs pictures, arithmetic, task key sequences, quiz answers). Fixed: lesson 2 wrongly implied 7 stacked fifths close the loop better than 5 (gaps are ~90 and ~114 cents; 12 leaves ~23) and that 19/31/53 follow from stacking (only 53 does; 19 and 31 are real keyboards built for sweeter thirds); 'five stacked fifths' -> five notes a fifth apart; three stop intros still told the player to use Practice. Not verifiable from here: history dates against sources, iOS 12 rendering, microphone timing.
- 24 Nov: history in lessons 2 and 3 checked against sources (Wikipedia: A440, Pythagorean hammers, Equal temperament, Glarean, Guido, Ut queant laxis, Accidental; Britannica: equal temperament, notation, Ionian mode; Norton History of Western Music ch.2; Rehding on Zhu Zaiyu; Stephen Jones blog and Yamaha on key colours; Carus organ handbook on Halberstadt). Corrections made: Stevin's date softened (1585 or later, unpublished); key colours (both schemes existed; reversed was the 1700s fashion; fixed early 1800s); equal temperament adoption (Germany/France late 1700s, England 1800s). Added sourced details: Praetorius 1619, Doni, May 1939 at the BBC, German printers' h. Not individually verified: Boethius detail, neumes dating, 19/31/53-key instruments, WTC 1722.

## 24 Nov, end of day: region 1 fully built
**Structure**
- Lesson content now lives in `learn/r1.js` (`window.KOA_LEARN`), loaded by a script tag and inlined by `tools/bundle.py`. `index.html` reads it as `SHRINES` (name kept from the old shrine engine). `tools/check-learn.mjs` validates every lesson (fields, answer indexes, keys within the on-screen keyboard 60 to 84, pass mark, banned words, every stop has a lesson). Run it with `tools/check-lessons.mjs` before every push.
- 11 lessons, 107 pages, 91 questions, about 15,100 words. Stop → lesson: 01 note, 02 black keys, 03 letters/C, 04 time, 05 staff (g-home), 06 major scale (f-home), 07 clefs (left-hand), 08 intervals (together), 09 three chords (three-homes), 10 Ode (boss; `also` heroic), 11 Für Elise (elise-rh; `also` elise-both).
- Engine additions: `chords` in demos/sounds, task kind `taps`, `also` (one lesson serving two stops), `shrine.from` (return to the stop you came from).
- All seven old shrines deleted from the code. Old save keys (`sh-*`) are simply ignored.
- Voice: all lessons in the livelier professor voice Stefan asked for.

**History sources checked (24 Nov)**: Guido's coloured lines and four-line staff, five lines by 1300s (Britannica, Catholic Encyclopedia, Haines); Pope John XIX anecdote (Guido's letter, via Chalmers); Franco of Cologne c.1260 to 1280 (Wikipedia, Britannica, ND); C = broken circle (mymusictheory, Wikipedia alla breve); bar lines from 1400s tablature (Britannica); Maelzel/Winkel 1815 and Beethoven's marks (Wikipedia, Cambridge "Measure", PLOS One); Ode: Schiller 1785, premiere 7 May 1824, Umlauf, Unger, anthem 1972/1985 (Wikipedia, EU, WETA); clefs as letters G F C, nine historical positions (Britannica, Wikipedia, Uniarts); Helmholtz 1863 (Wikipedia, Britannica); Rameau 1722 (Wikipedia, Christensen); Für Elise 1810/1867/Nohl/identity unknown (Wikipedia, Henle, Beethoven-Haus).
Not individually sourced: English singers popularising thirds c.1400; Chopin on C major; "almost no other animal keeps a beat"; the early-entry detail in Ode to Joy; Roman inclusive counting as the origin of interval names.

**Tests run**: /tmp scripts (not in repo): every lesson walked end to end at 1112x740 and 390x780 with an old save loaded, every demo and task pressed; reps generator; reset/undo; in-time play, slow run, Next stop. All pass, no page errors. Lesson pages fit one iPad-landscape screen except one page of lesson 4 (39px over).

**Known debt / not done**
- Map still contains the code that drew shrine pedestals (now never used). Wait-mode code and two hidden buttons remain for tests.
- Test scripts live in /tmp only; should be moved into `tools/` as a real test suite.
- Nothing has been verified on iOS 12 Safari, with the microphone, or with a MIDI cable.
- Fonts load from Google Fonts; the game needs internet.
- Adaptive difficulty, Forge, Trial, expression scoring, song import: not built.

## 25 Nov: Arcade, phase 1
Stefan asked for a parallel Guitar-Hero-style mode: no lessons, just songs, scores, levelling. Decisions he made: names "Journey" and "Arcade"; the song ends if the crowd meter empties; Arcade has its own XP (separate from Journey XP); public-domain songs only for now.
- `tools/make-arcade.mjs` → `arcade/songs.js` (`window.KOA_ARCADE`), inlined by `tools/bundle.py`. Each song is written once (melody + one chord root per bar) and arranged three ways: Easy = tune only at 70% tempo; Medium = tune + one bass note a bar at 85%; Hard = tune + root/fifth left hand at full tempo (Für Elise Hard uses its real left hand).
- Setlist: Opening act (Ode to Joy, Frère Jacques, When the Saints); Headliners, 8 stars (Can-Can, William Tell gallop, Hall of the Mountain King); Encore, 20 stars (The Entertainer, Für Elise theme). Tunes were written from memory, not checked against scores: William Tell bars 3 to 4 and The Entertainer's second phrase are the least certain.
- Finger numbers only where certain: right hand on the three Opening-act songs (C position), and the generated left hand (5 on the root, 1 on the fifth). Elsewhere none.
- Engine (index.html, "ARCADE" block): `startArcade(id, d, listen)`, `arcSetup/arcHit/arcMiss/arcFrame/arcFinish`, `renderArcade`. Score 100 perfect / 70 good × streak multiplier (×2 at 10, ×3 at 20, ×4 at 30) × 2 in overdrive. Gold phrases (bars 3, 4 and 7 of every 8) hit cleanly add 25% overdrive; it switches on by itself at a bar line once ≥ 50% and lasts 8 beats per 50%. Crowd meter starts at 60%, +2.5% a hit, −5/7/9% a miss by difficulty (half for a wrong key); empty = fail. Stars from score ÷ perfect-run score: 95/80/60/40%.
- Save: `save.arcade = { xp, songs: { id: { 0|1|2: { stars, score, fc } } }, theme }`, merged in `mergeArc`. Ranks at 0/400/1500/4500/12000 XP. Themes (CSS filter on the play canvas): Neon, Ember (10 stars), Emerald (25), Gold (first full combo). Reset progress clears Arcade too.
- Tested with a bot only: every song × difficulty plays to a full combo, a failing run fails, preview works, Journey is unaffected. Not tested on devices. With the microphone, Medium and Hard will drop left-hand notes; the setlist says so when the mic is on.
- Not built: copyrighted songs and import, manual overdrive trigger, leaderboards, finger numbers for the harder songs.
- 25 Nov, later: Clair de Lune added to the Arcade Encore tier (`clair`): bars 1 to 8, transposed from D flat to C, in 9/8 with one game beat per eighth (duplets = 1.5 beats; ties are re-struck). Unlike the other tunes this one was checked note by note against the Mutopia Project LilyPond source (public domain, from the 1905 Fromont edition; github.com/MutopiaProject/MutopiaProject, ftp/DebussyC/L75). Easy = top voice; Medium = top voice + bass line; Hard = right-hand thirds in bars 1 to 4 + two-note left hand. Generator gained chords in a melody token (`E5+G5:4`), `melHard`, `leftMed`. Bars of nine get a soft click on the three main pulses instead of the drum kit. Staff shows eighths as quarter-note shapes (one beat each) - cosmetic. Full piece is a Journey goal beyond region 7 (noted in the master plan), not scheduled.

## 26 Nov: Arcade made true to the piano
Stefan asked for realism: Hard should be the real thing, Easy a simplification.
- Pipeline: Mutopia Project LilyPond sources (all marked Public Domain; github.com/MutopiaProject/MutopiaProject) → compiled to MIDI with LilyPond (pip package `lilypond`) → `tools/real2arcade.py` (needs `mido`; reads via `tools/midi_notes.py`) → `arcade/real.json` (committed) → merged by `tools/make-arcade.mjs` into `arcade/songs.js`. The .ly and .midi files are not in the repo; to rebuild, download the `src` paths listed in real2arcade.py, compile each with `lilypond -dno-print-pages -dbackend=null`, and run the script on the output folder.
- Real scores (flag `real: true`): L'Arabesque (Burgmüller, complete), Prelude in C BWV 846 (complete), Mountain King (Grieg's piano version, first statement), The Entertainer (intro + first strain, 1902 ed.), Für Elise (whole first section, 1888 Breitkopf; first-ending bars removed so it plays straight through), Gymnopédie No. 1 (first half), Clair de Lune (bars 1 to 26, in D flat). These replace my from-memory versions of king/entertainer/elise/clair (same ids, so saved scores carry over even though the charts changed).
- Levels for real scores: Hard = every note as written, original key, real tempo, hand = staff. Medium = top line of the right hand + lowest left-hand note per pulse, 80% tempo. Easy = top line only, 60% tempo; transposed to an easier key for king (+22), gym (−2), clair (−1); Easy/Medium are shortened for prel, gym (easy) and clair.
- Still arrangements (no piano original): Ode to Joy, Frère Jacques, When the Saints, Can-Can, William Tell. The last two are still from memory.
- Setlist cards are labelled "Real piano score" or "Arrangement", and each difficulty says what it contains.
- x/8 pieces (Für Elise, Clair de Lune) get a soft click on the main pulses instead of drums.
- Limits that remain (engine, not content): hold length, loud/soft and pedal are not scored; rolled chords and grace notes are played as plain notes; no finger numbers on real scores; the on-screen staff shows black keys with an accidental on every note (no key signature) and draws short notes with approximate shapes; "hand = staff", so a passage the composer wrote across staves may be shown for the other hand; the microphone cannot score chords.

## 26 Nov, later: expression (holding, loud/soft, pedal)
Stefan asked for the sustain pedal, loudness and realism, in the Arcade and in the Journey.
- Engine (both modes): `press` records `game.cur = {src, vel}`; `release` calls `game.onRelease`; MIDI controller 64 → `setPedal`. Per game: `live` (keys still down on a hit note), `sus` (released while pedal down), `ped` (pedal spans to judge), `ex` counters. Hold: a note of ≥ 0.45 s counts as held if released at ≥ 70% of its length (pedal down counts as holding). Not judged on microphone hits. Touch: only with MIDI input and only on charts with `dyn`; within ±0.2 of the mark's target velocity (pp .3, p .42, mp .55, mf .66, f .8, ff .92). Pedal: pedal pressed within ±0.75 beat of a span's start; misses only counted once a pedal has been seen this session. None of this changes stars or accuracy in the Journey; it is reported on the results screen ("Expression: held … · touch … · pedal …"). In the Arcade each is a point bonus (30 / 20 / 50 × multiplier).
- Display: one loudness mark per bar under the staff (level of the tune, when it changes); pedal brackets along the bottom of the staff strip with "Ped", green when caught, red when missed; "● PEDAL" indicator once a pedal has been seen.
- Data (tools/real2arcade.py): loudness from the source where it varies (Arabesque, Gymnopédie); opening mark pp for Clair de Lune, Für Elise, Mountain King (`dynAll`); none for Prelude in C and The Entertainer (their sources carry no usable dynamics). Pedal: suggested one-change-per-bar pedalling for Gymnopédie, Clair de Lune, Für Elise (`pedal='bar'`); the sources' own pedal marks did not survive conversion. Journey pieces have no marks yet.
- New Learn lesson 12 "Loud, soft, long, and the pedal" on the Heroic stop (Cristofori 1700 / Maffei 1711 / three surviving pianos / Broadwood's 1783 pedal patent checked against the Met Museum essay, Wikipedia, Britannica and a Chopin Institute paper).
- Tested only with simulated MIDI and pedal events. Needs the cable and a sustain pedal to try for real; velocity thresholds are guesses until then.
- Next for expression: loud/soft and pedal marks written into Journey pieces from region 2; crescendo/diminuendo hairpins; real pedal and dynamic marks parsed from the LilyPond sources; half-pedal.

## 27 Nov: Feel, three-step stops, reading trial, navigation

- Every stop is now three steps, shown one at a time behind a step bar: Learn (+120 XP) unlocks Feel (+20 XP) unlocks Play. A stop already cleared has all three open.
- Feel (`learn/feel-r1.js`, `window.KOA_FEEL`): the opening of the piece played level and played shaped (`feelPhrase`), pick one, the teacher explains; "Record my take" is an unscored run (tier `take`); every Journey run is recorded and can be heard back from the results screen; one real piece to listen to per stop; link to the real score in the Arcade.
- Teacher's line before the piece (Play card) and after it (results).
- Reading trial: button on the map once the boss is cleared. Fresh generated piece, staff only, no finger numbers. Saved as `save.lessons['trial-r1']`. Pass at 65%.
- Arcade cards name the Journey lesson that explains the piece. Difficulty buttons share one style.
- Map has Menu and Arcade buttons; Arcade has Menu and Journey. Free play button removed (the `free` game mode code is still there, unused).
- `tools/check-learn.mjs` also checks the Feel data. Browser tests now live in `tools/tests/` (Playwright + Chrome, run against the bundle).
- Not verified on a device. The shaped performance is rule-based (swell to the phrase peak, softer left hand, slight slowing and a late soft last note).
- Master plan doc rewritten as one document with regions 2 to 7 sketched.

## 27 Nov, later: Backstage, shop, glossary, celebration

- Backstage screen (`#hub`, from the map and the Arcade): player card (level, rank, XP to spend, streak, the four goals as bars, badges, mastery per stop), shop, glossary.
- Shop: spendable XP = Journey XP + Arcade XP minus the price of what is owned (`save.owned`), so level and rank never drop and merging two devices is safe. Sells three highway themes (Ice, Sunset, Noir; applied in Journey and Arcade) and three piano sounds (`SND`, `save.sound`). Song slots (All of Me, Firestone, Nuvole Bianche) are listed but locked until song import exists.
- Glossary (`learn/glossary.js`, `window.KOA_GLOSS`): game terms always shown; music terms unlock when their lesson is passed.
- Daily setlist (`save.daily`): Read, Feel, Arcade; +150 XP for all three. Streak forgives one missed day a week.
- Mastery per stop (derived, not stored): Bronze cleared, Silver three stars, Gold fast + staff only, Crown with Learn and Feel done.
- Badges are derived from the save, not stored.
- Results screens: stars pop in one at a time with a rising chime, confetti on a good result.
- Removed the free-play starter. Still not built from the list: boss with stakes and map recolouring, collectible cards, ghost run, Arcade setlists.

## 27 Nov, evening: Guitar Hero look, boss stakes, map colour, cards, ghost, setlists

- Highway redrawn: dark fretboard with chrome rails, white fret lines per beat (thick at bar lines), round gems with a white centre and a thin sustain tail for long notes, star-shaped gems in gold phrases, ring targets on the strike line for every key the piece uses, flame on each hit, "25 NOTE STREAK!" callouts, highway turns blue with glowing rails in overdrive.
- Boss and heroic stops (normal run only): three lives and a meter (`game.stakes`, `stakeMiss`). Empty meter costs a life; no lives ends the run with no stars. Slow run and challenge runs have no stakes.
- Map starts grey and regains colour as stops are cleared (`mapColour`, CSS filter on `#sceneWrap`); beating the boss restores full colour with a toast, the Ode motif and confetti, once (`save.shrines['colour-r1']`). After that the map plays the motif quietly, at most every two minutes.
- Backstage > Cards: one idea card per lesson passed (the lesson's takeaway), and a listening log (tick a piece for 10 XP, `save.shrines['heard-<stop>']`).
- Arcade ghost: best run's score every 4 beats is stored (`ghost` on the song record, merged with the higher score); HUD shows "vs your best".
- Arcade setlists: "Play a set" picks three unlocked songs; crowd meter carries over; encore if the meter ends at 80% and a fourth song is unlocked; bonus XP for finishing.

## 27 Nov, night: map colours in as you go

- Removed the whole-map grey filter. The 3D map's own lit/dark split now shows: ground grid, path and trees are coloured up to the stop you are on and dark beyond it. Sky and sun brighten with progress. The boss moment (toast, Ode motif, confetti, brief fade-in) is kept.

## 27 Nov, late: black-and-white map with a moving colour edge; Ravel as the summit

- Map: everything ahead of you is greyscale (grid, path, trees, locked stops, neutral fog). Colour is a second layer (grid, path ribbon, tree wireframes) cut off by a clipping plane (`M3.clip`) that follows the traveller in `loop3D`, so the colour edge travels with the walk animation. Sky, sun and mountains are grey with a coloured layer fading in with progress (`prog`, full at the boss).
- Ravel, Une barque sur l'océan: added as "The summit" in the shop (locked) and on the player card. No Mutopia source found; needs a public-domain engraving to become an Arcade score.

## 27 Nov, cleanup pass

- Removed the hidden wait-mode buttons and their handlers, old "rune" wording, and the always-zero Ear stat on the map panel.
- Known leftovers, harmless: internal `wait` and `free` branches in the game engine, and two no-op loops that used to draw shrines on the map.
- Game layer status: built = player card, shop (themes, sounds), glossary, daily setlist, mastery, badges, celebration, boss stakes, map colour, idea cards, listening log, ghost run, setlists, Guitar Hero highway. Not built = needle crowd meter and multiplier dial, composer/instrument story cards, map skins, song slots (need import), adaptive difficulty.

## 28 Nov: slow-then-fast ladder

- Arcade has four rungs per song, built in the game from the existing easy and full charts (`arcLv`): Easy = right hand, slow (the old Easy); Medium = right hand at full tempo; Hard = both hands at 65% tempo; Expert = both hands, full tempo (the old Hard). The old "tune plus bass" middle chart is no longer used.
- Arcade save is version 2 (`arcMig`): old Hard records move to Expert; old Easy and Medium records stay where they were. Merging migrates both sides first.
- Journey Play card leads with "① Slow run (70%)" until it has been passed once (`slow` flag on the lesson record), then "② Full speed" becomes the highlighted button.
- Glossary: Slow practice; Easy, Medium, Hard, Expert.

## 28 Nov: setlists removed

- "Play a set" removed from the Arcade at Stefan's request (buttons, `setStart`, `setAfter`, `setRun`).

## 28 Nov, evening: sound, feel and reasons to come back

- Default "Grand" sound is now real recordings: 13 notes of the Salamander Grand Piano (Alexander Holm, CC BY 3.0) from the Tonejs/audio repo, kept in `audio/salamander/`, packed to `audio/samples.js` by `tools/make-samples.py`, pitch-shifted to the nearest key. Falls back to the synth until decoded. Adds about 1.2 MB to the page. One loudness layer only.
- Streak callouts shake the highway, flash it and play a crowd swell (`juice`). Losing a boss life shakes and flashes red.
- Arcade: needle crowd meter (top left) and multiplier dial with streak ring (top right), drawn on the canvas; the HTML crowd bar and multiplier text are hidden.
- Backstage > Cards: ten "People" cards (Pythagoras to Debussy), each earned by a lesson, the boss or an Arcade star. Facts written from general knowledge and not checked against sources this pass.
- Weekly goal: 1,200 XP per week (`save.week`), shown on the player card.
- Fixed: Backstage crashed if opened from the Arcade before the Journey had been loaded.

## 28 Nov, night: engraved sheet music, people cards checked, QC pass

- Staff strip is now engraved by VexFlow 1.2.90 (`vendor/vexflow.min.js`, the ES5 "legacy" build, chosen for old Safari): key signatures, time signatures, correct note values with dots, beams, rests, ties within a bar, chords, accidentals by the usual rules, and a small clef change when a hand strays far from its staff. Each bar is laid out and drawn to its own small canvas on demand (ten kept in memory), scrolled under a pinned clef/key/time header; the playhead maps beat to position through each bar's note positions (`scInit`, `scBar`, `scX`, `drawStaffVF`). The old hand-drawn staff remains as the fallback if engraving throws (`G.scFail`).
- Known engraving limits: notes that cross a barline are cut at the barline (no tie across it); triplets and other tuplets are approximated; one voice per hand; no slurs, articulations or brace; the lesson pages still use the old small staff pictures.
- All 12 Arcade songs and 13 Journey pieces engrave end to end without falling back (tools/tests/t49.py).
- People cards checked against sources: Grieg's letter, Für Elise's 1867 publication and lost manuscript, Cristofori and the 1700 Medici inventory, Joplin's dates, The Sting and the 1976 Pulitzer. Cristofori's card was wrong about him naming the instrument and is fixed; Satie, Burgmüller and Beethoven cards reworded to what is certain. Bach, Debussy, Guido and Pythagoras cards were not looked up this pass.
- README rewritten. Stale "Hard is every note" line in the Feel text now says Expert.

## 29 Nov: cleaner highway

- Round gems and the ring targets above the keys are gone. Notes are thin glowing bars again (60% of the key width, length = how long to hold, white leading edge, finger number near the front). The keys themselves light up on a press. Fretboard, fret lines, flames, gauges unchanged.

## 29 Nov, later: five looks for the play screen

- `LOOKS` + `save.look`, cycled with the Look button in the play HUD: Stage (perspective fretboard, as before), Clean stage (no lane lines, sun or stars), Noir (flat fall, black, white rounded bars, light bloom and sparks on a hit, no PERFECT text; inspired by YouTube piano visualisers), Neon flat (flat fall, coloured bars, flames), Ember (flat, orange bars, bigger flames). Flat looks switch `proj` to a straight vertical fall. Chosen to try out; expect to keep one or two.

## 29 Nov, afternoon: the final play screen, and an engraving QC pass

Play screen (one look, same in Journey and Arcade):
- Flat neon: notes fall straight down as rounded bars on a dark purple gradient, with flames and streak callouts. The five-look switcher and the Look button are gone; `lookNow()` always returns the one look. Some unreachable perspective branches remain in `draw` and `proj`.
- Order top to bottom: top bar, sheet music, falling notes, piano, each the full width. The mini "your 88 keys" strip is removed (`stripH` 0, `drawStrip` deleted).
- Top bar (`#arcHud`, HTML/SVG, nothing on the highway): crowd needle and score on the left, overdrive bar in the middle, multiplier dial and streak on the right. Journey uses the same bar via `journeyHud`: accuracy needle (boss: "nerve" and hearts), notes hit, progress bar (boss: The Silence's health), stars-on-track dial, streak. The boss blob and hearts no longer draw on the highway.
- Piano keys are labelled with octave numbers (C4). On screens 700px or wider every piece shows at least 22 white keys (`rangeOf`), so Journey and Arcade look alike.
- Sheet-music toggle in the play header (`save.sheet`); forced on for staff-only runs.
- Hand-position card before a run (`handCard`, `game.hold`): first note and range per hand, a small keyboard with the keys used and finger numbers where certain, black keys listed. Always on Journey, Easy and Medium; optional on Hard and Expert (`save.handSkip`). Automated browsers skip it unless `window.__koaCard` is set.
- Note colours: two colours are the two hands, a third for the right hand's black keys. Five colour sets, chosen per song from its id (`palFor`).
- Numbers on falling notes are finger numbers, shown only where fingering is certain; capped at 16px.

Engraving QC (tools/tests/t52.py audits every song and captures each score):
- Rhythm audit of all 12 Expert charts: only 2 rhythms (both in Clair de Lune) cannot be written exactly with the note values supported.
- Notes held across a barline are now carried into the next bar and tied (27 cases across four pieces).
- Beaming is done by the game, per beat group, and never across a leap larger than a sixth. This fixed Für Elise.
- Detached notes are written at their full rhythmic value (as a score does), not as short notes plus rests. This fixed In the Hall of the Mountain King.
- Each hand's staff takes the clef that hand mostly plays in; bar-by-bar clef changes only for real excursions.
- Still wrong or missing: Mountain King's very low left-hand notes run off the bottom of the strip; key signatures exist only for C, F and D flat (Gymnopédie shows accidentals where a score would use two sharps); one voice per hand; no slurs, staccato dots or tuplet brackets.
- Fixed a crash-level drawing error (negative radius on the hit ring) found by the tests.

## 29 Nov, late afternoon: end-to-end QC and a licence

- New walk-through test (tools/tests/t60.py): 18 screens at iPad landscape, iPad portrait and phone, with automatic checks for page errors, horizontal overflow and off-screen buttons. Found and fixed: result stars vanished after their pop animation on both results screens (keyframes ended without an opacity, so they fell back to invisible); the Arcade results button still said "Setlist"; Backstage tabs overflowed on a phone.
- Full regression run: 16 scripts pass. t32 (every song on three rungs) ran out of time partway with no failures up to that point. t13 was pressing a button removed with wait mode and is updated.
- LICENSE added: all rights reserved, not open source. THIRD-PARTY-NOTICES.md lists three.js (MIT), VexFlow (MIT), Salamander piano (CC BY 3.0) and the Mutopia sources. All seven source scores were re-checked and are marked Public Domain by their typesetters. Copyright line in index.html (comment, meta, title screen) and README.

## 29 Nov, evening: microphone on old Safari

- Stefan hit "k.an.getFloatTimeDomainData is not a function" on the iPad (iOS 12). Safari before 14.1 has only the 8-bit analyser reading; `micLoop` now falls back to `getByteTimeDomainData` and converts. tools/tests/t61.py removes the float method and checks the microphone starts and runs. 8-bit input is coarser, so quiet playing may be picked up less reliably on that iPad.
- Arcade intro text said "Medium and Hard" need the cable; with four rungs it is Hard and Expert.
- First report from the real device. The on-screen error bar did its job.

## 29 Nov, evening: the two Feel players really differ now

- Stefan could not hear a difference between Player A and B. Cause: when the piano became real recordings, every note rang on past its written length, so the "typed" player was no longer detached, and the loudness range was narrow. `tone()` now takes an `exact` flag that stops a note at its length. Typed player: level loudness, notes cut to 45% of their length (about 55% silence between notes), strict time. Sung player: notes overlap slightly, loudness swells from about .15 to .85 across each phrase, left hand at half, a clear slowing in the last bar and a late, soft final note. tools/tests/t62.py prints the measured difference per stop.
- "Hear it back" now plays your take with your real note lengths, so your own gaps and joins are audible.

## 29 Nov, night: QC that checks behaviour, and a game that reports on itself

Why: three bugs reached Stefan that "no errors, layout fine" testing could not see (result stars invisible, microphone crash on iOS 12, the two Feel players sounding the same).

- `node tools/check-compat.mjs`: scans the game for features Safari on iOS 12 lacks (unguarded). Clean now. Part of the ship routine.
- `tools/tests/t60.py <size> --old`: the full 18-screen walk-through with old-Safari features deleted from the browser first (float analyser reading, pointer events, WebGL2, roundRect, clipboard, newer string/array methods). Passes.
- Behaviour assertions added: result stars actually visible after the animation (both results screens), Hear it back offered after a run, the two Feel players measurably different on every stop (t62), the health log empty after a walk-through.
- In the game: every error is written to a small log on the device (`koa_errlog`, last 25, duplicates counted) and shown in Backstage > Player card > Health with a copy button. The play loop now survives a failed frame (logs it, falls back to the simple staff after three, stops only if it keeps failing). The microphone switches itself off with a note if it fails, instead of crashing the game.
- Still not covered by any test: how things sound, real Safari rendering differences, timing feel on a real keyboard.

## 30 Nov: sheet-music reading is optional

Stefan's decision: he is learning for fun, so reading is not required now and may be picked up later. Goals are three: play, understand the theory and history, feel it.
- Sheet music is off by default in Journey and Arcade (`save.sheet` must be `true` to show it); the toggle stays in the play header; staff-only runs still force it on.
- Mastery: Gold now needs only the fast run (was fast + staff-only). Player card shows three goal bars. Daily list says "Practise: a reps round". The reading trial button says "(optional)". Glossary wording updated.
- Unchanged: the two lessons that explain the staff and clefs (light literacy), staff-only challenge runs, the reading trial, the Reader badge, the engraving itself.
- Plan: chord symbols (lead sheets) from region 4 for the pop songs; a separate optional "Reader's path" later.

## 30 Nov: Interstellar added to the wish list

- Shop: locked song slot "Interstellar · Hans Zimmer" (3,000 XP), same as the other copyrighted songs: needs song import of a file Stefan owns.

- Later the same day: song slots are now earned with XP (All of Me, Firestone, Nuvole Bianche, Interstellar at 3,000; the Ravel at 8,000). Buying one marks it "Earned" (`save.owned`); it does not add the song. The song still arrives through song import of a file Stefan buys himself, which is not built. tools/tests/t63.py covers the purchase.

## 30 Nov, afternoon: song import

Stefan has his first real files (All of Me from MuseScore: two solo arrangements, a simplified one, and a piano-and-voice score). Import is built.

- `import/koa-import.js`: reads MusicXML (.musicxml, .xml, compressed .mxl) and MIDI (.mid) on the device. Own unzip and inflate (no browser API needed, so it works on old Safari), own small XML reader. Handles repeats and first/second endings, ties, chords, several voices, backup/forward, pickup bars, 2/2 counted in 4, lyrics. MIDI: tracks and channels, running status, tempo, time and key, lyric and karaoke text, drum track dropped, duplicate tracks dropped, key guessed from the notes when the file gives none, a warning when the notes are off the beat grid (recorded performance or machine transcription).
- Arcade: a "Your songs" section at the top with "Bring in a song file". A check screen shows what is in the file and gives every line a job: right hand, left hand, split by pitch, lowest note left and rest right, guide (played softly by the game, not scored), or left out. The game makes the first guess. Title, version name, speed and which wish-list song it fills are editable. Several versions of one song can sit side by side.
- Sing and play: a guide line is the tune you sing. The game plays it softly, and the words from the file show above the falling notes, lit syllable by syllable, with the next line underneath.
- Earn first: a song filed under a wish-list slot can be saved and listened to at once, but its four rungs stay locked until the slot is earned in the Shop. "Another song" has no lock.
- Privacy and rights: imported songs live in the browser's storage (`koa_songs_v1`). They are not in this repo and not in the bundle.
- Checks: `node tools/check-import.mjs` (fixtures in three formats must give the same song; inflate checked against zlib; refusals are plain). `tools/tests/t64.py` walks the whole flow in the browser, also with `--old`; give it paths to your own files to try them. Fixtures are Ode to Joy with Schiller's words, public domain, built by `tools/make-import-fixtures.py`.
- Tried on Stefan's five files in the simulated browser: all four playable ones import and play; the MuseScore project file (.mscz) is refused with a note to use the MusicXML download.
- Not built: changing the jobs after saving (remove and bring the file in again), a note-by-note fix screen, fingering, loud and soft from a second file, slurs and pedal marks from MusicXML, tempo changes inside a piece, D.S. and coda jumps, a Journey stop for an imported song.
- Not verified: the file picker on the real iPad (Files app), real sound, how the guide voice balances against his own playing.

- Later the same afternoon, to make it easier for Stefan: several files can be picked at once (each is filed with the game's own guess, no check screen; a refused file is named with the reason; a repeat gets "Solo 2" and so on). With cloud save on, the songs travel between his devices in a second file, `songs.json`, in the same save repo as `save.json`: merged by id, removals remembered so a removed song does not come back, and never written when the repo is public (checked on every sync). `tools/tests/t65.py` runs two browser profiles against a simulated GitHub: several-at-once, pull on the second device, removal travelling, both adding at once, public repo refused.
- Not verified: song sync against the real GitHub API, and whether his cloud save is switched on.
- QC of Stefan's three All of Me versions (run in the simulated browser, files kept outside the repo): one 3,000 XP purchase opens all three, because the lock is on the song, not the version. A test player completed the Easy and Expert rungs of each. Static check of the notes: no chord wider than an octave in either hand, no key wanted by both hands at once, every note on the half-beat grid, every syllable on a tune note. Fixed from that check: a MIDI file that opens with a short pickup bar is now lined up with the bar lines (his simplified file was one beat off); MIDI note lengths a hair short of a round value are rounded; a note no longer rings into the next strike of the same key; long lyric lines shrink to fit; the auto name for a simplified file is "Simple", not "Easy", so it does not read "Easy · Easy".
- Arcade XP per run is now capped (250, 350, 450, 600 by rung; a guess). A full five-minute song was paying over 3,000 XP for one clean run, enough to buy a song slot.

## 30 Nov, later: a five-rung ladder and six more Arcade songs

Stefan's report: Arcade is fun, and the jump from right hand alone to both hands "wrecked" him.
- The ladder is now five rungs, in the order pianists learn a piece: Easy (right hand, slow), Medium (right hand, full speed), **Left hand** (left hand alone, slow; new), Hard (both hands), Expert. Hard now starts at half speed and climbs to 65% and then 80% each time it is passed with three stars (`step` on the Hard record). Slow rungs are never slower than about 42 beats a minute. Stored as rung index 4 so existing scores keep their place; `mergeArc` carries the new rung and the step. A song with no left-hand part shows the rung greyed out.
- Six more real piano scores, all from Mutopia sources marked Public Domain, chosen for his taste (slow, singing, cinematic): Chopin Prelude in A major Op. 28 no. 7 (complete), Satie Gymnopédie No. 3 (complete), Chopin Prelude in E minor no. 4 (complete), Chopin Prelude in B minor no. 6 (complete; tune in the left hand), Beethoven Pathétique second movement (theme, bars 1 to 16), Chopin Raindrop Prelude no. 15 (opening, bars 1 to 27). 18 songs in all.
- Hands fixed in both Gymnopédies (No. 1 too): the chord on beat 2 is printed on the upper staff but played by the left hand, so it now belongs to the left hand and the right hand plays the tune alone. Chopin no. 4: the last three chords are split between the hands.
- Passed over because the Mutopia engraving is under a share-alike licence, which does not sit with this repo's licence: Moonlight Sonata, Gnossienne No. 1, Chopin Nocturne Op. 9 no. 2. Träumerei's source would not compile.
- `tools/tests/t66.py`: rung order, every song starting on every rung with the right hands and a sane tempo, Hard climbing 50/65/80, the left-hand rung and Hard speed surviving a merge, a bot run on two new songs.
- Not verified: how the new pieces sound, and whether the notes are right against a printed score beyond the opening bars. The Raindrop and Pathétique right-hand parts have a few stretches wider than an octave as engraved. The tempos are my choices.

## 30 Nov, later still: four more songs from Creative Commons engravings

Stefan's decision: he would rather have more music than keep everything all rights reserved.
- The game code, lessons and design stay all rights reserved. Song charts made from Creative Commons engravings are the exception: each is shared under its source's licence, with credit on the song's card, in `LICENSE`, `THIRD-PARTY-NOTICES.md` and `arcade/LICENSES.md`. A chart carries `lic` and `credit` fields. Policy from now on: Public Domain sources first; CC BY and CC BY-SA sources are fine with credit and the same licence on the chart; nothing with a non-commercial or no-derivatives term.
- Added: Moonlight Sonata, first movement, complete (CC BY-SA 2.5, Stewart Holmes); Satie Gnossienne No. 1, complete (CC BY-SA 4.0, Knute Snortum); Chopin Nocturne Op. 9 no. 2, bars 1 to 16 (CC BY-SA 3.0, Renato Biolcati Rinaldi); Liszt Consolation No. 3, complete (CC BY 3.0, Ryan Prince). 22 built-in songs.
- Converter: `chordJoin` (Gnossienne: the top of the left hand's chord is printed on the upper staff), `lhRelease` (a long bass note ends when the hand has to jump), `easyDrop` (Moonlight: the easy chart keeps the tune and drops the triplets).
- Tested in the simulated browser: all four start on all five rungs with the right hands; a bot played Moonlight, the Gnossienne and the Nocturne on Expert; the sheet music draws without errors.
- Not verified: sound; the notes against a printed score; how the engraved sheet music draws Moonlight's triplets (the engraver has no tuplet support, sheet music is off by default); the Nocturne's small ornament notes are in as written and are fast. Not legal advice: the licence split is the usual practice for mixing proprietary code with share-alike data, and should be checked by a lawyer before the game is sold.

## 30 Nov, night: imported songs are earned, placed by difficulty, and backed up one file each

Stefan brought in 20 more files and asked that uploads be locked until earned, placed by how hard they are, not at the top, and safe from a failed sync.
- **Every imported song starts locked.** Each gets a difficulty from 1 to 5, worked out from the full chart (notes a second per hand, share of black keys, big and wide chords, very fast notes, length). Unlock price by difficulty: 600 / 1,000 / 1,500 / 2,200 / 3,000 XP. Wish-list songs keep their Shop price. Versions of one song (same name) unlock together at the easiest version's price. Unlock on the card or, for wish-list songs, in the Shop. Listening stays free. The amount paid is stored in `save.owned['my:<name>']` and counted by `spent()`.
- **Your songs now sits below the built-in tiers**, sorted unlocked first, then easiest first, with a jump button at the top of the Arcade and the import button at the head of the section.
- **Sync is now one file per song** (`songs/<id>.json` in the private save repo, `songs/_gone.json` for removals). The first version kept everything in one `songs.json` and stopped at about 700 KB, which his library passed; that file is still read once and carried over. The card header says how many songs are backed up. Song ids now carry a random tail so two devices cannot make the same id.
- **Rename · speed** on every card (name, version, beats a minute); the change travels as one file.
- Parser: titles from the movement title or credit when the work title does not match the file name; scores with three or more staves; the sung line is the part with the most words; tempo up to 600; a warning over about 12 minutes.
- Tests: `t64.py` (locked on arrival, below the built-ins, unlock charges once, second version opens free, wish-list lock), `t65.py` (per-file layout, rename travels as one file, idle sync writes nothing, old `songs.json` carried over, public repo refused).
- The difficulty formula and the prices are guesses. It rates by note density, so a slow piece with awkward stretches reads easier than it is. Songs already on his devices were filed by the older parser and keep their old labels until renamed or brought in again. Nothing here was run on his devices.

## 30 Nov, last: your files live inside the tiers, and a one-time tidy-up

Stefan asked for the fixes to be made for him, and for his songs to sit in the same tiers as the built-in ones.
- **No separate section.** An imported song is placed in a tier by its difficulty: 1 and 2 Opening act, 3 Headliners, 4 Encore, 5 a fourth tier, **World tour** (40 ★, shown only when one of his files is that hard). Cards are gold and marked "Your file", after the built-in songs of the tier. To play one, the tier must be open (stars) and the song unlocked (XP). Listening is always free. The import box and the backup note are at the foot of the Arcade, with a jump button at the top.
- **One-time tidy-up** (`TIDY`, by file name, each song once): clearer titles for six songs, He's a Pirate from the capped 260 to 414, the G major All of Me filed as "All of Me · Easy in G" in the All of Me group; The Four Seasons and the EASY .mid of All of Me are removed if they were filed by the older version. Scores are kept.
- **Picking a file that is already in the library refreshes it in place** (same id, scores, name) instead of adding a copy. This is how the older Phantom of the Opera copy gets its sung line corrected.
- Tests: t64 and t65 updated (cards inside tier 1, refresh in place). Checked privately with his 24 files, starting from the older state: 22 songs remain, spread 5 / 6 / 6 / 5 over the four tiers; an Encore song with XP but too few stars does not start; listening does.
- Guesses: the tier mapping, the 40 ★ for World tour. Not run on his devices.

## 30 Nov, after his first try: gentler slow rungs for his files, one difficulty rating for every song

Stefan tried Blinding Lights on Easy and it was far too fast (Easy was a flat 70% of 168). He also asked for the difficulty label on every song and a hint on what to unlock first.
- **Slow rungs on imported songs follow how busy the song is**, not a flat percentage (`peak`, `myF`). Easy aims at about 1.5 right-hand notes a second in the busiest bars (between 35% and 70% of full speed); Left hand the same for the left hand (35% to 60%); Hard starts at about 2.2 notes a second for both hands (30% to 50%). Easy and Hard climb in three steps to 80% each time they are passed with three stars; the card shows the current percentage. Blinding Lights Easy is now 72 instead of 118. Built-in songs are unchanged: their easy charts are simplified by hand.
- **New difficulty rating, shown on every card** (built-in ones too): notes a second in the busiest bars at full speed, eased when the same pattern keeps returning, raised for black keys, big or wide chords and a fast pulse. Built-in songs keep their hand-set tier; imported songs are placed by the rating.
- **"Good one to unlock first"** marks the gentlest locked song in an open tier.
- Guesses: every threshold above. The rating cannot see syncopation or leaps. Simulated browser only.

## 30 Nov, evening: pedalling on imported songs, and a full QC pass

- **Pedal marks are read from MusicXML** (`<pedal type="start|change|stop">`), unrolled through repeats, with a short lift at every change. Stored with the song (`pd`), shown as "pedal marks from your file". Nine of Stefan's files carry them, among them the G major All of Me, Imagine and Chasing Cars. Songs already in the library get them when the file is picked again (refresh in place).
- **Suggested pedalling for files without marks** (`myPedal`, worked out at load, not stored): down with the left hand at the start of each bar, up just before the next, and a change mid-bar when the bass moves to a different note there. Used too when a file has marks in fewer than a quarter of its bars. No suggestion for the hardest (level 5) songs, which are mostly played dry.
- Pedal brackets appear on Hard and Expert only; they count for the Expression line, not the score.
- `check-import` gained a pedal case (start, change, stop, a repeat, storage round trip).
- Not verified: with a real pedal. MIDI files carry no pedal marks here (controller 64 is not read from files).
- **QC pass, whole game:** the four checkers; all 26 browser tests one at a time, including the old-Safari variants; and a private sweep of Stefan's 22 files (every song started on all five rungs with the right hands, sane tempos, pedal spans in order and only on Hard and Expert). All clean. Found and fixed: two Shop lines that still pointed at the old "Your songs" section. Removed `t50.py`, a test for the Look button that was taken out of the game earlier. The only error any test prints is the web font failing to load in the sandbox.

## 30 Nov, late: Warm-up, a third door on the menu

Stefan sent a ten-minute daily routine for beginners (Zach Evans: a five-finger drill, chord changes, improvising, a five-days-a-week goal sheet) and asked for it in the game, the same drills every day.
- **Menu:** Journey, Arcade, **Warm-up**. Always optional, never a gate.
- **1. Five-finger drill.** Thumb on C, up to the pinky and back twice, then one white key higher, eight positions; right hand and left hand as separate runs (`warmFive`). Scored for evenness as well as right notes (`warmEven`: spread of the gaps between notes; quietest finger from key velocity, cable only; late finger; rushing). Starts at 60 a minute, +6 after a run with 95% of the notes and 80% evenness, up to 132. The wrist-circle instruction is on the card; the game cannot see a wrist.
- **2. Chord changes.** Four chords in close positions, built up by his added-chord method in eight steps (`WSTAGE`): right hand two, three, four chords; left-hand root notes; together two, three, four; then the chord on every beat. The next step opens at 90%. Three sets (`PROGS`): Em C G D (the chords under All of Me in G), C G Am F, G D Em C; each keeps its own step.
- **3. Improvise.** Four minutes; the left hand's C and G fall as a guide, any other key is welcome and nothing is scored (`L.improv`).
- **Goal sheet:** twelve weeks by three drills, a tally per day, a tick at five. 20 XP per drill the first time each day; 100 more for a week with five days of all three. XP goes to the Journey total, so it counts toward song unlocks.
- Save: `save.warm = {start, days:{date: bits}, bpm:{R,L}, stage:{set: step}, prog, bonus}`; `mergeWarm` in `mergeSaves` (days are OR-ed, speeds and steps take the higher, earliest start).
- Test: `t67.py` (even run speeds up, uneven or missed run does not, the eight chord steps, improvising marks nothing wrong, tallies, XP once a day, week bonus once, quit returns to Warm-up, merge both ways, reload), also with the old-Safari user agent.
- Guesses: every threshold, the chord voicings, the XP amounts. Not built: hands together on drill 1, chord names shown over the falling notes, drills in other keys. Simulated browser only.

## 1 Dec: menu "today" strip, a lighter Arcade, save and sound status

From an outside UI review Stefan passed on. Done, because they fit a one-player game: 
- **Menu strip:** day streak, Warm-up today (three dots, tap to open), today's setlist (three dots), and the save state: "Backed up 11:02", "Not backed up yet", "Cloud save on · checking…" or "Saved on this device only". Cloud save now also syncs when the game opens, not only on entering Journey or Arcade.
- **Arcade text:** the rung and scoring explanation is one line with the rest behind "How the rungs and the scoring work". Built-in cards show type, difficulty, composer and year; the blurb, lesson link, credit and marks sit behind "About this piece". Your-file cards show type and difficulty; counts, pedal note, Rename · speed and Remove sit behind "Details · rename · remove".
- **Sound notice:** a small chip in the corner whenever the browser has the sound paused; a tap resumes it. It cannot detect the iPad's silent switch.
- Not done, by choice: first-run overlay, cloud save on by default (it needs his own private repo and token), theme previews, phone spacing. Open with Stefan: whether hit feedback feels flat, and a "stop 2 of 12" line on the Journey map.
- Tests: t67 gained the menu strip and the sound notice; t64/t65 open the folded details before using what is inside; t66 reads the credit from the folded text.

## 1 Dec: handover file for Claude Code

- `CLAUDE.md` added at the top of the repo: the standing rules (his song files never enter this repo, no transcribing copyrighted music, never lose progress, the token stays out of chat, say what was tested), the layout, the ship routine, known traps and the open items. It names no private repo.
- Tests no longer hard-code the sandbox paths: `KOA_BUNDLE` (path of the bundle) and `KOA_CHROME` (Chrome binary) override the defaults, so they can run on his Mac. Checked here with `KOA_BUNDLE` pointing at a copy; not run on a Mac.
- `design/DESIGN.md` (the brief's PDF was added and then taken out again at Stefan's request; a revised one is coming), which says what to take from the mockups, what not to build, what must survive, and the order of work. `CLAUDE.md` gained the agreed next work: the safety steps first (branches, automatic checks, splitting `index.html`, reformatting, a save snapshot), then the redesign. Nothing in the game changed.
- `design/DESIGN.md` updated for Stefan's final brief: the play screen is the style anchor, no lane lines (note length still shows duration), the hit word with early or late in milliseconds is in scope, and a section on what code can build versus what needs an image he supplies.
- `CLAUDE.md`: Stefan plays only on the iPad and the build sessions run in the cloud, so the branch workflow now includes a `preview/` build he can open on the iPad, walled off from his real save and songs. Old-Safari support can be dropped once he confirms.
- `design/backdrops/`: three backdrop images Stefan generated for the redesign (menu, play, journey), with hidden file data removed. Not used by the game yet; `DESIGN.md` says how to use them.
- The final design brief PDF is now in `design/` at Stefan's request, and `DESIGN.md` records the decisions he made or delegated: the serif wordmark, long notes stay long, no lane lines but the target key glows as a note approaches, faint bar lines kept, a flat Journey path over the backdrop, iPad only. No open questions remain for the redesign.

## 1 Dec, later: a preview he can open on the iPad (section A, item 1)

- Work now happens on a branch. The live game changes only when a branch is merged to `main` after Stefan has seen it.
- **Preview:** the branch's game as one file at the game's address plus `preview/`. It is committed to `main` as `preview/index.html` by `tools/publish-preview.sh`; nothing else on `main` changes.
- **Walled off from the real save** (`tools/preview-prelude.js`, placed ahead of all game code; the game itself is unchanged): the preview opens with his real progress and songs, keeps everything it changes under its own storage keys, never reads the cloud-save settings, and refuses every request to GitHub. A yellow PREVIEW banner on the menu, a small tag elsewhere. Each new preview build starts again from the real save.
- A song library too large to copy safely (over 300,000 characters) is shown in the preview but changes to it last only until the page is reloaded. This is so the preview cannot fill the iPad's storage and stop the live game saving. The limit is a guess.
- Test: `tools/tests/t68.py`, 27 checks, live game and preview served from one address: playing, removing and adding songs, reset, trying to connect cloud save, raw storage calls, clearing storage, a new build; the real storage is compared byte for byte after each. Run in headless Chromium in the cloud session only. **Not yet opened on the iPad**; Safari's storage behaviour is assumed to match.

## 1 Dec, later: automatic checks on every push (section A, item 2)

- `.github/workflows/checks.yml`: on every push, GitHub runs the four checkers, builds the bundle, syntax-checks it (`tools/check-syntax.mjs`, new), and runs four browser tests one at a time: the preview wall (`t68`), song import (`t64`), a Journey stop (`t19`) and the Arcade (`t33`). A broken commit gets a red cross. Nothing is deployed by it.
- `tools/run-test.py` is new: the tests only print their verdict, so this turns "FAIL", a non-empty failed list or a crash into a real failure.
- Not in the automatic run, because they take minutes each: `t66`, `t67`, `t60`, `t65`. Still run by hand.

## 1 Dec, later: the game is split into files (section A, item 3)

- `index.html` was one script of about 1,000 very long lines. It is now the page plus thirteen plain script files in `js/`, one per area: shared helpers, saving and cloud save, sound and input, Journey map, Journey, engine and drawing, Journey results, songs (library and song sync), Arcade, Warm-up, menu, Backstage, test hooks. No framework, no build step; GitHub Pages serves them as they are.
- How it was done: the wrapper function was removed so the files share one scope, then each area was cut out in place, one commit per area. A script checked after every cut that the code, joined back together, is character for character what it was. Nothing was rewritten or reordered.
- `tools/bundle.py` now inlines every local script tag by itself.
- What this does not do: the files still depend on each other freely (it is a cut, not an untangling), and song sync lives in `js/songs.js`, not with cloud save, because that is where it sat in the original order.
- One thing to know for a release: the page and the script files are now cached separately by the browser, so for a few minutes after a merge the iPad could hold a new page with an old script or the other way round. A reload fixes it.

## 1 Dec, later: old-Safari support removed

Stefan's call: the iPad is on iPadOS 17 and is the only device he plays on.
- Removed from the game: the stand-in for pointer events (index.html), the 8-bit microphone reading for Safari before 14.1, the old `webkitAudioContext` name, and two `webkitFilter` style lines.
- Removed from the tools: `tools/check-compat.mjs` and its place in the ship routine and the automatic checks; the `--old` switches in `t60`, `t64` and `t67`. `t61` stays as a plain "the microphone starts" test.
- Kept on purpose: the copy button's older fallback in Backstage > Health (it also covers a page not served over https), the song importer's own unzip (the checker runs the same code outside a browser), the ES5 build of VexFlow, and the flat map for a browser without 3D. None is Safari-12-specific any more.
- Code written from now on may use what Safari 17 has. Nothing existing was rewritten to newer syntax.
- Not verified on the iPad. iPadOS 17 has all four things the removed fallbacks stood in for.

## 1 Dec, later: the code is reformatted (section A, item 4)

- All hand-written code (`js/`, `import/`, `learn/`, the node tools) was run through Prettier 3.10.1, as one commit with nothing else in it. The game's code went from about 1,000 very long lines to about 7,000 ordinary ones, so future changes show up as small, readable differences.
- Proof that only the layout changed: each of the 24 files was parsed before and after, and the code structure is identical. The two generators give the same `arcade/songs.js` and `lessons/*.json` as before.
- Not formatted: `index.html` (markup and styles; reformatting it could shift the layout), the Python tools, generated and vendor files.
- The automatic checks now fail a commit whose code is not formatted.

## 1 Dec, later: a copy of the save before each cloud merge (section A, item 5)

- When a cloud sync is about to change the save on the device, the game first keeps the save as it was (`koa_save_before_sync`, the last three, on the device only; it is not part of the save and is never sent anywhere). A sync that changes nothing, or only fills in missing fields, keeps no copy.
- **Journey map > Backup save** shows "Bring back the save from before the last cloud sync that changed it (date, time)" when there is a copy. It brings that save back and makes it the truth everywhere, the same way undoing a reset does: the cloud copy is replaced, and another device follows at its next sync (keeping its own copy of what it had). The save it replaces is kept in turn, so the button then offers to put that one back.
- This is one new button in an existing box; nothing else on screen changed. The wording is mine.
- It covers progress only. Imported songs are not copied (they are large); song sync already keeps one file per song and remembers removals.
- Test: `tools/tests/t69.py` against a simulated GitHub: copy kept on a real merge, none on an idle sync, undo replaces the cloud copy, the bad merge does not come back, a second device follows, undo of the undo, only three kept, a damaged copy ignored. Headless Chromium only; never run against the real GitHub or on the iPad.

## 1 Dec, evening: the preview refuses to start if its wall does not hold

- Before the game starts, the preview now tries its own wall: a test write through the page's storage call must land in the preview's storage and nowhere else. If the wall cannot be put up or fails that test, the page is emptied, a "Preview not started" notice is shown, and no game code runs.
- `t68` gained two cases for this (storage calls locked; wall silently bypassed): 31 checks, clean in headless Chromium. Safari on the iPad is still untested; this check exists so that a difference there stops the preview instead of reaching the real save.
- `CLAUDE.md` on `main` gained a note that he also opens the preview on the Mac to look around; merged into the branch. That Mac browser has no save of his, so the preview starts empty there.

## 1 Dec, evening: the safety work is merged and live

- Stefan opened the preview, said it looked good, and approved the merge. `main` now has everything in the six sections above: the split into `js/`, the reformat, automatic checks, the save copy before a cloud merge, old-Safari support removed, and the preview tooling.
- Run just before the merge, on exactly what was merged, headless Chromium: the checkers, the format check, `t66` (every song, five rungs), `t69`, `t65`, `t19`. All clean.
- Still true: none of this has been run by me in Safari. What is known from the iPad is Stefan's own look at the preview.

## 1 Dec, night: redesign step 1, shared colours and type (on a branch, not merged)

- **One palette for everything.** The colours live as settings at the top of the stylesheet (`:root` in `index.html`): near-black blue ground, cyan first, violet second, magenta kept for sparing use, gold for "yours" and XP. The drawn parts of the game read the same settings through `UI` in `js/core.js`. About 240 hard-coded colours in the stylesheet and the code now point at them.
- **Type.** Titles in Cormorant Garamond (light, wide-tracked capitals), everything else in Inter, labels as wide-tracked small capitals. Both are open-licence (SIL OFL) and served from `assets/fonts/`; the game no longer loads a font from Google. Credited in `THIRD-PARTY-NOTICES.md`.
- **Panels and buttons** are thin-bordered and slightly glassy with a soft glow. The scan-line overlay is gone. The old pink is now violet; the old sunset title colours are cyan and violet.
- **No layout changed** in this step. The menu still has its sun and grid (recoloured); it is redesigned in its own step.
- `tools/bundle.py` embeds anything the stylesheet loads from `assets/` so the single-file bundle and the preview stand alone.
- Guesses: every colour value and the two typefaces are my choices from the brief; say if any is off.

## 1 Dec, night: redesign step 2, the play screen (on a branch, in the preview, not merged)

The style anchor. Same in Journey, Arcade and Warm-up, since they share one play screen.
- **Backdrop:** Stefan's night sky and ridge (`assets/backdrops/play.jpg`) behind the top bar and the upper field, darkened so nothing in it is brighter than a note; near black behind the lower field and the keys.
- **Notes:** soft glowing rounded bars, cyan for the right hand, violet for the left, a bluer tone for the right hand's black keys, pale gold for gold-phrase notes. Length still shows how long to hold. The glow is layered fills, not blur.
- **No lane lines.** The key under an approaching note glows in the note's colour, stays lit while the note sounds, and flashes white on the hit (red on a wrong key). Only bar lines cross the field, very faint; beat lines are gone.
- **Keyboard** drawn like an instrument: key gaps, rounded fronts, a lit left edge and shaded right edge on each white key, black keys with a top face and a shadow. Note names and Middle C are still marked.
- **Hit word:** "Perfect", "Good" or "Miss" in the middle of the field with "23 ms late" or "18 ms early" (or "on the beat"), gone in about two thirds of a second. No number with the microphone, where the timing is not exact. The old per-key PERFECT/GOOD text and the orange flames are removed; a hit gives a soft bloom on the key and a few sparks on a Perfect.
- **Top bar:** two glass panels (crowd needle and score; multiplier and streak), the song title in small capitals, the overdrive or progress bar, and a new line with tempo and bar count ("54 BPM · BAR 3 / 69").
- **Removed:** the five per-song colour sets (`palFor`); every song now uses the one cyan and violet scheme. Also removed: unreachable perspective drawing code, the twinkling drawn stars, the vertical guide lines at C and F.
- **Kept and working:** the sheet-music strip with loudness marks and pedal brackets, the words line, crowd meter and multiplier, hand card, count-in, streak callouts, the shop and Arcade colour themes (they still tint the notes and keys, not the sky).
- **Frame rate**, headless Chromium, iPad-landscape size at double density, Clair de Lune on Expert with a bot playing: about 54 frames a second before, about 60 after (the old notes used a blur each; the new ones do not, and the keyboard is drawn once and copied). This is a same-machine comparison, not a measurement on the iPad.
- **Test:** `tools/tests/t70.py`, also in the automatic checks: on five songs at iPad and phone sizes every falling note is centred on its key and no wider than it; an empty field has no long vertical strokes; no hand-written text mentions a mouse or computer keyboard. `t67` now recognises a "done" dot by its look, not by the old green's colour code.
- Guesses: note width (68% of a white key), glow strengths, how fast the key glow builds (from 1.25 beats out), the hit word's size, position and timing, the wording "on the beat" under 8 ms.
- Not verified: on the iPad; the frame rate there; the look in Safari.

## 2 Dec: the redesign now has a coded specification

- The first build of the new play screen (on the redesign branch) did not come close to the brief: bright flat keyboard, pastel notes, the backdrop hidden, text piled mid-screen. Working from a picture and a written plan was the problem.
- So the look was designed in code on a design canvas, starting with the play screen, which Stefan approved without changes, and then carried to nine more screens.
- `design/screens/`: the ten screens as plain HTML (`play`, `menu`, `arcade`, `results`, `warmup`, `journey`, `lesson`, `backstage`, `settings`, `import`) and a rendered shot of each. `design/DESIGN.md` opens with how to use them and the exact values. `CLAUDE.md` section B points there.
- Stefan has seen the play screen rendered on the canvas. The other nine were rendered and checked here in headless Chromium (no overflow, no overlaps after three fixes); he has not reviewed them yet. The display font did not load in the sandbox shots.
- Nothing in the game changed in this entry.

## 2 Dec: the play screen rebuilt to match design/screens/play.html (on the branch and in the preview, not merged)

Stefan's verdict on the first play screen: not what he wanted. It is replaced, not adjusted. Values are copied from the design file.
- **Palette and parts** (`:root`): the design's ground, text, cyan, violet, gold, green and amber; the glass panel; label and button type. These apply to every screen, so the screens not yet redone already carry the new colours; their layouts are unchanged until their turn.
- **Sky:** the backdrop brightened and saturated as in the file, under the same dark gradient and vignette.
- **Notes:** 62% of a white key wide (a black key's own width on black keys), 7px corners, white-hot core fading to the hand's colour at both edges, 1px light border, glows of 10, 28 and 60px. Cyan right hand, violet left hand. The glow is drawn once per colour and width and copied, never blurred per frame. Finger number at the foot of the note.
- **Keyboard:** 196px tall on the iPad, dark, tilted 24 degrees about its top edge by the stylesheet, exactly as in the file, on its own canvas. A key being played takes the note's colour at its top and glows; the next key to play is tinted at its top. It is redrawn only when a light changes. Touches are mapped back through the tilt.
- **Landing line, burst, hit word** (26px, wide-spaced, violet glow, the early/late figure in cyan, the arc of ticks with one lit left or right of centre), **two corner panels** (score, multiplier, crowd bar; piece, rung, tempo, bar, streak, progress) and the small wordmark: as in the file.
- **In the game but not in the design file, fitted in the same style:** an OVERDRIVE bar under CROWD in the Arcade (in the Journey the panel reads NOTES and ACCURACY, or NERVE and THE SILENCE on the boss); a second square button under the close button for the sheet-music strip; with the strip on, it sits below the panels; the words line for sing-and-play; short messages ("×2 multiplier", "Held", the count-in, "LIFE LOST") under the wordmark, the count-in in the hit word's place; gold notes for the Arcade's gold phrases; a red top on a wrong key.
- **Differences from the file, on purpose:** the C keys' names are placed where they can be seen (in the file the tilt pushes them off the bottom of the screen). The design shows no bar lines, so there are none now.
- **Removed:** the first attempt's light keyboard, pastel notes, per-key glow ramp and bar lines; the streak banner ("25 NOTE STREAK!"; the streak is the number in the panel, the crowd swell and flash remain); the note name on every white key (C keys only now); the third note colour for right-hand black keys.
- **Tests:** `t70` now also checks that the tilted keyboard's top edge is on the landing line, that its drawn shape agrees with the touch maths to within a pixel, and that a touch on every key plays that key, at iPad and phone sizes.
- **Frame rate**, headless Chromium, same machine, double density: Clair de Lune about 52 a second on the live game, 60 now; The Entertainer (the busiest) about 43 on the live game, 48 now. The wide glows cost more than the first attempt's (which reached 58 on The Entertainer). Not measured on the iPad.
- Not verified: on the iPad or in Safari (the tilt, the glow pictures, the frame rate).

## 2 Dec: the menu rebuilt to match design/screens/menu.html (on the branch and in the preview, not merged)

- Stefan's grand piano backdrop on the right under the file's gradient; "KEYS OF" over the AETHER wordmark with its glow; the rule with "PRACTICE WITH PURPOSE" (the design's line).
- Three doors, Warm-up first and lit: each says where he is. Warm-up shows today's three drills as dots; Journey shows "Stop 7 of 13" from his real progress; Arcade shows how many songs it holds, his files included.
- Chips below: day streak (when there is one), today's setlist, and the save state (green when backed up, amber when a backup failed). The warm-up dots moved from a chip to the Warm-up door, as drawn.
- BACKSTAGE at the foot opens Backstage from the menu (new: it used to be reachable only from the Journey map and the Arcade). The silent-switch reminder and the copyright line sit bottom right.
- **Not there yet:** the SETTINGS button in the design. The game has no settings screen until that screen is built (it is eighth in the order); the button arrives with it.
- **Removed:** the striped sun, the perspective grid, the three-line description under the buttons (each door now carries its own line).
- `t67` updated: it finds the warm-up dots on the Warm-up door, and expects two chips, not three.
- Tested in headless Chromium: `t67`, `t68`, `t60` at iPad and phone sizes, `t42`, `t19`, all clean.

## 2 Dec: the Arcade list rebuilt to match design/screens/arcade.html (on the branch and in the preview, not merged)

- **One row per song**, not a card grid: title, kind (Real score or Arrangement, composer and year; YOUR FILE in gold for his files) and the difficulty dots on the left; the five rungs as connected nodes; best score on the right; a round Listen button. His files have a gold border.
- **Rung nodes:** a rung he has stars on is lit cyan with its stars under it (and its speed beside them when it is a slowed rung, since Hard and Easy climb); an open rung shows its speed ("50%", "full"); a locked one says "locked"; a missing part says "no part". A full combo adds a small ✦ to the rung's name. Tapping a node starts that rung, as the buttons did.
- **Right side:** the song's best score across rungs; or for a locked file the gold UNLOCK button with its price, "Good one to unlock first" on the gentlest, and how much XP or how many stars are still missing.
- **Top:** MENU, the title, a chip with XP to spend, rank and stars, and the gold "+ BRING IN A SONG FILE" button (it used to sit in a box at the foot).
- **Tier headings** are a spaced label with "open" or "opens at 8 ★ · you have 14" and a hairline.
- **Kept, fitted in:** the fold on every row ("About this piece", or "Details · rename · remove" on his files) sits on the difficulty line and opens under the row; it now also lists each rung's speed and best score, since a lit node shows stars only. "How the rungs and scoring work" is the link in the first line. The note-colour themes and the microphone button moved to the foot of the page. The "Your files" note (how many, backed up or not) is at the foot.
- **Removed:** the Journey and Backstage shortcut buttons at the top of the Arcade (both are on the menu, one tap away; three old tests that used the Journey shortcut now go through the menu); the "Your files: 3 unlocked…" jump line; the import box at the foot.
- Per-rung best scores are no longer on the row itself: they are in the fold and in each node's tooltip. Say if you want them back on the row.
- `t64` updated: it counted locked files from the removed jump line and now counts the unlock buttons. Tested in headless Chromium, all clean: `t64`, `t65`, `t66`, `t33`, `t42`, `t63`, `t60` at iPad and phone sizes, `t41`, `t47`, `t51`, `t67`.

## 2 Dec: the results screens rebuilt to match design/screens/results.html (on the branch and in the preview, not merged)

One layout for both the Arcade's and the Journey's results.
- **Top:** a small spaced line (the game's own verdict: "Huge", "Full combo", "The grid lights up"), the piece's name in the title face, the rung and speed that run was played at, the stars in cyan, and the share of notes landed in large figures over "NOTES ON TIME".
- **Four panels:** Score (with "best so far, up 2,350" or "your best is…"), Timing, Expression, Earned (XP in gold, and how much there is to spend). In the Journey the first panel is Notes.
- **Timing is new**, because the design shows it: the average of how early or late the keys went down over the run ("12 ms late", "on the beat") and whether it was steady. The game already measured each hit; it now keeps the total. Not measured with the microphone. The "steady / a little uneven / uneven" cut-offs (30 and 55 ms of spread) are guesses.
- **Note box:** one or two lines: what this run changed ("Three stars on Hard: next time it runs at 65% speed", a new tier, rank or high score), then the count of notes and the best streak. In the Journey it holds the run's line and the teacher's remark.
- **Buttons:** Play again, the lit next step ("Next: Hard at 65%", "Next: Medium", "Next stop"), Back to Arcade or Back to the path; Hear it back and Another round where the Journey has them.
- Fixed while here: after stepping up Easy on one of his files, the "next" button used to start Hard; it now repeats the rung that sped up.
- Removed: the gold stars and the separate large score line; unfilled stars are dim filled stars, not outlines.
- Tested in headless Chromium, all clean: `t33`, `t19`, `t60` at iPad and phone sizes, `t64`, `t13`, `t30`, `t40`, `t44`, `t47`, `t70`, `t68`. `t66` (every song) was last run before this screen changed.

## 2 Dec, later: the rest of the game rebuilt to the design (on the branch and in the preview, not merged)

Stefan saw the play screen, menu, Arcade and results in the preview ("this is lit") and asked for every remaining screen, then a QC pass.

**Warm-up** (`design/screens/warmup.html`): three drill rows with a numbered ring (green when done today), the lit button for the next thing to do, the streak panel, and the twelve-week sheet. Chips for the week, today's three dots and XP. The result of a drill shows in a green-edged note above the rows. The Journey and Arcade shortcut buttons are gone from its top bar.

**Journey map** (`journey.html`): the 3D map is replaced by a flat glowing path over Stefan's valley picture. Done stops are cyan ticks, the current stop is the large violet one, a stop that is open but not next (the boss, always) is a small violet number, locked stops are padlocks. Region progress top right, the current stop's card with Learn, Feel and Play state and CONTINUE bottom left, the next stop and what opens it bottom right. Tapping any open stop still opens it. The boss moment (the picture greys, then colour returns with the motif and confetti) is kept. The reading trial is a button under the region name once the boss is down.
- **Removed with the old map:** all the 3D map code (about 690 lines), the hand-drawn flat fallback, the walking bard, and three.js itself (`vendor/three.min.js`, `three-post.js`, its licence file and its notice): about 600 KB less to load. Also the level and XP bar, the stats chips, the daily setlist line and the Arcade and Backstage shortcuts that sat beside the map; level, stats and the setlist are on the Backstage player card, and the menu shows the setlist dots.

**Settings** (`settings.html`), new, from the menu's SETTINGS button: everything that used to be a button beside the map. Keyboard state, microphone and drum beat and sheet-music strip as switches, the game's own piano on your keys, cloud save with its connect box and Backup save (with both undo buttons), reset progress, connection test.
- **Not built from that design:** piano volume. The game has no volume setting; the row is left out.

**Journey stop** (`lesson.html`): the stop opens on three cards, Learn, Feel and Play. The step to do next is lit and carries START; a done step says Done (Learn keeps a "Review the lesson" button, Play shows its stars and mastery); a step not yet open says what it waits for. Learn's START goes straight into the lesson. Feel and Play open their panel under the cards. The line under the cards names the real score in the Arcade when the stop has one.

**Backstage** (`backstage.html`): side tabs, the rank panel (rank, next rank, XP earned, XP to spend) and the shop as a three-column grid with gold price buttons. Six tabs: Player card, Shop, Cards, Glossary, and Mastery and Health as their own tabs (they were sections of the player card). Item descriptions are now tooltips.

**Bringing in a song** (`import.html`): what is in the file on the left, one row per line with its job; title, version, speed, which wish-list song, the gold "Not earned yet" note, SAVE TO THE ARCADE and CANCEL on the right; the privacy line across the foot.

**Screens that were not drawn**, built from the same parts: the Learn lesson page (new header and title face), the Feel and Play panels, the hand card, Cards, Glossary, Mastery, Health, the sound-paused chip. Buttons everywhere are now the three kinds in the design (ghost, lit primary, gold), 44px high.

**Tests changed, and why:** seven tests clicked controls that moved from the map to Settings and now open Settings first; `t41`, `t42`, `t47`, `t51` used the removed shortcut buttons or the map's setlist line; `t60` opens the Feel step before using it; `t64` reads the "Not earned yet" note from its own box; `t46` (the 3D map) is deleted with the 3D map.

## 2 Dec, later: QC of the whole rebuilt game

- **All 29 browser tests, one at a time, headless Chromium, on the final build: clean.** `t13 t19 t22b t30 t31 t33 t40 t41 t42 t44 t45 t47 t48 t49 t51 t52 t60` (iPad landscape, iPad portrait and phone) `t61 t62 t63 t64 t65 t66 t67 t68 t69 t70`. The three checkers and the formatting check pass.
- Six of those first failed in the QC run and were test updates, not game faults: `t64` and `t63` looked for the shop's old card class; `t40`, `t41`, `t62` clicked into the Feel step without opening it; `t66` looked for the rung's name and the next-rung wording where they used to be. Each was rerun alone after its fix. No game bug was found by the run.
- A cross-check of the page, the styles and the code for leftovers found and removed: the old top-bar styles, and a setlist drawer nothing called.
- Desktop size (1440 by 900, for looking around on the Mac): eight screens laid out without overflow, and a pointer press on the tilted on-screen keys played the right key.
- **Not verified:** anything on the iPad or in Safari; the frame rate there; the tilted keyboard under real fingers; the sound; cloud save against the real GitHub. Stefan has seen the play screen, menu, Arcade and results in the preview; he has not yet seen Warm-up, the map, the stop page, Backstage, Settings or the import screen.
- **Waiting on Stefan:** a look at those six in the preview, then the word to merge.

## 2 Dec: Journey map redrawn in the specification

- Stefan reviewed the rebuilt screens in the preview: all matched what he wanted except the Journey map, which read as dots on a photograph. That was the design's fault, not the build's; the build matched it.
- `design/screens/journey.html` (and its shot) is redrawn as a lit road winding into the distance, with stops as spheres on pools of light with columns rising from them, a diamond for the boss, rings and a floating name card on the current stop. `design/DESIGN.md` has the curve and the rules. Rendered here in headless Chromium; Stefan has not seen it yet. The game is unchanged.

## 2 Dec, evening: the Journey map rebuilt as towns on a road

Built from the "Journey map" entry in `design/DESIGN.md` and `design/screens/journey.html`. Only the map changed.

- **The road** is the curve in `DESIGN.md`, as a function (`roadAt` in `js/journey-map.js`): it places any number of stops, and nothing is hand-placed. The road behind the current stop is lit; ahead it is a faint dotted line.
- **Each stop is a town drawn by code** (`townSvg`): a back row of plain blocks, a front row of five buildings chosen from house, block, tower and hall, two lamps, two trees. The boss stop and the last stop get a sixth building, a clock tower. A town is drawn from its stop number, so it is always the same town, dark or lit.
- **Three states:** dark silhouette (not reached), lit cyan with its number and stars (done), lit violet and larger with ground rings, a beam and a floating name card (current). Far towns are drawn first; every town can be touched in at least a 44px square.
- **Clearing a stop lights its town as a moment:** its windows come on over about a second, the road to the next town draws itself, then that town turns violet. It is skipped when the device asks for reduced motion. The game remembers which towns were lit only while it is open; nothing new is saved.
- **The Next card is gone.** "Next: (the stop's name)" is a line beside CONTINUE in the current-stop card. The old card's second line ("Opens when you clear stop 6") went with it.
- The header is now "REGION 1 OF 7" over the region's name, and the progress panel also shows the region's stars.
- **Kept:** which stops are open, the stop card, the boss rule, the reading trial button, the colour-returns moment after the boss, Settings and Backup save, the progress count.
- **One thing the design does not show, decided here and flagged:** a town that is open but not lit and not current (the boss, always; the others once the boss is beaten) stays a dark silhouette but carries its number in a small violet outline, so it can be seen to be open.
- **Removed:** the hand-placed path points, the round stop buttons with ticks and padlocks, the Next card.
- **Tested, headless Chromium in the cloud only:** see the list below. Looked at beside the design at 1112 by 834 with six stops done, with all thirteen done, during the lighting moment, at 1440 by 900 and at phone size.
- **Not verified:** on the iPad or in Safari; how smoothly the lighting moment runs there (thirteen towns with glow filters).
- **Browser tests run one at a time on the final build, all clean:** `t19`, `t60` (iPad landscape and phone), `t70`, `t68`, `t69`, `t64`, `t33`, `t44`, `t45`, `t13`, `t41`, `t42`. The three checkers, the formatting check and the bundle's syntax check pass.

## 2 Dec, night: full QC before Stefan tests the preview

- **All 29 browser tests, one at a time, headless Chromium, on the build that is in the preview: clean on the first attempt.** `t13 t19 t22b t30 t31 t33 t40 t41 t42 t44 t45 t47 t48 t49 t51 t52 t60` (iPad landscape, iPad portrait, phone) `t61 t62 t63 t64 t65 t66 t67 t68 t69 t70`. The three checkers, the formatting check and the bundle's syntax check pass. The automatic checks on GitHub passed on the same commit.
- **Sound, measured rather than heard:** a meter on the game's own output, in the headless browser. All four piano sounds (grand, electric piano, synth lead, music box) sound at four pitches from low A to high C and at the right pitch (the music box sounds an octave up, as it is written to); the 13 grand-piano recordings load; the metronome click, kick, hi-hat and both chimes sound. Pedal: a released key keeps sounding with the pedal down, stops when it comes up, and stops at once with no pedal.
- **Looked at:** every screen on the `t60` sheets at iPad landscape and phone size, the map with none, six and all thirteen stops done, and the map's lighting moment frame by frame. Nothing out of place.
- A cross-check of the page against the code found no button or panel the code looks for that is missing.
- **Not verified, and cannot be from here:** how any of it sounds through a speaker, the real pedal, the real keyboard's timing, the microphone, the iPad's frame rate, Safari.

## 3 Dec: PR 1, the redesign plus a save-safety check

Stefan's plan from here: four pull requests, one preview at a time, each merged only on his word, with `main` tagged (`live-YYYY-MM-DD`) before every merge. PR 1 is the redesign as it stands, plus this check. (PR 4 is to be the progress chart only; recording and playback were dropped at his say-so.)

**Every saved field, and how two devices merge it.** The save (`koa_save_v1`): `xp`, `reps`, `stats` (larger); `lessons` (per stop: stars, best, and the badges fast, blind, slow, take); `shrines` and `owned` (kept if either side has them; a song unlocked with XP keeps the higher price); `arcade` (XP; per song and rung: stars, score, step, full combo, and the run to race); `warm` (days, speeds, chord-ladder stages, weekly bonuses, start, which progression); `week`, `daily`, `streak`; the choices `sound`, `sheet`, `handSkip`, `arcade.theme`; `resetAt` (a newer reset wins outright). Device only, never merged: `micLag`, `echo`, `beat`, the cloud settings, the save copies, the error log. Imported songs travel as one file each, newest edit wins, removals in `_gone.json`.

**Found and fixed** (commit "Save merge: same result whichever device merges, nothing dropped"), with a new test `t71` that merges thousands of random saves both ways and with themselves:
- A stop's "take" badge (the record-your-own-take step) was dropped when both devices had played the stop; the badge pays 60 XP once, so it could have paid twice.
- The theme, piano sound, sheet-music switch and "skip the hand card" depended on which device did the merge: each device kept its own. Now the choice made last wins everywhere (`prefAt`, set with `prefSet`). A save with no `prefAt` (every save until now) lets a real choice beat the starting value, so a fresh device picks up his theme instead of overwriting it.
- Merging a save with itself added an empty warm-up record (harmless, but it made the game keep an extra save copy).
- Arcade rungs are now merged from the list each side has rather than a fixed 0 to 4, and records keep fields this version does not know. This is groundwork for PR 3's Learn rung: the live version still drops rungs it does not know, so Learn must not ship while any device runs the old version.

**Checked, nothing lost:**
- `t72`: a save made by playing the live game (four Journey stops with stars and a slow-run badge, five Arcade rungs with full combos and a stepped-up Left hand, warm-up drills and earlier days, the public-domain Ode to Joy test file imported and unlocked with XP, the Ice theme, the electric piano and the All of Me slot bought, Gold theme in use) loads into this version with every number, flag, choice and the song byte for byte; the map, Arcade chip and shop show the same counts; and it still holds after a run is played here.
- `t73` (by hand): one simulated device on the live game, one on this version, one simulated GitHub. Four rounds: each way, both playing before syncing, a song imported on the new one and renamed on the live one, shop purchases on each; then the live one moved to this version. Every stop, rung, unlock, warm-up day and song ended up on both.
- Two limits, both by design and unchanged: while a device runs the live version, a theme or piano sound chosen on the other does not reach it (the live version keeps its own; progress is unaffected). XP takes the larger of the two sides, so XP earned on two devices between syncs is not added up; the game syncs whenever it comes back on screen, so this needs two devices in use at the same time.
- `t69` (the save copy before a cloud merge, and undo) and `t68` (the preview wall) pass.
- Nothing in the change contains a music file, notes from his imports, a token, his email or a real save-repo name (the only repo names are the tests' made-up `me/koa-save` and the sign-in box's placeholder).
- Frame rate on the busiest built-in song (The Entertainer, Expert, about 12 notes a second, over 100 notes on screen), bot playing every note, 20 seconds: 59.7 frames a second at iPad size, 59.7 at 1440 by 900, 99th-percentile frame 16.8 ms, one or two frames over 33 ms. The live version measured the same. Headless Chromium in the cloud only: this says nothing about the iPad.
- `t60` now also takes `mac` (1440 by 900).
- **The full run then caught two faults in my own merge change, both fixed before this went anywhere:** the merge could put a save's fields in a different order, and the game compared saves as plain text, so an unchanged save looked changed (it kept spare save copies and the undo picked the wrong one); and when neither save had chosen a piano sound, the merge dropped the field. Saves are now compared with their fields in a fixed order (`saveText`), and `t71` has a case for the second. `t69` caught both.
- **All tests one at a time on the final build:** every test from `t13` to `t72`, with `t60` at iPad landscape, iPad portrait, phone and Mac sizes (no layout notes on any screen), plus `t73` by hand. All clean.

## 3 Dec: PR 2, hit effects and theme palettes

**What changes on the play screen.** A note that is hit dissolves from the bottom up into rising sparks in its own colour, in about 300 ms; a Perfect gives a bigger burst and a short flare on the key, a Good a smaller one. A held note burns down into the key like a fuse, with sparks where it touches; let go early and the sparks stop and the rest of the note dims. A missed note loses its colour and fades as it passes the line; nothing red (a wrong key now flashes a muted blue-grey instead of red). Streak heat: the landing line brightens at 10 in a row, a few sparks drift up off the keys at 25, and the line glows hot at 50; a miss cools it over about a second. Approaching notes have a faint shimmer and their glow rises a little near the line. Effects are drawn under the notes, so they never cover a note or a key label (labels are on the keyboard, which the effects never touch).

**Themes are palettes now, not a colour filter over the field.** Each has a right-hand colour, a left-hand colour (they differ in lightness, at least 1.4 to 1 by contrast ratio, checked by `t74`), the gold-phrase colour, the landing line, and its own hit effect: Neon sparks, Ember embers drifting up, Emerald sparks, Gold glints, Ice glints that break apart, Sunset embers, Noir pale dust. Starting values as Stefan gave them, tuned where two hands were too close: Gold's left hand is `#e8962a` (was `#f2a93b`), Sunset is `#ffb3c8` / `#ff8a3d` (was `#ff8fb1` / `#ffb36b`, ratio 1.21). The backdrop is no longer tinted. Theme ids, how each is earned or bought, and the saved choice are unchanged. The picker is now seven small two-colour swatches at the top of the Arcade beside the XP chip; the chosen one is ringed; locked ones are dimmed with what earns them underneath (10 ★, 25 ★, FC, 400/600/800 XP) and tapping one says so.

**Effects setting** in Settings: Full, Light, Off. Kept on this device only (`koa_fx_v1`), not in the save. A device that asks for reduced motion starts at Off. If frames run slow (more than a third of 90 frames over 25 ms), effects step down for the rest of that run, Full to Light to Off. Sparks are drawn from images made once per colour, added together for glow, and capped (220 at Full, 70 at Light).

**Frame rate**, The Entertainer Expert (busiest song), bot playing, 20 s, headless Chromium at 1112 by 834: before 59.8 fps (draw 0.19 ms a frame), after 59.8 Neon / 59.7 Ember (draw 0.25 / 0.32 ms, at most 220 sparks). Says nothing about the iPad; that is what the step-down and the setting are for.

**Tested** (headless Chromium in the cloud): new `t74` (palettes and lightness, swatches and locks, the picked theme saved with its time, no filter in play, sparks, heat at 50, cooling after misses, grey misses, step-down, the setting and where it is kept, reduced motion), plus `t70 t33 t19 t72 t42 t63 t69 t71 t68 t64` and `t60` at iPad landscape, phone and Mac. Screenshots and short clips of a hit, a held note and a 50 streak in Neon and Ember were looked at.
**Not verified:** how it looks and runs on the iPad, whether the effects are too much or too little under real hands. Every size and count above is a guess to tune.

## 3 Dec: PR 3, the Learn rung and trouble spots

**Learn**, a new first rung on every Arcade song, his own files included. The ladder reads Learn, Easy, Medium, Left hand, Hard, Expert. Learn is wait mode: each note stops at the line until the right key is pressed. Tapping it offers three steps, right hand, left hand, both hands (a song with only one hand has one step); each opens when the one before is finished, and any opened step can be picked again. Stars count the keys right on the first press, not timing: 95% is five stars, 85% four, 70% three, 50% two, otherwise one (**guesses**). It pays 3 XP a star for a one-hand step and 5 for both hands, at most 25 a run (**a guess**, kept below what Easy pays). It is optional: Easy and every other rung are open whether Learn is played or not, and Learn stars are shown on the song but do not count toward tiers or themes (my call, so the slower practice mode cannot buy progress; easy to change).

**Saved as rung 5**, a new number; no existing rung or record was renumbered or changed meaning. The record holds `r`, `l`, `b` (best stars on each step) and `stars` (the both-hands step's, which lights the node). The merge already takes the larger of each number and keeps rungs it does not know; `t75` checks two devices' Learn records merge step by step either way round, and `t71` now includes rung 5 in its random saves. **The live version on `main` drops rungs it does not know when it merges**, so Learn records made in this version could be lost if a device still on the old page syncs. Once this is merged, every device loads the new page; until then the preview cannot sync, so nothing is at risk.

**Trouble spots.** After a timed rung, the results name the two or three bars missed most ("bars 3, 6 and 9: 4 missed, 4 missed, 1 missed") with a **Loop these bars** button. The loop plays just those bars back to back, not scored, starting at 60% of the rung's speed and 10% faster after each clean pass (every note hit), up to the rung's own speed; a pass that is not clean repeats at the same speed; a clean pass at full speed ends it (60% and 10% are **guesses**). Leaving with the X returns to the Arcade.

**Tested** (headless Chromium): new `t75` (the ladder on every song and an imported one, the step picker and how steps open, wait mode with each hand, stars from first presses with a deliberate wrong key every fourth note, XP, only rung 5 written, Learn stars not counted, the merge, trouble spots named after deliberately missed bars, the loop's bars, speed and climb to full speed), plus the earlier tests listed below.
**Not verified:** how wait mode feels with real hands, whether the star thresholds and loop speeds are right.

## 3 Dec: PR 4, the progress chart

Recording and playback were dropped at Stefan's say-so; this is the progress part only. Each finished run on an Arcade rung keeps that day's best accuracy (notes hit out of all notes; on Learn, keys right on the first press) as one small number on that rung's record: `days: { 'YYYY-MM-DD': percent }`. Days older than 60 are dropped when a run is saved. A run the crowd walked out of is not kept. The merge takes the better of each day and keeps the newest 60 days by date, so both devices keep the same ones (`mergeDays`, `t71` and `t76`). The song's details (About this piece, or Details on his own files) show a small chart of the last 60 days, one line per rung played, coloured from the page's own palette, with a key; a song never played shows none.

**Tested** (headless Chromium): new `t76` (today's best kept and not lowered by a worse run, an old day dropped and a recent one kept, the stored save, the chart and its key, no chart for an unplayed song, the merge day by day) and `t71` with progress days in its random saves.
**Not verified:** on the iPad; whether the chart reads well at a glance.

## 2 Dec, night: all four PRs merged; the redesign is live

- Stefan approved after playing the preview. PRs 1 to 4 were merged into `main` in order, each as its own merge commit: the redesign with the save-safety fixes, hit effects and theme palettes, the Learn rung and trouble-spot loop, the progress chart.
- **Undo point:** the live game as it was just before is kept as the branch `live-2026-12-02` (tags cannot be pushed from these sessions). To put it back: `git push --force origin live-2026-12-02:main`, then reload the game. The save format only gained fields, so a save made by the new version still loads in the old one; the old version drops the Learn rung's records when it syncs.
- Checked just before merging, on exactly what was merged: the automatic checks were green on all four PR heads; the checkers, the formatting check and the bundle's syntax check passed; `t64`, `t68`, `t69`, `t71`, `t72`, `t74`, `t75` and `t76` were run one at a time in headless Chromium and were clean. The merged tree is identical to PR 4's head apart from `preview/index.html`.
- Stefan should close and reopen the game on each device after the merge, so no old copy left open syncs and drops Learn results.
- `preview/index.html` on `main` is still PR 4's build; it is overwritten by the next preview.
- **After the merge, the automatic checks on `main` failed once, on `t72`, and the cause was the test, not the game.** It loads a save made on 2 Dec, plays a run and checks nothing in the save changed; it ran after midnight UTC, so the day streak correctly moved to 3 Dec. `t72` now accepts a date moving forward and a day streak restarting, and nothing else. Re-run here in headless Chromium: clean.

## 3 Dec: hits disintegrate the note (branch `fx-disintegrate`, in the preview, not merged)

Stefan, after playing the live game: the hit effect was "just a little poof"; he wants the whole light bar to disintegrate as it is played.
- **Short notes:** on a hit the whole bar flashes white-hot, then a white-hot edge runs up it from the bottom in about 420 ms and the bar crumbles into glowing square pieces as the edge passes, which float up and drift apart over about a second (`fxShatter`, `fxEdge` in `js/fx.js`; a new particle kind, `chip`). A Perfect breaks into every piece, a Good into about 60% of them.
- **Held notes:** a white-hot edge flickers where the note meets the line, and the note sheds pieces and sparks there the whole time it is held.
- **Bigger flare on a Perfect:** a taller column of light from the key and a flash that runs out along the line.
- Particle cap raised to 700 on Full and 180 on Light (was 220 and 70); the frame-rate watch still steps the effects down by itself on a slow device. Effects Off is unchanged.
- **Tested** (headless Chromium): `t74`, `t33`, `t19`, `t68` clean; frame rate on The Entertainer at Expert the same before and after here (about 65 a second), with up to 680 particles at once. `t70`'s keyboard-shape check failed once by 1.5 px and passed on the rerun; it fails the same way on `main`'s code in this sandbox, so it is not from this change.
- **Not verified:** the frame rate on the iPad, which is the real question with this many pieces; whether it is now too much.
- **Merged into `main` on 3 Dec** at Stefan's say-so, after he looked at it in the preview. Undo point: the branch `live-2026-12-03` is the live game as it was just before (`git push --force origin live-2026-12-03:main`). Still not verified: the frame rate on the iPad on a fast song.

## 3 Dec 2026: batch 1 (themes across the app, Arcade tidy-up, timing adjustment)

What changed, in his terms:

- **The theme now tints the whole app, subtly.** Picking a theme in the Arcade changes the accent colour of buttons, highlights, headings, the lit towns and road on the Journey, the stars, and lays a faint wash of the theme's colours over the pictures. Neon is the original look and sets nothing. Gold (his files, XP), green (done) and amber (streak) mean the same thing in every theme. Theme names now sit under the swatches. Code: the stylesheet's `--cyan`/`--violet` settings are renamed `--accent`/`--accent2` (with `-rgb`, `-soft`, `-deep`), every hard-coded cyan/violet in the stylesheet now uses them, `UI` in `core.js` is re-read by `uiRead()`, and `themeApply()` in `fx.js` (called from `palUse`) sets the overrides. Each theme in `THEMES` has a `ui` list of four colours (guesses, picked by eye). The theme is applied at start-up and after a cloud sync. No save change.
- **Arcade list:** the rung names (Learn, Easy, Medium, Left hand, Hard, Expert) are shown once in a sticky header at the top instead of under every circle on every row (narrow screens keep the old labels; each circle still has its name for screen readers). Tiers he has not opened are folded to their heading with "N songs, tap to look". A filter: All songs / Playable now / Your files (the last only when he has files). The filter is not saved.
- **Journey:** the floating card over the current town shows "Stop N" only; the name is already in the panel below.
- **Timing adjustment.** After each run with at least 20 notes from the keyboard, the game keeps that run's average early/late figure (last six runs). When the last five runs were all late (or all early) by 8 ms or more each, 15 ms or more on average, and steady (spread under 70 ms), the results screen offers "Adjust the timing" or "Not now" (not asked again for ten runs). The adjustment (capped at 200 ms) shifts how keyboard notes are judged; it does not touch the microphone's own allowance. Settings has a Timing row saying what is set, with Reset. Kept on this device only (`koa_keylag_v1`), not in the save, because it belongs to the screen and cable. All thresholds are guesses.
- Tests: new `t77` (themes, Arcade list, Journey card, timing adjustment end to end with keys pressed 50 ms late). `t74` checks the swatch names.

Tested in the headless browser in the cloud sandbox: t77, t74, t75, t70, t19, t33, t64, t68, t69, t71, t72 clean; t60 at phone and iPad sizes. Not verified on his iPad or with the keyboard: whether his setup is in fact steadily late, and how the themes look on his screen.

## 3 Dec 2026: batch 2 (diagnostics to the private save repo)

- **Diagnostics.** After each finished Journey or Arcade run the game keeps one line on the device (`koa_diag_v1`, last 30, not in the save, never merged): when, which part, length, frame rate, share of slow frames, effects level reached, number of notes and how many came from the keyboard, average early/late and its spread, and the timing adjustment in force. Warm-up runs are not recorded yet. With cloud save on, after each successful sync, a report goes to `diag/<device>.json` in his save repo: the problems list from Health, those run lines, the timing adjustment and its recent runs, the keyboard's name, browser, screen and window size, effects setting. Sent at most every six hours, or at once when a new problem was logged; only if the repo is private (checked each time); no token, repo name, notes or song names in it. The device id is random and kept on the device. The Health tab in Backstage says this. The preview never sends it (its wall refuses GitHub).
- Test: new `t78` against a simulated GitHub (a run adds a line; report contents; no token; six-hour limit; new problem sends at once; public repo refused). `t65`, `t68` clean.
- **Previews built by GitHub Actions: not done, by design.** It needs a change in the repo's Pages settings (Source: GitHub Actions), which is Stefan's to make. When he wants it: a workflow on push to `main` builds the bundle into `_site/`, the preview with `tools/preview.py` into `_site/preview/`, copies the static files, and deploys with `actions/deploy-pages`. Then `tools/publish-preview.sh` and the 4 MB per publish in history go away. Until then the current script stays.

Tested in the headless browser in the cloud sandbox only. Not verified: a real report from his iPad (it will appear after his next sync with cloud save on).

## 3 Dec 2026: batch 3 (the road to All of Me)

- **The road to All of Me**: a card at the top of Backstage's player card, and a chip on the menu ("All of Me · step N of 6: …") that opens it. Six steps, each worked out from what is already saved (no new saved field): region 1 stops cleared; the Warm-up chord drill's first progression (Em, C, G, D: the easy version's chords) climbed through all its steps; the All of Me slot owned; his file brought in (matched by the slot or the title, on this device); at least one star on each of the five rungs of it (the stars per rung are listed); three stars on Expert, then play and sing (not measured; the step says what to do). It says plainly that the road is the easy version in G he owns, and that the original (A flat) needs later regions. No new regions were built.
- Test: new `t79` (each step in turn; the chip opens the card; nothing stored). The stand-in for his file in the test is a bare record with only a title, no notes.

Tested in the headless browser in the cloud sandbox only.

## 3 Dec 2026: batch 4 (paying down tech debt)

- **Name clash check**: `tools/check-names.mjs` compiles all of `js/` as one script (V8 reports any let/const/class declared twice or clashing with a function), finds two top-level functions of one name (the later silently wins), top-level const/let named like a page fixture (`top`, `location`, ...), and a file in `js/` with no script tag. Runs in the automatic checks.
- **Fast tests**: `tools/fast/harness.mjs` loads the whole game into Node with a do-nothing page (nothing drawn, no timers); `tools/fast/test-fast.mjs` checks the plain rules in under a second: the save merge on 300 random pairs from t71's generator (order does not matter, self-merge changes nothing, never lowers stars or XP; it was checked to catch a deliberately broken merge), the timing adjustment rule, Journey and Learn stars, the imported-song difficulty rule against the built-in tiers (on average it agrees with the hand-set tiers), and the road. Runs first in the automatic checks.
- **`finish()` split** (menu.js, was 189 lines): a short dispatcher plus `noteCount`, `journeyAcc` (accuracy and stars, now tested), `finishTake`, `finishSilence`, `finishTrial`, `finishReps`, `finishStop`. Behaviour unchanged.
- Found by the fast tests: before the Journey's stop list is known, the road's first step counted as done (0 of 0). Fixed.
- Not done: splitting `draw`, `shLoop`, `songsSync`, `startGame` and the other long functions. Each touches drawing or sync, where a mechanical cut is riskier than it is worth without his eyes on the result; better done when that area next changes.

## 3 Dec 2026: fixing the hands of his own files

Asked for after he imported a one-track MIDI of a piece (no sheet music as MusicXML to be had).

- **A better first guess.** A file that does not say which hand plays what used to be split at middle C. The new choice "Both hands: follow each hand (best guess)" is now the default for one-line files (`hands()` in `import/koa-import.js`): it goes chord by chord, tries every way of cutting each chord into a left and a right part, and keeps the twelve cheapest histories, where a cut costs more for a hand jumping away from where it has been, a hand stretching past an octave (counting held notes), the left hand above the right, a note on the far side of middle C from its hand, and more than five notes in a hand. Weights tuned on the built-in Arcade scores whose hands are known: 89.6% of notes land in the written hand, against 74.3% for the middle-C split (a fast test checks this). Not tuned to any song. "Split by pitch" is still offered.
- **Fix the hands screen** (new `js/hands.js`), from "Fix the hands" in the details of any of his files: a piano roll of four bars (two on a phone), coloured by hand, with middle C dashed. Tap a note to move it to the other hand, drag across several to move them together; a white ring marks moved notes; Undo; Hear these bars (with a moving line); Guess all the hands again (asks first; undoable); Save writes the hands into his copy, which then syncs like a rename. Leaving with unsaved moves warns once. The page he was on is remembered per song (`koa_hands_page`, device only).
- Songs already imported keep their hands until he uses Guess again or fixes them by hand.
- Test: new `t80` (with Moonlight packed as if imported with a middle-C split: tap, drag, undo, guess again raising agreement with the written hands from 78% to 91%, hear, save, sync mark, phone layout). t64, t65, t19, t33, t68, t70, t71 clean.

Tested in the headless browser in the cloud sandbox only. Not tried with his imported file or on the iPad. How well the guess fits his piece is unknown (no score to check against): on his file it moves only a few dozen notes from the middle-C split; the rest is for his ears and the fix screen.

## 3 Dec 2026: World 1 (the Journey's regions become worlds; All of Me is World 1's final boss)

Stefan's plan: each Journey region is a world, cleared in turn; each world teaches its theory as now, has a mini-boss, and a final boss that is a piece of All of Me or Nuvole Bianche, so that by the last world he plays both. Only World 1 is built; nothing about the look changed.

- Region 1 is now **World 1** ("World 1 of 7", "World progress"). Ode to Joy is the **mini-boss** (title and tags).
- Two new stops at the end, made from **his own All of Me file** (`fromSong` in the lesson): `r1-14-aom-rh` (right hand) and `r1-15-final-aom` (**final boss**, both hands, three lives at full speed like every boss, double XP). The repo holds only their frame, with no notes (check-lessons fails if one ever carries notes). On his device `songStops()` fills them: eight bars from the first bar of his file that has notes, the file's key, time and speed, its pedal for the both-hands stop, and Learn notes worked out from the file (the key and its sharps or flats; the right hand's range and how many of its notes belong to the C, G or F position World 1 teaches; the left hand's range). No Feel part (check-learn allows that for these two only).
- Without his file the two stops stay shut and say to bring it in. The final boss opens when every core stop is cleared (heroic Ode and the two Für Elise stops stay optional) and the right-hand stop is cleared.
- Beating the final boss the first time: "World 1 clear!" on the results, and "World 1 clear · World 2 is next" on the map. World 2 is not built.
- The road to All of Me: its first step no longer counts the two All of Me stops (they need the file, its step 4).
- Test: new `t81` (with When the Saints packed as his file). t19, t22b, t13, t33, t67, t68 and the rest clean.

Not verified: how his actual All of Me file's first eight bars suit World 1 (I have not seen the file); whether eight bars is the right size (a guess). Headless browser only.
- Later the same evening: the current stop now skips the optional stops (heroic Ode, Für Elise) and leads to the All of Me stops and the final boss; they stay open to play any time. t81 checks it. t60 at iPad and phone sizes clean. Merged to main at Stefan's say-so.

## 4 Dec 2026: the five-finger drill counts both hands

Stefan's flag: after the right hand the drill showed "Done today" and the glow stayed on the right-hand button, with nothing on the left.

- Each hand is now marked for the day (bits 8 right and 16 left in `warm.days`, merged by OR like the others, so no merge change). The drill counts, with its 20 XP and its tick on the twelve-week sheet, once both hands are done.
- The highlighted button moves: right hand first, then left. A done hand gets a tick and a green edge; the row says "Right hand done · left hand next" in between, "Done today" after both. The results line says "Now the left hand" or "Both hands done".
- A day already counted under the old rule (one hand) shows both hands as done.
- t67 updated and checks the highlight moving. Headless browser only.

## 4 Dec 2026: the menu glow follows the day; where the XP went

- **Menu glow.** The Warm-up door used to glow all the time. Now it glows until today's three drills are done; then Journey and Arcade glow instead (the same highlight, `first` class, set in `renderToday`).
- **XP.** Stefan saw his XP drop from about 1,000 to 378 after unlocking one of his files. Checked the sums: the XP to spend is everything earned minus every purchase (shop items, themes, sounds, song slots, and each file unlocked by its price, 600 to 3,000 XP by difficulty); nothing else takes XP, and earned XP is merged by taking the larger side. An unlock of his file at the lowest price (600) explains the drop; I cannot see his save to confirm. Backstage's player card now has "Where your XP went": earned, spent, to spend, and each purchase with its price.
- Test: new `t82`. t42, t67, t60 (iPad) clean. Headless browser only.

## 5 Dec 2026: Listen in time with the falling notes

Stefan: in the Arcade previews (Listen), the sound came slightly after the notes reached the line.

- Cause: the listen mode started each note's sound only on the first frame after the note had arrived (up to one frame late), and the sound then still had the device's output delay to travel (32 ms reported in the test browser; on an iPad it varies, more over Bluetooth).
- Fix: in listen mode each note is now scheduled on the audio clock up to 0.12 s ahead, timed to the moment it reaches the line minus the output delay the browser reports (`outLag()`: `outputLatency`, else `baseLatency`). `tone()` and `stopTone()` take a start offset for this. The hit flash is unchanged.
- Not changed: the drum beat in listen mode and the guide tones in play mode still start on the frame; Bluetooth speakers or headphones add delay the browser may not report fully.
- Test: new `t83` (every note of a listen run is timed to its arrival). t33, t19, t70, t67 clean. Headless browser only; not heard on the iPad.

## 5 Dec 2026: wait mode glides instead of jumping

Stefan: in the Learn (wait) mode, a note played a little early made the music jump to it; it felt clunky.

- Cause: a right key pressed up to 0.6 beat before its note arrived set the music's position straight to that note in one frame.
- Fix: it now glides there (`G.glide`): most of the gap closes in about a tenth of a second, then the music carries on and waits for the next note as before. Applies wherever wait mode runs (Arcade Learn rung, Journey Learn runs).
- Test: new `t84` (largest single step a fifth of the gap, was all of it; reaches the note in about 0.2 s). t75, t19 clean. Headless browser only.
- t70's keyboard-edge check had failed now and then on GitHub (the keyboard's top edge 1 to 1.5 px off the landing line). Cause: it measured while the field was still in its short shake after the previous run ended. The test now measures the still layout. No game change.

## 6 Dec 2026: everything rhythmic on the audio clock; lesson 4's pulse and time signature

Stefan: in lesson 4 the highlighted beat was not on the tick; the pulse ticked on while he read; he did not understand the time signature; the check question "grouped in 3 or 4?" did not work. And: check nothing else is off the beat.

- **One rule for timing** (`audAt` in `sound-input.js`): every rhythmic sound is scheduled ahead on the audio clock, timed to when the picture reaches it, minus the output delay the browser reports. Each run keeps an anchor so evenly spaced beats stay exactly even (measured: 500.0 ms apart, every one), re-anchoring only on a drift over 30 ms. Applied to: the click and count-in, the drum beat (kick, snare, hats), the listen mode's notes, the guide tones in play. Before, each sounded on the first frame after its moment (up to a frame late plus the output delay, and a few ms uneven).
- **Learn pages' pulse** (lesson 4 and any page with a pulse): scheduled the same way from an anchor taken when it starts (measured 714.3 ms apart every time); the circles light as the click is heard. It no longer ticks on its own while he reads: "▶ Hear the pulse" plays four bars (eight on the page that asks him to tap along) and can be stopped; "Group in 4/3" demos play four bars.
- **Time signature picture** on "Those two numbers at the start": 4/4 and 3/4 side by side, the top number labelled "4 beats / in each bar", the bottom one with a drawn quarter note "= one beat", one bar of beats under each that lights in time when "▶ Hear 4/4" or "▶ Hear 3/4" is played.
- **The check's "3 or 4?" question**: its click never sounded (the beat circles were hidden in the check, and the clicks were only made while they were drawn); and a plain, accent-free pulse from an earlier page could carry over. Now it plays four bars with a strong ONE, circles showing.
- **Feel playback** (the two players): notes go to the audio clock a quarter second ahead from a 50 ms timer instead of one timer per note, so the phrasing is steady however busy the page is; Stop cuts within that quarter second.
- Not changed: the short sound effects (chimes), the Learn pages' note and chord demos (timers, 300 ms apart), the Fix the hands "Hear these bars" (timers).
- Tests: new `t85`; `t83` now passes on the anchored timing; `t40` and `t62` skip the two stops made from his file (they have no Feel phrase; these tests had broken with World 1, they are not in the automatic checks). Headless browser only; not heard on the iPad.

## 23 Dec 2026: streak, sound, and pictures in lesson 5

Stefan: the menu said "3-day streak" after a week away; "Sound is paused: tap here" did nothing and there was no sound until a refresh; in lesson 5 the keys lit before the sound; and the right side of a lesson page should picture what the left says, not show a still piano. (His photo showed AirPods connecting.)

- **Day streak**: the stored count was shown as it was until the next finished run. Every screen now shows `streakNow()`: it holds if he last played today or yesterday, or the day before that with the week's one free miss unused; otherwise 0. Days are counted on the calendar. The menu refreshes when he comes back to a game left open.
- **Sound**: `initAudio()` built a new audio engine at every door (Journey, Arcade, Warm-up, Backstage); iPads allow only a few. Now there is one. A dead one (not running, or its clock standing still) is replaced by a tap on the notice, or by a second tap anywhere, and each restart is written to the health log.
- **Lights and sound**: lesson demos and "Hear these bars" go through `playTimed()`: each key, wave, notehead or bar lights when its note is heard. Where the browser does not report the full output delay (iPads), 25 ms is added (a guess). New **Settings > Sound delay** (Test, minus, plus): a dot and a tick to line up; for Bluetooth earphones, whose delay may not be reported. Used by everything timed. On the device only (`koa_sndlag_v1`).
- **Lesson pictures** (`js/pictures.js`, `pic` on a page): lesson 5's four bare pages now have drawings: the tune in words and as a graph; no line, one line, the red F and yellow C lines beside a keyboard on its side; four, five and seven lines; the whole lesson on one staff. Buttons change the view; notes light as they sound. Noteheads on a page's staff light with their demo too. **35 pages in the other lessons are still bare** (no picture, staff, wave or keys to use).
- Tests: new `t86`, `t87`, `t88`, and streak rules in the fast tests. Headless browser only: the iPad's own audio behaviour and AirPods cannot be tested here.

## 23 Dec 2026, later: Aether 2.0, batch 1 (discovery; documents only, nothing in the game changed)

- Stefan's 2.0 brief is in `docs/AETHER_2_MASTER_BRIEF.md` (word for word, less one sentence about his work, since this repo is public). Beside it: roadmap, save architecture, QA log, product decisions, player feedback, and a one-page handoff that future sessions read first (`CLAUDE.md` says so).
- Found and reproduced on made-up data, **live today**: a song brought in while another is still syncing is lost; a save the browser cannot read is overwritten with an empty one; a refused write says nothing; putting the app away mid-run races the song on and fails it. Full lists in `docs/SAVE_ARCHITECTURE.md` and `docs/QA_LOG.md`. Not fixed here: batch 2.
- Not verified: anything on the iPad; his real save was not read.

## 23 Dec 2026 (later): World 1, longer plays, clearer lessons

At his request, across the whole world and not one stop:

- **Plays are longer and harder.** The core stops go from 8 bars to 24 or 32 (about 1 to 1½ minutes), built in rounds that get harder, most ending in a tune he knows (Hot Cross Buns, Mary Had a Little Lamb, Lightly Row, Jingle Bells, When the Saints Go Marching In). Tempos are up. The Pulse stop is now a 32-bar drum part with gaps, offbeats and a solo. The mini-boss plays the whole Ode twice, the second time with the left hand. The Heroic Ode is 32 bars with a rolling left hand. Für Elise is 30 bars (opening, opening, the brighter strain, opening); its short bridge back is slightly simplified. The two All of Me stops take sixteen bars of his file instead of eight. Lengths and speeds are guesses. Stars already earned are kept.
- **A soft band** (bass and chords) plays under the one-hand stops: `chords`, `band` and `high` in `tools/make-lessons.mjs` make the `guide` array the engine already played for sing-along files. It is never scored and is silent when the game listens through the microphone.
- **Lesson text**: paragraphs kept, with bullets, numbered steps, tables and one line to remember where they read more easily. A page's `t` is a list of blocks (string, `ul`, `ol`, `tb`, `key`), drawn by `pageHtml` in `js/journey.js` and checked by `check-learn`.
- **The right-hand side matches the page**: 39 new drawings in `js/pictures-w1.js`, many with sounds per view (`tunes`). Pages about particular keys keep the keyboard, with those keys marked.

Checked in a headless browser only. Not checked on the iPad, on the Alesis, or by ear: how hard the longer plays feel, and how loud the band is under real playing.

## 23 Dec 2026, latest: Aether 2.0, batch 2 (nothing gets lost, no run is unfair). On the branch and in the preview, not live

- **Songs lost during a sync** (live today): fixed. Arriving songs are joined into the library as it is at that moment; the same song edited on two devices keeps both versions; a sync cut off halfway carries on where it stopped and tries again by itself.
- **Damaged saves**: never taken for a new player, never written over. The text is kept aside, the game goes on from the last good copy and says so. A damaged save, here or in the cloud, is never sent or replaced.
- **Refused saves** show a warning that stays until it works. The menu and Settings tell apart: not saved, this device only, on its way, backed up, backup failed.
- **Full backup** (Settings, Backup): one file or text with progress, songs with corrected hands and speeds, and device settings; never the token. Restoring shows what is inside first, can add or replace, keeps the state before, and can be undone. Old backups still work.
- **Pause**: a button; by itself when the app is put away, the sound is cut, the keyboard is unplugged or the picture stalls. Resuming has a short run-up where nothing counts.
- **After a failed run**: practise the hard bars, slower, or carry on from there without a score, with one of them suggested from what went wrong. Practice never changes stars, scores or XP.
- **Lost notes on fast repeats** (live today): a slightly late press counted for the next note. Fixed. Stalls no longer cost notes. See `docs/QA_LOG.md`.
- **"Trouble spots" was invisible** on the Arcade results (live today), hidden behind the sky. Fixed.
- The "Stop" card on the map sits beside its own town. The Arcade's directions to cloud save are right.
- Removed: the empty star row on a run without stars; "Restore from text" as a single unguarded step.
- Tests: new `t90`, `t91`, `t92` and `tools/fast/test-save.mjs`; `t90` and `t91` fail on today's live game, as they should. `t66`'s outdated check repaired.
- **Not verified**: anything on the iPad (pausing in the MIDIWeb app, whether a backup file downloads there, sound returning after sleep), the real GitHub, his real save. Guesses: run-up length, 75% practice speed, retry times, when each suggestion is made.

## 29 Dec 2026: the nine save findings fixed (batch 2 branch, held, not live)

- A second restore keeps the fullest earlier state as well as the last one, each with its own button. A second reset never hides the bigger save; the button says how much XP it brings back.
- Bringing in the same file again keeps corrected hands and speed. A different piece under the same file name becomes a new song.
- When the device is full, copies the game can make again give way before his progress does.
- A backup file is noted only once he says it arrived. The menu says when a song is still waiting to be backed up.
- A correction this device could not store is fetched back from the cloud, not overwritten there. The same song corrected on two devices keeps both.
- The game open twice joins what the other page stored, songs and removals included.
- New: `docs/TECH_DEBT.md`. Simulated browser and made-up data only.

## 29 Dec 2026: fingers on every Arcade song, and notes that sounded late

Stefan: Blinding Lights was hard because the Arcade did not say which finger goes where; some notes sounded late; keep the rest as it is. Built on `main` alone: nothing of batch 2 or 3 is in it, and nothing in his save changes.

- **Suggested fingers** (`js/fingers.js`) on every note of every Arcade song, built-in and his own files, on every rung, in Learn, and in the bars of a trouble-spot loop; also on the World 1 stops made from his own file. Worked out when a song is first played, never stored. Each hand is taken over the whole song: comfortable spans, passing the thumb, the thumb on black keys, one finger on two keys running. An easier rung with fewer notes gets its own fingers. Fingers a score already has are kept.
- **Where he sees them**: on the falling notes (very short ones too), on the next key to play (new, in the Journey as well), on the hand card before a song, which says they are a suggestion, and on the sheet music.
- **How good they are**: all 13,827 notes of the 22 built-in songs have one, chords never cross fingers. Against the fingers written by hand in the World 1 lessons it agrees on 88%, but its few free numbers were also set with those lessons, so that is not an independent test. G and F major scales come out as taught; C major differs in where the thumb passes. The span table is from published research (Parncutt and others, 1997). No printed fingering of a real piece was compared, and no pianist has looked.
- **Late notes, three causes found and fixed.** (1) The recordings of the low strings start with soft hammer noise, so bass notes spoke 10 to 18 ms after they were due and high ones 3 to 6; all now speak at 3. (2) When the picture stuttered for more than 120 ms, the game's own notes (Listen, and the sung line or band under a song) were sent too late: 23 of 166, up to 83 ms, on a processor slowed six times; now 250 ms ahead, 0 of 166. (3) A key repeated quickly and pressed a little late was counted for the next note, and a press during a stutter was judged by the old picture; both fixed (the same rules as in batch 2). Also: a repeated note could start with a small jump in loudness.
- The next key was not lit in Learn when a piece starts on its very first beat. Fixed.
- **The first click of the count-in** came about 40 ms late, or not at all (live today, found by `t85`): the run began exactly on it, and sound needs a moment to get out. The run now starts just before it.
- Checks: `t95` new, 14 new fast checks. Headless browser only. **Not heard on the iPad or through AirPods, whose own delay the game can only correct with Settings, Sound delay.** Which delay he noticed is not known.

## 30 Dec 2026: songs that sound like the real piece, and a clean-up (batch 2 branch, held, not live)

Stefan: Blinding Lights is the first song he wants to play, but it, Interstellar and Loki do not feel like the real ones; check all songs; fix the tech debt; make sure everything works. He heard the late notes on the iPad's own speaker, not on AirPods.

- **The reader of his files got the music wrong in ways that depend on the file.** Found by reading the code and with made-up scores; his own files are not here, so which of these applied to which song is not known. Second endings longer than one bar played the wrong bars; "D.S.", "D.C.", "To Coda" and "Fine" were ignored; only the first speed in the file was used, for the whole piece; loudness marks and hairpins in MusicXML and the pedal in MIDI files were dropped; parts for transposing instruments were at the wrong pitch. All are followed now. The song's own speed is the one it spends most beats at. Both hands follow speed changes when he plays Easy, Left hand, Hard, Medium and Expert too; Learn and the bar loop stay steady.
- **Listen played every song at one loudness and without the pedal**, though the game had both. It now uses the song's loudness, lets the top note of a chord lead, and lets notes ring while the pedal is down. How much chords and weak beats step back are guesses.
- **Songs he brought in before must be brought in once more**: the game stores the notes, not the file. The Arcade names them at the top. A second reading keeps scores, unlocks and names, his corrected hands (matched bar by bar if the order of bars changed) and a speed he set himself.
- **The 22 built-in songs**: note data checked by script: no note out of range, none without length, no faulty silences. One fault: in Frere Jacques both hands are written on the same key four times, so four notes could not be hit. One press now counts for both hands, in every song.
- **Six smaller save faults fixed** (from the P2 list in `docs/SAVE_REVIEW_BATCH2.md`): an unreadable song list is never written over; the spare copy of the save is refreshed every ten minutes of play; choices, undos and resets hold when a clock is wrong; damaged song libraries are the last copies given up; Fix the hands writes only the notes he moved; a file's name no longer reaches the diagnostics.
- "Solo piano" ran into "Details" on his song cards. Fixed.
- Stored: `rv` (which reader) and `tm` (speed changes) on an imported song. Nothing new in the save.
- Tests: `t96`; 12 checks in `check-import`, 5 in `test-fast`, 8 in `test-save`.
- **Not built**: grace notes are still left out; the drum track and other instruments of a band file are not played; swing and rolled chords. **Not verified**: his files, the iPad, how it sounds to an ear.

## 30 Dec 2026, later: Studio, starred songs, the Arcade in order (batch 2 branch, held, not live)

Stefan: a mode to practise a few bars of any song on a loop, choosing hands and speed while playing; star songs so they go to the top; the Arcade should run easy to hard; Clair de Lune feels wrong, check that everything has both hands; another pass on the finger numbers.

- **Studio**, a fourth door on the menu (`js/studio.js`). Any song, built-in or his own, none locked, no score, no XP. A picture of the whole song with its bars; tap or drag to choose them, or 1, 2, 4, 8 bars, or a part (the game's own split into fours or eights, same letter for nearly the same notes). Right, left or both hands, 20 to 120% speed. The bars go round without a break until he stops. Beside him while he plays, and while paused: speed slider, hands, the bars before and after, and how the last round went. Optional: the game softly plays what he leaves out; a bar of rest before each round. The set-up of each song is remembered on the device (`koa_studio_v1`, in the full backup). A round with half the notes or more counts for the day streak, nothing else.
- **Listen on built-in songs played the Easy version**: right hand only, slow, cut short, sometimes in another key. That is why Clair de Lune felt wrong. It now plays the whole piece, both hands, at its own speed, without click or drums. A drum kit also played under the classical scores; those now get a soft click. His own files and the arrangements keep the beat setting. Listen now also works on songs in a tier that is not open yet.
- **Clair de Lune's notes** were compared with the published score: they match, both hands. It is the first 26 bars, not the whole piece, as its card says. The suggested pedal blurred two harmonies together in bars 5 to 8 and in other pieces; it now also changes where the bass moves inside a bar (`tools/make-arcade.mjs`).
- **The other 16 real scores were compared with their sources**: same notes, apart from held notes struck again in Moonlight and three extra notes in one bar of the Liszt. Both hands are there in all 22.
- **His own files cannot be checked from here.** The game now says on the card when a hand is missing or nearly empty.
- **Order**: every tier runs from easy to hard, his files and the built-in songs together, by the same measure. A built-in song may have moved to an earlier tier, never a later one. Level 1 is now called "Very easy" ("Gentle" came after "Medium" and read wrong).
- **Starred songs** at the top of the Arcade and of Studio. In the save as `fav`: { id: { on, at } }, last tap wins.
- **Finger numbers, second pass**: compared with 3,183 fingers printed in 50 public-domain scores. Before: the same finger 56%, within one finger 89%. Now 58% and 89%. Scales of two octaves were wrong (another pattern in the second octave) and now follow the scale books: 21 of 22 checked exactly, the last a common alternative. Retuning every number was tried and thrown away: no better on pieces it had not seen. Known difference: on fast repeated keys printed scores change fingers, the game keeps one.
- **A small timing fault, also in the live game**: after a stutter, a press within 50 ms of the last picture was measured from that picture, so the early or late number could be up to 50 ms wrong (the note still counted). The limit is now 20 ms, just over one picture. Found by `t91`, which had failed on it now and then.
- Tests: `t97` new; 14 fast checks, 3 save checks; `t71` merges stars.
- **Not verified**: the iPad, the keyboard, his files, an ear. **Guesses**: when two parts count as the same, half a round for the streak, what "nearly empty" means.

## 30 Dec 2026, evening: batch 2 and everything since is live; the common chords (preview)

**Live, with his yes** ("push the prod. Just don't fuck up any of the saves"): everything in the sections above marked held. `main` 0bb5172; the version before is the branch `live-2026-12-30`. Before the push, the merged version passed the save tests, the ten findings of the save review, a save made in the live game on 2 Dec, and `t73` (the old live game and this one syncing through one simulated repo, 20 checks). After it, all 45 files on the site were compared with the tested ones: the same.

**On the branch, in the preview, not live:** the chords.

- The Warm-up's chord drill now starts with **the big four** (C, G, Am, F). Five sets to choose from by name, instead of a button that stepped through three: the big four, a three-chord song (C, F, G), the big four starting on the minor, the big four in G, All of Me. Each set keeps its own step, as before.
- **Chord cards** (`js/chords.js`): a small window with the chord's keys on a keyboard, right-hand fingers, the root in gold; what it is, how to count it out, why another note can be at the bottom, and its job in the key (home, away, pulls home, home but sad). Hear it, one note at a time, or as its major or minor twin. He plays it on the piano and the card says so. A chord he has not met opens its card before the drill; each can be opened again from the Warm-up.
- In the drill: the chord's name and job over the notes, and finger numbers for both hands (there were none).
- Stored: `warm.progAt` (when he chose the set, newest wins) and `warm.seen` (cards read), both merged; checked in `test-fast`, `t71`, `t67`.
- Removed: the "Other chords" button.
- **Not built**: chords named in his songs. **Not verified**: the iPad, the keyboard, whether the words land. **Guess**: a chord counts as played if its three notes come within a second and a half.

## 30 Dec 2026, night: chords named in every song, and better graphics (live, at his word, without a preview)

Stefan: "chords in your own songs ... By heart, nah, you can leave it for now. And then better graphics." The chord warm-up of the section above went live first (`main` 4ffe658).

**Chords in his songs**

- While any song plays (Arcade, Listen, Studio, practice), a small box under the score names the chord that is sounding, says what it does (home, away, pulls home, home but sad, a surprise) and which one comes next. A tap pauses and opens the card for it, with this song's other chords beside it.
- Studio lists the chords of the chosen bars. The Warm-up's chord drill has "From a song...": the four chords in a row that song uses most, in its own key, with fingers.
- `js/harmony.js` works them out from the notes, each time, stores nothing. Major, minor and diminished only: a seventh or suspended chord is named by its nearest plain one. Checked: all 56 bars of the five arrangements whose chords are written down; Bach's Prelude in C, Chopin's Prelude in A and Gymnopedie No. 1 against the usual reading. **It is the game's own reading and will sometimes be wrong**, most of all where only a melody sounds. Two rungs of one very easy tune cannot be placed and show no box. Not checked on his files.
- Stored: `warm.song` (which song the drill uses; follows the newest choice, `progAt`), merged; `test-fast`, `t71`.

**Graphics** (`js/air.js`)

- Play screen: northern lights that take their colour from the chord and grow with his hits; the lake below mirrors them, and each hit throws its light on the water. Never as bright as a note. Light and Off in Settings, Effects, are obeyed.
- Journey map: a new road, so that no two towns, numbers or panels touch, whichever stop is the current one (checked by `test-fast` for all fifteen). "You are here" beside the number, instead of a card that floated over another town. Stars, drifting mist, now and then a shooting star, a light walking the road to where he is.
- Menu: light behind the piano slowly changing colour, dust in it.
- Small print is larger everywhere (12px at least, on a screen the size of the iPad).

- `t83`'s limit for the timing measurement is wider: GitHub's slow machines measured up to 25 ms on code that had passed. The fault it guards against would show at -32 ms.
- Tests: `t98` new, 12 fast checks. Headless browser only. **Not verified**: how smooth it is on the iPad (one picture of the sky takes about 3 ms here), the keyboard, his files. **Guesses**: the colours for the chords, how bright the sky is.

## 30 Dec 2026, late: two hands, step by step; a scan of the whole game (preview, not live)

Stefan: "I'm really struggling with the both hands thing." Is right, left, then together the wrong way to learn? Then: build it, step back, scan the game, keep it fun and not overwhelming.

**What the research says** (read 30 Dec; no good study of complete beginners at a piano was found): two hands together is a skill of its own, which training one hand at a time does not build (a Leuven study, read in summary only); one hand alone still helps as a supplement (Hayashi and Nozaki 2016, arm movements); what predicts playing well the next day is few mistakes while practising, not time or repeats (Duke, Simmons and Cash 2009, 17 advanced pianists). So: small pieces, both hands early and slowly, each hand alone only briefly.

**Built: Studio, "Two hands, step by step"** (`js/studio.js`)

- Takes the bars he chose one at a time: right hand, left hand, both hands with the left playing only its first note of the bar (left out when the left hand has only one thing to play), both hands. Then that bar joined to the one before. At the end all the bars.
- One hand alone moves on after one clean round. Both hands begin 20 points under the speed he set and gain 10 with every clean round until they reach it, then move on. A poor round takes 5 off. A bar's rest between rounds. The arrows beside the bar number go a step back or on; the speed can still be changed by hand.
- Where he had got to is kept on the device with Studio's other set-up, not in the save.
- A round is now judged as soon as its last note has passed, not a bar later.
- **From his iPad (first report from real hardware): the bars, speed and hands box was in the way of the notes.** It is now folded into one button under the song's name, like the buttons on the left; a tap opens it, and it is always open while paused. It also has a row to play one bar more or fewer without leaving.
- **Guesses**: clean is 90% of the notes, poor is under 60%, the 20, 10 and 5 points.
- Tests: `t97` plays it through with a bot (clean rounds, missed rounds, the arrows, Start again); 5 fast checks. Headless browser only.

**The scan**

- Broken by the recent builds: nothing found. 25 browser tests and the Node checks are clean; eight screens opened with no error.
- Removed: three functions nothing called (`stars5`, `shrineOpen`, `lvDots`). The list of open problems in `QA_LOG.md` brought up to date (map overlaps and small print are fixed).
- Counted on an iPad-sized screen, things to press and words in view: menu 5 and 80; map 17 and 49; **Arcade 57 and 371**; Studio set-up 30 and 119; Warm-up 15 and 310; Settings 11 and 201; playing 4 and 30.
- The Journey's first six stops are right hand only; the left hand arrives at stop 7, hands together at stop 8 of 15.
- The Learn rung goes through a whole song with one hand before the other is touched, against what the research says.
- Still open: G5 (a press judged by the last picture, up to 17 ms off), G3 and G4 (stars), L1 and L2 (long lessons, pages without pictures); long functions (`draw`, `startGame`, `renderArcade`, `songsSync`); nothing verified on the iPad.
- Proposed, not built: see `docs/DEVELOPMENT_HANDOFF.md`, Next.

## 30 Dec 2026, later still: the step-by-step mode is live; a lag at the start of songs, found and fixed

- Live at `main` b4c3e4b (his approval of the exact push): Studio's two hands step by step, the folded controls, bars added while playing. The copy before it: `live-2026-12-30d`.
- **He reported from the iPad: "a weird lag at the beginning now", and once the iPad would not connect to the keyboard.**
- The lag was the new sky. Measured in a headless browser with the processor slowed six times: in the first seconds of a song the sky took about three quarters of all drawing time; slow pictures went from 11 to 33 in four seconds, and the menu from 60 to 48 pictures a second. Now the sky is drawn at half the size, ten times a second (it drifts slowly), from a copy and not onto itself; the map and menu lights are drawn at half size. After: 15 slow pictures, the menu at 60 again, the sky's cost down by four fifths. It looks the same in screenshots.
- The keyboard: the connection code is the same as in the morning's version (one added line, which only matters while a chord card is open). No cause found in the game. **Not reproduced; cannot be from here.** If it happens again: Settings shows whether the game sees the keyboard.
- His order for what comes next: calm the Arcade, the left hand earlier in the Journey, fix the press timing.
- **Not verified**: that the lag is gone on the iPad itself.

## 30 Dec 2026, last: the calmer Arcade, the left hand earlier, each press by its own time

At his word: "work on everything else and just run it to completion".

- **Arcade.** One line a song; a tap opens its six rungs (and closes the other); a dot for each rung done shows on the closed line. The first playable song is open when the screen first appears, so the rungs are seen without a hint. The row of rung names at the top is gone (the names are on the open song). The seven colour themes moved to Settings as "Colours". Removed: `#arcThemes` from the Arcade's header, `.rungHead`. On his locked files the Unlock button is inside the opened line.
- **Journey.** Stop 3 ends with eight bars for the left hand alone (the opening, mirrored); stops 5 and 6 end with eight bars of both hands, the left holding two long notes a bar. Forty bars each, not thirty-two. The order of stops is unchanged: moving the left-hand stop itself would have put theory lesson 7 before lessons 5 and 6, which it builds on. **Guesses:** which stops, eight bars, two long notes a bar. Stars already earned on those stops stay; the pieces are longer if he replays them.
- **Timing.** Every press is judged by the time the key went down, not by the last picture drawn (it was up to 17 ms out, and only corrected after a stutter of over 20 ms). G5 closed.
- Tests changed for the new Arcade: `t66`, `t74`, `t77`, `t64`, `t65`, `t68`, `t75`; `t95` has a check for the timing rule.
- **Not verified**: anything on the iPad. The left-hand bars have not been played by a person.
