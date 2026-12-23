# Save architecture

Written 23 Dec 2026 from the code, and updated the same day for batch 2. Update it with any change to what is stored. His real save was not read: everything here comes from the code and made-up saves.

## Where things live

Everything is in the browser's `localStorage`. There is no IndexedDB, no session storage, no offline cache. He plays through the MIDIWeb Browser app on the iPad (Safari has no Web MIDI), so on the iPad the storage belongs to **that app**: deleting the app deletes it.

| Key | Holds | In `save.json` (cloud) | In the live game's "Backup save" text |
|---|---|---|---|
| `koa_save_v1` | The save: XP, stats, stops, lessons read, Arcade records with ghost and 60 days of progress, warm-up, streak, setlist, purchases, choices | yes, except `micLag`, `echo`, `beat` | yes |
| `koa_songs_v1` | His imported songs, with hands and speeds he corrected | no: one file each, `songs/<id>.json`, only if the repo is private | **no** |
| `koa_songs_gone` | Ids of songs he removed | `songs/_gone.json` | no |
| `koa_songs_sha` | Which cloud copy this device last agreed with | no | no |
| `koa_cloud_v1` | Save repo name and token. A secret: never export it | no | no |
| `koa_save_before_sync` | Last three saves from before a cloud merge changed something | no | no |
| `koa_save_before_reset` | The save from before the last reset (one copy) | no | no |
| `koa_keylag_v1`, `koa_sndlag_v1`, `koa_fx_v1`, `koa_hands_page` | Timing adjustment, sound delay, effects level, page in Fix the hands | no | no |
| `koa_diag_v1`, `koa_errlog` | Run lines and problems for diagnostics | `diag/<device>.json`, private repo only | no |

Recordings ("Your take") are held in memory and are gone when the page closes. They have never been saved.

## How the save syncs

`cloudSync()`: read `save.json`, `mergeSaves(this device, cloud)`, store, write back only if different. A clash with another device retries once. Rules of the merge:

- Numbers take the larger; flags stay if either side has them; choices go to the newest (`prefAt`); the higher-scoring ghost wins; unlocks are never dropped.
- A field this version does not know is carried along. **Limit:** if both sides hold the same unknown *object* with different contents, one side's object wins whole. So a new nested field needs its merge rule live on every device before it is used in earnest.
- XP earned on two devices between syncs is not added up.
- A newer `resetAt` (reset, or an undo) replaces the other side outright.

GitHub keeps every past version of `save.json` and of each song, so with cloud save on there is a full history to go back to by hand.

## Old formats handled

- Arcade records without `v`: the old Hard moves to Expert (`arcMig`, runs once, safe to repeat).
- `songs.json`, all songs in one file: read once, then one file per song.
- Saves without `prefAt`: a real choice beats a starting value.
- `sh-*` lesson keys: ignored, kept in the save.

The save has no overall version number. Give it one with the first change that alters what a field means.

## What protects the save (batch 2, on the work branch, not live yet)

**Loading** (`saveLoad` in `js/save.js`, helpers in `js/store.js`). A save that cannot be read is never taken for a new player:

- The unreadable text is copied aside, to the letter, in `koa_damaged_v1` (up to four copies). If there is no room for that copy, the original is not written over at all.
- The game goes on from `koa_save_good_v1`, the last save that loaded soundly, and says so in a bar at the top. If only some parts are broken, the rest is kept and those parts come from the good copy.
- A missing save on a device that has a good copy is treated the same way. A save that shrank by itself does not replace the good copy.
- The song list (`koa_songs_v1`) is copied aside in the same way.

**Writing.** Every write is read back (`stSet`). A refused one shows "Your progress is not being saved on this device", with Try again and Make a backup.

**Status** (`saveStatus()`), used by the menu and Settings:

| Shown as | Means |
|---|---|
| Not saved | The device refused the last write |
| Saved on this device only | No cloud save |
| Saved here, on its way / waiting | Written here; the cloud does not have it yet. Songs still to send are counted |
| Backed up, with a time | The cloud has exactly what is here |
| Backup failed | The last sync did not finish. It tries again after 30 s, 2 min and 10 min (guesses), when the network returns, and when he comes back to the game |

**Syncing.** A damaged save on either side stops the sync before anything is sent. A save restored from the good copy merges with the cloud; it never replaces it. Songs that arrive are joined into the library as it is at that moment, not as it was when the sync began. A song is only noted as synced once it is stored. If the same song was edited on two devices, both versions are kept, the local one marked "edited here". A sync cut off halfway picks up where it stopped.

**Reset** needs its safety copy to be stored first, and never swaps a useful copy for an empty one.

### New keys (device only, never merged, never sent)

`koa_damaged_v1`, `koa_save_good_v1`, `koa_before_restore_v1` (for undoing a restore; removed after 14 days), `koa_backup_at` (when the last backup was made here).

## The By heart record (batch 3, branch only): `save.heart[songId]`

Rules in `js/heart.js`, loaded before `js/save.js` because repairing a damaged save merges while the page is still loading. `mergeHeart` joins two of them; the result does not depend on order or on how often they meet.

| Field | Holds | When two devices meet |
|---|---|---|
| `p[phrase]` `{ lv, t, b }` | The step he is on, when it last changed, the least help he has played both hands with (1 to 4) | `lv` from the newer `t`, because it may go down on purpose; `b` the larger |
| `x[key]` | When an idea was read or an exercise passed: `seen:a1:0`, `join:a1-a2`, `start`, `dist`, `lost` | The later |
| `days[date]` | The first moment that day he heard or played the piece. Newest 90 | The earlier: it decides whether a performance was the first thing that day |
| `runs[moment]` `{ ok, pc }` | Performances from memory. Newest 40 | Both sets |
| `best` `{ h, k, kl }` | First time By heart, first time Kept, latest time Kept | Earliest, earliest, latest |

- The four states are **worked out** from this (`heartLevel`), not stored. Moving on or back never erases `best`.
- An older save has no `heart`: it means nothing was started. No migration.
- A damaged record is caught by `saveCheck` and mended part by part from the good copy.
- It is part of the save, so the full backup, restore, sync and reset cover it already (`test-save.mjs`, `t71`, `test-heart.mjs`).
- **Limit:** a device on an older version carries the field along without understanding it, so one side's copy may win whole in the cloud. A device on this version joins its own back in at its next sync. Two devices both on this version lose nothing.

**All of Me's refund** stores nothing. Spending is worked out from today's prices, and its price is now 0, so 3,000 XP is unspent again, once, whatever is merged or restored. `owned['song-allofme']` stays as the record. A device still on the live version goes on showing the 3,000 as spent until it is updated; nothing is taken.

## The full backup (Settings, Backup)

One file, or the same as text. Holds the save, every imported song with the hands and speeds he corrected, the list of removed songs, timing adjustment, sound delay, effects level, and the older copies kept for undo. **Never the token or the name of the save repo**; making the backup fails if the token is found in it. It carries counts and a checksum, and is read back and compared before it is offered.

Not in it: the cloud save connection (paste the token again), recordings (never kept), diagnostics, and his original MusicXML or MIDI files.

Restoring shows what is inside beside what is on the device, and changes nothing until he picks:

- **Add** keeps the better of both, and every song.
- **Replace** makes the device match the backup.

Either way the state before is kept and "Undo the last restore" brings it back. If the device refuses any part of it, all of it is put back. Cut-short or changed files are refused. The older backup text (progress only) still works and leaves his songs alone.

## What the CURRENT live game's backup protects (main at a777c2f)

| | "Backup save" text | Cloud save on | Cloud save off |
|---|---|---|---|
| XP, stars, stops, Arcade records, streak, warm-up, purchases, choices | **Yes**, as it was when copied | Yes, with full history in the repo | This device only |
| His imported songs | **No** | Yes, if the repo is private and the sync finished | **This device only** |
| Hands and speeds he corrected | **No** | Yes, with the song | **This device only** |
| Timing adjustment, sound delay, effects | No | No | This device only |
| GitHub token | No | No | - |
| Recordings | Never kept | Never kept | Never kept |

And its limits: "Restore from text" there replaces the save at once, with no check beyond a glance and no copy kept, so do not try it out. "Backed up" on its menu speaks for the save only, not the songs.

## Getting things back

1. **The bar says the save could not be read.** Do nothing risky: the game has already gone on from the last good copy. With cloud save on, wait for "Backed up". Then Settings, Backup, "Copy the text that could not be read", and keep it.
2. **The bar says progress is not being saved.** Do not close the game. Press Make a backup, Copy as text, paste it into Notes. Free some space, press Try again.
3. **Everything is gone from the device.** Cloud save on: open the game, Settings, Cloud save, connect again; progress and songs come back. Otherwise: Settings, Backup, Choose a backup file, Add.
4. **A restore or sync made things worse.** Settings, Backup: "Undo the last restore" or "Bring back the save from before the last cloud sync".
5. **The cloud's own save is damaged.** The game says so and leaves it alone. On GitHub, open `save.json` in his private repo, History, and bring back the version before.

## Ways data could be lost

| # | What happened | Now |
|---|---|---|
| S1 | A song brought in during a sync was dropped | Fixed, tested. Live today: 2 of 4 songs survive the test |
| S2 | A save that could not be read was replaced by an empty one | Fixed, tested |
| S3 | A refused write said nothing | Fixed, tested |
| S4 | Restore and undo replaced the save without a copy, and accepted almost anything | Fixed, tested |
| S5 | No backup held his songs | Fixed, tested: export, empty browser, restore, identical |
| S6 | Fix the hands could save into an old copy of a song replaced by a sync | Fixed: it writes into the library's own copy, and refuses if the notes differ. By reading; no browser test |
| S7 | The browser may clear storage that is not used for a while | **Open.** The game now asks for lasting storage; whether the MIDIWeb app grants it is unknown |
| S8 | The game open twice on one device: the last to save wins | **Open**, P1 since the review (finding 9): with cloud save off the newer progress is lost |
| S9 | Resetting twice kept only the second copy | **Partly.** The first copy is kept, but no button reaches it, and three syncs drop it (finding 2) |

The independent review of 23 Dec 2026 found nine significant issues, all open: `SAVE_REVIEW_BATCH2.md`. Among them, "both corrections are kept" when one song is corrected on two devices is true in one order only (finding 8).

Other limits: one song file over 1 MB would not come back from GitHub's simple reading route (no song comes near it). Every copy on the device goes if the app is deleted, so a backup must also live somewhere else. There is no dated copy in the private repo, because its history already holds every version.

## Keeping development away from the real save

- `localStorage` belongs to the whole address `sprisacaru.github.io`, not to a folder. The preview at `/preview/` would see the real save if not for the wall in `tools/preview-prelude.js`: writes go to `koa_pv:` keys, cloud settings are never read, requests to GitHub are refused, and the page will not start if a trial write leaks. `t68` proves it before every publish.
- The same address rule means any other site he hosts on that account shares this storage.
- **Two previews can stand side by side.** `KOA_PREVIEW=b3` builds one at `/preview-b3/` with its own keys (`koa_pv_b3:`). `t68`, run for each, checks that neither changes the other or the real save. In both, the spare copies of a preview save stay in memory, to leave the live game its room.
- Pushing a branch runs the checks and deploys nothing. **`main` is the live game.** Publishing a preview adds a commit to `main` that changes only `preview/index.html`.
- Tests use fresh browser profiles, made-up saves, a simulated GitHub, and public-domain songs.
- Going back to an older version of the code does **not** bring back older data. An older game may also drop records it does not know.

## Before any change to what is stored

1. Rule in `mergeSaves` (and its helpers), added to `t71`'s random saves.
2. `node tools/fast/test-save.mjs`, `t69`, `t71`, `t72`, `t90` clean, and `t73` by hand (live version and new version sharing one repo).
3. The new version reads a save from the live version, and the live version survives a save from the new one.
4. He has made a backup himself, and has said yes to the release.
