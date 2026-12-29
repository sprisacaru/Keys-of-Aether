# QA log

Bugs and test results. "Tried" means reproduced in a simulated browser or in Node on 23 Dec 2026, on `main` at 355f148. Save and sync problems (S1 to S9) are in `SAVE_ARCHITECTURE.md` and not repeated here.

## Independent save review of batch 2

Done 23 Dec 2026: `SAVE_REVIEW_BATCH2.md`. No P0 with cloud save on, nine P1, fifteen P2. **Safe after specific fixes.** All nine P1 were fixed on 29 Dec; `node tools/fast/review-batch2.mjs` checks them on every push. See also `TECH_DEBT.md`.

## Open

| # | Problem | Evidence | Severity | Fix in batch |
|---|---|---|---|---|
| G3 | Stars punish spread-out misses hard. Sums below | Calculated | Medium | 5 |
| G4 | Holding notes does not affect stars, only bonus points | By reading | Low | 5 |
| G5 | A key press is judged from the last drawn frame, not from the time the keyboard sent it: up to a frame of error, more if frames drop | By reading | Medium | 5 |
| J1 | Map: stop 3 hides stop 4's badge; stops 7 to 9 and 11 to 14 overlap | Tried | Medium | 8 |
| J3 | Small text on the menu and map (see `design/DESIGN.md`) | Tried | Medium | 2, 8 |
| L1 | Long reading before the first thing to do on the keys: lesson 4, 975 words; 5, 1,154; 7, 815; 8, 895; 10, 955 | Counted | Medium | 6 |
| L2 | About 35 lesson pages have no picture or demonstration | Counted 23 Dec, `STATUS.md` | Medium | 6 |

## Fixed in batch 2 (on the branch; S1 to S6 and S9 are in `SAVE_ARCHITECTURE.md`)

| # | What |
|---|---|
| G1 | Putting the app away mid-run raced the song on. Now it pauses; tested with a 4 s freeze: no note lost, full combo still possible |
| G2 | A failed run offered nothing. Now: practise the bars, slower, carry on from there, again, back |
| G6 | Keyboard unplugged mid-run: now pauses |
| G7 | The Arcade said cloud save is "on the Journey map" |
| G8 | Lesson 1 told him to use the microphone or tap (fixed by the rewritten World 1 lessons) |
| J2 | The "Stop N" card floated above another town; now it sits beside its own |
| G9 | **Found in batch 2, live today:** "Trouble spots" on the Arcade results screen was drawn behind the sky and could not be seen, so "Loop these bars" was hidden |
| G10 | **Found in batch 2, live today:** a key repeated quickly and pressed a little late counted for the next note, so the first was lost (see below) |

## Three runs in 66 one note short: what it was

Batch 1 blamed the busy test machine. That was only part of it. Each miss was logged with the length of the last picture gaps and whether the bot had pressed the key:

- **8 misses in 44 runs, and the key had been pressed every time.** So it was not a skipped press.
- **6 of the 8 had no stall near them.** All 8 were in fast repeats of one key. **Cause: a rule in the scoring.** A press went to the nearest note of that key. When the next repeat is close, a press a little late is nearer to it than to the note it was meant for; that note then counts as missed. This can happen to a person too, in five built-in songs and in imported ones.
- **2 of the 8 came with a stall of 250 ms.** A forced 330 ms stall showed the second cause: if the picture is drawn before the waiting key press is handled, the note is already marked as missed.

Fixes: a note already due, up to 90 ms late, keeps its press; after a stall, a press is judged by when the key went down, and notes are not marked as missed until waiting presses have been handled. Evidence: 

| Same bot, same load, songs at 4 times speed | Live build | New build |
|---|---|---|
| 44 runs over all songs | 3 notes lost | 1 lost |
| William Tell and Ode, 8 runs, 584 notes | 8 lost: each pressed 28 to 43 ms late with the same key due again 52 ms later | 0 lost |
| Same, pressing at the true moment and not when the picture shows it | 0 | 0 |
| Forced 330 ms stall, picture drawn first | on-time press counted as missed, plus an extra key | counted as on time |

The one left was caught by overloading the machine: the bot, which sees the music only when a picture is drawn, pressed 125 ms late, exactly on the next repeat 125 ms away. No rule can tell which note that was meant for, and it needs 4 times speed and a choking machine. A bot pressing at the true moment lost none of 1,204 notes. **Status: causes found and fixed in the simulated browser; not confirmed on the iPad.**


Small everyday lag between pressing and judging (G5) is a separate matter, still open.

## How stars are worked out today (G3)

Arcade: a perfect hit is 100, a good one 70, times a multiplier that climbs to 4 after 30 notes in a row and falls to 1 at every miss. Stars compare the total with a run with no misses: 40, 60, 80, 95%. So **a miss costs mostly the 30 notes after it.** Without overdrive:

| Notes right | 200 notes, misses spread out | 200 notes, misses together | 60 notes, spread out |
|---|---|---|---|
| 100% perfect | 5 stars | 5 | 5 |
| 100%, all "good" | 3 | 3 | 3 |
| 98% | 3 | 4 | 3 |
| 95% | **1** | **4** | 2 |
| 90% | 1 | 4 | 1 |
| 80% | 1 | 3 | 1 |

(Batch 1 said 95% gives 2 stars; that holds for short pieces. In long ones it is 1.) The number is a measure of streaks, not of learning. The same 95% earns 1 star or 4. Longer pieces are harsher: with a miss every 20 notes the multiplier never passes 2, while the perfect run it is compared with stays at 4 for nearly all of a long piece. Overdrive softens it a little.

Proposal for batch 5, not built: leave score, streaks and personal bests exactly as they are, as the competition. Beside them show notes right, timing, and holding and dynamics as their own marks; let learning states and the 3-star gate on Hard use notes right, not the streak score. Stars already won never drop.

## The brief's fifteen suspicions (section 15)

| # | Verdict |
|---|---|
| 1 World 1 depends on his file | **Partly confirmed.** Everything to the mini-boss clears without it, but the final boss and "World 1 clear" need it. No built-in stand-in |
| 2 Lesson 1 slow to start | **Confirmed, and worse later.** Lesson 1 asks for a key within 300 words; lesson 5 after 1,154 |
| 3 Failed runs | **Confirmed** (G2) |
| 4 Displaced labels | **Confirmed** (J2) |
| 5 Crowded map | **Confirmed** (J1) |
| 6 Countdown over notes | **Likely.** It sits at a fixed spot the notes fall through. Not caught in a picture; Für Elise's count-in was clear |
| 7 Outdated directions | **Confirmed** (G7, G8) |
| 8 Small text | **Confirmed** (J3). How it reads from the bench needs the iPad |
| 9 Bare lesson pages | **Confirmed** (L2). Lesson 5 done |
| 10 Arcade looks like a table | **Fair**, by design (his approved screen). Changing it is his call |
| 11 Hidden features | **Confirmed:** Fix the hands and the progress charts sit behind folded details |
| 12 Towns look alike | **Confirmed.** Same few building shapes, two colours |
| 13 Stars against real progress | **Confirmed mismatch** (G3) |
| 14 Duration and timing | **Partly.** Timing windows are fixed (90 and 190 ms) at every tempo; length never counts (G4) |
| 15 Rewarding poor habits | **Risk.** Three stars are possible with every note late or cut short, and nothing rewards playing without looking |

## Found and fixed while building batch 3

| What | How it showed |
|---|---|
| The first key at the very start of a piece was never lit in Learn (**live today**) | By heart's "keys only" step |
| "Get lost on purpose" pushed him back again and again and could not be finished | `t93` hung |
| `t91`'s stall check froze the page 43 to 60 ms before a note, and the rule it tests starts at 50 ms, so the frame's timing decided the result. Test corrected; the game's rule is unchanged (see G5) | Failed on one of two identical builds |
| A damaged save being repaired at start-up would have stopped the game opening, because the By heart merge was not loaded yet | `test-save.mjs`; the Node harness now loads the files one by one, as the page does |

## Test baseline, batch 3, 23 Dec 2026

- Checkers, formatting, names, bundle, syntax: clean. `test-fast` 40, `test-save` 65, `test-heart` 62 checks: clean.
- **Browser tests: clean**, on the automatic GitHub run and by hand here, including both previews' walls (`t68`), the merge (`t71`), a save from the live game (`t72`), this version and the live version sharing one simulated repo (`t73`), By heart start to finish (`t93`), open access and the refund (`t94`), and every screen at four sizes (`t60`).
- `t89` (every World 1 stop with its band, 18 minutes) was not run again for batch 3. Two lines of the play loop it uses did change; `t19` and `t81` play Journey stops and are clean.
- Everything in headless Chromium with a bot. Nothing on the iPad or with the Alesis.

## Test baseline, batch 2, 23 Dec 2026

Headless Chromium in the cloud sandbox, three tests at a time. Build: the branch, with `main` at 900bffd merged in.

- Checkers, names, formatting, bundle and syntax: pass. Fast tests: 40 checks. Save protection in Node: 65 checks.
- **Browser tests: every one in `tools/tests` clean**, including the preview wall (`t68`), merge (`t71`), a save from the live game (`t72`), the live version and this one sharing one simulated repo (`t73`), every World 1 stop (`t89`), all 22 songs three ways (`t32`) and `t60` at four sizes.
- Two needed their checks brought up to date, not the game: `t66` (rung names moved to a header on 3 Dec) and `t68` (it expected no sync notes in the preview; the preview now writes its own empty ones. The test now plants real ones and proves they are never seen).
- `t90` and `t91` were also run on the live build, where they fail as they should. `t92` was not: what it presses does not exist there.
- Not covered by a browser test: S6 (Fix the hands during a sync) and S9 (resetting twice).

## Test baseline, batch 1, 23 Dec 2026

`main` at 355f148, headless Chromium in the cloud sandbox, three tests at a time.

- Checkers, name check, fast tests, formatting, bundle and syntax: all pass. GitHub's own checks on this commit: green.
- Browser tests: 47 runs clean, including the preview wall (`t68`), merge (`t71`), old save (`t72`) and `t60` at four sizes. `t73` ran with the same build on both sides, so it says nothing about mixed versions this time.
- `t66`: **outdated check.** It expects rung names under each circle; they moved to a header on 3 Dec. Every song still starts and plays on every rung. Updated in batch 2.
- `t32`: clean, but it plays 22 songs three times and takes over 15 minutes in one piece. Split into four it passes: 63 of 66 runs a full combo, the other three one note short (the bot, with four browsers running at once).
- No missing dependencies. No page errors.

## Never tested here

The iPad, the MIDIWeb Browser app, the Alesis and its pedal, AirPods delay, the microphone, his real save and songs, the real GitHub, Safari's own behaviour, frame rate on the iPad.

**A ten-minute check on the iPad, when he has a moment:** (1) Menu shows "Backed up" with a time. (2) Settings, Sound delay, Test: dot and tick together, on the speaker and on AirPods. (3) One Expert run with Effects on Full: smooth or not. (4) Hold the pedal and release a key: the note carries on. (5) Leave the app during a song and come back. The longer list for batch 2 is in the handoff.
