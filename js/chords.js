// Chord cards: what a chord is, in a small window. Which three notes, how to count them out, why it sounds bright or
// dark, why the hand plays them in that order, and what job it does in the song. He can hear it, take it apart, hear
// it as the other kind, and play it back. Everything on the card is worked out from the chord's notes.
'use strict';
/* jobs by distance from home: numeral, a few words, a sentence. One list for major keys, one for minor. */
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
    11: ['vii', 'tense', 'Full of tension: it leans hard towards home.'],
  },
  CH_JOBM = {
    0: [
      'i',
      'home',
      'This is home, and home is minor here: the whole song leans dark. It still feels finished on this one.',
    ],
    2: ['ii', 'tense', 'Tense and unsure: it usually leads to the V chord.'],
    3: [
      'III',
      'the bright twin',
      'The bright twin of home: it shares two of its three notes with the home chord.',
    ],
    5: ['iv', 'away', 'This is stepping outside: away from home, and still dark.'],
    7: [
      'v',
      'pulls home',
      'This one pulls: it wants to go back home. As a major chord it pulls even harder.',
    ],
    8: ['VI', 'hope', 'A bright spot in a dark song: it shares two of its three notes with the home chord.'],
    10: [
      'VII',
      'moves on',
      'A bright step just below home. It keeps the song moving: on to the bright twin, or back home.',
    ],
  };
/* everything the card says about a chord. c: [name, right-hand notes, left-hand note]; key: { t, minor }, t being
   home's place on the line of fifths (js/harmony.js), or the keynote of a major key, C = 0 */
function chordAbout(c, key) {
  const K =
      typeof key === 'number'
        ? {
            t: [0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5]
              .map((x, i) => [x, i > 6 ? i - 12 : i])
              .find((x) => x[0] === key)[1],
          }
        : key,
    k = (c[0].match(/[m°]$/) || [''])[0],
    minor = k === 'm',
    dim = k === '°',
    at = fifOf(c[0]),
    fifthAt = at + (dim ? -6 : 1),
    root = fifPc(at),
    third = fifPc(at + (k ? -3 : 4)),
    fifth = fifPc(fifthAt),
    names = { [root]: FIF(at), [third]: FIF(at + (k ? -3 : 4)), [fifth]: FIF(fifthAt) },
    job = (K.minor ? CH_JOBM : CH_JOB)[(root - fifPc(K.t) + 12) % 12] || ['', 'a surprise', ''],
    /* is it the kind of chord this key has at that place? The V of a minor key is at home there either way */
    own =
      (!!job[0] &&
        (dim
          ? /^(ii|vii)$/.test(job[0]) && (K.minor || job[0] === 'vii')
          : (job[0] === job[0].toLowerCase()) === minor &&
            job[0] !== 'vii' &&
            !(K.minor && job[0] === 'ii'))) ||
      (K.minor && job[0] === 'v' && !k),
    num = job[0] && (k ? job[0].toLowerCase() : job[0].toUpperCase()) + (dim ? '°' : '');
  return {
    name: c[0],
    long: FIF(at) + (minor ? ' minor' : dim ? ' diminished' : ' major'),
    minor,
    dim,
    root,
    third,
    fifth,
    names,
    numeral: num,
    job: own ? job[1] : 'a surprise',
    jobText: own
      ? job[2]
      : `A surprise: this chord does not belong to the song's own set (${FIF(K.t)} ${K.minor ? 'minor' : 'major'}). Songs borrow one like this to make you sit up.`,
    turned: !!c[1] && c[1][0] % 12 !== root,
    fingers: c[1] && c[1][2] - c[1][1] >= 5 ? [1, 2, 5] : [1, 3, 5],
    /* the same chord with one note moved by one key: major becomes minor and the other way round */
    other: c[1] && c[1].map((m) => (m % 12 === (dim ? fifth : third) ? m + (k ? 1 : -1) : m)),
  };
}
/* a chord by name, as the hand would play it: the order of the notes that lies nearest to the chord before */
function chordShape(name, near) {
  const A = chordAbout([name], { t: 0 }),
    P = [A.root, A.third, A.fifth],
    want = near ? (near[0] + near[1] + near[2]) / 3 : 65;
  let best = null;
  for (let lo = 57; lo <= 69; lo++) {
    const i = P.indexOf(lo % 12);
    if (i < 0) continue;
    const c = [lo];
    for (const p of [P[(i + 1) % 3], P[(i + 2) % 3]])
      c.push(c[c.length - 1] + ((p - (c[c.length - 1] % 12) + 12) % 12));
    /* the first chord starts with its root at the bottom */
    const d = Math.abs((c[0] + c[1] + c[2]) / 3 - want) + (near || i === 0 ? 0 : 20);
    if (!best || d < best.d) best = { d, c };
  }
  return [name, best.c, 40 + ((A.root - 40 + 120) % 12)];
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
    on: document.querySelector('.screen.on'),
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
  let lo = Math.min(59, c[1][0]),
    hi = Math.max(72, c[1][2]);
  if (isBlack(lo)) lo--;
  if (isBlack(hi)) hi++;
  const whites = [];
  for (let m = lo; m <= hi; m++) if (!isBlack(m)) whites.push(m);
  const w = 100 / whites.length,
    key = (m, x, wd, cls) => {
      const k = c[1].indexOf(m),
        on = k >= 0;
      return `<button class="ccK ${cls}${on ? ' on' : ''}${on && m % 12 === A.root ? ' root' : ''}" data-key="${m}" style="left:${x}%;width:${wd}%" aria-label="${A.names[m % 12] || NAMES[m % 12]}">${on ? `<i>${A.fingers[k]}</i><b>${A.names[m % 12] || NAMES[m % 12]}</b>` : ''}</button>`;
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
    n = (p) => `<b>${A.names[p]}</b>`,
    k1 = A.minor || A.dim ? 3 : 4,
    k2 = A.minor ? 4 : 3,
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
    `<p><b>What it is.</b> Three notes: ${n(A.root)}, ${n(A.third)} and ${n(A.fifth)}. ${A.names[A.root]} is the root, so it gives the chord its name${A.minor ? `; the small m in ${A.name} means minor` : A.dim ? `; the small circle means diminished` : ''}.</p>` +
    `<p><b>How to find it.</b> From ${A.names[A.root]} count ${k1} keys up to ${A.names[A.third]}, then ${k2} more to ${A.names[A.fifth]}, black keys included. ${A.dim ? '3 then 3 is called diminished: tight and uneasy, it wants to move on.' : A.minor ? '3 then 4 is always minor: it sounds darker.' : '4 then 3 is always major: it sounds bright.'}</p>` +
    (A.turned
      ? `<p><b>Why ${A.names[lowest]} is at the bottom.</b> The same three notes in another order, called an inversion. It is still ${A.long}, and your hand hardly has to move from chord to chord.</p>`
      : '') +
    (A.jobText ? `<p><b>Its job here.</b> ${A.jobText}</p>` : '');
  $('ccOther').textContent = A.dim ? 'Hear it as minor' : A.minor ? 'Hear it as major' : 'Hear it as minor';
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
  if (cc.on && !cc.on.classList.contains('on')) return chordClose();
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

/* ---- the chords of a song: on the play screen, in Studio, and as a drill ---- */
function songChords(s) {
  if (s._hm === undefined) {
    const N = arcLv(s, 3).notes;
    s._hm = hmSong(N, s.timeSig[0], s.timeSig[1], s.key);
  }
  return s._hm;
}
/* the chords of a run. The game knows them from both hands' notes, so a run with one hand looks them up in the
   whole song; an Easy version in another key is matched by its notes and moved. null when they cannot be known. */
function runChords(L) {
  const id = L.arcade ? L.arcade.id : ((L.id || '').match(/^(?:arc|studio)-(.*)$/) || [])[1],
    s = id && ARC.find((x) => x.id === id);
  if (!s || L.warm || !s.timeSig) return null;
  const bar = s.timeSig[0],
    full = arcLv(s, 3).notes,
    bars = L.prac && L.prac.bars;
  let at = (b) => b;
  if (L.studio) {
    const a = sud.set.a * bar,
      n = sud.set.n * bar;
    at = (b) => (b < 0 ? a : a + Math.min(b % L.studio.lap, n - 0.01));
  } else if (bars)
    at = (b) => {
      const i = Math.max(0, Math.min(bars.length - 1, Math.floor(b / bar)));
      return bars[i] * bar + Math.max(0, Math.min(b - i * bar, bar - 0.01));
    };
  const seen = new Set(full.map((n) => Math.round(n.start * 24) + ':' + n.pitch)),
    some = L.notes.filter((n) => typeof n.pitch === 'number').slice(0, 80);
  if (!some.length) return null;
  for (const d of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6]) {
    const hit = some.filter((n) => seen.has(Math.round(at(n.start) * 24) + ':' + (n.pitch + d))).length;
    if (hit < some.length * 0.8) continue;
    const H = d
      ? hmSong(
          full.map((n) => ({ pitch: n.pitch - d, start: n.start, len: n.len })),
          bar,
          s.timeSig[1],
        )
      : songChords(s);
    return H && { H, at };
  }
  const both = L.notes.some((n) => n.hand === 'L') && L.notes.some((n) => n.hand !== 'L'),
    H = both ? hmSong(L.notes, bar, s.timeSig[1], L.key) : null;
  return H && { H, at: (b) => b };
}
/* the chord sounding now, and the one after it, in the corner of the play screen. Called for every picture. */
function chordNow(G) {
  const C = G.ch,
    ls = C.H.list,
    find = (b) => {
      const t = C.at(b);
      let i = C.i || 0;
      if (i >= ls.length || t < ls[i].a) i = 0;
      while (i < ls.length - 1 && t >= ls[i].b - 1e-6) i++;
      return i;
    },
    i = find(Math.max(0, G.beat + 0.1));
  if (C.i === i && G.beat < C.till) return;
  C.i = i;
  let next = null;
  C.till = G.beat + 1;
  for (let k = 1; k <= 32; k++) {
    const j = find(Math.max(0, G.beat + 0.1) + k / 2);
    if (ls[j].name !== ls[i].name) {
      next = ls[j].name;
      break;
    }
  }
  if (G.beat + 16 >= G.end && next && C.H && !G.L.studio && ls[i].b >= G.end - 1e-6) next = null;
  const A = chordAbout([ls[i].name], C.H.key),
    key = ls[i].name + '>' + next;
  if (C.key === key) return;
  C.key = key;
  $('cnName').textContent = A.name;
  $('chordNow').style.setProperty('--ct', chordTint(A.name, C.H.key).join());
  $('cnWhat').textContent = A.long + ' · ' + A.job;
  $('cnNext').textContent = next ? 'then ' + next : '';
}
/* the cards of a song's chords, the most used first; o as for chordCard */
function songCards(H, first, o, only) {
  const T = {};
  H.list.forEach((c) => {
    if (!only || only(c)) T[c.name] = (T[c.name] || 0) + c.b - c.a;
  });
  let names = Object.keys(T)
    .sort((a, b) => T[b] - T[a])
    .slice(0, 6);
  if (first && !names.includes(first)) names = [first].concat(names.slice(0, 5));
  let near = null;
  const list = names.map((n) => {
    const c = chordShape(n, near);
    near = near || c[1];
    return c;
  });
  chordCard(list, Object.assign({ key: H.key, at: Math.max(0, names.indexOf(first)) }, o));
}
/* four chords to drill from a song: the four in a row that come round most often */
function songProg(s) {
  if (s._pg !== undefined) return s._pg;
  const H = songChords(s),
    seq = H ? H.list.map((c) => c.name) : [],
    n = {},
    all = [...new Set(seq)];
  let best = null;
  for (let i = 0; i + 4 <= seq.length; i++) {
    const four = seq.slice(i, i + 4),
      k = four.join(' ');
    n[k] = (n[k] || 0) + (new Set(four).size === 4 ? 1.5 : 1);
    if (!best || n[k] > n[best.join(' ')]) best = four;
  }
  if (!best && all.length > 1) best = [0, 1, 2, 3].map((i) => all[i % all.length]);
  if (!best) return (s._pg = null);
  let near = null;
  const ch = best.map((x) => {
    const c = chordShape(x, near);
    near = c[1];
    return c;
  });
  return (s._pg = {
    label: s.title,
    key: H.key,
    name: best.join(' · '),
    why: `From ${hesc(s.title)}: the four in a row that come round most often, worked out from its notes.`,
    ch,
  });
}
$('chordNow').onclick = () => {
  const G = game;
  if (!G || !G.ch) return;
  const { H, i } = G.ch;
  pauseGame('hand');
  songCards(H, H.list[i || 0].name, {});
};
