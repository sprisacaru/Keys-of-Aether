// Builds lessons/*.json from compact shorthand. Run: node tools/make-lessons.mjs
// Note shorthand: "C4:1:1" = pitch : length in beats : finger. "x:1" = any key (rhythm drill). "r:1" = rest.
import { writeFileSync } from 'node:fs';
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = (n) => {
  const m = /^([A-G])(#|b)?(\d)$/.exec(n);
  if (!m) throw new Error('bad pitch ' + n);
  return PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1);
};
function notes(str, hand = 'R', vel = 0.7) {
  let t = 0;
  const out = [];
  for (const tok of str.trim().split(/\s+/)) {
    if (tok === '|') continue;
    const [p, len, finger] = tok.split(':');
    if (p === 'x') out.push({ pitch: 'any', start: t, len: +len, hand, finger: 0, vel });
    else if (p !== 'r') {
      const ps = p.split('+'),
        fs = finger.split('+');
      ps.forEach((q, i) => out.push({ pitch: midi(q), start: t, len: +len, hand, finger: +fs[i], vel }));
    }
    t += +len;
  }
  return out;
}
/* The backing: one chord name per bar ("G-C" splits a bar in two), played softly under a one-hand piece so it feels
   like music and not a drill. Kept clear of the keys he plays: below the right hand, or above the left (o.high).
   band: how it is played, one word for every eight bars. Not scored, and not notes of the piece. */
const CH = {
  C: [36, 48, 52, 55],
  Am: [33, 48, 52, 57],
  F: [41, 48, 53, 57],
  G: [43, 47, 50, 55],
  Dm: [38, 50, 53, 57],
  D: [38, 50, 54, 57],
  Bb: [34, 46, 50, 53],
};
function backing(o) {
  if (!o.chords) return {};
  const out = [],
    add = (m, t, len) => out.push([m, t, len]);
  o.chords
    .trim()
    .split(/\s+/)
    .forEach((bar, b) => {
      const parts = bar.split('-'),
        w = 4 / parts.length,
        how = o.band[Math.min(o.band.length - 1, Math.floor(b / 8))];
      parts.forEach((name, i) => {
        /* a name ending in ^ is played high and without its bass: for bars where the left hand plays */
        const hi = o.high || name.endsWith('^'),
          up = hi ? 24 : 0,
          [bass, ...tri] = CH[name.replace('^', '')],
          t = b * 4 + i * w;
        if (!hi) add(bass, t, how === 'hold' ? w : w / 2 - 0.1);
        if (how === 'hold') tri.forEach((m) => add(m + up, t, w - 0.1));
        else if (how === 'step') for (let k = 1; k < w; k += 2) tri.forEach((m) => add(m + up, t + k, 0.8));
        else for (let k = 0; k < w * 2; k++) add(tri[[0, 1, 2, 1][k % 4]] + up, t + k / 2, 0.45);
      });
    });
  return { guide: out.sort((a, b) => a[1] - b[1]), band: true };
}
const L = ({ chords, band, high, ...o }, str, left) => ({
  region: 1,
  timeSig: [4, 4],
  key: 'C',
  hand: left ? 'both' : 'R',
  pass: { stars2: 0.7, stars3: 0.9 },
  ...o,
  notes: (o.hand === 'L' ? notes(str, 'L') : notes(str))
    .concat(left ? notes(left, 'L', 0.55) : [])
    .sort((a, b) => a.start - b.start),
  ...(o.hand === 'L' ? { hand: 'L' } : {}),
  ...backing({ chords, band, high }),
});
const lessons = [
  L(
    {
      id: 'r1-01-landmarks',
      title: 'Landmarks, and the notes between',
      tempo: 84,
      chords: 'C C C C C Am C Am G C C C C G G-C C C-F Am C-G Dm-C C C F-C G-C C G C Dm G-C C G C',
      band: ['hold', 'step', 'step', 'arp'],
      skills: ['reading', 'technique'],
      introduces: { pitches: ['C4', 'G4', 'D4', 'E4', 'F4'], lengths: [1, 2] },
      technique: {
        title: 'Sit and shape',
        feel: 'Sit so your forearms are level with the keys. Let your hand hang, then set it on the keys with one finger per white key from C to G: the fingers stay curved, like holding a small ball.',
      },
      theory: [
        {
          staff: { notes: [60] },
          q: 'Middle C',
          a: 'The C nearest the middle of the piano. On the staff it sits on its own short line just below the five lines.',
        },
        {
          staff: { notes: [67] },
          q: 'Treble G',
          a: 'The second line from the bottom of the treble staff. The curl of the treble clef wraps around it: the clef is an old letter G.',
        },
        {
          staff: { notes: [60, 62, 64, 65, 67] },
          q: 'Reading from a landmark',
          a: 'You do not memorise every note. You know two landmarks and read everything else as steps away from them: one step above C, one step below G.',
        },
        {
          staff: { notes: [71, 71], lens: [1, 2] },
          q: 'Quarter and half notes',
          a: 'A filled notehead lasts one beat. A hollow one lasts two.',
        },
      ],
      intro:
        'Thirty-two bars in four rounds. 1: your two landmarks, Middle C and G. 2: step between them. 3: jump, then step back. 4: all of it, nonstop. A soft band plays along.',
    },
    'C4:1:1 C4:1:1 G4:2:5 | G4:1:5 C4:1:1 G4:2:5 | C4:1:1 G4:1:5 C4:1:1 G4:1:5 | C4:2:1 G4:2:5 | C4:1:1 D4:1:2 C4:2:1 | C4:1:1 D4:1:2 E4:2:3 | E4:1:3 D4:1:2 C4:1:1 D4:1:2 | E4:2:3 C4:2:1 | G4:1:5 F4:1:4 G4:2:5 | G4:1:5 F4:1:4 E4:2:3 | E4:1:3 F4:1:4 G4:1:5 F4:1:4 | E4:2:3 G4:2:5 | C4:1:1 D4:1:2 E4:1:3 F4:1:4 | G4:2:5 G4:2:5 | G4:1:5 F4:1:4 E4:1:3 D4:1:2 | C4:2:1 C4:2:1 | C4:1:1 G4:1:5 F4:1:4 G4:1:5 | E4:2:3 C4:2:1 | G4:1:5 C4:1:1 D4:1:2 E4:1:3 | F4:2:4 G4:2:5 | G4:1:5 F4:1:4 E4:1:3 F4:1:4 | G4:2:5 C4:2:1 | C4:1:1 D4:1:2 E4:1:3 F4:1:4 | G4:1:5 F4:1:4 E4:1:3 D4:1:2 | C4:1:1 C4:1:1 G4:1:5 G4:1:5 | F4:1:4 E4:1:3 D4:2:2 | G4:1:5 G4:1:5 C4:1:1 C4:1:1 | D4:1:2 E4:1:3 F4:2:4 | G4:1:5 F4:1:4 E4:1:3 D4:1:2 | C4:1:1 D4:1:2 E4:1:3 F4:1:4 | G4:1:5 F4:1:4 E4:1:3 D4:1:2 | C4:2:1 C4:2:1',
  ),
  L(
    {
      id: 'r1-02-steps',
      title: 'Steps: C D E',
      tempo: 92,
      chords: 'C C C C C-G C G G-C Am C G G C-G G F-G C-G C-G C C-G C C G C-G C C C G C C C G C',
      band: ['hold', 'step', 'step', 'arp'],
      skills: ['reading', 'technique'],
      introduces: { pitches: ['D4', 'E4'], lengths: [] },
      technique: {
        title: 'One finger per key',
        feel: 'Fingers 1, 2, 3 rest on C, D, E. Press with the fingertip and keep the other fingers resting on their keys, not lifted.',
      },
      theory: [
        {
          staff: { notes: [60, 62, 64] },
          q: 'Step',
          a: 'On the staff, a step is the move from a line to the very next space, or a space to the very next line. Each line and each space is one letter, so a step is one letter: C to D, D to E. On the keys it is the next white key.',
        },
      ],
      intro:
        'Thirty-two bars on three keys. Two rounds of steps, then two tunes you know: Hot Cross Buns and Mary Had a Little Lamb. Follow the shape, not the names.',
    },
    'C4:1:1 D4:1:2 E4:2:3 | E4:1:3 D4:1:2 C4:2:1 | C4:1:1 D4:1:2 E4:1:3 D4:1:2 | C4:2:1 E4:2:3 | E4:1:3 E4:1:3 D4:1:2 D4:1:2 | C4:1:1 D4:1:2 E4:2:3 | D4:1:2 E4:1:3 D4:1:2 C4:1:1 | D4:2:2 C4:2:1 | E4:1:3 D4:1:2 E4:1:3 D4:1:2 | C4:1:1 D4:1:2 E4:2:3 | D4:1:2 C4:1:1 D4:1:2 E4:1:3 | D4:2:2 D4:2:2 | E4:1:3 E4:1:3 D4:1:2 C4:1:1 | D4:1:2 E4:1:3 D4:2:2 | C4:1:1 C4:1:1 D4:1:2 D4:1:2 | E4:2:3 D4:2:2 | E4:2:3 D4:2:2 | C4:2:1 C4:2:1 | E4:2:3 D4:2:2 | C4:2:1 C4:2:1 | C4:1:1 C4:1:1 C4:1:1 C4:1:1 | D4:1:2 D4:1:2 D4:1:2 D4:1:2 | E4:2:3 D4:2:2 | C4:2:1 C4:2:1 | E4:1:3 D4:1:2 C4:1:1 D4:1:2 | E4:1:3 E4:1:3 E4:2:3 | D4:1:2 D4:1:2 D4:2:2 | E4:1:3 E4:1:3 E4:2:3 | E4:1:3 D4:1:2 C4:1:1 D4:1:2 | E4:1:3 E4:1:3 E4:1:3 E4:1:3 | D4:1:2 D4:1:2 E4:1:3 D4:1:2 | C4:2:1 C4:2:1',
  ),
  L(
    {
      id: 'r1-03-five',
      title: 'Five fingers, C to G',
      tempo: 96,
      chords:
        'C C F-G C C Dm G-C C C-G C-F C Dm C-F G C G-C C C G C C C G-C C C G C C C G C C C^ C^ F^-G^ C^ C^ Dm^ G^-C^ C^',
      band: ['hold', 'step', 'step', 'arp', 'hold'],
      skills: ['technique', 'reading'],
      introduces: { pitches: ['F4', 'C3', 'D3', 'E3', 'F3', 'G3'], lengths: [] },
      technique: {
        title: 'Loose wrist',
        feel: 'Your wrist floats level with your hand. If the forearm tightens, stop, shake the hand out and start slower.',
      },
      theory: [
        {
          staff: { notes: [60, 64, 67] },
          q: 'Skip',
          a: 'Jumping over one letter: line to the next line, or space to the next space. On the keys you skip one white key. C to E is a skip; so is E to G.',
        },
      ],
      intro:
        'Forty bars with all five fingers. Steps, then skips, then two whole tunes: Mary Had a Little Lamb (the full version this time) and the German folk song Lightly Row. The last eight bars are for the left hand alone, in its own colour: pinky on the C below Middle C, thumb on G, and the opening again, mirrored.',
    },
    'C4:1:1 D4:1:2 E4:1:3 F4:1:4 | G4:2:5 E4:2:3 | F4:1:4 E4:1:3 D4:1:2 C4:1:1 | E4:2:3 C4:2:1 | C4:1:1 E4:1:3 G4:1:5 E4:1:3 | F4:1:4 D4:1:2 F4:2:4 | G4:1:5 F4:1:4 E4:1:3 D4:1:2 | C4:2:1 C4:2:1 | C4:1:1 E4:1:3 D4:1:2 F4:1:4 | E4:1:3 G4:1:5 F4:1:4 D4:1:2 | C4:1:1 G4:1:5 E4:1:3 G4:1:5 | F4:2:4 D4:2:2 | E4:1:3 C4:1:1 F4:1:4 D4:1:2 | G4:1:5 E4:1:3 F4:1:4 D4:1:2 | C4:1:1 E4:1:3 G4:1:5 E4:1:3 | D4:2:2 C4:2:1 | E4:1:3 D4:1:2 C4:1:1 D4:1:2 | E4:1:3 E4:1:3 E4:2:3 | D4:1:2 D4:1:2 D4:2:2 | E4:1:3 G4:1:5 G4:2:5 | E4:1:3 D4:1:2 C4:1:1 D4:1:2 | E4:1:3 E4:1:3 E4:1:3 E4:1:3 | D4:1:2 D4:1:2 E4:1:3 D4:1:2 | C4:2:1 C4:2:1 | G4:1:5 E4:1:3 E4:2:3 | F4:1:4 D4:1:2 D4:2:2 | C4:1:1 D4:1:2 E4:1:3 F4:1:4 | G4:1:5 G4:1:5 G4:2:5 | G4:1:5 E4:1:3 E4:2:3 | F4:1:4 D4:1:2 D4:2:2 | C4:1:1 E4:1:3 G4:1:5 G4:1:5 | C4:2:1 C4:2:1 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4',
    'r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | C3:1:5 D3:1:4 E3:1:3 F3:1:2 | G3:2:1 E3:2:3 | F3:1:2 E3:1:3 D3:1:4 C3:1:5 | E3:2:3 C3:2:5 | C3:1:5 E3:1:3 G3:1:1 E3:1:3 | F3:1:2 D3:1:4 F3:2:2 | G3:1:1 F3:1:2 E3:1:3 D3:1:4 | C3:2:5 C3:2:5',
  ),
  L(
    {
      id: 'r1-04-pulse',
      title: 'Pulse drill, with half beats',
      tempo: 92,
      chords: 'C G Am F C G Am F C G Am F C G Am F C G Am F C G Am F C G Am F C G F-G C',
      band: ['step', 'step', 'arp', 'arp'],
      skills: ['rhythm'],
      introduces: { pitches: [], lengths: [0.5] },
      technique: {
        title: 'Count out loud',
        feel: 'Say "1 and 2 and 3 and 4 and" with the beat. Quarter notes land on the numbers. Eighth notes land on the numbers and the "ands".',
      },
      theory: [
        {
          staff: { notes: [71, 71, 71], lens: [0.5, 1, 2] },
          q: 'Eighth, quarter, half',
          a: 'An eighth note has a flag and lasts half a beat: two fit in one beat. A quarter lasts one beat, a half note two.',
        },
      ],
      intro:
        'You are the drummer. Tap ANY key, with a band behind you, for thirty-two bars. 1: beats and halves. 2: gaps to leave empty. 3: hits between the beats. 4: the solo.',
    },
    'x:1 x:1 x:1 x:1 | x:2 x:2 | x:1 x:.5 x:.5 x:1 x:1 | x:.5 x:.5 x:.5 x:.5 x:2 | x:1 x:1 x:.5 x:.5 x:1 | x:2 x:.5 x:.5 x:1 | x:.5 x:.5 x:1 x:.5 x:.5 x:1 | x:1 x:1 x:2 | x:.5 x:.5 x:1 x:.5 x:.5 x:1 | x:.5 x:.5 x:.5 x:.5 x:1 x:1 | x:1 x:.5 x:.5 x:.5 x:.5 x:1 | x:2 x:1 x:1 | x:.5 x:.5 x:.5 x:.5 x:.5 x:.5 x:1 | x:1 r:1 x:1 r:1 | x:.5 x:.5 r:1 x:.5 x:.5 r:1 | x:.5 x:.5 x:.5 x:.5 x:2 | x:1 x:.5 x:1 x:.5 x:1 | x:1 x:.5 x:1 x:.5 x:1 | x:.5 x:1 x:.5 x:1 x:1 | x:2 r:1 x:1 | r:1 x:1 r:1 x:1 | r:.5 x:.5 r:.5 x:.5 r:.5 x:.5 r:.5 x:.5 | x:.5 x:1 x:.5 x:2 | x:1 x:1 x:2 | x:.5 x:.5 x:.5 x:.5 x:.5 x:.5 x:.5 x:.5 | x:1 x:.5 x:1 x:.5 x:1 | x:.5 x:.5 x:.5 x:.5 x:.5 x:.5 x:.5 x:.5 | x:.5 x:.5 x:1 x:2 | x:.5 x:1 x:.5 x:.5 x:1 x:.5 | x:.5 x:.5 x:.5 x:.5 x:1 x:1 | x:.5 x:.5 x:.5 x:.5 x:.5 x:.5 x:.5 x:.5 | x:1 x:1 x:2',
  ),
  L(
    {
      id: 'r1-05-g-home',
      title: 'Same shape, new home: G',
      tempo: 92,
      chords:
        'G G C-G D-G G D G G G-D G G-D G-D G D-G Am-D G G G G G C C-G G-D D G G G G C C-G D G G^ G^ G^ G^ G^ D^ D^ G^',
      band: ['hold', 'step', 'step', 'arp', 'hold'],
      skills: ['technique', 'reading'],
      introduces: { pitches: ['A4', 'B4', 'C5', 'D5'], lengths: [] },
      technique: {
        title: 'Move the whole hand',
        feel: 'Slide your arm so the thumb sits on G. Finger 1 is not "C": finger numbers describe the hand, not the key.',
      },
      theory: [
        {
          staff: { notes: [67, 69, 71, 72, 74] },
          q: 'Five-finger pattern',
          a: 'Five neighbouring notes under five fingers. The same pattern can start on any key.',
        },
      ],
      intro:
        'Forty bars with your thumb on G. Two rounds of the five-finger shape with half beats, then the whole chorus of Jingle Bells. In the last eight bars the left hand joins, in its own colour: thumb on the G below Middle C, two long notes a bar under the opening shape. Land both hands together on beat 1.',
    },
    'G4:1:1 A4:1:2 B4:1:3 C5:1:4 | D5:2:5 B4:2:3 | C5:.5:4 B4:.5:3 A4:1:2 B4:1:3 G4:1:1 | A4:2:2 G4:2:1 | G4:1:1 B4:1:3 D5:1:5 B4:1:3 | C5:.5:4 D5:.5:5 C5:.5:4 B4:.5:3 A4:2:2 | D5:1:5 C5:1:4 B4:1:3 A4:1:2 | G4:2:1 G4:2:1 | G4:.5:1 A4:.5:2 B4:1:3 A4:.5:2 B4:.5:3 C5:1:4 | B4:.5:3 C5:.5:4 D5:1:5 B4:2:3 | D5:.5:5 C5:.5:4 B4:1:3 C5:.5:4 B4:.5:3 A4:1:2 | B4:.5:3 A4:.5:2 G4:1:1 A4:2:2 | G4:1:1 D5:1:5 B4:1:3 D5:1:5 | C5:1:4 A4:1:2 B4:1:3 G4:1:1 | A4:.5:2 B4:.5:3 C5:.5:4 B4:.5:3 A4:1:2 D5:1:5 | G4:2:1 G4:2:1 | B4:1:3 B4:1:3 B4:2:3 | B4:1:3 B4:1:3 B4:2:3 | B4:1:3 D5:1:5 G4:1:1 A4:1:2 | B4:2:3 B4:2:3 | C5:1:4 C5:1:4 C5:1:4 C5:1:4 | C5:1:4 B4:1:3 B4:1:3 B4:.5:3 B4:.5:3 | B4:1:3 A4:1:2 A4:1:2 B4:1:3 | A4:2:2 D5:2:5 | B4:1:3 B4:1:3 B4:2:3 | B4:1:3 B4:1:3 B4:2:3 | B4:1:3 D5:1:5 G4:1:1 A4:1:2 | B4:2:3 B4:2:3 | C5:1:4 C5:1:4 C5:1:4 C5:1:4 | C5:1:4 B4:1:3 B4:1:3 B4:.5:3 B4:.5:3 | D5:1:5 D5:1:5 C5:1:4 A4:1:2 | G4:2:1 G4:2:1 | G4:1:1 A4:1:2 B4:1:3 C5:1:4 | D5:2:5 B4:2:3 | C5:.5:4 B4:.5:3 A4:1:2 B4:1:3 G4:1:1 | A4:2:2 G4:2:1 | G4:1:1 B4:1:3 D5:1:5 B4:1:3 | C5:.5:4 D5:.5:5 C5:.5:4 B4:.5:3 A4:2:2 | D5:1:5 C5:1:4 B4:1:3 A4:1:2 | G4:2:1 G4:2:1',
    'r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | G3:2:1 G3:2:1 | G3:2:1 G3:2:1 | G3:2:1 G3:2:1 | G3:2:1 G3:2:1 | G3:2:1 G3:2:1 | D3:2:4 D3:2:4 | D3:2:4 D3:2:4 | G3:2:1 G3:2:1',
  ),
  L(
    {
      id: 'r1-06-f-home',
      title: 'New home: F + black key',
      key: 'F',
      tempo: 92,
      chords:
        'F F Bb-F C-F F Bb-C C-F F F-C F F-Bb F-C Bb-F Bb-F C F F F F F F F F C F F F Bb-F F F-C F F F^ F^ F^ F^ F^ F^ C^ F^',
      band: ['hold', 'step', 'step', 'arp', 'hold'],
      skills: ['technique', 'theory'],
      introduces: { pitches: ['Bb4'], lengths: [] },
      technique: {
        title: 'Reach in for black keys',
        feel: 'Finger 4 plays the black key. Move your hand slightly toward the back of the keys instead of twisting the wrist.',
      },
      theory: [
        {
          staff: { notes: [69, 70], key: 'F' },
          q: 'Flat (♭)',
          a: 'A flat lowers a note to the very next key on the left. B flat is the black key just left of B. On the staff it sits on the B line with a ♭ sign in front, because black keys have no line or space of their own.',
        },
      ],
      intro:
        'Forty bars with your thumb on F and finger 4 on B flat. Two rounds of the shape, then When the Saints Go Marching In. Watch for the empty first beats. In the last eight bars the left hand joins, in its own colour: finger 2 on the F below Middle C, two long notes a bar under the opening shape.',
    },
    'F4:1:1 G4:1:2 A4:1:3 Bb4:1:4 | C5:2:5 A4:2:3 | Bb4:.5:4 A4:.5:3 G4:1:2 A4:1:3 F4:1:1 | G4:2:2 F4:2:1 | F4:1:1 A4:1:3 C5:1:5 A4:1:3 | Bb4:.5:4 C5:.5:5 Bb4:.5:4 A4:.5:3 G4:2:2 | C5:1:5 Bb4:1:4 A4:1:3 G4:1:2 | F4:2:1 F4:2:1 | F4:.5:1 G4:.5:2 A4:1:3 G4:.5:2 A4:.5:3 Bb4:1:4 | A4:.5:3 Bb4:.5:4 C5:1:5 A4:2:3 | C5:1:5 Bb4:.5:4 A4:.5:3 Bb4:1:4 A4:.5:3 G4:.5:2 | A4:1:3 F4:1:1 G4:2:2 | F4:1:1 Bb4:1:4 A4:1:3 C5:1:5 | Bb4:1:4 G4:1:2 A4:1:3 F4:1:1 | G4:.5:2 A4:.5:3 Bb4:.5:4 A4:.5:3 G4:1:2 C5:1:5 | F4:2:1 F4:2:1 | r:1 F4:1:1 A4:1:3 Bb4:1:4 | C5:2:5 C5:2:5 | r:1 F4:1:1 A4:1:3 Bb4:1:4 | C5:2:5 C5:2:5 | r:1 F4:1:1 A4:1:3 Bb4:1:4 | C5:2:5 A4:2:3 | F4:2:1 A4:2:3 | G4:2:2 G4:2:2 | r:1 A4:1:3 A4:1:3 G4:1:2 | F4:2:1 r:1 F4:1:1 | A4:1:3 C5:1:5 C5:1:5 C5:1:5 | Bb4:2:4 A4:1:3 Bb4:1:4 | C5:2:5 A4:2:3 | F4:2:1 G4:2:2 | F4:2:1 C5:2:5 | F4:2:1 F4:2:1 | F4:1:1 G4:1:2 A4:1:3 Bb4:1:4 | C5:2:5 A4:2:3 | Bb4:.5:4 A4:.5:3 G4:1:2 A4:1:3 F4:1:1 | G4:2:2 F4:2:1 | F4:1:1 A4:1:3 C5:1:5 A4:1:3 | Bb4:.5:4 C5:.5:5 Bb4:.5:4 A4:.5:3 G4:2:2 | C5:1:5 Bb4:1:4 A4:1:3 G4:1:2 | F4:2:1 F4:2:1',
    'r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | F3:2:2 F3:2:2 | F3:2:2 F3:2:2 | F3:2:2 F3:2:2 | F3:2:2 F3:2:2 | F3:2:2 F3:2:2 | F3:2:2 F3:2:2 | C3:2:5 C3:2:5 | F3:2:2 F3:2:2',
  ),
  L(
    {
      id: 'r1-11-left-hand',
      title: 'The left hand',
      hand: 'L',
      tempo: 84,
      chords: 'C C F-G C C Dm G-C C C G C Dm C-F C G C C G C C C G C C C C G G C G C C',
      band: ['hold', 'step', 'step', 'hold'],
      high: true,
      skills: ['technique', 'reading'],
      introduces: { pitches: [], lengths: [] },
      technique: {
        title: 'Mirror image',
        feel: 'Left pinky (5) on the C below Middle C, thumb (1) on G. The finger numbers run the other way: going up the keys, the left hand counts 5, 4, 3, 2, 1.',
      },
      theory: [
        {
          staff: { clef: 'bass', notes: [48, 50, 52, 53, 55] },
          q: 'Bass clef',
          a: 'The lower staff, for lower notes. Its two dots sit either side of the F line: the clef is an old letter F. The same line-space-line logic applies, but the lines have different letters than in the treble staff, so learn it by its own landmark, F.',
        },
      ],
      intro:
        'Left hand alone, thirty-two bars on the bass staff. Steps, then wide moves, then Lightly Row down low, then the rolling pattern left hands play in half of all piano music.',
    },
    'C3:1:5 D3:1:4 E3:1:3 F3:1:2 | G3:2:1 E3:2:3 | F3:1:2 E3:1:3 D3:1:4 C3:1:5 | E3:2:3 C3:2:5 | C3:1:5 E3:1:3 G3:1:1 E3:1:3 | F3:.5:2 E3:.5:3 D3:1:4 F3:2:2 | G3:1:1 F3:1:2 E3:1:3 D3:1:4 | C3:2:5 C3:2:5 | C3:1:5 G3:1:1 E3:1:3 G3:1:1 | D3:1:4 G3:1:1 F3:1:2 G3:1:1 | C3:1:5 E3:1:3 G3:1:1 E3:1:3 | F3:2:2 D3:2:4 | E3:.5:3 F3:.5:2 G3:1:1 F3:.5:2 E3:.5:3 D3:1:4 | C3:1:5 G3:1:1 E3:1:3 C3:1:5 | D3:.5:4 E3:.5:3 F3:.5:2 E3:.5:3 D3:1:4 G3:1:1 | C3:2:5 C3:2:5 | G3:1:1 E3:1:3 E3:2:3 | F3:1:2 D3:1:4 D3:2:4 | C3:1:5 D3:1:4 E3:1:3 F3:1:2 | G3:1:1 G3:1:1 G3:2:1 | G3:1:1 E3:1:3 E3:2:3 | F3:1:2 D3:1:4 D3:2:4 | C3:1:5 E3:1:3 G3:1:1 G3:1:1 | C3:2:5 C3:2:5 | C3:1:5 G3:1:1 E3:1:3 G3:1:1 | C3:1:5 G3:1:1 E3:1:3 G3:1:1 | D3:1:4 G3:1:1 F3:1:2 G3:1:1 | D3:1:4 G3:1:1 F3:1:2 G3:1:1 | C3:1:5 G3:1:1 E3:1:3 G3:1:1 | D3:1:4 G3:1:1 F3:1:2 G3:1:1 | E3:1:3 D3:1:4 C3:1:5 D3:1:4 | C3:2:5 C3:2:5',
  ),
  L(
    {
      id: 'r1-12-together',
      title: 'Hands together',
      tempo: 80,
      skills: ['technique', 'reading', 'rhythm'],
      introduces: { pitches: [], lengths: [4] },
      technique: {
        title: 'Two hands, one pulse',
        feel: 'The left hand holds one long note per bar while the right hand moves. Land both hands together on beat 1, then let the left hand simply rest on its key.',
      },
      theory: [
        {
          staff: { notes: [72], lens: [4] },
          q: 'Whole note',
          a: 'Lasts four beats, a whole bar in 4/4. An open notehead with no stem.',
        },
        {
          q: 'The grand staff',
          a: 'Treble staff on top for the right hand, bass staff below for the left, read at the same time. Middle C sits on a short line exactly between them: the two staves are one continuous ladder of notes.',
        },
      ],
      intro:
        'Both hands, twenty-four bars in three rounds. 1: the left hand holds one note a bar. 2: it changes twice a bar. 3: it rolls under Lightly Row. Read both staves as one picture.',
    },
    'E4:1:3 D4:1:2 C4:2:1 | E4:1:3 F4:1:4 G4:2:5 | G4:.5:5 F4:.5:4 E4:1:3 D4:1:2 E4:1:3 | D4:2:2 D4:2:2 | E4:1:3 D4:1:2 C4:2:1 | E4:1:3 F4:1:4 G4:2:5 | F4:1:4 E4:.5:3 D4:.5:2 E4:1:3 D4:1:2 | C4:4:1 | C4:1:1 E4:1:3 G4:1:5 E4:1:3 | F4:.5:4 E4:.5:3 D4:1:2 G4:2:5 | E4:1:3 G4:1:5 F4:1:4 D4:1:2 | E4:2:3 C4:2:1 | C4:.5:1 D4:.5:2 E4:1:3 F4:.5:4 E4:.5:3 D4:1:2 | G4:1:5 E4:1:3 F4:1:4 D4:1:2 | E4:.5:3 F4:.5:4 G4:1:5 F4:1:4 D4:1:2 | C4:4:1 | G4:1:5 E4:1:3 E4:2:3 | F4:1:4 D4:1:2 D4:2:2 | C4:1:1 D4:1:2 E4:1:3 F4:1:4 | G4:1:5 G4:1:5 G4:2:5 | G4:1:5 E4:1:3 E4:2:3 | F4:1:4 D4:1:2 D4:2:2 | C4:1:1 E4:1:3 G4:1:5 G4:1:5 | C4:4:1',
    'C3:4:5 | C3:4:5 | G3:4:1 | G3:4:1 | C3:4:5 | C3:4:5 | G3:4:1 | C3:4:5 | C3:2:5 E3:2:3 | D3:2:4 G3:2:1 | C3:2:5 G3:2:1 | C3:4:5 | C3:2:5 G3:2:1 | C3:2:5 G3:2:1 | C3:2:5 G3:2:1 | C3:4:5 | C3:1:5 G3:1:1 E3:1:3 G3:1:1 | D3:1:4 G3:1:1 F3:1:2 G3:1:1 | C3:1:5 G3:1:1 E3:1:3 G3:1:1 | C3:2:5 E3:2:3 | C3:1:5 G3:1:1 E3:1:3 G3:1:1 | D3:1:4 G3:1:1 F3:1:2 G3:1:1 | C3:2:5 G3:2:1 | C3:4:5',
  ),
  L(
    {
      id: 'r1-13-three-homes',
      title: 'Three homes, one piece',
      key: 'F',
      tempo: 92,
      chords: 'C G-C G D-G F C-F C C C G-C G D-G F C-F C-G C G F C G F C G C',
      band: ['hold', 'step', 'arp'],
      skills: ['technique', 'reading'],
      introduces: { pitches: [], lengths: [] },
      technique: {
        title: 'Shift in the gap',
        feel: 'After each long note, lift and move the whole arm to the next position: thumb to G, then thumb to F, then back to C. Look ahead at the staff during the long note.',
      },
      theory: [
        {
          q: 'Position shift',
          a: 'Real music rarely stays under five fingers. Players move the hand during long notes or rests. The fingering numbers tell you where a new position starts: a sudden finger 1 on a higher note means "move here".',
        },
      ],
      intro:
        'Twenty-four bars, three hand positions: C, then G, then F with its B flat, then home. In round 1 you get two bars in each. By round 3 the hand moves every bar.',
    },
    'C4:1:1 E4:1:3 G4:2:5 | G4:.5:5 F4:.5:4 E4:.5:3 D4:.5:2 C4:2:1 | G4:1:1 B4:1:3 D5:2:5 | D5:.5:5 C5:.5:4 B4:.5:3 A4:.5:2 G4:2:1 | F4:1:1 A4:1:3 C5:2:5 | C5:.5:5 Bb4:.5:4 A4:.5:3 G4:.5:2 F4:2:1 | C4:1:1 D4:1:2 E4:1:3 G4:1:5 | C4:4:1 | E4:.5:3 F4:.5:4 G4:1:5 E4:1:3 C4:1:1 | D4:1:2 F4:1:4 E4:2:3 | B4:.5:3 C5:.5:4 D5:1:5 B4:1:3 G4:1:1 | A4:1:2 C5:1:4 B4:2:3 | A4:.5:3 Bb4:.5:4 C5:1:5 A4:1:3 F4:1:1 | G4:1:2 Bb4:1:4 A4:2:3 | E4:1:3 G4:1:5 F4:.5:4 E4:.5:3 D4:1:2 | C4:2:1 r:2 | G4:1:1 B4:1:3 D5:2:5 | F4:1:1 A4:1:3 C5:2:5 | C4:1:1 E4:1:3 G4:2:5 | G4:1:1 A4:.5:2 B4:.5:3 D5:2:5 | F4:1:1 G4:.5:2 A4:.5:3 C5:2:5 | C4:1:1 D4:.5:2 E4:.5:3 G4:2:5 | G4:.5:5 F4:.5:4 E4:.5:3 D4:.5:2 E4:1:3 D4:1:2 | C4:4:1',
  ),
  L(
    {
      id: 'r1-07-boss-ode',
      title: 'MINI-BOSS · Ode to Joy',
      boss: true,
      tempo: 96,
      skills: ['technique', 'reading', 'rhythm'],
      introduces: { pitches: [], lengths: [1.5] },
      technique: {
        title: 'Breathe and look ahead',
        feel: 'Keep your eyes one note ahead on the staff. In the third line the tune dips below your hand: the left thumb takes that one low G.',
      },
      theory: [
        {
          staff: { notes: [64, 62, 62], lens: [1.5, 0.5, 2] },
          q: 'Dotted note',
          a: 'A dot adds half the note\'s length again. A dotted quarter lasts one and a half beats; the eighth note after it fills the rest of beat two. Count "1, 2-and".',
        },
        {
          q: 'Form: A A B A',
          a: 'Sixteen bars in four lines. Line 1 asks a question and ends on D. Line 2 answers and lands on C. Line 3 wanders off. Line 4 brings the answer back. Most tunes you know are built like this.',
        },
      ],
      intro:
        'Beethoven, 1824. The whole tune twice, thirty-two bars. First time: right hand alone, with one low G for the left. Second time: the left hand joins with long bass notes.',
    },
    'E4:1:3 E4:1:3 F4:1:4 G4:1:5 | G4:1:5 F4:1:4 E4:1:3 D4:1:2 | C4:1:1 C4:1:1 D4:1:2 E4:1:3 | E4:1.5:3 D4:.5:2 D4:2:2 | E4:1:3 E4:1:3 F4:1:4 G4:1:5 | G4:1:5 F4:1:4 E4:1:3 D4:1:2 | C4:1:1 C4:1:1 D4:1:2 E4:1:3 | D4:1.5:2 C4:.5:1 C4:2:1 | D4:1:2 D4:1:2 E4:1:3 C4:1:1 | D4:1:2 E4:.5:3 F4:.5:4 E4:1:3 C4:1:1 | D4:1:2 E4:.5:3 F4:.5:4 E4:1:3 D4:1:2 | C4:1:1 D4:1:2 r:2 | E4:1:3 E4:1:3 F4:1:4 G4:1:5 | G4:1:5 F4:1:4 E4:1:3 D4:1:2 | C4:1:1 C4:1:1 D4:1:2 E4:1:3 | D4:1.5:2 C4:.5:1 C4:2:1 | E4:1:3 E4:1:3 F4:1:4 G4:1:5 | G4:1:5 F4:1:4 E4:1:3 D4:1:2 | C4:1:1 C4:1:1 D4:1:2 E4:1:3 | E4:1.5:3 D4:.5:2 D4:2:2 | E4:1:3 E4:1:3 F4:1:4 G4:1:5 | G4:1:5 F4:1:4 E4:1:3 D4:1:2 | C4:1:1 C4:1:1 D4:1:2 E4:1:3 | D4:1.5:2 C4:.5:1 C4:2:1 | D4:1:2 D4:1:2 E4:1:3 C4:1:1 | D4:1:2 E4:.5:3 F4:.5:4 E4:1:3 C4:1:1 | D4:1:2 E4:.5:3 F4:.5:4 E4:1:3 D4:1:2 | C4:1:1 D4:1:2 r:2 | E4:1:3 E4:1:3 F4:1:4 G4:1:5 | G4:1:5 F4:1:4 E4:1:3 D4:1:2 | C4:1:1 C4:1:1 D4:1:2 E4:1:3 | D4:1.5:2 C4:.5:1 C4:2:1',
    'r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:2 G3:2:1 | r:4 | r:4 | r:4 | r:4 | C3:4:5 | G3:4:1 | C3:4:5 | G3:4:1 | C3:4:5 | G3:4:1 | C3:4:5 | G3:2:1 C3:2:5 | G3:4:1 | G3:4:1 | G3:4:1 | r:2 G3:2:1 | C3:4:5 | G3:4:1 | C3:4:5 | G3:2:1 C3:2:5',
  ),
  L(
    {
      id: 'r1-08-heroic-ode',
      title: 'HEROIC · Ode to Joy, two hands',
      heroic: true,
      tempo: 76,
      skills: ['technique', 'reading', 'rhythm'],
      introduces: { pitches: ['C3', 'G3'], lengths: [4] },
      technique: {
        title: 'Two hands, one pulse',
        feel: 'Left pinky (5) on the C below Middle C, left thumb (1) on G. The left hand holds long notes while the right hand moves. Use the slow run until each hand knows its part.',
      },
      theory: [
        {
          staff: { notes: [72], lens: [4] },
          q: 'Whole note',
          a: 'Lasts four beats, a whole bar in 4/4. An open notehead with no stem.',
        },
        {
          staff: { clef: 'bass', notes: [48, 55] },
          q: 'Bass clef',
          a: 'The lower staff, for the left hand. Its two dots sit around the F line. The C you play here is the second space from the bottom.',
        },
      ],
      intro:
        'The boss tune at full stretch, thirty-two bars with both hands and the true dotted rhythm. First time the left hand moves twice a bar. Second time it rolls on every beat.',
    },
    'E4:1:3 E4:1:3 F4:1:4 G4:1:5 | G4:1:5 F4:1:4 E4:1:3 D4:1:2 | C4:1:1 C4:1:1 D4:1:2 E4:1:3 | E4:1.5:3 D4:.5:2 D4:2:2 | E4:1:3 E4:1:3 F4:1:4 G4:1:5 | G4:1:5 F4:1:4 E4:1:3 D4:1:2 | C4:1:1 C4:1:1 D4:1:2 E4:1:3 | D4:1.5:2 C4:.5:1 C4:2:1 | D4:1:2 D4:1:2 E4:1:3 C4:1:1 | D4:1:2 E4:.5:3 F4:.5:4 E4:1:3 C4:1:1 | D4:1:2 E4:.5:3 F4:.5:4 E4:1:3 D4:1:2 | C4:1:1 D4:1:2 r:2 | E4:1:3 E4:1:3 F4:1:4 G4:1:5 | G4:1:5 F4:1:4 E4:1:3 D4:1:2 | C4:1:1 C4:1:1 D4:1:2 E4:1:3 | D4:1.5:2 C4:.5:1 C4:2:1 | E4:1:3 E4:1:3 F4:1:4 G4:1:5 | G4:1:5 F4:1:4 E4:1:3 D4:1:2 | C4:1:1 C4:1:1 D4:1:2 E4:1:3 | E4:1.5:3 D4:.5:2 D4:2:2 | E4:1:3 E4:1:3 F4:1:4 G4:1:5 | G4:1:5 F4:1:4 E4:1:3 D4:1:2 | C4:1:1 C4:1:1 D4:1:2 E4:1:3 | D4:1.5:2 C4:.5:1 C4:2:1 | D4:1:2 D4:1:2 E4:1:3 C4:1:1 | D4:1:2 E4:.5:3 F4:.5:4 E4:1:3 C4:1:1 | D4:1:2 E4:.5:3 F4:.5:4 E4:1:3 D4:1:2 | C4:1:1 D4:1:2 r:2 | E4:1:3 E4:1:3 F4:1:4 G4:1:5 | G4:1:5 F4:1:4 E4:1:3 D4:1:2 | C4:1:1 C4:1:1 D4:1:2 E4:1:3 | D4:1.5:2 C4:.5:1 C4:2:1',
    'C3:2:5 E3:2:3 | G3:2:1 G3:2:1 | C3:2:5 G3:2:1 | G3:2:1 G3:2:1 | C3:2:5 E3:2:3 | G3:2:1 G3:2:1 | C3:2:5 G3:2:1 | G3:2:1 C3:2:5 | G3:2:1 C3:2:5 | G3:2:1 C3:2:5 | G3:2:1 G3:2:1 | r:2 G3:2:1 | C3:2:5 E3:2:3 | G3:2:1 G3:2:1 | C3:2:5 G3:2:1 | G3:2:1 C3:2:5 | C3:1:5 G3:1:1 E3:1:3 G3:1:1 | D3:1:4 G3:1:1 F3:1:2 G3:1:1 | C3:1:5 G3:1:1 E3:1:3 G3:1:1 | D3:1:4 G3:1:1 F3:1:2 G3:1:1 | C3:1:5 G3:1:1 E3:1:3 G3:1:1 | D3:1:4 G3:1:1 F3:1:2 G3:1:1 | C3:1:5 G3:1:1 E3:1:3 G3:1:1 | D3:1:4 G3:1:1 C3:2:5 | G3:2:1 C3:2:5 | G3:2:1 C3:2:5 | G3:2:1 G3:2:1 | r:2 G3:2:1 | C3:1:5 G3:1:1 E3:1:3 G3:1:1 | D3:1:4 G3:1:1 F3:1:2 G3:1:1 | C3:1:5 G3:1:1 E3:1:3 G3:1:1 | D3:1:4 G3:1:1 C3:2:5',
  ),
  L(
    {
      id: 'r1-09-elise-rh',
      title: 'SONG · Für Elise, right hand',
      quest: true,
      advanced: true,
      timeSig: [3, 4],
      tempo: 62,
      skills: ['technique', 'reading'],
      introduces: { pitches: ['E5', 'D#5', 'G#4', 'F5'], lengths: [0.5, 3] },
      technique: {
        title: 'Rock, do not reach',
        feel: 'The opening rocks between fingers 5 and 4 on E and D sharp. Keep the hand loose and let it shift for the low notes instead of stretching. Fingerings here change position, so follow the numbers.',
      },
      theory: [
        {
          staff: { notes: [76, 75, 76] },
          q: 'Sharp (♯)',
          a: 'A sharp raises a note to the very next key on the right. D sharp is the black key just right of D. The famous opening simply rocks a half step: E, D sharp, E.',
        },
        {
          staff: { notes: [69, 68, 69] },
          q: 'A minor, and why there is a G sharp',
          a: 'This piece uses the white keys but treats A as home, not C. That is A minor, the darker twin of C major. The G sharp is borrowed: being only a half step below A, it pulls the ear back home.',
        },
        {
          staff: { notes: [71, 71], lens: [0.5, 1] },
          q: 'Eighth note',
          a: 'Half a beat: two to every click. It has a flag on its stem. Beethoven wrote this piece in 3/8 with even quicker-looking notes; here it is spelled in 3/4, which sounds the same and is easier to read.',
        },
      ],
      intro:
        'Beethoven, around 1810, thirty bars. The famous opening twice, then the brighter strain that follows it, then the opening again. Three beats in a bar; the tune starts on the last beat of an empty one.',
    },
    'r:2 E5:.5:5 D#5:.5:4 | E5:.5:5 D#5:.5:4 E5:.5:5 B4:.5:2 D5:.5:4 C5:.5:3 | A4:1:1 r:.5 C4:.5:1 E4:.5:2 A4:.5:4 | B4:1:5 r:.5 E4:.5:1 G#4:.5:2 B4:.5:4 | C5:1:5 r:.5 E4:.5:1 E5:.5:5 D#5:.5:4 | E5:.5:5 D#5:.5:4 E5:.5:5 B4:.5:2 D5:.5:4 C5:.5:3 | A4:1:1 r:.5 C4:.5:1 E4:.5:2 A4:.5:4 | B4:1:5 r:.5 E4:.5:1 C5:.5:4 B4:.5:3 | A4:1:2 r:1 E5:.5:5 D#5:.5:4 | E5:.5:5 D#5:.5:4 E5:.5:5 B4:.5:2 D5:.5:4 C5:.5:3 | A4:1:1 r:.5 C4:.5:1 E4:.5:2 A4:.5:4 | B4:1:5 r:.5 E4:.5:1 G#4:.5:2 B4:.5:4 | C5:1:5 r:.5 E4:.5:1 E5:.5:5 D#5:.5:4 | E5:.5:5 D#5:.5:4 E5:.5:5 B4:.5:2 D5:.5:4 C5:.5:3 | A4:1:1 r:.5 C4:.5:1 E4:.5:2 A4:.5:4 | B4:1:5 r:.5 E4:.5:1 C5:.5:4 B4:.5:3 | A4:1:1 r:.5 B4:.5:2 C5:.5:3 D5:.5:4 | E5:1.5:5 G4:.5:1 F5:.5:5 E5:.5:4 | D5:1.5:4 F4:.5:1 E5:.5:5 D5:.5:4 | C5:1.5:4 E4:.5:1 D5:.5:4 C5:.5:3 | B4:1:3 r:.5 E4:.5:1 E5:.5:5 E4:.5:1 | E5:.5:5 D#5:.5:4 E5:.5:5 D#5:.5:4 E5:.5:5 D#5:.5:4 | E5:.5:5 D#5:.5:4 E5:.5:5 B4:.5:2 D5:.5:4 C5:.5:3 | A4:1:1 r:.5 C4:.5:1 E4:.5:2 A4:.5:4 | B4:1:5 r:.5 E4:.5:1 G#4:.5:2 B4:.5:4 | C5:1:5 r:.5 E4:.5:1 E5:.5:5 D#5:.5:4 | E5:.5:5 D#5:.5:4 E5:.5:5 B4:.5:2 D5:.5:4 C5:.5:3 | A4:1:1 r:.5 C4:.5:1 E4:.5:2 A4:.5:4 | B4:1:5 r:.5 E4:.5:1 C5:.5:4 B4:.5:3 | A4:3:2',
  ),
  L(
    {
      id: 'r1-10-elise-both',
      title: 'SONG · Für Elise, two hands',
      quest: true,
      advanced: true,
      timeSig: [3, 4],
      tempo: 54,
      skills: ['technique', 'reading', 'rhythm'],
      introduces: { pitches: ['A2', 'E3', 'A3', 'E2', 'G#3', 'G2', 'B3'], lengths: [] },
      technique: {
        title: 'Hand to hand',
        feel: 'The left hand rolls three notes upward and hands the line to the right hand, like passing a ball. In the E bar the left second finger crosses over the thumb for G sharp. Use the slow run first and watch the left hand.',
      },
      theory: [
        {
          staff: { clef: 'bass', notes: [45, 52, 57] },
          q: 'Broken chord',
          a: 'A chord played one note at a time. A, E, A outlines A minor, home. E, E, G sharp outlines E major, the chord that most wants to return to A. The whole opening is just home, away, home.',
        },
      ],
      intro:
        'The same thirty bars with both hands. The left hand only plays when the right hand lands, rolling a broken chord up to meet it. Use the slow run until the hand-offs feel easy.',
    },
    'r:2 E5:.5:5 D#5:.5:4 | E5:.5:5 D#5:.5:4 E5:.5:5 B4:.5:2 D5:.5:4 C5:.5:3 | A4:1:1 r:.5 C4:.5:1 E4:.5:2 A4:.5:4 | B4:1:5 r:.5 E4:.5:1 G#4:.5:2 B4:.5:4 | C5:1:5 r:.5 E4:.5:1 E5:.5:5 D#5:.5:4 | E5:.5:5 D#5:.5:4 E5:.5:5 B4:.5:2 D5:.5:4 C5:.5:3 | A4:1:1 r:.5 C4:.5:1 E4:.5:2 A4:.5:4 | B4:1:5 r:.5 E4:.5:1 C5:.5:4 B4:.5:3 | A4:1:2 r:1 E5:.5:5 D#5:.5:4 | E5:.5:5 D#5:.5:4 E5:.5:5 B4:.5:2 D5:.5:4 C5:.5:3 | A4:1:1 r:.5 C4:.5:1 E4:.5:2 A4:.5:4 | B4:1:5 r:.5 E4:.5:1 G#4:.5:2 B4:.5:4 | C5:1:5 r:.5 E4:.5:1 E5:.5:5 D#5:.5:4 | E5:.5:5 D#5:.5:4 E5:.5:5 B4:.5:2 D5:.5:4 C5:.5:3 | A4:1:1 r:.5 C4:.5:1 E4:.5:2 A4:.5:4 | B4:1:5 r:.5 E4:.5:1 C5:.5:4 B4:.5:3 | A4:1:1 r:.5 B4:.5:2 C5:.5:3 D5:.5:4 | E5:1.5:5 G4:.5:1 F5:.5:5 E5:.5:4 | D5:1.5:4 F4:.5:1 E5:.5:5 D5:.5:4 | C5:1.5:4 E4:.5:1 D5:.5:4 C5:.5:3 | B4:1:3 r:.5 E4:.5:1 E5:.5:5 E4:.5:1 | E5:.5:5 D#5:.5:4 E5:.5:5 D#5:.5:4 E5:.5:5 D#5:.5:4 | E5:.5:5 D#5:.5:4 E5:.5:5 B4:.5:2 D5:.5:4 C5:.5:3 | A4:1:1 r:.5 C4:.5:1 E4:.5:2 A4:.5:4 | B4:1:5 r:.5 E4:.5:1 G#4:.5:2 B4:.5:4 | C5:1:5 r:.5 E4:.5:1 E5:.5:5 D#5:.5:4 | E5:.5:5 D#5:.5:4 E5:.5:5 B4:.5:2 D5:.5:4 C5:.5:3 | A4:1:1 r:.5 C4:.5:1 E4:.5:2 A4:.5:4 | B4:1:5 r:.5 E4:.5:1 C5:.5:4 B4:.5:3 | A4:3:2',
    'r:3 | r:3 | A2:.5:5 E3:.5:2 A3:.5:1 r:1.5 | E2:.5:5 E3:.5:1 G#3:.5:2 r:1.5 | A2:.5:5 E3:.5:2 A3:.5:1 r:1.5 | r:3 | A2:.5:5 E3:.5:2 A3:.5:1 r:1.5 | E2:.5:5 E3:.5:1 G#3:.5:2 r:1.5 | A2:.5:5 E3:.5:2 A3:.5:1 r:1.5 | r:3 | A2:.5:5 E3:.5:2 A3:.5:1 r:1.5 | E2:.5:5 E3:.5:1 G#3:.5:2 r:1.5 | A2:.5:5 E3:.5:2 A3:.5:1 r:1.5 | r:3 | A2:.5:5 E3:.5:2 A3:.5:1 r:1.5 | E2:.5:5 E3:.5:1 G#3:.5:2 r:1.5 | A2:.5:5 E3:.5:2 A3:.5:1 r:1.5 | C3:.5:5 G3:.5:2 C4:.5:1 r:1.5 | G2:.5:5 G3:.5:1 B3:.5:2 r:1.5 | A2:.5:5 E3:.5:2 A3:.5:1 r:1.5 | E2:.5:5 E3:.5:1 r:2 | r:3 | r:3 | A2:.5:5 E3:.5:2 A3:.5:1 r:1.5 | E2:.5:5 E3:.5:1 G#3:.5:2 r:1.5 | A2:.5:5 E3:.5:2 A3:.5:1 r:1.5 | r:3 | A2:.5:5 E3:.5:2 A3:.5:1 r:1.5 | E2:.5:5 E3:.5:1 G#3:.5:2 r:1.5 | A2:.5:5 E3:.5:2 A3:2:1',
  ),
  /* The world's final boss: the opening of All of Me, from his own file. No notes are written here (his files
     never enter the game's files): the game fills these two stops from the file on his device, sixteen bars from
     the first bar with notes, and writes the notes about them from what it finds. */
  {
    region: 1,
    id: 'r1-14-aom-rh',
    title: 'SONG · All of Me, right hand',
    quest: true,
    advanced: true,
    fromSong: { slot: 'song-allofme', bars: 16, hand: 'R' },
    timeSig: [4, 4],
    key: 'C',
    tempo: 80,
    hand: 'R',
    pass: { stars2: 0.7, stars3: 0.9 },
    skills: ['technique', 'reading'],
    introduces: { pitches: [], lengths: [] },
    technique: {
      title: 'Melody first',
      feel: 'This is the tune you will sing. Play it with the slow run until it sits under your fingers, and hum along: the right hand and the voice follow the same line.',
    },
    theory: [],
    intro: 'The opening of All of Me, right hand only, from your own file.',
    notes: [],
  },
  {
    region: 1,
    id: 'r1-15-final-aom',
    title: 'FINAL BOSS · All of Me',
    final: true,
    advanced: true,
    fromSong: { slot: 'song-allofme', bars: 16, hand: 'both' },
    timeSig: [4, 4],
    key: 'C',
    tempo: 80,
    hand: 'both',
    pass: { stars2: 0.7, stars3: 0.9 },
    skills: ['technique', 'reading', 'rhythm'],
    introduces: { pitches: [], lengths: [] },
    technique: {
      title: 'Two hands, one song',
      feel: 'Same bars as the stop before, now with the left hand. Three lives at full speed, as with every boss; the slow run has none, so learn it there first.',
    },
    theory: [],
    intro: 'The opening of All of Me, both hands, from your own file. Beat it to clear World 1.',
    notes: [],
  },
];
for (const l of lessons) writeFileSync(`lessons/${l.id}.json`, JSON.stringify(l, null, 1));
writeFileSync(
  'lessons/index.json',
  JSON.stringify(
    { version: 1, regions: [{ id: 1, name: 'Middle C Village', lessons: lessons.map((l) => l.id) }] },
    null,
    1,
  ),
);
console.log('wrote', lessons.length, 'lessons');
