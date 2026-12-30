// Engine and drawing: the play loop, judging, the falling notes, the engraved staff, the on-screen keys.
'use strict';
// ---------------- Game ----------------
const cv = $('cv'),
  g2 = cv.getContext('2d');
let game = null,
  raf = 0;
const PERFECT = 90,
  GOOD = 190; // ms; to be tuned on the real keyboard

function baseGame(o) {
  return Object.assign(
    {
      beat: 0,
      last: performance.now(),
      lastClick: -99,
      combo: 0,
      best: 0,
      strays: 0,
      fx: [],
      flash: {},
      done: false,
      notes: [],
      bar: 4,
      spb: 1,
      hit(n, m, q) {
        this.combo++;
        if ([25, 50, 100, 200, 300].includes(this.combo))
          juice(true); /* no banner: the streak is the number in the corner */
        if (this.stakes) this.stakes.meter = Math.min(1, this.stakes.meter + 0.03);
        this.best = Math.max(this.best, this.combo);
        this.flash[m] = { t: performance.now(), bad: false, col: noteCol(n) };
        this.fx.push({ m, t: performance.now(), q, col: noteCol(n) });
        n.hitT = performance.now();
        n.q = q;
        if (this.arc) arcHit(this, n, q);
        const c = this.cur || {};
        if (c.src && c.src !== 'mic' && n.len * this.spb >= 0.45) {
          this.live[m] = n;
          n.hold = true;
        }
        if (this.dyn && c.src === 'midi' && n.dyn != null) {
          this.ex.touchN++;
          if (Math.abs(c.vel - DYNV[n.dyn]) <= 0.2) {
            this.ex.touchOk++;
            n.touchOk = true;
            if (this.arc) arcBonus(this, 20, 'Touch');
          }
        }
      },
      onRelease(m) {
        const n = this.live[m];
        if (!n) return;
        delete this.live[m];
        if (pedalDown) this.sus.push(n);
        else this.endHold(n);
      },
      endHold(n) {
        if (n.holdDone) return;
        n.holdDone = true;
        const ok = (this.beat - n.start) / n.len >= 0.7;
        this.ex.holdN++;
        n.heldOk = ok;
        if (ok) {
          this.ex.holdOk++;
          if (this.arc) arcBonus(this, 30, 'Held');
        }
      },
      onPedal(on) {
        if (!on) {
          this.sus.splice(0).forEach((n) => this.endHold(n));
          return;
        }
        const s = this.ped.find((x) => !x.j && Math.abs(this.beat - x.a) <= 0.75);
        if (s) {
          s.j = 1;
          this.ex.pedN++;
          this.ex.pedOk++;
          if (this.arc) arcBonus(this, 50, 'Pedal');
        }
      },
    },
    o,
  );
}

function fingerMap(L, hand) {
  const m = {};
  for (const n of L.notes) {
    if (n.hand !== hand || n.pitch === 'any') continue;
    if (m[n.pitch] && m[n.pitch] !== n.finger) return null;
    m[n.pitch] = n.finger;
  }
  return m;
}
function makeReps(L) {
  if (!L || L.timeSig[0] !== 4 || L.timeSig[1] !== 4) return null;
  const lens = new Set(L.notes.map((n) => n.len)),
    anyOnly = L.notes.every((n) => n.pitch === 'any'),
    rm = fingerMap(L, 'R'),
    lm = fingerMap(L, 'L');
  if (!anyOnly && (!rm || !lm)) return null;
  const rp = Object.keys(rm || {})
      .map(Number)
      .sort((a, b) => a - b),
    lp = Object.keys(lm || {})
      .map(Number)
      .sort((a, b) => a - b),
    mel = rp.length >= 2 ? 'R' : 'L',
    P = mel === 'R' ? rp : lp,
    fm = mel === 'R' ? rm : lm;
  if (!anyOnly && P.length < 2) return null;
  const pats = [
    [1, 1, 1, 1],
    [2, 2],
    [1, 1, 2],
    [2, 1, 1],
    [1, 2, 1],
    [1, 1, 1, 1],
  ];
  if (lens.has(0.5))
    pats.push(
      [0.5, 0.5, 1, 1, 1],
      [1, 0.5, 0.5, 2],
      [0.5, 0.5, 0.5, 0.5, 2],
      [1, 1, 0.5, 0.5, 1],
      [0.5, 0.5, 1, 0.5, 0.5, 1],
      [1, 0.5, 0.5, 1, 1],
    );
  const BARS = 16,
    out = [],
    rnd = (n) => Math.floor(Math.random() * n);
  let i = 0,
    dir = 1;
  for (let b = 0; b < BARS; b++) {
    const last = b === BARS - 1,
      pat = last ? (lens.has(4) && !anyOnly ? [4] : [2, 2]) : pats[rnd(pats.length)];
    let t = b * 4;
    pat.forEach((len, k) => {
      if (anyOnly) out.push({ pitch: 'any', start: t, len, hand: 'R', finger: 0, vel: 0.7 });
      else {
        if (last && k === pat.length - 1) i = 0;
        out.push({ pitch: P[i], start: t, len, hand: mel, finger: fm[P[i]], vel: 0.7 });
        const r = Math.random(),
          d = r < 0.68 ? 1 : r < 0.93 ? 2 : 0;
        if (Math.random() < 0.3) dir = -dir;
        if (i + dir * d < 0 || i + dir * d >= P.length) dir = -dir;
        i = Math.max(0, Math.min(P.length - 1, i + dir * d));
      }
      t += len;
    });
    if (mel === 'R' && lp.length && !anyOnly) {
      const pick = () => lp[Math.random() < 0.6 ? 0 : lp.length - 1];
      if (lens.has(4)) {
        const q = last ? lp[0] : pick();
        out.push({ pitch: q, start: b * 4, len: 4, hand: 'L', finger: lm[q], vel: 0.55 });
      } else
        [0, 2].forEach((o) => {
          const q = pick();
          out.push({ pitch: q, start: b * 4 + o, len: 2, hand: 'L', finger: lm[q], vel: 0.55 });
        });
    }
  }
  return Object.assign({}, L, { notes: out.sort((a, b) => a.start - b.start), reps: true });
}
/* Which note a key press belongs to: the nearest one of that pitch still waiting. But on a key repeated quickly, a
   press a little late is nearer to the NEXT note, and giving it that one left the first to be counted as missed;
   so a note already due keeps its press for as long as it would still be a Perfect. Returns [note, ms off]. */
function noteFor(notes, same, beatNow, spb) {
  let n = null,
    d = 1e9,
    due = null;
  for (const x of notes) {
    if (x.state || !same(x.pitch)) continue;
    const late = (beatNow - x.start) * spb * 1000;
    if (late >= 0 && late <= PERFECT && (!due || x.start < due.start)) due = x;
    if (Math.abs(late) < d) {
      d = Math.abs(late);
      n = x;
    }
  }
  return due ? [due, (beatNow - due.start) * spb * 1000] : [n, d];
}
/* how far ahead the game's own notes are handed to the audio clock, in seconds. A picture that stutters for less
   than this no longer makes a note late (it was 0.12, and 200 ms stutters were heard) */
const NOTE_AHEAD = 0.25;
/* The speed of a run whose song changes speed. tm: the changes, [beat, times its own speed].
   at(b): seconds a beat at beat b; sec(b): seconds from beat 0 to beat b; beat(s): the way back. */
function timeline(tm, spb) {
  const seg = tm.map((x) => ({ b: x[0], spb: spb / x[1], s: 0 }));
  if (seg[0].b > 0) seg.unshift({ b: 0, spb, s: 0 });
  for (let i = 1; i < seg.length; i++) seg[i].s = seg[i - 1].s + (seg[i].b - seg[i - 1].b) * seg[i - 1].spb;
  const find = (k, v) => {
    let i = seg.length - 1;
    while (i > 0 && seg[i][k] > v) i--;
    return seg[i];
  };
  return {
    at: (b) => find('b', b).spb,
    sec: (b) => {
      const g = find('b', b);
      return g.s + (b - g.b) * g.spb;
    },
    beat: (s) => {
      const g = find('s', s);
      return g.b + (s - g.s) / g.spb;
    },
  };
}
/* seconds of music between two beats of a run */
const secs = (G, a, b) => (G.tl ? G.tl.sec(b) - G.tl.sec(a) : (b - a) * (G.spb || 60 / 112));
/* the beat reached a number of seconds after beat b */
const beatIn = (G, b, s) => (G.tl ? G.tl.beat(G.tl.sec(b) + s) : b + s / (G.spb || 60 / 112));
/* How a listened-to note sounds: v, how hard, and end, the beat it is let go. The loudness is the one in the song;
   in a chord the notes under the top (or, in the left hand, over the bass) step back a little, and a song that
   carries no loudness of its own leans slightly on the first beat of each bar. With the pedal down a note rings
   until the foot lifts. The amounts are guesses, not measured on a player. */
function listenShape(notes, pedal, bar) {
  const lev = (n) => (n.dyn != null ? DYNV[n.dyn] : n.vel || (n.hand === 'L' ? 0.5 : 0.7)),
    flat = new Set(notes.map(lev)).size <= 2,
    grp = {};
  notes.forEach((n) => {
    const k = n.hand + n.start;
    (grp[k] = grp[k] || []).push(n);
  });
  Object.values(grp).forEach((c) => {
    const P = c.map((n) => (n.pitch === 'any' ? 72 : n.pitch)),
      lead = c[0].hand === 'L' ? Math.min(...P) : Math.max(...P),
      even = new Set(c.map(lev)).size === 1;
    c.forEach((n, i) => {
      const down = Math.abs(n.start / bar - Math.round(n.start / bar)) < 1e-3;
      n._v = lev(n) * (even && P[i] !== lead ? 0.82 : 1) * (flat && !down ? 0.94 : 1);
      n._end = n.start + n.len;
    });
  });
  notes.forEach((n) => {
    const p = (pedal || []).find((x) => n._end >= x[0] && n._end < x[1] && n.start < x[1]);
    if (p) n._end = p[1];
  });
}
function startGame(mode, tier, L0) {
  feelStop();
  const L = L0 || current;
  if (L.fromSong) fingerNotes(L.notes, L.tempo); /* a piece of his own file has no fingers of its own */
  const tempo = L.tempo * (tier === 'fast' ? 1.25 : tier === 'slow' ? 0.7 : 1),
    tl = L.tm && L.tm.length ? timeline(L.tm, 60 / tempo) : null /* a steady song needs only spb */,
    spb = tl ? tl.at(0) : 60 / tempo,
    bar = L.timeSig[0];
  const notes = L.notes.map((n) => ({ ...n, state: 0 })),
    [lo, hi] = rangeOf(L),
    end = Math.max(...notes.map((n) => n.start + n.len));
  if (mode === 'listen') listenShape(notes, L.pedal, bar);
  if (L.dyn) {
    /* one loudness mark per bar: the level of the tune (the loudest right-hand note), shown only when it changes */ const bars =
      {};
    notes.forEach((n) => {
      if (n.hand === 'R' && n.dyn != null) {
        const b = Math.floor(n.start / L.timeSig[0] + 1e-6);
        if (!bars[b]) bars[b] = { first: n, lvl: n.dyn };
        else bars[b].lvl = Math.max(bars[b].lvl, n.dyn);
      }
    });
    let prev = -1;
    Object.keys(bars)
      .map(Number)
      .sort((a, b) => a - b)
      .forEach((b) => {
        if (bars[b].lvl !== prev) {
          bars[b].first.mark = DYN[bars[b].lvl];
          prev = bars[b].lvl;
        }
      });
  }
  game = baseGame({
    L,
    L0 /* what it was started with, for "Start again" */,
    mode,
    tier,
    reps: !!L.reps,
    notes,
    lo,
    hi,
    end,
    spb,
    tl,
    bar,
    dyn: !!L.dyn,
    live: {},
    sus: [],
    ped: (L.pedal || []).map((s) => ({ a: s[0], b: s[1], j: 0 })),
    ex: { holdN: 0, holdOk: 0, touchN: 0, touchOk: 0, pedN: 0, pedOk: 0 },
    /* a moment before the count-in, long enough for its first click to reach the speaker on time */
    beat: -bar - (0.08 + outLag()) / spb,
    two: notes.some((n) => n.hand === 'L'),
    bossy: !!(L.boss || L.heroic || L.final),
    /* both hands written on the same key at the same moment: one press is all a piano can take, so it counts for both */
    twins(n) {
      if (n.pitch === 'any') return;
      this.notes.forEach((x) => {
        if (x.state || x.pitch !== n.pitch || Math.abs(x.start - n.start) > 1e-6) return;
        x.state = n.state;
        this.hit(x, x.pitch, n.q);
      });
    },
    onPress(m, t, src) {
      if (this.mode === 'listen' || this.done || this.paused || this.hold) return;
      const byMic = src === 'mic',
        lag = byMic ? micLag() : src === 'midi' ? keyLag.ms / 1000 : 0,
        /* A press is judged by when the key went down, not by the last picture drawn: between two pictures
           the music has moved on by up to 17 ms, more when the picture stutters. (Until 30 Dec 2026 this was
           only done after a stutter of over 20 ms.) */
        off = t - this.last,
        beatNow = this.beat + (Math.abs(off) < 1000 ? off / 1000 / this.spb : 0) - lag / this.spb,
        same = (p) => p === 'any' || p === m || (byMic && p % 12 === m % 12),
        win = byMic ? 420 : GOOD;
      const stray = () => {
        if (this.L.improv) {
          this.flash[m] = { t: performance.now() };
          return;
        }
        if (inLead(this)) {
          this.flash[m] = { t: performance.now() }; /* playing along with the run-up costs nothing */
          return;
        }
        this.flash[m] = { t: performance.now(), bad: true };
        if (!byMic) {
          this.strays++;
          this.combo = 0;
          if (this.arc) arcMiss(this, null);
        }
      };
      if (this.mode === 'wait') {
        const first = this.notes.find((x) => x.state === 0);
        if (!first) return;
        const n = this.notes.find((x) => x.state === 0 && x.start === first.start && same(x.pitch));
        if (!n)
          /* a wrong key while notes wait: those notes were not right on the first press (Learn counts this) */
          this.notes.forEach((x) => {
            if (!x.state && x.start === first.start) x.slip = true;
          });
        if (n && n.start - this.beat < 0.6) {
          n.state = 1;
          this.hit(n, n.pitch === 'any' ? m : n.pitch, 'perfect');
          this.twins(n);
          hitWord('perfect', null);
          if (byMic)
            this.notes.forEach((x) => {
              if (!x.state && x.start === n.start) x.state = 1;
            });
          /* played a little early: glide the music forward to that note over a moment, rather than jumping */
          this.glide = Math.max(this.glide || 0, n.start);
        } else stray();
        return;
      }
      const [bestN, bestD] = noteFor(this.notes, same, beatNow, this.spb);
      if (bestN && bestD <= win) {
        if (byMic) {
          const raw = (this.beat - bestN.start) * this.spb;
          save.micLag = Math.max(0, Math.min(0.6, lag * 0.8 + raw * 0.2));
        }
        const q = bestD <= (byMic ? 150 : PERFECT) ? 'perfect' : 'good';
        bestN.state = q === 'perfect' ? 1 : 2;
        this.hit(bestN, bestN.pitch === 'any' ? m : bestN.pitch, q);
        this.twins(bestN);
        hitWord(q, byMic ? null : (beatNow - bestN.start) * this.spb * 1000);
        if (!byMic) {
          /* kept for the results screen: the average and how much it wandered */
          const ms = (beatNow - bestN.start) * this.spb * 1000,
            T = this.tm || (this.tm = { n: 0, s: 0, q: 0 });
          T.n++;
          T.s += ms;
          T.q += ms * ms;
          if (src === 'midi') {
            /* from the keyboard only: what the timing adjustment learns from */
            T.mn = (T.mn || 0) + 1;
            T.ms = (T.ms || 0) + ms;
            T.mq = (T.mq || 0) + ms * ms;
          }
        }
        if (byMic)
          this.notes.forEach((x) => {
            if (!x.state && x.start === bestN.start) x.state = bestN.state;
          });
      } else stray();
    },
  });
  /* the chords, named as they sound */
  game.ch = tier === 'blind' ? null : runChords(L);
  $('chordNow').style.display = game.ch ? '' : 'none';
  $('lyr').style.display = L.lyr ? 'block' : 'none';
  $('lyrNow').textContent = '';
  $('lyrNxt').textContent = '';
  {
    /* the panel shows the piece's name, and its rung or kind of run as a small label beside it */
    const full =
        L.title.replace(/^(BOSS|HEROIC|SONG) · /, '') +
        {
          wait: ' · practice',
          listen: ' · listen',
          perform:
            tier === 'fast'
              ? ' · ⚡ fast'
              : tier === 'blind'
                ? ' · 👁 staff only'
                : tier === 'slow'
                  ? ' · slow'
                  : tier === 'take'
                    ? ' · your take, not scored'
                    : '',
        }[mode] +
        (L.reps ? ' · reps' : ''),
      cut = full.lastIndexOf(' · ');
    $('hudTitle').textContent = cut > 0 ? full.slice(0, cut) : full;
    $('hudTag').textContent = cut > 0 ? full.slice(cut + 3) : '';
  }
  palUse(arcSave().theme); /* the theme's colours, which the hand card and the results use too */
  game.pal = [PAL.R, PAL.L, PAL.R];
  if (L.from) {
    /* a practice run that starts part of the way in: one bar of count-in before that place */
    game.leadTo = L.from * bar;
    game.leadFrom = game.beat = game.leadTo - Math.max(bar, 3);
  }
  pauseShow();
  handCard(game, mode, tier);
  $('play').classList.toggle('studio', !!(L.studio && !L.studio.listen));
  if (mode === 'perform' && !L.arcade && !L.studio) game.rec = [];
  if (game.bossy && mode === 'perform' && !tier && !L.reps)
    game.stakes = { lives: 3, meter: 0.6, dead: false };
  arcSetup(L.arcade && mode === 'perform' && !L.arcade.loop ? game : null);
  show('play');
  resize();
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(frame);
}
$('btnQuit').addEventListener('click', () => {
  $('handCard').style.display = 'none';
});
$('btnQuit').onclick = () => {
  cancelAnimationFrame(raf);
  const arc = game && game.L && game.L.arcade,
    pr = game && game.L && game.L.prac,
    sd = game && game.L && game.L.studio,
    wm = game && game.L && game.L.warm,
    back = game && game.mode !== 'free' && current;
  game = null;
  pauseShow();
  sd
    ? sudShow()
    : pr
      ? pr.src.back()
      : wm
        ? renderWarm()
        : arc
          ? renderArcade()
          : back
            ? openIntro(current.id)
            : renderMap();
};
/* Sizes. The keyboard is 196px tall on an iPad-sized screen, as in the design, and the field is everything
   above it. The stylesheet gets the keyboard's height and the depth of its tilt as settings on #play. */
const kbHeight = (PH) => Math.max(Math.min(PH > 700 ? 196 : 170, PH * 0.27), Math.min(112, PH * 0.34));
function resize() {
  const pl = $('play'),
    pr = pl.getBoundingClientRect(),
    d = dprNow(),
    kbH = Math.round(kbHeight(pr.height));
  pl.style.setProperty('--kbh', kbH + 'px');
  pl.style.setProperty('--persp', Math.round((1100 * kbH) / 196) + 'px');
  cv._w = pr.width;
  cv._ph = pr.height;
  cv._h = pr.height - kbH;
  cv._kbH = kbH;
  cv.width = Math.round(cv._w * d);
  cv.height = Math.round(cv._h * d);
  g2.setTransform(d, 0, 0, d, 0, 0);
  kb.width = Math.round(cv._w * d);
  kb.height = Math.round(kbH * KB_DEEP * d);
  kb._sig = '';
}
window.addEventListener('resize', () => {
  if (game) resize();
});

function layout() {
  const G = game,
    W = cv._w,
    PH = cv._ph,
    H = cv._h,
    kbH = cv._kbH,
    free = G.mode === 'free',
    staffH = free
      ? 0
      : G.two
        ? Math.min(PH > 700 ? 270 : 190, PH * (W > PH ? 0.27 : 0.3))
        : Math.min(PH > 700 ? 170 : 120, PH * 0.2),
    sheetOff = save.sheet !== true && G.tier !== 'blind' && !free,
    hudH = sheetOff ? 0 : PH > 700 ? 128 : 100 /* the sheet-music strip sits below the corner panels */,
    hitY = H,
    topY = sheetOff ? 0 : hudH + staffH + 4,
    KH = kbH * KB_DEEP,
    persp = (1100 * kbH) / 196,
    seenY =
      (kbH * persp) /
      (Math.cos(KB_TILT) * persp + kbH * Math.sin(KB_TILT)); /* how far down the tilted keys stay in view */
  const whites = [];
  for (let m = G.lo; m <= G.hi; m++) if (!isBlack(m)) whites.push(m);
  const ww = W / whites.length,
    keyX = (m) => (!isBlack(m) ? (whites.indexOf(m) + 0.5) * ww : whites.indexOf(m - 1) * ww + ww);
  return {
    W,
    H,
    PH,
    staffH: sheetOff ? 0 : staffH,
    hudH,
    kbH,
    KH,
    persp,
    seenY,
    hitY,
    topY,
    whites,
    ww,
    keyX,
    bw: ww * 0.58,
  };
}
const LOOK = 4;
function rr(x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  g2.moveTo(x + r, y);
  g2.arcTo(x + w, y, x + w, y + h, r);
  g2.arcTo(x + w, y + h, x, y + h, r);
  g2.arcTo(x, y + h, x, y, r);
  g2.arcTo(x, y, x + w, y, r);
  g2.closePath();
}
const hesc = (t) =>
  String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function lyrDraw(G) {
  /* the words of the line being sung, lit up syllable by syllable, with the next line underneath */
  const Ls = G.L.lyr;
  let i = G.li || 0;
  while (i < Ls.length - 1 && G.beat >= Ls[i + 1].a - 0.25) i++;
  G.li = i;
  const L = Ls[i],
    lastW = L.w[L.w.length - 1][0],
    over = G.beat > lastW + G.bar * 1.5,
    early = G.beat < L.a - G.bar * 2;
  let k = 0;
  while (k < L.w.length && G.beat >= L.w[k][0]) k++;
  const key = early ? 'e' : over ? 'o' + i : i + ':' + k;
  if (G.lk === key) return;
  G.lk = key;
  const nx = Ls[i + 1],
    join = (L, a, b) =>
      L.w
        .slice(a, b)
        .map((x) => x[1])
        .join('');
  if (early) {
    $('lyrNow').innerHTML = '';
    $('lyrNxt').textContent = '';
  } else if (over) {
    $('lyrNow').innerHTML = '';
    $('lyrNxt').textContent = nx ? join(nx, 0) : '';
  } else {
    const full = join(L, 0),
      el = $('lyrNow'),
      base = window.innerWidth >= 700 ? 26 : 20;
    el.style.fontSize =
      Math.max(12, Math.min(base, Math.floor((window.innerWidth - 30) / Math.max(8, full.length) / 0.56))) +
      'px';
    el.innerHTML = '<b>' + hesc(join(L, 0, k)) + '</b>' + hesc(join(L, k));
    $('lyrNxt').textContent = nx ? join(nx, 0) : '';
  }
}
function frame(now) {
  if (!game) return;
  const G = game;
  /* the first picture after a busy tap can carry a time from before the run began */
  now = Math.max(now, G.last || 0);
  if (G.hold || G.paused) {
    G.last = now;
    draw(now);
    raf = requestAnimationFrame(frame);
    return;
  }
  const dt = (now - G.last) / 1000;
  if (dt > GAP_S && G.beat > 0 && pauseGame('gap')) {
    raf = requestAnimationFrame(frame);
    return;
  }
  G.last = now;
  /* after a stalled picture, keys pressed during it are still on their way here: let them in before calling a miss */
  if (dt > 0.1) G.graceTo = now + 60;
  if (G.mode !== 'free') {
    if (G.tl) G.spb = G.tl.at(G.beat);
    let adv = beatIn(G, G.beat, dt) - G.beat;
    if (G.mode === 'wait') {
      if (G.glide > G.beat) {
        /* close most of the gap to an early-played note in about a tenth of a second, then carry on as normal */
        adv = Math.max(adv, (G.glide - G.beat) * Math.min(1, dt / 0.09));
        if (G.glide - G.beat - adv < 0.01) adv = G.glide - G.beat;
      }
      const n = G.notes.find((x) => x.state === 0);
      if (n && G.beat + adv > n.start) adv = Math.max(0, n.start - G.beat);
    }
    if (dt > GAP_S) adv = 0; /* a stall in the count-in: wait, do not start in the middle */
    G.beat += adv;
    const lead = inLead(G);
    if (lead) leadSing(G);
    /* listening to an Arcade song: the song alone, no click and no drums over it */
    if (G.mode !== 'wait' && G.beat <= G.end && !(G.mode === 'listen' && (G.L.arcade || G.L.studio)))
      drums(G, G.beat, G.bar);
    for (const n of G.notes) {
      if (n.state) continue;
      if (G.mode === 'listen' && !n._snd && secs(G, G.beat, n.start) <= NOTE_AHEAD + outLag()) {
        /* the listen mode plays each note on the audio clock, a little ahead, timed so the sound reaches the
           speaker as the note reaches the line (the browser's reported output delay is taken off); it used to
           start the sound only once the note had arrived, one frame late plus that delay */
        n._snd = 1;
        const m = n.pitch === 'any' ? 72 : n.pitch;
        tone(m, n._v, secs(G, n.start, n._end) * 1.1, false, audAt(G, n.start));
      }
      if (G.mode === 'listen' && G.beat >= n.start) {
        n.state = 1;
        G.hit(n, n.pitch === 'any' ? 72 : n.pitch, 'perfect');
      } else if (
        G.mode === 'perform' &&
        !(now < G.graceTo) &&
        (G.beat - n.start) * G.spb * 1000 > (mic ? micLag() * 1000 + 430 : GOOD + Math.max(0, keyLag.ms))
      ) {
        n.state = 3;
        n.missT = performance.now();
        G.combo = 0;
        hitWord('miss', null);
        if (G.arc) arcMiss(G, n);
        if (G.stakes) stakeMiss(G);
      }
    }
    /* the band under a Journey stop stays quiet when the game listens through the microphone: it would hear it */
    if (G.L.guide && !(G.L.band && mic)) {
      const gd = G.L.guide;
      G.gi = G.gi || 0;
      /* scheduled a little ahead on the audio clock, like the listen mode and the beat */
      while (G.gi < gd.length && secs(G, G.beat, gd[G.gi][1]) <= NOTE_AHEAD + outLag()) {
        const x = gd[G.gi++];
        if (G.beat - x[1] < 1)
          tone(
            x[0],
            G.mode === 'listen' ? 0.55 : 0.34,
            Math.max(0.12, secs(G, x[1], x[1] + x[2])),
            true,
            audAt(G, x[1]),
          );
      }
    }
    if (G.L.lyr) lyrDraw(G);
    if (G.ch) chordNow(G);
    if (pedalSeen && G.ped && G.mode === 'perform')
      for (const s of G.ped)
        if (!s.j && G.beat > s.a + 0.75) {
          s.j = 2;
          G.ex.pedN++;
        }
    const count = G.beat < 0 ? Math.min(G.bar, Math.ceil(-G.beat)) : 0;
    /* the run-up after a pause does not use up overdrive */
    const mid = G.arc
        ? count
          ? ''
          : arcFrame(G, lead ? 0 : adv, now)
        : count
          ? ''
          : G.L.studio
            ? sudFrame(G)
            : journeyHud(G),
      ready = lead ? leadCount(G) : count;
    $('hudMid').textContent = ready ? 'Ready… ' + ready : mid;
    if (G._cnt !== !!ready) {
      G._cnt = !!ready;
      $('hudMid').className = ready ? 'mid count' : 'mid';
    }
    if (!G.done && G.notes.every((n) => n.state) && G.beat > G.end + (G.mode === 'wait' ? 0 : 0.5)) {
      G.done = true;
      setTimeout(() => {
        if (game === G) finish();
      }, 600);
    }
  } else {
    G.beat += (dt * 112) / 60;
    if (save.beat) drums(G, G.beat, 4);
  }
  try {
    draw(now);
    G.drawErr = 0;
  } catch (e) {
    window.koaLog('draw', e && e.message);
    G.drawErr = (G.drawErr || 0) + 1;
    if (G.drawErr === 3 && !G.scFail) {
      G.scFail = true;
      G.sc = null;
    }
    /* first suspect: the engraved staff, so fall back to the simple one */ if (G.drawErr > 30) throw e;
  }
  raf = requestAnimationFrame(frame);
}

/* ---------------- Drawing the play screen ----------------
   Built to match design/screens/play.html; the values below are copied from that file.
   - The field (#cv) holds the falling notes and is transparent: the sky is the page behind it.
   - The keyboard is its own canvas (#kb), drawn flat and tilted toward the player by the stylesheet
     (rotateX 24deg about its top edge), so its top edge, where notes land, lines up exactly with the notes.
   - A note's glow is drawn once into a small picture and copied; nothing is blurred while playing. */
const NOTE_COL = {
    R: '#35d7ff',
    L: '#9a6bff',
    star: '#f2c14e',
    any: '#f2c14e',
    bad: '#8a93c0' /* a wrong key: muted, not red */,
  },
  noteCol = (n) => (n.pitch === 'any' ? PAL.star : n.hand === 'L' ? PAL.L : PAL.R),
  rgbOf = (hex) =>
    parseInt(hex.slice(1, 3), 16) + ',' + parseInt(hex.slice(3, 5), 16) + ',' + parseInt(hex.slice(5, 7), 16),
  fontT = (w, px) => w + ' ' + px + 'px ' + UI.fontText,
  BLACK_H = 0.6 /* black keys reach this far down the keyboard */,
  KB_TILT = (24 * Math.PI) / 180,
  KB_DEEP = 236 / 196 /* the tilted keyboard is this much longer than the space it is seen in */,
  NOTE_W = 0.62 /* of a white key */,
  dprNow = () => Math.min(window.devicePixelRatio || 1, 2);
const MISS_COL = '#6f7aa8'; /* a missed note: no colour, nothing red */
const RGB_OF = {};
const rgbC = (hex) => RGB_OF[hex] || (RGB_OF[hex] = rgbOf(hex));

/* One falling note, as in the design: a white-hot core fading to the hand's colour at both edges, a 1px light
   border, and three stacked glows of 10, 28 and 60px. Kept as a short picture whose middle is stretched. */
const noteSprites = {};
function noteSprite(col, w) {
  const d = dprNow(),
    key = col + '|' + Math.round(w * d) + '|' + d;
  if (noteSprites[key]) return noteSprites[key];
  const M = 66,
    CAP = 12,
    h = 2 * CAP + 2,
    c = document.createElement('canvas');
  c.width = Math.ceil((w + 2 * M) * d);
  c.height = Math.ceil((h + 2 * M) * d);
  const x = c.getContext('2d'),
    rgb = rgbC(col),
    r = Math.min(7, w / 2);
  x.scale(d, d);
  for (const [blur, a] of [
    [60, 0.4],
    [28, 1],
    [10, 1],
  ]) {
    x.shadowColor = 'rgba(' + rgb + ',' + a + ')';
    x.shadowBlur = blur * d;
    x.fillStyle = col;
    x.beginPath();
    x.roundRect(M, M, w, h, r);
    x.fill();
  }
  x.shadowBlur = 0;
  x.shadowColor = 'transparent';
  const g = x.createLinearGradient(M, 0, M + w, 0);
  g.addColorStop(0, col);
  g.addColorStop(0.5, '#f2fbff');
  g.addColorStop(1, col);
  x.fillStyle = g;
  x.beginPath();
  x.roundRect(M, M, w, h, r);
  x.fill();
  x.strokeStyle = 'rgba(255,255,255,.7)';
  x.lineWidth = 1;
  x.beginPath();
  x.roundRect(M + 0.5, M + 0.5, w - 1, h - 1, Math.max(0, r - 0.5));
  x.stroke();
  return (noteSprites[key] = { c, M, CAP, h, d });
}
function drawNote(col, x0, y0, w, h) {
  const s = noteSprite(col, w),
    { c, M, CAP, d } = s,
    cap = Math.min(CAP, h / 2),
    sw = c.width,
    dw = w + 2 * M;
  g2.drawImage(c, 0, 0, sw, (M + cap) * d, x0 - M, y0 - M, dw, M + cap);
  if (h > 2 * cap) g2.drawImage(c, 0, (M + CAP) * d, sw, 2 * d, x0 - M, y0 + cap, dw, h - 2 * cap);
  g2.drawImage(c, 0, (M + s.h - cap) * d, sw, (cap + M) * d, x0 - M, y0 + h - cap, dw, cap + M);
}
/* the soft burst where a note meets the landing line: the upper half of a 140 by 92 glow */
const burstSprites = {};
function burstSprite(col) {
  if (burstSprites[col]) return burstSprites[col];
  const d = dprNow(),
    c = document.createElement('canvas');
  c.width = 140 * d;
  c.height = 46 * d;
  const x = c.getContext('2d'),
    rgb = rgbC(col);
  x.scale(d, d);
  x.translate(70, 46);
  x.scale(1, 46 / 70);
  const g = x.createRadialGradient(0, 0, 0, 0, 0, 70);
  g.addColorStop(0, 'rgba(' + rgb + ',.8)');
  g.addColorStop(0.45, 'rgba(' + rgb + ',.2)');
  g.addColorStop(1, 'rgba(' + rgb + ',0)');
  x.fillStyle = g;
  x.fillRect(-70, -70, 140, 70);
  return (burstSprites[col] = c);
}

/* ---- the keyboard ---- */
const kb = $('kb'),
  k2 = kb.getContext('2d');
let kbCache = null;
function kbLayers(lay, G) {
  const d = dprNow(),
    key = [lay.W, lay.KH, G.lo, G.hi, d].join();
  if (kbCache && kbCache.key === key) return kbCache;
  const { W, KH, ww, bw } = lay,
    bh = KH * BLACK_H,
    mk = () => {
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(W * d));
      c.height = Math.max(1, Math.round(KH * d));
      const x = c.getContext('2d');
      x.scale(d, d);
      return [c, x];
    },
    [cw, x] = mk(),
    [cb, y] = mk();
  x.fillStyle = '#04050c';
  x.fillRect(0, 0, W, KH);
  const wg = x.createLinearGradient(0, 0, 0, KH);
  wg.addColorStop(0, '#2a2f4e');
  wg.addColorStop(0.13, '#7b84a7');
  wg.addColorStop(0.7, '#98a1c2');
  wg.addColorStop(1, '#6c7496');
  x.textAlign = 'center';
  lay.whites.forEach((m, i) => {
    x.fillStyle = wg;
    x.beginPath();
    x.roundRect(i * ww + 1, 0, ww - 2, KH, [0, 0, 6, 6]);
    x.fill();
    if (m % 12 === 0 && ww >= 18) {
      /* C keys carry their name, as in the design, but placed where the tilt leaves them in view */
      x.fillStyle = '#1b2038';
      x.font = fontT(600, 10);
      x.fillText('C' + (Math.floor(m / 12) - 1), (i + 0.5) * ww + 0.4, lay.seenY - 10);
    }
  });
  for (let m = G.lo; m <= G.hi; m++)
    if (isBlack(m)) {
      const x0 = lay.keyX(m) - bw / 2;
      y.shadowColor = 'rgba(0,0,0,.65)';
      y.shadowBlur = 10 * d;
      y.shadowOffsetY = 6 * d;
      const bg = y.createLinearGradient(0, 0, 0, bh);
      bg.addColorStop(0, '#04050b');
      bg.addColorStop(0.78, '#10142a');
      bg.addColorStop(1, '#2a3052');
      y.fillStyle = bg;
      y.beginPath();
      y.roundRect(x0, 0, bw, bh, [0, 0, 5, 5]);
      y.fill();
      y.shadowColor = 'transparent';
      y.shadowBlur = 0;
      y.shadowOffsetY = 0;
      y.save();
      y.beginPath();
      y.roundRect(x0, 0, bw, bh, [0, 0, 5, 5]);
      y.clip();
      y.fillStyle = '#343b62'; /* the lighter lower lip */
      y.fillRect(x0, bh - 3, bw, 3);
      y.restore();
    }
  return (kbCache = { key, white: cw, black: cb });
}
/* Redrawn only when a light changes. A key being played takes the note's colour at its top and glows; the
   next key to be played is tinted at its top only. */
function kbDraw(lay, G, played, next, nextF) {
  const sig = [
    lay.W,
    lay.KH,
    G.lo,
    G.hi,
    JSON.stringify(played),
    JSON.stringify(next),
    JSON.stringify(nextF),
  ].join('|');
  if (kb._sig === sig) return;
  kb._sig = sig;
  const { W, KH, ww, bw } = lay,
    d = dprNow(),
    L = kbLayers(lay, G),
    bh = KH * BLACK_H;
  k2.setTransform(d, 0, 0, d, 0, 0);
  k2.clearRect(0, 0, W, KH);
  k2.drawImage(L.white, 0, 0, W, KH);
  const stops = (gr, list) => list.forEach(([o, c]) => gr.addColorStop(o, c)),
    glow = (col, fn) => {
      k2.shadowColor = col;
      k2.shadowBlur = 26 * d;
      fn();
      k2.shadowBlur = 30 * d;
      k2.shadowOffsetY = -6 * d;
      fn();
      k2.shadowColor = 'transparent';
      k2.shadowBlur = 0;
      k2.shadowOffsetY = 0;
    };
  lay.whites.forEach((m, i) => {
    const p = played[m],
      n = next[m];
    if (!p && !n) return;
    const gr = k2.createLinearGradient(0, 0, 0, KH),
      shape = () => {
        k2.beginPath();
        k2.roundRect(i * ww + 1, 0, ww - 2, KH, [0, 0, 6, 6]);
        k2.fill();
      };
    if (p)
      stops(gr, [
        [0, p],
        [0.16, '#d9f4ff'],
        [0.62, '#aeb9dc'],
        [1, '#7a83a6'],
      ]);
    else
      stops(gr, [
        [0, n],
        [0.26, '#8f9bc4'],
        [0.7, '#98a1c2'],
        [1, '#6c7496'],
      ]);
    k2.fillStyle = gr;
    if (p) glow(p, shape);
    shape();
  });
  k2.drawImage(L.black, 0, 0, W, KH);
  for (let m = G.lo; m <= G.hi; m++) {
    if (!isBlack(m) || (!played[m] && !next[m])) continue;
    const p = played[m],
      x0 = lay.keyX(m) - bw / 2,
      gr = k2.createLinearGradient(0, 0, 0, bh),
      shape = () => {
        k2.beginPath();
        k2.roundRect(x0, 0, bw, bh, [0, 0, 5, 5]);
        k2.fill();
      };
    if (p)
      stops(gr, [
        [0, p],
        [0.3, '#cfeeff'],
        [0.7, '#3a4470'],
        [1, '#2a3052'],
      ]);
    else
      stops(gr, [
        [0, next[m]],
        [0.34, '#10142a'],
        [0.78, '#10142a'],
        [1, '#2a3052'],
      ]);
    k2.fillStyle = gr;
    if (p) glow(p, shape);
    shape();
  }
  /* the finger for the next key, on the key itself: dark on white keys, light on black ones */
  for (const m in nextF) {
    const b = isBlack(+m),
      w = b ? bw : ww;
    if (w < 9) continue;
    k2.font = fontT(700, Math.min(b ? 14 : 17, w * 0.8));
    k2.textAlign = 'center';
    k2.fillStyle = b ? '#eef2ff' : '#0b1024';
    k2.fillText(nextF[m], lay.keyX(+m), b ? bh * 0.78 : (bh + lay.seenY) / 2 + 2);
  }
}

/* "Perfect", "Good" or "Miss" at 150px from the top, with how early or late the key went down and a small
   arc of ticks marking the same thing: the lit tick sits left of centre when early, right when late. */
function hitWord(q, ms) {
  const el = $('hitWord');
  if (!el || !el.animate) return;
  const ticks = el.firstChild.childNodes,
    on = ms == null ? -1 : Math.max(0, Math.min(20, 10 + Math.round(ms / 10)));
  if (el._on !== on) {
    if (el._on >= 0 && ticks[el._on]) ticks[el._on].removeAttribute('class');
    if (on >= 0) ticks[on].setAttribute('class', 'on');
    el._on = on;
  }
  el.children[1].textContent = q === 'perfect' ? 'Perfect' : q === 'good' ? 'Good' : 'Miss';
  el.children[2].textContent =
    ms == null
      ? ''
      : Math.abs(ms) < 8
        ? 'on the beat'
        : Math.round(Math.abs(ms)) + ' ms ' + (ms > 0 ? 'late' : 'early');
  el.className = q;
  if (el._a) el._a.cancel();
  el._a = el.animate(
    [{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }],
    {
      duration: q === 'miss' ? 450 : 700,
      easing: 'ease-out',
    },
  );
}

function draw(now) {
  const G = game,
    lay = layout(),
    { W, hitY, topY, ww } = lay,
    free = G.mode === 'free',
    blind = G.tier === 'blind',
    fieldH = hitY - topY,
    yAt = (ahead) => hitY - fieldH * Math.min(1, Math.max(0, ahead) / LOOK);
  airPlay(G, now, lay);
  g2.clearRect(0, 0, W, lay.H);
  g2.globalAlpha = 1;
  const fdt = G.fxT ? Math.min(0.1, (now - G.fxT) / 1000) : 0,
    fxl = fxNow(G);
  G.fxT = now;
  if (!free) {
    fxWatch(G, fdt);
    fxHeat(G, now, fdt, lay);
  }
  fxDraw(G, now, fdt, hitY);
  fxFlares(G, now, hitY);
  /* the text in the corners and the middle follows the game */
  const hwY = Math.round(Math.max(lay.PH > 700 ? 150 : 130, topY + 24) + (G.L.lyr ? 84 : 0));
  if (G._hwY !== hwY) {
    G._hwY = hwY;
    $('hitWord').style.top = hwY + 'px';
  }
  if (!free) {
    const bars = Math.max(1, Math.ceil((G.end || 1) / G.bar)),
      barNow = Math.min(bars, Math.max(1, Math.floor(Math.max(0, G.beat) / G.bar) + 1)),
      pct = Math.round(100 * Math.max(0, Math.min(1, G.beat / (G.end || 1))));
    if (G._barNow !== barNow) {
      G._barNow = barNow;
      $('hudBar').textContent = G.L.studio ? sudBar(G) : 'Bar ' + barNow + ' of ' + bars;
      $('arcInfo').textContent = Math.round(60 / G.spb) + ' a minute';
    }
    if (G._pct !== pct) {
      G._pct = pct;
      $('hudProg').style.width = pct + '%';
    }
  }
  const od = !!(G.arc && G.arc.on);
  if (G._od !== od) {
    G._od = od;
    $('landLine').className = od ? 'od' : '';
  }
  /* the notes, and from them which keys are sounding and which come next */
  const played = {},
    next = {},
    nextF = {} /* the finger for each key that comes next */,
    probe = window.__koaProbe ? [] : null;
  let nextAt = null;
  if (!blind)
    for (const n of G.notes) {
      const a0 = n.start - G.beat,
        a1 = n.start + n.len - G.beat;
      if ((a1 < -0.2 && !(n.hitT && now - n.hitT < 300)) || a0 > LOOK) continue;
      const any = n.pitch === 'any',
        hitNow = n.state === 1 || n.state === 2,
        col = G.arc && n.sp != null && !G.arc.broken[n.sp] && !n.state ? PAL.star : noteCol(n);
      if (!any) {
        if (hitNow && a1 > 0) played[n.pitch] = noteCol(n);
        else if (!n.state && (nextAt == null || n.start <= nextAt + 1e-6)) {
          nextAt = n.start;
          if (!next[n.pitch]) {
            next[n.pitch] = col;
            if (n.finger) nextF[n.pitch] = n.finger;
          }
        }
      }
      const cxk = any ? W / 2 : lay.keyX(n.pitch),
        w = any ? W * 0.84 : isBlack(n.pitch) ? lay.bw : ww * NOTE_W;
      if (hitNow && G.mode !== 'listen' && !n.hold) {
        /* a short note breaks up: a white-hot edge runs up the bar and it crumbles into glowing pieces that
           float away, bottom first, in about 420 ms */
        if (!n.fxDone) {
          n.fxDone = true;
          n.fxY = yAt(Math.max(a0, 0));
          n.fxH = Math.max(14, (fieldH * Math.min(LOOK, Math.max(0.14, n.len - 0.06))) / LOOK);
          fxHit(G, cxk, n.fxY, col, n.q, w);
          fxShatter(G, cxk - w / 2, n.fxY - n.fxH, w, n.fxH, col, n.q === 'perfect' ? 1 : 0.6, 420);
        }
        const k = (now - (n.hitT || now)) / 420;
        if (k >= 1) continue;
        const hh = n.fxH * (1 - k),
          top = n.fxY - n.fxH;
        g2.globalAlpha = 1 - 0.25 * k;
        drawNote(col, cxk - w / 2, top, w, Math.max(2, hh));
        g2.globalAlpha = 1;
        if (fxl !== 'off') {
          fxEdge(cxk, top + hh, w, col, 1 - 0.3 * k);
          if (k < 0.22) {
            /* the moment it ignites: the whole bar flashes white-hot */
            g2.globalCompositeOperation = 'lighter';
            g2.globalAlpha = (1 - k / 0.22) * 0.85;
            g2.drawImage(fxSprite('#ffffff', 'dot'), cxk - w * 0.9, top - 10, w * 1.8, hh + 20);
            g2.globalAlpha = 1;
            g2.globalCompositeOperation = 'source-over';
          }
        }
        continue;
      }
      if (hitNow && a1 < 0) continue;
      const A = Math.max(a0, 0),
        B = Math.max(Math.min(a1 - 0.06, LOOK), Math.min(LOOK, A + 0.14));
      if (Math.min(a1 - 0.06, LOOK) <= A) continue;
      const yb = yAt(A),
        yt = yAt(B),
        h = Math.max(yb - yt, Math.min(14, yb - topY)),
        x0 = cxk - w / 2,
        y0 = yb - h;
      if (probe) probe.push({ p: n.pitch, x: cxk, w, y0, y1: yb });
      if (n.state === 3) {
        /* missed: the colour goes and the note fades as it passes the line; nothing red */
        const a = 0.55 * (1 - (now - (n.missT || now)) / 650);
        if (a <= 0) continue;
        g2.globalAlpha = a;
        drawNote(MISS_COL, x0, y0, w, h);
        g2.globalAlpha = 1;
        continue;
      }
      if (hitNow && G.mode !== 'listen') {
        /* a held note burns down into the key like a fuse; let go early and the sparks stop and the rest dims */
        if (!n.fxDone) {
          n.fxDone = true;
          fxHit(G, cxk, hitY, col, n.q, w);
        }
        if (n.holdDone && !n.heldOk) {
          g2.globalAlpha = 0.28;
          drawNote(MISS_COL, x0, y0, w, h);
          g2.globalAlpha = 1;
          continue;
        }
        if (!n.holdDone && fxl !== 'off') {
          /* while held, the note burns away at the line, shedding pieces and sparks the whole time */
          if (Math.random() < fdt * 34)
            fxSpawn(G, cxk + (Math.random() - 0.5) * w * 0.6, hitY - 1, col, 1, 0.9);
          const m = fdt * 160;
          for (let i = 0; i < m; i++)
            if (i + 1 <= m || Math.random() < m - i)
              fxShatter(G, cxk - w / 2 + Math.random() * (w - 6), hitY - 8, 6, 6, col, 0.6, 0);
        }
        drawNote(col, x0, y0, w, h);
        if (!n.holdDone && fxl !== 'off') fxEdge(cxk, hitY - 2, w, col, 0.75 + 0.25 * Math.sin(now / 45));
        continue;
      }
      drawNote(col, x0, y0, w, h);
      if (!n.state && fxl === 'full' && G.mode !== 'listen') {
        /* approaching: a faint shimmer runs down the note, and its glow rises a little near the line */
        const near = 1 - (hitY - yb) / (fieldH * 0.28);
        g2.globalCompositeOperation = 'lighter';
        if (near > 0) {
          g2.globalAlpha = Math.min(1, near) * 0.3;
          g2.drawImage(fxBand(col), x0 - w * 0.6, yb - 16, w * 2.2, 24);
        }
        if (h >= 18) {
          g2.globalAlpha = 0.14;
          g2.drawImage(fxBand('#ffffff'), x0, y0 + ((now / 1500 + (n.pitch % 7) / 7) % 1) * (h - 6), w, 8);
        }
        g2.globalAlpha = 1;
        g2.globalCompositeOperation = 'source-over';
      }
      if (!n.state && !any && n.finger && h >= 13.9) {
        /* on a very short note the number sits in its middle */
        g2.fillStyle = '#06101c';
        g2.font = fontT(700, 12);
        g2.textAlign = 'center';
        g2.fillText(n.finger, cxk, h >= 22 ? yb - 7 : yb - h / 2 + 4.3);
      }
    }
  if (blind) {
    g2.fillStyle = UI.quiet;
    g2.font = fontT(500, 14);
    g2.textAlign = 'center';
    g2.fillText('Read the staff. The field is dark.', W / 2, (topY + hitY) / 2);
  }
  if (free) {
    G.trail = G.trail.filter((t) => now - t.t < 2600);
    for (const t of G.trail) {
      const k = (now - t.t) / 2600,
        x = lay.keyX(Math.max(G.lo, Math.min(G.hi, t.m)));
      g2.globalAlpha = 1 - k;
      g2.fillStyle = isBlack(t.m) ? PAL.L : PAL.R;
      g2.beginPath();
      g2.arc(x, yAt(k * LOOK), 9, 0, 2 * Math.PI);
      g2.fill();
      g2.globalAlpha = 1;
    }
    if (!G.trail.length) {
      g2.fillStyle = UI.quiet;
      g2.font = fontT(500, 14);
      g2.textAlign = 'center';
      g2.fillText('Tap or slide across the keys', W / 2, (topY + hitY) / 2);
    }
  }
  if (G.flashT && now - G.flashT.t < 260 && !G.flashT.good) {
    g2.fillStyle = `rgba(255,60,90,${0.16 * (1 - (now - G.flashT.t) / 260)})`;
    g2.fillRect(0, 0, W, lay.H);
  }
  /* a key that was just struck stays lit for a moment even if its note was short; a wrong key shows red */
  for (const m in G.flash) {
    const f = G.flash[m];
    if (now - f.t < 200) played[m] = f.bad ? NOTE_COL.bad : f.col || PAL.R;
  }
  for (const m in played) delete next[m];
  if (nextAt == null || nextAt - G.beat > LOOK) for (const m in next) delete next[m];
  for (const m in held) if (!played[m] && !next[m] && m >= G.lo && m <= G.hi) next[m] = '#5d6690';
  for (const m in nextF) if (!next[m]) delete nextF[m];
  kbDraw(lay, G, played, next, nextF);
  if (probe) G._probe = { notes: probe, keyX: lay.keyX, ww, bw: lay.bw, hitY, played, next };
  /* the burst where a sounding note meets the line, stronger for a moment on the hit */
  for (const m in played) {
    if (played[m] === NOTE_COL.bad) continue;
    const f = G.flash[m],
      k = f && now - f.t < 420 ? 1 - ((now - f.t) / 420) * 0.45 : 0.55;
    g2.globalAlpha = k;
    g2.drawImage(burstSprite(played[m]), lay.keyX(+m) - 70, hitY - 46, 140, 46);
  }
  g2.globalAlpha = 1;
  G.fx = G.fx.filter((f) => now - f.t < 420);
  if (!free && lay.staffH > 0) {
    g2.save();
    g2.translate(0, lay.hudH);
    drawStaff(lay);
    g2.restore();
  }
  if (mic) {
    const heard = performance.now() - mic.noteT < 700 && mic.note > 0;
    g2.textAlign = 'right';
    g2.font = fontT(500, 11);
    g2.fillStyle = heard ? UI.good : UI.dim;
    g2.fillText(
      heard ? '🎤 hearing you' : '🎤 listening',
      W - 22,
      Math.max(topY + 16, lay.PH > 700 ? 124 : 104),
    );
  }
}

// 88-key strip: where the on-screen keys sit on the real piano

const LET = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
function dia(m, flats) {
  const pc = m % 12,
    oct = Math.floor(m / 12) - 1;
  let l = LET[pc],
    acc = '';
  if (isBlack(m)) {
    if (flats) {
      l = LET[pc + 1];
      acc = '♭';
    } else acc = '♯';
  }
  return { d: oct * 7 + l, acc };
}
// ---------------- Engraved staff: VexFlow lays out each bar properly; the hand-drawn staff below is the fallback ----------------
const VFx = () => window.Vex && window.Vex.Flow,
  NSH = ['c', 'c#', 'd', 'd#', 'e', 'f', 'f#', 'g', 'g#', 'a', 'a#', 'b'],
  NFL = ['c', 'db', 'd', 'eb', 'e', 'f', 'gb', 'g', 'ab', 'a', 'bb', 'b'];
const DUR = [
  [4, 'w', 0],
  [3, 'h', 1],
  [2, 'h', 0],
  [1.5, 'q', 1],
  [1, 'q', 0],
  [0.75, '8', 1],
  [0.5, '8', 0],
  [0.375, '16', 1],
  [0.25, '16', 0],
  [0.125, '32', 0],
];
const DURQ = { w: 4, h: 2, q: 1, 8: 0.5, 16: 0.25, 32: 0.125 };
function splitDur(q) {
  const out = [];
  let r = q;
  for (const [v, d, dot] of DUR)
    while (r >= v - 1e-3) {
      out.push([d, dot]);
      r -= v;
    }
  if (!out.length) out.push(['32', 0]);
  return out;
}
function scInit(G, h) {
  const VF = VFx(),
    two = G.two,
    H0 = two ? 192 : 120,
    k = h / H0,
    dpr = Math.min(2, window.devicePixelRatio || 1),
    key = FLAT_KEYS.includes(G.L.key) || ['G', 'D', 'A', 'E', 'B'].includes(G.L.key) ? G.L.key : 'C';
  const med = (h) => {
      const p = G.notes
        .filter((n) => n.hand === h && n.pitch !== 'any')
        .map((n) => n.pitch)
        .sort((a, b) => a - b);
      return p.length ? p[Math.floor(p.length / 2)] : null;
    },
    mR = med('R'),
    mL = med('L');
  const staves = two
    ? [
        { hand: 'R', clef: mR != null && mR < 55 ? 'bass' : 'treble', y: -6 },
        { hand: 'L', clef: mL != null && mL >= 60 ? 'treble' : 'bass', y: 68 },
      ]
    : [
        {
          hand: null,
          clef: G.notes.length && G.notes.every((n) => n.hand === 'L') ? 'bass' : 'treble',
          y: 0,
        },
      ];
  const per = {};
  let maxEv = 1;
  for (const n of G.notes) {
    const b = Math.floor(n.start / G.bar + 1e-6);
    (per[b] = per[b] || []).push(n);
    n._sx = null;
    if (n.pitch !== 'any') {
      const end = n.start + n.len,
        qf0 = 4 / G.L.timeSig[1];
      for (let c = b + 1; end - c * G.bar >= 0.2 / qf0; c++)
        (per[c] = per[c] || []).push({
          pitch: n.pitch,
          start: c * G.bar,
          len: end - c * G.bar,
          hand: n.hand,
          carry: true,
        });
    }
  }
  for (const b in per)
    maxEv = Math.max(
      maxEv,
      new Set(per[b].filter((n) => !n.carry).map((n) => Math.round(n.start * 48))).size,
    );
  const barW = Math.max(230, Math.min(640, 70 + 36 * maxEv));
  const mk = (w) => {
    const c = document.createElement('canvas');
    c.width = Math.ceil(w * k * dpr);
    c.height = Math.ceil(h * dpr);
    const x = new VF.Renderer(c, VF.Renderer.Backends.CANVAS).getContext();
    x.scale(k * dpr, k * dpr);
    return [c, x];
  };
  const tint = (c, col) => {
    const x = c.getContext('2d');
    x.save();
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = 'source-in';
    x.fillStyle = col;
    x.fillRect(0, 0, c.width, c.height);
    x.restore();
  };
  const [hc, hx] = mk(170);
  let hdrW = 0;
  staves.forEach((St) => {
    const st = new VF.Stave(0, St.y, 170);
    st.addClef(St.clef);
    if (key !== 'C') st.addKeySignature(key);
    st.addTimeSignature(G.L.timeSig.join('/'));
    st.setContext(hx).draw();
    hdrW = Math.max(hdrW, st.getNoteStartX());
  });
  tint(hc, '#b9b3e6');
  G.sc = {
    k,
    h,
    dpr,
    barW,
    staves,
    key,
    flat: FLAT_KEYS.includes(key),
    qf: 4 / G.L.timeSig[1],
    hc,
    hdrW: hdrW + 4,
    bars: {},
    lru: [],
    per,
    mk,
    tint,
    nb: Math.ceil((G.end || 0) / G.bar) + 1,
  };
}
function scBar(G, b) {
  const S = G.sc,
    VF = VFx();
  let B = S.bars[b];
  if (B && B.cv) return B;
  const [c, x] = S.mk(S.barW),
    a0 = b * G.bar,
    a1 = a0 + G.bar,
    all = S.per[b] || [],
    ties = [],
    beams = [],
    voices = [],
    stv = [],
    evs = [],
    firsts = [];
  S.staves.forEach((St0) => {
    const ns = all.filter((n) => !St0.hand || n.hand === St0.hand).sort((p, q) => p.start - q.start),
      ev = [],
      pv = ns.filter((n) => n.pitch !== 'any').map((n) => n.pitch),
      bc = !pv.length
        ? St0.clef
        : St0.clef === 'bass' && Math.min(...pv) >= 60
          ? 'treble'
          : St0.clef === 'treble' && Math.max(...pv) <= 55
            ? 'bass'
            : St0.clef,
      St = { clef: bc };
    const st = new VF.Stave(0, St0.y, S.barW);
    st.setBegBarType(VF.Barline.type.NONE);
    if (bc !== St0.clef) st.addClef(bc, 'small');
    st.setContext(x).draw();
    stv.push(st);
    for (const n of ns) {
      const t = Math.round(n.start * 48) / 48,
        e = ev[ev.length - 1];
      if (e && Math.abs(e.t - t) < 1e-6) e.n.push(n);
      else ev.push({ t, n: [n] });
    }
    const tick = [],
      rest = (q) =>
        splitDur(q).forEach(([d, dot]) => {
          const r = new VF.StaveNote({
            clef: St.clef,
            keys: [St.clef === 'bass' ? 'd/3' : 'b/4'],
            duration: d + 'r',
            dots: dot,
          });
          if (dot) r.addDotToAll();
          r._rest = 1;
          r._q = DURQ[d] * (dot ? 1.5 : 1);
          tick.push(r);
        });
    let cur = a0;
    ev.forEach((e, i) => {
      if (e.t - cur > 0.124 / S.qf) rest((e.t - cur) * S.qf);
      const nxt = i + 1 < ev.length ? ev[i + 1].t : a1,
        gap = Math.min(nxt, a1) - e.t,
        raw = Math.min(Math.max(...e.n.map((n) => n.len)), gap),
        len = Math.max(0.125 / S.qf, raw >= gap * 0.4 && gap * S.qf <= 1.01 ? gap : raw),
        parts = splitDur(len * S.qf);
      e.ps = [...new Set(e.n.map((n) => (n.pitch === 'any' ? 71 : n.pitch)))].sort((p, q) => p - q);
      const keys = e.ps.map((p) => (S.flat ? NFL : NSH)[p % 12] + '/' + (Math.floor(p / 12) - 1)),
        idx = keys.map((_, j) => j);
      let prev = null;
      parts.forEach(([d, dot], j) => {
        const sn = new VF.StaveNote({ clef: St.clef, keys, duration: d, dots: dot, auto_stem: true });
        if (dot) sn.addDotToAll();
        sn._q = DURQ[d] * (dot ? 1.5 : 1);
        sn._p = e.ps[e.ps.length - 1];
        tick.push(sn);
        if (j === 0) e.sn = sn;
        if (prev)
          ties.push(
            new VF.StaveTie({ first_note: prev, last_note: sn, first_indices: idx, last_indices: idx }),
          );
        prev = sn;
      });
      {
        const cin = idx.filter((q) => e.n.some((n) => n.carry && n.pitch === e.ps[q])),
          cout = idx.filter((q) =>
            e.n.some((n) => n.pitch === e.ps[q] && n.start + n.len - a1 >= 0.2 / S.qf),
          );
        if (cin.length)
          ties.push(
            new VF.StaveTie({ first_note: null, last_note: e.sn, first_indices: cin, last_indices: cin }),
          );
        if (cout.length && Math.abs(e.t + len - a1) < 1e-3)
          ties.push(
            new VF.StaveTie({ first_note: prev, last_note: null, first_indices: cout, last_indices: cout }),
          );
      }
      cur = e.t + len;
      evs.push(e);
    });
    if (a1 - cur > 0.124 / S.qf) rest((a1 - cur) * S.qf);
    if (!tick.length) rest(G.bar * S.qf);
    const v = new VF.Voice({ num_beats: G.L.timeSig[0], beat_value: G.L.timeSig[1] }).setMode(
      VF.Voice.Mode.SOFT,
    );
    v.addTickables(tick);
    VF.Accidental.applyAccidentals([v], S.key);
    {
      const gl = G.L.timeSig[1] === 8 ? 1.5 : 1;
      let grp = [],
        gi = -1,
        t = 0;
      const flush = () => {
        if (grp.length > 1) beams.push(new VF.Beam(grp, true));
        grp = [];
      };
      for (const n of tick) {
        const ok = !n._rest && n._q < 0.99,
          g = Math.floor(t / gl + 1e-6);
        if (!ok || (grp.length && (g !== gi || Math.abs(n._p - grp[grp.length - 1]._p) > 9))) flush();
        if (ok) {
          if (!grp.length) gi = g;
          grp.push(n);
        }
        t += n._q;
      }
      flush();
    }
    voices.push(v);
    firsts.push(tick[0]);
  });
  const f = new VF.Formatter();
  voices.forEach((v) => f.joinVoices([v]));
  f.format(voices, S.barW - 34);
  beams.forEach((bm) => {
    if (bm.render_options) {
      bm.render_options.max_slope = 0.75;
      bm.render_options.min_slope = -0.75;
    }
  });
  voices.forEach((v, i) => v.draw(x, stv[i]));
  beams.forEach((bm) => bm.setContext(x).draw());
  ties.forEach((t) => t.setContext(x).draw());
  const lead = Math.min(...firsts.map((t) => t.getAbsoluteX())) + 6,
    m = {};
  for (const e of evs) {
    const ax = e.sn.getAbsoluteX() + 6,
      ys = e.sn.getYs();
    for (const n of e.n) {
      n._sx = b * S.barW + ax;
      n._sy = ys[Math.max(0, e.ps.indexOf(n.pitch === 'any' ? 71 : n.pitch))];
    }
    const kk = Math.round(e.t * 48);
    m[kk] = m[kk] == null ? ax : Math.min(m[kk], ax);
  }
  const k0 = Math.round(a0 * 48);
  if (m[k0] == null) m[k0] = Math.min(lead, 14);
  const pts = Object.keys(m)
    .map((q) => [q / 48, m[q]])
    .sort((p, q) => p[0] - q[0]);
  for (let i = 1; i < pts.length; i++) pts[i][1] = Math.max(pts[i][1], pts[i - 1][1] + 1);
  pts.push([a1, S.barW + lead]);
  S.tint(c, '#e6e2ff');
  B = S.bars[b] = { cv: c, pts };
  S.lru.push(b);
  if (S.lru.length > 10) {
    const old = S.lru.shift();
    if (old !== b && S.bars[old] && !S.lru.includes(old)) S.bars[old].cv = null;
  }
  return B;
}
function scX(G, beat) {
  const S = G.sc;
  if (beat < 0) return scX(G, 0) + beat * 34;
  const b = Math.floor(beat / G.bar + 1e-9),
    B = S.bars[b] || scBar(G, b),
    p = B.pts;
  let i = 0;
  while (i < p.length - 2 && p[i + 1][0] <= beat) i++;
  return (
    b * S.barW +
    p[i][1] +
    (p[i + 1][1] - p[i][1]) *
      Math.max(0, Math.min(1, (beat - p[i][0]) / Math.max(1e-6, p[i + 1][0] - p[i][0])))
  );
}
function drawStaffVF(lay) {
  const G = game,
    W = lay.W,
    h = lay.staffH;
  if (!VFx() || !G || G.mode === 'free' || G.scFail || !G.notes.length) return false;
  try {
    if (!G.sc || Math.abs(G.sc.h - h) > 1) scInit(G, h);
    const S = G.sc,
      k = S.k,
      headX = S.hdrW * k + 18,
      xNow = scX(G, G.beat),
      toX = (u) => headX + (u - xNow) * k;
    g2.fillStyle = UI.inset;
    g2.fillRect(0, 0, W, h);
    const b0 = Math.max(0, Math.floor((xNow - headX / k) / S.barW)),
      b1 = Math.min(S.nb, Math.floor((xNow + (W - headX) / k) / S.barW));
    for (let b = b0; b <= b1; b++) {
      const B = scBar(G, b);
      g2.drawImage(B.cv, toX(b * S.barW), 0, S.barW * k, h);
    }
    const top = S.staves[0],
      bot = S.staves[S.staves.length - 1];
    for (const n of G.notes) {
      if (n._sx == null) continue;
      const x = toX(n._sx);
      if (x < headX - 40 || x > W + 20) continue;
      const y = n._sy * k;
      const col =
        n.state === 3
          ? UI.bad
          : n.state
            ? UI.good
            : G.arc && n.sp != null && !G.arc.broken[n.sp]
              ? UI.gold
              : null;
      if (col) {
        g2.fillStyle = col;
        g2.beginPath();
        g2.ellipse(x, y, 6.4 * k, 4.7 * k, -0.35, 0, 2 * Math.PI);
        g2.fill();
      }
      if (n.finger) {
        g2.font = `700 ${Math.max(10, 11 * k)}px sans-serif`;
        g2.textAlign = 'center';
        g2.fillStyle = UI.quiet;
        g2.fillText(n.finger, x, (n.hand === 'L' && G.two ? bot.y + 106 : top.y + 22) * k);
      }
      if (n.mark) {
        g2.font = `italic 700 ${Math.max(12, 15 * k)}px Georgia, serif`;
        g2.textAlign = 'center';
        g2.fillStyle = '#ff9be6';
        g2.fillText(n.mark, x, (top.y + 100) * k);
      }
    }
    if (G.ped && G.ped.length) {
      const py = h - 5;
      g2.lineWidth = 2;
      g2.font = 'italic 700 11px Georgia, serif';
      g2.textAlign = 'left';
      const bL = G.beat - 2 * G.bar,
        bR = (b1 + 1) * G.bar;
      for (const sp of G.ped) {
        if (sp.b < bL || sp.a > bR) continue;
        const xa = toX(scX(G, Math.max(sp.a, bL))),
          xb = toX(scX(G, Math.min(sp.b, bR)));
        const c = sp.j === 1 ? UI.good : sp.j === 2 ? UI.bad : UI.gold;
        g2.strokeStyle = c;
        g2.fillStyle = c;
        g2.beginPath();
        g2.moveTo(xa, py - 7);
        g2.lineTo(xa, py);
        g2.lineTo(xb, py);
        g2.lineTo(xb, py - 7);
        g2.stroke();
        if (sp.a >= bL) g2.fillText('Ped.', xa + 3, py - 3);
      }
    }
    g2.fillStyle = UI.inset;
    g2.fillRect(0, 0, S.hdrW * k + 6, h);
    g2.drawImage(
      S.hc,
      0,
      0,
      Math.min(S.hc.width, S.hdrW * k * S.dpr),
      S.hc.height,
      0,
      0,
      Math.min(S.hc.width / S.dpr, S.hdrW * k),
      h,
    );
    if (G.ped && G.ped.length) {
      g2.fillStyle = pedalDown ? UI.good : UI.dim;
      g2.font = '700 10px sans-serif';
      g2.textAlign = 'left';
      g2.fillText(pedalDown ? '● PEDAL' : pedalSeen ? '○ pedal' : '', 6, h - 4);
    }
    g2.strokeStyle = UI.accent;
    g2.lineWidth = 2;
    g2.beginPath();
    g2.moveTo(headX, 6);
    g2.lineTo(headX, h - 6);
    g2.stroke();
    return true;
  } catch (e) {
    G.scFail = true;
    try {
      console.warn('engraving fell back to the simple staff:', e && e.message);
    } catch (e2) {}
    return false;
  }
}
function drawStaff(lay) {
  if (drawStaffVF(lay)) return;
  const G = game,
    W = lay.W,
    h = lay.staffH,
    two = G.two,
    sp = two ? Math.min(7.5, h / 22) : Math.min(9, h / 11);
  g2.fillStyle = UI.inset;
  g2.fillRect(0, 0, W, h);
  const staves = two
    ? [
        { hand: 'R', bottom: h * 0.36 + 2 * sp, base: 30, clef: '𝄞' },
        { hand: 'L', bottom: h * 0.78 + 2 * sp, base: 18, clef: '𝄢' },
      ]
    : [{ hand: null, bottom: h * 0.5 + 2 * sp, base: 30, clef: '𝄞' }];
  const headX = 78,
    pxBeat = Math.max(38, (W - headX) / 7),
    flats = FLAT_KEYS.includes(G.L.key);
  for (const S of staves) {
    g2.strokeStyle = UI.dim;
    g2.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      const y = S.bottom - i * sp;
      g2.beginPath();
      g2.moveTo(0, y);
      g2.lineTo(W, y);
      g2.stroke();
    }
    g2.fillStyle = UI.quiet;
    g2.textAlign = 'left';
    if (S.clef === '𝄞') {
      g2.font = `${sp * 5.2}px serif`;
      g2.fillText(S.clef, 4, S.bottom + sp * 0.9);
    } else {
      g2.font = `${sp * 3.6}px serif`;
      g2.fillText(S.clef, 6, S.bottom - sp * 0.9);
    }
    for (let b = Math.ceil((G.beat - 1) / G.bar) * G.bar; b < G.beat + 8; b += G.bar) {
      const x = headX + (b - G.beat) * pxBeat - pxBeat * 0.28;
      if (x < 52) continue;
      g2.strokeStyle = UI.dim;
      g2.lineWidth = 1;
      g2.beginPath();
      g2.moveTo(x, S.bottom - 4 * sp);
      g2.lineTo(x, S.bottom);
      g2.stroke();
    }
    for (const n of G.notes) {
      if (S.hand && n.hand !== S.hand) continue;
      const x = headX + (n.start - G.beat) * pxBeat;
      if (x < 52 || x > W + 10) continue;
      const any = n.pitch === 'any',
        info = any ? { d: S.base + 4, acc: '' } : dia(n.pitch, flats),
        y = S.bottom - ((info.d - S.base) * sp) / 2;
      const col =
        n.state === 3
          ? UI.bad
          : n.state
            ? UI.good
            : G.arc && n.sp != null && !G.arc.broken[n.sp]
              ? UI.gold
              : UI.ink;
      g2.strokeStyle = col;
      g2.fillStyle = col;
      g2.lineWidth = 1.6;
      for (let d = S.base - 2; d >= info.d; d -= 2) {
        const ly = S.bottom - ((d - S.base) * sp) / 2;
        g2.beginPath();
        g2.moveTo(x - sp, ly);
        g2.lineTo(x + sp, ly);
        g2.stroke();
      }
      for (let d = S.base + 10; d <= info.d; d += 2) {
        const ly = S.bottom - ((d - S.base) * sp) / 2;
        g2.beginPath();
        g2.moveTo(x - sp, ly);
        g2.lineTo(x + sp, ly);
        g2.stroke();
      }
      g2.beginPath();
      g2.ellipse(x, y, sp * 0.62, sp * 0.46, -0.35, 0, 2 * Math.PI);
      if (n.len >= 2) g2.stroke();
      else g2.fill();
      if (n.len < 4) {
        const up = info.d < S.base + 4;
        g2.beginPath();
        if (up) {
          g2.moveTo(x + sp * 0.58, y);
          g2.lineTo(x + sp * 0.58, y - sp * 3);
          if (n.len < 1) g2.lineTo(x + sp * 1.45, y - sp * 1.7);
        } else {
          g2.moveTo(x - sp * 0.58, y);
          g2.lineTo(x - sp * 0.58, y + sp * 3);
          if (n.len < 1) g2.lineTo(x + sp * 0.3, y + sp * 1.7);
        }
        g2.stroke();
      }
      if (info.acc) {
        g2.font = `${sp * 1.9}px serif`;
        g2.textAlign = 'right';
        g2.fillText(info.acc, x - sp * 0.8, y + sp * 0.6);
      }
      if (n.len === 1.5 || n.len === 3) {
        g2.beginPath();
        g2.arc(x + sp * 1.15, y - (info.d % 2 === S.base % 2 ? sp * 0.3 : 0), 1.8, 0, 2 * Math.PI);
        g2.fill();
      }
      if (n.finger) {
        g2.font = `700 ${Math.max(10, sp * 1.2)}px sans-serif`;
        g2.textAlign = 'center';
        g2.fillStyle = UI.quiet;
        g2.fillText(n.finger, x, S.hand === 'L' ? S.bottom + sp * 2.6 : S.bottom - sp * 6.4);
      }
      if (n.mark) {
        g2.font = `italic 700 ${Math.max(12, sp * 1.9)}px Georgia, serif`;
        g2.textAlign = 'center';
        g2.fillStyle = '#ff9be6';
        g2.fillText(n.mark, x, S.bottom + sp * 2.7);
      }
    }
  }
  if (G.ped && G.ped.length) {
    const py = h - 5;
    g2.lineWidth = 2;
    g2.font = 'italic 700 11px Georgia, serif';
    g2.textAlign = 'left';
    for (const s of G.ped) {
      const xa = headX + (s.a - G.beat) * pxBeat,
        xb = headX + (s.b - G.beat) * pxBeat;
      if (xb < 52 || xa > W) continue;
      const c = s.j === 1 ? UI.good : s.j === 2 ? UI.bad : UI.gold;
      g2.strokeStyle = c;
      g2.fillStyle = c;
      g2.beginPath();
      g2.moveTo(Math.max(52, xa), py - 6);
      g2.lineTo(Math.max(52, xa), py);
      g2.lineTo(xb, py);
      g2.lineTo(xb, py - 6);
      g2.stroke();
      if (xa >= 52) g2.fillText('Ped', xa + 4, py - 3);
    }
    g2.fillStyle = pedalDown ? UI.good : UI.dim;
    g2.font = '700 10px sans-serif';
    g2.fillText(pedalDown ? '● PEDAL' : pedalSeen ? '○ pedal' : '', 6, h - 4);
  }
  g2.strokeStyle = UI.accent;
  g2.lineWidth = 2;
  g2.beginPath();
  g2.moveTo(headX, 6);
  g2.lineTo(headX, h - 6);
  g2.stroke();
}

// The on-screen keys. The keyboard is tilted by the stylesheet, so a touch is mapped back through the tilt
// (the same 24 degrees and depth) to find the key under it.
const ptr = {};
function kbPoint(lay, sx, sy) {
  const c = Math.cos(KB_TILT),
    sn = Math.sin(KB_TILT),
    d = lay.persp,
    y = (sy * d) / (c * d + sy * sn);
  return { x: lay.W / 2 + ((sx - lay.W / 2) * (d - y * sn)) / d, y };
}
function kbScreen(lay, x, y) {
  /* the other way: where a point on the keyboard lands on the screen (used by the tests) */
  const c = Math.cos(KB_TILT),
    sn = Math.sin(KB_TILT),
    d = lay.persp,
    k = d / (d - y * sn);
  return { x: lay.W / 2 + (x - lay.W / 2) * k, y: y * c * k };
}
function keyAt(e) {
  if (!game) return null;
  const r = $('kbWrap').getBoundingClientRect(),
    lay = layout(),
    p = kbPoint(lay, e.clientX - r.left, e.clientY - r.top);
  if (p.y < 0) return null;
  if (p.y < lay.KH * BLACK_H)
    for (let m = game.lo; m <= game.hi; m++)
      if (isBlack(m) && Math.abs(p.x - lay.keyX(m)) < lay.bw / 2) return m;
  return lay.whites[Math.max(0, Math.min(lay.whites.length - 1, Math.floor(p.x / lay.ww)))];
}
{
  const el = $('kbWrap');
  el.addEventListener('pointerdown', (e) => {
    const m = keyAt(e);
    if (m == null) return;
    e.preventDefault();
    ptr[e.pointerId] = m;
    press(m, 0.7, 'touch');
  });
  el.addEventListener('pointermove', (e) => {
    if (!(e.pointerId in ptr) || !game || game.mode !== 'free') return;
    const m = keyAt(e);
    if (m != null && m !== ptr[e.pointerId]) {
      release(ptr[e.pointerId]);
      ptr[e.pointerId] = m;
      press(m, 0.7, 'touch');
    }
  });
  const up = (e) => {
    const m = ptr[e.pointerId];
    if (m != null) {
      release(m);
      delete ptr[e.pointerId];
    }
  };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  el.addEventListener('pointerleave', up);
}
