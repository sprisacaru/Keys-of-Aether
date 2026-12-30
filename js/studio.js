// Studio: practise part of any song. He picks the song, the bars, the hands and the speed; those bars then go round
// until he stops. The speed, the hands and the bars can be changed on the play screen, playing or paused. No score,
// no XP, nothing locked, and nothing here touches his records.
'use strict';
const ST_KEY = 'koa_studio_v1' /* the last set-up of each song, on this device only */,
  ST_MIN = 20,
  ST_MAX = 120,
  ST_HANDS = [
    ['R', 'Right'],
    ['L', 'Left'],
    ['B', 'Both'],
  ];
let sud = null; /* { s: song, lv: its full score, bar, bars, set: { a, n, h, f, rest, along } } */
const sudMem = () => {
  try {
    const o = JSON.parse(localStorage.getItem(ST_KEY) || '{}');
    return o && typeof o === 'object' && !Array.isArray(o) ? o : {};
  } catch (e) {
    return {};
  }
};
/* a set-up made safe for this song: a: first bar (from 0), n: how many, h: hands, f: speed in percent */
function sudFit(o, bars, hasR, hasL) {
  const int = (v, d, lo, hi) => Math.max(lo, Math.min(hi, Number.isFinite(+v) ? Math.round(+v) : d)),
    p = o || {},
    n = int(p.n, 2, 1, bars),
    can = { R: hasR, L: hasL, B: hasR && hasL };
  return {
    a: int(p.a, 0, 0, bars - n),
    n,
    h: can[p.h] ? p.h : can.R ? 'R' : 'L',
    f: Math.round(int(p.f, 60, ST_MIN, ST_MAX) / 5) * 5,
    rest: !!p.rest,
    along: !!p.along,
  };
}
/* the notes of the chosen bars, moved to the start and cut where the bars end */
const sudCut = (notes, a, span) =>
  notes
    .filter((n) => n.start >= a - 1e-6 && n.start < a + span - 1e-6)
    .map((n) =>
      Object.assign({}, n, {
        start: Math.max(0, n.start - a),
        len: Math.max(0.05, Math.min(n.len, a + span - n.start)),
      }),
    );
/* The bars, laid end to end as many times as fit in about 1,200 notes, so the next time round is always in sight.
   Returns { notes, pedal, tm, guide, lap (beats from one start to the next), laps } */
function sudChart(lv, set, bar, guide) {
  const at = set.a * bar,
    span = set.n * bar,
    lap = span + (set.rest ? bar : 0),
    all = sudCut(lv.notes, at, span),
    mine = all.filter((n) => set.h === 'B' || n.hand === set.h),
    laps = mine.length ? Math.max(2, Math.min(60, Math.floor(1200 / mine.length))) : 0,
    tm0 = lv.tm && lv.tm.length ? lv.tm : null,
    out = { notes: [], pedal: [], tm: tm0 ? [] : null, guide: null, lap, laps };
  const rest = set.along
      ? all
          .filter((n) => !mine.includes(n))
          .map((n) => [n.pitch, n.start, n.len])
          .concat(
            (guide || [])
              .filter((g) => g[1] >= at - 1e-6 && g[1] < at + span - 1e-6)
              .map((g) => [g[0], g[1] - at, Math.min(g[2], at + span - g[1])]),
          )
          .sort((x, y) => x[1] - y[1])
      : [],
    ped = (lv.pedal || [])
      .filter((p) => p[1] > at + 1e-6 && p[0] < at + span - 1e-6)
      .map((p) => [Math.max(0, p[0] - at), Math.min(span, p[1] - at)]);
  /* the speed where the bars begin, then every change inside them */
  let v0 = 1;
  (tm0 || []).forEach((x) => {
    if (x[0] <= at + 1e-6) v0 = x[1];
  });
  if (rest.length) out.guide = [];
  for (let k = 0; k < laps; k++) {
    const t = k * lap;
    mine.forEach((n) => out.notes.push(Object.assign({}, n, { start: n.start + t, lapN: k })));
    ped.forEach((p) => out.pedal.push([p[0] + t, p[1] + t]));
    rest.forEach((g) => out.guide.push([g[0], g[1] + t, g[2]]));
    if (tm0) {
      out.tm.push([t, v0]);
      tm0.forEach((x) => {
        if (x[0] > at + 1e-6 && x[0] < at + span - 1e-6) out.tm.push([x[0] - at + t, x[1]]);
      });
    }
  }
  return out;
}
/* The song in parts of four bars (eight in a long song). Parts with mostly the same notes carry the same letter. */
function sudParts(notes, bar, bars) {
  const w = bars > 48 ? 8 : 4,
    out = [],
    seen = [];
  for (let a = 0; a < bars; a += w) {
    const set = new Set(
      sudCut(notes, a * bar, w * bar).map((n) => n.pitch + '@' + Math.round(n.start * 12) + n.hand),
    );
    let of = seen.find((x) => {
      let same = 0;
      set.forEach((k) => (same += x.set.has(k)));
      return set.size && same / Math.max(set.size, x.set.size) >= 0.75; /* a guess */
    });
    if (!of) {
      const i = seen.length;
      of = {
        set,
        name:
          (i >= 26 ? String.fromCharCode(64 + Math.floor(i / 26)) : '') + String.fromCharCode(65 + (i % 26)),
      };
      seen.push(of);
    }
    out.push({ a, n: Math.min(w, bars - a), name: of.name });
  }
  return out;
}
const sudBars = (a, n) => (n === 1 ? 'Bar ' + (a + 1) : 'Bars ' + (a + 1) + ' to ' + (a + n));

/* ---- choosing a song ---- */
function renderStudio() {
  sud = null;
  $('sudTitle').textContent = 'Studio';
  $('sudBackT').textContent = 'Menu';
  $('sudList').style.display = '';
  $('sudSet').style.display = 'none';
  const mem = sudMem(),
    row = (s) => {
      const m = mem[s.id];
      return `<button class="song sudRow" data-sud="${s.id}"><span class="t">${hesc(s.title)}${s.mine && s.ver ? ' · ' + hesc(s.ver) : ''}</span><span class="sKind">${s.mine ? 'Your file' : hesc(s.by)}${m ? ' · last: ' + sudBars(+m.a || 0, +m.n || 1).toLowerCase() + ', ' + (+m.f || 60) + '%' : ''}</span>${lvDotsRow(s)}</button>`;
    },
    part = (name, L) =>
      L.length
        ? `<div class="tierH"><h2 class="disp">${name}</h2><span class="hair" aria-hidden="true"></span></div><div class="sudSongs">${L.sort(byHard).map(row).join('')}</div>`
        : '';
  $('sudList').innerHTML =
    '<div class="arcLine">Pick any song, choose the bars, and they go round until you stop. No score and no XP, and every song is open here.</div>' +
    part(
      'Starred',
      ARC.filter((s) => isFav(s.id)),
    ) +
    part(
      'Your files',
      ARC.filter((s) => s.mine && !isFav(s.id)),
    ) +
    part(
      'Built in',
      ARC.filter((s) => !s.mine && !isFav(s.id)),
    );
  show('studio');
  window.scrollTo(0, 0);
}
/* ---- choosing the bars ---- */
function sudOpen(id) {
  const s = ARC.find((x) => x.id === id);
  if (!s) return;
  const lv = arcLv(fingerSong(s), 3),
    bar = s.timeSig[0],
    bars = Math.max(1, Math.ceil(Math.max(...lv.notes.map((n) => n.start)) / bar + 1e-6));
  sud = {
    s,
    lv,
    bar,
    bars,
    hasR: lv.notes.some((n) => n.hand !== 'L'),
    hasL: lv.notes.some((n) => n.hand === 'L'),
  };
  sud.set = sudFit(sudMem()[id], bars, sud.hasR, sud.hasL);
  sud.parts = sudParts(lv.notes, bar, bars);
  sudShow();
}
function sudShow() {
  $('sudTitle').textContent = sud.s.title;
  $('sudBackT').textContent = 'Songs';
  $('sudList').style.display = 'none';
  $('sudSet').style.display = '';
  $('sudParts').innerHTML = sud.parts
    .map(
      (p, i) =>
        `<button data-part="${i}" aria-label="Part ${p.name}, ${sudBars(p.a, p.n).toLowerCase()}"><b>${p.name}</b> ${p.a + 1}${p.n > 1 ? '–' + (p.a + p.n) : ''}</button>`,
    )
    .join('');
  show('studio');
  sudDraw();
  window.scrollTo(0, 0);
}
/* change the set-up, keep it for next time, and show it wherever it is showing */
function sudChange(o) {
  sud.set = sudFit(Object.assign({}, sud.set, o), sud.bars, sud.hasR, sud.hasL);
  const m = sudMem();
  m[sud.s.id] = sud.set;
  stSet(ST_KEY, JSON.stringify(m));
  if (game && game.L.studio) sudPanel();
  else sudDraw();
}
const sudSeg = (attr, list, on, off) =>
  list
    .map(
      ([k, t]) =>
        `<button data-${attr}="${k}" aria-pressed="${k === on}"${off && off(k) ? ' disabled' : ''}>${t}</button>`,
    )
    .join('');
const sudNoHand = (h) =>
  (h === 'R' && !sud.hasR) || (h === 'L' && !sud.hasL) || (h === 'B' && !(sud.hasR && sud.hasL));
const sudTempo = () => Math.round((sud.lv.tempo * sud.set.f) / 100);
function sudDraw() {
  const { set, bars } = sud;
  $('sudWhat').textContent = sudBars(set.a, set.n) + ' of ' + bars;
  $('sudFrom').textContent = set.a + 1;
  $('sudTo').textContent = set.a + set.n;
  $('sudLen').innerHTML = sudSeg(
    'len',
    [1, 2, 4, 8]
      .filter((n) => n < bars)
      .map((n) => [n, n + (n === 1 ? ' bar' : ' bars')])
      .concat([[bars, 'Whole song']]),
    set.n,
  );
  $('sudHands').innerHTML = sudSeg('hand', ST_HANDS, set.h, sudNoHand);
  $('sudSpeed').value = set.f;
  $('sudSpeedN').textContent = set.f + '%';
  $('sudSpeedB').textContent = sudTempo() + ' beats a minute';
  $('sudAlong').checked = set.along;
  $('sudRest').checked = set.rest;
  $('sudParts')
    .querySelectorAll('button')
    .forEach((b) => {
      const p = sud.parts[+b.dataset.part];
      b.setAttribute('aria-pressed', set.a === p.a && set.n === p.n);
    });
  /* the chords in these bars */
  const H = songChords(sud.s),
    a = set.a * sud.bar,
    z = a + set.n * sud.bar,
    here = H ? [...new Set(H.list.filter((c) => c.b > a + 1e-6 && c.a < z - 1e-6).map((c) => c.name))] : [];
  $('sudChords').innerHTML = here.length
    ? here
        .slice(0, 8)
        .map((n) => `<button data-chord="${n}">${n}</button>`)
        .join('') + (here.length > 8 ? `<span>and ${here.length - 8} more</span>` : '')
    : '';
  $('sudChRow').style.display = here.length ? '' : 'none';
  const none = !sudChart(sud.lv, Object.assign({}, set, { along: false }), sud.bar).notes.length;
  $('sudGo').disabled = none;
  $('sudNone').textContent = none
    ? `There is nothing for the ${set.h === 'L' ? 'left' : set.h === 'R' ? 'right' : ''} hand${set.h === 'B' ? 's' : ''} in ${sudBars(set.a, set.n).toLowerCase()}.`
    : '';
  sudRoll();
}
/* the whole song as a picture: right hand and left hand in their colours, the chosen bars lit */
function sudRoll() {
  const cv = $('sudCv'),
    W = cv.clientWidth,
    H = cv.clientHeight;
  if (!W) return;
  const d = dprNow(),
    g = cv.getContext('2d'),
    { lv, bar, bars, set } = sud,
    len = bars * bar,
    ps = lv.notes.map((n) => n.pitch),
    lo = Math.min(...ps) - 2,
    hi = Math.max(...ps) + 2,
    top = 20,
    X = (t) => (t / len) * W,
    Y = (p) => top + ((hi - p) / (hi - lo)) * (H - top - 4);
  cv.width = Math.round(W * d);
  cv.height = Math.round(H * d);
  g.setTransform(d, 0, 0, d, 0, 0);
  const x0 = X(set.a * bar),
    x1 = X((set.a + set.n) * bar);
  g.fillStyle = 'rgba(' + UI.accentRgb + ',.16)';
  g.fillRect(x0, 0, x1 - x0, H);
  /* a line at each bar while they are far enough apart, and a number now and then */
  const every = [1, 2, 4, 8, 16, 32].find((k) => X(k * bar) >= 34) || 64;
  g.font = fontT(500, 11);
  g.textAlign = 'left';
  for (let b = 0; b < bars; b++) {
    const big = b % every === 0;
    if (!big && X(bar) < 7) continue;
    g.fillStyle = big ? 'rgba(160,170,230,.3)' : 'rgba(160,170,230,.12)';
    g.fillRect(X(b * bar), big ? 0 : top, 1, H);
    if (big) {
      g.fillStyle = UI.soft;
      g.fillText(b + 1, X(b * bar) + 4, 13);
    }
  }
  lv.notes.forEach((n) => {
    const on = n.start >= set.a * bar - 1e-6 && n.start < (set.a + set.n) * bar - 1e-6,
      hand = set.h === 'B' || set.h === n.hand;
    g.globalAlpha = on ? (hand ? 1 : 0.35) : 0.45;
    g.fillStyle = noteCol(n);
    g.fillRect(X(n.start), Y(n.pitch) - 1.5, Math.max(2, X(n.len) - 1), 3);
  });
  g.globalAlpha = 1;
  g.strokeStyle = UI.accent;
  g.lineWidth = 2;
  g.strokeRect(x0 + 1, 1, Math.max(2, x1 - x0 - 2), H - 2);
}
/* ---- playing ---- */
function sudPlay(listen) {
  if (!sud) return;
  const { s, lv, bar, set } = sud,
    use = listen ? Object.assign({}, set, { h: 'B', along: false, rest: false }) : set,
    C = sudChart(lv, use, bar, s.guide);
  if (!C.notes.length) return;
  const once = (list, at) => list.filter((x) => at(x) < C.lap - 1e-6);
  current = null;
  startGame(listen ? 'listen' : 'perform', null, {
    id: 'studio-' + s.id,
    title: s.title + (listen ? ' · studio' : ' · Studio'),
    tempo: (lv.tempo * set.f) / 100,
    tm: C.tm,
    kit: !!s.mine || !s.real,
    timeSig: s.timeSig,
    key: lv.key || s.key,
    notes: listen ? once(C.notes, (n) => n.start) : C.notes,
    pedal: listen ? once(C.pedal, (p) => p[0]) : C.pedal,
    guide: C.guide,
    skills: [],
    studio: { lap: C.lap, laps: C.laps, listen: !!listen },
  });
  sudPanel();
}
/* a new speed takes hold at once, wherever the music is */
function sudSpeed(f) {
  sudChange({ f });
  const G = game;
  if (!G || !G.L.studio) return;
  const spb = 60 / ((sud.lv.tempo * sud.set.f) / 100);
  if (G.tl) {
    G.tl = timeline(G.L.tm, spb);
    G.spb = G.tl.at(Math.max(0, G.beat));
  } else G.spb = spb;
  G.aud = null;
}
/* how one time round went: { hit, of } */
function sudLap(G, k) {
  let of = 0,
    hit = 0;
  for (const n of G.notes) {
    if (n.lapN !== k) continue;
    of++;
    if (n.state === 1 || n.state === 2) hit++;
  }
  return { hit, of };
}
/* called for every picture while Studio plays: notices the end of each time round */
function sudFrame(G) {
  const S = G.L.studio,
    k = Math.max(0, Math.min(S.laps - 1, Math.floor(G.beat / S.lap)));
  if (S.listen) return 'listening';
  /* judged once the last notes can no longer be hit */
  const done = Math.floor((G.beat - 0.4 / G.spb) / S.lap) - 1;
  if (done > (S.done == null ? -1 : S.done)) {
    S.done = done;
    S.last = sudLap(G, done);
    if (S.last.hit >= S.last.of / 2 && !S.day) {
      S.day = true; /* real practice: it counts for the day streak, and for nothing else */
      touchStreak();
      persist();
    }
    sudPanel();
  }
  return 'Round ' + (k + 1);
}
/* the bar he is in, in the song's own numbers */
function sudBar(G) {
  const S = G.L.studio,
    t = ((G.beat % S.lap) + S.lap) % S.lap,
    b = Math.min(sud.set.n - 1, Math.floor(t / sud.bar));
  return 'Bar ' + (sud.set.a + (G.beat < 0 ? 0 : b) + 1);
}
function sudPanel() {
  const G = game;
  if (!sud || !G || !G.L.studio) return;
  const { set, bars } = sud,
    L = G.L.studio.last;
  $('spBars').textContent = sudBars(set.a, set.n);
  $('spPrev').disabled = set.a <= 0;
  $('spNext').disabled = set.a + set.n >= bars;
  $('spHands').innerHTML = sudSeg('hand', ST_HANDS, set.h, sudNoHand);
  if (+$('spSpeed').value !== set.f) $('spSpeed').value = set.f;
  $('spSpeedN').textContent = set.f + '%';
  $('spLast').textContent = L
    ? L.hit === L.of
      ? 'Last time round: every note'
      : `Last time round: ${L.hit} of ${L.of} notes`
    : 'Goes round until you stop';
}
/* other bars or other hands need new notes: start them, or wait for Resume if he is paused */
function sudRestart(o) {
  const before = JSON.stringify(sud.set),
    paused = !!(game && game.paused);
  sudChange(o);
  if (JSON.stringify(sud.set) === before) return;
  if (!sudChart(sud.lv, Object.assign({}, sud.set, { along: false }), sud.bar).notes.length) {
    toast('Nothing for that hand in ' + sudBars(sud.set.a, sud.set.n).toLowerCase());
    sudChange(JSON.parse(before));
    return;
  }
  sudPlay();
  if (paused) pauseGame('hand');
}
const sudMove = (d) =>
  sudRestart({ a: Math.max(0, Math.min(sud.bars - sud.set.n, sud.set.a + d * sud.set.n)) });

$('btnStudio').onclick = () => {
  initAudio();
  initMidi();
  renderStudio();
};
$('sudBack').onclick = () => (sud ? renderStudio() : show('title'));
$('sudList').onclick = (e) => {
  const b = e.target.closest('[data-sud]');
  if (b) sudOpen(b.dataset.sud);
};
$('sudSet').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const D = b.dataset,
    { a, n } = sud.set,
    last = a + n;
  if (D.chord) {
    const s = sud.s,
      k = 'song:' + s.id,
      can = songProg(s);
    songCards(songChords(s), D.chord, {
      startT: 'Practise these chords in the Warm-up',
      start: can && (() => (progSet(k), renderWarm())),
    });
  } else if (D.part) sudChange(sud.parts[+D.part]);
  else if (D.len) sudChange({ n: +D.len });
  else if (D.hand) sudChange({ h: D.hand });
  else if (D.step === 'a-' && a > 0) sudChange({ a: a - 1, n: n + 1 });
  else if (D.step === 'a+' && n > 1) sudChange({ a: a + 1, n: n - 1 });
  else if (D.step === 'b-' && n > 1) sudChange({ n: n - 1 });
  else if (D.step === 'b+' && last < sud.bars) sudChange({ n: n + 1 });
  else if (D.step === 'f-') sudChange({ f: sud.set.f - 5 });
  else if (D.step === 'f+') sudChange({ f: sud.set.f + 5 });
};
$('sudSpeed').oninput = (e) => sudChange({ f: +e.target.value });
$('sudAlong').onchange = (e) => sudChange({ along: e.target.checked });
$('sudRest').onchange = (e) => sudChange({ rest: e.target.checked });
$('sudGo').onclick = () => sudPlay();
$('sudHear').onclick = () => sudPlay(true);
{
  /* a tap on the picture moves the chosen bars there; a drag chooses the bars it crosses */
  const cv = $('sudCv');
  let from = null;
  const at = (e) => {
    const r = cv.getBoundingClientRect();
    return Math.max(0, Math.min(sud.bars - 1, Math.floor(((e.clientX - r.left) / r.width) * sud.bars)));
  };
  cv.onpointerdown = (e) => {
    from = at(e);
    cv.setPointerCapture(e.pointerId);
    sudChange({ a: Math.min(from, sud.bars - sud.set.n) });
  };
  cv.onpointermove = (e) => {
    if (from == null) return;
    const b = at(e);
    if (b !== from) sudChange({ a: Math.min(from, b), n: Math.abs(b - from) + 1 });
  };
  cv.onpointerup = cv.onpointercancel = () => (from = null);
}
window.addEventListener('resize', () => {
  if (sud && !game && $('studio').classList.contains('on')) sudRoll();
});
$('spSpeed').oninput = (e) => sudSpeed(+e.target.value);
$('studioPanel').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled || !game || !game.L.studio) return;
  if (b.dataset.hand) sudRestart({ h: b.dataset.hand });
  else if (b.id === 'spSlow') sudSpeed(sud.set.f - 5);
  else if (b.id === 'spFast') sudSpeed(sud.set.f + 5);
  else if (b.id === 'spPrev') sudMove(-1);
  else if (b.id === 'spNext') sudMove(1);
};
