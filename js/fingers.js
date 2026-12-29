// Suggested fingers for songs whose score has none: his own files, and most of the built-in Arcade songs.
// A suggestion, never "the right fingering": hands differ, and a teacher or a printed score wins.
//
// How: each hand is worked out by itself, over the whole song at once. For every note or chord all sensible fingers
// are tried, and the cheapest way through the song is kept. What costs: spans between two fingers that are tighter or
// wider than a hand likes (the table is from Parncutt and others, 1997, "An ergonomic model of keyboard fingering"),
// passing the thumb, the thumb or little finger on a black key, the weak fingers, the same finger on two different
// keys in a row, and changing finger on a repeated key. A finger that is still holding a key is not free.
// The left hand is the same thing in a mirror.
'use strict';
/* semitones from the lower-numbered finger to the higher: possible, comfortable, relaxed; relaxed, comfortable, possible */
const SPAN = {
  12: [-5, -3, 1, 5, 8, 10],
  13: [-4, -2, 3, 7, 10, 12],
  14: [-3, -1, 5, 9, 12, 14],
  15: [-1, 1, 7, 10, 13, 15],
  23: [1, 1, 1, 2, 3, 5],
  24: [1, 1, 3, 4, 5, 7],
  25: [2, 2, 5, 6, 8, 10],
  34: [1, 1, 1, 2, 2, 4],
  35: [1, 1, 3, 4, 5, 7],
  45: [1, 1, 1, 2, 3, 5],
};
const fgBlack = (p) => [1, 3, 6, 8, 10].includes(((p % 12) + 12) % 12);
/* how far finger a on key p and finger b on key q are from comfortable. dir 1: right hand, -1: left */
function fgSpan(a, p, b, q, dir) {
  if (a > b) return fgSpan(b, q, a, p, dir);
  const d = (q - p) * dir,
    T = SPAN[a * 10 + b],
    k = a === 1 ? 1 : 2;
  let c = 0;
  if (d > T[3]) c += (d - T[3]) * k;
  if (d > T[4]) c += (d - T[4]) * 2;
  if (d > T[5]) c += 10;
  if (d < T[2]) c += (T[2] - d) * k;
  if (d < T[1]) c += (T[1] - d) * 2;
  if (d < T[0]) c += 10;
  return c;
}
/* every rising choice of k fingers out of five */
const fgPick = [[], [], [], [], [], []];
for (let m = 1; m < 32; m++) {
  const f = [1, 2, 3, 4, 5].filter((x) => m & (1 << (x - 1)));
  fgPick[f.length].push(f);
}
/* one hand. ns: its notes (pitch, start, len, finger if known). spb: seconds a beat. Returns the fingers in the same order */
function fingerHand(ns, dir, spb) {
  const out = ns.map((n) => n.finger || 0),
    idx = ns.map((n, i) => i).sort((a, b) => ns[a].start - ns[b].start || (ns[a].pitch - ns[b].pitch) * dir),
    ev = [];
  let on = []; /* notes still held down */
  for (let i = 0; i < idx.length;) {
    const at = ns[idx[i]].start,
      now = [];
    while (i < idx.length && ns[idx[i]].start - at < 0.02) now.push(idx[i++]);
    const lo = Math.min(...now.map((j) => ns[j].pitch)),
      hi = Math.max(...now.map((j) => ns[j].pitch));
    /* a note counts as held only if one hand could really hold it: longer notes in files are often the pedal */
    on = on.filter((j) => {
      const n = ns[j],
        left = n.start + n.len - at;
      return (
        left > 0.12 &&
        left > n.len * 0.2 &&
        Math.max(hi, n.pitch) - Math.min(lo, n.pitch) <= 12 &&
        !now.some((k) => ns[k].pitch === n.pitch)
      );
    });
    let all = now.concat(on);
    if (now.length > 5) all = now.slice(0, 0);
    while (all.length > 5) all.splice(now.length, 1); /* more than a hand: let the oldest go */
    all.sort((a, b) => (ns[a].pitch - ns[b].pitch) * dir);
    if (all.length) ev.push({ at, all, now: new Set(now) });
    on = now.length > 5 ? [] : all.slice();
  }
  if (!ev.length) return out;
  /* the cost of each choice by itself */
  ev.forEach((e) => {
    const P = (e.p = e.all.map((j) => ns[j].pitch));
    e.st = fgPick[P.length];
    e.own = e.st.map((F) => {
      let c = 0;
      F.forEach((f, i) => {
        const n = ns[e.all[i]];
        if (n.finger && n.finger !== f) c += 60; /* the score says otherwise */
        if (!e.now.has(e.all[i])) return;
        const b = fgBlack(P[i]);
        c += f === 4 ? 0.3 : f === 5 ? 0.1 : f === 1 ? 0.2 : 0;
        if (b && f === 1) c += P.length > 1 ? 1 : 2;
        if (b && f === 5) c += 0.6;
        for (let k = 0; k < i; k++) {
          const x = fgSpan(F[k], P[k], f, P[i], dir);
          c += x * (k === i - 1 ? 1.2 : 0.7);
        }
      });
      return c;
    });
  });
  /* the cost of going from one to the next */
  const step = (A, F, B, H, ease) => {
    let c = 0,
      sum = 0,
      n = 0;
    for (let i = 0; i < F.length; i++)
      for (let k = 0; k < H.length; k++) {
        const same = A.all[i] === B.all[k],
          p = A.p[i],
          q = B.p[k];
        if (same) {
          if (F[i] !== H[k]) c += 40; /* a held key keeps its finger */
          continue;
        }
        if (!B.now.has(B.all[k])) continue;
        const w =
          F.length > 1 && H.length > 1 && i !== k
            ? 0.1
            : 1; /* chord to chord: each finger's own move matters most */
        n += w;
        let x;
        if (p === q) x = F[i] === H[k] ? 0 : 3;
        else if (F[i] === H[k])
          x =
            F.length > 1 && H.length > 1
              ? 1 + Math.abs(p - q) * 0.25
              : 8 + Math.min(4, Math.abs(p - q) * 0.4);
        else {
          const up = (q - p) * dir > 0,
            o = Math.max(F[i], H[k]);
          if (F[i] === 1 ? !up : H[k] === 1 && up) {
            /* the thumb goes under, or a finger over it: easiest with the third or fourth finger, by a step */
            x = [0, 0, 6, 4, 5, 12][o] + Math.max(0, Math.abs(p - q) - 2) * 0.8;
            if (fgBlack(F[i] === 1 ? p : q)) x += 3;
          } else x = fgSpan(F[i], p, H[k], q, dir);
          if ((F[i] === 3 && H[k] === 4) || (F[i] === 4 && H[k] === 3)) x += 0.4;
        }
        sum += Math.min(14, x) * ease * w;
      }
    return c + (n ? (sum / n) * (n > 1 ? 1.5 : 1) : 0);
  };
  /* best way to be in state (previous choice, this choice) */
  const back = [];
  let S = ev[0].own.map((c) => [c]); /* S[now][before] */
  for (let i = 1; i < ev.length; i++) {
    const A = ev[i - 1],
      B = ev[i],
      Z = i > 1 ? ev[i - 2] : null,
      end = Math.max(...A.all.map((j) => ns[j].start + ns[j].len)),
      rest = Math.max(0, B.at - end) * spb,
      ease = 1 / (1 + 3 * rest),
      quick = Z && (B.at - Z.at) * spb < 1.2 && Z.p.length === 1 && A.p.length === 1 && B.p.length === 1,
      T = B.st.map((H, h) => {
        const row = [];
        A.st.forEach((F, f) => {
          const s = step(A, F, B, H, ease);
          let best = 1e9,
            from = 0;
          S[f].forEach((v, z) => {
            let c = v;
            if (quick) {
              const x = Z.st[z][0],
                p = Z.p[0],
                q = B.p[0];
              if (p === q) c += x === H[0] ? 0 : 2;
              else if (x === H[0]) c += x === 1 ? 3 : 1.5;
              else c += Math.min(4, fgSpan(x, p, H[0], q, dir) * 0.3);
            }
            if (c < best) {
              best = c;
              from = z;
            }
          });
          row.push([best + s + B.own[h], from]);
        });
        return row;
      });
    back.push(T.map((r) => r.map((x) => x[1])));
    S = T.map((r) => r.map((x) => x[0]));
  }
  let b = [0, 0],
    v = 1e12;
  S.forEach((r, h) =>
    r.forEach((c, f) => {
      if (c < v) {
        v = c;
        b = [h, f];
      }
    }),
  );
  for (let i = ev.length - 1; i >= 0; i--) {
    ev[i].st[b[0]].forEach((f, k) => {
      if (ev[i].now.has(ev[i].all[k])) out[ev[i].all[k]] = f;
    });
    if (i > 0) b = [b[1], i > 1 ? back[i - 1][b[0]][b[1]] : 0];
  }
  return out;
}
/* give every note of a list its finger, in place. Fingers already in the score are kept */
function fingerNotes(notes, tempo) {
  for (const h of ['R', 'L']) {
    const ns = notes.filter((n) => (n.hand === 'L') === (h === 'L') && typeof n.pitch === 'number');
    if (!ns.length || ns.every((n) => n.finger)) continue;
    fingerHand(ns, h === 'L' ? -1 : 1, 60 / (tempo || 90)).forEach((f, i) => (ns[i].finger = f));
  }
  return notes;
}
/* An Arcade song, worked out once per visit, when it is first played, and never stored. An easier rung with the same
   notes takes the same fingers. One that leaves notes out is worked out for itself: the top line of a run of octaves
   would otherwise be all little finger. */
function fingerSong(s) {
  if (s._fg) return s;
  s._fg = true;
  try {
    const full = s.levels[2],
      key = (n) => n.hand + n.pitch + '@' + n.start;
    fingerNotes(full.notes, full.tempo);
    const at = new Map(full.notes.map((n) => [key(n), n.finger]));
    s.levels.forEach((L) => {
      if (!L || L === full) return;
      for (const h of ['R', 'L']) {
        const ns = L.notes.filter((n) => n.hand === h);
        if (ns.length === full.notes.filter((n) => n.hand === h).length && ns.every((n) => at.has(key(n))))
          ns.forEach((n) => (n.finger = at.get(key(n))));
      }
      /* notes shared with the full score are copied first, so a rung never changes the full score's own numbers */
      const own = L.notes.map((n) => Object.assign({}, n));
      fingerNotes(own, L.tempo);
      L.notes = own;
    });
  } catch (e) {
    window.koaLog('fingers', e && e.message);
  }
  return s;
}
