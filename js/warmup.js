// Warm-up: the three daily drills and the goal sheet.
'use strict';
/* ---------- Warm-up: the same three drills every day (after Zach Evans's ten-minute morning routine) ---------- */
const WKEYS = [0, 2, 4, 5, 7, 9, 11],
  wk = (i) => 12 * Math.floor(i / 7) + WKEYS[i % 7] /* i-th white key above a C */,
  WBPM0 = 60,
  WBPM1 = 132;
/* The place in this list is what the save remembers: add at the end, never reorder. key: the keynote, C = 0 */
const PROGS = [
  {
    label: 'All of Me',
    key: 7,
    name: 'Em · C · G · D',
    why: 'The four chords under All of Me, in G: the key of your easy version.',
    ch: [
      ['Em', [64, 67, 71], 52],
      ['C', [64, 67, 72], 48],
      ['G', [62, 67, 71], 43],
      ['D', [62, 66, 69], 50],
    ],
  },
  {
    label: 'The big four',
    key: 0,
    name: 'C · G · Am · F',
    why: 'The most used four chords in pop: Let It Be, No Woman No Cry, and hundreds more.',
    ch: [
      ['C', [60, 64, 67], 48],
      ['G', [59, 62, 67], 43],
      ['Am', [60, 64, 69], 45],
      ['F', [60, 65, 69], 41],
    ],
  },
  {
    label: 'The big four in G',
    key: 7,
    name: 'G · D · Em · C',
    why: 'The same four jobs as the big four, moved up to G. Songs change key; the jobs stay.',
    ch: [
      ['G', [62, 67, 71], 43],
      ['D', [62, 66, 69], 50],
      ['Em', [64, 67, 71], 52],
      ['C', [64, 67, 72], 48],
    ],
  },
  {
    label: 'Three-chord song',
    key: 0,
    name: 'C · F · G · C',
    why: 'Home, away, the pull, home again. Countless folk, country, blues and rock and roll songs need nothing else.',
    ch: [
      ['C', [60, 64, 67], 48],
      ['F', [60, 65, 69], 41],
      ['G', [59, 62, 67], 43],
      ['C', [60, 64, 67], 48],
    ],
  },
  {
    label: 'The big four, minor first',
    key: 0,
    name: 'Am · F · C · G',
    why: 'The big four again, starting on the sad one. The same chords, and a darker song.',
    ch: [
      ['Am', [60, 64, 69], 45],
      ['F', [60, 65, 69], 41],
      ['C', [60, 64, 67], 48],
      ['G', [59, 62, 67], 43],
    ],
  },
];
const PROG_ORDER = [1, 3, 4, 2, 0] /* as he sees them, the most useful first */,
  /* the set he chose; until he chooses one, the four chords most pop songs use */
  progNow = (w) => {
    if (w.progAt && w.song && progOf('song:' + w.song)) return 'song:' + w.song;
    return w.progAt && PROGS[w.prog] ? w.prog : 1;
  },
  /* a set by its place in the list, or 'song:' and a song: the chords of that song */
  progOf = (k) => {
    if (typeof k === 'number') return PROGS[k];
    const s = ARC.find((x) => 'song:' + x.id === k);
    return s ? songProg(s) : null;
  };
function progSet(k) {
  const w = warmSave();
  if (typeof k === 'number') {
    w.prog = k;
    w.song = '';
  } else w.song = k.slice(5);
  w.progAt = Math.max(Date.now(), (w.progAt || 0) + 1);
  persist();
}
const WSTAGE = [
  ['Right hand: the first two chords', 'R', 2],
  ['Right hand: add the third', 'R', 3],
  ['Right hand: all four', 'R', 4],
  ['Left hand: one note under each chord', 'L', 4],
  ['Together: the first two', 'B', 2],
  ['Together: add the third', 'B', 3],
  ['Together: all four', 'B', 4],
  ['Together, with a pulse: the chord on every beat', 'P', 4],
];
function warmSave() {
  if (!save.warm)
    save.warm = { start: today(), days: {}, bpm: { R: WBPM0, L: WBPM0 }, stage: {}, prog: 0, bonus: {} };
  const w = save.warm;
  w.days = w.days || {};
  w.bpm = w.bpm || {};
  w.bpm.R = w.bpm.R || WBPM0;
  w.bpm.L = w.bpm.L || WBPM0;
  w.stage = w.stage || {};
  w.bonus = w.bonus || {};
  return w;
}
const wWeek = (d) =>
  Math.floor((new Date(d + 'T12:00:00') - new Date(warmSave().start + 'T12:00:00')) / (7 * 864e5));
function warmFive(hand) {
  const notes = [],
    seq = [0, 1, 2, 3, 4, 3, 2, 1, 0, 1, 2, 3, 4, 3, 2, 1],
    base = hand === 'R' ? 60 : 48;
  for (let p = 0; p < 8; p++) {
    const t0 = p * 12,
      key = (k) => base + wk(p + k),
      fin = (k) => (hand === 'R' ? k + 1 : 5 - k);
    seq.forEach((k, i) =>
      notes.push({
        pitch: key(k),
        start: t0 + i * 0.5,
        len: 0.5,
        hand,
        finger: fin(k),
        vel: 0.6,
        wi: i,
        wf: fin(k),
      }),
    );
    notes.push({ pitch: key(0), start: t0 + 8, len: 2, hand, finger: fin(0), vel: 0.6 });
  }
  return notes;
}
function warmChords(pi, st) {
  const P = progOf(pi),
    S = WSTAGE[st],
    n = S[2],
    kind = S[1],
    notes = [],
    rounds = n === 4 ? 3 : 4;
  let t = 0;
  for (let r = 0; r < rounds; r++) {
    for (let c = 0; c < n; c++) {
      const C = P.ch[c];
      if (kind === 'P') {
        for (let b = 0; b < 4; b++)
          C[1].forEach((m) =>
            notes.push({ pitch: m, start: t + b, len: 0.9, hand: 'R', finger: 0, vel: 0.6 }),
          );
        notes.push({ pitch: C[2], start: t, len: 3.9, hand: 'L', finger: 0, vel: 0.5 });
      } else {
        if (kind !== 'L')
          C[1].forEach((m) => notes.push({ pitch: m, start: t, len: 3.5, hand: 'R', finger: 0, vel: 0.6 }));
        if (kind !== 'R') notes.push({ pitch: C[2], start: t, len: 3.5, hand: 'L', finger: 0, vel: 0.5 });
      }
      t += 4;
    }
    if (n < 4) t += 4; /* he says "stop": a bar of rest before going round again */
  }
  /* the usual fingers for a chord of three; the left hand's below */
  const at = {};
  notes.forEach((x) => x.hand === 'R' && (at[x.start] = at[x.start] || []).push(x));
  Object.values(at).forEach((c) =>
    (c[2].pitch - c[1].pitch === 5 ? [1, 2, 5] : [1, 3, 5]).forEach((f, i) => (c[i].finger = f)),
  );
  /* bass notes that all fit under one hand keep the hand still: the little finger on the lowest, one finger a key */
  const lh = P.ch.map((c) => c[2]),
    lo = Math.min(...lh),
    white = (a, b) => {
      let k = 0;
      for (let m = a + 1; m <= b; m++) if (!isBlack(m)) k++;
      return k;
    };
  if (Math.max(...lh) - lo <= 7)
    notes.forEach((x) => {
      if (x.hand === 'L') x.finger = 5 - white(lo, x.pitch);
    });
  return fingerNotes(notes, 66);
}
/* the key signature: the major key's name, as everywhere in the game */
const progKey = (P) =>
  typeof P.key === 'number'
    ? P.key
      ? 'G'
      : 'C'
    : FIF(P.key.t - (P.key.minor ? 3 : 0))
        .replace('♭', 'b')
        .replace('♯', '#');
/* the chord's name over the notes, in the place a song has its words: what it is and what it does */
function warmNames(pi, st) {
  const P = progOf(pi),
    n = WSTAGE[st][2],
    out = [];
  for (let r = 0, t = 0; r < (n === 4 ? 3 : 4); r++) {
    for (let c = 0; c < n; c++, t += 4) {
      const A = chordAbout(P.ch[c], P.key);
      out.push({ a: t, w: [[t, A.long + ' · ' + A.job]] });
    }
    if (n < 4) t += 4;
  }
  return out;
}
/* the chords of a step he has not read about yet come up as cards first */
function warmGo(st) {
  const w = warmSave(),
    P = progOf(progNow(w)),
    k = st == null ? w.stage[progNow(w)] || 0 : st,
    list = P.ch.slice(0, WSTAGE[Math.min(k, WSTAGE.length - 1)][2]),
    at = list.findIndex((c) => !(w.seen || {})[c[0]]);
  if (at < 0) startWarm('chords', st);
  else warmCard(at, () => startWarm('chords', st), 'Start the drill');
}
/* a set may use a chord twice: one card, one button */
const chOnce = (ch) => ch.filter((c, i) => ch.findIndex((x) => x[0] === c[0]) === i);
function warmCard(at, start, startT) {
  const w = warmSave(),
    P = progOf(progNow(w));
  const list = chOnce(P.ch);
  chordCard(list, {
    key: P.key,
    at: list.findIndex((c) => c[0] === P.ch[at][0]),
    start,
    startT,
    seen: (name) => {
      w.seen = w.seen || {};
      if (w.seen[name]) return;
      w.seen[name] = 1;
      persist();
    },
  });
}
function warmImprov() {
  const notes = [];
  for (let b = 0; b < 320; b += 2)
    notes.push({
      pitch: b % 4 === 0 ? 48 : 55,
      start: b,
      len: 1.8,
      hand: 'L',
      finger: b % 4 === 0 ? 5 : 1,
      vel: 0.5,
    });
  return notes;
}
function startWarm(kind, arg) {
  const w = warmSave();
  let L;
  current = null;
  $('warmMsg').innerHTML = '';
  if (kind === 'five')
    L = {
      id: 'warm-five-' + arg,
      title:
        'Five-finger drill · ' +
        (arg === 'R' ? 'right hand' : 'left hand') +
        ' · ' +
        w.bpm[arg] +
        ' a minute',
      tempo: w.bpm[arg],
      timeSig: [4, 4],
      key: 'C',
      notes: warmFive(arg),
      skills: [],
      warm: { kind, hand: arg },
    };
  else if (kind === 'chords') {
    const pi = progNow(w),
      st = Math.min(arg == null ? w.stage[pi] || 0 : arg, WSTAGE.length - 1);
    L = {
      id: 'warm-chords',
      title: progOf(pi).name + ' · ' + WSTAGE[st][0],
      tempo: 66,
      timeSig: [4, 4],
      key: progKey(progOf(pi)),
      notes: warmChords(pi, st),
      lyr: warmNames(pi, st),
      skills: [],
      warm: { kind, st, pi },
    };
  } else
    L = {
      id: 'warm-improv',
      title: 'Improvise: left hand rocks C and G, right hand plays any white keys',
      tempo: 80,
      timeSig: [4, 4],
      key: 'C',
      notes: warmImprov(),
      skills: [],
      improv: true,
      warm: { kind },
    };
  startGame('perform', kind === 'improv' ? 'take' : null, L);
  if (kind === 'improv' && game) {
    game.lo = 48;
    game.hi = 84;
    resize();
  }
}
function warmTally(bit) {
  const w = warmSave(),
    d = today(),
    had = w.days[d] || 0;
  let xp = 0;
  if (!(had & bit)) {
    w.days[d] = had | bit;
    xp = 20;
    const k = wWeek(d),
      cnt = [1, 2, 4].map((b) => Object.keys(w.days).filter((x) => wWeek(x) === k && w.days[x] & b).length);
    if (!w.bonus[k] && cnt.every((c) => c >= 5)) {
      w.bonus[k] = 1;
      xp += 100;
    }
    save.xp += xp;
    touchStreak();
  }
  persist();
  return xp;
}
function warmEven(G) {
  /* how even the run was, from the gaps between the fast notes and how hard each finger struck */ const R = (
      G.rec || []
    )
      .slice()
      .sort((a, b) => a.t - b.t),
    N = G.notes.filter((n) => n.wi != null),
    gaps = [],
    byF = {};
  let ri = 0,
    prev = null;
  N.forEach((n) => {
    if (!n.state) {
      prev = null;
      return;
    }
    while (ri < R.length && R[ri].m !== n.pitch) ri++;
    const r = R[ri];
    if (!r) return;
    ri++;
    (byF[n.wf] = byF[n.wf] || { v: [], g: [] }).v.push(r.vel);
    if (prev && n.wi > 0) {
      const g = (r.t - prev.t) / (G.spb * 500);
      gaps.push(g);
      byF[n.wf].g.push(g);
    }
    prev = r;
  });
  if (gaps.length < 20) return null;
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length,
    m = mean(gaps),
    sd = Math.sqrt(mean(gaps.map((g) => (g - m) * (g - m)))),
    even = Math.max(0, Math.min(100, Math.round(100 - (sd / m) * 250))),
    F = Object.keys(byF).map((f) => ({
      f: +f,
      v: mean(byF[f].v),
      late: byF[f].g.length ? mean(byF[f].g) / m : 1,
    })),
    vAll = mean(F.map((x) => x.v)),
    soft = F.slice().sort((a, b) => a.v - b.v)[0],
    late = F.slice().sort((a, b) => b.late - a.late)[0],
    FN = ['', 'thumb', 'second finger', 'middle finger', 'fourth finger', 'pinky'],
    tips = [];
  if (soft && vAll > 0 && soft.v < vAll * 0.85 && G.cur && G.cur.src === 'midi')
    tips.push(
      `Your ${FN[soft.f]} is the quietest: about ${Math.round((1 - soft.v / vAll) * 100)}% softer than the rest.`,
    );
  if (late && late.late > 1.08) tips.push(`You arrive late on the ${FN[late.f]}.`);
  if (m < 0.93) tips.push('You are rushing ahead of the beat.');
  return { even, tips };
}
function warmFinish(G) {
  const w = warmSave(),
    K = G.L.warm,
    total = G.notes.length,
    hit = G.notes.filter((n) => n.state === 1 || n.state === 2).length,
    acc = total ? hit / total : 0;
  let h = '',
    xp = 0;
  if (K.kind === 'improv') {
    xp = warmTally(4);
    h =
      '<b>Improvising done.</b> Nobody was counting. Keep any little shape you liked: play it again tomorrow.';
  } else if (acc < 0.5)
    h = `<b>${K.kind === 'five' ? 'Five-finger drill' : 'Chords'}: ${hit} of ${total} notes.</b> That one does not count yet. Have another go, it only needs to be mostly there.`;
  else if (K.kind === 'five') {
    /* each hand is marked for today (8 right, 16 left); the drill counts, with its XP, once both hands are done */
    const d = today(),
      hb = K.hand === 'R' ? 8 : 16;
    w.days[d] = (w.days[d] || 0) | hb;
    if ((w.days[d] & 24) === 24) xp = warmTally(1);
    const E = warmEven(G),
      up = acc >= 0.95 && E && E.even >= 80 && w.bpm[K.hand] < WBPM1;
    if (up) w.bpm[K.hand] = Math.min(WBPM1, w.bpm[K.hand] + 6);
    persist();
    h = `${(w.days[d] & 24) === 24 ? '<b>Both hands done: the five-finger drill counts for today.</b> ' : `<b>${K.hand === 'R' ? 'Right hand done. Now the left hand.' : 'Left hand done. Now the right hand.'}</b> `}<b>${K.hand === 'R' ? 'Right' : 'Left'} hand: ${hit} of ${total} notes${E ? ' · evenness ' + E.even + '%' : ''}.</b> ${E ? E.tips.join(' ') : ''} ${up ? '<span style="color:' + UI.good + '">Clean and even: next time it runs at ' + w.bpm[K.hand] + ' a minute.</span>' : acc < 0.95 ? 'It speeds up once 95% of the notes land.' : E && E.even < 80 ? 'It speeds up once the evenness reaches 80%. Slow wrists, not fast fingers.' : ''}`;
  } else {
    xp = warmTally(2);
    const cur = w.stage[K.pi] || 0,
      up = acc >= 0.9 && K.st === cur && cur < WSTAGE.length - 1;
    if (up) w.stage[K.pi] = cur + 1;
    persist();
    h = `<b>${progOf(K.pi).name}: ${hit} of ${total} notes.</b> ${up ? '<span style="color:' + UI.good + '">Got it. Next: ' + WSTAGE[cur + 1][0].toLowerCase() + '.</span>' : acc >= 0.9 && K.st >= WSTAGE.length - 1 ? 'That is the whole ladder for these chords. Keep them warm, or pick the next set of four.' : acc < 0.9 ? 'The next step opens at 90%. Same again tomorrow is fine: he suggests a week per song.' : ''}`;
  }
  renderWarm();
  $('warmMsg').innerHTML = h + (xp ? ' <b style="color:var(--gold)">+' + xp + ' XP</b>' : '');
  if (xp) chime(true);
}
function renderWarm() {
  /* copied from design/screens/warmup.html: three drill rows, the streak panel, the twelve-week sheet */
  const w = warmSave(),
    d = today(),
    had = w.days[d] || 0,
    k = Math.max(0, wWeek(d)),
    pi = progNow(w),
    st = Math.min(w.stage[pi] || 0, WSTAGE.length - 1),
    P = progOf(pi),
    cnt = (wkI, b) => Object.keys(w.days).filter((x) => wWeek(x) === wkI && w.days[x] & b).length,
    nToday = [1, 2, 4].filter((b) => had & b).length,
    streak = streakNow(),
    rk = arcRank(),
    /* which hands of the five-finger drill are done today (a day counted before hands were marked counts as both) */
    hDone = { R: !!(had & 8) || !!(had & 1), L: !!(had & 16) || !!(had & 1) },
    hNext = !hDone.R ? 'R' : !hDone.L ? 'L' : '';
  $('warmChip').innerHTML = 'Week ' + (k + 1) + `<span class="vh"> · ${nToday} of 3 today</span>`;
  $('warmToday').innerHTML =
    'Today ' +
    [1, 2, 4].map((b) => `<span class="dot${had & b ? ' on' : ''}" aria-hidden="true"></span>`).join('');
  $('warmXp').innerHTML =
    `<span class="xp">${wallet().toLocaleString()} XP</span><span class="sep">·</span>${rk[1]}<span class="sep">·</span>${arcStars()} ★`;
  $('warmNote').textContent = 'Ten minutes. The drills never change; only the speed and the chords do.';
  const row = (n, title, mins, bit, body, btns) =>
    `<div class="song wrow${had & bit ? ' done' : ''}"><div class="wNum" aria-hidden="true">${n}</div><div class="wText"><div class="wHead"><span class="t"><span class="vh">${n}. </span>${title}</span><span class="wMins">${mins}</span><span class="wDone">${had & bit ? 'Done today' : bit === 1 && hDone.R ? 'Right hand done · left hand next' : bit === 1 && hDone.L ? 'Left hand done · right hand next' : 'Not yet today'}</span></div><div class="wBody">${body}</div></div><div class="wBtns">${btns}</div></div>`;
  $('warmBody').innerHTML =
    '<div class="wCols"><div class="wRows">' +
    row(
      1,
      'Five-finger drill',
      '2 minutes a hand',
      1,
      'Up to the pinky and back, twice, then one key higher. Play it with the wrist: down and out toward the pinky, up and in toward the thumb. Scored on how even the notes are.',
      ['R', 'L']
        .map(
          (hd) =>
            `<button class="mBtn${hNext === hd ? ' prim' : ''}${hDone[hd] ? ' got' : ''}" data-warm="five" data-arg="${hd}">${hDone[hd] ? '✓ ' : ''}${hd === 'R' ? 'Right' : 'Left'} hand · ${w.bpm[hd]}<span class="vh"> a minute${hDone[hd] ? ', done today' : ''}</span></button>`,
        )
        .join(''),
    ) +
    row(
      2,
      'Chord changes',
      '4 minutes',
      2,
      `<div class="wSets" role="group" aria-label="Which chords">${PROG_ORDER.map((i) => `<button data-prog="${i}" aria-pressed="${i === pi}">${PROGS[i].label}</button>`).join('')}<select id="warmSong" aria-label="The chords of a song"${typeof pi === 'string' ? ' class="on"' : ''}><option value="">From a song…</option>${songOpts(pi)}</select></div>${P.why} Step ${st + 1} of ${WSTAGE.length}: ${WSTAGE[st][0].toLowerCase()}.<div class="wChs"><span>Tap a chord to see what it is:</span>${P.ch
        .map((c, i) =>
          P.ch.findIndex((x) => x[0] === c[0]) !== i
            ? ''
            : `<button data-chord="${i}" aria-label="What is ${chordAbout(c, P.key).long}?">${c[0]}</button>`,
        )
        .join('')}</div>`,
      `<button class="mBtn prim" data-warm="chords">Play step ${st + 1}</button>${st > 0 ? `<button class="mBtn" data-warm="chords" data-arg="${st - 1}">Step ${st} again</button>` : ''}`,
    ) +
    row(
      3,
      'Improvise',
      '4 minutes, not scored',
      4,
      'Left hand rocks between C and G. Right hand plays any white keys. Nothing you play can be wrong.',
      '<button class="mBtn prim" data-warm="improv">Start<span class="vh"> the 4 minutes</span></button>',
    ) +
    '</div>' +
    `<div class="wStreak"><span class="rLab">Current streak</span><span class="wBigN">${streak}</span><span class="wDays">${streak === 1 ? 'Day' : 'Days'}</span><span class="wSmall">Each drill earns 20 XP the first time each day. A five-day week earns 100 more.</span></div></div>` +
    `<div class="wSheet"><div class="wSheetH"><span>Twelve weeks</span><span>Five days a week is the goal; seven is a bonus.</span></div><div style="overflow-x:auto"><table><tr><td></td>${Array.from({ length: 12 }, (_, i) => `<td class="wk${i === k ? ' now' : ''}">W${i + 1}</td>`).join('')}</tr>${[
      ['Five-finger', 1],
      ['Chords', 2],
      ['Improvise', 4],
    ]
      .map(
        (r) =>
          `<tr><td class="wName">${r[0]}</td>${Array.from({ length: 12 }, (_, i) => {
            const c = cnt(i, r[1]);
            return `<td><div class="wCell${c >= 5 ? ' full' : i === k ? ' now' : ''}">${c >= 5 ? '✓' : c || ''}</div></td>`;
          }).join('')}</tr>`,
      )
      .join('')}</table></div></div>`;
  show('warm');
}
$('warmBody').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.prog) {
    progSet(+b.dataset.prog);
    renderWarm();
  } else if (b.dataset.chord) warmCard(+b.dataset.chord);
  else if (b.dataset.warm === 'chords') warmGo(b.dataset.arg != null ? +b.dataset.arg : null);
  else if (b.dataset.warm)
    startWarm(
      b.dataset.warm,
      b.dataset.warm === 'five' ? b.dataset.arg : b.dataset.arg != null ? +b.dataset.arg : null,
    );
};
/* starred songs first, then his own, then the rest */
const songOpts = (pi) =>
  ARC.slice()
    .sort((a, b) => isFav(b.id) - isFav(a.id) || !!b.mine - !!a.mine)
    .map(
      (s) => `<option value="${s.id}"${pi === 'song:' + s.id ? ' selected' : ''}>${hesc(s.title)}</option>`,
    )
    .join('');
$('warmBody').onchange = (e) => {
  if (e.target.id !== 'warmSong' || !e.target.value) return;
  const k = 'song:' + e.target.value;
  if (progOf(k)) progSet(k);
  else toast('This one stays on a single chord');
  renderWarm();
};
$('warmBack').onclick = () => show('title');
$('btnWarm').onclick = () => {
  initAudio();
  initMidi();
  renderWarm();
  if (cloud) cloudSync();
};
