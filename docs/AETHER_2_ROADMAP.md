# Aether 2.0 roadmap

The vision is `docs/AETHER_2_MASTER_BRIEF.md`. This file says what exists, what comes next and why. Written 23 Dec 2026.

**The test for every item:** six months from now he sits at someone else's piano, no screen, and plays something beautiful from memory.

## What the game is today

A finished, good-looking practice game with one world. 15 stops, 12 lessons (115 pages, 98 questions, about 16,400 words), 22 built-in Arcade songs on six rungs, imports of his own files, a daily warm-up, themes, XP, cloud save.

| Area | Judgment |
|---|---|
| Look | Strong and consistent. The play screen and menu already look like a premium game. Weakest: the crowded map, and small text for a music stand |
| Playing | Strong. Clear notes, good hits, sound on the audio clock. Pause and ways on after a fail came with batch 2. Stars are still harsh |
| Teaching | The writing is the best thing in the game. Too much of it comes before he plays: up to 1,150 words in lesson 5 |
| Learning to play without the game | **Missing.** Every mode shows falling notes. One reading trial hides them but shows the staff |
| Save safety | Strong once batch 2 is live; two small gaps left (`SAVE_ARCHITECTURE.md`) |
| Code | Plain, light, well tested in a simulated browser. Some very long functions. Almost nothing confirmed on the iPad |

## Already there, so do not rebuild

| Brief asks for | Exists as |
|---|---|
| Wait mode, slow modes, one-hand play (11) | Arcade rungs Learn, Easy, Medium, Left hand, Hard |
| Difficult passages, loops that speed up (10) | Trouble spots and "Loop these bars", Arcade only, only after a finished run |
| Progress over time (10) | 60-day chart per song |
| Diagnostics (17) | Health tab; frame rate and timing reports to his private save repo |
| Witty teaching voice, theory tied to history and physics (8) | All 12 lessons |
| Major against minor feeling, two players compared (8, 14) | Feel at every stop |
| Hit effects, held-note trails, streak heat, overdrive, themes (11) | Built 2 to 3 Dec |
| Adjustable effects, reduced motion (5) | Settings |
| Timing calibration (16) | Timing adjustment and Sound delay |
| Free piano (14) | Improvise in the Warm-up only. A free-play screen was removed earlier; its engine code is still there, unused |
| Pause, practice after a failed run, full backup | Batch 2, 23 Dec |
| Record a take (9, 14) | "Your take", not kept after closing |
| Goal tracking (9) | The road to All of Me, six steps |

## The order

Changed from the brief: Repertoire moves ahead of theory, Journey and Arcade makeovers. Effort: S, M, L relative to each other. Every batch is one capable agent unless it says otherwise.

| Batch | What he gets | Impact | Effort | Needs | Main risk | Done when |
|---|---|---|---|---|---|---|
| **1. Discovery** | These documents | - | S | - | - | Done, 23 Dec |
| **2. Nothing gets lost, no run is unfair** | Song-loss bug fixed; damaged saves kept, never overwritten; refused saves shown; one full backup with songs, tested both ways; pause, by hand and by itself; ways on after a failed run | High | M | - | Touches the save | **Built 23 Dec, on the branch and in the preview. Not merged** |
| **3. By heart: first slice** (built on `claude/batch3-by-heart`, in its own preview, not merged) | All of Me free, with a refund; Learn, Loop and Listen open on every song. Then one piece, in sections, on one help dial that fades: all help, keys only, first note only, nothing. A black-screen performance judged only afterwards | **Highest** | L | 2 merged | Judging free playing fairly: must allow stretching time and recovering from a slip | He can take eight bars of a built-in piece from full help to nothing; tests cover wrong notes, skips, restarts and slow playing; the refund happens once, on two devices |
| **4. By heart: Nuvole Bianche** (his choice, 29 Dec; was All of Me) | His own file in By heart: the game proposes the phrases and what repeats, he corrects them; ideas written from the song's own chords and patterns; "What could I play right now?"; ask how it went on a real piano. Thresholds set again from his real playing. (Returning over days, starting anywhere and hands alone came early, in batch 3) | High | M | 3 | New saved data | A piece is only "Kept" after an unprompted cold play on a later day |
| **5. Coach** | After any run, one sentence and one button to the bars that cost most; hands and transitions told apart; loops with a bar before and after; scoring reviewed with the sums in `QA_LOG.md`: learning, notes, timing, music and competition kept apart | High | M | 3 | Old stars must not drop | Suggested bars match planted mistakes in simulated runs |
| **5b. Fingering** (suggestions built 29 Dec; correcting them is not) | Suggested fingers for imported songs, from neighbouring notes, hand movement, repeated patterns and context; he corrects them by tapping. Always shown as suggestions | High | M | 5 | A wrong finger learned by heart is hard to undo | On public-domain scores with printed fingering, agreement is measured and reported; his corrections survive sync and backup |
| **6. Lesson prototype** | One lesson rebuilt: play within the first minute, guess first, then find out why. The theory stays, spread around things to try, with deeper pages for who wants them. Then the bare pages of the others | High | M | - | Losing the voice that works | He prefers it to the current one |
| **7. Today** | Pick 5, 10, 20, 30 or 60 minutes; the game fills it from sections due, weak bars, next stop, one song for fun | Medium | M | 4, 5 | None big | A 5-minute session is always worth opening |
| **8. World 1 comes alive** | A map with room, each stop its own place, a traveller, things that change as he learns | Medium | L | Pictures from him; batch 2 frame rates from his iPad | Art quality; an iPad from 2017 | One mock-up approved first; smooth on his iPad |
| **9. World 2: chords** (first met informally in World 1, batch 6) | Chord shapes, the four chords of All of Me, inversions, the left-hand pattern | High | L | 6 | Content volume | He can play the four chords and the left-hand pattern of his own file without help |
| **10. Arcade library and venues** | Song page, favourites, recently played; one or two new places to perform | Medium | M | Pictures | Decoration outrunning learning | - |

Later, if use shows a need: ear training and play by ear (cheap and useful for memory), weekly summary, composition sandbox, Worlds 3 to 7.

## Where the brief should change

- **Chords at World 5 is too late.** All of Me is four chords and a melody. Learning it as chords is also how memory holds: four shapes instead of hundreds of separate notes.
- **The falling notes are the obstacle.** Research on motor learning has long found that constant guidance improves practice and weakens later recall when it is taken away. More spectacle on the highway pulls the wrong way, so fading help must come first.
- **All of Me behind a 3,000 XP price works against goal one.** Decided 23 Dec: it becomes free in batch 3.
- **Eight mastery stages, nine separate assistance switches and a session generator** are more machinery than one player needs. Four states and one dial do the job.
- **Seven worlds, eight venues, a layered soundtrack and collectibles** would absorb most of the effort and teach little. One finished world beats seven sketches.
- **"Guarantee" save safety**: no one can. What can be promised is several independent copies and a tested way back.

## What the brief leaves out

- **Singing.** Decided 23 Dec: optional, for later.
- **Fingering in his imported songs.** Files carry none here, and consistent fingering is what makes memory reliable. Batch 5b.
- **Practising away from the game**, on a different piano, in front of someone. The game should ask him to and record it.
- **Posture and tension.** MIDI cannot see them. One or two lessons with a teacher would be worth more than any feature here.
- **The iPad itself.** Nearly every "fixed" item is unconfirmed there. The game can already send frame rate and timing to his private save repo; reading those reports needs his say-so.

## Specialist packages

None is needed for batch 3. A (save protection): **recommended once, small**, before batch 2 is merged: one fresh reviewer over `js/store.js`, `js/save.js`, `js/songs.js` and `js/backup.js` only. B (coaching) is worth reconsidering after batch 3 shows how free playing should be judged. D (art direction) is worth it before batch 8. C, E, F: not now.

## Still the ambition, later

Putting independent playing first does not shrink the rest. Kept from the brief: a living map with a traveller, distinct places, venues to perform in, weather and light that answer his playing, and a richer Arcade. Each starts from one approved mock-up.
