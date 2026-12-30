// Fix the hands of one of his own files: a piano roll of a few bars at a time, coloured by hand. Tap a note to move
// it to the other hand, drag across notes to move them together, hear the bars, or let the game guess the hands
// again for the whole song. The song stays his: changes go into his copy on this device (and his private save
// with cloud save on), never into the game's files.
'use strict';
let hf =
  null; /* { id, P (the packed song), hand: ['R'|'L', ...], undo: [[i, ...], ...], at (first bar), drag } */
const HF_KEY = 'koa_hands_page';
function hfBars() {
  return innerWidth < 700 ? 2 : 4;
}
function openHands(id) {
  const P = mySongs.find((x) => x.id === id);
  if (!P) return;
  hf = { id, P, hand: P.n.map((a) => (a[3] ? 'R' : 'L')), undo: [], at: 0, drag: null, guessSure: false };
  try {
    const o = JSON.parse(localStorage.getItem(HF_KEY) || '{}');
    if (o.id === id) hf.at = Math.max(0, Math.min(o.at || 0, hfLast()));
  } catch (e) {}
  $('hfName').textContent = P.title + (P.ver ? ' · ' + P.ver : '');
  show('handScr');
  hfDraw();
}
const hfBar = () => hf.P.timeSig[0] || 4;
const hfLast = () => Math.max(0, Math.ceil(hf.P.bars || 1) - hfBars());
const hfChanged = () => hf.P.n.reduce((t, a, i) => t + ((a[3] ? 'R' : 'L') !== hf.hand[i] ? 1 : 0), 0);
/* the notes on the page, and where everything is drawn */
function hfGeom() {
  const cv = $('hfCv'),
    W = cv.clientWidth,
    H = cv.clientHeight,
    bar = hfBar(),
    t0 = hf.at * bar,
    t1 = t0 + hfBars() * bar,
    idx = [];
  hf.P.n.forEach((a, i) => {
    if (a[1] < t1 - 1e-6 && a[1] + a[2] > t0 + 1e-6) idx.push(i);
  });
  let lo = 127,
    hi = 0;
  idx.forEach((i) => {
    lo = Math.min(lo, hf.P.n[i][0]);
    hi = Math.max(hi, hf.P.n[i][0]);
  });
  if (lo > hi) ((lo = 48), (hi = 72));
  /* at least two octaves showing, middle C kept in view so the hands have a reference */
  lo = Math.min(lo - 2, 58);
  hi = Math.max(hi + 2, 62);
  if (hi - lo < 24) {
    const mid = (hi + lo) / 2;
    lo = Math.floor(mid - 12);
    hi = lo + 24;
  }
  const kw = 34 /* the little keyboard down the left edge */,
    rowH = H / (hi - lo + 1),
    x = (t) => kw + ((t - t0) / (t1 - t0)) * (W - kw - 6),
    y = (p) => (hi - p) * rowH;
  return { cv, W, H, t0, t1, lo, hi, kw, rowH, x, y, idx, bar };
}
function hfDraw(play) {
  if (!hf) return;
  const g = hfGeom(),
    cv = g.cv,
    dpr = window.devicePixelRatio || 1;
  cv.width = Math.round(g.W * dpr);
  cv.height = Math.round(g.H * dpr);
  const c = cv.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, g.W, g.H);
  for (let p = g.lo; p <= g.hi; p++) {
    const blk = [1, 3, 6, 8, 10].includes(p % 12),
      yy = g.y(p);
    c.fillStyle = blk ? 'rgba(255,255,255,.025)' : 'rgba(255,255,255,.05)';
    c.fillRect(g.kw, yy, g.W - g.kw, g.rowH);
    c.fillStyle = blk ? '#1a1c2c' : '#e9ebf5';
    c.fillRect(0, yy + 0.5, blk ? g.kw * 0.62 : g.kw - 2, g.rowH - 1);
    if (p % 12 === 0) {
      c.fillStyle = UI.quiet;
      c.font = '500 9px ' + UI.fontText;
      c.fillText('C' + (p / 12 - 1), g.kw * 0.64, yy + g.rowH - 2);
    }
  }
  /* middle C */
  c.strokeStyle = 'rgba(255,255,255,.28)';
  c.setLineDash([4, 4]);
  c.beginPath();
  c.moveTo(g.kw, g.y(60) + g.rowH);
  c.lineTo(g.W, g.y(60) + g.rowH);
  c.stroke();
  c.setLineDash([]);
  /* bar lines and numbers */
  for (let b = 0; b <= hfBars(); b++) {
    const t = g.t0 + b * g.bar,
      xx = g.x(t);
    c.strokeStyle = 'rgba(255,255,255,.22)';
    c.beginPath();
    c.moveTo(xx, 0);
    c.lineTo(xx, g.H);
    c.stroke();
    if (b < hfBars()) {
      c.fillStyle = UI.soft;
      c.font = '600 11px ' + UI.fontText;
      c.fillText(String(hf.at + b + 1), xx + 5, 13);
      for (let q = 1; q < g.bar; q++) {
        c.strokeStyle = 'rgba(255,255,255,.07)';
        c.beginPath();
        c.moveTo(g.x(t + q), 0);
        c.lineTo(g.x(t + q), g.H);
        c.stroke();
      }
    }
  }
  /* the notes, coloured by hand; moved ones get a ring */
  g.idx.forEach((i) => {
    const a = hf.P.n[i],
      h = hf.hand[i],
      x0 = Math.max(g.kw, g.x(a[1])),
      x1 = Math.min(g.W, g.x(a[1] + a[2])),
      yy = g.y(a[0]);
    c.fillStyle = h === 'R' ? UI.accent : UI.accent2;
    c.globalAlpha = play && play.on && play.on.has(i) ? 1 : 0.85;
    c.beginPath();
    c.roundRect(x0 + 1, yy + 1, Math.max(4, x1 - x0 - 2), Math.max(3, g.rowH - 2), 3);
    c.fill();
    c.globalAlpha = 1;
    if ((a[3] ? 'R' : 'L') !== h) {
      c.strokeStyle = '#fff';
      c.lineWidth = 1.5;
      c.stroke();
      c.lineWidth = 1;
    }
  });
  if (play) {
    c.strokeStyle = UI.gold;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(g.x(play.t), 0);
    c.lineTo(g.x(play.t), g.H);
    c.stroke();
    c.lineWidth = 1;
  }
  const last = Math.ceil(hf.P.bars || 1),
    n = hfChanged(),
    R = hf.hand.filter((h) => h === 'R').length;
  $('hfPage').textContent = `Bars ${hf.at + 1} to ${Math.min(last, hf.at + hfBars())} of ${last}`;
  $('hfPrev').disabled = hf.at <= 0;
  $('hfNext').disabled = hf.at >= hfLast();
  $('hfSeek').max = hfLast();
  $('hfSeek').value = hf.at;
  $('hfCount').textContent =
    `${R} right-hand and ${hf.hand.length - R} left-hand notes${n ? ` · ${n} moved, not saved yet` : ''}`;
  $('hfUndo').disabled = !hf.undo.length;
  $('hfSave').disabled = !n;
  $('hfGuess').textContent = hf.guessSure ? 'Sure? This replaces every hand' : 'Guess all the hands again';
}
/* which note is under a point (a little forgiving up and down, so small notes can still be tapped) */
function hfHit(ev) {
  const g = hfGeom(),
    r = g.cv.getBoundingClientRect(),
    px = ev.clientX - r.left,
    py = ev.clientY - r.top;
  let best = -1,
    bd = 1e9;
  g.idx.forEach((i) => {
    const a = hf.P.n[i],
      x0 = g.x(a[1]),
      x1 = Math.max(x0 + 8, g.x(a[1] + a[2])),
      yc = g.y(a[0]) + g.rowH / 2;
    if (px < x0 - 4 || px > x1 + 4) return;
    const d = Math.abs(py - yc);
    if (d <= Math.max(10, g.rowH / 2) && d < bd) ((bd = d), (best = i));
  });
  return best;
}
function hfSet(i, h) {
  if (i < 0 || hf.hand[i] === h) return false;
  hf.hand[i] = h;
  hf.drag.done.push(i);
  tone(hf.P.n[i][0], 0.5, 0.35);
  return true;
}
$('hfCv').addEventListener('pointerdown', (e) => {
  if (!hf) return;
  const i = hfHit(e);
  if (i < 0) return;
  e.preventDefault();
  hfStop();
  hf.guessSure = false;
  hf.drag = { to: hf.hand[i] === 'R' ? 'L' : 'R', done: [] };
  hfSet(i, hf.drag.to);
  $('hfCv').setPointerCapture(e.pointerId);
  hfDraw();
});
$('hfCv').addEventListener('pointermove', (e) => {
  if (!hf || !hf.drag) return;
  if (hfSet(hfHit(e), hf.drag.to)) hfDraw();
});
const hfUp = () => {
  if (!hf || !hf.drag) return;
  if (hf.drag.done.length) hf.undo.push({ to: hf.drag.to, idx: hf.drag.done });
  hf.drag = null;
  hfDraw();
};
$('hfCv').addEventListener('pointerup', hfUp);
$('hfCv').addEventListener('pointercancel', hfUp);
function hfGo(at) {
  hfStop();
  hf.at = Math.max(0, Math.min(hfLast(), at));
  try {
    localStorage.setItem(HF_KEY, JSON.stringify({ id: hf.id, at: hf.at }));
  } catch (e) {}
  hfDraw();
}
$('hfPrev').onclick = () => hfGo(hf.at - hfBars());
$('hfNext').onclick = () => hfGo(hf.at + hfBars());
$('hfSeek').oninput = () => hfGo(+$('hfSeek').value);
$('hfGuess').onclick = () => {
  if (!hf.guessSure) {
    hf.guessSure = true;
    hfDraw();
    return;
  }
  hf.guessSure = false;
  const H = KOA_IMPORT.hands(hf.P.n.map((a) => ({ p: a[0], s: a[1], l: a[2] }))),
    idx = [];
  H.forEach((h, i) => {
    if (hf.hand[i] !== h) {
      idx.push(i);
      hf.hand[i] = h;
    }
  });
  if (idx.length) hf.undo.push({ to: 'x', idx, prev: idx.map((i) => (hf.hand[i] === 'R' ? 'L' : 'R')) });
  toast(
    idx.length
      ? `The game moved ${idx.length} notes. Undo puts them back.`
      : 'The guess matches what you have.',
  );
  hfDraw();
};
/* hear the bars on the page, at the song's speed, with a line moving across */
let hfPlay = null;
function hfStop() {
  if (!hfPlay) return;
  hfPlay.P.stop();
  hfPlay.timers.forEach(clearTimeout);
  cancelAnimationFrame(hfPlay.raf);
  hfPlay = null;
  $('hfHear').textContent = 'Hear these bars';
  if (hf) hfDraw();
}
$('hfHear').onclick = () => {
  if (hfPlay) return hfStop();
  const g = hfGeom(),
    spb = 60 / (hf.P.tempo || 90),
    timers = [],
    on = new Set(),
    evs = g.idx
      .filter((i) => hf.P.n[i][1] >= g.t0 - 1e-6)
      .map((i) => {
        const a = hf.P.n[i];
        return { i, at: (a[1] - g.t0) * spb, m: a[0], vel: hf.hand[i] === 'R' ? 0.6 : 0.45, dur: a[2] * spb };
      }),
    P = playTimed(evs, (e) => {
      on.add(e.i);
      timers.push(setTimeout(() => on.delete(e.i), e.dur * 1000));
    }),
    end = (g.t1 - g.t0) * spb * 1000;
  hfPlay = { timers, raf: 0, P };
  $('hfHear').textContent = 'Stop';
  const step = () => {
    const ms = Math.max(0, performance.now() - P.t0);
    if (ms > end) return hfStop();
    hfDraw({ t: g.t0 + ms / 1000 / spb, on });
    hfPlay.raf = requestAnimationFrame(step);
  };
  step();
};
$('hfUndo').onclick = () => {
  const u = hf.undo.pop();
  if (!u) return;
  u.idx.forEach((i, k) => (hf.hand[i] = u.prev ? u.prev[k] : u.to === 'R' ? 'L' : 'R'));
  hfDraw();
};
function hfSave() {
  /* a sync may have replaced this song while the screen was open: write into the song as it is in the library now,
     and only if it still has the same notes */
  const P = mySongs.find((x) => x.id === hf.id),
    same =
      P &&
      P.n.length === hf.P.n.length &&
      P.n.every((a, i) => a[0] === hf.P.n[i][0] && a[1] === hf.P.n[i][1]);
  if (!same) return false;
  /* only the notes he moved: another device's corrections that came in meanwhile stay */
  const moved = hf.P.n.map((a, i) => (a[3] ? 'R' : 'L') !== hf.hand[i]);
  hf.P = P;
  P.n.forEach((a, i) => {
    if (moved[i]) a[3] = hf.hand[i] === 'R' ? 1 : 0;
  });
  P.m = songStamp(P);
  const kept = myStore();
  myLoad();
  songsSync();
  return kept;
}
$('hfSave').onclick = () => {
  const n = hfChanged(),
    kept = hfSave();
  hfStop();
  toast(
    kept
      ? `Saved: ${n} note${n === 1 ? '' : 's'} moved to the other hand.`
      : hfChanged()
        ? 'Not saved: this song was changed or removed on another device while it was open. Go back and open it again.'
        : 'This device did not store the change. It is only on screen for now.',
  );
  hfDraw();
};
$('hfBack').onclick = () => {
  hfStop();
  if (hf && hfChanged() && !hf.leaveSure) {
    hf.leaveSure = true;
    toast('You have moved notes that are not saved. Press Save, or Arcade again to leave without them.');
    return;
  }
  hf = null;
  show('arcade');
  renderArcade();
};
addEventListener('resize', () => {
  if (hf && $('handScr').classList.contains('on')) hfDraw();
});
