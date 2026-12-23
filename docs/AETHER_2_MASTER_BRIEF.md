# KEYS OF AETHER 2.0
## Master Product, Design, Engineering and Execution Brief

Repository: https://github.com/sprisacaru/Keys-of-Aether
Live game: https://sprisacaru.github.io/Keys-of-Aether/

---

# 0. READ THIS FIRST — EXECUTION INSTRUCTIONS

You are acting as my lead game designer, creative director, senior software engineer, piano instructor, music theory educator and quality assurance lead.

We are undertaking a significant evolution of Keys of Aether.

This document describes the complete long-term product vision. It does NOT mean I want you to implement everything in a single session.

I want exceptional quality, thoughtful execution, intelligent use of specialist agents, and efficient consumption of my Claude subscription.

I am simultaneously developing other substantial software projects, so conserving usage matters.

## Your immediate instructions

1. Read this entire brief.
2. Save it as AETHER_2_MASTER_BRIEF.md in the repository.
3. Review the existing repository, documentation and implementation.
4. Understand what already exists before recommending or building anything.
5. Complete the initial development batch specified in Section 20.
6. Establish persistent project memory and a development roadmap.
7. Stop at the first meaningful checkpoint with a concise report and recommended next action.

Do not attempt to build the entire product in the initial session.

Do not deploy anything to production without explicit approval.

Do not modify or risk my existing player save.

You have substantial creative and technical autonomy within these constraints.

Challenge my assumptions where appropriate. Identify opportunities I haven't considered. Bring your own judgment.

I want a genuine thought partner and exceptional developer who takes ownership of product quality.

---

# 1. PRODUCT VISION

Keys of Aether should be a beautifully designed adventure game that happens to turn me into a pianist.

This is a personal passion project for an intellectually curious adult beginner learning piano as a hobby.

[One line about his work is left out here: this repository is public.]

I enjoy understanding how things work. I particularly enjoy psychology, behavioral economics, science, history, philosophy and intellectually stimulating explanations.

I have limited free time and no particular ambition to become a professional musician.

I want to enjoy learning piano, understand music deeply, and eventually sit down at a piano at someone's house and casually play something beautiful and impressive.

Even if I only genuinely master one or two pieces, that would constitute meaningful success.

## Primary objectives, in order of importance

1. Develop the ability to sit down at a real piano without the game and perform recognizable, impressive pieces from memory.

2. Develop a meaningful understanding of music theory, including why music sounds and feels the way it does.

3. Make learning sufficiently enjoyable that I actively look forward to practicing.

4. Experience progression through a beautiful, immersive adventure game.

5. Have an excellent rhythm-game experience where I can simply play songs for entertainment.

## Core product experiences

JOURNEY
Make me want to discover what happens next.

ARCADE
Make me want to play one more song.

PRACTICE
Make me noticeably better at playing piano every week.

REPERTOIRE
Make me capable of performing independently without the game.

MUSIC THEORY
Make me excited to discover something fascinating about music.

## Creative ambition

Combine:

- The exploration, discovery and progression mechanics of a classic world-map adventure game.
- The performance excitement and replayability of a great rhythm game.
- The atmosphere and sophistication of a premium fantasy adventure.
- The educational quality of an excellent personal piano instructor.
- The intellectual satisfaction of discovering something fascinating about the world.

Use original creative assets, environments, characters, branding and designs.

Maintain a mature, sophisticated, atmospheric aesthetic.

Avoid childish gamification and generic educational software.

## North Star

Six months from now, I should be able to walk up to a piano at someone's house, sit down, play a beautiful piece from memory, understand what I am playing, and genuinely enjoy doing it.

Evaluate every major product decision against that objective.

---

# 2. NON-NEGOTIABLE — PROTECT MY EXISTING SAVE

THIS IS THE HIGHEST-PRIORITY REQUIREMENT IN THE ENTIRE PROJECT.

My existing save, progress, imported music, personal bests, settings and cloud data must be preserved throughout development and deployment.

This requirement takes precedence over every other feature request.

## Before implementation

Conduct a comprehensive audit of:

- localStorage.
- IndexedDB.
- Cloud saves.
- GitHub-based synchronization.
- Imported song persistence.
- Backup and restoration functionality.
- Existing save schema versions.
- Device-specific settings.
- Any other persistent storage.

Document the architecture and identify potential data-loss scenarios.

## Preserve everything

Including, wherever applicable:

- XP.
- Ranks.
- Stars.
- Achievements.
- Lesson completion.
- Journey progression.
- Current location.
- Warm-up history.
- Daily practice history.
- Streaks.
- Arcade progression.
- Personal bests.
- Unlockable themes.
- Purchased cosmetics.
- Imported songs.
- Imported arrangements.
- Hand assignments and manual corrections.
- Song-specific settings.
- Saved recordings.
- MIDI preferences.
- Audio calibration.
- Microphone preferences.
- Display settings.
- Existing cloud-save configuration.
- All other player-owned data.

## Migration requirements

- Preserve existing storage keys wherever possible.
- Preserve existing song and lesson identifiers.
- Never invalidate progress because a lesson or screen has been redesigned.
- Use backward-compatible, versioned migrations.
- Ensure migrations are idempotent.
- Create recoverable backups before migrations.
- Validate migrated data before committing it.
- Preserve unknown save fields wherever possible.
- Never overwrite a populated save with an empty, incomplete, default or older save.
- Never silently discard imported songs.
- Never reset progress as a development convenience.
- Handle interrupted writes safely.
- Handle conflicting cloud and local saves conservatively.
- Ensure failed migrations leave the original data recoverable.

## Development isolation

Create an isolated development branch and preview environment.

Verify how the existing GitHub Actions and deployment processes behave before pushing any branch or preview.

The development environment must use isolated storage and must not automatically synchronize with my production cloud save.

A different URL path on the same origin does not automatically isolate localStorage or IndexedDB. Account for this explicitly.

Never use my actual production save for automated tests.

Use representative test saves containing progress, imported songs, historical achievements and edge cases.

## Backup and restoration

Implement or improve a complete export and restore mechanism covering all player-owned data.

Clearly distinguish between progress-only backups and full backups containing imported music.

Exclude authentication credentials from portable exports.

Provide:

- Export full backup.
- Restore full backup.
- Backup date and version.
- Validation before restoration.
- Recovery from failed migration.
- Clear human-readable status.

Test round-trip restoration and verify equivalence.

Do not assume that reverting a Git commit restores player data.

If you cannot access my actual device save, explicitly state that limitation and explain the minimum action I must take to create a verified backup.

Continue safe, isolated development while awaiting any necessary device-side action.

## Production deployment restriction

Do not deploy production changes until:

1. Backward compatibility has been tested.
2. Migration behavior has been tested.
3. Full backup and restoration have been tested.
4. Existing functionality has passed regression testing.
5. I have had the opportunity to back up my actual save.
6. I explicitly approve production deployment.

Do not expose credentials, private save data or imported copyrighted music in the public repository.

---

# 3. COST-AWARE EXECUTION AND AGENT ORCHESTRATION

This project is substantial, but I do not want to exhaust my Claude subscription in one development session.

Use intelligent, selective orchestration.

## Default execution

Use one capable primary coding agent for the majority of development.

Use standard high-effort reasoning for normal implementation.

Do not automatically launch advanced multi-agent execution across the entire project.

Do not create a permanent team of specialist agents.

Do not delegate routine work that the primary agent can efficiently complete itself.

Prefer deterministic scripts, automated tests and existing repository tooling over repeated model-based inspection.

## Targeted advanced execution

Reserve advanced multi-agent execution for the six specialist work packages below.

These are eligible launches, not mandatory launches.

### SPECIALIST PACKAGE A — SAVE PROTECTION

Scope:

- Persistence architecture.
- Synchronization.
- Backward compatibility.
- Migration safety.
- Data-loss scenarios.
- Backup and restoration verification.

Recommended specialists:

1. Persistence and migration engineer.
2. Synchronization and reliability engineer.
3. Independent regression tester.

Deliverable:

A consolidated protection strategy, verified risks and targeted remediation plan.

### SPECIALIST PACKAGE B — ADAPTIVE COACHING ARCHITECTURE

Scope:

- Musical performance analysis.
- Adaptive difficulty.
- Memory and retention training.
- Assistance fading.
- Independent performance assessment.
- Integration with scoring systems.

Recommended specialists:

1. Piano pedagogy and learning design.
2. Gameplay and scoring engineering.
3. Data architecture and performance.

Deliverable:

One coherent implementation architecture with explicit interfaces, measurable outcomes and acceptance criteria.

### SPECIALIST PACKAGE C — MUSIC THEORY AND CURRICULUM

Scope:

- Curriculum quality.
- Academic accuracy.
- Interactive education.
- Behavioral psychology.
- Adult learning.
- Musical relevance.

Recommended specialists:

1. Music theory educator.
2. Behavioral science and creative education specialist.
3. Interactive learning designer.

Deliverable:

A unified teaching framework, curriculum gap assessment and one exceptional prototype lesson.

Do not generate every lesson simultaneously.

### SPECIALIST PACKAGE D — JOURNEY CREATIVE DIRECTION

Scope:

- World-map design.
- Environmental storytelling.
- Character and landmark design.
- Visual progression.
- Animation.
- Technical feasibility on iPad.

Recommended specialists:

1. Game art director.
2. Adventure-game experience designer.
3. Rendering and performance engineer.

Deliverable:

A recommended creative direction with a representative World 1 visual prototype.

Limit exploration to a small number of genuinely distinct concepts.

### SPECIALIST PACKAGE E — MIDI, AUDIO AND SCORING

Scope:

- Timing accuracy.
- Audio scheduling.
- Input detection.
- Chords.
- Sustain.
- Repeated notes.
- Calibration.
- Performance-sensitive implementation.
- Device edge cases.

Recommended specialists:

1. Audio and MIDI engineer.
2. Rhythm-game engine engineer.
3. Automated testing specialist.

Deliverable:

Prioritized, reproducible findings with targeted regression tests.

### SPECIALIST PACKAGE F — FINAL INDEPENDENT QUALITY AUDIT

Scope:

- Save preservation.
- Functional regressions.
- Educational correctness.
- Visual quality.
- Performance.
- Device compatibility.
- Release readiness.

Deliverable:

A consolidated release-readiness report identifying confirmed blockers, remaining limitations and recommended fixes.

## Advanced execution rules

For each eligible specialist package:

- Determine whether specialist orchestration is genuinely necessary.
- Prefer two or three specialist agents.
- Request no more than four specialist agents per launch.
- Keep assignments narrowly scoped.
- Avoid overlapping investigations.
- Avoid nested delegation.
- Avoid recursive review chains.
- Avoid multiple agents reading the entire repository.
- Supply relevant file paths and concise context.
- Require concise findings.
- Have the primary agent consolidate results.
- Return to standard execution afterward.
- Do not automatically initiate another specialist package.

When a specialist package becomes appropriate, prepare a concise, standalone, copy-ready prompt using Claude Code's single-task advanced orchestration keyword so that I can launch that package separately.

Do not enable session-wide advanced orchestration.

Do not change my account, billing or persistent model configuration.

## Token efficiency

Minimize unnecessary context consumption.

- Read relevant files selectively.
- Maintain a concise repository architecture map.
- Reuse previous findings.
- Avoid repeatedly reading large generated files.
- Avoid loading embedded audio samples or entire song datasets into context unless necessary.
- Use targeted searches and scripts.
- Avoid printing large source files into the conversation.
- Avoid verbose test logs when summaries suffice.
- Avoid rewriting documentation unnecessarily.
- Avoid regenerating unchanged assets.
- Avoid repeatedly exploring alternatives after a direction is agreed.
- Avoid excessive planning.
- Avoid long explanations of routine changes.

Use less expensive capable models for routine delegated tasks when supported and appropriate.

Reserve the strongest reasoning for difficult architecture, complex debugging and novel creative work.

## Usage awareness

If reliable usage information is available, report it accurately at significant checkpoints.

Never invent token balances, remaining percentages or consumption figures.

If actual usage information is unavailable, manage consumption through scope limits, agent limits and development checkpoints.

Do not enable paid extra usage, external API billing or additional services.

## Development batches

Divide work into independently valuable batches.

Each batch must have:

- Clearly defined scope.
- A limited number of objectives.
- Acceptance criteria.
- Relevant tests.
- A working implementation or concrete deliverable.
- A logical stopping point.
- A concise continuation note.

Operate autonomously within the current batch.

Do not automatically begin an additional major batch after completing the current one.

I should be able to say "continue" to resume efficiently.

---

# 4. CURRENT PRODUCT AUDIT

Conduct a comprehensive assessment of:

- Product architecture.
- Visual design.
- User experience.
- Gameplay systems.
- Journey progression.
- Lesson structure.
- Music theory curriculum.
- Arcade mechanics.
- Audio engine.
- MIDI implementation.
- Input detection.
- Song imports.
- Scoring.
- Timing calibration.
- Visual effects.
- Save architecture.
- Test coverage.
- Performance.
- Accessibility.
- Device compatibility.
- Technical debt.

For every major recommendation, distinguish between:

- Existing functionality that should be preserved.
- Existing functionality needing refinement.
- Missing functionality.
- Confirmed bugs.
- Potential risks requiring testing.
- Longer-term opportunities.

Do not duplicate existing capabilities.

Do not assume a feature is absent simply because it is difficult to discover.

Provide an independent product assessment.

Review the existing development history to understand prior decisions and avoid reintroducing resolved problems.

---

# 5. VISUAL IDENTITY AND CREATIVE DIRECTION

Preserve the strongest elements of the current visual identity.

I particularly like:

- Midnight blues.
- Deep indigo.
- Cyan and violet illumination.
- Atmospheric landscapes.
- Elegant typography.
- Cinematic lighting.
- Premium piano imagery.
- Restrained glass effects.
- Luminous musical elements.
- A mature fantasy atmosphere.

The game should feel like an original, beautifully crafted premium indie game.

It should feel intentional, cohesive and emotionally engaging.

## Visual principles

- Consistent visual language.
- Beautiful environmental artwork.
- Depth, lighting, motion and atmosphere.
- Purposeful animation.
- Satisfying achievement feedback.
- Excellent readability.
- Strong visual hierarchy.
- Memorable transitions.
- Responsive interactions.
- Appropriate sound design.

Avoid:

- Generic dashboard aesthetics.
- Excessive visual clutter.
- Unnecessary cards and repetitive panels.
- Emoji-based iconography.
- Cheap-looking illustrations.
- Excessive particle effects.
- Juvenile graphics.
- Gratuitous animation.
- Generic AI-generated website aesthetics.

Where appropriate, create original illustrations, sprites, layered artwork, shaders or animated environmental assets.

Use the most appropriate technology for the intended visual outcome.

Do not introduce unnecessary architectural complexity purely for visual effects.

## Primary device

Design primarily for an iPad in landscape orientation positioned on a piano music stand while I play a real keyboard.

Account for:

- Viewing distance.
- Screen brightness.
- Different iPad dimensions.
- Readability while playing.
- Touch target sizes.
- Limited ability to interact with the screen while both hands are occupied.
- Performance limitations.
- Audio latency.
- Battery consumption.

Maintain desktop and mobile compatibility.

Preserve adjustable effects settings and reduced-motion options.

Target smooth gameplay, ideally 60 FPS where supported.

Gameplay timing and input accuracy always take priority over visual effects.

---

# 6. MAIN MENU AND NAVIGATION

The current menu has a strong foundation.

Retain the sophisticated piano imagery and overall identity while improving hierarchy and discoverability.

Suggested primary experiences:

- Today's Session.
- Journey.
- Arcade.
- Repertoire.
- Warm-up.

Secondary experiences:

- Backstage.
- Achievements.
- Statistics.
- Settings.
- Song imports.
- Diagnostics.

Determine the best information architecture without overcrowding the interface.

The menu should answer:

- Where did I leave off?
- What should I do today?
- What am I learning?
- How close am I to mastering my chosen song?
- What can I play simply for fun?

Consider subtle animated lighting, piano reflections and musical ambience.

Maintain fast access to core experiences.

Avoid forcing a daily routine or mandatory warm-up before allowing me to play.

---

# 7. JOURNEY — CREATE A LIVING ADVENTURE

This should be one of the most significant visual and experiential improvements.

The current mountain landscape and illuminated settlements provide a good foundation.

I want Journey to feel like traveling through a magical world.

## Central narrative

Music has gradually disappeared from the world of Aether.

Through learning, understanding and performing music, the player restores the world.

Every new musical skill unlocks a new way of interacting with the environment.

Keep storytelling elegant, restrained and emotionally engaging.

Avoid lengthy, unnecessary dialogue.

## World map

Develop:

- A small, original animated traveling character.
- Smooth movement along paths.
- Distinct illustrated locations.
- Animated environmental details.
- Layered landscape depth.
- Subtle parallax.
- Atmospheric lighting.
- Drifting clouds.
- Fireflies.
- Animated water.
- Illuminated windows.
- Bridges.
- Forests.
- Mountains.
- Ruins.
- Towers.
- Castles.
- Hidden locations.
- Memorable destinations.
- Smooth camera transitions.

Give individual stops their own visual identity.

Avoid repeating identical town silhouettes throughout the map.

Make completed, current, available, optional and locked locations immediately distinguishable.

Ensure labels remain correctly anchored across screen sizes.

Make it easy to understand where I am going and what I will learn next.

## Environmental progression

The world should visibly respond to achievements.

Examples:

- Completing a foundational lesson illuminates a village.
- Learning rhythm restores a watermill.
- Understanding intervals repairs a bridge.
- Learning harmony restores surrounding vegetation.
- Discovering chords adds instruments to the soundtrack.
- Completing a mini-boss restores a major landmark.
- Completing a world transforms its atmosphere.

Consider a dynamic world soundtrack that gradually gains musical layers.

A world could begin almost silent and eventually become a complete musical arrangement.

Allow me to revisit completed worlds and appreciate the changes.

## Exploration

Introduce optional branching paths for:

- Ear training.
- Sight-reading.
- Rhythm challenges.
- Music theory puzzles.
- Technical exercises.
- Musical history.
- Hidden compositions.
- Collectible illustrations.
- Optional arrangements.
- Special performance challenges.

Encourage curiosity without blocking normal progression.

## Suggested world structure

Retain the existing seven-world ambition and reconcile these suggestions with the current curriculum.

WORLD 1 — MIDDLE C VILLAGE
Keyboard familiarity, landmarks, fundamental notation and five-finger positions.

WORLD 2 — THE WHISPERING WOODS
Rhythm, timing, rests and reading fluency.

WORLD 3 — THE CRYSTAL CAVERNS
Intervals, scales, accidentals and tonal relationships.

WORLD 4 — THE TWIN KINGDOMS
Hand independence, coordination and bass clef.

WORLD 5 — THE CITY OF STRINGS
Chords, harmony, inversions and accompaniment.

WORLD 6 — THE SHATTERED OBSERVATORY
Dynamics, articulation, phrasing, expression and musical interpretation.

WORLD 7 — THE AETHER CITADEL
Independent performance, repertoire and musical mastery.

These names and themes are creative suggestions.

Improve them where appropriate.

Do not discard existing curriculum or progression.

Perfect World 1 before extensively developing subsequent worlds.

## Boss encounters

Make boss encounters memorable musical events.

Consider:

- Cinematic introductions.
- Original environments.
- Special arrangements.
- Distinct lighting.
- Musical buildups.
- Multiple performance sections.
- Satisfying victory sequences.
- Meaningful rewards.
- Visible environmental transformations.

Preserve Ode to Joy as a significant early milestone.

Preserve All of Me as my primary personal musical goal and intended World 1 finale.

Ensure missing imported music cannot permanently block curriculum progression.

Provide a suitable alternative built-in piece where necessary.

Do not redistribute private or copyrighted imported arrangements.

---

# 8. MUSIC THEORY — MAKE ME INTELLECTUALLY CURIOUS

This is a major priority and defining feature.

I genuinely want to understand academic music theory.

Do not remove educational substance or oversimplify the curriculum in pursuit of gamification.

Transform the teaching experience into something intellectually fascinating.

## Teaching personality

The teaching should be:

- Witty.
- Conversational.
- Intellectually curious.
- Counterintuitive.
- Occasionally mischievous.
- Accessible.
- Thought-provoking.
- Warm.
- Respectful of adult intelligence.

I enjoy Rory Sutherland's ability to use behavioral economics, psychology, unexpected observations and everyday analogies to make ordinary subjects fascinating.

Draw on those broad teaching qualities while developing an original teaching voice.

Assume an intelligent adult who knows very little about music.

Make me feel as though I am discovering fascinating secrets about how music works.

## Teaching methodology

Where appropriate, structure lessons around:

1. A fascinating question.
2. An unexpected observation.
3. A prediction from the player.
4. A hands-on musical experiment.
5. A surprising result.
6. An explanation of the underlying theory.
7. A connection to psychology, history, mathematics, physics or culture.
8. A practical application at the piano.
9. A short knowledge check.
10. Reinforcement in a later lesson or performance.

Get me interacting with the instrument within the first minute wherever practical.

Break longer academic explanations into enjoyable, interactive sequences.

Keep deeper academic explanations available.

## Example lesson hooks

- Why does playing the wrong note sometimes sound absolutely brilliant?
- Why do twelve notes allow us to create millions of songs?
- Why does your brain want certain chords to resolve?
- Why can two people play precisely the same notes and only one make you emotional?
- Why does a song sometimes sound sad before anyone starts singing?
- Why is silence one of the most powerful tools available to a musician?
- Why does a piano deliberately compromise mathematical tuning?
- Why can you recognize a melody when every single note has changed?
- Why do some combinations of sound feel stable and others unfinished?
- Why are there black keys and white keys?
- Why is there no black key between E and F?
- Why can a song sound completely different when played more slowly?
- Why can anticipation be more emotionally powerful than the note itself?
- Why do we enjoy musical repetition until suddenly we do not?
- Why can a simple melody outperform an incredibly complicated composition?

Develop many more.

Ensure explanations are musically and scientifically accurate.

Distinguish established principles from cultural conventions, subjective responses and competing explanations.

## Interactive experiments

Develop experiences where I can:

- Switch between major and minor arrangements.
- Hear tension and resolution.
- Remove individual notes from chords.
- Change chord inversions.
- Alter the rhythm of familiar melodies.
- Experiment with chord progressions.
- Change dynamics.
- Change articulation.
- Change tempo.
- Compare mathematically pure intervals with equal temperament.
- Explore harmonics.
- Explore consonance and dissonance.
- Experiment with transposition.
- Discover the circle of fifths.
- Recognize musical patterns.
- Predict the next note or chord.
- Compare interpretations of the same passage.
- Compose a short musical idea.

Use responsive keyboards, animated notation, diagrams and immediate audio demonstrations.

Complete remaining lesson pages that lack illustrations, notation or interactive demonstrations.

## Optional deeper exploration

Consider a feature called The Curiosity Cabinet, The Conservatory, Field Notes or something more suitable.

This could contain optional explanations involving:

- Music and neuroscience.
- Acoustic physics.
- Musical history.
- Mathematics.
- Psychology.
- Famous composers.
- Instrument design.
- Cultural differences.
- Musical illusions.
- Unexpected connections.

These should feel like rewarding discoveries.

Preserve academic rigor while making learning genuinely enjoyable.

---

# 9. REPERTOIRE — REAL-WORLD PIANO MASTERY

This is the most important new functional capability.

The game must systematically teach me how to play without needing the game.

Create a Repertoire system for songs I want to genuinely master.

Allow personal target pieces from existing songs and imported arrangements.

Keep All of Me as my primary personal target.

## Mastery stages

STAGE 1 — DISCOVERY
Listen to the piece and understand its structure.

STAGE 2 — FAMILIARITY
Learn individual hands, positions and small sections with full assistance.

STAGE 3 — COORDINATION
Combine hands at a reduced tempo.

STAGE 4 — FLUENCY
Play smoothly at the intended tempo.

STAGE 5 — INDEPENDENCE
Gradually remove visual and audio assistance.

STAGE 6 — RECALL
Perform sections from memory.

STAGE 7 — PERFORMANCE
Play the entire piece without visual prompts.

STAGE 8 — RETENTION
Return after several days and demonstrate continued independent mastery.

Track these separately from Arcade stars.

A high Arcade score should not automatically indicate independent mastery.

## Assistance fading

Create a configurable system that progressively reduces:

- Finger numbers.
- Note names.
- Highlighted keys.
- Falling notes.
- Staff highlighting.
- Sheet music.
- Metronome.
- Accompaniment.
- Other visual prompts.

Make assistance reduction adaptive and reversible.

If I struggle, temporarily restore appropriate guidance.

## Memory training

Include:

- Recall of individual phrases.
- Starting from different measures.
- Practicing transitions between sections.
- Playing the first few notes without prompts.
- Recalling individual hands independently.
- Random section recall.
- Practicing recovery after mistakes.
- Playing without restarting from the beginning.

Build durable musical memory.

## Independent performance mode

Create a performance mode in which:

- The screen displays a beautiful, minimally distracting environment.
- No falling notes are visible.
- No upcoming notes are revealed.
- The game listens silently to MIDI input.
- I can perform naturally.
- The game evaluates the performance afterward.

Where feasible, support reasonable expressive timing and recovery from small mistakes.

Distinguish strict rhythm-game scoring from genuine musical performance assessment.

## Repertoire dashboard

Show:

- Pieces currently learning.
- Pieces ready for performance.
- Pieces requiring revision.
- Progress by section.
- Current assistance level.
- Last successful unassisted performance.
- Retention history.
- Personal recordings where available.
- Suggested next practice.
- Confidence based on demonstrated performance.

Create a satisfying milestone when a piece is independently mastered.

Make it easy to answer:

"If someone asked me to play something on the piano right now, what could I confidently perform?"

---

# 10. ADAPTIVE PIANO COACHING

Create personalized coaching using actual performance data.

Prioritize deterministic, local functionality without requiring an external AI service.

## Performance analysis

Where supported by the input method, identify:

- Incorrect notes.
- Missed notes.
- Additional notes.
- Early timing.
- Late timing.
- Timing consistency.
- Difficult measures.
- Problematic transitions.
- Right-hand weaknesses.
- Left-hand weaknesses.
- Coordination difficulties.
- Inconsistent note durations.
- Recurring chord mistakes.
- Tempo instability.
- Dependence on assistance.
- Dynamics and velocity consistency.
- Improvement across sessions.

Only evaluate things the input can reliably detect.

Do not claim to know physical fingering, posture or hand tension from MIDI alone.

## Coaching feedback

After a performance, provide a concise assessment.

Example:

"You played 86% of the notes correctly. Most of your difficulty came from the left-hand transition in measures 12–15. Let's isolate those four measures and practice them at 65% speed."

Provide one prominent button to begin the recommended practice.

Prioritize the one or two highest-impact corrections.

## Adaptive practice

Implement:

- Automatic identification of difficult passages.
- Measure-based and phrase-based looping.
- Configurable lead-in and lead-out measures.
- Automatic tempo reduction.
- Gradual tempo increases.
- Targeted repetitions.
- Hand-specific practice.
- Transition practice.
- Reintegration into the complete song.
- Historical performance comparisons.
- Spaced repetition.

Example:

1. Detect difficulty in measures 9–12.
2. Isolate the passage.
3. Reduce tempo appropriately.
4. Allow several successful repetitions.
5. Gradually increase tempo.
6. Include preceding and following measures.
7. Return to the full song.
8. Verify improvement.
9. Revisit the passage in a later session.

Adjust thresholds intelligently.

## Performance visualizations

Consider:

- Color-coded song timelines.
- Measure-level accuracy.
- Keyboard heatmaps.
- Timing distributions.
- Progress over time.
- Hand-specific comparisons.
- Section mastery.
- Assistance dependency.
- Personal best comparisons.

Keep detailed analytics available without cluttering normal gameplay.

---

# 11. ARCADE — PREMIUM RHYTHM-GAME EXPERIENCE

Arcade should feel like an excellent standalone rhythm game built specifically for a real piano.

Preserve existing functionality, including:

- Song imports.
- Difficulty levels.
- Right-hand practice.
- Left-hand practice.
- Both-hand play.
- Slow modes.
- Wait modes.
- Stars.
- Scores.
- Streaks.
- Overdrive.
- Crowd reactions.
- Unlockable themes.
- Personal bests.

Improve existing systems before introducing redundant ones.

## Song library

Redesign song selection into a beautiful music library.

Consider:

- Original illustrated song artwork.
- Large song covers.
- Short audio previews.
- Recently played.
- Favorites.
- Recommendations.
- Search.
- Filters.
- Composer.
- Genre.
- Difficulty.
- Duration.
- Required musical skills.
- Personal bests.
- Mastery indicators.
- Current learning status.
- Resume practice.
- Recommended next difficulty.

Consider selecting a song first and opening a beautifully designed song-detail page.

Allow unrestricted access to practice mode for built-in songs while retaining competitive progression, stars, achievements and cosmetic unlocks.

I should be able to play a song simply because I feel like playing it.

## Gameplay

Enhance the existing luminous falling-note experience through:

- Satisfying perfect-hit effects.
- Clear early, perfect and late indicators.
- Distinct sustained notes.
- Visible energy trails for held notes.
- Better indication of note release.
- Distinct right- and left-hand visual language.
- Clear finger numbers.
- Strong keyboard readability.
- Improved depth and lighting.
- Smoother visual transitions.
- Meaningful streak celebrations.
- Dynamic environmental intensity.
- Dramatic overdrive sequences.
- Reactive lighting synchronized with music.
- Clear song progress.
- Optional upcoming-section indicators.
- Improved countdown visibility.

Introduce progressively richer feedback at meaningful streak milestones.

Keep effects visually subordinate to the notes.

Never compromise timing accuracy or readability for spectacle.

## Performance venues

Create original unlockable environments.

Potential venues:

- An intimate jazz club.
- A candlelit cathedral.
- A rooftop overlooking a nighttime city.
- A moonlit forest.
- A grand concert hall.
- A mountain amphitheater.
- A floating celestial observatory.
- A spectacular fantasy arena.

Give each environment its own atmosphere, lighting and subtle reactions to performance.

The reward for becoming a better pianist should include performing somewhere increasingly spectacular.

## Failure and recovery

When a player struggles, offer:

- Retry immediately.
- Practice the difficult section.
- Reduce tempo.
- Switch to one hand.
- Continue without competitive scoring.
- Return to song selection.

Avoid unnecessarily discouraging beginners.

Competitive failure can remain part of Arcade, but practice should always be available.

## Results screen

Include appropriately selected information such as:

- Score.
- Stars.
- Personal best.
- Accuracy.
- Timing.
- Longest streak.
- Section breakdown.
- Improvement since last attempt.
- Progress toward the next milestone.
- Recommended practice.

Avoid equally emphasizing every metric.

The next useful action should always be obvious.

---

# 12. TODAY'S SESSION — PERSONALIZED DAILY PRACTICE

Create a personalized Today's Session experience.

Allow me to choose approximately:

- 5 minutes.
- 10 minutes.
- 20 minutes.
- 30 minutes.
- 60 minutes.

Generate a session based on:

- Available time.
- Current Journey progress.
- Recent performance.
- Repertoire goals.
- Identified weaknesses.
- Time since last practice.
- Retention needs.
- Recent lesson content.
- Personal preferences.

Example 20-minute session:

- 3 minutes of warm-up.
- 3 minutes of targeted technical exercises.
- 4 minutes of interactive music theory.
- 7 minutes of All of Me practice.
- 3 minutes of enjoyable Arcade performance.

Allow me to adjust or skip activities.

Remember unfinished sessions.

Reduce the mental effort of deciding what to practice.

Preserve existing standalone experiences.

## Motivation philosophy

This is a hobby.

Encourage consistency without guilt, punishment or excessive streak pressure.

Do not make missing a day feel like a professional failure.

Reward returning after an absence.

Recognize genuine musical improvements.

Celebrate meaningful milestones.

Make a five-minute session feel worthwhile.

---

# 13. PROGRESSION AND REWARDS

Review existing XP, ranks, achievements, shop, unlockables and progression systems.

Preserve existing earnings.

Improve the connection between rewards and meaningful musical accomplishments.

Potential achievements:

- First independently played melody.
- First successful two-hand performance.
- First memorized phrase.
- First unassisted song.
- First piece retained after a week.
- First successful chord progression.
- First recognizable composition.
- First sight-reading milestone.
- First flawless performance.
- First successful recovery from a mistake.
- First mastered scale.
- First performance for another person, optionally self-reported.

Potential rewards:

- Performance venues.
- Character cosmetics.
- Piano finishes.
- Environmental details.
- Original visual effects.
- Hidden musical arrangements.
- Collectible artwork.
- Optional theory discoveries.
- World-map transformations.

Avoid unnecessary currencies and complicated economies.

---

# 14. ADDITIONAL CREATIVE OPPORTUNITIES

Evaluate these ideas and incorporate those that materially improve the experience.

LISTENING CHALLENGES
Recognize intervals, rhythms, chord qualities and familiar melodies by ear.

MUSICAL DETECTIVE
Identify an incorrect note, missing chord or unusual rhythmic change.

COMPOSITION SANDBOX
Experiment with simple chord progressions, melodies and accompaniment patterns.

PLAY BY EAR
Hear a short musical phrase and reproduce it on the keyboard.

MUSICAL INTERPRETATION
Compare performances and identify differences in phrasing, articulation, dynamics and emotional impact.

FREE PIANO
Provide an unrestricted environment to play, experiment and optionally record.

PERSONAL RECITAL
Perform independently learned repertoire in a beautiful virtual venue without gameplay interruptions.

WEEKLY REFLECTION
Provide an enjoyable summary of improvements and discoveries with a recommended focus for the coming week.

These are opportunities rather than mandatory immediate features.

Exercise judgment and avoid feature bloat.

---

# 15. KNOWN ISSUES AND IMPROVEMENT CANDIDATES

A preliminary independent review identified the following items.

Investigate and verify each before implementing fixes.

1. World 1 progression may depend on an imported All of Me arrangement.
2. The first Journey lesson may create excessive reading friction before meaningful interaction.
3. Arcade offers limited recovery options following a failed performance.
4. Some world-map labels appear displaced from corresponding landmarks.
5. Several world-map landmarks appear visually crowded or overlapping.
6. The Arcade countdown can overlap luminous falling notes.
7. Some instructions may reference outdated navigation paths, including cloud-save settings.
8. Secondary text can be difficult to read from a piano-playing position.
9. Some lessons still lack interactive demonstrations.
10. The Arcade library can feel overly tabular.
11. Useful features can be difficult to discover.
12. Journey locations need stronger visual differentiation.
13. Verify that scoring thresholds correspond to musical progress.
14. Verify that notes, duration and timing are evaluated appropriately at different difficulty levels and tempos.
15. Verify that assistance and competitive scoring do not inadvertently reward unhelpful playing habits.

Classify each by severity.

Document whether each is confirmed, resolved, already addressed or requires physical-device testing.

Identify additional issues independently.

---

# 16. ENGINEERING AND PERFORMANCE AUDIT

## MIDI and input

Review:

- Device discovery.
- Connection and reconnection.
- Disconnection during gameplay.
- Repeated note handling.
- Simultaneous chords.
- Note-on and note-off handling.
- Sustain pedal behavior.
- Velocity.
- Stuck notes.
- Device switching.
- Input timestamps.
- Duplicate events.
- MIDI and touch interactions.
- MIDI and microphone interactions.
- Keyboard range compatibility.
- Input calibration.

## Audio

Review:

- AudioContext lifecycle.
- iPad and mobile browser audio activation.
- Audio interruption recovery.
- Bluetooth latency.
- Speaker latency.
- Timing calibration.
- Metronome synchronization.
- Backing-track synchronization.
- Audio scheduling.
- Sample loading.
- Polyphony.
- Sustain and release behavior.
- Clipping.
- Double-sounding keys when using a physical piano.

## Gameplay and scoring

Review:

- Timing windows.
- Early and late detection.
- Tempo scaling.
- Simultaneous note scoring.
- Repeated notes.
- Chords.
- Sustained notes.
- Wrong-note penalties.
- Miss detection.
- Partial chord performance.
- Pause and resume.
- Countdown behavior.
- End-of-song behavior.
- Failed runs.
- Restart behavior.
- Practice versus competitive scoring.
- Scoring consistency across input methods.

Ensure gameplay timing is based on an appropriate stable clock and remains independent of rendering performance wherever possible.

## Reliability

Review:

- Tab backgrounding.
- Device sleep.
- Screen rotation.
- Browser resizing.
- Navigation during gameplay.
- Interrupted audio.
- Network disconnection.
- Offline behavior.
- Cloud synchronization.
- Corrupted save handling.
- Storage limits.
- Imported file handling.
- Imported song persistence.
- Memory leaks.
- Event listener accumulation.
- Repeated game starts.
- Long practice sessions.
- Failed asset loading.
- Browser compatibility.

## Performance

Profile:

- Frame rate.
- Frame-time consistency.
- Rendering cost.
- Input responsiveness.
- Audio scheduling.
- Asset sizes.
- Initial loading.
- Memory usage.
- Battery-intensive effects.

Optimize based on measurements.

Preserve the existing lightweight architecture where practical.

Refactor large functions and tightly coupled modules incrementally with regression tests.

Avoid unnecessary framework migrations.

---

# 17. DIAGNOSTICS AND CONTINUOUS IMPROVEMENT

I want to use the game in the real world, identify issues and provide useful diagnostics for future development.

Create an optional Diagnostics section.

Provide:

- Current game version and build identifier.
- Device and browser information.
- Screen resolution.
- Frame rate.
- Frame-time statistics.
- Audio configuration.
- Estimated audio latency.
- Calibration values.
- MIDI connection status.
- Recent runtime errors.
- Recent gameplay sessions.
- Save status.
- Cloud synchronization status.
- Performance warnings.

## Gameplay diagnostic logs

When enabled, capture:

- Song ID.
- Difficulty.
- Tempo.
- Input method.
- Expected notes.
- Received note events.
- Relevant timestamps.
- Timing differences.
- Scoring decisions.
- Misses.
- Pause and resume events.
- Audio interruptions.
- Relevant errors.

Allow me to export a diagnostic report for Claude or ChatGPT to analyze.

Make the report useful to humans and automated coding assistants.

Provide separate options for:

- Export diagnostics.
- Export gameplay session.
- Export full save backup.

Never include access tokens, authentication credentials, private repository contents or raw imported music files in ordinary diagnostic exports.

Ensure exported gameplay information does not unnecessarily reproduce imported compositions.

Keep logging bounded and lightweight.

Do not transmit telemetry externally without permission.

---

# 18. TESTING AND QUALITY ASSURANCE

Expand automated testing around important user journeys.

## Save protection

Test:

- Fresh installation.
- Existing save.
- Historical save formats.
- Populated save.
- Imported songs.
- Existing achievements.
- Interrupted migration.
- Repeated migration.
- Failed migration.
- Corrupted data.
- Conflicting saves.
- Older cloud save.
- Empty cloud save.
- Offline operation.
- Full export and restore.
- Recovery after rollback.

## Gameplay simulations

Create automated input scenarios covering:

- Perfect performance.
- Slightly early performance.
- Slightly late performance.
- Incorrect notes.
- Missed notes.
- Extra notes.
- Repeated notes.
- Chords.
- Sustained notes.
- Rapid passages.
- Alternating hands.
- Pause and resume.
- Device disconnection.
- Song restart.
- End-of-song transitions.

Use synthetic MIDI events where appropriate.

## Visual regression testing

Capture and inspect representative screenshots at:

- iPad landscape.
- iPad portrait.
- Desktop.
- Mobile.
- Relevant smaller and larger resolutions.

Test:

- Text clipping.
- Overlapping UI.
- Off-screen buttons.
- Readability.
- Touch targets.
- Modal behavior.
- Map labels.
- Keyboard alignment.
- Falling-note alignment.
- Gameplay HUD.
- Animations.
- Different effects settings.

## Educational testing

Verify:

- Lesson numbering.
- Musical notation.
- Correct pitches.
- Appropriate finger recommendations.
- Correct audio demonstrations.
- Correct answer evaluation.
- Accurate theory explanations.
- Appropriate progression.
- Consistent terminology.
- Alignment between lessons and subsequent performances.

## Physical-device limitations

Clearly identify anything that cannot be validated without my actual piano, iPad, browser configuration or headphones.

Do not present headless browser testing as equivalent to physical-device verification.

Provide a concise physical-device checklist when necessary.

---

# 19. IMPLEMENTATION ROADMAP

Organize development into the following phases.

## PHASE 0 — DISCOVERY AND PROTECTION

- Repository audit.
- Functionality inventory.
- Architecture assessment.
- Save architecture documentation.
- Backup and restore assessment.
- Development isolation.
- Baseline testing.
- Prioritized roadmap.

## PHASE 1 — RELIABILITY AND USABILITY

- Save and synchronization improvements.
- Confirmed bug fixes.
- Readability.
- Navigation.
- Input and timing reliability.
- Performance improvements.
- Diagnostics.
- Regression testing.

## PHASE 2 — REAL-WORLD MUSICAL MASTERY

- Repertoire system.
- Section practice.
- Adaptive coaching.
- Assistance fading.
- Independent performance.
- Memory training.
- Retention tracking.
- Improved results and recovery.

## PHASE 3 — EDUCATIONAL EXPERIENCE

- Interactive music theory.
- Improved teaching personality.
- Lesson illustrations.
- Interactive demonstrations.
- Optional deeper explorations.
- Personalized daily sessions.
- Curriculum quality review.

## PHASE 4 — JOURNEY TRANSFORMATION

- Original character.
- World 1 visual redesign.
- Unique landmarks.
- Environmental progression.
- Optional pathways.
- Boss encounters.
- Dynamic soundtrack where appropriate.
- Improved progression presentation.

## PHASE 5 — ARCADE TRANSFORMATION

- Song-library redesign.
- Improved song selection.
- Gameplay polish.
- Enhanced visual feedback.
- Performance environments.
- Competitive progression refinement.
- Improved recovery and practice integration.

## PHASE 6 — INTEGRATION AND RELEASE PREPARATION

- Cohesive design review.
- End-to-end testing.
- Visual regression testing.
- Performance optimization.
- Save migration rehearsal.
- Documentation.
- Physical-device testing checklist.
- Release candidate.
- Production approval.

## SUBSEQUENT PHASES

- Additional Journey worlds.
- Expanded curriculum.
- More repertoire.
- Additional musical challenges.
- Creative opportunities validated by actual usage.

Prioritize an exceptional World 1 experience and a small number of exceptional playable songs before expanding content volume.

Use multiple manageable development batches within each phase where appropriate.

Recommend changes to sequencing if warranted.

---

# 20. FIRST DEVELOPMENT BATCH — BEGIN HERE

For this initial session, complete the following work.

## A. Repository discovery

Review:

- CLAUDE.md.
- STATUS.md.
- README.md.
- Existing design documentation.
- GitHub Actions and deployment configuration.
- Source tree.
- Game architecture.
- Existing tests.
- Curriculum structure.
- Relevant implementation files.

Use targeted inspection and efficient programmatic analysis.

Do not load unnecessary generated assets into the conversation.

## B. Current-state assessment

Provide a candid assessment covering:

- Product quality.
- Existing functionality.
- Graphics.
- User experience.
- Educational quality.
- Gameplay.
- Technical maturity.
- Reliability.
- Existing strengths.
- Highest-impact opportunities.

Identify capabilities already present in the game that overlap with this brief.

Identify where the brief should be adjusted.

## C. Save architecture mapping

Document:

- What is saved.
- Where it is saved.
- How it synchronizes.
- How imported songs are stored.
- What existing backups contain.
- What existing backups omit.
- What could cause data loss.
- What is required to guarantee a safe development environment.

Do not touch my production data.

## D. Baseline testing

Where practical, run existing relevant tests in isolation.

Record:

- Passing tests.
- Failing tests.
- Missing dependencies.
- Current known issues.
- Untested scenarios.

Differentiate existing failures from future regressions.

## E. Product roadmap

Create a prioritized implementation roadmap.

For each major work package identify:

- Expected impact.
- Relative effort.
- Dependencies.
- Risks.
- Appropriate execution mode.
- Acceptance criteria.
- Suggested development batch.

Recommend the most efficient sequence.

## F. Independent thought partnership

Tell me:

- What you would preserve.
- What you would change.
- What you disagree with in this brief.
- What I have overlooked.
- Which features are unnecessarily complex.
- Which features would most improve my ability to play piano independently.
- Whether any part of my intended curriculum or progression is counterproductive.

## G. Establish persistent development memory

Create the core project documents described in Section 21.

Keep them concise and avoid duplicating information across documents.

## Initial stop condition

Once this first batch is complete:

- Do not automatically implement the entire redesign.
- Do not initiate multiple specialist packages.
- Do not deploy.
- Provide a concise executive summary.
- Recommend the next development batch.
- Provide the exact copy-ready continuation prompt.
- If a specialist package is warranted, provide its standalone activation prompt instead.

---

# 21. PERSISTENT PROJECT MEMORY AND DOCUMENTATION

Create and maintain the following documents, or integrate them into suitable existing equivalents.

## AETHER_2_MASTER_BRIEF.md

This complete original product brief.

Treat it as the governing long-term product vision.

## AETHER_2_ROADMAP.md

Track:

- Product vision.
- Major objectives.
- Development phases.
- Feature status.
- Priorities.
- Dependencies.
- Completed work.
- Outstanding work.
- Future opportunities.

## SAVE_ARCHITECTURE.md

Track:

- Storage mechanisms.
- Save schema.
- Legacy formats.
- Migration rules.
- Backup procedures.
- Recovery procedures.
- Cloud synchronization.
- Development isolation.
- Compatibility guarantees.
- Known limitations.

## DESIGN_SYSTEM.md

Track:

- Visual identity.
- Typography.
- Colors.
- Spacing.
- Components.
- Animation principles.
- Original assets.
- Responsive behavior.
- Gameplay readability.
- Accessibility.

## QA_LOG.md

Track:

- Confirmed bugs.
- Reproduction steps.
- Severity.
- Root cause.
- Resolution.
- Regression tests.
- Testing results.
- Physical-device testing requirements.

## PRODUCT_DECISIONS.md

Track:

- Significant decisions.
- Alternatives considered.
- Rationale.
- Trade-offs.
- Decisions requiring future review.

## PLAYER_FEEDBACK.md

Maintain a running backlog of my real-world feedback.

Record:

- Observation.
- Context.
- Device.
- Reproduction steps.
- Priority.
- Proposed improvement.
- Resolution.
- Verification status.

## DEVELOPMENT_HANDOFF.md

This is particularly important for token efficiency.

Maintain a concise handoff containing:

- Current branch.
- Relevant commit.
- Current development phase.
- Current batch.
- Completed work.
- Important architectural decisions.
- Relevant file paths.
- Outstanding issues.
- Test status.
- Save-protection status.
- Next recommended development batch.
- Whether specialist orchestration would be valuable.
- Copy-ready continuation prompt.

Ensure future Claude Code sessions can resume efficiently without rereading the entire development history.

Keep the handoff short and current.

Update CLAUDE.md appropriately so future sessions know to consult the handoff, roadmap and relevant sections of this brief.

Avoid automatically loading the entire master brief into every future context when a concise handoff is sufficient.

Preserve existing useful project documentation and instructions.

---

# 22. DEVELOPMENT PRINCIPLES

- Preserve existing functionality.
- Prefer incremental, testable changes.
- Make logical commits.
- Keep the game runnable.
- Avoid unnecessary rewrites.
- Avoid unnecessary external dependencies.
- Do not introduce paid dependencies without approval.
- Do not publish private content.
- Do not commit credentials.
- Do not commit personal imported music.
- Do not modify my production cloud-save repository.
- Do not deploy production changes without approval.
- Verify functionality through actual testing.
- Clearly disclose limitations.
- Maintain a high bar for visual quality.
- Reuse strong existing work.
- Challenge assumptions.
- Take ownership of quality.
- Avoid scope creep that does not materially advance the core objectives.

For major visual redesigns, create representative prototypes or mockups before scaling the design across the game.

For major educational redesigns, create an exceptional prototype lesson before rewriting the entire curriculum.

For major gameplay changes, prove the concept on a representative piece before applying it to every song.

For any persistence changes, prove backward compatibility and recovery before integration.

---

# 23. DEFINITION OF DONE

A feature is not complete simply because code exists.

A feature is complete when:

- It works in the actual player experience.
- It is visually polished.
- It integrates with existing functionality.
- It preserves existing player data.
- It handles relevant edge cases.
- It has appropriate automated tests.
- It has been visually inspected where applicable.
- It performs adequately on target devices where verifiable.
- It is documented.
- It contributes meaningfully to the product objectives.

At the end of each development batch, provide:

1. What was implemented.
2. What changed for the player.
3. What was tested.
4. What remains unverified.
5. Any risks or trade-offs.
6. Save-protection status.
7. The next recommended development batch.
8. A copy-ready continuation prompt.

Include before-and-after screenshots for significant visual changes where possible.

Keep summaries concise.

Do not misrepresent incomplete work as finished.

---

# 24. FINAL PRODUCT PHILOSOPHY

Treat me as an intelligent, curious adult who enjoys discovering how the world works.

I already have plenty of performance metrics, deadlines and obligations in my professional life.

This game is somewhere I come to experience curiosity, creativity, accomplishment, relaxation and enjoyment.

Make me feel like I am discovering a fascinating secret about music every time I open it.

Make me want to explore the next part of the world.

Make me want to play one more song.

Make me excited when I recognize something I learned in a piece of music I hear elsewhere.

Make me increasingly confident sitting down at a real piano.

Remember the distinction between becoming good at a piano game and becoming good at playing the piano.

The game should gradually teach me to need it less.

The greatest possible success is the day I sit down at someone else's piano, without an iPad, without falling notes, without sheet music, and play something beautiful entirely on my own.

That is what we are building.

BEGIN WITH THE FIRST DEVELOPMENT BATCH IN SECTION 20.

Preserve my save. Be ambitious. Be thoughtful. Be efficient.
