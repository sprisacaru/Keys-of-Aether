// Warm-up: the three daily drills and the goal sheet.
'use strict';
/* ---------- Warm-up: the same three drills every day (after Zach Evans's ten-minute morning routine) ---------- */
const WKEYS = [0, 2, 4, 5, 7, 9, 11],
  wk = (i) => 12 * Math.floor(i / 7) + WKEYS[i % 7] /* i-th white key above a C */,
  WBPM0 = 60,
  WBPM1 = 132;
const PROGS = [
  {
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
    name: 'G · D · Em · C',
    why: 'The same four chords as the first set, starting from home. Listen to how different it feels.',
    ch: [
      ['G', [62, 67, 71], 43],
      ['D', [62, 66, 69], 50],
      ['Em', [64, 67, 71], 52],
      ['C', [64, 67, 72], 48],
    ],
  },
];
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
  const P = PROGS[pi],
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
  return notes;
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
    const st = Math.min(arg == null ? w.stage[w.prog] || 0 : arg, WSTAGE.length - 1);
    L = {
      id: 'warm-chords',
      title: PROGS[w.prog].name + ' · ' + WSTAGE[st][0],
      tempo: 66,
      timeSig: [4, 4],
      key: w.prog === 1 ? 'C' : 'G',
      notes: warmChords(w.prog, st),
      skills: [],
      warm: { kind, st },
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
    xp = warmTally(1);
    const E = warmEven(G),
      up = acc >= 0.95 && E && E.even >= 80 && w.bpm[K.hand] < WBPM1;
    if (up) w.bpm[K.hand] = Math.min(WBPM1, w.bpm[K.hand] + 6);
    persist();
    h = `<b>Five-finger drill, ${K.hand === 'R' ? 'right' : 'left'} hand: ${hit} of ${total} notes${E ? ' · evenness ' + E.even + '%' : ''}.</b> ${E ? E.tips.join(' ') : ''} ${up ? '<span style="color:' + UI.good + '">Clean and even: next time it runs at ' + w.bpm[K.hand] + ' a minute.</span>' : acc < 0.95 ? 'It speeds up once 95% of the notes land.' : E && E.even < 80 ? 'It speeds up once the evenness reaches 80%. Slow wrists, not fast fingers.' : ''}`;
  } else {
    xp = warmTally(2);
    const cur = w.stage[w.prog] || 0,
      up = acc >= 0.9 && K.st === cur && cur < WSTAGE.length - 1;
    if (up) w.stage[w.prog] = cur + 1;
    persist();
    h = `<b>${PROGS[w.prog].name}: ${hit} of ${total} notes.</b> ${up ? '<span style="color:' + UI.good + '">Got it. Next: ' + WSTAGE[cur + 1][0].toLowerCase() + '.</span>' : acc >= 0.9 && K.st >= WSTAGE.length - 1 ? 'That is the whole ladder for these chords. Keep them warm, or pick the next set of four.' : acc < 0.9 ? 'The next step opens at 90%. Same again tomorrow is fine: he suggests a week per song.' : ''}`;
  }
  renderWarm();
  $('warmMsg').innerHTML =
    `<div class="card" style="border-color:var(--gold);margin:0 0 10px"><p style="margin:0">${h}${xp ? ` <b style="color:var(--gold)">+${xp} XP</b>` : ''}</p></div>`;
  if (xp) chime(true);
}
function renderWarm() {
  const w = warmSave(),
    d = today(),
    had = w.days[d] || 0,
    k = Math.max(0, wWeek(d)),
    st = Math.min(w.stage[w.prog] || 0, WSTAGE.length - 1),
    P = PROGS[w.prog],
    cnt = (wkI, b) => Object.keys(w.days).filter((x) => wWeek(x) === wkI && w.days[x] & b).length,
    tick = (b) =>
      had & b
        ? '<b style="color:' + UI.good + '">✓ done today</b>'
        : '<span style="opacity:.7">not yet today</span>';
  $('warmChip').textContent =
    'Week ' + (k + 1) + ' · ' + [1, 2, 4].filter((b) => had & b).length + ' of 3 today';
  $('warmNote').textContent =
    'Ten minutes, the same three drills every day. The drills never change; only the speed and the chords do. Each one earns 20 XP the first time each day, and a week with five days of all three earns 100 more.';
  const card = (n, title, mins, bit, body, btns) =>
    `<div class="card song" style="border-color:${had & bit ? UI.good : 'var(--line)'}"><div class="t">${n}. ${title}</div><div class="small"><b style="color:var(--gold)">${mins}</b> · ${tick(bit)}</div><p class="small" style="margin:8px 0">${body}</p><div class="rowb">${btns}</div></div>`;
  $('warmBody').innerHTML =
    '<div class="tierSongs">' +
    card(
      1,
      'Five-finger drill',
      'about 2 minutes a hand',
      1,
      'Thumb on C: up to the pinky and back, twice. Then start one key higher, and again, until the thumb reaches the next C. <b>Play it with the wrist, not the fingers:</b> as you move toward the pinky let the wrist sink down and out, and as you come back let it rise up and in, one slow circle. That keeps the pinky curved and strong instead of straight and weak. The game cannot see your wrist; it listens for how even the notes are.',
      `<button class="gold" data-warm="five" data-arg="R">Right hand · ${w.bpm.R} a minute</button><button class="gold" data-warm="five" data-arg="L">Left hand · ${w.bpm.L} a minute</button>`,
    ) +
    card(
      2,
      'Chord changes',
      'about 4 minutes',
      2,
      `<b>${P.name}.</b> ${P.why} The chords are set close together so the hand barely moves. You build them up a step at a time: two chords, then three, then four; the right hand, then the left, then both. <b>Step ${st + 1} of ${WSTAGE.length}: ${WSTAGE[st][0].toLowerCase()}.</b>`,
      `<button class="gold" data-warm="chords">Play step ${st + 1}</button>${st > 0 ? `<button class="ghost" data-warm="chords" data-arg="${st - 1}">Step ${st} again</button>` : ''}<button class="ghost" data-prog="1">Other chords ▸</button>`,
    ) +
    card(
      3,
      'Improvise',
      '4 minutes, not scored',
      4,
      'Left hand: pinky on C, thumb on G, rocking slowly between the two. Right hand: any white keys at all. Nothing you play can be wrong. Make something up, and when a shape pleases you, play it again.',
      '<button class="gold" data-warm="improv">Start the 4 minutes</button>',
    ) +
    '</div>' +
    `<div class="card" style="margin-top:10px"><div class="t" style="font-size:15px">Twelve weeks · five days a week is the goal, seven is a bonus</div><div style="overflow-x:auto"><table style="border-collapse:collapse;margin-top:8px;font-size:12px"><tr><td></td>${Array.from({ length: 12 }, (_, i) => `<td style="padding:2px 6px;text-align:center;${i === k ? 'color:var(--gold);font-weight:700' : 'opacity:.7'}">W${i + 1}</td>`).join('')}</tr>${[
      ['Five-finger', 1],
      ['Chords', 2],
      ['Improvise', 4],
    ]
      .map(
        (r) =>
          `<tr><td style="padding:3px 8px 3px 0;white-space:nowrap">${r[0]}</td>${Array.from(
            { length: 12 },
            (_, i) => {
              const c = cnt(i, r[1]);
              return `<td style="padding:2px"><div style="width:34px;height:26px;border-radius:6px;border:1px solid ${c >= 5 ? UI.good : i === k ? 'var(--gold)' : 'var(--line)'};background:${c >= 5 ? 'rgba(' + UI.goodRgb + ',.18)' : 'transparent'};display:flex;align-items:center;justify-content:center;color:${c >= 5 ? UI.good : UI.soft}">${c >= 5 ? '✓' + (c > 5 ? c : '') : c || ''}</div></td>`;
            },
          ).join('')}</tr>`,
      )
      .join('')}</table></div></div>`;
  show('warm');
}
$('warmBody').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.prog) {
    const w = warmSave();
    w.prog = (w.prog + 1) % PROGS.length;
    persist();
    renderWarm();
  } else if (b.dataset.warm)
    startWarm(
      b.dataset.warm,
      b.dataset.warm === 'five' ? b.dataset.arg : b.dataset.arg != null ? +b.dataset.arg : null,
    );
};
$('warmBack').onclick = () => show('title');
$('warmToJ').onclick = () => $('btnStart').click();
$('warmToA').onclick = () => $('btnArcade').click();
$('btnWarm').onclick = () => {
  initAudio();
  initMidi();
  renderWarm();
  if (cloud) cloudSync();
};
