// Help after a run that failed: what to do next, from what actually happened in it, and runs that keep no score
// (slower, from the place it broke, or just the bars that went wrong), for the Arcade and the Journey alike.
'use strict';
/* the stretch of up to four bars that holds most of the misses: { bars: [first..last], n }, or null */
function worstBars(G) {
  const per = {};
  G.notes.forEach((n) => {
    if (n.state !== 3) return;
    const b = Math.floor(n.start / G.bar + 1e-6);
    per[b] = (per[b] || 0) + 1;
  });
  const bs = Object.keys(per)
    .map(Number)
    .sort((a, b) => a - b);
  let best = null;
  bs.forEach((a) => {
    const inW = bs.filter((b) => b >= a && b < a + 4),
      n = inW.reduce((t, b) => t + per[b], 0),
      last = inW[inW.length - 1];
    /* the most misses; if equal, the shorter stretch */
    if (!best || n > best.n || (n === best.n && last - a < best.last - best.a)) best = { a, last, n };
  });
  if (!best) return null;
  const bars = [];
  for (let b = best.a; b <= best.last; b++) bars.push(b);
  return { bars, n: best.n };
}
const barsWord = (b) =>
  b.length === 1 ? 'bar ' + (b[0] + 1) : 'bars ' + (b[0] + 1) + ' to ' + (b[b.length - 1] + 1);
/* What to try after a failed run. pick: 'loop' (the misses sit in one place), 'again' (nearly there), or 'slow'
   (they are everywhere). The thresholds are guesses. */
function failAdvice(G) {
  const W = worstBars(G),
    judged = G.notes.filter((n) => n.state),
    miss = judged.filter((n) => n.state === 3).length,
    done = Math.max(0, Math.min(1, G.beat / G.end)),
    seen = new Set(judged.map((n) => Math.floor(n.start / G.bar + 1e-6))).size,
    rate = miss / (judged.length || 1),
    o = { bars: W ? W.bars : [], miss, done, pick: 'slow', why: '' };
  const share = W ? W.n / miss : 0,
    here = W ? W.bars.length / (seen || 1) : 1; /* how much of what he played those bars are */
  if ((G.strays || 0) > miss * 2)
    o.why = 'Most of the trouble was extra keys, not missed notes. Slower gives your hands time to land.';
  else if (miss >= 3 && share >= 0.6 && share > here * 1.5) {
    o.pick = 'loop';
    o.why = `${W.n} of your ${miss} misses were in ${barsWord(W.bars)}. That is the place to work on.`;
  } else if (done >= 0.8 && rate < 0.25) {
    o.pick = 'again';
    o.why = `You got ${Math.round(done * 100)}% of the way with ${miss} missed. One more go may be all it takes.`;
  } else
    o.why = `The misses were spread out, not in one place: ${miss} of ${judged.length} notes. That usually means it is simply too fast for now.`;
  return o;
}
const PRAC_F = 0.75; /* a guess: the slower run goes at three quarters of the speed */
/* a run that keeps no score. src: { L, name, back, backT, again, againT }. o: { f: speed, from: first bar, bars: only these } */
function pracStart(src, o) {
  const B = src.L,
    bar = B.timeSig[0],
    f = o.f || 1,
    from = o.from || 0;
  let notes = B.notes,
    pedal = B.pedal || [],
    guide = B.guide || null;
  if (o.bars) {
    const at = {};
    o.bars.forEach((b, k) => (at[b] = (k - b) * bar));
    notes = notes
      .filter((n) => Math.floor(n.start / bar + 1e-6) in at)
      .map((n) => Object.assign({}, n, { start: n.start + at[Math.floor(n.start / bar + 1e-6)] }));
    pedal = [];
    guide = null;
  } else if (from) {
    notes = notes.filter((n) => n.start >= from * bar - 1e-6);
    pedal = pedal.filter((p) => p[0] >= from * bar - 1e-6);
  }
  if (!notes.length) return;
  startGame(
    'perform',
    null,
    Object.assign({}, B, {
      title:
        src.name +
        ' · practice' +
        (o.bars ? ', ' + barsWord(o.bars) : from ? ', from bar ' + (from + 1) : '') +
        (f < 1 ? ' at ' + Math.round(f * 100) + '%' : ''),
      tempo: Math.max(30, Math.round(B.tempo * f)),
      notes,
      pedal,
      guide,
      lyr: o.bars ? null : B.lyr,
      dyn: false,
      boss: false,
      heroic: false,
      final: false,
      reps: false,
      trial: false,
      arcade: null,
      from,
      prac: { src, f, from, bars: o.bars || null },
    }),
  );
}
const pracArc = (id, d) => {
  const s = ARC.find((x) => x.id === id),
    lv = arcLv(s, d);
  return {
    name: s.title,
    L: {
      id: 'arc-' + id,
      title: s.title,
      tempo: lv.tempo,
      timeSig: s.timeSig,
      key: lv.key || s.key,
      notes: lv.notes,
      pedal: lv.pedal || [],
      skills: [],
      guide: s.guide && s.guide.length ? s.guide : null,
      lyr: s.lyr && s.lyr.length ? s.lyr : null,
    },
    back: renderArcade,
    backT: 'Back to Arcade',
    again: () => startArcade(id, d),
    againT: DIFF[d] + ', for a score',
  };
};
const pracStop = (L) => ({
  name: stopName(L),
  L,
  back: () => openIntro(L.id),
  backT: 'Back to the stop',
  again: () => {
    current = lessons[L.id];
    startGame('perform');
  },
  againT: L.boss || L.final ? 'Face the boss again' : 'Play it for stars',
});
/* the panel after a failed run: one line on why, the choices, and the one worth trying first marked */
function failHtml(G) {
  const A = failAdvice(G),
    from = Math.max(0, Math.floor(G.beat / G.bar) - 1),
    b = (k, t) => `<button class="mBtn${A.pick === k ? ' gold' : ''}" data-fail="${k}">${t}</button>`;
  G.failA = A;
  return `<div class="failBox"><span class="resLab">WHAT NOW</span><p>${A.why}</p><div class="failB">${
    A.bars.length ? b('loop', 'Practise ' + barsWord(A.bars)) : ''
  }${b('slow', 'Slower, no score')}${from > 0 ? b('on', 'Carry on from bar ' + (from + 1) + ', no score') : ''}</div></div>`;
}
function failWire(el, G, src, loop) {
  el.querySelectorAll('[data-fail]').forEach((b) => {
    b.onclick = () => {
      const k = b.dataset.fail;
      if (k === 'loop') loop(G.failA.bars);
      else if (k === 'slow') pracStart(src, { f: PRAC_F });
      else pracStart(src, { from: Math.max(0, Math.floor(G.beat / G.bar) - 1) });
    };
  });
}
/* the end of a run that keeps no score */
function pracFinish(G) {
  const P = G.L.prac,
    total = G.notes.length,
    hit = G.notes.filter((n) => n.state === 1 || n.state === 2).length,
    pct = hit / (total || 1),
    src = P.src;
  if (P.bars) {
    /* the hard bars, round and round: a clean pass speeds them up */
    const clean = hit === total;
    if (clean && P.f >= 1 - 1e-6) {
      toast('Clean at full speed. Those bars are yours.');
      return src.back();
    }
    const f = clean ? Math.min(1, Math.round((P.f + LOOP_STEP) * 100) / 100) : P.f;
    toast(
      clean
        ? 'Clean pass: now ' + Math.round(f * 100) + '% speed'
        : 'Not clean yet: again at ' + Math.round(f * 100) + '%',
    );
    return pracStart(src, { bars: P.bars, f });
  }
  touchStreak();
  persist();
  const W = worstBars(G),
    up = pct >= 0.9; /* a guess: nine notes in ten, then on to the next step */
  $('arStars').innerHTML = '';
  $('arHead').textContent = up ? 'That holds together' : 'Good practice';
  $('arTitle').textContent = src.name;
  $('arSub').textContent =
    'Practice, no score · ' +
    (P.f < 1 ? Math.round(P.f * 100) + '% speed' : 'full speed') +
    (P.from ? ' · from bar ' + (P.from + 1) : '');
  $('arPct').textContent = Math.round(100 * pct) + '%';
  $('arPctL').textContent = 'NOTES ON TIME';
  $('arCells').innerHTML = cellsHtml([
    ['Notes', hit + ' of ' + total, 'landed', 0],
    timingCell(G),
    ['Extra keys', String(G.strays || 0), 'pressed without a note', 0],
  ]);
  $('arBody').innerHTML = 'Practice runs do not change your stars or best scores.' + lagOffer(G);
  $('arTrouble').innerHTML =
    W && W.n > 1
      ? `<div class="failBox"><div class="failB"><button class="mBtn" data-fail="loop">Practise ${barsWord(W.bars)}</button></div></div>`
      : '';
  const lb = $('arTrouble').querySelector('[data-fail]');
  if (lb) lb.onclick = () => pracStart(src, { bars: W.bars, f: LOOP_F0 });
  arBtns('Same again', () => pracStart(src, { f: P.f, from: P.from }), src.backT, src.back);
  const nx = $('arNext'),
    f = Math.min(1, P.f + 0.15);
  nx.style.display = '';
  if (up && P.f < 1) {
    nx.textContent = f < 1 ? 'A little faster: ' + Math.round(f * 100) + '%' : 'Full speed, no score';
    nx.onclick = () => pracStart(src, { f });
  } else {
    nx.textContent = src.againT;
    nx.onclick = src.again;
  }
  show('arcRes');
  window.scrollTo(0, 0);
}
/* the two plain buttons of the results screen: what they say and do */
function arBtns(again, onAgain, back, onBack) {
  /* a run with no stars shows none: the ways on then fit on the screen without scrolling */
  const st = $('arStars').firstChild; /* the earned stars come first, as plain text */
  $('arcRes').classList.toggle('noStars', !(st && st.nodeType === 3 && st.nodeValue));
  $('arAgain').textContent = again || 'Play again';
  if (onAgain) $('arAgain').onclick = onAgain;
  $('arAgain').classList.remove('gold');
  $('arList').textContent = back || 'Back to Arcade';
  $('arList').onclick = onBack || (() => renderArcade());
}
