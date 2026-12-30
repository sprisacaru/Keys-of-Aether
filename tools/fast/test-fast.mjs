// Fast checks of the game's plain rules, in Node, in a second or two: no browser, no real-time play.
// They complement the browser tests (which play the game) and run first in the automatic checks.
// Run: node tools/fast/test-fast.mjs
import fs from 'fs';
import path from 'path';
import { load } from './harness.mjs';

const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), '..', '..');
const fails = [];
let n = 0;
const ok = (c, m) => {
  n++;
  if (!c) {
    fails.push(m);
    console.log('FAIL ' + m);
  }
};
const g = load(),
  sb = g.sb;

/* ---- the save merge, with the random saves of t71 (its generator, run here) ---- */
{
  const t71 = fs.readFileSync(path.join(ROOT, 'tools/tests/t71.py'), 'utf8');
  const gen = /GEN = r'''([\s\S]*?)'''/.exec(t71)[1];
  g.run(gen);
  const mergeSaves = g.get('mergeSaves'),
    saveText = g.get('saveText'),
    shared = g.get('shared'),
    T = (o) => saveText(shared(o)),
    C = (o) => JSON.parse(JSON.stringify(o));
  let comm = 0,
    self = 0,
    lower = 0;
  const N = 300;
  for (let i = 0; i < N; i++) {
    const a = sb.__rndSave(1000 + i),
      b = sb.__rndSave(5000 + i);
    const ab = mergeSaves(C(a), C(b)),
      ba = mergeSaves(C(b), C(a));
    if (T(ab) !== T(ba)) comm++;
    const aa = mergeSaves(C(a), C(a)),
      aaa = mergeSaves(C(aa), C(aa));
    if (T(aa) !== T(aaa)) self++;
    for (const [id, r] of Object.entries(a.lessons || {}))
      if (!a.resetAt && !b.resetAt && ((ab.lessons[id] || {}).stars || 0) < (r.stars || 0)) lower++;
    if (!a.resetAt && !b.resetAt && ab.xp < Math.max(a.xp, b.xp)) lower++;
  }
  ok(comm === 0, `merge: a with b equals b with a (${comm} of ${N} differ)`);
  ok(self === 0, `merge: merging a merged save with itself changes nothing (${self} of ${N} differ)`);
  ok(lower === 0, `merge: never lowers stars or XP (${lower} lowered)`);
}

/* ---- the timing adjustment's rule ---- */
{
  const keyLag = g.get('keyLag'),
    run = (a, s = 20, mn = 40) => g.get('keyLagRun')({ tm: { mn, ms: mn * a, mq: mn * (a * a + s * s) } }),
    sug = () => g.get('keyLagSuggest')(),
    reset = () => {
      keyLag.ms = 0;
      keyLag.runs = [];
      keyLag.skip = 0;
    };
  reset();
  [40, 40, 40, 40].forEach((a) => run(a));
  ok(sug() === 0, 'timing: four runs are not enough');
  run(40);
  ok(sug() === 40, 'timing: five steady late runs suggest their average');
  reset();
  [-30, -30, -30, -30, -30].forEach((a) => run(a));
  ok(sug() === -30, 'timing: early works the same way');
  reset();
  [40, 40, -20, 40, 40].forEach((a) => run(a));
  ok(sug() === 0, 'timing: mixed directions suggest nothing');
  reset();
  [40, 40, 40, 40, 40].forEach((a) => run(a, 90));
  ok(sug() === 0, 'timing: an unsteady player is not "corrected"');
  reset();
  [400, 400, 400, 400, 400].forEach((a) => run(a));
  ok(sug() === 150, 'timing: one suggestion is at most 150 ms');
  reset();
  [40, 40, 40, 40, 40].forEach((a) => run(a, 20, 12));
  ok(keyLag.runs.length === 0, 'timing: runs with under 20 keyboard notes are not counted');
  reset();
}

/* ---- difficulty of songs: the computed level, tried on the built-in songs ---- */
{
  const ARC = g.get('ARC'),
    myLevel = g.get('myLevel'),
    built = ARC.filter((s) => !s.mine),
    lv = (s) => myLevel(Object.assign({}, s, { _lv: 0 })),
    byTier = [0, 1, 2].map((t) => built.filter((s) => s.tier === t).map(lv));
  ok(
    built.every((s) => [1, 2, 3, 4, 5].includes(lv(s))),
    'difficulty: every built-in song gets a level from 1 to 5',
  );
  const mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1),
    m = byTier.map(mean);
  ok(
    m[0] <= m[1] && m[1] <= m[2],
    `difficulty: on average the rule agrees with the hand-set tiers (${m.map((x) => x.toFixed(2)).join(' ≤ ')})`,
  );
  const s = built.find((x) => x.levels[2].notes.length > 20),
    fast = JSON.parse(JSON.stringify(s));
  fast.levels[2].tempo *= 2;
  fast.levels[2].notes.forEach((x) => (x.pitch += [1, 3, 6, 8, 10].includes((x.pitch + 1) % 12) ? 1 : 0));
  ok(lv(fast) >= lv(s), 'difficulty: twice as fast, with more black keys, is never easier');
}

/* ---- the road to All of Me: a fresh save is on step 1 and nothing is stored ---- */
{
  ok(g.get('roadAom')().at === 0, 'road: step 1 is not done before the stops are known');
  g.run('menuStops = KOA_BUNDLE.index.regions.flatMap((r) => r.lessons)');
  const R = g.get('roadAom')();
  ok(R.at === 0 && R.steps[0].b === 13 && R.steps.length === 6, 'road: a fresh save is on step 1 of 6');
  ok(!JSON.stringify(g.get('save')).includes('road'), 'road: nothing about it is stored');
}

/* ---- Arcade stars from a result: never more for a worse run ---- */
{
  const ls = g.get('learnStars');
  let mono = true;
  for (let a = 0, prev = 0; a <= 1.0001; a += 0.01) {
    const st = ls(a);
    if (st < prev) mono = false;
    prev = st;
  }
  ok(mono && ls(1) === 5 && ls(0) === 1, 'stars: Learn stars rise with accuracy, 1 to 5');
}

/* ---- a Journey run's stars ---- */
{
  const ja = g.get('journeyAcc'),
    L = { pass: { stars3: 0.9, stars2: 0.75 } },
    c = (p, gd, t) => ({ total: t, perfect: p, good: gd, miss: t - p - gd });
  ok(ja({ L, strays: 0 }, c(100, 0, 100)).stars === 3, 'stars: all perfect is three stars');
  ok(ja({ L, strays: 0 }, c(0, 100, 100)).stars === 1, 'stars: all good (70%) is one star here');
  ok(ja({ L, strays: 50 }, c(100, 0, 100)).acc === 0, 'stars: wrong keys lower the accuracy, never below 0');
  ok(ja({ L, mode: 'wait', strays: 5 }, c(0, 0, 20)).stars === 1, 'stars: the wait mode gives one star');
}

/* ---- the hand guesser for files that do not say which hand plays what, against the built-in scores ---- */
{
  const I = g.get('KOA_IMPORT'),
    real = g.get('ARC').filter((x) => !x.mine && x.real);
  let m = 0,
    f = 0,
    t = 0;
  real.forEach((x) => {
    const N = x.levels[2].notes.filter((y) => typeof y.pitch === 'number'),
      H = I.hands(N.map((y) => ({ p: y.pitch, s: y.start, l: y.len })));
    N.forEach((y, i) => {
      t++;
      if (H[i] === y.hand) m++;
      if ((y.pitch >= 60 ? 'R' : 'L') === y.hand) f++;
    });
  });
  ok(
    m / t >= 0.88 && m > f,
    `hands: the guess puts ${((100 * m) / t).toFixed(1)}% of notes of the real scores in the written hand (middle-C split: ${((100 * f) / t).toFixed(1)}%)`,
  );
  console.log(`hands: ${((100 * m) / t).toFixed(1)}% right, middle-C split ${((100 * f) / t).toFixed(1)}%`);
}

/* ---- the speed of a run, the sound of a listen, and a song read again ---- */
{
  const tl = g.get('timeline')([[0, 0.5], [4, 1], [8, 2]], 0.5); // prettier-ignore
  ok(tl.sec(4) === 4 && tl.sec(8) === 6 && tl.sec(12) === 7 && tl.sec(-1) === -1, 'speed: seconds follow the changes');
  let far = 0;
  for (let b = -4; b < 20; b += 0.37) far = Math.max(far, Math.abs(tl.beat(tl.sec(b)) - b));
  ok(far < 1e-9, 'speed: there and back again is the same beat');
  const N = [60, 64, 67].map((pitch) => ({ pitch, start: 0, len: 1, hand: 'R', vel: 0.7 }));
  N.push({ pitch: 72, start: 1, len: 1, hand: 'R', vel: 0.7 });
  g.get('listenShape')(N, [[0, 4]], 4);
  ok(N[2]._v > N[0]._v && N[3]._v < N[2]._v && N.every((n) => n._end === 4), 'listen: the top note leads and the pedal holds');
  const song = (bars, hand) => ({ timeSig: [4, 4], n: bars.map((p, i) => [p, i * 4, 1, hand(p), 70, -1]) }),
    O = song([60, 62, 64, 60, 64, 65], (p) => (p === 65 ? 0 : 1)),
    W = song([60, 62, 64, 60, 65, 67], () => 1);
  ok(g.get('impSame')(O, W) && !g.get('impSame')(song([70, 71, 72], () => 1), W), 'read again: the same bars in another order are the same song');
  g.get('impHands')(O, W);
  ok(W.n.map((n) => n[3]).join('') === '111101', 'read again: corrected hands follow their bar');
}

/* ---- the day streak runs out by itself ---- */
{
  const save = g.get('save'),
    now = g.get('streakNow'),
    keep = save.streak,
    at = (last, grace) => {
      save.streak = { last, count: 3, grace };
      return now('2026-12-23');
    };
  ok(at('2026-12-23') === 3 && at('2026-12-22') === 3, 'streak: played today or yesterday, it holds');
  ok(at('2026-12-21') === 3, 'streak: one missed day is forgiven');
  ok(at('2026-12-21', '2026-12-18') === 0, 'streak: a second miss within a week is not');
  ok(at('2026-12-21', '2026-12-16') === 3, 'streak: the free miss comes back after a week');
  ok(at('2026-12-20') === 0 && at('2026-12-16') === 0, 'streak: two or more missed days, it is over');
  ok(at('') === 0, 'streak: a new player has none');
  const real = new Date().toLocaleDateString('en-CA');
  save.streak = { last: g.get('dayBefore')(real, 7), count: 3 };
  g.get('touchStreak')();
  ok(save.streak.count === 1 && save.streak.last === real, 'streak: playing again after a week starts at 1');
  save.streak = { last: g.get('dayBefore')(real, 2), count: 3 };
  g.get('touchStreak')();
  ok(save.streak.count === 4 && save.streak.grace === real, 'streak: playing after one missed day carries on and uses the free miss');
  ok(g.get('dayBefore')('2026-03-09', 1) === '2026-03-08' && g.get('dayBefore')('2027-01-01', 1) === '2026-12-31', 'streak: days are counted on the calendar');
  save.streak = keep;
}

/* ---- a key repeated quickly: a press a little late belongs to the note it was meant for ---- */
{
  const noteFor = g.get('noteFor'),
    GOOD = g.get('GOOD'),
    nearest = (N, same, b, spb) => {
      let r = [null, 1e9];
      for (const x of N) if (!x.state) { const d = Math.abs(b - x.start) * spb * 1000; if (d < r[1]) r = [x, d]; }
      return r;
    },
    /* one key, sixteen notes gap ms apart, every press late by the same amount; skip leaves one out */
    play = (pick, gap, late, skip) => {
      const N = Array.from({ length: 16 }, (_, i) => ({ pitch: 60, start: i, state: 0 })),
        spb = gap / 1000;
      let extra = 0;
      const miss = (b) => N.forEach((x) => { if (!x.state && (b - x.start) * gap > GOOD) x.state = 3; });
      for (let i = 0; i < 16; i++) {
        if (i === skip) continue;
        const b = i + late / gap;
        miss(b);
        const [x, d] = pick(N, () => true, b, spb);
        if (x && d <= GOOD) x.state = d <= 90 ? 1 : 2;
        else extra++;
      }
      miss(99);
      return N.filter((x) => x.state === 3).length + extra;
    };
  let old = 0,
    now = 0,
    worse = 0;
  for (const gap of [70, 80, 100, 120, 150, 180, 250])
    for (let late = -80; late <= 85; late += 5)
      for (const skip of [-1, 0, 7]) {
        const p = play(nearest, gap, late, skip),
          q = play(noteFor, gap, late, skip);
        old += p;
        now += q;
        if (q > p) worse++;
      }
  ok(play(nearest, 100, 60, -1) === 2, 'repeats: the old rule lost a note when every press was 60 ms late (this shows the test sees the bug)');
  ok(play(noteFor, 100, 60, -1) === 0, 'repeats: 60 ms late on every note of a fast repeat loses nothing');
  ok(play(noteFor, 100, 0, 7) === 1 && play(noteFor, 150, 0, 7) === 1, 'repeats: leaving one out costs that one and no other');
  ok(worse === 0 && now < old, `repeats: never worse than the old rule, over 714 ways of playing (${old} wrong before, ${now} now)`);
}

/* ---- the advice after a failed run, from planted mistakes ---- */
{
  const adv = g.get('failAdvice'),
    run = (bars, to, bad, strays) => ({
      bar: 4,
      end: bars * 4,
      beat: to * 4,
      strays: strays || 0,
      notes: Array.from({ length: bars * 4 }, (_, i) => ({ start: i, len: 1, state: i < to * 4 ? (bad(i) ? 3 : 1) : 0 })),
    });
  let a = adv(run(16, 12, (i) => i >= 24 && i < 31));
  ok(a.pick === 'loop' && a.bars.join() === '6,7' && /7 of your 7 misses were in bars 7 to 8/.test(a.why), 'advice: misses in one place, practise that place: ' + a.why);
  a = adv(run(16, 10, (i) => i % 3 === 0));
  ok(a.pick === 'slow' && /spread out/.test(a.why), 'advice: misses everywhere, go slower');
  a = adv(run(16, 14, (i) => i % 9 === 0));
  ok(a.pick === 'again', 'advice: nearly there, try again');
  a = adv(run(16, 6, (i) => i % 8 === 0, 20));
  ok(a.pick === 'slow' && /extra keys/.test(a.why), 'advice: mostly extra keys, go slower');
  a = adv(run(16, 2, () => true));
  ok(a.pick === 'slow', 'advice: it fell apart at once, go slower rather than loop the first bars');
}

/* ---- suggested fingers ---- */
{
  const hand = g.get('fingerHand'),
    F = (ps, dir) =>
      Array.from(
        hand(
          ps.flatMap((p, i) => [].concat(p).map((q) => ({ pitch: q, start: i / 2, len: 0.5 }))),
          dir,
          0.5,
        ),
      ).join(''),
    up = [60, 62, 64, 65, 67, 69, 71, 72];
  ok(F([60, 62, 64, 65, 67, 65, 64, 62, 60], 1) === '123454321', 'fingers: five neighbours, right hand');
  ok(F([48, 50, 52, 53, 55, 53, 52, 50, 48], -1) === '543212345', 'fingers: five neighbours, left hand');
  ok(F([67, 69, 71, 72, 74, 76, 78, 79], 1) === '12312345', 'fingers: the G major scale as it is taught');
  ok(F([65, 67, 69, 70, 72, 74, 76, 77], 1) === '12341234', 'fingers: the F major scale as it is taught');
  ok(F([48, 55, 52, 55, 48, 55, 52, 55], -1) === '51315131', 'fingers: a rocking left-hand chord');
  ok(F([36, 48, 36, 48], -1) === '5151' && F([[60, 72], [62, 74]], 1) === '1515', 'fingers: octaves are 1 and 5');
  ok(F(up, 1) === F(up.map((p) => 124 - p), -1), 'fingers: the left hand is the right hand in a mirror');
  const kept = Array.from(hand([{ pitch: 60, start: 0, len: 1, finger: 2 }, { pitch: 62, start: 1, len: 1 }], 1, 0.5));
  ok(kept[0] === 2 && kept[1] === 3, 'fingers: a finger the score gives is kept');
  let none = 0,
    cross = 0,
    twice = 0,
    pairs = 0,
    n5 = 0;
  for (const s of g.get('ARC')) {
    g.get('fingerSong')(s);
    for (const L of s.levels)
      for (const h of ['R', 'L']) {
        const at = new Map();
        for (const x of L.notes.filter((x) => x.hand === h)) {
          if (!(x.finger >= 1 && x.finger <= 5)) none++;
          if (!at.has(x.start)) at.set(x.start, []);
          at.get(x.start).push(x);
        }
        let prev = null;
        for (const [, c] of [...at].sort((a, b) => a[0] - b[0])) {
          c.sort((a, b) => (a.pitch - b.pitch) * (h === 'L' ? -1 : 1));
          for (let i = 1; i < c.length; i++) if (c[i].finger <= c[i - 1].finger) cross++;
          if (c.length === 1 && prev && prev.length === 1 && prev[0].pitch !== c[0].pitch) {
            pairs++;
            if (prev[0].finger === c[0].finger) twice++;
          }
          if (c.length > 5) n5++;
          prev = c;
        }
      }
  }
  ok(none === 0 && n5 === 0, `fingers: every note of every built-in song has one (${none} without)`);
  ok(cross === 0, `fingers: in a chord, five different fingers in order (${cross} wrong)`);
  ok(twice < pairs * 0.05, `fingers: one finger rarely plays two different keys running (${twice} of ${pairs})`);
}
/* ---- where a piano recording's note begins ---- */
{
  const on = g.get('smpOnset'),
    d = new Float32Array(48000);
  for (let i = 960; i < 1920; i++) d[i] = 0.006; /* 20 ms of soft noise before the note */
  for (let i = 1920; i < 48000; i++) d[i] = 0.4;
  ok(Math.abs(on(d, 48000) - 0.037) < 0.001, 'sound: a recording starts at its note, not at the noise before it');
}
/* ---- starred songs ---- */
{
  const M = g.get('mergeSaves'),
    blank = JSON.stringify(g.get('save')),
    mk = (fav) => Object.assign(JSON.parse(blank), fav ? { fav } : {}),
    A = mk({ clair: { on: true, at: 10 }, ode: { on: true, at: 5 } }),
    B = mk({ clair: { on: false, at: 20 }, moon: { on: true, at: 7 } }),
    x = M(A, B).fav,
    y = M(B, A).fav;
  ok(!x.clair.on && x.ode.on && x.moon.on, 'stars: for each song the last tap wins, and nothing starred is lost');
  ok(JSON.stringify(x) === JSON.stringify(y), 'stars: which device merges first makes no difference');
  ok(M(A, mk()).fav.clair.on && !('fav' in M(mk(), mk())), 'stars: a device that has none removes none');
}
/* ---- the Arcade's order ---- */
{
  const T = g.get('tierOf');
  ok(
    g.get('ARC').every((s) => s.mine || T(s) <= s.tier),
    'order: no built-in song sits in a later tier than it was given',
  );
}
/* ---- Studio ---- */
{
  const cut = g.get('sudChart'),
    fit = g.get('sudFit'),
    parts = g.get('sudParts'),
    N = (pitch, start, len, hand) => ({ pitch, start, len, hand }),
    lv = {
      notes: [N(60, 0, 1, 'R'), N(48, 0, 4, 'L'), N(62, 4, 1, 'R'), N(64, 7, 3, 'R'), N(50, 4, 4, 'L'), N(65, 8, 1, 'R')],
      pedal: [[3, 5], [6, 9]],
      tm: [[0, 1], [6, 0.5]],
    },
    S0 = { a: 1, n: 1, h: 'R', rest: false, along: true },
    C = cut(lv, S0, 4, null);
  ok(C.notes.filter((x) => x.lapN === 0).map((x) => x.pitch + '@' + x.start + '/' + x.len).join() === '62@0/1,64@3/1', 'studio: only the chosen bar and hand, cut where the bar ends');
  ok(C.notes[2].start === 4 && C.laps === 60 && C.notes.length === 120, 'studio: the bar comes round again straight away');
  ok(JSON.stringify(C.guide.slice(0, 2)) === '[[50,0,4],[50,4,4]]', 'studio: the other hand can be played by the game');
  ok(JSON.stringify(C.tm.slice(0, 4)) === '[[0,1],[2,0.5],[4,1],[6,0.5]]', 'studio: speed changes inside the bars come round too');
  ok(JSON.stringify(C.pedal.slice(0, 2)) === '[[0,1],[2,4]]', 'studio: and so does the pedal');
  ok(cut(lv, Object.assign({}, S0, { rest: true }), 4).lap === 8, 'studio: a bar can rest between rounds');
  const f = fit({ a: 99, n: 'x', h: 'L', f: 7 }, 10, true, false);
  ok(f.a === 8 && f.n === 2 && f.h === 'R' && f.f === 20, 'studio: a stored set-up that no longer fits is put right');
  /* two hands, step by step */
  {
    const steps = g.get('sudSteps'), judge = g.get('sudJudge'),
      two = [N(60, 0, 1, 'R'), N(48, 0, 1, 'L'), N(52, 2, 1, 'L'), N(62, 4, 1, 'R'), N(50, 4, 4, 'L'), N(64, 8, 1, 'R'), N(65, 12, 1, 'R'), N(53, 12, 1, 'L')],
      st = steps(two, 4, 0, 4), show = (x) => x.h + (x.thin ? 't' : '') + (x.a + 1) + (x.n > 1 ? '-' + (x.a + x.n) : '');
    ok(st.map(show).join() === 'R1,L1,Bt1,B1,R2,L2,B2,B1-2,R3,B2-3,R4,L4,B4,B3-4,B1-4', 'two hands: each bar right, left, thinned, both, then joined, then all: ' + st.map(show));
    const T = cut({ notes: two }, { a: 0, n: 1, h: 'B', thin: true }, 4, null).notes.filter((x) => x.lapN === 0);
    ok(T.map((x) => x.pitch).join() === '60,48', 'two hands: the thinned left hand keeps only its first note of the bar');
    const B = { h: 'B' }, R = { h: 'R' };
    ok(JSON.stringify(judge(40, 60, B, { hit: 10, of: 10 })) === '{"f":50}' && judge(60, 60, B, { hit: 9, of: 10 }).next && judge(50, 60, R, { hit: 10, of: 10 }).next && judge(40, 60, { h: 'B', thin: true }, { hit: 10, of: 10 }).next, 'two hands: clean rounds climb to his speed, then move on; one hand moves on at once');
    ok(judge(40, 60, B, { hit: 5, of: 10 }).f === 35 && judge(20, 60, B, { hit: 0, of: 10 }).f === 20 && judge(40, 60, B, { hit: 7, of: 10 }).f === 40 && !judge(40, 60, B, { hit: 7, of: 10 }).next, 'two hands: a poor round slows it, never under the slowest; a middling one stays');
    const k = fit({ a: 2, n: 2, h: 'B', f: 60, g: { a: 2, n: 2, i: 5 } }, 10, true, true);
    ok(k.g.i === 5 && !('g' in fit({ a: 2 }, 10, true, true)) && fit({ g: { i: 'x' } }, 10, true, true).g.i === 0, 'two hands: the step he was at is kept, and a damaged one put right');
  }
  const same = [0, 1, 2, 3].flatMap((b) => [N(60 + b, b * 4, 1, 'R'), N(60 + b, 16 + b * 4, 1, 'R'), N(70 - b, 32 + b * 4, 1, 'R')]);
  ok(parts(same, 4, 12).map((x) => x.name).join('') === 'AAB', 'studio: a part that comes back carries the same letter');
}
/* ---- fingers on long scales ---- */
{
  const FH = g.get('fingerHand'),
    major = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23, 24],
    go = (root, hand) => FH(major.map((x, i) => ({ pitch: root + x, start: i / 2, len: 0.5 })), hand, 0.6).join('');
  ok(go(60, 1) === '123123412312345' && go(48, -1) === '543213214321321', 'fingers: two octaves of C as the scale books have it');
  ok(go(62, 1) === '123123412312345' && go(61, 1) === '231234123123412', 'fingers: D and D flat too');
}
/* ---- chord cards and the chord drill ---- */
{
  const about = g.get('chordAbout'),
    PR = g.get('PROGS'),
    mw = g.get('mergeWarm'),
    wrong = [];
  PR.forEach((P) =>
    P.ch.forEach((c) => {
      const A = about(c, P.key),
        want = [A.root, A.third, A.fifth].sort((a, b) => a - b).join(),
        have = c[1].map((m) => m % 12).sort((a, b) => a - b).join();
      if (want !== have || c[2] % 12 !== A.root || !A.numeral) wrong.push(P.name + ' ' + c[0]);
      if (P.name.split(' · ')[P.ch.indexOf(c)] !== c[0]) wrong.push(P.name + ': name');
    }),
  );
  ok(!wrong.length, 'chords: every card names the notes the drill plays, the left hand has the root: ' + wrong);
  const am = about(PR[1].ch[2], 0), gM = about(PR[1].ch[1], 0);
  ok(am.long === 'A minor' && am.numeral === 'vi' && am.other.join() === '61,64,69', 'chords: A minor, the sad twin; one key up makes it A major');
  ok(gM.long === 'G major' && gM.numeral === 'V' && gM.other.join() === '58,62,67' && gM.turned, 'chords: G major in C');
  ok(about(PR[0].ch[1], 7).numeral === 'IV' && about(PR[1].ch[0], 0).numeral === 'I', 'chords: C is home in C and away in G');
  ok(PR.map((P) => P.name).slice(0, 3).join('|') === 'Em · C · G · D|C · G · Am · F|G · D · Em · C', 'chords: sets keep their places (the save counts by place)');
  const W = (o) => Object.assign({ start: '2026-12-01', days: {}, bpm: {}, stage: {}, bonus: {}, prog: 0 }, o),
    x = W({ prog: 4, progAt: 5, seen: { C: 1 } }), y = W({ prog: 1, progAt: 9, seen: { Am: 1 } }), m = mw(x, y), m2 = mw(y, x);
  ok(m.prog === 1 && m2.prog === 1 && m.progAt === 9, 'chords: the set chosen last wins');
  ok(Object.keys(m.seen).join() === 'Am,C' && Object.keys(m2.seen).join() === 'Am,C', 'chords: cards read on either device stay read');
  ok(mw(W({ prog: 2, stage: { 0: 3 } }), W({ prog: 1, stage: { 0: 5 } })).prog === 2, 'chords: older saves merge as before');
  const now = g.get('progNow');
  ok(now(W({ prog: 0 })) === 1 && now(W({ prog: 0, progAt: 1 })) === 0, 'chords: the big four until he chooses');
}
/* ---- the chords of a song, against pieces whose chords are known ---- */
{
  const ARC = g.get('ARC'),
    song = (id) => ARC.find((s) => s.id === id),
    CH = g.get('songChords'),
    src = fs.readFileSync(new URL('../make-arcade.mjs', import.meta.url), 'utf8'),
    /* the chord that fills most of a bar */
    barChord = (H, bar, i) => {
      const t = {};
      H.list.forEach((c) => {
        const o = Math.min(c.b, (i + 1) * bar) - Math.max(c.a, i * bar);
        if (o > 0) t[c.name] = (t[c.name] || 0) + o;
      });
      return Object.keys(t).sort((a, b) => t[b] - t[a])[0];
    },
    check = (id, want) => {
      const s = song(id), H = CH(s);
      return want.map((w, i) => (w === '*' || barChord(H, s.timeSig[0], i) === w ? 0 : i + 1 + ':' + w + '/' + barChord(H, s.timeSig[0], i))).filter(Boolean);
    };
  let bars = 0;
  const wrong = [];
  ARC.filter((s) => !s.real && !s.mine).forEach((s) => {
    const want = src.match(new RegExp("id: '" + s.id + "'[\\s\\S]*?chords: '([^']*)'"))[1].trim().split(/\s+/);
    bars += want.length;
    wrong.push(...check(s.id, want).map((x) => s.id + ' ' + x));
  });
  ok(bars === 56 && !wrong.length, 'song chords: the five arrangements, every bar as written: ' + wrong);
  const bach = check('prel', 'C Dm G C Am D G C Am D G * Dm * C F Dm G C C F'.split(' '));
  ok(!bach.length, 'song chords: Bach, Prelude in C, bars 1 to 21: ' + bach);
  const chop = check('chop7', 'E E * A A E E A A E * A F♯ Bm E A'.split(' '));
  ok(chop.length <= 1, 'song chords: Chopin, Prelude in A: ' + chop);
  const satie = check('gym', 'G D G D G D G D G D G D G D G D'.split(' '));
  ok(!satie.length, 'song chords: Satie, Gymnopédie No. 1, the two chords that rock: ' + satie);
  const K = (id) => { const k = CH(song(id)).key; return g.get('FIF')(k.t) + (k.minor ? 'm' : ''); };
  ok(['prel', 'chop7', 'moon', 'elise', 'clair', 'noct', 'chop4', 'gym'].map(K).join() === 'C,A,C♯m,Am,D♭,E♭,Em,D', 'song chords: the right home for eight pieces: ' + ['prel', 'chop7', 'moon', 'elise', 'clair', 'noct', 'chop4', 'gym'].map(K));
  const all = ARC.flatMap((s) => CH(s).list.map((c) => c.name));
  ok(!all.some((x) => /♯♯|♭♭/.test(x)), 'song chords: no name nobody would use');
  const about = g.get('chordAbout'), sh = g.get('chordShape');
  const D = about(['D'], { t: 1, minor: true }), E = about(sh('E♭m'), { t: -5 });
  ok(Object.values(D.names).sort().join() === 'A,D,F♯', 'song chords: notes are spelled by the chord');
  ok(E.long === 'E♭ minor' && E.numeral === 'ii' && Object.values(E.names).sort().join() === 'B♭,E♭,G♭', 'song chords: E flat minor in D flat');
  ok(about(['A'], { t: 0 }).job === 'a surprise' && about(['E'], { t: 3, minor: true }).job === 'pulls home', 'song chords: borrowed chords are called that; the major V of a minor key is not');
  ok([...new Set(all)].every((x) => { const c = sh(x), a = about(c, { t: 0 }); return c[1].map((m) => m % 12).sort().join() === [a.root, a.third, a.fifth].sort().join() && c[1][0] >= 55 && c[1][2] <= 81 && c[2] >= 40 && c[2] < 52 && c[2] % 12 === a.root; }), 'song chords: every shape holds its three notes, in reach');
  const mw = g.get('mergeWarm'), W = (o) => Object.assign({ start: '2026-12-01', days: {}, bpm: {}, stage: {}, bonus: {}, prog: 0 }, o),
    a = W({ song: 'my-x', progAt: 9, stage: { 'song:my-x': 3 } }), b = W({ song: '', prog: 3, progAt: 4, stage: { 'song:my-x': 1 } });
  ok(mw(a, b).song === 'my-x' && mw(b, a).song === 'my-x' && mw(a, b).stage['song:my-x'] === 3 && !mw(a, W({ song: '', progAt: 12 })).song, 'song chords: the song chosen for the drill follows the newest choice');
}
/* ---- the map: no town, number or panel touches another, whichever stop is the current one ---- */
{
  const at = g.get('roadAt'), sc = g.get('roadScale'), tw = g.get('townW'), N = 15, ds = g.get('roadStops')(N),
    box = (i, c) => { const [x, y] = at(ds[i]), w = tw(ds[i], c); return [x - w * 0.45, y - w * 0.8, x + w * 0.45, y + Math.max(14, 30 * sc(ds[i])) + 8]; },
    hit = (p, q) => Math.min(p[2], q[2]) - Math.max(p[0], q[0]) > 1 && Math.min(p[3], q[3]) - Math.max(p[1], q[1]) > 1,
    panels = [[0, 0, 290, 215], [806, 0, 1112, 205], [20, 625, 416, 834]], bad = [];
  for (let c = 0; c < N; c++) {
    const B = ds.map((_, i) => box(i, i === c));
    B.forEach((p, i) => { B.forEach((q, j) => j > i && hit(p, q) && bad.push(i + 1 + '+' + (j + 1))); panels.forEach((q, j) => hit(p, q) && bad.push(i + 1 + '+panel' + j)); if (p[0] < 0 || p[2] > 1112 || p[3] > 834) bad.push(i + 1 + ' off the screen'); });
  }
  ok(!bad.length && ds[0] === 0 && ds[N - 1] === 1, 'map: nothing overlaps: ' + [...new Set(bad)]);
}
{
  /* the left hand early in the Journey: alone at the end of stop 3, under the right hand at the end of stops 5 and 6 */
  const les = (id) => JSON.parse(fs.readFileSync(path.join(ROOT, 'lessons', id + '.json'), 'utf8')),
    lh = (l) => l.notes.filter((n) => n.hand === 'L'),
    order = JSON.parse(fs.readFileSync(path.join(ROOT, 'lessons/index.json'), 'utf8')).regions[0].lessons,
    five = les('r1-03-five');
  ok(
    order.indexOf('r1-03-five') === 2 && lh(five).length >= 20 && lh(five).every((n) => n.start >= 128),
    'journey: the left hand plays at stop 3, in its last eight bars',
  );
  ok(!five.notes.some((n) => n.hand !== 'L' && n.start >= 128), 'journey: and it plays them alone');
  for (const id of ['r1-05-g-home', 'r1-06-f-home']) {
    const l = les(id),
      R = l.notes.filter((n) => n.hand !== 'L' && n.start >= 128);
    ok(
      lh(l).length === 16 && lh(l).every((n) => n.start >= 128 && n.len === 2) && R.length > 8,
      'journey: both hands in the last eight bars of ' + id,
    );
    ok(!(l.guide || []).some((g) => g[1] >= 128 && g[0] < 60), 'journey: the backing keeps out of the left hand there: ' + id);
  }
}
console.log(`${n} fast checks, ${fails.length} failed`);
console.log('failed checks:', fails);
process.exit(fails.length ? 1 : 0);
