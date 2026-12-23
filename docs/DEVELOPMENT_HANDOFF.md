# Handoff

Keep this short. Updated 23 Dec 2026.

- **Live:** `main`. Nothing from batch 2 or 3 is live.
- **Batch 2** ("nothing gets lost, no run is unfair"): branch `claude/modest-turing-ltrpp8`, preview at `/preview/`. Independent save review done: **safe after specific fixes** (`SAVE_REVIEW_BATCH2.md`, nine P1). Do not merge before they are fixed or he decides otherwise.
- **Batch 3** ("By heart: first slice"): branch `claude/batch3-by-heart`, built on batch 2, its own preview at `/preview-b3/`. Not merged. It carries the same nine open findings, because it shares that code.
- **His real save and private repo were never touched.**
- **Tests:** baseline in `QA_LOG.md`. Everything ran in a simulated browser. Nothing on the iPad, nothing with the Alesis.
- **Guesses to set from his playing:** `HJ`, `HEART_GAPS` and `HEART_KEEP` in `js/heart.js`.

## How By heart is put together

- `js/heart.js`: the rules, no screens. A study (phrases and notes), the steps with less and less help, the record and its merge, the four states, the next step, the judging of a performance.
- `js/heart-play.js`: the screens, the playing, the report.
- `learn/heart-ode.js`: everything written about Ode to Joy: phrases, ideas, joins, question. **Another piece needs only a file like this**; the notes come from the Arcade song, so his own file can be used without a note of it in the repo.

## His checklist: By heart at the piano (batch 3 preview, about 15 minutes)

1. Open By heart, press Show me, and follow the marked button for ten minutes. Is it always clear what to do next?
2. "Hear it, then play it back": does your turn start at a comfortable moment?
3. Move the help from Full to None in the middle of a phrase. Is None a fair test, or too sudden?
4. Play two wrong keys on purpose with no help. One key should light, once.
5. Perform the piece at your own speed, with one wrong note and one breath. It should pass.
6. Perform it again and stop for ten seconds in the middle. It should say where, and not pass.
7. Read the report. Is anything in it wrong or unfair? **That is what sets the thresholds.**
8. Come back tomorrow and perform it before anything else.
9. Then play it on any piano, without the iPad.

Batch 2's own checklist (pause, AirPods, backup file) is in `SAVE_REVIEW_BATCH2.md`, at the end.

## Next: first the nine save fixes, then batch 4, "By heart: All of Me"

Continuation prompt for the fixes:

> Fix the nine P1 findings in docs/SAVE_REVIEW_BATCH2.md on claude/modest-turing-ltrpp8. Each fix turns its line in tools/fast/review-batch2.mjs from OPEN to fixed and moves that case into test-save.mjs. No redesign. Run the test baseline, publish the preview, merge the result into claude/batch3-by-heart, update the documents and stop. Do not merge to main.

Continuation prompt for batch 4:

> Continue Keys of Aether with batch 4 from docs/AETHER_2_ROADMAP.md, "By heart: All of Me", on a branch from claude/batch3-by-heart. First read docs/PLAYER_FEEDBACK.md and set the By heart thresholds from what he reported. Then let By heart take his own imported file: the game proposes phrases and repeats from the notes, he can correct them, and the ideas come from the song's own chords, left-hand patterns and form. No note or word of his file in the repo. Run the test baseline, publish the preview, update the documents and stop. Do not merge to main.
