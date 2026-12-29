# Handoff

Keep this short. Updated 29 Dec 2026.

- **Live:** `main`, with suggested fingers in the Arcade and the late-note fixes (29 Dec). Nothing from batch 2 or 3 is live. **He likes the game as it is and asked to hold bigger changes: nothing more goes live until he says so.**
- **The piece he practises is Nuvole Bianche** (Ludovico Einaudi, his own file), no longer All of Me. Not built yet: the road, the free slot and the boss pieces still say All of Me.
- **What could break, and in what order to fix it:** `TECH_DEBT.md`.
- **Batch 2** ("nothing gets lost, no run is unfair"): branch `claude/modest-turing-ltrpp8`, preview at `/preview/`. Independent save review done; its nine P1 are fixed and checked on every push (`review-batch2.mjs`).
- **Batch 3** ("By heart: first slice"): branch `claude/batch3-by-heart`, built on batch 2, its own preview at `/preview-b3/`. Not merged.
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

## Next: his iPad test of batch 2, then batch 4, "By heart: Nuvole Bianche"

Batch 4 starts only after batch 2 is live, or he says otherwise.

> Continue Keys of Aether with batch 4 from docs/AETHER_2_ROADMAP.md, "By heart: Nuvole Bianche", on a branch from claude/batch3-by-heart. First read docs/PLAYER_FEEDBACK.md and set the By heart thresholds from what he reported. Then let By heart take his own imported file: the game proposes phrases and repeats from the notes, he can correct them, and the ideas come from the piece's own chords, left-hand patterns and form. Make Nuvole Bianche the free piece and the end of the road, and keep whatever he has earned on All of Me. No note of his file in the repo. Run the test baseline, publish the preview, update the documents and stop. Do not merge to main.
