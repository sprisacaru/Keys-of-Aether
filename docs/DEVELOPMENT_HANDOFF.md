# Handoff

Keep this short. Updated 30 Dec 2026.

- **Phase / batch:** batch 2 ("nothing gets lost, no run is unfair") is built and in the preview. **Not merged, not live.** It changes what is stored on the device, so it needs his yes.
- **Branch:** `claude/modest-turing-ltrpp8`, which contains `main` at 900bffd. Live game: `main`.
- **Save protection:** his real save and private repo were never touched. S1 to S6 and S9 are fixed on the branch and **still live problems in the game he plays today**. See `SAVE_ARCHITECTURE.md`.
- **Tests:** baseline in `QA_LOG.md`. Everything was run in a simulated browser. Nothing on the iPad.
- **Decisions:** his eleven of 23 Dec are in `PRODUCT_DECISIONS.md`. Numbers 1 to 3 (All of Me free, Learn, Loop and Listen open everywhere) are decided but **not built**: they open batch 3.
- **Independent save review:** done, `SAVE_REVIEW_BATCH2.md`. The nine P1 are fixed (29 Dec) and checked on every push by `node tools/fast/review-batch2.mjs`. He asked on 29 Dec to hold bigger changes: **merge only when he says so.** Where things stand overall: `TECH_DEBT.md`.
- **30 Dec, same branch:** imported songs are read properly (endings, jumps, speed changes, loudness, pedal) and Listen plays all of it; six smaller save faults fixed. He must bring his files in once more. His first song is now **Blinding Lights**, then Nuvole Bianche. Batch 3 does not contain this yet.
- **30 Dec, later, same branch:** Studio (loop chosen bars of any song), starred songs, the Arcade from easy to hard, Listen plays whole pieces, better scale fingers. Batch 3 must be brought up to date with this before it goes on.
- **Batch 3** is on its own branch, `claude/batch3-by-heart`, built on this one.

## His checklist: iPad and piano (preview, about 15 minutes)

The preview starts from a copy of his progress and cannot change the real one. It cannot reach the cloud, so syncing is not tested there.

1. Play a song. Press the pause button. Resume: is the run-up long enough, and do sound and notes fit together?
2. In a song, go to the Home Screen for ten seconds and come back. It should be paused, with nothing missed.
3. In a song, lock the iPad and unlock it. The same. Is the sound back after Resume?
4. In a song, unplug the keyboard cable, plug it back in, Resume. Do the keys work?
5. With AirPods, take one out during a song.
6. Fail a song on purpose in one place. Does the advice name the right bars? Try all three buttons.
7. A song with fast repeated notes (Entertainer): does the scoring feel fair?
8. Settings, Backup, "Save a backup file". **Does a file arrive, and where?** If not: Copy as text, paste into Notes.
9. In the preview only: paste that text back, "Check what I pasted", and see that the counts are right.

## Next: batch 3, "By heart: first slice"

Where to look: `SHOP`, `spent`, `wallet` and the tier locks in `js/arcade.js` and `js/songs.js`; `startLearn` and the loop in `js/arcade.js`; `pracStart` in `js/practice.js`; `startGame`, `frame`, `draw` in `js/engine.js`; `mergeSaves` for anything new that is stored.

Continuation prompt:

> Continue Keys of Aether with batch 3 from docs/DEVELOPMENT_HANDOFF.md, "By heart: first slice". First build decisions 1 to 3 in docs/PRODUCT_DECISIONS.md: All of Me free from the start, with whatever was spent on it given back once and never twice, ownership and records kept; Learn, Loop and Listen open on every song. Then take one built-in piece in sections on one help dial that fades (all help, keys only, first note only, nothing), and a performance with nothing on the screen that is judged only afterwards. The judging must allow for stretched time, a slip and a restart. Show the four states: Learning, Hands together, By heart, Kept. New saved data gets a merge rule, goes into the full backup, and has tests before anything else uses it. One agent, no broad investigations. Work on a branch, run the test baseline, publish a preview, update the documents and stop. Do not merge to main, and do not touch my real save or my private save repo.
