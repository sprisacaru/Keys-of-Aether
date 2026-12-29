# Product decisions

Only decisions that shape later work. Day-to-day history is in `STATUS.md`.

## Standing (from Stefan)

| Decision | When | Note |
|---|---|---|
| No framework, no build system | 1 Dec | Plain scripts, one shared scope |
| All of Me is World 1's final boss, from his own file; later worlds end on it or Nuvole Bianche | 3 Dec | Kept by the 2.0 brief |
| Journey never waits for you: miss it and it is gone | 24 Nov | Learn in the Arcade is the exception. Practice in Repertoire will need waiting too |
| No song artwork, no song search | 1 Dec (`design/DESIGN.md`) | The 2.0 brief now asks for both: **he should confirm the change** |
| Code cannot paint scenery; pictures come from him | 1 Dec | Decides how the Journey art and venues can be made |
| Lessons in a witty professor's voice | 24 Nov | Already matches section 8 of the brief |

## Decided by Stefan on 23 Dec 2026

| # | Decision | What it means for the work | Built? |
|---|---|---|---|
| 1 | **All of Me is free and open from the start** | Set its price to 0. XP to spend is worked out from what he owns times today's prices, so whatever he paid comes back by itself, once, on every device. Keep ownership, records and a note that it was bought and refunded | **Yes, on the batch 3 branch** |
| 2 | **Learn, Loop and Listen are open on every song**, also in locked tiers | Only the scored rungs stay gated | **Yes, on the batch 3 branch** |
| 3 | **Practice and learning are never locked behind XP** | Competition, achievements, looks and special challenges may be | Batch 3 on |
| 4 | **Playing on his own comes before the Journey and Arcade makeovers** | The makeovers keep their full ambition in the roadmap | Order changed |
| 5 | **Chords in World 2**, and perhaps a first informal meeting in World 1 | | Batches 6 and 9 |
| 6 | **Four states he sees**, not eight: Learning, Hands together, By heart, Kept | Finer results and recall dates are kept underneath where useful | Batches 3, 4 |
| 7 | **One help dial**, with finer switches only if needed | Help fades as he gets better | Batch 3 |
| 8 | **Fingering suggestions for imported songs** | From neighbouring notes, hand movement, repeated patterns and context. He can correct them. Always called a suggestion, never the right answer | Batch 5b |
| 9 | **Singing is optional, for later** | The first aim is playing on his own and understanding theory. This replaces "play and sing" as the headline | - |
| 10 | **Review the scoring** | Keep apart: learning, right notes, timing, musical playing, competition. Personal bests and achievements stay. Sums in `QA_LOG.md`; nothing changed yet | Batch 5 |
| 11 | **Keep the real theory** | Spread explanations around things to try, with optional deeper pages. Do not cut it to make it short | Batch 6 |

## How each part should be judged (Stefan, 23 Dec 2026; for the scoring batch, 5)

> Journey should measure musical development. Arcade should measure competitive rhythm-game performance. Repertoire should measure independent musical ability. These experiences should share underlying performance data but may require different evaluation rules.

The finding that 95% of the notes can earn anything from one star to four (`QA_LOG.md`) shows why it matters. Batch 3 built only the third kind, for By heart, and changed nothing in Journey or Arcade scoring.

## Made in batch 3 (his to change)

- **The first piece is Ode to Joy**, not a longer one. It is 16 bars of which about nine are new. Its form can be heard (a question, an answer, a detour, the answer again), the left hand has two places, and it can be finished in days. The skill being taught is how to memorise; the piece should not be the hard part.
- **By heart is a fourth door on the menu.** It is where the game ends for each piece, so it is not hidden inside the Arcade.
- **One recommended step at a time.** Everything else is behind a tap on a phrase.
- A phrase that repeats an earlier one skips the steps it does not need.
- A slip moves him one step back towards more help, with nothing taken away. The furthest state reached is always kept on record.
- By heart gives **no XP and no stars**. What it gives is the state.
- **Kept** needs a passed performance at least 7 days after he last touched the piece, before any practice that day.
- **A performance passes** with 90% of the notes, at least 70% of each phrase, no silence longer than 4 seconds beyond the music, at most one restart, at most two short pick-ups, and roughly the right rhythm at any speed. **All guesses**, listed as `HJ` in `js/heart.js`, to be set again after he has really played.
- After By heart the piece is asked for again when 1, 3, 7, 21 and 60 days have passed. Late is fine. (Guess.)
- The road to All of Me now ends with playing it from memory without the game. Stars on Expert no longer finish it.

## Made in batch 2 (his to change)

- Coming back from a pause has a run-up of three beats, at least two seconds. Nothing in it counts. In practice the game plays it softly; in a scored run it is silent. (Guess.)
- After a failed run the game marks one suggestion: the hard bars if 60% of the misses sit in four bars or fewer; once more if he was nearly there; otherwise slower, at 75%. (Guesses.)
- Practice runs give no stars, XP or records.
- A repeated key played up to 90 ms late counts for the note it was meant for, not the next one.
- The full backup is a file he keeps; no extra dated copies are written to his private repo.

## Made in batch 1

- Documents sit in `docs/`. `design/DESIGN.md` stays the design system instead of a second file that would drift from it.
- One sentence about his work was left out of the committed brief because the repository is public.
- Bugs found in this batch were recorded and reproduced, not fixed: the brief limits this batch to discovery.

## 29 Dec 2026

- **The piece he practises and will play by heart is Nuvole Bianche** by Ludovico Einaudi, from his own file, not All of Me.
- **Hold bigger changes.** Small fixes may go live if he can go back; batches 2 and 3 wait for his word.
- Finger numbers belong on every Arcade song, as suggestions.
