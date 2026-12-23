# Save architecture

Written 23 Dec 2026 from the code on `main` (355f148). Update it with any change to what is stored. His real save was not read: everything here comes from the code and made-up saves.

## Where things live

Everything is in the browser's `localStorage`. There is no IndexedDB, no session storage, no offline cache. He plays through the MIDIWeb Browser app on the iPad (Safari has no Web MIDI), so on the iPad the storage belongs to **that app**: deleting the app deletes it.

| Key | Holds | In `save.json` (cloud) | In "Backup save" text |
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

## Ways data can be lost

Tried = reproduced on made-up data, 23 Dec.

| # | What happens | Status | Severity |
|---|---|---|---|
| S1 | A song brought in while a sync is still downloading others is dropped from the device and never uploaded | **Tried: confirmed** | High |
| S2 | If the stored save cannot be read, the game starts from zero and its next write replaces the damaged text. No copy is kept. Cloud save brings the last synced version back; without it, gone. The song list behaves the same way | **Tried: confirmed** (save); song list by reading | High |
| S3 | If the device refuses a write (storage full), nothing tells him; progress is lost when the page closes | **Tried: confirmed** | High |
| S4 | "Restore from text" and "undo reset" replace the current save without keeping a copy first, and accept anything that has `stats` | By reading | Medium |
| S5 | No backup contains his songs. If cloud save is off, his songs and his hand corrections exist on one device only | By reading | High without cloud, low with it |
| S6 | Fix the hands left open while a sync replaces that song: Save may write to the old copy | By reading, not tried | Medium |
| S7 | Safari clears a site's storage after 7 days of browser use without a visit. Whether the MIDIWeb Browser app does the same is unknown. The game does not ask for persistent storage | Needs the iPad | Medium |
| S8 | The game open twice on one device: the last to save wins | By reading | Low |
| S9 | Resetting twice keeps only the second copy | By reading | Low |

## What a safe backup needs (not built)

One file with: format version, date, game version, the save, every imported song, the removed list, device settings, and a count of each for checking. Never the token. Restoring must check the file, show what is in it beside what is on the device, keep a copy of the current state first, then write, read back and compare. A file may not download from inside the MIDIWeb app, so offer three ways out: share or download, copy as text, and a dated copy in his private save repo.

## Keeping development away from the real save

- `localStorage` belongs to the whole address `sprisacaru.github.io`, not to a folder. The preview at `/preview/` would see the real save if not for the wall in `tools/preview-prelude.js`: writes go to `koa_pv:` keys, cloud settings are never read, requests to GitHub are refused, and the page will not start if a trial write leaks. `t68` proves it before every publish.
- The same address rule means any other site he hosts on that account shares this storage.
- Pushing a branch runs the checks and deploys nothing. **`main` is the live game.** Publishing a preview adds a commit to `main` that changes only `preview/index.html`.
- Tests use fresh browser profiles, made-up saves, a simulated GitHub, and public-domain songs.
- Going back to an older version of the code does **not** bring back older data. An older game may also drop records it does not know.

## Before any change to what is stored

1. Rule in `mergeSaves` (and its helpers), added to `t71`'s random saves.
2. `t69`, `t71`, `t72` clean, and `t73` by hand (live version and new version sharing one repo).
3. The new version reads a save from the live version, and the live version survives a save from the new one.
4. He has made a backup himself, and has said yes to the release.
