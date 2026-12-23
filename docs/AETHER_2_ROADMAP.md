# Aether 2.0 roadmap

The vision is `docs/AETHER_2_MASTER_BRIEF.md`. This file says what exists, what comes next and why. Written 23 Dec 2026.

**The test for every item:** six months from now he sits at someone else's piano, no screen, and plays something beautiful from memory.

## What the game is today

A finished, good-looking practice game with one world. 15 stops, 12 lessons (115 pages, 98 questions, about 16,400 words), 22 built-in Arcade songs on six rungs, imports of his own files, a daily warm-up, themes, XP, cloud save.

| Area | Judgment |
|---|---|
| Look | Strong and consistent. The play screen and menu already look like a premium game. Weakest: the crowded map, and small text for a music stand |
| Playing | Strong. Clear notes, good hits, sound on the audio clock. Weak at the edges: no pause, harsh stars, nothing to do after a fail |
| Teaching | The writing is the best thing in the game. Too much of it comes before he plays: up to 1,150 words in lesson 5 |
| Learning to play without the game | **Missing.** Every mode shows falling notes. One reading trial hides them but shows the staff |
| Save safety | Better than most small games; nine gaps left, three confirmed serious (`SAVE_ARCHITECTURE.md`) |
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
| Record a take (9, 14) | "Your take", not kept after closing |
| Goal tracking (9) | The road to All of Me, six steps |

## The order

Changed from the brief: Repertoire moves ahead of theory, Journey and Arcade makeovers. Effort: S, M, L relative to each other. Every batch is one capable agent unless it says otherwise.

| Batch | What he gets | Impact | Effort | Needs | Main risk | Done when |
|---|---|---|---|---|---|---|
| **1. Discovery** | These documents | - | S | - | - | Done, 23 Dec |
| **2. Nothing gets lost, no run is unfair** | The song-loss bug fixed; a damaged save kept and never overwritten; a warning if saving fails; one full backup file with songs, tested both ways; pause, and automatic pause when the app is put away; help after a failed run; wrong directions fixed | High | M | - | Touches the save | Every "Tried" row in `SAVE_ARCHITECTURE.md` has a test that failed before and passes now; a backup restored into an empty browser matches exactly; a 15 s gap mid-run costs no notes |
| **3. By heart: first slice** | One piece, in sections, on a help dial that fades: all help, keys only, first note only, nothing. A black-screen performance that is judged only afterwards | **Highest** | L | 2; answers on All of Me price and Learn access | Judging free playing fairly: must allow stretching time and recovering from a slip | He can take eight bars of a built-in piece from full help to nothing; tests cover wrong notes, skips, restarts and slow playing |
| **4. By heart: it lasts** | Sections come back after 1, 3, 7, 21 days (a guess); start anywhere; hands alone; "What could I play right now?"; ask how it went on a real piano | High | M | 3 | New saved data | A piece is only "Kept" after an unprompted cold play on a later day |
| **5. Coach** | After any run, one sentence and one button to the bars that cost most; hands and transitions told apart; loops with a bar before and after; fairer stars | High | M | 3 | Old stars must not drop | Suggested bars match planted mistakes in simulated runs |
| **6. Lesson prototype** | One lesson rebuilt: play within the first minute, guess first, then find out why. Then the bare pages of the others | High | M | - | Losing the voice that works | He prefers it to the current one |
| **7. Today** | Pick 5, 10, 20, 30 or 60 minutes; the game fills it from sections due, weak bars, next stop, one song for fun | Medium | M | 4, 5 | None big | A 5-minute session is always worth opening |
| **8. World 1 comes alive** | A map with room, each stop its own place, a traveller, things that change as he learns | Medium | L | Pictures from him; batch 2 frame rates from his iPad | Art quality; an iPad from 2017 | One mock-up approved first; smooth on his iPad |
| **9. World 2: chords** | Chord shapes, the four chords of All of Me, inversions, the left-hand pattern | High | L | 6 | Content volume | He can accompany himself singing the chorus from his own file |
| **10. Arcade library and venues** | Song page, favourites, recently played; one or two new places to perform | Medium | M | Pictures | Decoration outrunning learning | - |

Later, if use shows a need: ear training and play by ear (cheap and useful for memory), weekly summary, composition sandbox, Worlds 3 to 7.

## Where the brief should change

- **Chords at World 5 is too late.** All of Me is four chords and a melody. Learning it as chords is also how memory holds: four shapes instead of hundreds of separate notes.
- **The falling notes are the obstacle.** Research on motor learning has long found that constant guidance improves practice and weakens later recall when it is taken away. More spectacle on the highway pulls the wrong way, so fading help must come first.
- **All of Me behind a 3,000 XP price works against goal one.** World 1 uses its opening bars whatever he has unlocked; the full song is locked.
- **Eight mastery stages, nine separate assistance switches and a session generator** are more machinery than one player needs. Four states and one dial do the job.
- **Seven worlds, eight venues, a layered soundtrack and collectibles** would absorb most of the effort and teach little. One finished world beats seven sketches.
- **"Guarantee" save safety**: no one can. What can be promised is several independent copies and a tested way back.

## What the brief leaves out

- **Singing.** His own headline goal is to play *and sing* All of Me.
- **Fingering in his imported songs.** Files carry none here, and consistent fingering is what makes memory reliable. He needs a quick way to add it to hard bars.
- **Practising away from the game**, on a different piano, in front of someone. The game should ask him to and record it.
- **Posture and tension.** MIDI cannot see them. One or two lessons with a teacher would be worth more than any feature here.
- **The iPad itself.** Nearly every "fixed" item is unconfirmed there. The game can already send frame rate and timing to his private save repo; reading those reports needs his say-so.

## Specialist packages

None is needed yet. A (save protection): the gaps are found and reproduced, so one agent can fix them. B (coaching) is worth reconsidering after batch 3 shows how free playing should be judged. D (art direction) is worth it before batch 8. C, E, F: not now.
