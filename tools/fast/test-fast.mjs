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

console.log(`${n} fast checks, ${fails.length} failed`);
console.log('failed checks:', fails);
process.exit(fails.length ? 1 : 0);
