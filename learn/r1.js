// Region 1 lessons (the Learn part of each stop). One object per lesson; see tools/check-learn.mjs for the rules.
// A page's t is a list of blocks: a string is a paragraph; {ul}, {ol} are lists; {tb} is a table (first row is the head);
// {key} is the one line to remember.
window.KOA_LEARN = (window.KOA_LEARN || []).concat([
  {
    'id': 'ln-r1-01',
    'learn': 'r1-01-landmarks',
    'pass': 6,
    'title': 'Lesson 1 · What is a note?',
    'short': 'What is a note?',
    'takeaway':
      'A note is a steady vibration. Its speed is its pitch. Doubling the speed gives the octave, the simplest blend there is; the next simplest, 3 to 2, gives C to G. The octave is cut into 12 equal half steps, and the black keys are the map that lets you find any of them.',
    'pages': [
      {
        'h': "Let's start with a clap",
        't': [
          'Clap your hands. Now press any key on the piano and hold it. Both of those were sound. Both pushed air into your ears. And yet you could sing the second one back to me, and you could no more sing a clap than you could hum a sneeze.',
          {
            'key': 'So what, exactly, is a note?',
          },
          'About ten minutes from now you will also know:',
          {
            'ul': [
              'why the piano keeps repeating itself',
              'why C and G are the two notes everyone learns first',
              'why there are twelve keys before the pattern starts over. Twelve! Not ten, which would be sensible.',
            ],
          },
        ],
        'pic': 'clapnote',
      },
      {
        'h': 'A note is air doing something tidy',
        't': [
          'When a piano hammer hits a string, the string swings back and forth. Each swing shoves the air beside it, that air shoves the air beyond it, and the shove travels across the room and into your head. That is all sound is: a queue of air molecules passing along a push.',
          'A clap is one great untidy shove, and then it is over. A string is the opposite of untidy. It swings at an utterly regular rate, hundreds of times a second, with the discipline of a Swiss railway.',
          {
            'tb': [
              ['', 'A clap', 'A piano string'],
              ['The push', 'One untidy shove', 'Hundreds, all alike'],
              ['The timing', 'None', 'As regular as a Swiss railway'],
              ['Can you sing it?', 'No', 'Yes'],
            ],
          },
          {
            'key':
              'A note is a <b>regular vibration</b>. Your ear spots the regularity and reports it as a height.',
          },
          'Tap a few keys and watch the wave. The number is how many times that string swings every second.',
        ],
        'viz': [60],
        'follow': true,
      },
      {
        'h': 'High and low are just fast and slow',
        't': [
          'How high a note sounds is its <b>pitch</b>, and pitch is only speed: fast swinging sounds high, slow swinging sounds low. We count swings per second in <b>hertz</b> (Hz).',
          {
            'tb': [
              ['Key', 'Swings a second'],
              ['Lowest key on your piano', '27'],
              ['Middle C', '262'],
              ['The A above it (orchestras tune to this)', '440'],
              ['Top key', '4,186'],
            ],
          },
          'A real piano produces those speeds with brute physics. Low notes get long, fat, heavy strings that can only swing slowly. High notes get short, thin, tight ones. This is why a grand piano has that lovely wing shape: it is a graph of string lengths with a lid on. Your Alesis has no strings at all, but every sound in it was made this way.',
        ],
        'viz': [60],
        'follow': true,
        'do': {
          'kind': 'span',
          'span': 12,
          'text':
            'Your turn: play a low key, then one at least eight white keys higher. Watch the wave squeeze up.',
        },
      },
      {
        'h': 'The strangest fact in music',
        't': [
          'Now for my favourite thing in this entire subject. Take any note. Double its speed exactly. The note you get is obviously higher, and yet, somehow, it is <b>the same note</b>.',
          'You have known this your whole life without noticing. When a man and a woman sing "Happy Birthday" together, they are almost never singing the same pitch. They are singing this doubled distance apart, and everyone in the room, including them, believes they are singing the same tune in unison.',
          {
            'tb': [
              ['Note', 'Swings a second'],
              ['Middle C', '262'],
              ['Next C up', '523'],
              ['The one after', '1,047'],
            ],
          },
          'That doubling is called an <b>octave</b>.',
          'Play the two Cs one at a time, then together. Together they practically dissolve into each other.',
        ],
        'viz': [60, 72],
        'demos': [
          {
            'label': '▶ Low C',
            'notes': [60],
          },
          {
            'label': '▶ High C',
            'notes': [72],
          },
          {
            'label': '▶ Together',
            'notes': [60, 72],
            'mode': 'together',
          },
        ],
      },
      {
        'h': 'Fine, but WHY is it the same note?',
        't': [
          'Two reasons, and the second is the good one.',
          {
            'ol': [
              '<b>They stay in step.</b> The high C swings exactly twice for each swing of the low one. The dotted gold lines mark where their peaks meet, and the white line is what reaches your ear: as tidy as a single note.',
              '<b>The high C was already in there.</b> A string swings as a whole and, at the same time, in halves, thirds and quarters, like a skipping rope doing several tricks at once. Adding the high C only turns up something that was there all along.',
            ],
          },
          {
            'key':
              'The piano does not have 88 different notes. It has twelve, photocopied at different sizes.',
          },
        ],
        'viz': [60, 72],
        'do': {
          'kind': 'octs',
          'pc': 0,
          'n': 3,
          'text':
            'Your turn: play three different Cs. (C is the white key just left of a pair of two black keys.)',
        },
        'hl': {
          '60': 'C',
          '72': 'C',
          '84': 'C',
        },
      },
      {
        'h': 'The second-best blend in the universe',
        't': [
          'If two swings against one is the perfect fit, any reasonable person asks: what is the runner-up? It is <b>three swings against two</b>. Start on C, find the note that swings three times for every two of C, and on a piano you land on G.',
          "Play them together. They do not melt into one note the way the octave does, but listen to how they sound: open, strong, a bit like a cathedral. On the picture, the dotted lines show where the two peaks meet: every second swing of C. Musicians call this distance a <b>fifth</b>, and it is not an exaggeration to say that most of the world's music is propped up on it.",
          {
            'tb': [
              ['Play together', 'Swings', 'Sounds'],
              ['C and C', '2 to 1', 'Melts into one note'],
              ['C and G', '3 to 2', 'Open, strong, a bit like a cathedral'],
              ['C and F♯', 'Never line up', 'Squabbling'],
            ],
          },
          'Do not write that last one off. Music needs trouble as much as stories do.',
          {
            'key': 'Your two landmarks are C and G because they are the two steadiest notes there are.',
          },
        ],
        'viz': [60, 67],
        'demos': [
          {
            'label': '▶ C and G',
            'notes': [60, 67],
            'mode': 'together',
          },
          {
            'label': '▶ C and F♯',
            'notes': [60, 66],
            'mode': 'together',
          },
          {
            'label': '▶ C and C',
            'notes': [60, 72],
            'mode': 'together',
          },
        ],
        'hl': {
          '60': 'C',
          '67': 'G',
        },
      },
      {
        'h': 'Twelve. Why on earth twelve?',
        't': [
          'Between one C and the next there is room for more notes, and Western music fits in exactly enough to make <b>12 equal steps</b>. Each step is a <b>half step</b>: the distance from any key to its immediate neighbour, black or white.',
          '"Equal" here is sneaky. It does not mean you add the same amount each time. It means you multiply by the same amount, about 1.0595. Do that twelve times and you have multiplied by precisely 2, which is the octave. It is compound interest, with a piano attached.',
          'Why twelve, a number that otherwise only turns up in eggs and juries?',
          {
            'ul': [
              'Seven half steps above C sits G, a whisker away from the perfect 3 to 2.',
              'Slice the octave into ten and nothing lines up with anything.',
            ],
          },
        ],
        'hl': {
          '60': '0',
          '61': '1',
          '62': '2',
          '63': '3',
          '64': '4',
          '65': '5',
          '66': '6',
          '67': '7',
          '68': '8',
          '69': '9',
          '70': '10',
          '71': '11',
          '72': '12',
        },
        'demos': [
          {
            'label': '▶ Hear all 12',
            'notes': [60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72],
            'gap': 170,
          },
        ],
        'do': {
          'kind': 'seq',
          'seq': [60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72],
          'text': 'Your turn: climb every single key from C to the next C, black and white, no skipping.',
        },
      },
      {
        'h': 'Twelve notes, seven letters, one muddle',
        't': [
          'Twelve keys per octave, then. But only seven are white, and only the white ones get a letter of their own: A B C D E F G, and round again. The five black keys have to borrow names from their neighbours, like younger siblings in hand-me-downs. That is lesson 2.',
          {
            'tb': [
              ['In every octave', 'How many', 'Names'],
              ['White keys', '7', 'A B C D E F G'],
              ['Black keys', '5', 'Borrowed from their neighbours (lesson 2)'],
            ],
          },
          'So "C" is not a key. It is a family. A number says which member you mean:',
          {
            'ul': [
              '<b>C4</b> is Middle C. The next one up is C5.',
              '<b>A4</b> is the note orchestras tune to.',
              'Your piano runs from <b>A0</b> to <b>C8</b>.',
            ],
          },
          'You may be wondering why seven and five, and why on earth the middle of the keyboard is a C when the alphabet starts with A. Excellent. Hold that irritation. The first answer is arithmetic and the second involves medieval monks, and they are lessons 2 and 3.',
        ],
        'hl': {
          '60': 'C4',
          '62': 'D',
          '64': 'E',
          '65': 'F',
          '67': 'G',
          '69': 'A',
          '71': 'B',
          '72': 'C5',
        },
      },
      {
        'h': 'The black keys are a map',
        't': [
          'Imagine a piano with 88 identical white keys. It would be a nightmare. You would have to count from the end every time, like finding your seat in a cinema with no row letters.',
          'The black keys are the row letters. They come in groups of <b>two</b> and <b>three</b>, alternating all the way up, one full set per octave.',
          {
            'tb': [
              ['To find', 'Look for'],
              ['C', 'The white key just left of a group of two'],
              ['F', 'The white key just left of a group of three'],
              ['G', 'Inside the group of three, after its first black key'],
            ],
          },
          'Good pianists hardly look at their hands. They feel for the black-key groups, the way you find a light switch in your own house in the dark. Start doing it today, before you have any bad habits to unlearn.',
        ],
        'hl': {
          '60': 'C',
          '65': 'F',
          '67': 'G',
          '72': 'C',
          '77': 'F',
          '79': 'G',
        },
        'do': {
          'kind': 'seq',
          'seq': [60, 67, 72],
          'text':
            'Your turn: play Middle C, then the G above it, then the next C. Find each from the black keys, not by counting.',
        },
      },
      {
        'h': 'What you can now explain at dinner',
        't': [
          {
            'ul': [
              'A note is a <b>regular vibration</b>. Its speed is its pitch.',
              'Double the speed and you get an <b>octave</b>: the same note, higher.',
              'The next best fit, 3 to 2, is a <b>fifth</b>: C to G.',
              'The black keys come in twos and threes so you can find your way by feel.',
            ],
          },
          '<b>What you will play:</b> thirty-two bars between Middle C and the G above, with a soft band behind you.',
          '<b>First, a check:</b> eight questions, six right on the first try. You can retake it, and nobody is watching.',
        ],
        'pic': 'landmarks',
      },
    ],
    'quiz': [
      {
        'type': 'choice',
        'q': 'What makes a sound a note, with a pitch you could sing back?',
        'opts': [
          'It is loud enough',
          'It vibrates at a regular, steady rate',
          'It comes from a string',
          'It lasts a long time',
        ],
        'a': 1,
        'hint':
          'A clap can be loud and a drum hit can ring, but neither has a height. Think about what the string does that a clap does not.',
        'why': 'Regular vibration is the whole definition. The rate of that vibration is the pitch.',
      },
      {
        'type': 'choice',
        'q': 'The tuning note A4 is 440 Hz. How fast is the A one octave higher?',
        'opts': ['452 Hz', '660 Hz', '880 Hz', '1,320 Hz'],
        'a': 2,
        'hint': 'An octave is one exact multiplication.',
        'why': 'An octave doubles the speed: 440 × 2 = 880.',
      },
      {
        'type': 'key',
        'q': 'Play Middle C. Not any C: the one called C4.',
        'midi': [60],
        'hint':
          'On the keys below it is the first key on the left. On your piano it is the fourth C from the left end.',
        'why': 'C4, about 262 Hz.',
      },
      {
        'type': 'choice',
        'q': 'Listen to both pairs. Which one is the 3 to 2 blend, a fifth?',
        'sounds': [
          {
            'label': '▶ First pair',
            'notes': [60, 67],
            'mode': 'together',
          },
          {
            'label': '▶ Second pair',
            'notes': [60, 66],
            'mode': 'together',
          },
        ],
        'opts': ['First pair', 'Second pair'],
        'a': 0,
        'hint': 'The fifth sounds open and settled. The other pair sounds rough and restless.',
        'why': 'The first pair was C and G. The second was C and F sharp, where the waves rarely line up.',
      },
      {
        'type': 'choice',
        'q': 'Middle C is about 262 Hz. Roughly how fast is the G above it?',
        'opts': ['About 290 Hz', 'About 393 Hz', 'About 524 Hz', 'About 786 Hz'],
        'a': 1,
        'hint': 'C to G is 3 swings for every 2. Multiply by 3, divide by 2.',
        'why': "262 × 3 ÷ 2 = 393. (The piano's G is 392: equal steps land within a hair of the pure blend.)",
      },
      {
        'type': 'key',
        'q': 'Play the key exactly one half step above Middle C.',
        'midi': [61],
        'hint': 'A half step is the very next key, black or white.',
        'why': 'The black key right of C: one of the twelve steps.',
      },
      {
        'type': 'choice',
        'q': 'Why does a low C and a high C share one name?',
        'opts': [
          'They are the same distance from the middle of the piano',
          'One vibrates exactly twice as fast as the other, so the ear hears the same note',
          'Both are white keys',
          'Tradition only; they are unrelated sounds',
        ],
        'a': 1,
        'hint': 'Think about what you saw when the two waves were added together.',
        'why': 'The 2 to 1 fit is so exact that the higher note is already inside the lower one.',
      },
      {
        'type': 'key',
        'q': 'Without counting from C: play any F.',
        'pcs': [5],
        'hint': 'F is the white key just left of a group of three black keys.',
        'why': 'Left of two black keys is C; left of three is F.',
      },
    ],
  },
  {
    'id': 'ln-r1-02',
    'learn': 'r1-02-steps',
    'pass': 6,
    'title': 'Lesson 2 · Why the black keys sit where they do',
    'short': 'Why the black keys sit where they do',
    'takeaway':
      'A half step is one key; a whole step is two. Stacking the 3 to 2 blend gives seven notes (the white keys) whose spacing is whole, whole, half, whole, whole, whole, half. Five more land in the gaps (the black keys). Twelve of those blends almost close into a loop, missing by 1.4 percent, and modern tuning spreads that error evenly.',
    'pages': [
      {
        'h': 'Nobody would design it like this',
        't': [
          'Look at the keys as if you had never seen a piano. Walk up from C:',
          {
            'tb': [
              ['Between', 'Black key?'],
              ['C and D', 'Yes'],
              ['D and E', 'Yes'],
              ['<b>E and F</b>', '<b>No</b>'],
              ['F and G, G and A, A and B', 'Yes'],
              ['<b>B and C</b>', '<b>No</b>'],
            ],
          },
          'If you hired an engineer to lay out twelve notes, and this is what came back, you would ask for your money back.',
          'Here is the thing, though. Nobody designed it. It grew, over roughly two thousand years, out of one small piece of arithmetic, and the lumpy pattern in front of you is the fingerprint that arithmetic left behind. Today we dust for prints.',
        ],
        'pic': 'missing',
      },
      {
        'h': 'Two rulers: the half step and the whole step',
        't': [
          'From lesson 1: the octave is sliced into 12 equal steps, and each is a <b>half step</b> (the posh word is semitone). On a piano a half step is simply the distance to the very next key, whatever colour it happens to be.',
          {
            'tb': [
              ['Ruler', 'Size', 'Example'],
              ['Half step', 'The very next key, any colour', 'C to C♯'],
              ['Whole step', 'Two half steps', 'C to D (a black key sits between)'],
            ],
          },
          'That is your entire toolkit for a long while. Every scale is a recipe written in these two sizes. So is nearly every tune, because most melodies get about mainly by step, the way most people get about mainly by walking.',
        ],
        'hl': {
          '60': 'C',
          '61': '½',
          '62': 'D',
        },
        'demos': [
          {
            'label': '▶ Half step',
            'notes': [60, 61],
            'gap': 450,
          },
          {
            'label': '▶ Whole step',
            'notes': [60, 62],
            'gap': 450,
          },
        ],
        'do': {
          'kind': 'seq',
          'seq': [60, 61, 62],
          'text':
            'Your turn: play C, the black key above it, then D. Two half steps, which is one whole step.',
        },
      },
      {
        'h': 'The white keys are lying to you',
        't': [
          'Now the trap that catches every beginner. The white keys look evenly spaced. They are all the same width, lined up like teeth. They are not evenly spaced at all.',
          {
            'tb': [
              ['Neighbours', 'Distance'],
              ['Most pairs', 'Whole step'],
              ['E to F', '<b>Half step</b>'],
              ['B to C', '<b>Half step</b>'],
            ],
          },
          'Those are the two spots with no black key between. Walk up from C and the steps go:',
          {
            'key': 'Whole, whole, half, whole, whole, whole, half.',
          },
          'Learn that string of seven like your own phone number. The rest of this lesson is where it came from.',
        ],
        'hl': {
          '64': 'E',
          '65': 'F',
          '71': 'B',
          '72': 'C',
        },
        'demos': [
          {
            'label': '▶ C to D (whole)',
            'notes': [60, 62],
            'gap': 450,
          },
          {
            'label': '▶ E to F (half)',
            'notes': [64, 65],
            'gap': 450,
          },
        ],
        'do': {
          'kind': 'seq',
          'seq': [64, 65, 71, 72],
          'text':
            'Your turn: play E then F, then B then C. The two places where the white keys are closer than they look.',
        },
      },
      {
        'h': 'Greece, about 500 BC, and a story that is not true',
        't': [
          "It starts with the Greeks, and by tradition with Pythagoras. The famous tale has him walking past a blacksmith's shop, hearing the hammers ring in harmony, and rushing in to weigh them. It is a wonderful story. It was first written down some seven hundred years after he died, and the physics in it is wrong: hammers simply do not behave that way.",
          'What the Greeks really did was duller and far cleverer. They stretched a single string over a ruler, a gadget called a monochord, and measured.',
          'What the string told them:',
          {
            'ul': [
              'Stop it at <b>half</b> its length: an octave higher, 2 to 1.',
              'Stop it at <b>two thirds</b>: a fifth higher, 3 to 2.',
            ],
          },
          'Something beautiful turned out to be something countable. So they built a scale with only those two tools.',
        ],
        'viz': [60, 67],
        'demos': [
          {
            'label': '▶ Octave, 2 to 1',
            'notes': [60, 72],
            'mode': 'together',
          },
          {
            'label': '▶ Fifth, 3 to 2',
            'notes': [60, 67],
            'mode': 'together',
          },
        ],
      },
      {
        'h': 'Stack fifths and seven notes fall out',
        't': [
          {
            'ol': [
              'Start on F. Go up a fifth.',
              'From there, up a fifth again.',
              'Whenever you climb too high, drop an octave. It is "the same note", so that is allowed.',
              'Do it six times.',
            ],
          },
          {
            'key': 'F, C, G, D, A, E, B.',
          },
          'Now look at which notes those are. They are the white keys. All seven. The white keys are not a selection that some committee made from the twelve. They are simply what happens when you repeat the 3 to 2 blend six times.',
          'On the circle, every step clockwise is one fifth.',
        ],
        'circle': true,
        'hl': {
          '60': 'C',
          '62': 'D',
          '64': 'E',
          '65': 'F',
          '67': 'G',
          '69': 'A',
          '71': 'B',
        },
        'demos': [
          {
            'label': '▶ Hear the stack',
            'notes': [65, 72, 67, 74, 69, 76, 71],
            'gap': 380,
          },
        ],
      },
      {
        'h': 'Line them up, and there is your pattern',
        't': [
          'Sort those seven by height and measure the gaps:',
          {
            'tb': [
              ['C to D', 'D to E', 'E to F', 'F to G', 'G to A', 'A to B', 'B to C'],
              ['whole', 'whole', '<b>half</b>', 'whole', 'whole', 'whole', '<b>half</b>'],
            ],
          },
          'Nobody chose that. It dropped out of the arithmetic like change from a vending machine. Seven notes made by stacking fifths cannot divide an octave evenly, so five of the gaps come out wide and two come out narrow. The narrow ones are E to F and B to C.',
          {
            'key': 'There is no black key between E and F because there is no room for one.',
          },
        ],
        'hl': {
          '60': 'C',
          '62': 'D',
          '64': 'E',
          '65': 'F',
          '67': 'G',
          '69': 'A',
          '71': 'B',
          '72': 'C',
        },
        'do': {
          'kind': 'seq',
          'seq': [60, 62, 64, 65, 67, 69, 71, 72],
          'text':
            'Your turn: play the eight white keys from C up to the next C, and listen for the two tight half steps.',
        },
      },
      {
        'h': 'Keep stacking: five more turn up',
        't': [
          'Seven notes leave five wide gaps. Keep stacking fifths past B and you get five more notes, each landing neatly in one of them:',
          {
            'key': 'F♯, C♯, G♯, D♯, A♯. Those are the black keys.',
          },
          'Those are the black keys. Seven plus five is twelve, and now every gap is a half step.',
          'And there is a free gift hiding in this. Play only the five black keys, in any order you like. It is surprisingly hard to make them sound bad. Five notes, each a fifth from the next, give you the <b>pentatonic</b> scale, the oldest scale there is, turning up in folk music from China to Scotland to West Africa. The black keys are a complete ancient scale, sitting on top of the newer one like the old town inside a modern city.',
        ],
        'circle': true,
        'hl': {
          '60': 'C',
          '61': 'C♯',
          '62': 'D',
          '63': 'D♯',
          '64': 'E',
          '65': 'F',
          '66': 'F♯',
          '67': 'G',
          '68': 'G♯',
          '69': 'A',
          '70': 'A♯',
          '71': 'B',
        },
        'do': {
          'kind': 'pcs',
          'pcs': [1, 3, 6, 8, 10],
          'text':
            'Your turn: play all five different black keys, in any order. Then keep going and make up a tune on them.',
        },
      },
      {
        'h': 'Why it stops at twelve: the loop that nearly closes',
        't': [
          'Stack one more fifth after the twelfth note and you arrive back at F. Almost. That "almost" has been annoying musicians for two and a half thousand years.',
          {
            'tb': [
              ['Climb by', 'Sum', 'Result'],
              ['12 fifths', '3/2, twelve times', '129.75'],
              ['7 octaves', '2, seven times', '128'],
            ],
          },
          'They should match. They miss by about <b>1.4 percent</b>, a quarter of a half step. It has a name, the Pythagorean comma, and behaves like a stone in your shoe.',
          {
            'tb': [
              ['Stop after', 'The loop misses by'],
              ['5 or 7 notes', 'About a half step'],
              ['<b>12 notes</b>', '<b>A quarter of that</b>'],
              ['53 notes', 'Even less, but nobody has 53 fingers'],
            ],
          },
          'Pure stacking does not do meaningfully better until 53 notes, and nobody has 53 fingers. People have built keyboards with 19, 31 and 53 keys to the octave, chasing sweeter blends. None caught on. Twelve is the smallest number that is good enough, which is how most standards win.',
        ],
        'circle': true,
        'hl': {
          '60': 'C',
          '61': 'C♯',
          '62': 'D',
          '63': 'D♯',
          '64': 'E',
          '65': 'F',
          '66': 'F♯',
          '67': 'G',
          '68': 'G♯',
          '69': 'A',
          '70': 'A♯',
          '71': 'B',
        },
      },
      {
        'h': 'Two thousand years of hiding the error',
        't': [
          'That 1.4 percent has to live somewhere.',
          {
            'tb': [
              ['When', 'Where they hid it'],
              [
                'For centuries',
                'All in one fifth, which howled so badly it was called the <b>wolf</b>. Composers steered round it.',
              ],
              [
                '1722',
                'Cleverer mixtures. Bach’s Well-Tempered Clavier visits all 24 keys to show it can be done.',
              ],
              ['Now', '<b>Equal temperament</b>: every fifth shaved by the same sliver'],
            ],
          },
          {
            'ul': [
              'The sums were first done in 1584 by Zhu Zaiyu, a prince of the Ming court.',
              'The Flemish mathematician Simon Stevin worked them out a few years later and never got round to publishing.',
            ],
          },
          'The price is that no fifth on your piano is quite pure. Each is about a tenth of a percent narrow. You cannot hear it. In return, every key sounds equally good and a song can wander anywhere. It is a lie, evenly distributed, which turns out to be the most useful kind.',
        ],
        'pic': 'wolf',
      },
      {
        'h': 'How the keyboard got its shape',
        't': [
          "The earliest church organs had only the seven notes of the scale, worked by wide sliders and later by keys you practically had to punch. One extra note was added first: <b>B flat</b>. Singers needed it, because F up to B is a notoriously ugly leap, and lowering the B cured it. That one extra key was the world's first black key.",
          'The other four crept in over the next few centuries. The organ built for Halberstadt cathedral in Germany in 1361 is the earliest we know of with the full pattern: seven keys in front, five raised behind, grouped in twos and threes. We know because a musician called Michael Praetorius drew and described it in 1619, when it was already an antique.',
          'Raising the extra keys was a bodge that turned out to be genius:',
          {
            'ul': ['an octave stays narrow enough for one hand', 'your fingers get landmarks'],
          },
          "As for the colours, that is pure fashion. Makers used either scheme for centuries, and in the 1700s the smart one was the reverse of ours: dark main keys, pale raised ones. Mozart's piano looked like that. White with black on top only became the fixed standard in the early 1800s.",
        ],
        'hl': {
          '70': 'B♭',
        },
      },
      {
        'h': 'Naming the latecomers',
        't': [
          'The five latecomers never got letters of their own.',
          {
            'tb': [
              ['Sign', 'Name', 'Means'],
              ['♯', 'Sharp', 'A half step higher'],
              ['♭', 'Flat', 'A half step lower'],
            ],
          },
          'So the black key between C and D is C sharp. It is also D flat. Same key, same sound, two names, like a street that changes its name halfway along. Which name you use depends on the scale the music is in, and lesson 6 shows why that is helpful and not just a nuisance.',
          'Even the signs are fossils of that first extra note. From about the year 1000, scribes wrote the lowered B as a round letter b and the normal B as a square one. The round b became ♭. The square b became both ♮ (natural) and ♯. Every flat sign you ever read is a thousand-year-old letter b.',
        ],
        'hl': {
          '61': 'C♯',
          '63': 'D♯',
          '66': 'F♯',
          '68': 'G♯',
          '70': 'A♯',
        },
        'do': {
          'kind': 'seq',
          'seq': [66, 70],
          'text':
            'Your turn: play F sharp (the first of the three black keys), then B flat (the last of the three).',
        },
      },
      {
        'h': 'What you can now explain at dinner',
        't': [
          {
            'ul': [
              'A <b>half step</b> is the next key. A <b>whole step</b> is two.',
              'Stack six fifths and you get the white keys: <b>W W H W W W H</b>.',
              'Stack five more and you get the black keys, which fill the wide gaps.',
              'Twelve fifths nearly close the loop. Equal temperament hides the miss.',
            ],
          },
          '<b>What you will play:</b> C, D and E, all whole steps, then two tunes you know. When F arrives in the next stop it is only a half step above E, and your fingers will notice before your brain does.',
          '<b>The check:</b> eight questions, six right on the first try.',
        ],
        'pic': 'chain',
      },
    ],
    'quiz': [
      {
        'type': 'key',
        'q': 'Play the note a half step above E.',
        'midi': [65, 77],
        'hint': 'A half step is the very next key. Is there a black key above E?',
        'why': 'F. E to F is one of the two places where white keys are only a half step apart.',
      },
      {
        'type': 'key',
        'q': 'Play the note a whole step above D.',
        'midi': [64, 76],
        'hint': 'A whole step is two keys along, counting the black one.',
        'why': 'E, hopping over the black key between.',
      },
      {
        'type': 'choice',
        'q': 'Listen. Which pair is the whole step?',
        'sounds': [
          {
            'label': '▶ First pair',
            'notes': [64, 65],
            'gap': 450,
          },
          {
            'label': '▶ Second pair',
            'notes': [65, 67],
            'gap': 450,
          },
        ],
        'opts': ['First pair', 'Second pair'],
        'a': 1,
        'hint': 'The half step sounds tighter, the two notes almost rubbing shoulders.',
        'why': 'The first pair was E to F, a half step. The second was F to G, a whole step.',
      },
      {
        'type': 'choice',
        'q': 'Where do the seven white notes come from?',
        'opts': [
          'They are the seven notes easiest to sing',
          'Stacking the 3 to 2 blend six times from F',
          'Dividing the octave into seven equal parts',
          'Medieval organ builders picked them',
        ],
        'a': 1,
        'hint': 'Think of the circle: each step clockwise was one fifth.',
        'why': 'F, C, G, D, A, E, B: each a fifth above the last.',
      },
      {
        'type': 'choice',
        'q': 'Twelve stacked fifths, compared with seven octaves:',
        'opts': [
          'Land on exactly the same note',
          'Overshoot by about 1.4 percent',
          'Fall short by a whole step',
          'Overshoot by an octave',
        ],
        'a': 1,
        'hint': '129.75 against 128.',
        'why': 'The small miss is the Pythagorean comma. Twelve is the smallest count that gets that close.',
      },
      {
        'type': 'choice',
        'q': 'What does equal temperament do with that error?',
        'opts': [
          'Puts all of it in one unusable "wolf" fifth',
          'Ignores it; pianos have pure fifths',
          'Spreads it evenly, so every fifth is very slightly narrow',
          'Removes two of the black keys',
        ],
        'a': 2,
        'hint': 'The modern fix makes all twelve half steps identical.',
        'why': 'Every fifth is about a tenth of a percent narrow, and every key is equally usable.',
      },
      {
        'type': 'choice',
        'q': 'Which was the first extra note added to medieval keyboards, and why?',
        'opts': [
          'F sharp, to play in G',
          'B flat, to soften the ugly leap from F to B',
          'C sharp, because it sits next to C',
          'E flat, for sad music',
        ],
        'a': 1,
        'hint': 'Its round letter b became the flat sign.',
        'why': 'B flat came first. The other four black keys followed over a few centuries.',
      },
      {
        'type': 'key',
        'q': 'Play D flat.',
        'pcs': [1],
        'hint': 'Flat means a half step lower. Go one key down from D.',
        'why': 'The very same key is also called C sharp.',
      },
    ],
  },
  {
    'id': 'ln-r1-03',
    'learn': 'r1-03-five',
    'pass': 7,
    'title': 'Lesson 3 · Why the notes have letters, and why C',
    'short': 'Why the notes have letters, and why C',
    'takeaway':
      'The letters A to G were fixed around the year 1000, counting up from the lowest note then in use. Do re mi come from a hymn Guido of Arezzo used to teach choirboys. Centuries later the scale starting on the third letter, C, became the standard "major" scale, which is why everything is measured from C. A, the old starting point, is the home of the matching minor scale, and of Für Elise.',
    'pages': [
      {
        'h': 'Somebody has mislabelled the piano',
        't': [
          'The alphabet goes A B C D E F G. So why:',
          {
            'ul': [
              'does every piano book start you on <b>C</b>?',
              'is the key in the middle <b>Middle C</b>, not Middle A?',
              'is the scale with no black keys the scale of <b>C</b>?',
            ],
          },
          'It looks exactly as if someone stuck the labels on two keys too far to the left and nobody had the heart to mention it.',
          'In a way, that is what happened. The letters were handed out about a thousand years ago, to suit the music of the time, and then the music moved house and left the labels behind.',
          'This is a history lesson more than a physics one. It has monks in it. It ends with something you will use for the rest of your playing life: what a major scale is, and why C is its simplest home.',
        ],
        'pic': 'mislabel',
      },
      {
        'h': 'Before names, there were squiggles',
        't': [
          "For most of the first thousand years of Christian Europe, church music was not written down in any form you could read cold. Monks learned hundreds of chants by ear, over about ten years, from older monks. The whole repertoire of a civilisation lived in people's heads, which is a terrible place to keep anything.",
          'From the 800s, scribes began adding little marks above the words: dots, hooks and strokes called <b>neumes</b>. They showed the shape of a tune, up a bit here, down there, but not which notes. They were a knot in a handkerchief: useless unless you already knew what you were trying to remember.',
          'As the pile of chants grew, memory gave out. Teachers needed a way to point at one exact note and call it something.',
        ],
        'pic': 'neume',
      },
      {
        'h': 'Letters for notes',
        't': [
          {
            'tb': [
              ['When', 'Who', 'What they did'],
              ['Ancient Greece', 'Lyre players', 'Named notes after strings, like "third from the top"'],
              ['About 500', '<b>Boethius</b>', 'Labelled the notes with plain letters'],
              ['About 1000', 'An unknown Italian author', '<b>A to G, starting again every octave</b>'],
            ],
          },
          'A teaching manual written in northern Italy around the year 1000, the Dialogus de musica, by an author nobody can now name, set out the system we still use: <b>seven letters, A to G, starting again at every octave</b>.',
          'Why seven? Lesson 2: their scale had seven notes. And why does A sit where it sits? Because A was given to the lowest note of the system they had inherited from the Greeks. That is all A ever meant: "the bottom of the map". Play their alphabet in order. It is darker than you might expect.',
        ],
        'hl': {
          '69': 'A',
          '71': 'B',
          '72': 'C',
          '74': 'D',
          '76': 'E',
          '77': 'F',
          '79': 'G',
          '81': 'A',
        },
        'do': {
          'kind': 'seq',
          'seq': [69, 71, 72, 74, 76, 77, 79, 81],
          'text':
            'Your turn: play the white keys from A up to the next A. This is the alphabet as the monks ordered it.',
        },
      },
      {
        'h': 'A word you already use',
        't': [
          'Almost at once, teachers wanted one more note below A. They had run out of alphabet at the bottom, so they borrowed a Greek letter, <b>gamma</b>, Γ.',
          'In the teaching system of the day that bottom note was called "gamma ut". Say it fast for a few hundred years and it becomes <b>gamut</b>: first the bottom note, then the whole range of notes, then the whole range of anything.',
          'So every time someone says a film "runs the gamut" of emotions, they are quoting, without knowing it, a medieval singing lesson.',
        ],
        'pic': 'gamut',
      },
      {
        'h': 'Guido, and the best teaching hack in history',
        't': [
          "The star teacher of the age was <b>Guido of Arezzo</b>, an Italian Benedictine monk born around 991. He boasted that his methods cut a singer's training from ten years to one or two. His fellow monks, you will be amazed to hear, found him insufferable, and he had to move monasteries.",
          'His trick used a hymn to John the Baptist, "Ut queant laxis", with words some three centuries old and a tune Guido may well have written himself for the purpose. Each line of the tune starts one note higher than the last, on the syllables <b>ut, re, mi, fa, sol, la</b>. Teach a boy that one hymn and he carries a scale around in his head for life. To find a note, sing the line that starts on it.',
          {
            'tb': [
              ['ut', 're', 'mi', 'fa', 'sol', 'la'],
              ['C', 'D', 'E', 'F', 'G', 'A'],
            ],
          },
          '"Ut" is a miserable thing to sing, and in the 1600s the Italians swapped it for "do". The change is credited to a scholar called Giovanni Battista Doni, and the story goes that he took it from the first syllable of his own surname, which if true is one of the great acts of quiet vanity. A seventh syllable, "si", later "ti", was added for the seventh note.',
          'So the West got two naming systems in one century: letters and syllables. In France, Italy and Spain the syllables won, and to this day the note you call C is called "do" there.',
        ],
        'hl': {
          '60': 'ut',
          '62': 're',
          '64': 'mi',
          '65': 'fa',
          '67': 'sol',
          '69': 'la',
        },
        'demos': [
          {
            'label': '▶ ut re mi fa sol la',
            'notes': [60, 62, 64, 65, 67, 69],
            'gap': 330,
          },
        ],
      },
      {
        'h': 'A world with no major and no minor',
        't': [
          'Medieval music had no "major" and no "minor". It had <b>modes</b>: the white notes, with a different one as home.',
          {
            'tb': [
              ['Home note', 'Mode', 'Flavour'],
              ['D', 'Dorian', 'Folk songs, misty forests'],
              ['E', 'Phrygian', 'Darker, stranger'],
              ['F', 'Lydian', 'Bright'],
              ['G', 'Mixolydian', 'Bright'],
            ],
          },
          'In that world no single note was "the" start, so it did not matter in the slightest which one was called A. The letters were just labels on the rungs of a ladder.',
          'Play the mode on D. It is the sound of a great deal of medieval and folk music, and of at least half of all film scenes set in a misty forest.',
        ],
        'hl': {
          '62': 'D',
          '64': 'E',
          '65': 'F',
          '67': 'G',
          '69': 'A',
          '71': 'B',
          '72': 'C',
          '74': 'D',
        },
        'do': {
          'kind': 'seq',
          'seq': [62, 64, 65, 67, 69, 71, 72, 74],
          'text':
            'Your turn: play the white keys from D up to the next D. Same seven notes, different home, different weather.',
        },
      },
      {
        'h': 'C stages a takeover',
        't': [
          'Taste shifted. Through the 1400s and 1500s composers leaned more and more on two patterns the official system did not even list: the white notes from C, and the white notes from A. Musicians were using them constantly while the textbooks pretended not to notice, which is how most rules eventually get changed.',
          'In 1547 a Swiss scholar, Heinrich Glarean, made it official. His book Dodecachordon raised the number of modes from eight to twelve to let those two in, and he admitted that the one on C was the most used of all in the music of his day. He named it Ionian.',
          'Within about a century the old modes had faded, and those two had eaten Western music:',
          {
            'ul': ['The pattern from C became <b>major</b>.', 'The pattern from A became <b>minor</b>.'],
          },
          {
            'key':
              'So the most important scale in music starts on the third letter of an alphabet fixed five hundred years earlier.',
          },
        ],
        'hl': {
          '60': 'C',
          '62': 'D',
          '64': 'E',
          '65': 'F',
          '67': 'G',
          '69': 'A',
          '71': 'B',
          '72': 'C',
        },
        'do': {
          'kind': 'seq',
          'seq': [60, 62, 64, 65, 67, 69, 71, 72],
          'text': 'Your turn: play the white keys from C up to the next C. This is the major scale.',
        },
      },
      {
        'h': 'Why major won',
        't': [
          'This was not only fashion. The pattern from C has two tricks the others lack.',
          'First, its home note is propped up by the smoothest blends going. Above C sit G, the 3 to 2 fifth, and E, a sweet 5 to 4. Play C, E and G together and you have the brightest, most settled chord in existence. The scale also contains that same bright chord built on F and on G, which gives music three solid pillars to stride between.',
          'Second, the last step of the scale, B up to C, is a half step. That tight little gap makes B lean hard towards C, like someone on the edge of their seat. Play C up to B and stop. It is almost physically uncomfortable. You want to hit that C the way you want to finish a sneeze.',
          {
            'key': 'Solid home, strong pull: music can set out, travel and come back.',
          },
        ],
        'hl': {
          '60': 'C',
          '64': 'E',
          '67': 'G',
          '71': 'B',
          '72': 'C',
        },
        'demos': [
          {
            'label': '▶ C E G',
            'notes': [60, 64, 67],
            'mode': 'together',
          },
          {
            'label': '▶ Stop on B…',
            'notes': [60, 62, 64, 65, 67, 69, 71],
            'gap': 300,
          },
          {
            'label': '▶ …and home',
            'notes': [72],
          },
        ],
      },
      {
        'h': 'So C became the centre of the world',
        't': [
          'Once major was the default, everything rearranged itself around the one place where major needs no black keys. Beginners start on C. The key in the middle is Middle C. Even the octave numbers tick over at C: C4, D4, up to B4, and then C5.',
          "If the monks had been labelling the major scale, today's C would be called A and none of this would look odd. They were not, so we live with the offset, the way we live with a keyboard layout designed for typewriters.",
          {
            'tb': [
              ['Same seven white keys', 'Home', 'Sounds'],
              ['C major', 'C', 'Bright'],
              ['A minor', 'A', 'Darker'],
            ],
          },
          "A did not lose out entirely. The white notes from A are the minor scale that pairs with C major: the same seven notes with a darker home. Für Elise is in A minor. When you play its opening, you are using the monks' own first letter as home, which seems only fair.",
        ],
        'hl': {
          '60': 'C4',
          '69': 'A',
          '72': 'C5',
        },
        'demos': [
          {
            'label': '▶ C to C: major',
            'notes': [60, 62, 64, 65, 67, 69, 71, 72],
            'gap': 260,
          },
          {
            'label': '▶ A to A: minor',
            'notes': [69, 71, 72, 74, 76, 77, 79, 81],
            'gap': 260,
          },
        ],
      },
      {
        'h': 'Two more fossils, because they are too good to skip',
        't': [
          '<b>German H.</b> Remember the round b and the square b from lesson 2. The square one looked so much like an h that German printers in the 1500s simply used an h for it. So to this day German musicians call B natural "H" and B flat "B". This let Johann Sebastian Bach sign his name in notes: B flat, A, C, B natural. He did, and so have dozens of composers since, in tribute.',
          '<b>A at 440.</b> The letters name positions in a scale, not speeds. For centuries the actual pitch of "A" varied from town to town and drifted over time; a lot of baroque music was played nearly a half step lower than today. Only in May 1939, at a conference held at the BBC in London, did the nations settle on the A above Middle C at 440 vibrations a second. It was very nearly the last thing Europe agreed on before the war.',
        ],
        'hl': {
          '69': 'A 440',
          '70': 'B',
          '71': 'H',
        },
        'do': {
          'kind': 'seq',
          'seq': [70, 69, 72, 71],
          'text': "Your turn: sign Bach's name. B flat, A, C, B natural.",
        },
      },
      {
        'h': 'What you can now explain at dinner',
        't': [
          {
            'ul': [
              '<b>A to G</b> were fixed about a thousand years ago, from the lowest note up.',
              '<b>Do re mi</b> are the first syllables of the lines of a hymn.',
              'Medieval music ran on <b>modes</b>, so no letter was special.',
              'When the scale from C became major, C became the centre and A the home of minor.',
            ],
          },
          '<b>What you will play:</b> C D E F G, one finger each, in tunes that step and skip. Feel for the half step between E and F.',
          '<b>The check:</b> nine questions, seven right on the first try.',
        ],
        'pic': 'alphatime',
      },
    ],
    'quiz': [
      {
        'type': 'choice',
        'q': 'Why does the musical alphabet begin on A?',
        'opts': [
          'A is the lowest key on every instrument',
          'A was the lowest note of the medieval system when the letters were handed out',
          'A is the first note of the major scale',
          'Because of the tuning note, A at 440',
        ],
        'a': 1,
        'hint': 'The letters arrived about five hundred years before major scales took over.',
        'why': 'A was simply the bottom of the map in about the year 1000.',
      },
      {
        'type': 'choice',
        'q': 'Where do "do re mi" come from?',
        'opts': [
          'Italian words for one, two, three',
          'The first syllables of the lines of a hymn used by Guido of Arezzo',
          'The names of Greek modes',
          'A song from a 1959 musical',
        ],
        'a': 1,
        'hint': 'Originally the first syllable was "ut".',
        'why': 'Each line of "Ut queant laxis" starts one note higher: ut, re, mi, fa, sol, la.',
      },
      {
        'type': 'key',
        'q': 'A major scale uses only white keys when it starts on one particular note. Play that note.',
        'pcs': [0],
        'hint': 'It is the reference point for the whole keyboard.',
        'why': 'C. From C the white keys give whole, whole, half, whole, whole, whole, half.',
      },
      {
        'type': 'choice',
        'q': 'Listen to both scales. Which one is major?',
        'sounds': [
          {
            'label': '▶ First scale',
            'notes': [69, 71, 72, 74, 76, 77, 79, 81],
            'gap': 240,
          },
          {
            'label': '▶ Second scale',
            'notes': [60, 62, 64, 65, 67, 69, 71, 72],
            'gap': 240,
          },
        ],
        'opts': ['First scale', 'Second scale'],
        'a': 1,
        'hint': 'Major is the brighter one, and its last step pulls hard for home.',
        'why': 'The first was the white notes from A, natural minor. The second was C major.',
      },
      {
        'type': 'choice',
        'q': 'Before major and minor, medieval music was organised by:',
        'opts': [
          'Chords',
          'Modes: the white notes with different home notes',
          'The twelve-note scale',
          'Key signatures',
        ],
        'a': 1,
        'hint': 'You played one of them from D to D.',
        'why': 'Dorian, Phrygian, Lydian and Mixolydian, on D, E, F and G.',
      },
      {
        'type': 'choice',
        'q': 'The word "gamut" originally meant:',
        'opts': [
          'A type of organ',
          'The lowest note of the system, named with the Greek letter gamma',
          'A medieval dance',
          'The distance of an octave',
        ],
        'a': 1,
        'hint': 'Gamma plus ut.',
        'why': 'Gamma ut, the note added below A, and later the whole range.',
      },
      {
        'type': 'key',
        'q': 'Play the tuning note: the A at 440 vibrations a second.',
        'midi': [69],
        'hint': 'It is the A just above Middle C.',
        'why': 'A4. The standard dates from May 1939.',
      },
      {
        'type': 'choice',
        'q': 'Für Elise is in A minor. Which major scale uses exactly the same seven notes?',
        'opts': ['A major', 'C major', 'G major', 'F major'],
        'a': 1,
        'hint': 'Both are made of white keys only.',
        'why': 'C major and A minor share the white keys and differ only in which note is home.',
      },
      {
        'type': 'choice',
        'q': 'In the major scale, what makes the seventh note pull so strongly up to the home note?',
        'opts': [
          'It is the loudest note',
          'It is only a half step below home',
          'It is a black key',
          'It is a fifth above home',
        ],
        'a': 1,
        'hint': 'B to C: is there a black key between?',
        'why': 'The tight half step makes B lean into C.',
      },
    ],
  },
  {
    'id': 'ln-r1-04',
    'learn': 'r1-04-pulse',
    'pass': 7,
    'title': 'Lesson 4 · Why music keeps time',
    'short': 'Why music keeps time',
    'takeaway':
      "Under almost all music runs a steady beat. Beats are grouped into bars with a strong first beat. A note's shape tells you how long it lasts, as a fraction of a four-beat bar: whole, half, quarter, eighth. The speed of the beat is the tempo, counted in beats per minute.",
    'pages': [
      {
        'h': 'Half of every tune is invisible',
        't': [
          'Here is an experiment you can do in your head. Take "Happy Birthday" and tap its rhythm on the table, no singing, just knuckles. Anyone within earshot will know the song. Now do the opposite: play its notes in the right order, but all exactly the same length. People will frown and say it sounds familiar, like a face they cannot place.',
          'A tune is two things at once: <b>which</b> notes, and <b>when</b>. So far you have only studied the which. The when is half of music, and arguably the older half. People were banging things in time long before anybody carved a flute.',
          "This lesson is about the when: the beat, the bar, how note lengths are written, and a monk-free cast for once, featuring a German theorist, a broken circle, and an inventor who pinched another man's idea and put his own name on it.",
          'Press all three buttons and hear it for yourself.',
        ],
        'pic': 'birthday',
      },
      {
        'h': 'The pulse',
        't': [
          'Under almost all music runs a steady tick: the <b>beat</b>. Your foot finds it without being asked. How fast it goes is the <b>tempo</b>, in beats per minute.',
          {
            'tb': [
              ['Tempo', 'Feels like'],
              ['60', 'A slow clock, one a second'],
              ['80 to 95', 'The stops in this world'],
              ['110', 'A relaxed walk'],
              ['120 to 130', 'Dance music'],
            ],
          },
          'Humans lock on to a beat with spooky ease. Put a toddler near a drum and watch. Almost no other animal does it, which is odd when you think how many of them are otherwise better than us at everything physical. Listen to the plain pulse and notice your body trying to join in.',
        ],
        'pulse': 4,
        'plain': true,
      },
      {
        'h': 'Beats come in bundles',
        't': [
          'Your brain cannot leave a row of identical ticks alone. It bundles them. A clock goes tick, tick, tick, tick, every one the same, and you hear tick-tock, tick-tock. You are adding the tock yourself.',
          'Music leans on that habit. Beats are grouped, with the first of each group the strongest: <b>ONE</b> two three four, <b>ONE</b> two three four. Each group is a <b>bar</b> (Americans say measure).',
          {
            'tb': [
              ['Group of', 'Count', 'Feels'],
              ['4', '<b>ONE</b> two three four', 'Square, steady: a march'],
              ['3', '<b>ONE</b> two three', 'Round and round: a waltz'],
            ],
          },
          {
            'key': 'Same speed, different mood. Only the strong beat moved.',
          },
        ],
        'pulse': 4,
        'demos': [
          {
            'label': 'Group in 4',
            'pulse': 4,
          },
          {
            'label': 'Group in 3',
            'pulse': 3,
          },
        ],
      },
      {
        'h': 'Those two numbers at the start',
        't': [
          'At the beginning of a piece sit two numbers, one on top of the other: the <b>time signature</b>.',
          {
            'tb': [
              ['', 'Asks', '4/4', '3/4'],
              ['Top number', 'How many beats in a bar?', '4', '3'],
              ['Bottom number', 'Which note is one beat?', 'A quarter note', 'A quarter note'],
            ],
          },
          {
            'key': 'Read 3/4 as "three quarter notes in every bar".',
          },
          'Sometimes, in place of 4/4, you will see a large letter C. Every music teacher alive will tell you it stands for "common time". It does not. It is not even a letter.',
          'Medieval theorists thought three was the perfect number, on account of the Trinity, so music in threes was marked with a perfect shape: a full circle. Music in twos and fours was "imperfect", and got a circle with a piece missing. That broken circle is still printed on music today, eight hundred years later, quietly passing itself off as a C.',
        ],
        'timesig': true,
        'demos': [
          {
            'label': '▶ Hear 4/4',
            'pulse': 4,
          },
          {
            'label': '▶ Hear 3/4',
            'pulse': 3,
          },
        ],
      },
      {
        'h': 'Note names are fractions',
        't': [
          'American note names are plain arithmetic on a four-beat bar.',
          {
            'tb': [
              ['Name', 'Beats', 'How it is drawn'],
              ['Whole', '4', 'Hollow oval'],
              ['Half', '2', 'Add a stem'],
              ['Quarter', '1', 'Fill in the head'],
              ['Eighth', '½', 'Add a flag or a beam'],
            ],
          },
          {
            'key': 'Keep adding ink, keep halving.',
          },
          'The British names are a funnier story. Next page.',
        ],
        'staff': {
          'notes': [71, 71, 71, 71],
          'lens': [4, 2, 1, 0.5],
        },
      },
      {
        'h': 'Seven hundred years of inflation',
        't': [
          'For most of the Middle Ages, written music did not show rhythm at all. You worked out how long a note lasted from the pattern around it, rather as you work out how to pronounce "read" from the sentence it is in.',
          'Then, around 1260 to 1280, a German theorist called <b>Franco of Cologne</b> wrote down an idea so obvious that nobody had had it: the <b>shape</b> of a note should tell you its length. Every note you will ever read descends from that sentence.',
          'His two main notes were the long and the short, in Latin the longa and the <b>brevis</b>. When composers wanted something quicker they split the short one and got the semibreve, the "half-short". Then quicker still: the minim, from "minimum", the smallest note anyone could possibly need.',
          'You can guess what happened. Over the centuries musicians kept wanting faster notes, the old slow ones dropped out of use, and the whole system inflated like a currency. Today the semibreve, the "half-short", is the British name for the whole note: the <b>longest</b> note in everyday use. And the minim, the smallest note imaginable, is two whole beats long.',
        ],
        'pic': 'inflation',
      },
      {
        'h': 'Where the bar lines came from',
        't': [
          'Those vertical lines that chop music into bars feel as if they must always have been there. They are surprisingly recent.',
          'For centuries singers each read from their own part with no bar lines at all, and simply counted. Bar lines turned up first in the 1400s, in music for lute and keyboard, where one player had to keep several lines lined up by eye. They only became routine for everybody during the 1600s.',
          'Notice what a bar line is really for. It does not make a sound. It is a ruled line on graph paper, there so your eye can find beat one. Which is also why the first beat of the bar gets that slight weight: the notation and the feeling grew up together.',
        ],
        'staff': {
          'notes': [60, 62, 64, 62],
          'lens': [1, 1, 1, 1],
          'noLabel': true,
        },
      },
      {
        'h': 'Half beats: the new thing in this stop',
        't': [
          'Everything you have played so far has landed on a beat. Now you split the beat in two. Two <b>eighth notes</b> fit in the time of one quarter note, and when they come in pairs they are joined by a beam so your eye can see they share a beat.',
          {
            'tb': [
              ['Say', '1', 'and', '2', 'and', '3', 'and', '4', 'and'],
              ['Foot', 'down', 'up', 'down', 'up', 'down', 'up', 'down', 'up'],
            ],
          },
          'Musicians count them by putting an "and" in the gap: <b>1 and 2 and 3 and 4 and</b>. The numbers are where your foot goes down. The "ands" are where it comes up. If you can walk, you can already do this: the "and" is the moment between footsteps.',
          'Say it out loud while the pulse runs. Out loud. Feeling foolish is part of the method, and every professional musician you admire has done exactly this.',
        ],
        'pulse': 4,
        'staff': {
          'notes': [71, 71, 71, 71, 71, 71],
          'lens': [1, 0.5, 0.5, 1, 0.5, 0.5],
        },
        'do': {
          'kind': 'taps',
          'n': 16,
          'text':
            'Your turn: with the pulse running, tap any key twice for every click, saying "1 and 2 and". Do sixteen taps.',
        },
      },
      {
        'h': 'How fast? Ask the man who stole the metronome',
        't': [
          'For a long time composers gave speeds as moods:',
          {
            'tb': [
              ['Word', 'Means'],
              ['Largo', 'Broad'],
              ['Andante', 'Walking'],
              ['Allegro', 'Cheerful'],
            ],
          },
          'Lovely, and about as precise as "a pinch of salt".',
          'The cure was the metronome, a clockwork pendulum that ticks at whatever rate you set. The working design came from a Dutch inventor in Amsterdam, Dietrich Winkel. In 1815 a showman called Johann Maelzel visited him, admired it, offered to buy it, was refused, and went off and patented it under his own name anyway. To this day the tempo number on a score is sometimes marked "M.M.": Maelzel\'s Metronome. Poor Winkel.',
          "Maelzel's friend <b>Beethoven</b> was the first major composer to put metronome numbers on his music, and promptly caused an argument that is still going. Many of his markings are so fast as to be barely playable. Either he meant it, or he misread the scale, or his metronome was broken. Two hundred years on, nobody knows, and conductors still fall out over it.",
        ],
        'pulse': 4,
        'plain': true,
      },
      {
        'h': 'What you can now explain at dinner',
        't': [
          {
            'ul': [
              'A tune is <b>which</b> notes and <b>when</b>.',
              'A steady <b>beat</b> is bundled into <b>bars</b>, strongest on ONE.',
              'The <b>time signature</b> says how many beats, and which note is one beat.',
              'A note’s <b>shape</b> tells you its length.',
            ],
          },
          '<b>What you will play:</b> the drums. Any key you like, thirty-two bars, with a band: beats, halves, gaps, hits between the beats, then a solo. Count "1 and 2 and" and keep your foot going.',
          '<b>The check:</b> nine questions, seven right on the first try.',
        ],
        'pic': 'halving',
      },
    ],
    'quiz': [
      {
        'type': 'choice',
        'q': 'In 4/4, how many beats does a half note last?',
        'opts': ['1', '2', '3', '4'],
        'a': 1,
        'hint': 'Half of a four-beat bar.',
        'why': 'Half of four is two.',
      },
      {
        'type': 'choice',
        'q': 'Listen. Are these beats grouped in 3 or in 4?',
        'sounds': [
          {
            'label': '▶ Hear the beat',
            'pulse': 3,
          },
        ],
        'opts': ['In 3', 'In 4'],
        'a': 0,
        'hint': 'Count from each loud click to the next loud click.',
        'why': 'ONE two three, ONE two three: a waltz.',
      },
      {
        'type': 'choice',
        'q': 'How many eighth notes fill one bar of 4/4?',
        'opts': ['4', '6', '8', '16'],
        'a': 2,
        'hint': 'Two to a beat, four beats in the bar.',
        'why': 'Two per beat times four beats.',
      },
      {
        'type': 'choice',
        'q': 'How many beats do these three notes last altogether?',
        'staff': {
          'notes': [71, 71, 71],
          'lens': [1, 0.5, 0.5],
          'noLabel': true,
        },
        'opts': ['1½', '2', '2½', '3'],
        'a': 1,
        'hint': 'A quarter note, then two eighths joined by a beam.',
        'why': 'One beat plus two half beats.',
      },
      {
        'type': 'choice',
        'q': 'The "C" sometimes printed in place of 4/4 is really:',
        'opts': [
          'The letter C, for "common time"',
          'A broken circle, the medieval sign for "imperfect" time',
          'The letter C, for "count"',
          "A printer's mistake that stuck",
        ],
        'a': 1,
        'hint': 'A full circle meant three, the "perfect" number.',
        'why': 'A circle with a piece missing: music in twos and fours.',
      },
      {
        'type': 'choice',
        'q': "What was Franco of Cologne's big idea, around 1260 to 1280?",
        'opts': [
          'Drawing bar lines',
          'That the shape of a note should show how long it lasts',
          'Inventing the metronome',
          'Naming the notes A to G',
        ],
        'a': 1,
        'hint': 'Before him, you worked out the rhythm from context.',
        'why': 'Every note shape you read descends from that idea.',
      },
      {
        'type': 'choice',
        'q': 'At a tempo of 120 beats per minute, how long is one beat?',
        'opts': ['Two seconds', 'One second', 'Half a second', 'A quarter of a second'],
        'a': 2,
        'hint': '60 beats a minute is one a second.',
        'why': '120 a minute is two a second, so half a second each.',
      },
      {
        'type': 'choice',
        'q': '3/4 at the start of a piece means:',
        'opts': [
          'Play at three quarters of full speed',
          'Three beats in each bar, and a quarter note is one beat',
          'Three bars, four beats each',
          'Play only three notes in every four',
        ],
        'a': 1,
        'hint': 'Top number: how many. Bottom number: which note is the beat.',
        'why': 'Three quarter-note beats to the bar: waltz time.',
      },
      {
        'type': 'choice',
        'q': 'When you count "1 and 2 and", the "ands" are:',
        'opts': [
          'The strong beats',
          'Rests where nothing happens',
          'The halfway points between beats',
          'Extra beats added to the bar',
        ],
        'a': 2,
        'hint': 'Foot down on the number, foot up on the "and".',
        'why': 'Each "and" splits a beat in two: that is where the second eighth note goes.',
      },
    ],
  },
  {
    'id': 'ln-r1-05',
    'learn': 'r1-05-g-home',
    'pass': 7,
    'title': 'Lesson 5 · The staff: a graph before graphs',
    'short': 'The staff: a graph before graphs',
    'takeaway':
      'The staff is a graph: left to right is time, bottom to top is pitch. Every line and every space is one letter, so neighbours on the staff are a step apart and line-to-line is a skip. A clef names one line, and everything else is counted from it. The staff has places only for the seven letters; black keys borrow a place and add a sign.',
    'pages': [
      {
        'h': 'How would you write down a sound?',
        't': [
          'Try it. Describe a tune to a friend using only words, well enough that they could sing it without ever having heard it. "It goes up a bit, then, sort of, down, then there is a long one." You will give up in under a minute.',
          'Europe was stuck exactly there for about a thousand years. If the last monk who knew a chant died, the chant died with him.',
          'The fix, when it came, was one of the cleverest inventions of the Middle Ages, and almost nobody gives it a second thought. The staff is a <b>graph</b>: time along the bottom, pitch up the side. It was in daily use centuries before graphs turned up in mathematics. Musicians were plotting data on axes while everyone else was still writing numbers out in sentences.',
          'This lesson is how it works, why it has five lines and not four or nine, and how to read it by shape, which is how real musicians read.',
        ],
        'pic': 'words',
      },
      {
        'h': 'Left to right is time, up is high',
        't': [
          {
            'tb': [
              ['On the page', 'Means'],
              ['Left to right', 'Time passing'],
              ['Higher up', 'Higher sound'],
              ['Each notehead', 'One dot on the graph'],
            ],
          },
          'Before you know the name of a single note, you can already read this picture. It climbs, it comes back down. Play the button and watch your eye track it.',
          'Hold on to that feeling. Beginners try to read music one note at a time, naming each as they go, like spelling out a sentence letter by letter. Musicians read the <b>shape</b>, the way you read whole words. Everything in this lesson is in aid of that.',
        ],
        'staff': {
          'notes': [67, 69, 71, 72, 74, 72, 71, 69, 67],
          'noLabel': true,
        },
        'demos': [
          {
            'label': '▶ Hear the shape',
            'notes': [67, 69, 71, 72, 74, 72, 71, 69, 67],
            'gap': 280,
          },
        ],
      },
      {
        'h': 'It started as one scratched line',
        't': [
          'You met the squiggles called neumes in lesson 3: marks above the words that showed a tune going up or down, but not by how much. The first improvement was almost childishly simple. A scribe scratched one straight line across the page and said: marks on this line are this note. Now higher and lower had something to be measured against.',
          'Then came a second line, and colour. One line was ruled in <b>red</b> for F. Another in <b>yellow</b> for C.',
          'Why those two, out of seven?',
          {
            'ul': [
              'F sits a half step above E. C sits a half step above B.',
              'Those are the two spots where singers go wrong.',
            ],
          },
          {
            'key': 'The colour was a highlighter pen, eight hundred years early.',
          },
        ],
        'pic': 'lines',
      },
      {
        'h': 'Guido again, and an impressed pope',
        't': [
          'Our friend Guido of Arezzo, the do-re-mi man, took those lines and finished the job. Around 1030 he set out a system with lines stacked a third apart, and notes sitting both <b>on</b> the lines and in the <b>spaces</b> between them. Four lines was enough to hold any chant.',
          "Word got around. Pope John XIX sent for him. By Guido's own account, the pope looked over the new songbook, had the rules explained, and then refused to get up from his seat until he had sung a verse he had never heard before, straight off the page. It is one of the first recorded cases of somebody learning a tune from paper alone, and the somebody was a pope.",
          {
            'tb': [
              ['Lines', 'Used for'],
              ['4', 'Church chant, still today'],
              ['5', 'Everything else, since about the 1300s'],
              ['6 or 7', 'Some keyboard music into the 1600s'],
            ],
          },
          'Past five the eye starts counting, and counting is too slow. Try it with the buttons.',
        ],
        'pic': 'howmany',
      },
      {
        'h': 'Every line and every space is one letter',
        't': [
          'Going up, each line and each space is the next letter: line, space, line, space. That is the entire code.',
          {
            'tb': [
              ['You see', 'It is a'],
              ['Line to the next space', '<b>Step</b> (next letter)'],
              ['Line to line, or space to space', '<b>Skip</b> (misses a letter)'],
              ['Same height', 'Same note again'],
            ],
          },
          'So at a glance, with no note names at all, you can see how a tune moves. Line to space: step. Line to line, or space to space: skip. Same height: the same note again. You are reading distances, not names, and distances are what your fingers need.',
        ],
        'staff': {
          'notes': [67, 69, 71, 72, 74],
        },
        'hl': {
          '67': 'G',
          '69': 'A',
          '71': 'B',
          '72': 'C',
          '74': 'D',
        },
        'demos': [
          {
            'label': '▶ Steps',
            'notes': [67, 69, 71, 72, 74],
            'gap': 320,
          },
          {
            'label': '▶ Skips',
            'notes': [67, 71, 74],
            'gap': 420,
          },
        ],
      },
      {
        'h': 'The clef is a letter in fancy dress',
        't': [
          'A graph needs a labelled axis, or it is just dots. The staff\'s label is the <b>clef</b>, the curly sign at the far left. "Clef" is French for key, as in the key to a map.',
          'The scribes labelled their lines by writing a letter at the start: an F, a C or a G. Over a few centuries of fast handwriting, each of those letters got more and more ornate until it was unrecognisable. The treble clef is a <b>letter G</b> that has been to finishing school. Look at it again: the big curl in the middle wraps around one line, the second from the bottom. That line is G. The G just above Middle C: your landmark from stop 1.',
          'Once one line has a name, every other line and space has one too. You just count letters up or down from G.',
        ],
        'staff': {
          'notes': [67],
        },
        'hl': {
          '67': 'G',
        },
      },
      {
        'h': 'Middle C lives in the basement',
        't': [
          'Count down from G:',
          {
            'tb': [
              ['Note', 'Where'],
              ['G', 'On its line'],
              ['F', 'Space below'],
              ['E', 'Bottom line'],
              ['D', 'Hanging underneath'],
              ['<b>Middle C</b>', 'No staff left!'],
            ],
          },
          'So Middle C gets its own little line, drawn just for that one note and just long enough to hold it. It is called a <b>ledger line</b>, and it is a temporary extension: a sixth line, borrowed for a moment and handed straight back.',
          'That is why Middle C looks so peculiar, a note with a line through it like a planet with a ring. It is not special in itself. It simply lives one floor below where the staff happens to stop. Lesson 7 shows where that line really comes from.',
        ],
        'staff': {
          'notes': [60, 62, 64, 65, 67],
        },
        'hl': {
          '60': 'C',
          '62': 'D',
          '64': 'E',
          '65': 'F',
          '67': 'G',
        },
      },
      {
        'h': 'What the staff cannot show',
        't': [
          'Here is the catch, and it trips up nearly everyone.',
          {
            'tb': [
              ['In one octave', 'Count'],
              ['Places on the staff', '7'],
              ['Keys on the piano', '12'],
            ],
          },
          'The staff has <b>no places at all</b> for the black keys. It is a picture of the seven-letter scale, not of the keyboard. It was built for singers, who did not have keys, three centuries before anybody finished the black ones.',
          'Two things follow:',
          {
            'ol': [
              'Every step <b>looks</b> the same size. But E to F and B to C are half steps, and you carry that in your head.',
              'A black key squats in a neighbour’s place and wears a badge: ♯ or ♭ in front of the note.',
            ],
          },
          'You meet your first one in the very next stop.',
        ],
        'staff': {
          'notes': [69, 70, 71],
          'key': 'F',
        },
        'demos': [
          {
            'label': '▶ A, B flat, B',
            'notes': [69, 70, 71],
            'gap': 420,
          },
        ],
      },
      {
        'h': 'Same shape, new home',
        't': [
          'In the playing part your right hand moves up: thumb on G, then A, B, C, D.',
          {
            'tb': [
              ['G', 'A', 'B', 'C', 'D'],
              ['line', 'space', 'line', 'space', 'line'],
              ['1', '2', '3', '4', '5'],
            ],
          },
          'And here is what makes that easy. A step is still a step. A skip is still a skip. The tunes in this stop are the same shapes you have already played from C, lifted up five notes. Do not rename every note. Find G, then follow the shape.',
          'Read these five from the staff and play them. Then the check.',
        ],
        'staff': {
          'notes': [67, 69, 71, 72, 74],
          'noLabel': true,
        },
        'do': {
          'kind': 'seq',
          'seq': [67, 69, 71, 72, 74],
          'text':
            'Your turn: read the five notes on the staff and play them, bottom to top. The first one is G.',
        },
      },
      {
        'h': 'What you can now explain at dinner',
        't': [
          {
            'ul': [
              'The staff is a <b>graph</b>: time across, pitch up.',
              'Next-door places are <b>steps</b>. Line to line is a <b>skip</b>.',
              'The treble clef is an old <b>G</b>, curled round its line.',
              'Middle C sits on a short line below.',
              'Black keys borrow a place and add a ♯ or ♭.',
            ],
          },
          '<b>What you will play:</b> thirty-two bars from G, ending with the chorus of Jingle Bells.',
          '<b>The check:</b> nine questions, seven right on the first try. Several are answered on the keys.',
        ],
        'pic': 'staffmap',
      },
    ],
    'quiz': [
      {
        'type': 'key',
        'q': 'Play this note.',
        'staff': {
          'notes': [67],
        },
        'pcs': [7],
        'hint': 'It is on the line the clef curls around.',
        'why': 'G, the note the treble clef is named after.',
      },
      {
        'type': 'key',
        'q': 'Play this note.',
        'staff': {
          'notes': [71],
        },
        'pcs': [11],
        'hint': 'Start from G on the second line. This is the next line up, so you have skipped one letter.',
        'why': 'G, skip A, land on B: the middle line.',
      },
      {
        'type': 'key',
        'q': 'Play the SECOND note.',
        'staff': {
          'notes': [67, 69],
        },
        'pcs': [9],
        'hint': 'The first is G on its line. The second is in the very next space: one step up.',
        'why': 'A step above G is A.',
      },
      {
        'type': 'key',
        'q': 'Play this note.',
        'staff': {
          'notes': [74],
        },
        'pcs': [2],
        'hint': 'Count up from G: line G, space A, line B, space C, line…',
        'why': 'D, on the fourth line.',
      },
      {
        'type': 'choice',
        'q': 'Why did scribes rule the F line in red and the C line in yellow?',
        'opts': [
          'F and C are the most common notes',
          'Each sits just above a half step, where singers go wrong',
          'Red and yellow ink were cheapest',
          'They are the first and last notes of the scale',
        ],
        'a': 1,
        'hint': 'Think of E to F, and B to C.',
        'why': 'The coloured lines flagged the two tight steps in the scale.',
      },
      {
        'type': 'choice',
        'q': 'On the staff, a note on a line followed by a note on the very next line up is:',
        'opts': ['The same note', 'A step', 'A skip', 'An octave'],
        'a': 2,
        'hint': 'There is a space between two lines, and a space is a letter.',
        'why': 'Line to line skips the letter in the space between.',
      },
      {
        'type': 'choice',
        'q': 'The treble clef began life as:',
        'opts': [
          'A drawing of a violin',
          'The letter G',
          'The letter S, for "soprano"',
          'A decorative flourish with no meaning',
        ],
        'a': 1,
        'hint': 'It curls around the line that carries its name.',
        'why': 'A handwritten G, marking the G line.',
      },
      {
        'type': 'choice',
        'q': 'Why does a black-key note need a ♯ or ♭ in front of it?',
        'opts': [
          'Black keys are louder',
          'The staff only has places for the seven letters',
          'It is optional decoration',
          'To show which hand plays it',
        ],
        'a': 1,
        'hint': 'Seven places per octave on the staff. Twelve keys per octave on the piano.',
        'why': "The five black keys borrow a neighbour's place and add a sign.",
      },
      {
        'type': 'key',
        'q': 'Play this note.',
        'staff': {
          'notes': [60],
        },
        'pcs': [0],
        'hint': 'It sits on its own short line below the staff.',
        'why': 'Middle C, on its ledger line.',
      },
    ],
  },
  {
    'id': 'ln-r1-06',
    'learn': 'r1-06-f-home',
    'pass': 6,
    'title': 'Lesson 6 · The major scale is a stencil',
    'short': 'The major scale is a stencil',
    'takeaway':
      'A major scale is a pattern of distances, whole whole half whole whole whole half, that you can start on any of the twelve notes. Start anywhere but C and the pattern forces at least one black key. Which note you start on is the key. The key signature writes the needed sharps or flats once, at the start of the line.',
    'pages': [
      {
        'h': 'One note is wrong. Which?',
        't': [
          'Play the white keys from C up to the next C. Lovely: the major scale, do re mi, the sound of a thousand nursery rhymes.',
          'Now do exactly the same thing starting on G. White keys only, G up to the next G. It nearly works. Six notes in, something sours. It is like a familiar song with one wrong word.',
          'By the end you will know:',
          {
            'ul': [
              'which note is the culprit, and why',
              'what a "key" is',
              'why B flat is not called A sharp',
              'what the little cluster of sharps or flats at the start of a line is for',
            ],
          },
        ],
        'demos': [
          {
            'label': '▶ C to C, white keys',
            'notes': [60, 62, 64, 65, 67, 69, 71, 72],
            'gap': 280,
          },
          {
            'label': '▶ G to G, white keys',
            'notes': [67, 69, 71, 72, 74, 76, 77, 79],
            'gap': 280,
          },
        ],
        'hl': {
          '67': 'G',
          '79': 'G',
        },
      },
      {
        'h': 'A scale is a recipe, not a set of keys',
        't': [
          {
            'key': 'The major scale is not "the white keys". It is a <b>pattern of distances</b>.',
          },
          {
            'tb': [
              ['1', '2', '3', '4', '5', '6', '7', '8'],
              ['W', 'W', '½', 'W', 'W', 'W', '½', 'home'],
            ],
          },
          'Think of it as a stencil with eight holes, cut to that spacing. Lay the stencil on the keyboard with its first hole on C and all eight holes land on white keys. That is a coincidence of where we put the labels (lesson 3), not a law of nature.',
          'Slide the stencil along so the first hole is on some other note, and the holes land wherever they land. Some of them will be black keys. The tune does not care. It sounds exactly the same, just higher or lower.',
        ],
        'hl': {
          '60': 'W',
          '62': 'W',
          '64': '½',
          '65': 'W',
          '67': 'W',
          '69': 'W',
          '71': '½',
          '72': '',
        },
        'demos': [
          {
            'label': '▶ The pattern from C',
            'notes': [60, 62, 64, 65, 67, 69, 71, 72],
            'gap': 280,
          },
        ],
      },
      {
        'h': 'Slide it to G: F has to become F sharp',
        't': [
          'Put the stencil on G and walk it up, checking each step against the recipe.',
          {
            'tb': [
              ['Step', 'The recipe wants', 'White keys give'],
              ['G to A', 'whole', 'whole ✓'],
              ['A to B', 'whole', 'whole ✓'],
              ['B to C', 'half', 'half ✓'],
              ['C to D', 'whole', 'whole ✓'],
              ['D to E', 'whole', 'whole ✓'],
              ['<b>E to F</b>', '<b>whole</b>', '<b>half ✗</b>'],
            ],
          },
          'F is too low. That is the sour note. Take the next key up instead: <b>F sharp</b>. And F♯ to G is a half step, exactly as ordered.',
          {
            'key': 'G major has one sharp, and it could not be otherwise.',
          },
        ],
        'hl': {
          '67': 'G',
          '69': 'A',
          '71': 'B',
          '72': 'C',
          '74': 'D',
          '76': 'E',
          '78': 'F♯',
          '79': 'G',
        },
        'do': {
          'kind': 'seq',
          'seq': [67, 69, 71, 72, 74, 76, 78, 79],
          'text': 'Your turn: play G major. White keys from G, but take F sharp in place of F.',
        },
      },
      {
        'h': 'Slide it to F: B has to become B flat',
        't': [
          'Now the other direction. Put the stencil on F.',
          {
            'tb': [
              ['Step', 'The recipe wants', 'White keys give'],
              ['F to G', 'whole', 'whole ✓'],
              ['G to A', 'whole', 'whole ✓'],
              ['<b>A to B</b>', '<b>half</b>', '<b>whole ✗</b>'],
            ],
          },
          'This time the white key is too high. Take the one just below: <b>B flat</b>. The rest falls into line.',
          {
            'key': 'F major has one flat.',
          },
          'You have met this note before. In lesson 2, B flat was the very first black key ever added to a keyboard, because medieval singers found F up to B unbearably harsh. Same note, same problem, same fix. You have just rediscovered it by arithmetic.',
          'And it is the new note in this stop: your first black key, under finger 4.',
        ],
        'hl': {
          '65': 'F',
          '67': 'G',
          '69': 'A',
          '70': 'B♭',
          '72': 'C',
          '74': 'D',
          '76': 'E',
          '77': 'F',
        },
        'do': {
          'kind': 'seq',
          'seq': [65, 67, 69, 70, 72, 74, 76, 77],
          'text': 'Your turn: play F major. White keys from F, but take B flat in place of B.',
        },
      },
      {
        'h': 'Why "B flat" and not "A sharp"?',
        't': [
          'Same black key, two names. The rule that decides: <b>every letter gets used exactly once</b>.',
          {
            'tb': [
              ['Spelled', 'Letters', ''],
              ['With B♭', 'F G A <b>B♭</b> C D E', 'All seven, once each ✓'],
              ['With A♯', 'F G A <b>A♯</b> C D E', 'Two As, no B ✗'],
            ],
          },
          'The second is like numbering houses 1, 2, 3, 3½, 5.',
          'So the two names are not a nuisance after all. Whichever letter is missing from the scale, the black key takes that name. G major needed something on the F line, so: F sharp. F major needed something on the B line, so: B flat.',
        ],
        'staff': {
          'notes': [65, 67, 69, 70, 72],
          'key': 'F',
        },
      },
      {
        'h': 'What a key is, and the lazy genius of the key signature',
        't': [
          'The note you put the stencil on is the <b>key</b>. Music built on the G stencil is "in G major". Its home note is G, and every F in it is an F sharp.',
          'Writing a ♯ in front of every single F for three pages would be tedious, and musicians are practical people. So the sharps or flats are written <b>once</b>, at the start of each line, right after the clef. That little cluster is the <b>key signature</b>. It means "these notes are altered all the way through unless I say otherwise".',
          {
            'tb': [
              ['At the start of the line', 'You are in'],
              ['Nothing', 'C major'],
              ['One flat, on the B line', 'F major'],
              ['One sharp, on the F line', 'G major'],
            ],
          },
          "One flat at the start, sitting on the B line: every B is B flat, and you are almost certainly in F major. That is what you will see at the top of this stop's music. No sharps or flats at all: C major.",
        ],
        'staff': {
          'notes': [65, 67, 69, 70, 72, 70, 69, 67, 65],
          'key': 'F',
          'noLabel': true,
        },
        'demos': [
          {
            'label': '▶ In F major',
            'notes': [65, 67, 69, 70, 72, 70, 69, 67, 65],
            'gap': 280,
          },
        ],
      },
      {
        'h': 'Twelve homes, and the fifths turn up again',
        't': [
          'There are twelve notes, so there are twelve places to put the stencil, and twelve major scales. You might expect the number of black keys to jump about at random as you move. It does not.',
          {
            'tb': [
              ['Down a fifth', '', 'Up a fifth'],
              ['F: 1 flat', '<b>C: none</b>', 'G: 1 sharp'],
              ['B♭: 2 flats', '', 'D: 2 sharps'],
              ['E♭: 3 flats', '', 'A: 3 sharps'],
            ],
          },
          {
            'key': 'Move home by a fifth and exactly one note changes.',
          },
          'So the keys line up neatly around the circle of fifths from lesson 2, each one a single note different from its neighbours. The same 3 to 2 blend that built the white keys also organises all the keys. When people say music theory is "all connected", this is the sort of thing they mean, and it is true.',
        ],
        'circle': true,
        'hl': {
          '60': 'C',
          '62': 'D',
          '65': 'F',
          '67': 'G',
          '69': 'A',
          '70': 'B♭',
        },
      },
      {
        'h': 'Why bother changing key at all?',
        't': [
          'If every major scale is the same stencil, why not write everything in C and save a great deal of trouble?',
          {
            'tb': [
              ['Reason', 'Why it matters'],
              ['<b>Voices</b>', 'A song has to sit where the singer can reach it. That is rarely C.'],
              [
                '<b>Hands</b>',
                'Some keys lie better under the fingers. Chopin thought C the hardest of all: no black keys to steer by.',
              ],
              [
                '<b>Journeys</b>',
                'Change key mid-song and it feels like going somewhere. Slip up a key near the end and the whole room lifts.',
              ],
            ],
          },
          'One of your goal songs, All of Me, sits in a key with four flats. Today that sounds alarming. By the time you get there it will be the same stencil, slid along, with four notes you already know to lower.',
        ],
        'pic': 'voice',
      },
      {
        'h': 'Under your hand: the same five-finger shape',
        't': [
          'Your right hand now sits on F, G, A, B flat, C.',
          {
            'tb': [
              ['Home', 'The five notes', 'Spacing'],
              ['C', 'C D E F G', 'W W ½ W'],
              ['G', 'G A B C D', 'W W ½ W'],
              ['F', 'F G A B♭ C', 'W W ½ W'],
            ],
          },
          {
            'key': 'Three homes, one hand shape. Every major scale starts this way.',
          },
          'Finger 4 will complain about the black key at first. It is higher and further back, so let your hand slide slightly into the keys rather than reaching up with one finger.',
        ],
        'hl': {
          '65': '1',
          '67': '2',
          '69': '3',
          '70': '4',
          '72': '5',
        },
        'do': {
          'kind': 'seq',
          'seq': [65, 67, 69, 70, 72, 70, 69, 67, 65],
          'text': 'Your turn: F, G, A, B flat, C, and back down again.',
        },
      },
      {
        'h': 'What you can now explain at dinner',
        't': [
          {
            'ul': [
              'A major scale is a <b>stencil</b>: W W ½ W W W ½.',
              'G major needs <b>F♯</b>. F major needs <b>B♭</b>.',
              'Each letter is used once. That decides sharp or flat.',
              'The <b>key signature</b> states it once, at the start of the line.',
            ],
          },
          {
            'key': 'Black keys let the same tune live in twelve different places.',
          },
          '<b>What you will play:</b> thirty-two bars from F, ending with When the Saints Go Marching In.',
          '<b>The check:</b> eight questions, six right on the first try.',
        ],
        'pic': 'stencils',
      },
    ],
    'quiz': [
      {
        'type': 'choice',
        'q': 'The pattern of a major scale is:',
        'opts': [
          'Whole, whole, half, whole, whole, whole, half',
          'Whole, half, whole, whole, half, whole, whole',
          'All whole steps',
          'Half, whole, whole, whole, half, whole, whole',
        ],
        'a': 0,
        'hint': 'Think of the white keys from C: where are E–F and B–C?',
        'why': 'Two wholes and a half, then three wholes and a half.',
      },
      {
        'type': 'key',
        'q': 'Play the one black key that G major needs.',
        'pcs': [6],
        'hint': 'The seventh note has to be a whole step above E.',
        'why': 'F sharp. Plain F is only a half step above E, which is too low.',
      },
      {
        'type': 'key',
        'q': 'Play the fourth note of the F major scale.',
        'pcs': [10],
        'hint': 'F, G, A, and then the recipe wants a half step.',
        'why': 'B flat: a half step above A.',
      },
      {
        'type': 'choice',
        'q': 'Listen. Which of these is a correct major scale?',
        'sounds': [
          {
            'label': '▶ First',
            'notes': [67, 69, 71, 72, 74, 76, 77, 79],
            'gap': 250,
          },
          {
            'label': '▶ Second',
            'notes': [67, 69, 71, 72, 74, 76, 78, 79],
            'gap': 250,
          },
        ],
        'opts': ['First', 'Second'],
        'a': 1,
        'hint': 'In one of them the seventh note sags, and the ending has no pull.',
        'why': 'The first used plain F. The second used F sharp, which leans properly into G.',
      },
      {
        'type': 'choice',
        'q': 'In F major, why is the black key called B flat and not A sharp?',
        'opts': [
          'Flats sound sadder than sharps',
          'Each letter must be used exactly once in the scale',
          'A sharp does not exist',
          'It is a matter of personal taste',
        ],
        'a': 1,
        'hint': 'Spell it both ways and see which letter goes missing.',
        'why': 'F G A B♭ C D E uses all seven letters. With A sharp there would be two As and no B.',
      },
      {
        'type': 'choice',
        'q': 'C major has no sharps and G major has one. Going up another fifth, D major has:',
        'opts': ['None', 'One', 'Two', 'Five'],
        'a': 2,
        'hint': 'Each move up a fifth changes exactly one more note.',
        'why': 'One more step round the circle of fifths: two sharps.',
      },
      {
        'type': 'choice',
        'q': 'What is a key signature for?',
        'opts': [
          'It shows how fast to play',
          'It states the sharps or flats once, so they need not be written on every note',
          'It shows which hand to use',
          'It marks the end of a section',
        ],
        'a': 1,
        'hint': 'It sits right after the clef on every line.',
        'why': 'It applies to the whole piece unless a note says otherwise.',
      },
      {
        'type': 'key',
        'q': 'Play the third note of the G major scale.',
        'pcs': [11],
        'hint': 'G, then a whole step, then another whole step.',
        'why': 'G, A, B.',
      },
    ],
  },
  {
    'id': 'ln-r1-07',
    'learn': 'r1-11-left-hand',
    'pass': 6,
    'title': 'Lesson 7 · Two clefs, one ladder',
    'short': 'Two clefs, one ladder',
    'takeaway':
      'Piano music uses two staves because one cannot hold the range. The treble clef is a letter G and the bass clef is a letter F; Middle C sits on a short line between them, a fifth from each. The left hand reads the bass staff, with the same finger numbers mirrored. Low notes are spaced wide because close notes in the bass sound muddy.',
    'pages': [
      {
        'h': 'Eighty-eight keys, five lines',
        't': [
          'Do the sum. A five-line staff has room for eleven notes: five lines, four spaces, and one perched on top and one hanging underneath. Your piano has fifty-two white keys.',
          'One staff, then, covers barely a fifth of the instrument. It is like being handed a street map that shows your road and nothing else.',
          "The piano's answer is the thing that frightens beginners most: two staves at once, one for each hand, with two different clefs that seem to have nothing to do with each other. They have everything to do with each other. By the end of this lesson the two staves will look like one thing with a slot cut through the middle, and the bass clef will have stopped being a threat.",
        ],
        'pic': 'reach',
      },
      {
        'h': 'Eleven lines, minus one',
        't': [
          'Picture a giant staff with <b>eleven</b> lines. It would hold all the notes you need for both hands. It would also be completely unreadable: your eye cannot tell the sixth line from the seventh at a glance, any more than you can count a handful of spilled matches without pointing.',
          'So take out the middle line. Now you have five lines, a gap, and five lines. The eye can cope with five. Two readable staves, and nothing lost.',
          'And that missing middle line? It is still there, in spirit. Whenever a note needs it, a short piece of it is drawn in, just for that note. You have been reading it since stop 1. The missing line is <b>Middle C</b>.',
          'That is why Middle C looks the way it does, and why it is called "middle". It is not the middle of the piano, quite. It is the middle of the page.',
        ],
        'staff': {
          'notes': [60],
        },
        'hl': {
          '60': 'C',
        },
      },
      {
        'h': 'Three letters in disguise',
        't': [
          'In lesson 5 you learned that the treble clef is a letter G that got fancy. The same thing happened to two other letters.',
          {
            'tb': [
              ['Clef', 'Was the letter', 'Points at'],
              ['Treble', 'G', 'The G above Middle C'],
              ['Bass', '<b>F</b>', 'The F below Middle C'],
              ['C clef', 'C', 'Middle C (violas read it; pianists never do)'],
            ],
          },
          'The <b>bass clef</b> is a letter <b>F</b>. Look at it: a curved back, and two dots. Those two dots are all that is left of the two crossbars of the F, and they sit either side of one line. That line is F: the F just below Middle C.',
          'The third is the <b>C clef</b>, a letter C that ended up looking like a bracket, pointing at Middle C. Pianists never use it, but viola players read nothing else, which is one reason the rest of the orchestra regards them as slightly mysterious.',
        ],
        'staff': {
          'clef': 'bass',
          'notes': [53],
        },
      },
      {
        'h': 'The hidden symmetry',
        't': [
          'Now look at which three notes got the job. The G clef marks the G above Middle C. The F clef marks the F below Middle C. And C is in the middle.',
          {
            'tb': [
              ['From Middle C', 'Lands on', 'Distance'],
              ['Up', 'G, the treble clef', 'A fifth'],
              ['Down', 'F, the bass clef', 'A fifth'],
            ],
          },
          {
            'key': 'The two clefs are mirror images around Middle C.',
          },
          'There is that 3 to 2 blend again. It built the white keys in lesson 2. It organised the keys in lesson 6. Now it turns out to be holding up the page itself. And F, C and G are the very three notes you would get if you started on C and took one step either way round the circle of fifths. Hold that thought until lesson 9, where those three notes turn out to run most of the songs you know.',
        ],
        'circle': true,
        'hl': {
          '60': 'C',
          '65': 'F',
          '67': 'G',
        },
        'demos': [
          {
            'label': '▶ C up to G',
            'notes': [60, 67],
            'gap': 500,
          },
          {
            'label': '▶ C down to F',
            'notes': [60, 53],
            'gap': 500,
          },
        ],
      },
      {
        'h': 'Clefs used to wander',
        't': [
          'If two clefs seem like a lot, be grateful you were not born in 1600. A clef is only a label on a line, so there is no reason it must sit on one particular line, and for centuries it did not.',
          'Composers slid the clefs up and down to suit each voice, so that the notes would stay on the staff and nobody had to draw ledger lines. Nine different positions were in regular use. A good musician read all of them, the way you can read both capital and small letters without noticing.',
          'The piano, covering everything, settled on just two, fixed in place. This is one of the rare cases in the history of notation where things actually got simpler.',
        ],
        'pic': 'nineclefs',
      },
      {
        'h': 'Reading the bass staff',
        't': [
          'Here is the bass staff. Find the line between the two dots, the second line from the top: that is <b>F</b>. Everything else is counted from there, exactly as you counted from G in the treble.',
          {
            'tb': [
              ['Your five notes', 'Where'],
              ['G', 'Top space'],
              ['<b>F</b>', '<b>The line between the dots</b>'],
              ['E', 'Space below'],
              ['D', 'Middle line'],
              ['C', 'Space below that'],
            ],
          },
          {
            'key': 'Do not memorise five positions. Find F, then read by step.',
          },
        ],
        'staff': {
          'clef': 'bass',
          'notes': [48, 50, 52, 53, 55],
        },
        'demos': [
          {
            'label': '▶ C D E F G, low',
            'notes': [48, 50, 52, 53, 55],
            'gap': 320,
          },
        ],
      },
      {
        'h': 'Your left hand is a mirror',
        't': [
          'Finger numbers are the same on both hands: thumb is 1, little finger is 5. Which sounds simple until you put your hands side by side and notice that your thumbs are in the middle.',
          {
            'tb': [
              ['Walking up', 'C', 'D', 'E', 'F', 'G'],
              ['Right hand', '1', '2', '3', '4', '5'],
              ['Left hand', '5', '4', '3', '2', '1'],
            ],
          },
          'Your brain will object. It has spent weeks learning that "up" means "towards the little finger", and now it is being told the opposite. This is normal, it lasts about a week, and the cure is the one in this stop: left hand alone, slowly, until up is just up again.',
        ],
        'hl': {
          '60': '5',
          '62': '4',
          '64': '3',
          '65': '2',
          '67': '1',
        },
        'do': {
          'kind': 'pcs',
          'pcs': [0, 2, 4, 5, 7],
          'text':
            'Your turn: with your LEFT hand, play C, D, E, F, G, starting on your little finger. On your piano use the C below Middle C.',
        },
      },
      {
        'h': 'Why the left hand plays so few notes',
        't': [
          'Look at any piano music and you will see the right hand busy with a tune while the left hand plays a few slow, widely spaced notes. That is not because left hands are lazy. It is physics, or rather biology.',
          'Your ear is very good at telling two high notes apart, and rather bad at telling two low ones apart. Low down, notes that are close together blur into a growl. Press the first two buttons: the same pair of notes, a third apart, first up high, then three octaves lower.',
          {
            'tb': [
              ['Where', 'What works'],
              ['Up top', 'Crowded, close-together detail'],
              ['Down low', 'Single notes, fifths, octaves'],
            ],
          },
          'So composers learned to space things out in the bass: octaves, fifths, single notes. The crowded, close-together stuff goes up top where the ear can sort it out. That is why the left hand usually gets the foundation and the right hand gets the detail. It is also why a chord played too low on the piano sounds like someone dropping a wardrobe.',
        ],
        'pic': 'lowhigh',
      },
      {
        'h': 'What you can now explain at dinner',
        't': [
          {
            'ul': [
              'Two staves are one eleven-line ladder. The missing line is <b>Middle C</b>.',
              'The treble clef is a <b>G</b>, the bass clef an <b>F</b>, each a fifth from Middle C.',
              'On the bass staff, count from the F between the dots.',
              'Left-hand fingers run <b>5 4 3 2 1</b> going up.',
              'Low notes are spaced wide so they stay clear.',
            ],
          },
          '<b>What you will play:</b> left hand alone, thirty-two bars, ending with the rolling pattern in half of all piano music. It will feel like writing with the wrong hand, because it roughly is.',
          '<b>The check:</b> eight questions, six right on the first try.',
        ],
        'pic': 'grandmap',
      },
    ],
    'quiz': [
      {
        'type': 'key',
        'q': 'Bass staff. Play this note (any octave).',
        'staff': {
          'clef': 'bass',
          'notes': [53],
        },
        'pcs': [5],
        'hint': 'It is on the line between the two dots.',
        'why': 'F: the line the bass clef is named after.',
      },
      {
        'type': 'key',
        'q': 'Bass staff. Play this note (any octave).',
        'staff': {
          'clef': 'bass',
          'notes': [55],
        },
        'pcs': [7],
        'hint': 'Find F between the dots. This is in the very next space up.',
        'why': 'One step above F is G.',
      },
      {
        'type': 'key',
        'q': 'Bass staff. Play this note (any octave).',
        'staff': {
          'clef': 'bass',
          'notes': [48],
        },
        'pcs': [0],
        'hint': 'Count down from F on its line: space E, line D, space…',
        'why': 'C, in the second space.',
      },
      {
        'type': 'choice',
        'q': 'The bass clef began life as which letter?',
        'opts': ['B, for bass', 'F', 'C', 'G'],
        'a': 1,
        'hint': 'Its two dots are the remains of two crossbars.',
        'why': 'A letter F, with its dots either side of the F line.',
      },
      {
        'type': 'choice',
        'q': 'Where does Middle C sit on the page?',
        'opts': [
          'On the bottom line of the treble staff',
          'On its own short line between the two staves',
          'On the top line of the bass staff',
          'It has no fixed place',
        ],
        'a': 1,
        'hint': 'Think of the eleven-line ladder with its middle line removed.',
        'why': 'It is the missing middle line, drawn only when a note needs it.',
      },
      {
        'type': 'choice',
        'q': 'The G of the treble clef and the F of the bass clef are each how far from Middle C?',
        'opts': ['A step', 'A third', 'A fifth', 'An octave'],
        'a': 2,
        'hint': 'C D E F G: count the letters.',
        'why': 'A fifth up to G, a fifth down to F: mirror images.',
      },
      {
        'type': 'choice',
        'q': 'Left hand, walking UP from C to G. Which finger plays the C?',
        'opts': ['1, the thumb', '3, the middle finger', '5, the little finger', 'Whichever is nearest'],
        'a': 2,
        'hint': 'Thumbs are in the middle when your hands are side by side.',
        'why': 'The left hand goes 5, 4, 3, 2, 1 on the way up.',
      },
      {
        'type': 'choice',
        'q': 'Why are left-hand notes usually spaced widely apart?',
        'opts': [
          'Left hands are weaker',
          'Close-together notes sound muddy when they are low',
          'To leave room for the right hand',
          'Tradition, with no real reason',
        ],
        'a': 1,
        'hint': 'Remember the same two notes played high and then low.',
        'why': 'The ear separates close notes easily up high and poorly down low.',
      },
    ],
  },
  {
    'id': 'ln-r1-08',
    'learn': 'r1-12-together',
    'pass': 7,
    'title': 'Lesson 8 · Two notes at once',
    'short': 'Two notes at once',
    'takeaway':
      'The distance between two notes is an interval, named by counting letters from one to the other, both ends included. Simple ratios blend smoothly; close or awkward ones produce a roughness the ear hears as tension. Music is made by moving between tension and rest, so the rough intervals matter as much as the smooth ones.',
    'pages': [
      {
        'h': 'One note is a fact. Two notes are a relationship.',
        't': [
          'Until now you have played one note at a time. A single note has a pitch and a length, and that is about all you can say about it. It is not happy or sad or tense. It is just a note.',
          'Play two together and something new appears that was in neither of them: a <b>mood</b>. Sweet, hollow, tense, sour. Nobody has to explain it to you. A two-year-old flinches at a clash and settles at a resolution.',
          'This is the stop where your hands play together for the first time, which means that for the first time you are making those moods yourself. So this lesson is about what happens <b>between</b> notes: how the distances are named, why some pairs blend and others fight, and why the fights are the best part.',
        ],
        'pic': 'moods',
      },
      {
        'h': 'Naming the gaps, the Roman way',
        't': [
          'The distance between two notes is called an <b>interval</b>. To name one, count the letters from the bottom note to the top, and include both ends.',
          {
            'tb': [
              ['From C to', 'Letters', 'Name'],
              ['D', '2', 'Second'],
              ['E', '3', 'Third'],
              ['G', '5', 'Fifth'],
              ['C', '8', 'Octave (like octopus)'],
            ],
          },
          '"Hang on," says anyone with a head for numbers. "C to G is only four steps away. Why is it a fifth?" Because this system comes from people who counted the Roman way, with no zero, including the day they started on. It is the same counting that makes Sunday "the third day" after Friday. It is slightly maddening, every musician has grumbled about it, and it is far too late to change.',
        ],
        'hl': {
          '60': '1',
          '62': '2',
          '64': '3',
          '65': '4',
          '67': '5',
          '69': '6',
          '71': '7',
          '72': '8',
        },
        'demos': [
          {
            'label': '▶ Second',
            'notes': [60, 62],
            'mode': 'together',
          },
          {
            'label': '▶ Third',
            'notes': [60, 64],
            'mode': 'together',
          },
          {
            'label': '▶ Fifth',
            'notes': [60, 67],
            'mode': 'together',
          },
          {
            'label': '▶ Octave',
            'notes': [60, 72],
            'mode': 'together',
          },
        ],
      },
      {
        'h': 'One half step between happy and sad',
        't': [
          'Letter-counting only gets you so far, because of what you learned in lesson 5: the staff hides the half steps. So some intervals come in two sizes.',
          {
            'tb': [
              ['', 'From C to', 'Half steps', 'Sounds'],
              ['<b>Major third</b>', 'E', '4', 'Bright, open'],
              ['<b>Minor third</b>', 'E♭', '3', 'Darker, inward'],
            ],
          },
          'Play them. The major one is bright and open. The minor one is darker, more inward. And that single half step, the difference between the two, is the entire difference between a major chord and a minor chord, between the wedding march and the funeral march. Whole symphonies turn on one key being pressed a centimetre to the left.',
          'Why minor sounds sad, to the extent that it does, is not settled. Part is physics, part is what you grew up hearing. But you hear it, and so did people four hundred years ago.',
        ],
        'viz': [60, 64],
        'demos': [
          {
            'label': '▶ Major third',
            'notes': [60, 64],
            'mode': 'together',
          },
          {
            'label': '▶ Minor third',
            'notes': [60, 63],
            'mode': 'together',
          },
        ],
        'hl': {
          '60': 'C',
          '63': 'E♭',
          '64': 'E',
        },
      },
      {
        'h': 'The league table of blends',
        't': [
          'In lesson 1 you met the two smoothest pairings: the octave, 2 swings against 1, and the fifth, 3 against 2. The list carries on in the obvious way.',
          'The smaller the numbers, the more often two waves fall into step, and the smoother the blend.',
          {
            'tb': [
              ['Interval', 'From C to', 'Swings'],
              ['Octave', 'C', '2 : 1'],
              ['Fifth', 'G', '3 : 2'],
              ['Fourth', 'F', '4 : 3'],
              ['Major third', 'E', '5 : 4'],
              ['Minor third', 'E♭', '6 : 5'],
              ['Half step', 'C♯', 'about 16 : 15'],
            ],
          },
          'Then the numbers get big and ugly. A half step, C against C sharp, is roughly 16 to 15. The waves almost never line up. Watch the pictures as you play each one: the simple pairings make a tidy, repeating combined wave, and the half step makes a mess.',
        ],
        'viz': [60, 65],
        'demos': [
          {
            'label': '▶ Fourth 4:3',
            'notes': [60, 65],
            'mode': 'together',
          },
          {
            'label': '▶ Major third 5:4',
            'notes': [60, 64],
            'mode': 'together',
          },
          {
            'label': '▶ Half step',
            'notes': [60, 61],
            'mode': 'together',
          },
        ],
      },
      {
        'h': 'A doctor explains the growl',
        't': [
          'So why does a mess of a wave feel unpleasant? The best answer came in 1863 from <b>Hermann von Helmholtz</b>, a German physician who also invented the instrument your optician uses to look into the back of your eye, and who then turned his attention to the ear.',
          'When two notes are very close in pitch, their waves drift in and out of step, and the sound throbs: louder, softer, louder. Musicians call these <b>beats</b>. Slow beats are a gentle wobble. Speed them up to a few dozen a second and they stop sounding like a wobble and start sounding like a buzz, a harshness. Helmholtz called it <b>roughness</b>.',
          'His idea was that a clash is simply roughness: either between the two notes, or between their overtones, those hidden higher notes inside every string from lesson 1. Simple ratios mean the overtones coincide and stay smooth. Awkward ratios mean overtones land close but not together, and grind.',
          'It is still the leading explanation, though not the only one, and scientists are arguing about the details as you read this.',
        ],
        'viz': [60, 61],
        'demos': [
          {
            'label': '▶ Rough: half step',
            'notes': [48, 49],
            'mode': 'together',
          },
          {
            'label': '▶ Smooth: fifth',
            'notes': [48, 55],
            'mode': 'together',
          },
        ],
      },
      {
        'h': '"Sweet" is partly a fashion',
        't': [
          'Here is something to be suspicious about. If blend were pure physics, every age would agree on what sounds good. They did not.',
          {
            'tb': [
              ['', 'Then (medieval)', 'Now'],
              ['Octaves, fifths, fourths', '"Perfect"', 'Still called perfect'],
              ['Thirds', '<b>A clash</b>', 'The sweetest sound there is'],
            ],
          },
          'They had a reason. In the tuning of the time, built from pure stacked fifths as in lesson 2, a major third came out noticeably too wide, and it really did grate. It took English singers, around 1400, who liked thirds and sang them sweeter, to start a fashion that swept the continent. Within a century music was drenched in thirds and has been ever since.',
          'So taste moved, and tuning moved with it. What your ear calls natural is physics with seven hundred years of habit on top.',
        ],
        'demos': [
          {
            'label': '▶ Medieval: fifths',
            'notes': [60, 67],
            'mode': 'together',
          },
          {
            'label': '▶ The newcomer: thirds',
            'notes': [60, 64],
            'mode': 'together',
          },
        ],
        'hl': {
          '60': 'C',
          '64': '3rd',
          '67': '5th',
        },
      },
      {
        'h': 'Tension is the engine',
        't': [
          'Now the most important idea in this lesson, and possibly in this whole region. A clash is not a mistake. A clash is a <b>question</b>.',
          'Press Tension. Two notes, B and F, the most restless pair there is. Sit in it for a second. Notice that you want something to happen. Now press Release, where each note moves by one step, to C and E. That feeling, that small exhale, is called <b>resolution</b>.',
          'Almost everything music does to you is this, at different sizes. A film score holds a clash while the door creaks open. A love song leans on one before the chorus lands. Composers are in the business of making you want something and then deciding when to give it to you.',
          'A piece made only of sweet blends would be like a story in which nothing goes wrong. Pleasant, for about a minute.',
        ],
        'pic': 'resolve',
        'do': {
          'kind': 'pcs',
          'pcs': [11, 5, 0, 4],
          'text':
            'Your turn: play B and F together and hold them. Then let go and play C and E together. Notice what your shoulders do.',
        },
      },
      {
        'h': 'What your two hands are about to do',
        't': [
          'In the playing part your left hand holds long, low notes while your right hand plays a tune above. Every right-hand note makes an interval with whatever the left hand is holding.',
          'Say the left hand holds C:',
          {
            'tb': [
              ['The tune plays', 'That makes', 'Feels'],
              ['E', 'A third', 'Sweet'],
              ['G', 'A fifth', 'Open, solid'],
              ['D', 'Next-door letters', 'A little rub, gone a moment later'],
            ],
          },
          'That gentle alternation, rub and rest, rub and rest, is why a tune over a held bass note sounds like music and not like a list. You will not have time to think about it while you play. You do not need to. Just know that the small frictions are supposed to be there.',
        ],
        'demos': [
          {
            'label': '▶ E over C',
            'notes': [48, 64],
            'mode': 'together',
          },
          {
            'label': '▶ D over C',
            'notes': [48, 62],
            'mode': 'together',
          },
          {
            'label': '▶ G over C',
            'notes': [48, 67],
            'mode': 'together',
          },
        ],
        'do': {
          'kind': 'pcs',
          'pcs': [0, 7],
          'text': 'Your turn: play a C and a G together, one in each hand if you can.',
        },
        'hl': {
          '60': 'C',
          '62': 'rub',
          '64': 'sweet',
          '67': 'open',
        },
      },
      {
        'h': 'What you can now explain at dinner',
        't': [
          {
            'ul': [
              'An <b>interval</b> is a distance, counted in letters with both ends included.',
              'Thirds come in two sizes: <b>major</b> and <b>minor</b>, one half step apart.',
              'Simple ratios blend. Awkward ones sound rough.',
              '<b>Tension, then release</b> is the basic move of all music.',
            ],
          },
          '<b>What you will play:</b> both hands, twenty-four bars. The left hand holds, then moves, then rolls.',
          '<b>The check:</b> nine questions, seven right on the first try.',
        ],
        'pic': 'gaps',
      },
    ],
    'quiz': [
      {
        'type': 'choice',
        'q': 'C up to G is called a fifth because:',
        'opts': [
          'It is five half steps',
          'Counting letters C, D, E, F, G gives five',
          'It is the fifth most common interval',
          'G is the fifth letter of the alphabet',
        ],
        'a': 1,
        'hint': 'Count both ends, the Roman way.',
        'why': 'Five letters, counted inclusively.',
      },
      {
        'type': 'key',
        'q': 'Play the note a major third above C.',
        'pcs': [4],
        'hint': 'Four half steps up from C.',
        'why': 'E. C to E is four half steps.',
      },
      {
        'type': 'key',
        'q': 'Play the note a minor third above C.',
        'pcs': [3],
        'hint': 'One half step smaller than the major third.',
        'why': 'E flat: three half steps above C.',
      },
      {
        'type': 'choice',
        'q': 'Listen. Which pair is the major third?',
        'sounds': [
          {
            'label': '▶ First pair',
            'notes': [60, 63],
            'mode': 'together',
          },
          {
            'label': '▶ Second pair',
            'notes': [60, 64],
            'mode': 'together',
          },
        ],
        'opts': ['First pair', 'Second pair'],
        'a': 1,
        'hint': 'Major is the brighter, more open of the two.',
        'why': 'The first was C with E flat, the second C with E.',
      },
      {
        'type': 'choice',
        'q': '"Octave" gets its name from:',
        'opts': [
          'The eight letters you count from a note to its next namesake',
          'The eight fingers used to play it',
          'An Italian composer',
          'The Latin for "same"',
        ],
        'a': 0,
        'hint': 'Think octopus.',
        'why': 'C D E F G A B C: eight letters, both ends included.',
      },
      {
        'type': 'choice',
        'q': 'According to Helmholtz, why does a half step played together sound harsh?',
        'opts': [
          'The notes are too quiet',
          'The two waves drift in and out of step fast enough to create roughness',
          'One of the notes is always a black key',
          'It is purely a matter of upbringing',
        ],
        'a': 1,
        'hint': 'Slow throbbing is a wobble. Fast throbbing is a buzz.',
        'why': 'Rapid beating between the notes and their overtones is heard as roughness.',
      },
      {
        'type': 'choice',
        'q': 'How did medieval theorists class the third?',
        'opts': [
          'As the most perfect blend',
          'As a clash; only octaves, fifths and fourths were "perfect"',
          'They had not discovered it',
          'As suitable only for children',
        ],
        'a': 1,
        'hint': 'We still say "perfect fifth", but never "perfect third".',
        'why': 'In their tuning the third was too wide and really did grate.',
      },
      {
        'type': 'choice',
        'q': 'Listen. Which pair is the tense one, asking to move on?',
        'sounds': [
          {
            'label': '▶ First pair',
            'notes': [60, 67],
            'mode': 'together',
          },
          {
            'label': '▶ Second pair',
            'notes': [59, 65],
            'mode': 'together',
          },
        ],
        'opts': ['First pair', 'Second pair'],
        'a': 1,
        'hint': 'One is open and settled. The other makes you want something to happen.',
        'why': 'B with F is the most restless pair there is. C with G is a perfect fifth.',
      },
      {
        'type': 'choice',
        'q': 'In music, a clash is best thought of as:',
        'opts': [
          'A mistake to avoid',
          'A question that the next sound answers',
          'Something only modern composers use',
          'A sign the piano needs tuning',
        ],
        'a': 1,
        'hint': 'Think of the small exhale when the tension let go.',
        'why': 'Tension and release is the basic move of all music.',
      },
    ],
  },
  {
    'id': 'ln-r1-09',
    'learn': 'r1-13-three-homes',
    'pass': 7,
    'title': 'Lesson 9 · Three chords and the truth',
    'short': 'Three chords and the truth',
    'takeaway':
      'A chord is three notes stacked in thirds. In any major key, three of those chords are major: the ones built on the first, fourth and fifth notes, written I, IV and V. They sit a fifth either side of home, contain every note of the scale between them, and the move from V back to I is the strongest pull in Western music.',
    'pages': [
      {
        'h': 'Thousands of songs, three chords',
        't': [
          'There is an old line about country music: all you need is three chords and the truth. It is barely an exaggeration, and not only for country. Blues, early rock and roll, most hymns, most folk songs, half the nursery rhymes you know: three chords.',
          'And always the <b>same</b> three. Not any three. If you know a song is in C, you can bet money that the chords are C, F and G.',
          'Why those? This stop has you moving your hand between three positions: C, G and F. It is called "Three homes" for a reason. You are about to find out that those three places are the three pillars holding up most of the music you have ever heard, and that you have been practising them for a week without being told.',
        ],
        'pic': 'threecolours',
      },
      {
        'h': 'A chord is a stack of thirds',
        't': [
          {
            'ol': [
              'Start on C.',
              'Skip a white key, take E.',
              'Skip another, take G.',
              'Play all three together.',
            ],
          },
          'That is a <b>chord</b>: specifically a <b>triad</b>, three notes, each a third above the last. Every other letter. It is the brightest, most settled sound a piano makes, and you met the reason in lesson 3: above C you have E, the sweet 5 to 4, and G, the solid 3 to 2. The two best blends at once.',
          'The bottom note, the one the stack is built on, is the <b>root</b>, and it gives the chord its name. This is a C chord.',
        ],
        'hl': {
          '60': 'C',
          '64': 'E',
          '67': 'G',
        },
        'demos': [
          {
            'label': '▶ C E G',
            'notes': [60, 64, 67],
            'mode': 'together',
          },
        ],
        'do': {
          'kind': 'pcs',
          'pcs': [0, 4, 7],
          'text': 'Your turn: play C, E and G. One at a time first, then all three together.',
        },
      },
      {
        'h': 'Seven notes, seven chords, three winners',
        't': [
          'You can build that same every-other-key stack on each of the seven white notes. Do it, and something interesting happens: they do not all sound alike.',
          {
            'tb': [
              ['Built on', 'Kind', 'Sounds'],
              ['<b>C, F, G</b>', '<b>Major</b>', 'Bright'],
              ['D, E, A', 'Minor', 'Darker'],
              ['B', 'Neither', 'Unstable. Nobody builds a song on it.'],
            ],
          },
          {
            'key': 'The white keys hold exactly three major chords.',
          },
          'Listen to all seven in a row and hear the three bright ones stand out.',
        ],
        'demos': [
          {
            'label': '▶ All seven',
            'chords': [
              [60, 64, 67],
              [62, 65, 69],
              [64, 67, 71],
              [65, 69, 72],
              [67, 71, 74],
              [69, 72, 76],
              [71, 74, 77],
            ],
            'gap': 650,
          },
          {
            'label': '▶ C, F, G',
            'chords': [
              [60, 64, 67],
              [65, 69, 72],
              [67, 71, 74],
            ],
            'gap': 700,
          },
        ],
        'hl': {
          '60': 'C',
          '65': 'F',
          '67': 'G',
        },
      },
      {
        'h': 'Roman numerals: chords without the key',
        't': [
          'Musicians number chords by their place in the scale, in Roman numerals.',
          {
            'tb': [
              ['Number', 'Name', 'In C', 'In G', 'In F'],
              ['I', 'Tonic: home', 'C', 'G', 'F'],
              ['IV', 'Subdominant', 'F', 'C', 'B♭'],
              ['V', 'Dominant: the bossy one', 'G', 'D', 'C'],
            ],
          },
          'Why not just say C, F and G? Because of lesson 6. Slide the major-scale stencil to another key and the letters all change, but the pattern does not. In G major, I, IV and V are G, C and D. In F major: F, B flat and C. A guitarist who says "it\'s a one-four-five" has told the whole band the song in three words, whatever key the singer wants.',
        ],
        'hl': {
          '60': 'I',
          '65': 'IV',
          '67': 'V',
        },
        'demos': [
          {
            'label': '▶ I  IV  V  I',
            'chords': [
              [60, 64, 67],
              [65, 69, 72],
              [67, 71, 74],
              [60, 64, 67],
            ],
            'gap': 750,
          },
        ],
      },
      {
        'h': 'Why those three: the fifths, one last time',
        't': [
          'Look where C, F and G sit on the circle of fifths. Next to each other. C is home, G is one fifth up, F is one fifth down. The three chords that run most music are home and its two nearest relatives.',
          {
            'tb': [
              ['Chord', 'Notes'],
              ['C', 'C E G'],
              ['F', 'F A C'],
              ['G', 'G B D'],
            ],
          },
          {
            'key':
              'Between them they hold <b>every</b> note of the scale, so one of the three fits any note a tune lands on.',
          },
          'And you met the same three notes in lesson 7, holding up the page: the F clef, Middle C and the G clef. The staff itself is built on I, IV and V.',
        ],
        'circle': true,
        'hl': {
          '60': 'C',
          '65': 'F',
          '67': 'G',
        },
      },
      {
        'h': 'Five wants to go home',
        't': [
          'Now the chord that does the heavy lifting. Play the V chord, G, B, D, and stop. Sit there. It is not unpleasant, but it is unfinished, like a sentence that ends on "and".',
          'Lesson 3 told you why. The V chord contains <b>B</b>, the note a half step below home, leaning on the door. Follow it with the I chord and B slides up to C, and everything relaxes.',
          'That move, V to I, is called a <b>cadence</b>, and it is the full stop of Western music. Nearly every piece you have ever heard ends with one. Composers delay it, dodge it, promise it and take it away, and when it finally arrives you feel it in your chest. Press the first button, wait as long as you can bear, and then press the second.',
        ],
        'demos': [
          {
            'label': '▶ I  IV  V …',
            'chords': [
              [60, 64, 67],
              [65, 69, 72],
              [67, 71, 74],
            ],
            'gap': 750,
          },
          {
            'label': '▶ … I',
            'chords': [[60, 64, 67, 72]],
            'gap': 700,
          },
        ],
        'hl': {
          '71': 'B',
          '72': 'C',
        },
      },
      {
        'h': 'Four is the gentle one',
        't': [
          'If V is the urgent chord, IV is the easy-going one. Moving from I to IV feels like stepping out into the garden: a change of scene, with no particular hurry to get back.',
          'And going from IV straight home to I, without passing through V, is the softest ending there is. You know it already. It is the two chords of "A-men" at the end of a hymn. Musicians actually call it the Amen cadence.',
          {
            'tb': [
              ['Chord', 'Feels like'],
              ['I', 'Home'],
              ['IV', 'Away, calmly: stepping out into the garden'],
              ['V', 'Away, urgently: needing to get back'],
            ],
          },
          {
            'key': 'Every three-chord song is those three states in some order, and the order is the story.',
          },
        ],
        'demos': [
          {
            'label': '▶ I to IV',
            'chords': [
              [60, 64, 67],
              [65, 69, 72],
            ],
            'gap': 800,
          },
          {
            'label': '▶ A-men: IV to I',
            'chords': [
              [65, 69, 72],
              [64, 67, 72],
            ],
            'gap': 900,
          },
        ],
        'hl': {
          '60': 'I',
          '65': 'IV',
        },
      },
      {
        'h': 'The organist who noticed',
        't': [
          'For centuries musicians did not really think in chords. They thought in separate melodies sung together, and in intervals measured up from the lowest note. Chords were what happened to be left over when the tunes lined up.',
          'Then in 1722 a French organist named <b>Jean-Philippe Rameau</b>, almost unknown and nearly forty, published a fat book called the Treatise on Harmony. It made two claims that now seem obvious and were then a small revolution.',
          {
            'ol': [
              '<b>A chord has a root</b>, and keeps its name whichever note is at the bottom.',
              '<b>The roots drive the music</b>, and they move most naturally by fifths.',
            ],
          },
          {
            'tb': [
              ['C E G', 'E G C', 'G C E'],
              ['C chord', 'C chord', 'C chord'],
            ],
          },
          'Everything on the previous four pages is, more or less, Rameau. He went on to become the most famous composer in France, and spent much of his old age in furious arguments about music theory, which is as good a retirement as any.',
        ],
        'demos': [
          {
            'label': '▶ Same chord, three ways',
            'chords': [
              [60, 64, 67],
              [64, 67, 72],
              [67, 72, 76],
            ],
            'gap': 750,
          },
        ],
        'hl': {
          '60': 'C',
          '64': 'E',
          '67': 'G',
          '72': 'C',
          '76': 'E',
        },
      },
      {
        'h': 'Three homes, under your hand',
        't': [
          'So here is what this stop is really doing. Your hand starts in the C position, moves up to the G position, moves to the F position with its B flat, and comes home to C.',
          {
            'tb': [
              ['Your hand sits on', 'Which is', 'Number'],
              ['C', 'Home', 'I'],
              ['G', 'Dominant', 'V'],
              ['F, with B♭', 'Subdominant', 'IV'],
              ['C', 'Home again', 'I'],
            ],
          },
          'Home. Dominant. Subdominant. Home. I, V, IV, I. You are walking the three pillars with your right hand, one note at a time.',
          'When your hand lands back on C at the end, listen for it. You should feel the piece arrive. It is the same arrival, in miniature, as the end of a symphony, and it works on you for exactly the same reason.',
        ],
        'hl': {
          '60': 'I',
          '65': 'IV',
          '67': 'V',
        },
        'do': {
          'kind': 'pcs',
          'pcs': [0, 4, 7, 5, 9, 2, 11],
          'text': 'Your turn: play all three chords, in any order. C–E–G, then F–A–C, then G–B–D.',
        },
      },
      {
        'h': 'What you can now explain at dinner',
        't': [
          {
            'ul': [
              'A <b>chord</b> is a stack of thirds, named after its <b>root</b>.',
              'The three major chords in a key are <b>I, IV and V</b>.',
              '<b>V</b> pulls hard for home. <b>IV</b> wanders off gently.',
              'They are next-door neighbours on the circle of fifths.',
            ],
          },
          'All of Me adds a dark minor chord to these three. You will hear how much one extra chord can carry.',
          '<b>What you will play:</b> twenty-four bars that move between all three homes, slowly and then every bar.',
          '<b>The check:</b> nine questions, seven right on the first try.',
        ],
        'pic': 'pillars',
      },
    ],
    'quiz': [
      {
        'type': 'choice',
        'q': 'Which three notes make a C major chord?',
        'opts': ['C, D, E', 'C, E, G', 'C, F, G', 'C, E, A'],
        'a': 1,
        'hint': 'Stack thirds: every other letter.',
        'why': 'C, skip D, E, skip F, G.',
      },
      {
        'type': 'choice',
        'q': 'In the key of C, the chords I, IV and V are built on:',
        'opts': ['C, D and E', 'C, E and G', 'C, F and G', 'A, B and C'],
        'a': 2,
        'hint': 'Count up the scale: first, fourth and fifth notes.',
        'why': 'C is the first note, F the fourth, G the fifth.',
      },
      {
        'type': 'key',
        'q': 'Play the root of the V chord in C major.',
        'pcs': [7],
        'hint': 'The fifth note of the C scale.',
        'why': 'G: the dominant.',
      },
      {
        'type': 'choice',
        'q': 'Listen. Which one sounds finished?',
        'sounds': [
          {
            'label': '▶ First',
            'chords': [
              [60, 64, 67],
              [67, 71, 74],
            ],
            'gap': 800,
          },
          {
            'label': '▶ Second',
            'chords': [
              [67, 71, 74],
              [60, 64, 67, 72],
            ],
            'gap': 800,
          },
        ],
        'opts': ['First', 'Second'],
        'a': 1,
        'hint': 'One ends on home. The other ends leaning on the door.',
        'why': 'The second went V to I: a cadence. The first stopped on V.',
      },
      {
        'type': 'key',
        'q': 'The V chord contains one note that sits a half step below home and pulls towards it. Play that note.',
        'pcs': [11],
        'hint': 'G, B, D. Which of those is next door to C?',
        'why': 'B, leaning into C.',
      },
      {
        'type': 'choice',
        'q': 'On the circle of fifths, how are C, F and G related?',
        'opts': [
          'They are as far apart as possible',
          'G is one fifth above C, and F is one fifth below',
          'They are all a third apart',
          'They are not related',
        ],
        'a': 1,
        'hint': 'Home and its two nearest neighbours.',
        'why': 'One step each way round the circle from C.',
      },
      {
        'type': 'choice',
        'q': 'Why do musicians use Roman numerals for chords?',
        'opts': [
          'To look learned',
          'The pattern I, IV, V stays the same in every key, though the letters change',
          'Roman numerals are easier to write quickly',
          'Because Rameau was Italian',
        ],
        'a': 1,
        'hint': 'Think of sliding the stencil in lesson 6.',
        'why': '"One, four, five" describes the song whatever key it is played in.',
      },
      {
        'type': 'choice',
        'q': 'What did Rameau argue in 1722?',
        'opts': [
          'That music should have only three chords',
          'That C–E–G, E–G–C and G–C–E are the same chord rearranged',
          'That the black keys should be removed',
          'That thirds are clashes',
        ],
        'a': 1,
        'hint': 'Every chord has a root, wherever the root happens to be sitting.',
        'why': 'A chord keeps its identity whichever of its notes is at the bottom.',
      },
      {
        'type': 'choice',
        'q': 'The "A-men" at the end of a hymn is which pair of chords?',
        'opts': ['V then I', 'IV then I', 'I then V', 'I then IV'],
        'a': 1,
        'hint': 'The gentle one, straight home.',
        'why': 'IV to I: the Amen cadence.',
      },
    ],
  },
  {
    'id': 'ln-r1-10',
    'learn': 'r1-07-boss-ode',
    'pass': 6,
    'title': 'Lesson 10 · How Ode to Joy is built',
    'short': 'How Ode to Joy is built',
    'takeaway':
      'Ode to Joy uses five neighbouring notes and moves almost entirely by step. It is sixteen bars in four lines, shaped A A B A: a question ending away from home, an answer ending on it, a contrasting middle, and the answer again. Its simplicity is deliberate: it was written to be sung by everybody.',
    'pages': [
      {
        'h': 'Thirty years for a tune a child can sing',
        't': [
          'You are about to play the most famous melody in Western music. It uses five notes that sit right next to each other. A five-year-old can learn it in ten minutes.',
          'It took Beethoven about thirty years.',
          {
            'tb': [
              ['When', 'What he did'],
              ['Early 1790s', 'First wants to set the poem'],
              ['1808, 1811', 'Tries again in his notebooks'],
              ['Many tries', 'Crosses them out'],
              ['<b>1824</b>', 'Finishes the one you know'],
            ],
          },
          {
            'key': 'Making something this simple is extremely difficult.',
          },
          'This lesson takes it apart, using only things you have already learned.',
        ],
        'pic': 'thirty',
      },
      {
        'h': 'Vienna, 7 May 1824',
        't': [
          'The tune comes at the end of his Ninth Symphony, which was first performed in Vienna on the evening of 7 May 1824. Nothing like it had been heard: about seventy minutes long, and in the last part a choir stands up and <b>sings</b>, in a symphony, which simply was not done.',
          'By then Beethoven was almost completely deaf. He insisted on being on stage anyway, beside the real conductor, Michael Umlauf, who had quietly told the orchestra to follow him and not the composer.',
          'At one point the audience erupted. Beethoven, facing the players and a few bars adrift, went on beating time, hearing nothing. One of the singers, a twenty-year-old contralto called Caroline Unger, walked over and gently turned him round, so that he could at least <b>see</b> the hats and handkerchiefs in the air.',
          'He had written the most joyful tune in the world and could not hear a note of it.',
        ],
        'pic': 'vienna',
      },
      {
        'h': 'A tune for absolutely everyone',
        't': [
          'The words are from a poem written in 1785 by Friedrich Schiller, and the line everyone remembers says that all people become brothers. It is a poem about the whole human race at one enormous party.',
          'That is the key to the tune. If your subject is everybody, your melody has to be singable by everybody: the butcher, the child, the man at the back who cannot sing. So Beethoven wrote something that sounds less like a composition and more like a song people have always known.',
          'It worked rather well. The melody, without the words, has been the anthem of the Council of Europe since 1972 and of the European Union since 1985. As an anthem it is always played without the words: a tune for a continent with two dozen languages.',
        ],
        'pic': 'reachable',
      },
      {
        'h': 'Secret one: it walks',
        't': [
          'Look at the first line on the staff. Follow it with your finger. It goes up by step, comes down by step, up a little, and settles. There is not a single leap in it. Every move is to the note next door, or a repeat of the same note.',
          'The whole thing fits inside five notes: C, D, E, F and G. That is one hand position. Your five-finger position, the first thing you learned.',
          'This is not laziness. Steps are what voices do most easily, so a tune that walks is a tune a crowd can sing. Across all sixteen bars there are only a handful of leaps, all of them in and around the third line, and they are there on purpose. We will get to them.',
        ],
        'staff': {
          'notes': [64, 64, 65, 67, 67, 65, 64, 62, 60, 60, 62, 64, 64, 62, 62],
          'lens': [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5, 0.5, 2],
          'noLabel': true,
        },
        'demos': [
          {
            'label': '▶ Line 1',
            'notes': [64, 64, 65, 67, 67, 65, 64, 62, 60, 60, 62, 64, 64, 62, 62],
            'gap': 300,
          },
        ],
      },
      {
        'h': 'Secret two: a question, then an answer',
        't': [
          'Play line 1 and stop. It ends on <b>D</b>. Not home. It hangs there, like a raised eyebrow.',
          'Now play line 2. It is the same tune, note for note, until the very end, where it lands on <b>C</b>. Home. The eyebrow comes down.',
          {
            'tb': [
              ['', 'Ends on', 'Feels like'],
              ['Line 1', '<b>D</b>', 'A question, a raised eyebrow'],
              ['Line 2', '<b>C</b>', 'The answer. Home.'],
            ],
          },
          'That is a musical question and answer, and it runs on exactly the pull you learned in lesson 3 and lesson 9: end away from home and the ear waits; end on home and the ear is satisfied. Beethoven makes two lines of music out of one idea and a single changed note. Most of the tunes you can hum work this way, and once you notice it you will hear it everywhere.',
        ],
        'demos': [
          {
            'label': '▶ Line 1 … ?',
            'notes': [60, 60, 62, 64, 64, 62, 62],
            'gap': 330,
          },
          {
            'label': '▶ Line 2 … !',
            'notes': [60, 60, 62, 64, 62, 60, 60],
            'gap': 330,
          },
        ],
        'hl': {
          '60': '!',
          '62': '?',
        },
      },
      {
        'h': 'Secret three: go away, then come back',
        't': [
          'After the same tune twice, the ear wants something else.',
          {
            'tb': [
              ['Line', 'Letter', 'What it does'],
              ['1', 'A', 'The question'],
              ['2', 'A', 'The answer'],
              ['3', '<b>B</b>', 'Half beats, leaps, then a drop to low <b>G</b>'],
              ['4', 'A', 'The answer again'],
            ],
          },
          {
            'ul': [
              'That low G is the V: the note that most wants to go home.',
              'In this stop your left hand plays it.',
            ],
          },
          'Then line 4: the answer comes back, exactly as before, and it feels like walking through your own front door.',
          'Tune, tune, something different, tune. Musicians write that as <b>A A B A</b>, and it is the most common shape in all of song. You get enough repetition to feel at home and one detour so that home is worth coming back to.',
        ],
        'pic': 'aaba',
        'demos': [
          {
            'label': '▶ Line 3',
            'notes': [62, 62, 64, 60, 62, 64, 65, 64, 60, 62, 64, 65, 64, 62, 60, 62, 55],
            'gap': 300,
          },
          {
            'label': '▶ Line 4',
            'notes': [64, 64, 65, 67, 67, 65, 64, 62, 60, 60, 62, 64, 62, 60, 60],
            'gap': 300,
          },
        ],
      },
      {
        'h': 'The famous stumble',
        't': [
          'One trick in Beethoven’s score is not in the version you are about to play.',
          'In the full tune, the last line does not wait for its bar to begin. It comes in <b>one beat early</b>, at the very end of line 3, and holds on across the bar line. The answer is so eager that it jumps the queue.',
          'It is a tiny thing, and it is the one moment of surprise in an otherwise perfectly regular tune. Amateur choirs get it wrong constantly, by coming in where they expect instead of where Beethoven wrote. That little lurch is what stops the melody from being merely neat. Sixteen bars of total predictability, and one stumble for joy.',
          'Press both buttons and compare.',
        ],
        'pic': 'early',
      },
      {
        'h': 'Now make it mean something',
        't': [
          'You can play every note of this tune correctly and still say nothing with it. So before the boss stop, try this, and there is no score for it.',
          'Play the first line as if it were a hymn: slowly, evenly, every note the same weight, as if a congregation were singing. Then play the same line as if it were a march: firmer, a little quicker, leaning on the first beat of each bar.',
          'Same notes. Completely different piece. Everything that changed is the part that is not written down, and it is the part that is yours. Beethoven supplied the notes two hundred years ago. What it means tonight is up to whoever is playing.',
        ],
        'do': {
          'kind': 'seq',
          'seq': [64, 64, 65, 67, 67, 65, 64, 62],
          'text': 'Your turn: play the opening, E E F G, G F E D. Once like a hymn. Then again like a march.',
        },
      },
      {
        'h': 'What you can now explain at dinner',
        't': [
          {
            'ul': [
              'It <b>walks</b>: five notes, almost all steps.',
              'Line 1 asks, line 2 <b>answers</b>.',
              'Line 3 wanders off and stops on the <b>V</b>.',
              'Line 4 comes home: <b>A A B A</b>.',
              'One entry arrives a beat <b>early</b>.',
            ],
          },
          {
            'key': 'This is what theory is for: seeing how the thing in front of you was made.',
          },
          '<b>What you will play:</b> the mini-boss. The whole tune twice, and your left hand joins the second time.',
          '<b>The check:</b> eight questions, six right on the first try.',
        ],
        'pic': 'aaba',
      },
    ],
    'quiz': [
      {
        'type': 'choice',
        'q': 'How does the melody of Ode to Joy mostly move?',
        'opts': [
          'By large leaps',
          'By step, to the note next door',
          'By repeating one note throughout',
          'Down the scale only',
        ],
        'a': 1,
        'hint': 'Think of following the first line with your finger.',
        'why': 'Almost every move is a step, which is what makes it easy for a crowd to sing.',
      },
      {
        'type': 'choice',
        'q': 'Line 1 ends on D and line 2 ends on C. What is the effect?',
        'opts': [
          'Line 1 sounds finished, line 2 sounds open',
          'Line 1 asks a question, line 2 answers it',
          'There is no audible difference',
          'Line 2 sounds sadder',
        ],
        'a': 1,
        'hint': 'Which of those notes is home?',
        'why': 'Ending away from home leaves the ear waiting; ending on C satisfies it.',
      },
      {
        'type': 'key',
        'q': 'Play the note that line 2 ends on: home.',
        'pcs': [0],
        'hint': 'The piece is in C.',
        'why': 'C, the tonic.',
      },
      {
        'type': 'choice',
        'q': 'The shape of the whole tune is:',
        'opts': ['A B C D', 'A A B A', 'A B A B', 'A A A A'],
        'a': 1,
        'hint': 'Tune, tune, something different, tune.',
        'why': 'Two matching lines, a contrasting third, and the return.',
      },
      {
        'type': 'key',
        'q': 'Line 3 ends by dropping to a low note that badly wants to go home. Play that note (any octave).',
        'pcs': [7],
        'hint': 'The fifth note of the C scale: the dominant.',
        'why': 'G. It sets up the return of the main tune.',
      },
      {
        'type': 'choice',
        'q': 'Why did Beethoven make this particular tune so simple?',
        'opts': [
          'He was running out of time',
          'The poem is about all of humanity, so everyone had to be able to sing it',
          'Pianos of the day had fewer keys',
          'It was written for children',
        ],
        'a': 1,
        'hint': "Think about what Schiller's poem says.",
        'why': 'A tune for everybody has to be singable by everybody.',
      },
      {
        'type': 'choice',
        'q': 'What happened at the first performance in 1824?',
        'opts': [
          'The audience walked out',
          'Beethoven, deaf, had to be turned round to see the applause',
          'The choir refused to sing',
          'It was performed without the last movement',
        ],
        'a': 1,
        'hint': 'A young singer called Caroline Unger was involved.',
        'why': 'He could not hear the ovation, so she turned him to face it.',
      },
      {
        'type': 'choice',
        'q': 'How many different notes does the main tune need, apart from the one low G?',
        'opts': ['Three', 'Five', 'Eight', 'Twelve'],
        'a': 1,
        'hint': 'It fits in one hand position.',
        'why': 'C, D, E, F and G: your five-finger position.',
      },
    ],
  },
  {
    'id': 'ln-r1-12',
    'learn': 'r1-08-heroic-ode',
    'pass': 5,
    'title': 'Lesson 12 · Loud, soft, long, and the pedal',
    'short': 'Loud, soft, long, and the pedal',
    'takeaway':
      'A piano is a harpsichord that can play loud and soft, which is where its name comes from. How fast you press a key sets how loud the note is. A note rings only while its key is down, because each key lifts a felt damper. The right pedal lifts every damper at once, so notes ring on after your fingers leave.',
    'pages': [
      {
        'h': 'The right notes are about half of it',
        't': [
          'So far the game has asked one thing of you: the right key at the right moment. Do that perfectly and you get three stars. A real listener would not give you three stars. They would say it sounded like a typewriter.',
          'Because there are three more things a pianist controls on every single note, and they are most of what makes playing sound like music: <b>how loud</b>, <b>how long</b>, and whether the <b>pedal</b> is down.',
          'This lesson is about those three, and it starts with the surprising fact that the whole instrument was invented to solve the first one. From this stop on, the game watches all three. Two of them need the cable, and I will be straight with you about which.',
          'Press the two buttons. The notes are the same both times.',
        ],
        'pic': 'typewriter',
      },
      {
        'h': 'Florence, 1700: the harpsichord that could whisper',
        't': [
          'Before the piano there was the harpsichord. Press a key and a little quill <b>plucks</b> the string. It is a lovely, glittering sound, with one enormous limitation: a pluck is a pluck. Hit the key like a feather or like a blacksmith and the note comes out exactly as loud. A harpsichordist cannot make a tune swell, or let a phrase die away.',
          "In Florence, a man called <b>Bartolomeo Cristofori</b> looked after the Medici family's instruments. Around 1700 he built one that did not pluck its strings. It threw small <b>hammers</b> at them. Throw a hammer gently and the note is soft. Throw it hard and the note is loud.",
          {
            'tb': [
              ['', 'Harpsichord', 'Piano'],
              ['How it sounds a string', 'A quill <b>plucks</b> it', 'A <b>hammer</b> hits it'],
              ['Press gently', 'Same loudness', 'Soft'],
              ['Press fast', 'Same loudness', 'Loud'],
            ],
          },
          'A court inventory of 1700 lists it, and a journalist who wrote it up in 1711 called it a "harpsichord with soft and loud": in Italian, gravicembalo col <b>piano</b> e <b>forte</b>. That is the instrument\'s actual name. "Pianoforte", then just "piano". You are playing a machine called a "soft".',
          "Three of Cristofori's pianos survive. The oldest, from 1720, is in the Metropolitan Museum in New York, and it can still be played.",
        ],
        'pic': 'hammer',
      },
      {
        'h': 'Loud and soft is speed, not force',
        't': [
          'Here is the thing nobody tells beginners. You do not play louder by pressing <b>harder</b>. You play louder by pressing <b>faster</b>.',
          'The key is a lever that flings the hammer. At the last instant the hammer comes free and flies the final few millimetres on its own, like a ball leaving your hand. Once it has left, nothing you do to the key can change the note. Leaning on the key after it is down does nothing at all, except tire your arm. Cristofori worked this out too: the part that lets go is called the escapement, and it was his.',
          'So loudness is one number: how fast the key was moving when it let go. A slow, heavy sink into the key gives a soft, round note. A quick drop gives a bright loud one. Your Alesis measures exactly that speed, and over the cable it tells the game.',
          {
            'tb': [
              ['pp', 'p', 'mp', 'mf', 'f', 'ff'],
              ['very soft', 'soft', 'medium soft', 'medium loud', 'loud', 'very loud'],
            ],
          },
        ],
        'pic': 'loudness',
      },
      {
        'h': 'Why holding a key matters',
        't': [
          'Every string in a piano has a small pad of felt resting on it, called a <b>damper</b>. While the damper sits there, the string cannot ring.',
          "Press a key and two things happen at once: the hammer is thrown, and that key's damper <b>lifts</b>. The string rings for as long as you keep the key down. Let the key up and the felt drops back and silences it. That is why a note stops when you let go, and it is the only reason.",
          'So the length of a note is in your hands:',
          {
            'tb': [
              ['Do this', 'Called', 'Means'],
              ['Hold until the next note sounds', '<b>Legato</b>', 'Tied together'],
              ['Lift early, on purpose', '<b>Staccato</b>', 'Detached'],
            ],
          },
          'Until now the game has only checked when you <b>press</b>. From here it also watches when you <b>let go</b>, and tells you how many of the long notes you held to the end.',
        ],
        'hl': {
          '60': 'hold',
        },
        'do': {
          'kind': 'seq',
          'seq': [60, 62, 64],
          'text':
            'Your turn: play C, D, E as smoothly as you can. Do not lift one finger until the next note is sounding.',
        },
      },
      {
        'h': 'The pedal: all the dampers at once',
        't': [
          'Now the right-hand pedal, the one everyone wants to stamp on. It does one simple thing. It lifts <b>every damper in the piano</b> at the same time.',
          'With the pedal down, notes keep ringing after your fingers have left them. That lets your hand travel: play a low note, catch it with the pedal, and you are free to go and play something three octaves away while it sings on. Clair de Lune is impossible without it. So is nearly all the music you love.',
          'There is a second effect, and it is the reason pedalled piano sounds so rich. With all the dampers up, strings you did <b>not</b> play are free to vibrate, and the ones that share overtones with your notes (lesson 1) start to hum along in sympathy. The whole instrument joins in.',
          "The danger is the obvious one. Hold the pedal through a change of harmony and yesterday's notes are still ringing under today's. It turns to soup within about two bars.",
        ],
        'pic': 'dampers',
      },
      {
        'h': 'How to pedal without making soup',
        't': [
          'The trick that every pianist learns is to change the pedal <b>just after</b> the new notes, not with them. Play the new harmony, and a split second later let the pedal up and straight back down. The old sound is wiped, the new one is caught, and there is no gap between them.',
          'It feels backwards at first, because your foot comes <b>up</b> as your hands go <b>down</b>. It takes a few days and then it is automatic, like a clutch.',
          'In the game, music that wants pedal has a bracket drawn under the staff, marked "Ped", from where the pedal goes down to where it comes up. In the Arcade, the Gymnopédie, Für Elise and Clair de Lune all have one. They are my suggested pedalling, following the usual rule of one change per bar, because pedalling is mostly left to the player and no two pianists do it alike.',
          'The pedal itself has a history. Early pianos had no pedals at all: the dampers were lifted by hand stops, so you needed a free hand, and then by levers you pushed up with your knee. The foot pedal was an English idea, patented by the piano maker John Broadwood in 1783.',
        ],
        'pic': 'pedalling',
      },
      {
        'h': 'What the game can hear, plainly',
        't': [
          'Three things, and what each needs.',
          {
            'tb': [
              ['What', 'Cable', 'On-screen keys', 'Microphone'],
              ['How long you hold', '✓', '✓', '✗'],
              ['How loud you play', '✓', '✗', '✗'],
              ['The pedal', '✓ (with a sustain pedal plugged in)', '✗', '✗'],
            ],
          },
          'The microphone only hears a note begin.',
          'Where a piece has loud and soft marks, the game checks that you were in the right region.',
          {
            'key': 'Your ears are a better judge than the game anyway.',
          },
        ],
        'pic': 'hears',
      },
      {
        'h': 'What you can now explain at dinner',
        't': [
          {
            'ul': [
              'Cristofori, around <b>1700</b>: a harpsichord that could whisper.',
              '<b>Loud</b> is a fast key. <b>Soft</b> is a slow one.',
              'A note lasts as long as you <b>hold</b> it.',
              'The <b>pedal</b> lifts every damper. Change it just after the chord.',
            ],
          },
          '<b>What you will play:</b> the Heroic Ode, both hands, thirty-two bars. Play it as if someone were listening: hold the long notes, and let the last line be louder than the first.',
          '<b>The check:</b> seven questions, five right on the first try.',
        ],
        'pic': 'keytosound',
      },
    ],
    'quiz': [
      {
        'type': 'choice',
        'q': "What could Cristofori's new instrument do that a harpsichord could not?",
        'opts': [
          'Play more than one note at a time',
          'Play louder or softer depending on how the key was struck',
          'Play black keys',
          'Stay in tune',
        ],
        'a': 1,
        'hint': 'Think about what its Italian name means.',
        'why': 'Hammers, unlike quills, hit harder or gentler: piano e forte, soft and loud.',
      },
      {
        'type': 'choice',
        'q': 'How do you make a note louder on a piano?',
        'opts': [
          'Press the key down further',
          'Keep pressing after the key is down',
          'Make the key go down faster',
          'Hold the note longer',
        ],
        'a': 2,
        'hint': 'The hammer leaves the key before it reaches the string.',
        'why': 'Loudness is the speed of the key at the moment the hammer flies free.',
      },
      {
        'type': 'choice',
        'q': 'Why does a note stop when you lift your finger?',
        'opts': [
          'The hammer pulls the string back',
          'A felt damper drops on to the string',
          'The string runs out of energy at once',
          'The key switches the sound off',
        ],
        'a': 1,
        'hint': 'Each key lifts a small pad of felt while it is down.',
        'why': 'The damper falls back and silences the string.',
      },
      {
        'type': 'choice',
        'q': 'What does the right pedal do?',
        'opts': [
          'Makes everything louder',
          'Lifts every damper, so notes ring on after the keys are released',
          'Shifts the keyboard sideways',
          'Holds only the notes you are playing at that instant',
        ],
        'a': 1,
        'hint': 'All the felts, all at once.',
        'why': 'With every damper up, notes sustain and other strings hum in sympathy.',
      },
      {
        'type': 'choice',
        'q': 'When should you change the pedal?',
        'opts': [
          'Just before the new notes',
          'Exactly with the new notes',
          'Just after the new notes sound',
          'Only at the end of the piece',
        ],
        'a': 2,
        'hint': 'Your foot comes up as your hands go down.',
        'why': 'Changing just after wipes the old harmony and catches the new one with no gap.',
      },
      {
        'type': 'choice',
        'q': 'Which marking is the softest?',
        'opts': ['mf', 'p', 'pp', 'f'],
        'a': 2,
        'hint': '"Piano" means soft, and "-issimo" means very.',
        'why': 'pp, pianissimo: very soft.',
      },
      {
        'type': 'choice',
        'q': 'Which of these can the game judge through the microphone alone?',
        'opts': [
          'How loud you played',
          'Whether the pedal is down',
          'How long you held each note',
          'None of them: all three need the cable or the on-screen keys',
        ],
        'a': 3,
        'hint': 'The microphone only hears a note begin.',
        'why': 'Loudness and pedal need the cable; hold length needs the cable or the on-screen keys.',
      },
    ],
  },
  {
    'id': 'ln-r1-11',
    'learn': 'r1-09-elise-rh',
    'also': ['r1-10-elise-both'],
    'pass': 5,
    'title': 'Lesson 11 · Für Elise: the mystery and the wobble',
    'short': 'Für Elise: the mystery and the wobble',
    'takeaway':
      'Für Elise is in A minor: the white keys with A as home. Its famous opening rocks between E and the D sharp a half step below it. It borrows G sharp so that the note below A can pull upward by a half step, just as B pulls into C in a major key.',
    'pages': [
      {
        'h': 'The most famous piano piece nobody published',
        't': [
          'It is the tune of music boxes, ice-cream vans and telephone hold systems across the world. It may be the most recognised piano piece ever written. And Beethoven never published it. He dated a page 27 April, in 1810, put it away, and as far as we can tell forgot about it.',
          'It only came to light in 1867, forty years after his death, when a scholar called Ludwig Nohl found the manuscript in Munich and printed it. He said it was headed "Für Elise". Then the manuscript vanished, and it has never been seen since.',
          'Which leaves a rather large question. Who was Elise? Nobody knows. One theory is that Nohl simply misread appalling handwriting, and that it said "Für Therese", a woman Beethoven proposed to that very year, and among whose papers the piece turned up. Others have suggested a singer, Elisabeth Röckel. The plain answer is that one of the best-known titles in music may be a misreading.',
        ],
        'pic': 'lostpage',
      },
      {
        'h': 'The wobble',
        't': [
          'The opening is five notes rocking back and forth: E, D sharp, E, D sharp, E. That is the whole hook. Two keys, a half step apart, right next to each other.',
          'Why is it so catchy? Partly because D sharp <b>does not belong</b>. The piece is in A minor, which uses only white keys, and here in the very first second is a black one. Your ear notices an intruder.',
          'And partly because of what that intruder is doing. D sharp sits a half step below E and leans on it, exactly as B leans on C in lesson 3. It is a tiny question and answer, tension and release, repeated three times before the tune has even started. Beethoven is winding a spring.',
        ],
        'hl': {
          '75': 'D♯',
          '76': 'E',
        },
        'demos': [
          {
            'label': '▶ The wobble',
            'notes': [76, 75, 76, 75, 76],
            'gap': 240,
          },
        ],
        'do': {
          'kind': 'seq',
          'seq': [76, 75, 76, 75, 76],
          'text': 'Your turn: E, D sharp, E, D sharp, E. Fingers 5 and 4, high up on the keys.',
        },
      },
      {
        'h': 'Then it falls home',
        't': [
          'After the wobble the tune lets go and falls: B, D, C, and lands on <b>A</b>.',
          {
            'tb': [
              ['Scale', 'Notes', 'Home'],
              ['C major', 'The seven white keys', 'C'],
              ['<b>A minor</b>', 'The same seven', '<b>A</b>'],
            ],
          },
          'A is home. This is <b>A minor</b>, the scale from lesson 3 made of the same seven white keys as C major, but with A as the centre of gravity. Same notes, different home, and the weather changes completely. Play the white keys from A to A and you can hear the colour of the whole piece.',
          "It is a nice thought that A was the monks' original first letter, the bottom of their map. Für Elise goes home to the place the alphabet started.",
        ],
        'hl': {
          '69': 'A',
          '71': 'B',
          '72': 'C',
          '74': 'D',
        },
        'demos': [
          {
            'label': '▶ Wobble, then home',
            'notes': [76, 75, 76, 75, 76, 71, 74, 72, 69],
            'gap': 250,
          },
          {
            'label': '▶ A minor scale',
            'notes': [69, 71, 72, 74, 76, 77, 79, 81],
            'gap': 260,
          },
        ],
      },
      {
        'h': 'The borrowed note',
        't': [
          'A little further on you meet another black key: <b>G sharp</b>. That does not belong to the white keys either. So what is it doing there?',
          {
            'tb': [
              ['Into home', 'Distance', 'Pull'],
              ['B to C (major)', 'Half step', 'Strong'],
              ['G to A (minor)', 'Whole step', 'Weak: it just ambles up'],
              ['<b>G♯ to A</b>', 'Half step', '<b>Strong</b>'],
            ],
          },
          'So composers cheat. They raise the G to G sharp, borrowing the half-step pull from major. Now the note below home leans in properly. Play G sharp then A and you can hear the door close.',
          'That one borrowed note is why minor-key music so often has a slightly exotic, yearning edge. It is a scale with a fix welded on.',
        ],
        'demos': [
          {
            'label': '▶ G to A (weak)',
            'notes': [67, 69],
            'gap': 500,
          },
          {
            'label': '▶ G♯ to A (strong)',
            'notes': [68, 69],
            'gap': 500,
          },
        ],
        'hl': {
          '68': 'G♯',
          '69': 'A',
        },
      },
      {
        'h': 'One and five, yet again',
        't': [
          'When the left hand joins, it rolls broken chords, one note at a time.',
          {
            'tb': [
              ['Chord', 'Notes', 'Number'],
              ['A minor', 'A C E', 'I, home'],
              ['E major', 'E <b>G♯</b> B', 'V, wants to go home'],
            ],
          },
          'There is the borrowed G♯, sitting in the middle of the V.',
          'Home, dominant, home. It is lesson 9 again, in a darker key. The most famous piano piece in the world is, for its first eight bars, two chords and a wobble.',
        ],
        'pic': 'amchords',
      },
      {
        'h': 'A word about the counting',
        't': [
          'Beethoven wrote Für Elise with three quick beats in a bar, which gives it that gentle rocking, round-and-round feeling, somewhere between a lullaby and a slow waltz.',
          {
            'ul': [
              'Here the note lengths are spelled a little more simply than in Beethoven’s score.',
              'The opening is his, note for note. The short bridge back to it is slightly simplified.',
            ],
          },
          {
            'tb': [
              ['In this stop', 'Not here'],
              ['The opening, twice', 'Two stormy middle sections that take most people years'],
              ['The brighter strain after it', ''],
              ['The opening again', ''],
            ],
          },
          {
            'key':
              'It is ahead of where you are. Come back at the end of every world and notice how much easier it is.',
          },
        ],
        'pic': 'elisemap',
      },
      {
        'h': 'What you can now explain at dinner',
        't': [
          {
            'ul': [
              'Written in <b>1810</b>, published in <b>1867</b>, and nobody knows who Elise was.',
              '<b>A minor</b>: the white keys, with A as home.',
              'The hook is a half-step <b>wobble</b>, E and D♯.',
              '<b>G♯</b> is borrowed so the note below home can pull.',
              'The harmony is mostly <b>I and V</b>.',
            ],
          },
          '<b>What you will play:</b> thirty bars, right hand first, then both.',
          '<b>The check:</b> six questions, five right on the first try.',
        ],
        'pic': 'eliseleans',
      },
    ],
    'quiz': [
      {
        'type': 'choice',
        'q': 'Für Elise is in A minor. Which notes does that scale use?',
        'opts': [
          'Only black keys',
          'The same seven white keys as C major, with A as home',
          'A, B and C only',
          'All twelve notes',
        ],
        'a': 1,
        'hint': 'Lesson 3: same notes, different home.',
        'why': 'The white keys from A to A.',
      },
      {
        'type': 'key',
        'q': 'The opening rocks between E and the black key a half step below it. Play that black key.',
        'pcs': [3],
        'hint': 'Go one key down from E.',
        'why': 'D sharp.',
      },
      {
        'type': 'key',
        'q': 'Play the home note of Für Elise.',
        'pcs': [9],
        'hint': 'The key is A minor.',
        'why': 'A.',
      },
      {
        'type': 'choice',
        'q': 'Why does the piece borrow G sharp?',
        'opts': [
          'To make it harder to play',
          'So the note below home is a half step away and pulls into A',
          'Because Beethoven disliked the note G',
          'To change key to G major',
        ],
        'a': 1,
        'hint': 'Compare B leading into C in a major key.',
        'why': 'Plain G is a whole step below A and does not pull. G sharp does.',
      },
      {
        'type': 'choice',
        'q': 'Listen. Which pair pulls more strongly into the second note?',
        'sounds': [
          {
            'label': '▶ First pair',
            'notes': [67, 69],
            'gap': 500,
          },
          {
            'label': '▶ Second pair',
            'notes': [68, 69],
            'gap': 500,
          },
        ],
        'opts': ['First pair', 'Second pair'],
        'a': 1,
        'hint': 'A half step leans harder than a whole step.',
        'why': 'The second was G sharp to A.',
      },
      {
        'type': 'choice',
        'q': 'What do we know for certain about "Elise"?',
        'opts': [
          "She was Beethoven's sister",
          'She was his piano teacher',
          'Nothing: her identity is unknown and the name may even be a misreading',
          'She commissioned the piece',
        ],
        'a': 2,
        'hint': 'The manuscript was lost after it was first printed.',
        'why': 'Therese Malfatti and Elisabeth Röckel are the main guesses, but nobody knows.',
      },
    ],
  },
]);
