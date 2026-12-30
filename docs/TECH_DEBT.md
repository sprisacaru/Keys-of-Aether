# Tech debt: what could break, and what to do first

**Update, 30 Dec 2026: batch 2 is live, so the right-hand column below is now the live game.** Code debt number 1 is down to two lines of work: live, and batch 3, which must be brought up to date before it goes on.

29 Dec 2026, at Stefan's request: "make sure everything plays right, make sure everything syncs right before I push a bunch of changes". Covers the live game, batch 2 (held) and batch 3 (held). Everything was run in a simulated browser; nothing on the iPad.

## Does everything play right?

| Checked | Result |
|---|---|
| Late notes | Three causes found and fixed in `claude/arcade-fingers`: slow-speaking bass recordings, notes sent too late when the picture stutters, a late press on a repeated key given to the next note. See `STATUS.md`, 29 Dec |
| Every built-in song, every rung | `t66` and `t32` play them all |
| Not known | Which delay he noticed: the game's own sound, AirPods, or a stuttering picture. The game can only correct AirPods by hand (Settings, Sound delay) |

## Does everything sync right?

| | Live game | Batch 2 (held) |
|---|---|---|
| Two devices, one after the other | Right | Right |
| Same song's hands corrected on two devices | One correction can vanish | Both kept |
| The game open in two tabs or windows | The older one can overwrite newer progress and songs | Joined |
| A file brought in again under the same name | Replaces his corrected hands | Corrections kept |
| Damaged save, full device | Can start from zero or fail silently | Kept aside, said on screen, spare copies give way |
| A full backup with his songs | None | Yes |

The nine P1 of `SAVE_REVIEW_BATCH2.md` are fixed on the branch, with one more found on the way (songs removed in a second window). `tools/fast/review-batch2.mjs` runs in the automatic checks. **The biggest debt is that this is not live:** each week on the old save code carries the risks in the left column. Until then: cloud save on, one tab, correct hands on one device at a time.

## The code

| # | Debt | Risk | Do |
|---|---|---|---|
| 1 | Three lines of work (live, batch 2, batch 3) that all touch `engine.js`, `save.js`, `arcade.js` | Every change is made two or three times | Try batch 2 on the iPad, put it live, then batch 3. No batch 4 before that |
| 2 | Nothing is confirmed on the iPad with the Alesis | Tests prove the rules, not the feel | The 15-minute checklist in `DEVELOPMENT_HANDOFF.md` |
| 3 | Nine smaller save findings (P2); six were fixed on 30 Dec | Low each; "removed on one device, corrected on the other" still loses the correction | One small batch after batch 2 is live |
| 4 | A press is judged by the last picture drawn (G5) | Up to a frame of error, 8 to 17 ms | Judge every press by its own time; the code for it is already there, used only in a stutter |
| 5 | Long functions: `draw`, `startGame`, `renderArcade`, `songsSync` | Slow to change safely | Split one only when a batch works in it. No rewrite |
| 6 | All files share one set of names; load order matters | A clash is a blank game | Guarded by `check-names` and `check-syntax`. Leave it |
| 7 | Each preview adds about 5 MB to the live branch | The repo grows; the game does not | Publish previews from an Actions workflow. Needs a Pages setting only he can change |
| 8 | Unused free-play engine code | None | Remove with batch 5 |

Not debt: no framework and no build system is his decision, and it works.
