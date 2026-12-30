// The chords of a song, worked out from its notes: which chord sounds when, what key the song is in, and how the
// chords are spelled there. Nothing here is stored; it is worked out when a song is first opened.
'use strict';
/* Note names live on the line of fifths (… B♭ F C G D …), C = 0: a name's place says both the key on the piano and
   the right spelling. A major third is four places up, a minor third three down, a fifth one up. */
const FIF = (p) =>
    'FCGDAEB'[(((p + 1) % 7) + 7) % 7] + (p + 1 < 0 ? '♭' : '♯').repeat(Math.abs(Math.floor((p + 1) / 7))),
  fifPc = (p) => (((p * 7) % 12) + 12) % 12,
  /* the place of a chord's name in a key: near home, and never a name nobody would use, like F♯♯ or B♭♭ */
  fifIn = (pc, key, k) => {
    const from = key.t - (key.minor && k !== '°' ? 7 : 5);
    for (let p = from; p < from + 12; p++) if (fifPc(p) === pc) return p > 10 ? p - 12 : p < -7 ? p + 12 : p;
    return 0;
  },
  fifOf = (name) => {
    const i = 'FCGDAEB'.indexOf(name[0]) - 1;
    return i + 7 * ((name.match(/♯/g) || []).length - (name.match(/♭/g) || []).length);
  };
/* kinds of chord: steps from the root */
const HM_KIND = { '': [0, 4, 7], m: [0, 3, 7], '°': [0, 3, 6] };
const HM_ALL = [];
for (const k of Object.keys(HM_KIND))
  for (let r = 0; r < 12; r++) HM_ALL.push({ r, k, pcs: HM_KIND[k].map((x) => (r + x) % 12) });
/* The best path of chords through the song. notes: { pitch, start, len }; bar in beats; unit: how often a chord may
   change. The numbers are tuned on pieces whose chords are known (test-fast.mjs). */
const HM = {
  out: 0.75,
  sev: 0.2,
  root: 0.42,
  inv: 0.12,
  dim: 0.16,
  bar: 0.55,
  half: 0.95,
  beat: 2,
  own: 0.1,
};
function hmPath(notes, bar, unit, own) {
  const end = notes.reduce((e, n) => Math.max(e, n.start + n.len), 0),
    N = Math.max(1, Math.ceil(end / unit - 1e-6)),
    W = Array.from({ length: N }, () => new Float64Array(12)),
    B = new Array(N).fill(null);
  for (const n of notes) {
    if (typeof n.pitch !== 'number') continue;
    const a = n.start,
      b = n.start + Math.max(n.len, 0.05),
      /* a struck note rings on in the ear, or under the pedal, to the end of its unit */
      z = Math.max(b, Math.min(a + unit, (Math.floor(a / unit + 1e-6) + 1) * unit));
    for (let i = Math.floor(a / unit + 1e-6); i < N && i * unit < z - 1e-6; i++) {
      const lo = Math.max(a, i * unit),
        hi = (i + 1) * unit,
        on = Math.max(0, Math.min(b, hi) - lo),
        ring = Math.max(0, Math.min(z, hi) - lo) - on;
      W[i][n.pitch % 12] += on + ring * 0.5 + (a >= i * unit - 1e-6 ? 0.12 * unit : 0);
      if (on > 0.02 && (!B[i] || n.pitch < B[i].p || (n.pitch === B[i].p && lo < B[i].t)))
        B[i] = { p: n.pitch, t: lo };
    }
  }
  /* a bass note struck on the beat stays the bass while the hand plays the chord above it */
  const span = bar % 3 === 0 ? bar : bar / 2;
  for (let i = 1; i < N; i++) {
    const q = B[i - 1];
    if (
      q &&
      Math.floor((i * unit) / span + 1e-6) === Math.floor(((i - 1) * unit) / span + 1e-6) &&
      (!B[i] || q.p < B[i].p)
    )
      B[i] = q;
  }
  const S = HM_ALL.length;
  let cost = new Float64Array(S);
  const back = [];
  for (let i = 0; i < N; i++) {
    const w = W[i],
      sum = w.reduce((x, y) => x + y, 0),
      at = (i * unit) % bar,
      fee = at < 1e-6 ? HM.bar : Math.abs(at - bar / 2) < 1e-6 ? HM.half : HM.beat;
    let best = 0;
    for (let s = 1; s < S; s++) if (cost[s] > cost[best]) best = s;
    const nx = new Float64Array(S),
      bk = new Int16Array(S);
    for (let s = 0; s < S; s++) {
      const C = HM_ALL[s];
      let e = 0;
      if (sum > 0) {
        let inn = 0,
          sev = 0;
        for (const p of C.pcs) inn += w[p];
        if (C.k !== '°') sev = w[(C.r + 10) % 12] + (C.k ? 0 : w[(C.r + 11) % 12]);
        e = (inn - HM.out * (sum - inn - sev) - HM.sev * sev) / sum;
        /* every note of the chord should be there, not one of them many times */
        for (const p of C.pcs) if (w[p] < sum * 0.04) e -= 0.16;
        const b = B[i] ? B[i].p % 12 : -1;
        if (b === C.r) e += HM.root;
        else if (C.pcs.includes(b)) e += HM.inv;
        if (C.k === '°') e -= HM.dim;
        if (own && own(C)) e += HM.own;
      }
      const stay = cost[s],
        go = cost[best] - (i ? fee : 0);
      bk[s] = stay >= go ? s : best;
      nx[s] = Math.max(stay, go) + e;
    }
    cost = nx;
    back.push(bk);
  }
  let s = 0;
  for (let x = 1; x < S; x++) if (cost[x] > cost[s]) s = x;
  const out = [];
  for (let i = N - 1; i >= 0; i--) {
    out.unshift(s);
    s = back[i][s];
  }
  const L = [];
  out.forEach((x, i) => {
    if (!L.length || L[L.length - 1].x !== x) L.push({ a: i * unit, x, r: HM_ALL[x].r, k: HM_ALL[x].k });
  });
  L.forEach((c, i) => (c.b = i < L.length - 1 ? L[i + 1].a : N * unit));
  return L;
}
/* the key: how much of the song's time its own chords fill, with weight on home itself, first and last */
const HM_MAJ = { 0: '', 2: 'm', 4: 'm', 5: '', 7: '', 9: 'm', 11: '°' },
  HM_MIN = { 0: 'm', 2: '°', 3: '', 5: 'm', 7: 'm', 8: '', 10: '' };
function hmKey(L, sig) {
  const total = L.reduce((x, c) => x + c.b - c.a, 0) || 1;
  let best = null;
  for (let t = 0; t < 12; t++)
    for (const minor of [false, true]) {
      const D = minor ? HM_MIN : HM_MAJ;
      let v = 0;
      L.forEach((c) => {
        const d = (c.r - t + 12) % 12,
          fit = D[d] === c.k || (minor && d === 7 && c.k === '');
        v +=
          ((fit ? 1 : 0) + (fit && d === 0 ? 0.35 : 0) + (fit && d === 7 ? 0.1 : 0)) * ((c.b - c.a) / total);
      });
      const ends = (c, x) => c && c.r === t && c.k === (minor ? 'm' : '') && (v += x);
      ends(L[0], 0.08);
      ends(L[L.length - 1], 0.14);
      /* the file's own key signature, when it has one: it stands for a major key or its minor twin */
      if (sig != null && (minor ? (t + 3) % 12 : t) === sig) v += 0.12;
      if (!best || v > best.v) best = { v, t, minor };
    }
  /* spelled with as few sharps or flats as it can be */
  const P = (
    best.minor
      ? [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map((x) => x + 3)
      : [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6]
  ).find((p) => fifPc(p) === best.t);
  return { t: P, minor: best.minor };
}
function hmSong(notes, bar, den, sigName) {
  if (!notes.length) return null;
  const unit = den >= 8 ? (bar % 3 === 0 ? 3 : bar % 2 === 0 ? 2 : 1) : 1,
    sig = sigName ? fifPc(fifOf(sigName.replace('b', '♭').replace('#', '♯'))) : null,
    key = hmKey(hmPath(notes, bar, unit), sig),
    D = key.minor ? HM_MIN : HM_MAJ,
    home = fifPc(key.t),
    own = (C) => {
      const d = (C.r - home + 12) % 12;
      return D[d] === C.k || (key.minor && d === 7 && C.k === '');
    };
  return {
    key,
    list: hmPath(notes, bar, unit, own).map((c) => ({
      a: c.a,
      b: c.b,
      name: FIF(fifIn(c.r, key, c.k)) + c.k,
    })),
  };
}
