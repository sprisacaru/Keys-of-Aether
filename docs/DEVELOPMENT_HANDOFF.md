# Handoff

Keep this short. Updated 30 Dec 2026.

- **Live since 30 Dec 2026** (`main` at 0bb5172, his yes): batch 2 (saves, pause, backup), songs read properly, Studio, starred songs, the Arcade's new order, better finger numbers. The version before it is the branch `live-2026-12-30`; to go back, restore its files on `main` (never the save).
- **Live, 30 Dec, evening:** the chord cards in the Warm-up; then chords named in every song and the better graphics (last section of `STATUS.md`). He asked for these to go straight to live, without a preview. Copies of the versions before: `live-2026-12-30b`, `live-2026-12-30c`.
- **Branch:** `claude/modest-turing-ltrpp8`, which contains `main`.
- **Save protection:** his real save and private repo were never touched. The new version's first sync with his real save has not been seen by us: ask him whether everything is there.
- **Tests:** baseline in `QA_LOG.md`. Everything was run in a simulated browser. Nothing on the iPad.
- **Decisions:** his eleven of 23 Dec are in `PRODUCT_DECISIONS.md`. Numbers 1 to 3 (All of Me free, Learn, Loop and Listen open everywhere) are decided but **not built**: they open batch 3.
- **Independent save review:** done, `SAVE_REVIEW_BATCH2.md`. The nine P1 are fixed (29 Dec) and checked on every push by `node tools/fast/review-batch2.mjs`. **Merge only when he says so.** Where things stand overall: `TECH_DEBT.md`.
- **30 Dec, live:** imported songs are read properly (endings, jumps, speed changes, loudness, pedal) and Listen plays all of it; six smaller save faults fixed. He must bring his files in once more. His first song is now **Blinding Lights**, then Nuvole Bianche. Batch 3 does not contain this yet.
- **30 Dec, live:** Studio (loop chosen bars of any song), starred songs, the Arcade from easy to hard, Listen plays whole pieces, better scale fingers. Batch 3 must be brought up to date with this before it goes on.
- **Batch 3** (By heart) is on its own branch, `claude/batch3-by-heart`. **Parked at his word, 30 Dec ("leave it for now"). Do not start it unless he asks.**

## His checklist: iPad and piano (about 15 minutes)

All of it is live. Number 9 is for the preview only, which cannot change his real progress.

1. Play a song. Press the pause button. Resume: is the run-up long enough, and do sound and notes fit together?
2. In a song, go to the Home Screen for ten seconds and come back. It should be paused, with nothing missed.
3. In a song, lock the iPad and unlock it. The same. Is the sound back after Resume?
4. In a song, unplug the keyboard cable, plug it back in, Resume. Do the keys work?
5. With AirPods, take one out during a song.
6. Fail a song on purpose in one place. Does the advice name the right bars? Try all three buttons.
7. A song with fast repeated notes (Entertainer): does the scoring feel fair?
8. Settings, Backup, "Save a backup file". **Does a file arrive, and where?** If not: Copy as text, paste into Notes.
9. In the preview only: paste that text back, "Check what I pasted", and see that the counts are right.

## Next

Live since 30 Dec, late: Studio's "Two hands, step by step", the folded controls. **His order for what is next (30 Dec): 1 calm the Arcade, 3 the left hand earlier, 4 the press timing.** Number 2 was not chosen.

From the scan of 30 Dec (full list at the end of `STATUS.md`), proposed to him, none agreed yet, in this order:

1. **A calmer Arcade.** It shows 57 things to press and 371 words on one screen. One line per song; the six rungs appear when a song is tapped; colour themes move to Settings.
2. **One way to learn a song.** The Learn rung takes the whole song right hand, then left, then both. Point it at the step-by-step path instead, and have one "Continue" on the menu that goes to where he left off in the song he starred.
3. **Left hand earlier in the Journey.** Stops 1 to 6 are right hand only; hands together first appears at stop 8.
4. Judge each press by its own time (G5): up to 17 ms of error today.

His ear and hands first: do the chord names in Blinding Lights look right, is the sky pleasant, is it smooth on the iPad, does step by step help. By heart stays parked.

## Batch 3, "By heart: first slice"

Where to look: `SHOP`, `spent`, `wallet` and the tier locks in `js/arcade.js` and `js/songs.js`; `startLearn` and the loop in `js/arcade.js`; `pracStart` in `js/practice.js`; `startGame`, `frame`, `draw` in `js/engine.js`; `mergeSaves` for anything new that is stored.

Continuation prompt:

> Continue Keys of Aether with batch 3 from docs/DEVELOPMENT_HANDOFF.md, "By heart: first slice". First build decisions 1 to 3 in docs/PRODUCT_DECISIONS.md: All of Me free from the start, with whatever was spent on it given back once and never twice, ownership and records kept; Learn, Loop and Listen open on every song. Then take one built-in piece in sections on one help dial that fades (all help, keys only, first note only, nothing), and a performance with nothing on the screen that is judged only afterwards. The judging must allow for stretched time, a slip and a restart. Show the four states: Learning, Hands together, By heart, Kept. New saved data gets a merge rule, goes into the full backup, and has tests before anything else uses it. One agent, no broad investigations. Work on a branch, run the test baseline, publish a preview, update the documents and stop. Do not merge to main, and do not touch my real save or my private save repo.
