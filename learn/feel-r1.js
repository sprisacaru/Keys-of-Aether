// Region 1: the "Feel" part of each stop, the teacher's line before and after playing, a piece to go and listen to, and links to the Arcade.
// ask = what to listen for when the phrase is played two ways; tell = what was different and why it matters.
window.KOA_FEEL = Object.assign(window.KOA_FEEL || {}, {
  'r1-01-landmarks': {
    ask: `Two players, the same notes. One of them is reading a list. The other is saying something. Which is which?`,
    tell: `The one you picked leans towards the top of each line and relaxes at the end, the way your voice does in a sentence. That is called phrasing, and it is the difference between notes and music. You can do it with two notes.`,
    before: `You only have five notes here, so make them count. Let each line have a middle it is heading for.`,
    after: `Play the last line once more with your eyes shut and let the final C be the quietest note of the day.`,
    listen: {
      piece: `Richard Strauss, "Also sprach Zarathustra", the first minute`,
      what: `The trumpet plays your two landmarks, C then G, then the C above. A fifth and an octave: the two purest blends from lesson 1, and it sounds like a sunrise.`,
    },
  },
  'r1-02-steps': {
    ask: `Steps are how voices move. Which of these two sounds sung, and which sounds typed?`,
    tell: `In the sung one, each note is handed on to the next with no gap, and the line swells a little as it climbs. Stepwise tunes want to be smooth: hold each key until the next one is down.`,
    before: `Think of walking, not hopping. Hold each note until the next is sounding.`,
    after: `Try it again as a lullaby: slower, softer, and smoother than feels reasonable.`,
    listen: {
      piece: `"Joy to the World", the first line`,
      what: `It is a major scale walking straight downstairs, eight steps, top to bottom. One of the best-known tunes on earth is lesson 2.`,
    },
  },
  'r1-03-five': {
    ask: `Five fingers, five notes. Listen for which version knows where the top of the phrase is.`,
    tell: `The shaped one grows to the highest note and falls away after it. Up usually means a little more, down a little less. It is the oldest rule of thumb in music and it works nine times out of ten.`,
    before: `Find the highest note in each line before you start. That is where the line is going.`,
    after: `Now break the rule on purpose: play it with the highest note the softest. Notice how strange and private it sounds.`,
    listen: {
      piece: `Mozart, Twelve Variations on "Ah vous dirai-je, Maman" (the tune you know as Twinkle, Twinkle)`,
      what: `The theme is five-finger music, and then Mozart shows twelve different ways to feel about it. Same notes underneath every time.`,
    },
  },
  'r1-04-pulse': {
    ask: `No tune at all this time, only rhythm. Which one makes you want to move?`,
    tell: `The one with life in it leans on the first beat of every bar and lets the half beats sit lighter. A beat is not a row of equal ticks. It has a strong foot and a weak foot, like walking.`,
    before: `Tap your foot. Give beat one a little weight and let the "ands" be light.`,
    after: `Do it once more and exaggerate: make beat one twice as heavy. Too much, but now you know where the dial is.`,
    listen: {
      piece: `Ravel, "Boléro"`,
      what: `One snare drum plays the same two-bar rhythm for fifteen minutes without changing. Everything else grows around it. Proof that a pulse alone can hold a room.`,
    },
  },
  'r1-05-g-home': {
    ask: `The same shapes as before, five notes higher. Does higher feel different? Listen to both.`,
    tell: `Nothing changed but the height, and yet it sounds brighter and a little more eager. The shaped version uses that: it is lighter on its feet. Where on the keyboard a tune sits is part of what it means.`,
    before: `Lighter than you played in C. This is the same tune standing on tiptoe.`,
    after: `Play one line down in the old C position and then up here. Same shape. Which one would you sing to a child, and which to a crowd?`,
    listen: {
      piece: `Petzold, Minuet in G (long credited to Bach, from the notebook he kept for his wife)`,
      what: `A dance in G major. Listen for how it keeps returning to G to rest, the way your thumb does here.`,
    },
  },
  'r1-06-f-home': {
    ask: `Your first black key is in here. Listen for the moment it arrives in each version.`,
    tell: `In the shaped one, the B flat is placed, not hit: a touch softer, a touch later, as if the tune were turning a corner. Black keys are often the expressive notes. Composers reach for them when they want you to notice.`,
    before: `When finger 4 reaches the B flat, do not poke it. Let your hand slide in and lean on it.`,
    after: `Play just the three notes around the B flat, A, B flat, C, five times, and find the gentlest way of doing it.`,
    listen: {
      piece: `Tchaikovsky, "The Nutcracker", the Pas de deux`,
      what: `The big tune is nothing but a major scale coming down, the stencil from lesson 6, and it is one of the most overwhelming things he ever wrote. It is all in how it is played.`,
    },
  },
  'r1-11-left-hand': {
    ask: `Low notes this time. One of these two players thinks the left hand is the dull job. Which?`,
    tell: `The good one gives each bass note weight and lets it ring, like a cello. The bass is the floor everything else stands on. Play it as if it mattered and the whole piece grows.`,
    before: `Slow, full, unhurried. You are the cello section.`,
    after: `Play the line again and sing along an octave higher. If you can sing it, you can shape it.`,
    listen: {
      piece: `Bach, Cello Suite No. 1, the Prelude`,
      what: `One low instrument, alone, no accompaniment, and it sounds complete. This is what a bass line can be when someone believes in it.`,
    },
  },
  'r1-12-together': {
    ask: `Two hands now. In one version they are equals. In the other, one hand is the singer. Which do you prefer?`,
    tell: `The shaped one keeps the left hand under the right: quieter, like a friend humming along. This is called balance, or voicing, and it is the single most audible difference between a beginner and a pianist.`,
    before: `Right hand sings, left hand hums. If you can hear the left hand clearly, it is too loud.`,
    after: `Swap them once for fun: left hand loud, right hand whispering. The tune vanishes. Now you know what balance is for.`,
    listen: {
      piece: `Barber, Adagio for Strings`,
      what: `Eight minutes of tension that keeps almost resolving, from lesson 8, and then does. Notice what your shoulders do at the top.`,
    },
  },
  'r1-13-three-homes': {
    ask: `This piece leaves home twice and comes back. Which version makes the homecoming feel like one?`,
    tell: `The shaped one eases off just before the end and lets the final C arrive slightly late and soft. Arriving is an event. If you rush the last note, nobody knows you are home.`,
    before: `Three places: home, away, further away, home. Let the last line slow down a breath before it lands.`,
    after: `Play only the last two bars, three times, each time taking a little longer to arrive. Find the one that feels like closing a door gently.`,
    listen: {
      piece: `Any twelve-bar blues; Chuck Berry's "Johnny B. Goode" will do nicely`,
      what: `Three chords, I, IV and V, in the same order every twelve bars. Count along and you will hear home, away, and the turn back, exactly as in lesson 9.`,
    },
  },
  'r1-07-boss-ode': {
    arc: 'ode',
    ask: `Ode to Joy, twice. One is correct. One is joyful. Listen for the difference.`,
    tell: `The joyful one grows through each line, gives the third line more urgency, and broadens at the very end. The words sung to it are addressed to Joy herself. Correct is the entry fee. Joy is the piece.`,
    before: `This is a tune about every human being at one party. Play it as if you were glad to be invited.`,
    after: `Once like a hymn, once like a march, as in lesson 10. Then choose which one is yours.`,
    listen: {
      piece: `Beethoven, Symphony No. 9, last movement, from where the cellos and basses first play the tune`,
      what: `It starts almost inaudibly in the lowest strings, with no harmony at all, and is handed up through the orchestra, bigger each time, until the choir takes it. Four statements, one tune, and it never needs to change a note.`,
    },
  },
  'r1-08-heroic-ode': {
    arc: 'ode',
    ask: `Both hands, the whole tune. Which version sounds like one person playing, and which like two people who have not met?`,
    tell: `In the good one, the bass moves with the tune: it swells when the tune swells and waits when the tune waits. Two hands, one breath.`,
    before: `Hold the long notes to the end, let the last line be the loudest, and breathe with the phrases.`,
    after: `Record a take below and listen back. You will hear things you cannot hear while playing. Everyone does.`,
    listen: {
      piece: `The same symphony, a few minutes later: the full orchestra and choir on the tune`,
      what: `The same tune you just played, with well over a hundred people on it. Notice that it is still, underneath, mostly a walk up and down five notes.`,
    },
  },
  'r1-09-elise-rh': {
    arc: 'elise',
    ask: `The famous wobble, twice. In one of them the player is in a hurry. Which?`,
    tell: `The good one hesitates: the wobble starts quietly and hovers, as if deciding, before the tune falls home to A. Für Elise is a question asked very gently. Rush it and it becomes a ringtone.`,
    before: `Quiet. Quieter than that. The wobble is someone working up to saying something.`,
    after: `Play the five-note wobble alone, five times, and each time take a fraction longer over the last E before the fall.`,
    listen: {
      piece: `Beethoven, "Für Elise", complete, in any good recording`,
      what: `Listen past the part everyone knows. Twice the piece breaks into something stormier, and each time the gentle theme comes back unchanged, which is what makes it moving.`,
    },
  },
  'r1-10-elise-both': {
    arc: 'elise',
    ask: `With the left hand in, listen to how the two versions handle the gaps where the hands pass the notes between them.`,
    tell: `In the shaped one you cannot hear the join: the left hand rolls up and the right hand takes over as if it were one hand. That hand-over is the whole technique of this piece.`,
    before: `One long line passed from hand to hand. Nobody should be able to tell where the left hand stops and the right begins.`,
    after: `Try the real thing in the Arcade when you are ready. The Expert version is every note Beethoven wrote.`,
    listen: {
      piece: `Beethoven, "Moonlight" Sonata, first movement`,
      what: `The same idea as the left hand here, broken chords rolling upward in a minor key, sustained for six minutes. Written nine years before Für Elise.`,
    },
  },
  _arcade: {
    ode: 'r1-07-boss-ode',
    elise: 'r1-09-elise-rh',
    clair: 'r1-08-heroic-ode',
    gym: 'r1-08-heroic-ode',
    prel: 'r1-13-three-homes',
  },
});
