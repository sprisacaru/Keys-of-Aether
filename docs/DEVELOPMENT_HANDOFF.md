# Handoff

Keep this under a page. Updated 23 Dec 2026.

- **Phase / batch:** 0, batch 1 (discovery) done. Nothing in the game changed.
- **Branch:** `claude/modest-turing-ltrpp8`, from `main` at 355f148. Documents only. Live game: `main`. The published preview is older than `main`.
- **Save protection:** real save never touched. Three ways to lose data confirmed on made-up data and **live today**: S1 (song import during a sync), S2 (damaged save overwritten), S3 (failed write is silent). See `SAVE_ARCHITECTURE.md`.
- **Tests:** see the baseline in `QA_LOG.md`.
- **Waiting for his answer:** the proposals in `PRODUCT_DECISIONS.md`. Only All of Me's price and open practice are needed, and only by batch 3.
- **Specialist package:** not needed for batch 2.

## Next: batch 2, "Nothing gets lost, no run is unfair"

Where to look: `songsSync` and `myStore` in `js/songs.js`; the load, `persist`, `syncSnapKeep` in `js/save.js`; Backup and Reset at the end of `js/journey-map.js`; `hfSave` in `js/hands.js`; `frame` in `js/engine.js`; `initMidi` in `js/sound-input.js`; `troubleShow`, `arcFinish` in `js/arcade.js`; `tools/fast/harness.mjs` for quick tests of save rules.

Continuation prompt:

> Continue Keys of Aether with batch 2 from docs/DEVELOPMENT_HANDOFF.md. For each of S1 to S6, S9, G1, G2, G6, G7, G8 and J2: write a test that fails on today's game, then fix it. Build the full backup and restore described in docs/SAVE_ARCHITECTURE.md, without the token, and prove a round trip into an empty browser. Work on a branch, use one agent, run the full test baseline, then publish a preview and stop. Do not merge to main. Update the handoff, roadmap, QA log and STATUS.md.
