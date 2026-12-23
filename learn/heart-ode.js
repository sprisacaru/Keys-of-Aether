// By heart: what is said about Ode to Joy, and how it is cut into phrases. The notes are the Arcade song's (id 'ode').
// at: the step of the phrase an explanation comes before (0 the first; see HRUNGS in js/heart.js).
window.KOA_HEART = window.KOA_HEART || {};
window.KOA_HEART.ode = {
  title: 'Ode to Joy',
  by: 'Beethoven, 1824',
  also: ['r1-07-boss-ode'] /* a Journey stop with the same tune: playing it counts as meeting the piece */,
  line: 'Sixteen bars, 126 notes. You will need to remember about nine bars of it. The rest is repetition, and Beethoven did that part for you.',
  parts: [
    {
      id: 'a1',
      name: 'The question',
      bars: [1, 4],
      shape: 'Up, down past the start, rest on the floor, climb back, stop one step short of home.',
      ideas: [
        {
          at: 0,
          h: 'Nobody remembers fifteen notes',
          t: [
            'Show a chess master a real position for five seconds and they can rebuild nearly all of it. Scatter the same pieces at random and most of the magic goes. They were never remembering pieces. They were remembering what the pieces were <i>up to</i>.',
            'So do not collect notes. Watch what this tune is up to: it climbs two steps, comes down past where it began, sits on the floor, and climbs back. Every move is to the key next door, or stays put.',
            { key: 'One journey, not fifteen notes.' },
          ],
          pic: { hand: 'R' },
          ask: {
            q: 'Hear it, and listen to the last note. Does it sound finished?',
            o: ['Yes, that is home', 'No, it is waiting for something'],
            a: 1,
            yes: 'Exactly. It stops on D, one step above home, and leaves you there. That is why this phrase is called the question, and why you will never confuse it with the next one.',
            no: 'Hear it once more and hum the note you would add. You will probably hum one step lower: C, which is home. It stops on D, so it is a question, and the next phrase is the answer.',
          },
        },
        {
          at: 3,
          h: 'The left hand makes one decision a bar',
          t: [
            'It looks like sixteen notes. It is four answers to one question: <b>home or away?</b> Home is C and G, rocking. Away is the same shape moved down, G and D.',
            'Here: home, away, home, away. It ends away, and that is half the reason the tune sounds unfinished. The left hand is not accompanying the question. It is asking it.',
            { key: 'Remember four words, not sixteen notes.' },
          ],
          pic: { hand: 'L', map: true },
        },
      ],
    },
    {
      id: 'a2',
      name: 'The answer',
      bars: [5, 8],
      like: 'a1',
      shape: 'The question again, but the last bar lands one step lower: home.',
      ideas: [
        {
          at: 0,
          h: 'He copied himself, and that is the point',
          t: [
            'Any exam board would call this phrase padding. Most of it you can already play. But you only understand an answer if you remember the question, so Beethoven makes sure you do: he says the whole thing again and changes the ending.',
          ],
          pic: { hand: 'R', vs: 'a1' },
          ask: {
            q: 'Hear both. What changes?',
            o: ['The first bar', 'Only the last bar', 'A little everywhere'],
            a: 1,
            yes: 'Only the last bar: E, D, D has become D, C, C. The same gesture, one step lower, and now it is home. The left hand agrees, and stays home for the last two bars.',
            no: 'Closer than that. It is the last bar alone: E, D, D has become D, C, C. The same gesture, one step lower, and now it is home. The left hand stays home for the last two bars.',
          },
        },
      ],
    },
    {
      id: 'b',
      name: 'The detour',
      bars: [9, 12],
      shape: 'Three goes at rising from D, then a drop to the lowest note of the tune.',
      ideas: [
        {
          at: 0,
          h: 'By now you should be slightly bored',
          t: [
            'That is by design. Two trips up and down the same stairs, and a third would be wallpaper. So the tune stops climbing and starts to rock: it leaves D, reaches up, and falls back. Three times.',
            {
              ul: [
                'First try: D, D, E, falls to <b>C</b>.',
                'Second, with a quick step in it: D, E-F, E, falls to <b>C</b>.',
                'Third, the same but it only falls to <b>D</b>.',
              ],
            },
            'Then C, D, and the floor gives way: a low <b>G</b>, the only note in the tune outside your five fingers.',
            {
              key: 'That low G is a landmark. If you know where you are going to land, you are never lost on the way.',
            },
          ],
          pic: { hand: 'R', mark: 'low' },
        },
        {
          at: 3,
          h: 'It begins away from home',
          t: [
            'Every other phrase in the piece starts at home. This one starts <b>away</b>: away, home, away, away.',
            'You felt that before you knew it. It is why the detour sounds like stepping outside, although your right hand has hardly moved. The left hand opened the door.',
          ],
          pic: { hand: 'L', map: true },
        },
      ],
    },
    {
      id: 'a3',
      name: 'The answer, again',
      bars: [13, 16],
      like: 'a2',
      shape: 'The answer, note for note. The only new thing is the way in.',
      ideas: [
        {
          at: 0,
          h: 'You already know this one',
          t: [
            'Not nearly: exactly. Every note is the answer from bars 5 to 8. The most useful skill in memorising is noticing what you do not have to learn, and pianists who skip it pay twice.',
            'What <i>is</i> new is the feeling. The detour was there to make you miss the tune, and now it comes back. In the symphony Beethoven brings it in a beat early, as if it could not wait. This version is more polite.',
            {
              key: 'The only new thing is the leap in: from the low G up to E, the widest jump in the tune.',
            },
          ],
          pic: { hand: 'R', vs: 'a2' },
        },
      ],
    },
  ],
  joins: {
    'a1-a2':
      'The question ends on D and the answer starts on E, the next key up. Left hand: from away to home. Say it as you cross: “and home”.',
    'a2-b':
      'The answer ends at home. The detour starts one step up in the right hand, and <b>away</b> in the left. If the left hand moves, you are in the detour. If it stays, you are on your way round in a circle.',
    'b-a3':
      'The big one: right hand from the low G up to E, left hand home. Practise the leap itself, not the bars on either side of it.',
  },
  quiz: [
    {
      q: 'Which note in the tune lies outside the five-finger position?',
      o: ['High G', 'Low G', 'B'],
      a: 1,
      why: 'The low G at the end of the detour.',
    },
    {
      q: 'Which phrase starts with the left hand away from home?',
      o: ['The question', 'The answer', 'The detour'],
      a: 2,
      why: 'Only the detour does.',
    },
    {
      q: 'The question stops on D. Where does the answer stop?',
      o: ['On C, home', 'On D again', 'On E'],
      a: 0,
      why: 'One step lower, on C: home.',
    },
    {
      q: 'How many bars of the last phrase are new?',
      o: ['All four', 'One', 'None'],
      a: 2,
      why: 'None. It is the answer, note for note.',
    },
  ],
};
