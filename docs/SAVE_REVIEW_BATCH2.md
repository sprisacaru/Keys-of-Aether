# Independent save review, batch 2

23 Dec 2026, code at 582b8bc. Two independent reviewers: one on storing, moving and getting data back, one on syncing and keeping the preview apart. No third was needed. Made-up data and simulated repos only. Nothing ran on the iPad, in the MIDIWeb app or in Safari.

**29 Dec 2026: all nine P1 are fixed on the branch, and `review-batch2.mjs` now runs in the automatic checks. The P2 are open. What follows is the review as it was written.**

**Recommendation: safe after specific fixes.** Batch 2 protects the save better than the live game does, and nothing found makes a normal day of playing lose progress. But three of the new safety nets have holes (1, 4 and 5), and the older problems below sit in the same few functions.

Severity: P0 credible risk of permanent loss, P1 significant reliability or recovery issue, P2 improvement.

## P0: none

This rests on his cloud save being on. GitHub then keeps every version that was ever sent, so what 1, 2, 3, 7 and 8 overwrite can be dug out of its history. **With cloud save off, or before the work was sent, 1, 3 and 9 lose it for good, and should be read as P0.**

## P1

All nine were reproduced twice: by a reviewer, and again by `node tools/fast/review-batch2.mjs`, which prints OPEN or fixed for each.

| # | What happens | New in batch 2? | Fix |
|---|---|---|---|
| 1 | Restore the wrong file, then restore another: "Undo the last restore" goes back to the wrong file. The only copy of the real state was written over (`backup.js`, `bkApply`) | **New** | Never write over a copy younger than 14 days that holds more; keep two |
| 2 | After two resets no button leads back to the big save, and three syncs then drop the kept copy. S9 was listed as fixed; the copy is kept but cannot be reached | In both | A reset never replaces the kept copy with a smaller save; the list shows each copy with its own button |
| 3 | Bringing in a file whose name is already in the library replaces that song and its corrected hands and speed, here and in the cloud. The message does not say so (`arcade.js`, `impMany`) | In both | Same notes: carry the corrections over. Different notes: add it as a new version |
| 4 | On a nearly full device the safety copies take the last room, and new progress is refused sooner: after 49 saves instead of 249 in the test | **New** | When a write is refused, drop spare copies, oldest first, and try again |
| 5 | "Last backup made here" is noted even when no file arrived | **New** | Say "started", and ask "Did the file arrive?" before noting it |
| 6 | The menu says "Backed up" while a song or correction is still waiting or was refused | In both | Say "Progress backed up, 1 song waiting" |
| 7 | The device is full and refuses a correction, but the cloud takes it. After reopening, the old version is sent back over the corrected one | In both | If the note of the last agreement is newer than the song here, download instead of sending |
| 8 | The same song corrected on both devices: in the common order one correction disappears. The document claimed both are kept | In both | An incoming version that differs and was never agreed here is added as "edited here", whichever is newer |
| 9 | The game open in two tabs or windows: the older page writes its old state over the newer progress (S8, listed as low) | In both | Listen for the other page's writes and join them, or stop and say so |

## P2

- A song list that fails to read once is taken as empty (the save is protected against this, the songs are not).
- A failed attempt to keep a copy can erase the earlier undo copies, and a failed "Undo the last restore" loses the copy it came from.
- The last good copy is refreshed only when the game opens, and not after a Replace.
- With cloud save on, undoing a restore, or a Replace with an older backup, does not stick for songs. A song restored on a new device goes again if the cloud has it as removed.
- Adding a backup can leave a removed song's better record hidden under its old id, and count both towards the tier stars.
- A backup says "complete" while leaving out a song list that could not be read. An empty entry in a backup's song list stops the check without a message.
- A "not being saved" bar can stay up after a restore that was put back correctly.
- The fifth kept damaged text pushes out the oldest, even if that one is his song library.
- "Backup failed, will try again": after a refused write (500, 502, 503, 429, 409) no retry is planned until the next change or return to the game.
- Device clocks that disagree can undo a correction or an "undo". Dates should never go below the one they replace.
- A song removed on one device and corrected on the other disappears with its correction.
- Fix the hands, open during a sync, writes back every hand, not only the ones he moved.
- Switching cloud save on or off during a running sync gives a wrong message.
- The name of a file that failed to import reaches the diagnostics file in his private repo. By reading only.
- In the preview, corrections in a very large song library last only until it is closed.

## Cleared, with evidence

| What | Evidence |
|---|---|
| A damaged or cut-short save: kept to the letter, the game goes on from the good copy, nothing is written over if there is no room | Test run |
| The page closed at any write of a restore | Test run at each write, both ways: it always loads, and Undo works |
| Export, empty browser, restore: identical, with corrected hands and speeds | Test run |
| One reset, sync, undo, sync; a restore after a reset | Test run |
| Older saves, the 2 Dec 2026 save, and going new, live, new | Test run: no field changed |
| Imports, removals and corrections during a sync, each song edited on one device | 1,000 random runs with lost answers, errors and pages closed: nothing lost |
| The live game and batch 2 sharing one repo | `t73` with the real live version on one side, and 150 random mixed runs |
| The token and the repo's name | In no backup, diagnostics file or log |
| The preview's wall, with everything batch 2 added | `t68` and a separate run in five states of storage: no real byte changed, no request left |

## Not covered

The iPad and MIDIWeb: how much they store, whether a write survives the app being killed, the share sheet, lasting storage. GitHub's real behaviour. How big his real library is, and so how close he is to 4.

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
