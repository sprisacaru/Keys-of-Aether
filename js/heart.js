// By heart: the rules. What a piece to memorise is made of, which exercise comes next, what is saved, how it merges,
// and how a performance from memory is judged. No drawing here, so all of it is tested in Node. The screens are in
// js/heart-play.js; what is said about a piece is in learn/heart-*.js.
'use strict';
/* ---------- a piece to learn by heart ----------
   KOA_HEART[songId] = { parts: [{ id, name, bars: [first, last], like, ideas, … }], … }. The notes always come from the
   Arcade song of the same id (both hands, full speed), so his own imported songs need only a list of parts, and no
   note is ever written down twice. bars count from 1, as on paper. like: an earlier part this one repeats. */
const HELP = ['Full', 'Keys', 'First note', 'None'];
const heartDef = (id) => (window.KOA_HEART || {})[id] || null;
function heartStudy(id, def, song) {
  def = def || heartDef(id);
  song = song || ARC.find((s) => s.id === id);
  if (!def || !song || !def.parts || !def.parts.length) return null;
  const bar = song.timeSig[0],
    notes = song.levels[2].notes
      .filter((n) => n.pitch !== 'any')
      .slice()
      .sort((a, b) => a.start - b.start || a.pitch - b.pitch),
    cut = (a, b) => notes.filter((n) => n.start >= (a - 1) * bar - 1e-6 && n.start < b * bar - 1e-6),
    parts = def.parts.map((p, i) => {
      const N = cut(p.bars[0], p.bars[1]);
      return Object.assign({}, p, { i, notes: N, at: (p.bars[0] - 1) * bar });
    });
  parts.forEach((p) => {
    const q = p.like && parts.find((x) => x.id === p.like);
    p.diff = q ? heartDiff(q, p) : null;
    p.ladder = heartLadder(p);
  });
  return { id, def, song, bar, notes, cut, parts, tempo: song.levels[2].tempo };
}
/* what changes when a phrase comes back: the notes of b that are not in a at the same place, and the bars they are in */
function heartDiff(a, b) {
  const k = (p, n) => Math.round((n.start - p.at) * 48) + ':' + n.pitch + ':' + (n.hand === 'L' ? 'L' : 'R'),
    A = new Set(a.notes.map((n) => k(a, n))),
    fresh = b.notes.filter((n) => !A.has(k(b, n)));
  return {
    fresh,
    same: b.notes.length - fresh.length,
    exact: !fresh.length && a.notes.length === b.notes.length,
  };
}
/* the steps for one phrase: [hand, help, hear it first]. A phrase that repeats an earlier one starts near the end. */
const HRUNGS = [
  ['R', 0, 0],
  ['R', 1, 1],
  ['R', 2, 1],
  ['L', 1, 0],
  ['B', 0, 0],
  ['B', 1, 0],
  ['B', 2, 1],
  ['B', 3, 0],
];
function heartLadder(p) {
  const hasR = p.notes.some((n) => n.hand !== 'L'),
    hasL = p.notes.some((n) => n.hand === 'L'),
    both = hasR && hasL;
  let L = HRUNGS.map(([h, a, e]) => ({ h, a, e: !!e }));
  /* one hand alone: its own four steps, and they count as the whole phrase */
  if (!both) L = L.filter((r) => r.h === 'B').map((r) => Object.assign(r, { h: 'B' }));
  if (p.diff) L = L.filter((r) => r.h === 'B' && r.a >= (p.diff.exact ? 2 : 1));
  return L;
}

/* ---------- what is saved: save.heart[songId] ----------
   p[part]  { lv: the step he is on, t: when it last changed, b: 1 to 4, how little help he has played both hands with }
   x[key]   when an exercise was last passed or an explanation read ('seen:a1:0', 'join:a1-a2', 'start', 'dist', 'lost')
   days     { 'YYYY-MM-DD': the first moment that day he heard or played the piece }, newest 90
   runs     { moment: { ok, pc } }, performances from memory, newest 40
   best     { h: first by heart, k: first Kept, kl: latest Kept }
   See docs/SAVE_ARCHITECTURE.md. */
const HEART_DAYS = 90,
  HEART_RUNS = 40;
const heartRec = (id) => {
  const r = (save.heart || {})[id] || {};
  return { p: r.p || {}, x: r.x || {}, days: r.days || {}, runs: r.runs || {}, best: r.best || {} };
};
function heartPut(id) {
  save.heart = save.heart || {};
  const r = (save.heart[id] = Object.assign(save.heart[id] || {}, heartRec(id)));
  return r;
}
const heartTop = (o, n) =>
  Object.keys(o)
    .sort((a, b) => (isNaN(a) || isNaN(b) ? (a < b ? -1 : a > b ? 1 : 0) : a - b))
    .slice(-n)
    .reduce((r, k) => ((r[k] = o[k]), r), {});
/* Two devices: the step he is on is the one that changed last (it can go down as well as up); everything that records
   something he did is kept from both sides. The same answer whichever device merges, and merging twice changes nothing. */
function mergeHeart(a, b) {
  if (!a || !b) return JSON.parse(JSON.stringify(a || b || null));
  const out = {},
    keys = (x, y) => new Set(Object.keys(x || {}).concat(Object.keys(y || {}))),
    maxAll = (x, y) => {
      const o = {};
      for (const k of keys(x, y)) o[k] = Math.max(+(x || {})[k] || 0, +(y || {})[k] || 0);
      return o;
    };
  for (const id of keys(a, b)) {
    const A = a[id] || {},
      B = b[id] || {},
      o = Object.assign({}, B, A, { p: {}, x: maxAll(A.x, B.x), days: {}, runs: {}, best: {} });
    for (const k of keys(A.p, B.p)) {
      const p = (A.p || {})[k],
        q = (B.p || {})[k];
      if (!p || !q) o.p[k] = p || q;
      else {
        const w =
          (p.t || 0) > (q.t || 0) ? p : (q.t || 0) > (p.t || 0) ? q : (p.lv || 0) >= (q.lv || 0) ? p : q;
        o.p[k] = Object.assign({}, mergeRec(p, q), { lv: w.lv || 0 });
      }
    }
    for (const d of keys(A.days, B.days))
      o.days[d] = Math.min((A.days || {})[d] || Infinity, (B.days || {})[d] || Infinity);
    for (const t of keys(A.runs, B.runs)) {
      const p = (A.runs || {})[t],
        q = (B.runs || {})[t];
      o.runs[t] = p && q ? mergePick(p, q) : p || q;
    }
    o.days = heartTop(o.days, HEART_DAYS);
    o.runs = heartTop(o.runs, HEART_RUNS);
    for (const k of keys(A.best, B.best)) {
      const p = +(A.best || {})[k] || 0,
        q = +(B.best || {})[k] || 0;
      o.best[k] = p && q ? (k === 'kl' ? Math.max(p, q) : Math.min(p, q)) : p || q;
    }
    out[id] = o;
  }
  return out;
}

/* ---------- days, and when to come back ---------- */
const dayOf = (ts) => {
    const d = new Date(ts);
    return (
      d.getFullYear() +
      '-' +
      String(d.getMonth() + 1).padStart(2, '0') +
      '-' +
      String(d.getDate()).padStart(2, '0')
    );
  },
  dayNum = (k) => {
    const [y, m, d] = k.split('-').map(Number);
    return Math.round(Date.UTC(y, m - 1, d) / 864e5);
  },
  dayAdd = (k, n) => new Date((dayNum(k) + n) * 864e5).toISOString().slice(0, 10);
const HEART_GAPS = [1, 3, 7, 21, 60] /* days away before each return: a guess, to be tuned */,
  HEART_KEEP = 7; /* days away that make it Kept */
/* he heard or played the piece now: the first such moment of a day decides whether a performance was cold */
function heartTouch(id, ts) {
  if (!heartDef(id)) return;
  ts = ts || Date.now();
  const r = heartPut(id),
    d = dayOf(ts);
  if (r.days[d] && r.days[d] <= ts) return;
  r.days[d] = ts;
  r.days = heartTop(r.days, HEART_DAYS);
  persist();
}
/* a run started elsewhere in the game (Arcade 'arc-ode', or a Journey stop with the same tune) also counts as meeting it */
function heartMet(lid) {
  for (const id in window.KOA_HEART || {})
    if ((lid === 'arc-' + id || (heartDef(id).also || []).includes(lid)) && (save.heart || {})[id])
      heartTouch(id);
}
/* the performances, oldest first, each with whether it was cold (nothing of the piece heard or played before it that
   day) and how many days had passed since the piece was last touched. Worked out from the days, not stored. */
function heartRuns(r) {
  const days = Object.keys(r.days).sort();
  return Object.keys(r.runs)
    .map(Number)
    .sort((a, b) => a - b)
    .map((t) => {
      const d = dayOf(t),
        prev = days.filter((x) => x < d).pop();
      return Object.assign(
        { t, cold: !(r.days[d] < t), gap: prev ? dayNum(d) - dayNum(prev) : 0 },
        r.runs[t],
      );
    });
}
const HEART_STATES = ['Learning', 'Hands together', 'By heart', 'Kept'];
/* where he stands: now, and the furthest he has been (which is never taken away) */
function heartLevel(id, st) {
  const r = heartRec(id),
    parts = (st || heartDef(id) || { parts: [] }).parts,
    both = parts.length > 0 && parts.every((p) => ((r.p[p.id] || {}).b || 0) >= 1),
    runs = heartRuns(r),
    fail = runs.filter((x) => x.cold && !x.ok && r.best.h && x.t > r.best.h).pop(),
    lastOk = runs.filter((x) => x.ok).pop(),
    base = both ? 1 : 0;
  const best = r.best.k ? 3 : r.best.h ? 2 : base,
    lost = fail && (!lastOk || lastOk.t < fail.t);
  let now = base;
  if (best >= 2) now = lost ? 1 : r.best.k && (!fail || (r.best.kl || 0) > fail.t) ? 3 : 2;
  /* how many of the returns he has made since it was last lost, and the day of the next one */
  let n = -1;
  runs.forEach((x) => {
    if (x.cold && !x.ok) n = -1;
    else if (x.ok && n < 0) n = 0;
    if (x.ok && x.cold && n >= 0) while (n < HEART_GAPS.length - 1 && x.gap >= HEART_GAPS[n]) n++;
  });
  const last = Object.keys(r.days).sort().pop();
  return {
    now,
    best,
    name: HEART_STATES[now],
    n,
    due: now >= 2 && last ? dayAdd(last, HEART_GAPS[Math.max(0, n)]) : '',
    last,
  };
}
/* write down a performance. Returns what it earned. */
function heartLog(id, t, ok, pc) {
  heartTouch(id, t);
  const r = heartPut(id),
    was = heartLevel(id);
  r.runs[t] = { ok: !!ok, pc };
  r.runs = heartTop(r.runs, HEART_RUNS);
  const me = heartRuns(r).find((x) => x.t === t);
  if (ok) {
    if (!r.best.h) r.best.h = t;
    if (was.best >= 2 && me.cold && me.gap >= HEART_KEEP) {
      if (!r.best.k) r.best.k = t;
      r.best.kl = Math.max(r.best.kl || 0, t);
    }
  }
  persist();
  return { was, now: heartLevel(id), cold: me.cold, gap: me.gap };
}

/* ---------- the next thing to do: always exactly one ---------- */
const heartLearned = (st, r, p) => ((r.p[p.id] || {}).lv || 0) >= p.ladder.length;
function heartNext(st, day) {
  const r = heartRec(st.id),
    L = heartLevel(st.id, st),
    P = st.parts,
    learned = P.filter((p) => heartLearned(st, r, p)),
    fresh = !r.days[day]; /* nothing of this piece yet today */
  if (L.now >= 2) return L.due <= day ? { k: 'perf', cold: true } : { k: 'rest', due: L.due };
  /* a new day starts by finding out what stayed: the phrase he has not met for longest, with no help */
  if (fresh && learned.length && learned.length < P.length) {
    const p = learned.slice().sort((a, b) => r.p[a.id].t - r.p[b.id].t || a.i - b.i)[0];
    return { k: 'recall', part: p.id };
  }
  if (fresh && learned.length === P.length && Object.keys(r.runs).length) return { k: 'perf', cold: true };
  for (const p of P) {
    if (!heartLearned(st, r, p)) {
      const lv = (r.p[p.id] || {}).lv || 0,
        idea = (p.ideas || []).findIndex((x, i) => x.at <= lv && !r.x['seen:' + p.id + ':' + i]);
      if (idea >= 0) return { k: 'idea', part: p.id, idea };
      return { k: 'step', part: p.id, lv };
    }
    const q = P[p.i - 1];
    if (q && !r.x['join:' + q.id + '-' + p.id]) return { k: 'join', a: q.id, b: p.id };
  }
  if (P.length > 1) for (const k of ['start', 'dist', 'lost']) if (!r.x[k]) return { k };
  return { k: 'perf' };
}
/* after a practice run: a clean one moves on (a perfect one may skip a step, but never the first with a new hand or
   the last one), a hard one goes back a step, anything else is simply played again */
function heartGrade(events, slips, peeks) {
  if (!events) return 'again';
  if (!slips && !peeks) return 'perfect';
  if (peeks <= 1 && slips <= Math.max(1, Math.round(events * 0.12))) return 'clean';
  return slips + peeks > events * 0.4 ? 'hard' : 'again';
}
function heartStep(ladder, lv, grade) {
  if (grade === 'hard') return Math.max(0, lv - 1);
  if (grade === 'again') return lv;
  const n = lv + 1,
    skip = grade === 'perfect' && n < ladder.length - 1 && ladder[n].h === ladder[lv].h && lv > 0;
  return Math.min(ladder.length, skip ? n + 1 : n);
}

/* ---------- judging a performance from memory ----------
   T: the notes of the piece. X: what he played, [{ m, t in ms }]. The two are lined up as wholes, not one by one, so a
   wrong, missing or extra note costs itself and nothing after it. He may also go back (a restart, or a bar picked up
   again) or jump ahead, at a price; that is how a restart is told from fresh mistakes.
   Every number marked "guess" is one, to be tuned on his real playing. */
const HJ = {
  hit: 2,
  miss: -1,
  extra: -1,
  back: -5 /* going back, guess */,
  stop: 4 /* seconds of silence beyond what the music asks for that count as stopping, guess */,
  hes: 1.2 /* seconds that count as a hesitation, guess */,
  need: 0.9 /* share of the notes, guess */,
  part: 0.7 /* and at least this share of every phrase, guess */,
  fixes: 2 /* short pick-ups allowed, guess */,
  rhythm: 0.6 /* share of the steps in roughly the right rhythm, guess */,
};
function heartAlign(T, X) {
  /* the notes that start together form one event */
  const ev = [];
  T.forEach((n) => {
    const l = ev[ev.length - 1];
    if (l && n.start - l.at < 0.02) l.m.push(n.pitch);
    else ev.push({ at: n.start, m: [n.pitch] });
  });
  const N = ev.length,
    M = X.length,
    W = N + 1,
    S = new Float64Array(W * (M + 1)).fill(-1e9),
    F = new Int32Array(W * (M + 1)).fill(-1) /* where each best score came from */,
    K = new Uint8Array(W * (M + 1)); /* 1 event played, 2 event missed, 3 extra note, 4 went back */
  for (let i = 0; i <= N; i++) S[i] = i ? -1e9 : 0;
  const got = (e, j, k) => {
    const left = ev[e].m.slice();
    let h = 0;
    for (let q = j; q < j + k; q++) {
      const a = left.indexOf(X[q].m);
      if (a >= 0) {
        left.splice(a, 1);
        h++;
      }
    }
    return h;
  };
  const put = (c, v, from, kind) => {
    if (v > S[c] + 1e-9) {
      S[c] = v;
      F[c] = from;
      K[c] = kind;
    }
  };
  for (let j = 0; j <= M; j++) {
    const row = j * W;
    for (let i = 0; i < N; i++) put(row + i + 1, S[row + i] + HJ.miss * ev[i].m.length, row + i, 2);
    /* going back: from the best place after i to an earlier event */
    let bv = -1e9,
      bi = -1;
    for (let i = N; i >= 0; i--) {
      if (bi > i && j) put(row + i, bv + HJ.back, row + bi, 4);
      if (S[row + i] > bv && K[row + i] !== 4) {
        bv = S[row + i];
        bi = i;
      }
    }
    if (j === M) break;
    for (let i = 0; i <= N; i++) {
      const s = S[row + i];
      if (s < -1e8) continue;
      put(row + W + i, s + HJ.extra, row + i, 3);
      if (i === N) continue;
      const size = ev[i].m.length;
      for (let k = 1; k <= size + 1 && j + k <= M; k++) {
        const h = got(i, j, k);
        if (h)
          put(row + k * W + i + 1, s + HJ.hit * h + HJ.miss * (size - h) + HJ.extra * (k - h), row + i, 1);
      }
    }
  }
  /* the end: what was never reached is simply missing */
  let c = M * W,
    b = -1e9;
  for (let i = 0; i <= N; i++)
    if (S[M * W + i] > b) {
      b = S[M * W + i];
      c = M * W + i;
    }
  const path = [];
  while (F[c] >= 0) {
    const f = F[c];
    path.push({ k: K[c], i: f % W, j: Math.floor(f / W), to: c % W, j2: Math.floor(c / W) });
    c = f;
  }
  return { ev, path: path.reverse() };
}
/* o: { bar: beats in a bar, spb: seconds a beat as written, parts: [{ id, name, at, to }] in beats, cut: he left early } */
function heartJudge(T, X, o) {
  const { ev, path } = heartAlign(T, X),
    total = T.length,
    barOf = (i) => Math.floor(ev[Math.min(i, ev.length - 1)].at / o.bar + 1e-6) + 1,
    takes = [];
  let cur = null;
  const open = (from) => takes.push((cur = { from, hits: [], extra: 0, fixes: [], stops: [], hes: [] }));
  path.forEach((s) => {
    if (s.k === 4) {
      /* back to a place further in is a pick-up, and the performance goes on; back to the top is a new start */
      if (ev[s.to].at >= o.bar - 1e-6) cur && cur.fixes.push(barOf(s.to));
      else if (cur && cur.hits.length) open(s.to);
      return;
    }
    if (!cur) open(s.i);
    if (s.k === 3) cur.extra++;
    if (s.k === 1) {
      const left = ev[s.i].m.slice(),
        ms = [];
      let t = null;
      for (let q = s.j; q < s.j2; q++) {
        const a = left.indexOf(X[q].m);
        if (a >= 0) {
          ms.push(left.splice(a, 1)[0]);
          if (t == null) t = X[q].t;
        } else cur.extra++;
      }
      cur.hits.push({ i: s.i, n: ms.length, t, at: ev[s.i].at });
    }
  });
  /* time: each step is measured against the speed he was going at around it, so slowing down and speeding up are free */
  takes.forEach((k) => {
    const H = k.hits,
      sp = [];
    for (let i = 1; i < H.length; i++) {
      const b = H[i].at - H[i - 1].at;
      sp.push(b > 0.01 ? (H[i].t - H[i - 1].t) / 1000 / b : null);
    }
    let good = 0,
      n = 0;
    const slow = (i, late) => {
      const x = { bar: barOf(H[i + 1].i), s: late };
      if (late > HJ.stop) k.stops.push(x);
      else if (late > HJ.hes) k.hes.push(x);
    };
    sp.forEach((v, i) => {
      if (v == null)
        return slow(i, (H[i + 1].t - H[i].t) / 1000 - o.spb); /* a pick-up: no step to compare with */
      const near = sp
          .slice(Math.max(0, i - 6), i + 7)
          .filter((x) => x != null)
          .sort((a, b) => a - b),
        mid = near[near.length >> 1] || o.spb,
        b = H[i + 1].at - H[i].at,
        late = (v - mid) * b;
      n++;
      if (v / mid > 0.55 && v / mid < 1.8) good++;
      slow(i, late);
    });
    k.rhythm = n ? good / n : 1;
    k.secs = H.length ? (H[H.length - 1].t - H[0].t) / 1000 : 0;
    k.beats = H.length ? H[H.length - 1].at - H[0].at : 0;
    /* a note played twice because he picked a bar up again counts once */
    const best = {};
    H.forEach((h) => (best[h.i] = Math.max(best[h.i] || 0, h.n)));
    k.right = Object.values(best).reduce((a, b) => a + b, 0);
    k.best = best;
    k.parts = (o.parts || []).map((p) => {
      let all = 0,
        hit = 0;
      ev.forEach((e, i) => {
        if (e.at < p.at - 1e-6 || e.at >= p.to - 1e-6) return;
        all += e.m.length;
        hit += best[i] || 0;
      });
      return { id: p.id, name: p.name, pc: all ? hit / all : 1 };
    });
  });
  const real = takes.filter((k) => k.right >= Math.min(6, total * 0.1)),
    /* the last start is the performance; what came before it is only counted */
    main = real[real.length - 1],
    any = new Set();
  if (!main)
    return {
      ok: false,
      why: 'nothing',
      pc: 0,
      takes: 0,
      restarts: 0,
      parts: [],
      stops: [],
      hes: [],
      fixes: [],
      extra: 0,
    };
  real.forEach((k) => Object.keys(k.best).forEach((i) => any.add(i)));
  const restarts = real.length - 1,
    pc = main.right / total,
    weak = main.parts.slice().sort((a, b) => a.pc - b.pc)[0],
    whole = any.size / ev.length >= HJ.need;
  let why = '';
  /* every note was played at some point, but not in one go: attempts, not a performance */
  if (whole && (restarts > 1 || (restarts && pc < HJ.need) || main.fixes.length > HJ.fixes)) why = 'pieces';
  else if (main.stops.length) why = 'stopped';
  else if (restarts > 1) why = 'restarts';
  else if (pc < HJ.need) why = main.hits[main.hits.length - 1].i < ev.length * 0.85 ? 'short' : 'notes';
  else if (weak && weak.pc < HJ.part) why = 'part';
  else if (main.fixes.length > HJ.fixes) why = 'fixes';
  else if (main.extra > total * 0.15) why = 'extra';
  else if (main.rhythm < HJ.rhythm) why = 'rhythm';
  return {
    ok: !why,
    why,
    whole,
    pc,
    right: main.right,
    total,
    extra: main.extra,
    restarts,
    fixes: main.fixes,
    stops: main.stops,
    hes: main.hes,
    rhythm: main.rhythm,
    speed: main.beats && main.secs ? main.beats / main.secs / (1 / o.spb) : 1,
    secs: main.secs,
    parts: main.parts,
    weak,
    takes: real.length,
    last: main.hits[main.hits.length - 1].i / (ev.length - 1),
  };
}
