# QA log

Bugs and test results. "Tried" means reproduced in a simulated browser or in Node on 23 Dec 2026, on `main` at 355f148. Save and sync problems (S1 to S9) are in `SAVE_ARCHITECTURE.md` and not repeated here.

## Open

| # | Problem | Evidence | Severity | Fix in batch |
|---|---|---|---|---|
| G1 | Putting the app away mid-run lets the song race on. A 15 s gap took a run from 2 missed notes to 20 of 32 and failed it. Cause: `frame()` adds the whole gap to the song's position. There is no pause at all | Tried | High | 2 |
| G2 | A failed run offers only Play again and Back to Arcade. Trouble spots are hidden exactly then | Tried | High | 2 |
| G3 | Stars punish spread-out misses hard. With the game's own sums, without overdrive: every note hit but all "Good" = 3 stars; 95% hit, misses spread out = 2; 90% = 1; 80% = 1. Hard only speeds up at 3 stars | Calculated | Medium | 5 |
| G4 | Holding notes does not affect stars, only bonus points | By reading | Low | 5 |
| G5 | A key press is judged from the last drawn frame, not from the time the keyboard sent it: up to a frame of error, more if frames drop | By reading | Medium | 5 |
| G6 | Keyboard unplugged mid-run: the run carries on and misses pile up | By reading | Medium | 2 |
| G7 | The Arcade says cloud save is "on the Journey map". It is in Settings | Tried | Low | 2 |
| G8 | Lesson 1 tells him to use the microphone or tap; he plays over a cable | Tried | Low | 2 |
| J1 | Map: stop 3 hides stop 4's badge; stops 7 to 9 and 11 to 14 overlap | Tried | Medium | 8 |
| J2 | Map: the "Stop 1" card floats above stop 5 | Tried | Medium | 2 |
| J3 | Small text on the menu and map (see `design/DESIGN.md`) | Tried | Medium | 2, 8 |
| L1 | Long reading before the first thing to do on the keys: lesson 4, 975 words; 5, 1,154; 7, 815; 8, 895; 10, 955 | Counted | Medium | 6 |
| L2 | About 35 lesson pages have no picture or demonstration | Counted 23 Dec, `STATUS.md` | Medium | 6 |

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

## Test baseline, 23 Dec 2026

`main` at 355f148, headless Chromium in the cloud sandbox, three tests at a time.

- Checkers, name check, fast tests, formatting, bundle and syntax: all pass. GitHub's own checks on this commit: green.
- Browser tests: 47 runs clean, including the preview wall (`t68`), merge (`t71`), old save (`t72`) and `t60` at four sizes. `t73` ran with the same build on both sides, so it says nothing about mixed versions this time.
- `t66`: **outdated check.** It expects rung names under each circle; they moved to a header on 3 Dec. Every song still starts and plays on every rung. Update it in batch 2.
- `t32`: clean, but it plays 22 songs three times and takes over 15 minutes in one piece. Split into four it passes: 63 of 66 runs a full combo, the other three one note short (the bot, with four browsers running at once).
- No missing dependencies. No page errors.

## Never tested here

The iPad, the MIDIWeb Browser app, the Alesis and its pedal, AirPods delay, the microphone, his real save and songs, the real GitHub, Safari's own behaviour, frame rate on the iPad.

**A ten-minute check on the iPad, when he has a moment:** (1) Menu shows "Backed up" with a time. (2) Settings, Sound delay, Test: dot and tick together, on the speaker and on AirPods. (3) One Expert run with Effects on Full: smooth or not. (4) Hold the pedal and release a key: the note carries on. (5) Leave the app during a song and come back.
