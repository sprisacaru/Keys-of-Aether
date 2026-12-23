// By heart, checked in Node: how a performance is judged (on made-up performances of Ode to Joy), what comes next, the
// four stages, and the saved record (merging, damage, backup, old and new versions). Also the All of Me refund.
// Run: node tools/fast/test-heart.mjs
import { load } from './harness.mjs';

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
  st = g.get('heartStudy')('ode'),
  judge = g.get('heartJudge'),
  spb = 60 / st.tempo,
  O = {
    bar: st.bar,
    spb,
    parts: st.parts.map((p) => ({ id: p.id, name: p.name, at: p.at, to: p.bars[1] * st.bar })),
  };
let seed = 7;
const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
/* play notes a to b (in beats), starting at time t0, at a speed (1 = as written) that may change with the beat */
const play = (a, b, t0 = 0, speed = () => 1, loose = 20) => {
  const X = [],
    N = st.notes.filter((x) => x.start >= a - 1e-6 && x.start < b - 1e-6);
  let t = t0,
    at = a;
  N.forEach((x) => {
    while (at < x.start - 1e-6) {
      const d = Math.min(0.25, x.start - at);
      t += (d * spb * 1000) / speed(at);
      at += d;
    }
    X.push({ m: x.pitch, t: t + (R() - 0.5) * loose });
  });
  return X.sort((p, q) => p.t - q.t);
};
const end = (X) => X[X.length - 1].t,
  later = (X, i, ms) => X.map((x, j) => (j >= i ? { m: x.m, t: x.t + ms } : x)),
  J = (X) => judge(st.notes, X, O);

/* ---- a real performance, played like a person ---- */
{
  let r = J(play(0, 64));
  ok(r.ok && r.pc === 1 && !r.extra && !r.hes.length, 'exact: passes with nothing to report ' + r.why);
  r = J(play(0, 64, 0, () => 0.5));
  ok(r.ok && Math.abs(r.speed - 0.5) < 0.03, 'half speed passes, and the speed is reported');
  r = J(play(0, 64, 0, (b) => 0.75 + 0.35 * Math.sin(b / 5)));
  ok(r.ok, 'speeding up and slowing down passes ' + r.why);
  r = J(play(0, 64, 0, () => 1, 90));
  ok(r.ok, 'hands not quite together pass ' + r.why);
  const X = play(0, 64);
  X[40] = { m: X[40].m + 1, t: X[40].t };
  r = J(X);
  ok(r.ok && r.right === 125 && r.extra === 1, `one wrong note costs one note, not the rest (${r.right}, ${r.extra})`);
  r = J(X.filter((x, i) => i !== 40));
  ok(r.ok && r.right === 125, 'one missing note costs one note');
  const Y = play(0, 64);
  Y.splice(30, 0, { m: 71, t: Y[30].t - 40 }, { m: 72, t: Y[30].t - 20 });
  r = J(Y);
  ok(r.ok && r.right === 126 && r.extra === 2, 'two extra notes cost nothing after them');
  r = J(later(play(0, 64), 60, 1700));
  ok(r.ok && r.hes.length === 1 && !r.stops.length, `a short hesitation passes and is named (${r.why}, ${r.hes.length})`);
  /* a slip, then two beats left out, then on */
  const A = play(0, 21),
    B = play(24, 64, end(A) + 900);
  r = J(A.concat(B));
  ok(r.ok, 'skipping three beats after a slip and carrying on passes ' + r.why);
}
/* ---- starting again, and picking up ---- */
{
  const A = play(0, 14);
  let r = J(A.concat(play(0, 64, end(A) + 2500)));
  ok(r.ok && r.restarts === 1, `one false start is forgiven (${r.why}, ${r.restarts})`);
  const B = A.concat(play(0, 20, end(A) + 2000)),
    C = B.concat(play(0, 64, end(B) + 2000));
  r = J(C);
  ok(!r.ok && r.restarts === 2, `two false starts are not one performance (${r.why}, ${r.restarts})`);
  const D = play(0, 38);
  r = J(D.concat(play(32, 64, end(D) + 1500)));
  ok(r.ok && r.fixes.length === 1 && r.fixes[0] === 9, `breaking down in bar 10 and stepping back in at bar 9 passes (${r.why}, ${r.fixes})`);
}
/* ---- attempts stitched together ---- */
{
  let X = play(0, 16);
  for (const a of [16, 32, 48]) X = X.concat(play(a, a + 16, end(X) + 9000));
  let r = J(X);
  ok(!r.ok && r.why === 'stopped', 'four phrases with long gaps between them: not a performance ' + r.why);
  X = play(0, 16);
  for (const a of [12, 28, 44]) X = X.concat(play(a, a + 20, end(X) + 1500));
  r = J(X);
  ok(!r.ok && r.why === 'pieces', 'going back over every join: every note was played, but in pieces ' + r.why);
}
/* ---- not the piece ---- */
{
  ok(!J(play(0, 32)).ok && J(play(0, 32)).why === 'short', 'half of it is half of it');
  const X = play(0, 64);
  let r = J(X.filter((x) => x.t < 32 * spb * 1000 || x.t > 47.9 * spb * 1000));
  ok(!r.ok && r.weak.id === 'b', 'leaving the detour out is noticed, and named ' + r.why);
  r = J(X.map((x) => ({ m: x.m + 1, t: x.t })));
  ok(!r.ok, 'everything one key too high is not the piece');
  r = J(X.map((x, i) => ({ m: 60 + ((i * 7) % 12), t: x.t })));
  ok(!r.ok, 'random keys are not the piece');
  r = J(X.filter((x) => x.m >= 55));
  ok(!r.ok, 'the right hand alone is not the whole piece');
  const Z = X.map((x) => ({ m: x.m, t: x.t }));
  Z.forEach((x, i) => (x.t = i ? Z[i - 1].t + (R() < 0.5 ? 90 : 900) : 0));
  r = J(Z);
  ok(!r.ok && r.why === 'rhythm', 'the right notes with no rhythm at all: said so ' + r.why + ' ' + r.rhythm.toFixed(2));
  ok(J([{ m: 60, t: 0 }]).why === 'nothing', 'one note is nothing');
  const t0 = Date.now();
  J(X.concat(play(0, 64, end(X) + 800)).concat(play(0, 64, end(X) * 2 + 1600)));
  ok(Date.now() - t0 < 1500, 'judging three performances in a row is quick');
}

/* ---- the study itself ---- */
{
  const [a1, a2, b, a3] = st.parts;
  ok(st.parts.reduce((t, p) => t + p.notes.length, 0) === st.notes.length, 'the phrases hold every note once');
  ok(a3.diff.exact && !a2.diff.exact, 'the last phrase repeats the second exactly; the second is not the first');
  ok(
    a2.diff.fresh.every((x) => x.start >= 28 - 1e-6) && a2.diff.fresh.length > 0,
    'what differs between question and answer is only the last bar',
  );
  ok(a1.ladder.length === 8 && a2.ladder.length === 3 && a3.ladder.length === 2 && b.ladder.length === 8, 'a repeated phrase needs fewer steps');
  ok(
    b.notes.filter((x) => x.hand !== 'L' && x.pitch < 60).length === 1 &&
      st.notes.filter((x) => x.hand !== 'L' && x.pitch < 60).length === 1,
    'the low G is the only tune note outside the five fingers',
  );
  ok(
    st.def.parts.every((p, i) => !i || st.def.joins[st.def.parts[i - 1].id + '-' + p.id]),
    'every join has its words',
  );
  /* one of his own songs could use the same rules: a list of phrases is all it needs */
  const own = g.get('heartStudy')(
    'my-1',
    { parts: [{ id: 'x', name: 'X', bars: [1, 2] }, { id: 'y', name: 'Y', bars: [3, 4], like: 'x' }] },
    {
      id: 'my-1',
      mine: true,
      timeSig: [3, 4],
      levels: [0, 0, { tempo: 90, notes: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => ({ pitch: 60 + (i % 6), start: i, len: 1, hand: 'R' })) }],
    },
  );
  ok(own.parts[1].diff.exact && own.parts[0].ladder.length === 4 && own.parts[1].ladder.length === 2, 'a song of another kind, with one hand and three beats, works without anything written for it');
}

/* ---- what comes next, and the four stages, over some weeks ---- */
const DAY = 864e5,
  T0 = new Date(2026, 11, 23, 18).getTime();
{
  const h = load(),
    get = h.get,
    put = get('heartPut'),
    next = (t) => get('heartNext')(st, get('dayOf')(t)),
    level = () => get('heartLevel')('ode', st),
    log = (t, good) => get('heartLog')('ode', t, good, good ? 97 : 40);
  ok(level().now === 0 && next(T0).k === 'idea', 'a new piece starts with an idea, in Learning');
  /* follow the recommendation, always playing cleanly */
  get('heartTouch')('ode', T0);
  const seen = [];
  let t = T0;
  for (let i = 0; i < 80; i++) {
    const x = next(T0),
      r = put('ode');
    t += 60000;
    seen.push(x.k);
    if (x.k === 'idea') r.x['seen:' + x.part + ':' + x.idea] = t;
    else if (x.k === 'step') {
      const p = st.parts.find((q) => q.id === x.part),
        o = r.p[p.id] || (r.p[p.id] = { lv: 0, b: 0 }),
        s = p.ladder[o.lv];
      o.lv = get('heartStep')(p.ladder, o.lv, 'clean');
      if (s.h === 'B') o.b = Math.max(o.b, s.a + 1);
      o.t = t;
    } else if (x.k === 'join') r.x['join:' + x.a + '-' + x.b] = t;
    else if (['start', 'dist', 'lost'].includes(x.k)) r.x[x.k] = t;
    else break;
  }
  ok(seen[seen.length - 1] === 'perf', 'following it leads to the performance');
  ok(seen.filter((k) => k === 'step').length === 21 && seen.filter((k) => k === 'join').length === 3 && ['start', 'dist', 'lost'].every((k) => seen.includes(k)), 'on the way: every step, every join, starting anywhere, a distraction, getting lost');
  ok(level().now === 1, 'every phrase with both hands: Hands together');
  let L = log(t + 1e6, true);
  ok(L.now.now === 2 && !L.cold, 'one continuous performance: By heart');
  for (let i = 0; i < 5; i++) L = log(t + 2e6 + i * 1e6, true);
  ok(L.now.now === 2 && L.now.best === 2, 'five more the same day do not make it Kept');
  ok(next(T0).k === 'rest' && level().due === '2026-12-24', 'then it says to leave it alone until tomorrow');
  L = log(T0 + DAY, true);
  ok(L.cold && L.gap === 1 && L.now.due === '2026-12-27', 'the next day, cold: the next return is three days off');
  L = log(T0 + 4 * DAY, true);
  ok(L.now.now === 2 && L.now.due === '2027-01-03', 'three days later: a week off');
  get('heartTouch')('ode', T0 + 11 * DAY);
  L = log(T0 + 11 * DAY + 600000, true);
  ok(!L.cold && L.now.now === 2, 'a week later but after warming up on it: not Kept');
  ok(L.now.due === '2027-01-10', 'and the date moves on from that day');
  L = log(T0 + 18 * DAY, true);
  ok(L.cold && L.gap === 7 && L.now.now === 3 && L.now.due === '2027-01-31', 'a week away and cold: Kept, and the next is three weeks off');
  L = log(T0 + 39 * DAY, false);
  ok(L.now.now === 1 && L.now.best === 3 && L.now.due === '', 'a cold failure steps back to Hands together, and the record of Kept stays');
  L = log(T0 + 39 * DAY + 600000, true);
  ok(L.now.now === 2, 'one good performance brings back By heart');
  L = log(T0 + 60 * DAY, true);
  ok(L.now.now === 3, 'and a cold one after a week or more brings back Kept');
  L = log(T0 + 60 * DAY + 600000, false);
  ok(L.now.now === 3, 'a bad run later the same day, once warm, takes nothing away');
  const again = load({ koa_save_v1: h.mem.get('koa_save_v1') });
  ok(again.get('heartLevel')('ode').now === 3, 'it is all there after a reload');
}
{
  const step = g.get('heartStep'),
    L = st.parts[0].ladder;
  ok(step(L, 0, 'perfect') === 1 && step(L, 1, 'perfect') === 3, 'a spotless run may skip a step');
  ok(step(L, 5, 'perfect') === 7 && step(L, 7, 'clean') === 8, 'but never the last one, with no help at all');
  ok(step(L, 2, 'perfect') === 3 && step(L, 3, 'perfect') === 4, 'nor the first with a new hand');
  ok(step(L, 0, 'hard') === 0 && step(L, 5, 'hard') === 4 && step(L, 5, 'again') === 5, 'a hard run goes back one, a middling one stays');
}

/* ---- the saved record ---- */
{
  const I = (k) => Math.floor(R() * k),
    rnd = () => {
      const o = { p: {}, x: {}, days: {}, runs: {}, best: {} };
      for (const k of ['a1', 'a2', 'b', 'a3']) if (R() < 0.7) o.p[k] = { lv: I(9), t: 1000 + I(4), b: I(5) };
      for (const k of ['start', 'dist', 'join:a1-a2']) if (R() < 0.5) o.x[k] = 1000 + I(5);
      for (let i = 0; i < I(110); i++) {
        const t = T0 + I(120) * DAY + I(1e6);
        o.days[g.get('dayOf')(t)] = t;
        if (R() < 0.6) o.runs[T0 + I(120) * 1000] = { ok: R() < 0.5, pc: I(100) };
      }
      for (const k of ['h', 'k', 'kl']) if (R() < 0.5) o.best[k] = 1000 + I(9);
      return R() < 0.1 ? undefined : { ode: o };
    },
    M = g.get('mergeHeart'),
    canon = (v) =>
      v && typeof v === 'object'
        ? Object.keys(v)
            .sort()
            .reduce((o, k) => ((o[k] = canon(v[k])), o), {})
        : v,
    S = (v) => JSON.stringify(canon(v ?? null));
  let a1 = 0,
    a2 = 0,
    a3 = 0,
    a4 = 0;
  for (let i = 0; i < 600; i++) {
    const [a, b, c] = [rnd(), rnd(), rnd()].map((v) => M(v, v) || undefined);
    if (S(M(a, b)) !== S(M(b, a))) a1++;
    if (S(M(M(a, b), b)) !== S(M(a, b))) a2++;
    if (S(M(M(a, b), c)) !== S(M(a, M(b, c)))) a3++;
    const m = M(a, b);
    if (a && b && Object.keys(a.ode.best).some((k) => !m.ode.best[k])) a4++;
  }
  ok(!a1, `merge: the same whichever way round (${a1})`);
  ok(!a2, `merge: again changes nothing (${a2})`);
  ok(!a3, `merge: three devices, any order (${a3})`);
  ok(!a4, `merge: what was reached is never lost (${a4})`);
}
{
  /* damage, and the full backup */
  const h = load(),
    s = h.get('save');
  h.get('heartLog')('ode', T0, true, 97);
  s.xp = 400;
  h.get('persist')();
  const good = h.mem.get('koa_save_v1'),
    bad = JSON.parse(good);
  bad.heart.ode.runs = 'x';
  bad.heart.other = 5;
  ok(/By heart/.test(h.get('saveCheck')(bad)), 'a damaged By heart record is noticed');
  const mended = h.get('saveMend')(bad);
  ok(mended && mended.xp === 400 && mended.heart.ode.best.h === T0 && !mended.heart.other, 'and mended without losing the rest');
  ok(h.get('saveCheck')(JSON.parse(good)) === '' && h.get('saveCheck')({ stats: {} }) === '', 'sound saves, with and without it, are sound');
  ok(JSON.stringify(JSON.parse(good).heart).length < 400, 'a performance takes little room');
}

/* ---- All of Me is free, and the XP comes back exactly once ---- */
{
  const old = { xp: 9000, stats: {}, lessons: {}, shrines: {}, owned: { 'song-allofme': true, 'song-nuvole': true }, streak: {} },
    h = load({ koa_save_v1: JSON.stringify(old) }),
    w = () => h.get('wallet')();
  ok(w() === 6000, `9,000 earned, Nuvole Bianche bought: 6,000 to spend, not 3,000 (${w()})`);
  const m = h.get('mergeSaves'),
    C = (x) => JSON.parse(JSON.stringify(x));
  let s = h.get('save');
  for (let i = 0; i < 5; i++) s = m(C(s), C(old));
  const h2 = load({ koa_save_v1: JSON.stringify(s) });
  ok(h2.get('wallet')() === 6000 && s.xp === 9000 && s.owned['song-allofme'] === true, 'after five syncs with an old copy: still 6,000, once, and still marked as earned');
  const none = load({ koa_save_v1: JSON.stringify(Object.assign(C(old), { owned: {} })) });
  ok(none.get('wallet')() === 9000, 'someone who never bought it gets nothing extra');
  const mine = { mine: true, slot: 'song-allofme', name: 'x', levels: [] };
  ok(!none.get('myLocked')(mine) && none.get('songFree')(mine) && none.get('myLocked')({ mine: true, slot: 'song-nuvole', name: 'y' }), 'All of Me is never locked; the other song slots still are');
}
console.log(n + ' By heart checks, ' + fails.length + ' failed');
console.log('failed checks:', JSON.stringify(fails));
process.exit(fails.length ? 1 : 0);
