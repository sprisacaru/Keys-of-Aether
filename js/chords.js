// Chord cards: what a chord is, in a small window. Which three notes, how to count them out, why it sounds bright or
// dark, why the hand plays them in that order, and what job it does in the song. He can hear it, take it apart, hear
// it as the other kind, and play it back. Everything on the card is worked out from the chord's notes.
'use strict';
const CH_JOB = {
  0: ['I', 'home', 'This is home. Songs start here, end here, and feel finished here.'],
  2: ['ii', 'on the way', 'A step on the way: it usually leads to the V chord.'],
  4: ['iii', 'in between', 'Close to home: it shares two of its three notes with the home chord.'],
  5: ['IV', 'away', 'This is stepping outside: the song opens up, but it is in no hurry to go back.'],
  7: [
    'V',
    'pulls home',
    'This one pulls. Stop on it and you can feel that the song is not finished: it wants to go home.',
  ],
  9: ['vi', 'home, but sad', 'The sad twin of home: it shares two of its three notes with the home chord.'],
};
/* everything the card says about a chord. c: [name, right-hand notes, left-hand note]; key: the keynote, C = 0 */
function chordAbout(c, key) {
  const minor = /m$/.test(c[0]),
    root = NAMES.indexOf(c[0].replace(/m$/, '')),
    third = (root + (minor ? 3 : 4)) % 12,
    fifth = (root + 7) % 12,
    job = CH_JOB[(root - key + 12) % 12] || ['', '', ''],
    low = c[1][0] % 12;
  return {
    name: c[0],
    long: NAMES[root] + (minor ? ' minor' : ' major'),
    minor,
    root,
    third,
    fifth,
    numeral: job[0],
    job: job[1],
    jobText: job[2],
    turned: low !== root,
    fingers: c[1][2] - c[1][1] === 5 ? [1, 2, 5] : [1, 3, 5],
    /* the same chord with its middle note moved by one key: major becomes minor and the other way round */
    other: c[1].map((m) => (m % 12 === third ? m + (minor ? 1 : -1) : m)),
  };
}
let cc = null; /* { list, i, key, start, hit, done, tm, play } */
/* list: chords as in PROGS; o: { key, at: which first, start: what the Start button does, startT: its words, seen } */
function chordCard(list, o) {
  cardStop();
  cc = {
    list,
    i: o.at || 0,
    key: o.key,
    start: o.start,
    startT: o.startT,
    seen: o.seen,
    hit: {},
    done: false,
  };
  $('chordCard').style.display = 'flex';
  chordDraw();
  /* he can answer on the piano: the card looks at which keys are down */
  cc.tm = setInterval(chordWatch, 60);
}
function cardStop() {
  if (!cc) return;
  clearInterval(cc.tm);
  if (cc.play) cc.play.stop();
  cc = null;
}
function chordClose() {
  cardStop();
  $('chordCard').style.display = 'none';
}
function chordKeys(c, A) {
  const lo = 59,
    hi = 72,
    whites = [];
  for (let m = lo; m <= hi; m++) if (!isBlack(m)) whites.push(m);
  const w = 100 / whites.length,
    key = (m, x, wd, cls) => {
      const k = c[1].indexOf(m),
        on = k >= 0;
      return `<button class="ccK ${cls}${on ? ' on' : ''}${on && m % 12 === A.root ? ' root' : ''}" data-key="${m}" style="left:${x}%;width:${wd}%" aria-label="${NAMES[m % 12]}">${on ? `<i>${A.fingers[k]}</i><b>${NAMES[m % 12]}</b>` : ''}</button>`;
    };
  let h = '';
  whites.forEach((m, i) => (h += key(m, i * w, w, 'wh')));
  whites.forEach((m, i) => {
    if (i < whites.length - 1 && isBlack(m + 1)) h += key(m + 1, (i + 1) * w - w * 0.31, w * 0.62, 'bl');
  });
  return h;
}
function chordDraw() {
  const c = cc.list[cc.i],
    A = chordAbout(c, cc.key),
    n = (p) => `<b>${NAMES[p]}</b>`,
    k1 = A.minor ? 3 : 4,
    lowest = c[1][0] % 12;
  if (cc.seen) cc.seen(c[0]);
  cc.hit = {};
  cc.done = false;
  $('ccTabs').innerHTML = cc.list
    .map((x, i) => `<button data-tab="${i}" aria-pressed="${i === cc.i}">${x[0]}</button>`)
    .join('');
  $('ccName').textContent = A.long;
  $('ccJob').textContent = A.numeral ? A.numeral + ' · ' + A.job : '';
  $('ccKeys').innerHTML = chordKeys(c, A);
  $('ccText').innerHTML =
    `<p><b>What it is.</b> Three notes: ${n(A.root)}, ${n(A.third)} and ${n(A.fifth)}. ${NAMES[A.root]} is the root, so it gives the chord its name${A.minor ? `; the small m in ${A.name} means minor` : ''}.</p>` +
    `<p><b>How to find it.</b> From ${NAMES[A.root]} count ${k1} keys up to ${NAMES[A.third]}, then ${7 - k1} more to ${NAMES[A.fifth]}, black keys included. ${A.minor ? '3 then 4 is always minor: it sounds darker.' : '4 then 3 is always major: it sounds bright.'}</p>` +
    (A.turned
      ? `<p><b>Why ${NAMES[lowest]} is at the bottom.</b> The same three notes in another order, called an inversion. It is still ${A.long}, and your hand hardly has to move from chord to chord.</p>`
      : '') +
    (A.jobText ? `<p><b>Its job here.</b> ${A.jobText}</p>` : '');
  $('ccOther').textContent = A.minor ? 'Hear it as major' : 'Hear it as minor';
  $('ccGo').style.display = cc.start ? '' : 'none';
  $('ccGo').textContent = cc.startT || 'Start';
  chordAsk();
}
function chordAsk() {
  const c = cc.list[cc.i];
  $('ccAsk').className = cc.done ? 'got' : '';
  $('ccAsk').textContent = cc.done
    ? `That is ${chordAbout(c, cc.key).long}.` + (cc.i < cc.list.length - 1 ? ' Now the next one.' : '')
    : 'Your turn: play these three keys together. The numbers are your right-hand fingers.';
}
/* his keys: each chord note lights when it goes down, in any octave; all three together, or nearly, is the chord */
function chordWatch() {
  if (!cc) return;
  if (!$('warm').classList.contains('on')) return chordClose();
  const now = performance.now(),
    pcs = cc.list[cc.i][1].map((m) => m % 12);
  Object.keys(held).forEach((m) => (cc.hit[m % 12] = now));
  const down = pcs.map((p) => now - (cc.hit[p] || -1e9) < 1500);
  cc.list[cc.i][1].forEach((m, k) => {
    const el = $('ccKeys').querySelector(`[data-key="${m}"]`);
    if (el) el.classList.toggle('down', down[k]);
  });
  if (!cc.done && down.every(Boolean)) {
    cc.done = true;
    chordAsk();
  }
}
/* sound: all together, or one at a time and then together */
function chordHear(notes, apart) {
  if (cc.play) cc.play.stop();
  const ev = [];
  if (apart) notes.forEach((m, i) => ev.push({ at: i * 0.55, m, vel: 0.6, dur: 0.6 }));
  const t = apart ? notes.length * 0.55 + 0.1 : 0;
  ev.push({ at: t, m: notes, vel: 0.6, dur: 1.8 });
  cc.play = playTimed(ev, (e) => {
    /* each key lights as it is heard */
    [].concat(e.m).forEach((m) => {
      const el = $('ccKeys').querySelector(`[data-key="${m}"]`);
      if (el) {
        el.classList.add('ring');
        setTimeout(() => el.classList.remove('ring'), e.dur * 700);
      }
    });
  });
}
$('chordCard').onclick = (e) => {
  if (!cc) return;
  if (e.target === $('chordCard')) return chordClose();
  const b = e.target.closest('button');
  if (!b) return;
  const c = cc.list[cc.i];
  if (b.dataset.tab) {
    cc.i = +b.dataset.tab;
    chordDraw();
  } else if (b.id === 'ccHear') chordHear(c[1]);
  else if (b.id === 'ccApart') chordHear(c[1], true);
  else if (b.id === 'ccOther') chordHear(chordAbout(c, cc.key).other);
  else if (b.id === 'ccClose') chordClose();
  else if (b.id === 'ccGo') {
    const go = cc.start;
    chordClose();
    if (go) go();
  }
};
{
  /* the keys on the card can be played with a finger too */
  let on = null;
  const off = () => {
    if (on != null) release(on);
    on = null;
  };
  $('ccKeys').onpointerdown = (e) => {
    const b = e.target.closest('[data-key]');
    if (!b) return;
    off();
    press((on = +b.dataset.key), 0.6, 'touch');
  };
  $('ccKeys').onpointerup = $('ccKeys').onpointercancel = $('ccKeys').onpointerleave = off;
}
document.addEventListener('keydown', (e) => {
  if (cc && e.key === 'Escape') chordClose();
});
