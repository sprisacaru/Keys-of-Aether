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
      parts: [],
      flash: {},
      done: false,
      notes: [],
      bar: 4,
      spb: 1,
      hit(n, m, q) {
        this.combo++;
        if ([25, 50, 100, 200, 300].includes(this.combo)) {
          this.call = { t: performance.now(), s: this.combo + ' NOTE STREAK!' };
          juice(true);
        }
        if (this.stakes) this.stakes.meter = Math.min(1, this.stakes.meter + 0.03);
        this.best = Math.max(this.best, this.combo);
        this.flash[m] = { t: performance.now(), bad: false };
        this.fx.push({ m, t: performance.now(), q, col: noteCol(n) });
        if (q === 'perfect' && this.mode !== 'listen') this.burst(m, noteCol(n));
        if (this.arc) arcHit(this, n, q);
        const c = this.cur || {};
        if (c.src && c.src !== 'mic' && n.len * this.spb >= 0.45) this.live[m] = n;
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
      burst(m, col) {
        const now = performance.now();
        for (let i = 0; i < 7; i++)
          this.parts.push({
            m,
            t: now,
            a: Math.PI * (1.15 + 0.7 * Math.random()),
            v: 50 + Math.random() * 130,
            col,
          });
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
function startGame(mode, tier, L0) {
  feelStop();
  const L = L0 || current,
    tempo = L.tempo * (tier === 'fast' ? 1.25 : tier === 'slow' ? 0.7 : 1),
    spb = 60 / tempo,
    bar = L.timeSig[0];
  const notes = L.notes.map((n) => ({ ...n, state: 0 })),
    [lo, hi] = rangeOf(L),
    end = Math.max(...notes.map((n) => n.start + n.len));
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
    mode,
    tier,
    reps: !!L.reps,
    notes,
    lo,
    hi,
    end,
    spb,
    bar,
    dyn: !!L.dyn,
    live: {},
    sus: [],
    ped: (L.pedal || []).map((s) => ({ a: s[0], b: s[1], j: 0 })),
    ex: { holdN: 0, holdOk: 0, touchN: 0, touchOk: 0, pedN: 0, pedOk: 0 },
    beat: -bar - 0.001,
    two: notes.some((n) => n.hand === 'L'),
    bossy: !!(L.boss || L.heroic),
    onPress(m, t, src) {
      if (this.mode === 'listen' || this.done) return;
      const byMic = src === 'mic',
        lag = byMic ? micLag() : 0,
        beatNow = this.beat - lag / this.spb,
        same = (p) => p === 'any' || p === m || (byMic && p % 12 === m % 12),
        win = byMic ? 420 : GOOD;
      const stray = () => {
        if (this.L.improv) {
          this.flash[m] = { t: performance.now() };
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
        if (n && n.start - this.beat < 0.6) {
          n.state = 1;
          this.hit(n, n.pitch === 'any' ? m : n.pitch, 'perfect');
          hitWord('perfect', null);
          if (byMic)
            this.notes.forEach((x) => {
              if (!x.state && x.start === n.start) x.state = 1;
            });
          this.beat = Math.max(this.beat, n.start);
        } else stray();
        return;
      }
      let bestN = null,
        bestD = 1e9;
      for (const n of this.notes) {
        if (n.state) continue;
        if (!same(n.pitch)) continue;
        const d = Math.abs(n.start - beatNow) * this.spb * 1000;
        if (d < bestD) {
          bestD = d;
          bestN = n;
        }
      }
      if (bestN && bestD <= win) {
        if (byMic) {
          const raw = (this.beat - bestN.start) * this.spb;
          save.micLag = Math.max(0, Math.min(0.6, lag * 0.8 + raw * 0.2));
        }
        const q = bestD <= (byMic ? 150 : PERFECT) ? 'perfect' : 'good';
        bestN.state = q === 'perfect' ? 1 : 2;
        this.hit(bestN, bestN.pitch === 'any' ? m : bestN.pitch, q);
        hitWord(q, byMic ? null : (beatNow - bestN.start) * this.spb * 1000);
        if (byMic)
          this.notes.forEach((x) => {
            if (!x.state && x.start === bestN.start) x.state = bestN.state;
          });
      } else stray();
    },
  });
  $('lyr').style.display = L.lyr ? 'block' : 'none';
  $('lyrNow').textContent = '';
  $('lyrNxt').textContent = '';
  $('hudTitle').textContent =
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
    (L.reps ? ' · reps' : '');
  game.pal = [NOTE_COL.R, NOTE_COL.L, NOTE_COL.Rb];
  handCard(game, mode, tier);
  if (mode === 'perform' && !L.arcade) game.rec = [];
  if (game.bossy && mode === 'perform' && !tier && !L.reps)
    game.stakes = { lives: 3, meter: 0.6, dead: false };
  arcSetup(L.arcade && mode === 'perform' ? game : null);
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
    wm = game && game.L && game.L.warm,
    back = game && game.mode !== 'free' && current;
  game = null;
  wm ? renderWarm() : arc ? renderArcade() : back ? openIntro(current.id) : renderMap();
};
function resize() {
  const r = cv.getBoundingClientRect(),
    d = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(r.width * d);
  cv.height = Math.round(r.height * d);
  g2.setTransform(d, 0, 0, d, 0, 0);
  cv._w = r.width;
  cv._h = r.height;
}
window.addEventListener('resize', () => {
  if (game) resize();
});

function layout() {
  const G = game,
    W = cv._w,
    H = cv._h,
    free = G.mode === 'free',
    staffH = free
      ? 0
      : G.two
        ? Math.min(H > 700 ? 270 : 190, H * (W > H ? 0.27 : 0.3))
        : Math.min(H > 700 ? 170 : 120, H * 0.2),
    wide = W > H,
    stripH = 0,
    sheetOff = save.sheet !== true && G.tier !== 'blind' && !free,
    kbH = Math.max(Math.min(H > 700 ? 230 : 170, H * 0.27), Math.min(112, H * 0.34)),
    hitY = H - kbH,
    topY = (sheetOff ? 0 : staffH) + 4;
  const whites = [];
  for (let m = G.lo; m <= G.hi; m++) if (!isBlack(m)) whites.push(m);
  const ww = W / whites.length,
    keyX = (m) => (!isBlack(m) ? (whites.indexOf(m) + 0.5) * ww : whites.indexOf(m - 1) * ww + ww);
  return { W, H, staffH: sheetOff ? 0 : staffH, stripH, kbH, hitY, topY, whites, ww, keyX, bw: ww * 0.6 };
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
  if (G.hold) {
    G.last = now;
    draw(now);
    raf = requestAnimationFrame(frame);
    return;
  }
  const dt = (now - G.last) / 1000;
  G.last = now;
  if (G.mode !== 'free') {
    let adv = dt / G.spb;
    if (G.mode === 'wait') {
      const n = G.notes.find((x) => x.state === 0);
      if (n && G.beat + adv > n.start) adv = Math.max(0, n.start - G.beat);
    }
    G.beat += adv;
    if (G.mode !== 'wait' && G.beat <= G.end) drums(G, G.beat, G.bar);
    for (const n of G.notes) {
      if (n.state) continue;
      if (G.mode === 'listen' && G.beat >= n.start) {
        n.state = 1;
        const m = n.pitch === 'any' ? 72 : n.pitch;
        tone(m, n.hand === 'L' ? 0.45 : 0.6, n.len * G.spb * 1.1);
        G.hit(n, m, 'perfect');
      } else if (
        G.mode === 'perform' &&
        (G.beat - n.start) * G.spb * 1000 > (mic ? micLag() * 1000 + 430 : GOOD)
      ) {
        n.state = 3;
        G.combo = 0;
        hitWord('miss', null);
        if (G.arc) arcMiss(G, n);
        if (G.stakes) stakeMiss(G);
      }
    }
    if (G.L.guide) {
      const gd = G.L.guide;
      G.gi = G.gi || 0;
      while (G.gi < gd.length && G.beat >= gd[G.gi][1]) {
        const x = gd[G.gi++];
        if (G.beat - x[1] < 1)
          tone(x[0], G.mode === 'listen' ? 0.55 : 0.34, Math.max(0.12, x[2] * G.spb), true);
      }
    }
    if (G.L.lyr) lyrDraw(G);
    if (pedalSeen && G.ped && G.mode === 'perform')
      for (const s of G.ped)
        if (!s.j && G.beat > s.a + 0.75) {
          s.j = 2;
          G.ex.pedN++;
        }
    const count = G.beat < 0 ? Math.ceil(-G.beat) : 0;
    $('hudMid').textContent = count ? 'Ready… ' + count : G.arc ? arcFrame(G, adv, now) : journeyHud(G);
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
   Notes fall straight down as soft glowing bars, each exactly over its key. There are no lane lines: the key
   under an approaching note glows in the note's colour and brightens on the hit, and only bar lines cross the
   field. The night sky behind is the page's backdrop (#play in index.html), so this canvas stays transparent
   above the keys. Glows are layered fills, not blurs: blurs are what cost frames on the iPad. */
const NOTE_COL = { R: UI.cyan, L: UI.violet, Rb: '#7d9cff', star: '#fff3b0', any: UI.gold, dead: '#3a4060' },
  noteCol = (n) =>
    n.pitch === 'any'
      ? NOTE_COL.any
      : n.hand === 'L'
        ? NOTE_COL.L
        : isBlack(n.pitch)
          ? NOTE_COL.Rb
          : NOTE_COL.R,
  rgbOf = (hex) =>
    parseInt(hex.slice(1, 3), 16) + ',' + parseInt(hex.slice(3, 5), 16) + ',' + parseInt(hex.slice(5, 7), 16),
  fontT = (w, px) => w + ' ' + px + 'px ' + UI.fontText,
  BLACK_H = 0.6; /* black keys reach this far down the keyboard; keyAt() uses the same figure */
const RGB_OF = {};
const rgbC = (hex) => RGB_OF[hex] || (RGB_OF[hex] = rgbOf(hex));

/* The keyboard is drawn once per size into two layers (white keys, black keys) and copied each frame; the
   lights for approaching, held and just-hit keys are laid between and over them. */
let kbCache = null;
function kbLayers(lay, G) {
  const d = Math.min(window.devicePixelRatio || 1, 2),
    key = [lay.W, lay.kbH, G.lo, G.hi, d].join();
  if (kbCache && kbCache.key === key) return kbCache;
  const { W, kbH, ww, bw } = lay,
    bh = kbH * BLACK_H,
    mk = () => {
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(W * d));
      c.height = Math.max(1, Math.round(kbH * d));
      const x = c.getContext('2d');
      x.scale(d, d);
      return [c, x];
    },
    [cw, x] = mk(),
    [cb, y] = mk(),
    gap = ww > 16 ? 1 : 0.5,
    r = Math.min(5, ww * 0.16);
  x.fillStyle = '#04050a';
  x.fillRect(0, 0, W, kbH);
  const wg = x.createLinearGradient(0, 0, 0, kbH);
  wg.addColorStop(0, '#b9c0d4');
  wg.addColorStop(0.07, '#eef1f9');
  wg.addColorStop(0.8, '#e2e6f1');
  wg.addColorStop(0.95, '#c7cddd');
  wg.addColorStop(1, '#9ea6bc');
  lay.whites.forEach((m, i) => {
    const x0 = i * ww + gap / 2,
      w = ww - gap;
    x.fillStyle = wg;
    x.beginPath();
    x.roundRect(x0, 0, w, kbH - 2, [0, 0, r, r]);
    x.fill();
    x.fillStyle = 'rgba(255,255,255,.55)'; /* the lit left edge of each key */
    x.fillRect(x0, 0, Math.min(1.2, w * 0.06), kbH - 2 - r);
    x.fillStyle = 'rgba(30,38,66,.16)'; /* and its shaded right edge */
    x.fillRect(x0 + w - Math.min(2, w * 0.08), 0, Math.min(2, w * 0.08), kbH - 2 - r);
    x.fillStyle = m === 60 ? '#a8780a' : m % 12 === 0 ? '#59607c' : '#8b92ab';
    x.font = fontT(m % 12 === 0 ? 700 : 600, ww < 30 ? 10 : 12);
    x.textAlign = 'center';
    x.fillText(NAMES[m % 12] + (ww >= 22 ? Math.floor(m / 12) - 1 : ''), (i + 0.5) * ww, kbH - 12);
    if (m === 60 && ww >= 26) {
      x.font = fontT(700, 8);
      x.fillText('MIDDLE', (i + 0.5) * ww, kbH - 26);
    }
  });
  const sh = x.createLinearGradient(0, 0, 0, 14); /* the shadow the fallboard casts on the keys */
  sh.addColorStop(0, 'rgba(4,6,14,.55)');
  sh.addColorStop(1, 'rgba(4,6,14,0)');
  x.fillStyle = sh;
  x.fillRect(0, 0, W, 14);
  for (let m = G.lo; m <= G.hi; m++)
    if (isBlack(m)) {
      const x0 = lay.keyX(m) - bw / 2,
        br = Math.min(3.5, bw * 0.2);
      y.fillStyle = 'rgba(0,0,0,.38)'; /* shadow on the white keys beside it */
      y.beginPath();
      y.roundRect(x0 - 1, 0, bw + 3.5, bh + 3, [0, 0, br + 1, br + 1]);
      y.fill();
      const bg = y.createLinearGradient(0, 0, 0, bh);
      bg.addColorStop(0, '#1c2030');
      bg.addColorStop(0.85, '#0a0c14');
      bg.addColorStop(1, '#020308');
      y.fillStyle = bg;
      y.beginPath();
      y.roundRect(x0, 0, bw, bh, [0, 0, br, br]);
      y.fill();
      const tg = y.createLinearGradient(0, 0, 0, bh * 0.9); /* the top face, catching a little light */
      tg.addColorStop(0, '#2b3148');
      tg.addColorStop(1, '#161a2a');
      y.fillStyle = tg;
      y.beginPath();
      y.roundRect(x0 + bw * 0.14, 0, bw * 0.72, bh * 0.88, [0, 0, br, br]);
      y.fill();
      y.fillStyle = 'rgba(190,205,255,.2)';
      y.fillRect(x0 + bw * 0.14, bh * 0.88 - 1, bw * 0.72, 1);
    }
  return (kbCache = { key, white: cw, black: cb });
}

/* "Perfect", "Good" or "Miss" in the middle of the field, with how early or late the key went down. It is
   one line of page text, not canvas text, so it stays sharp and costs nothing while it is not showing. */
function hitWord(q, ms) {
  const el = $('hitWord');
  if (!el || !el.animate) return;
  el.firstChild.textContent = q === 'perfect' ? 'Perfect' : q === 'good' ? 'Good' : 'Miss';
  el.lastChild.textContent =
    ms == null
      ? ''
      : Math.abs(ms) < 8
        ? 'on the beat'
        : Math.round(Math.abs(ms)) + ' ms ' + (ms > 0 ? 'late' : 'early');
  el.className = q;
  if (el._a) el._a.cancel();
  el._a = el.animate(
    [
      { opacity: 0, transform: 'translate(-50%,5px)' },
      { opacity: 1, transform: 'translate(-50%,0)', offset: 0.1 },
      { opacity: 1, transform: 'translate(-50%,0)', offset: 0.55 },
      { opacity: 0, transform: 'translate(-50%,-5px)' },
    ],
    { duration: q === 'miss' ? 420 : 640, easing: 'ease-out' },
  );
}

function draw(now) {
  const G = game,
    lay = layout(),
    { W, H, hitY, topY, kbH, ww } = lay,
    free = G.mode === 'free',
    blind = G.tier === 'blind',
    fieldH = hitY - topY,
    yAt = (ahead) => hitY - fieldH * Math.min(1, Math.max(0, ahead) / LOOK);
  g2.clearRect(0, 0, W, H);
  g2.globalAlpha = 1;
  g2.shadowBlur = 0;
  /* where the hit word and the tempo line sit follows the layout */
  const hwY = Math.round(cv.offsetTop + topY + fieldH * 0.16);
  if (G._hwY !== hwY) {
    G._hwY = hwY;
    const hw = $('hitWord');
    if (hw) hw.style.top = hwY + 'px';
  }
  if (!free) {
    const bars = Math.max(1, Math.ceil((G.end || 1) / G.bar)),
      barNow = Math.min(bars, Math.max(1, Math.floor(Math.max(0, G.beat) / G.bar) + 1));
    if (G._barNow !== barNow) {
      G._barNow = barNow;
      const el = $('arcInfo');
      if (el) el.textContent = Math.round(60 / G.spb) + ' BPM · BAR ' + barNow + ' / ' + bars;
    }
  }
  /* a soft lift from the keys when the streak is long, and a cyan wash in overdrive */
  const heat = Math.min(1, G.combo / 24),
    od = !!(G.arc && G.arc.on);
  if (od || heat > 0.1) {
    const gh = fieldH * (od ? 0.55 : 0.3),
      gr = g2.createLinearGradient(0, hitY - gh, 0, hitY);
    gr.addColorStop(0, 'rgba(' + UI.cyanRgb + ',0)');
    gr.addColorStop(1, 'rgba(' + UI.cyanRgb + ',' + (od ? 0.2 : 0.1 * heat) + ')');
    g2.fillStyle = gr;
    g2.fillRect(0, hitY - gh, W, gh);
  }
  /* bar lines only: they show the beat's larger shape without drawing lanes */
  const barN = G.bar;
  g2.fillStyle = 'rgba(190,210,255,.085)';
  for (let b = Math.ceil(G.beat / barN) * barN; b < G.beat + LOOK; b += barN)
    g2.fillRect(0, yAt(b - G.beat), W, 1);
  /* which keys to light: a key glows as its note comes down, and stays lit while the note is sounding */
  const lit = {},
    probe = window.__koaProbe ? [] : null;
  if (!blind)
    for (const n of G.notes) {
      const a0 = n.start - G.beat,
        a1 = n.start + n.len - G.beat;
      if (a1 < -0.2 || a0 > LOOK) continue;
      const any = n.pitch === 'any',
        col =
          n.state === 3
            ? NOTE_COL.dead
            : G.arc && n.sp != null && !G.arc.broken[n.sp] && !n.state
              ? NOTE_COL.star
              : noteCol(n),
        hitNow = n.state === 1 || n.state === 2;
      if (!any && n.state !== 3) {
        const k = hitNow ? (a1 > 0 ? 1 : 0) : a0 <= 0 ? 1 : a0 < 1.25 ? (1 - a0 / 1.25) * (1 - a0 / 1.25) : 0;
        if (k > 0 && (!lit[n.pitch] || lit[n.pitch].k < k))
          lit[n.pitch] = { k, col: n.state ? noteCol(n) : col };
      }
      if (hitNow && a1 < 0) continue;
      const cxk = any ? W / 2 : lay.keyX(n.pitch),
        kw = any ? W * 0.84 : isBlack(n.pitch) ? lay.bw : ww,
        tw = kw * (any ? 0.45 : isBlack(n.pitch) ? 0.38 : 0.34),
        A = Math.max(a0, 0),
        B = Math.max(Math.min(a1 - 0.06, LOOK), Math.min(LOOK, A + 0.14));
      if (Math.min(a1 - 0.06, LOOK) <= A) continue;
      const yb = yAt(A),
        yt = yAt(B),
        x0 = cxk - tw,
        w = tw * 2,
        h = yb - yt,
        rad = Math.min(7, tw * 0.8, h / 2),
        dead = n.state === 3,
        rgb = rgbC(col);
      if (probe) probe.push({ p: n.pitch, x: cxk, w, y0: yt, y1: yb });
      if (!dead) {
        g2.fillStyle = 'rgba(' + rgb + ',.10)';
        g2.beginPath();
        g2.roundRect(x0 - 6, yt - 6, w + 12, h + 12, rad + 6);
        g2.fill();
        g2.fillStyle = 'rgba(' + rgb + ',.22)';
        g2.beginPath();
        g2.roundRect(x0 - 2.5, yt - 2.5, w + 5, h + 5, rad + 2.5);
        g2.fill();
      }
      g2.fillStyle = 'rgba(' + rgb + ',' + (dead ? 0.3 : hitNow ? 1 : 0.92) + ')';
      g2.beginPath();
      g2.roundRect(x0, yt, w, h, rad);
      g2.fill();
      if (!dead) {
        g2.fillStyle = hitNow ? 'rgba(255,255,255,.45)' : 'rgba(255,255,255,.26)';
        g2.beginPath();
        g2.roundRect(x0 + w * 0.3, yt + 2, w * 0.4, Math.max(0, h - 4), Math.min(rad, w * 0.2));
        g2.fill();
      }
      if (!n.state && a0 >= -0.03) {
        const ch = Math.min(h, 4);
        g2.fillStyle = 'rgba(255,255,255,.92)'; /* the bright leading edge: this is what meets the key */
        g2.beginPath();
        g2.roundRect(x0, yb - ch, w, ch, Math.min(rad, ch / 2));
        g2.fill();
        if (!any && n.finger && h > 15) {
          const fs = Math.max(9, Math.min(16, Math.round(tw * 1.25)));
          g2.fillStyle = '#04060d';
          g2.font = fontT(800, fs);
          g2.textAlign = 'center';
          g2.fillText(n.finger, cxk, yb - ch - 3);
        }
      }
    }
  if (blind) {
    g2.fillStyle = UI.quiet;
    g2.font = fontT(600, 14);
    g2.textAlign = 'center';
    g2.fillText('Read the staff. The field is dark.', W / 2, (topY + hitY) / 2);
  }
  if (free) {
    G.trail = G.trail.filter((t) => now - t.t < 2600);
    for (const t of G.trail) {
      const k = (now - t.t) / 2600,
        x = lay.keyX(Math.max(G.lo, Math.min(G.hi, t.m))),
        col = isBlack(t.m) ? UI.violet : UI.cyan;
      g2.globalAlpha = 1 - k;
      g2.fillStyle = col;
      g2.beginPath();
      g2.arc(x, yAt(k * LOOK), 9, 0, 2 * Math.PI);
      g2.fill();
      g2.globalAlpha = 1;
    }
    if (!G.trail.length) {
      g2.fillStyle = UI.quiet;
      g2.font = fontT(600, 14);
      g2.textAlign = 'center';
      g2.fillText('Tap or slide across the keys', W / 2, (topY + hitY) / 2);
    }
  }
  if (G.call && now - G.call.t < 1500) {
    const k = (now - G.call.t) / 1500;
    g2.globalAlpha = k < 0.15 ? k / 0.15 : 1 - Math.max(0, k - 0.6) / 0.4;
    g2.fillStyle = UI.gold;
    g2.font = '500 ' + Math.round(Math.min(40, W / 16)) + 'px ' + UI.fontDisp;
    g2.textAlign = 'center';
    g2.fillText(G.call.s, W / 2, topY + fieldH * 0.42);
    g2.globalAlpha = 1;
  }
  if (G.flashT && now - G.flashT.t < 260) {
    g2.fillStyle = G.flashT.good
      ? `rgba(${UI.cyanRgb},${0.1 * (1 - (now - G.flashT.t) / 260)})`
      : `rgba(255,60,90,${0.2 * (1 - (now - G.flashT.t) / 260)})`;
    g2.fillRect(0, topY, W, fieldH);
  }
  /* the keyboard */
  const kb = kbLayers(lay, G),
    bh = kbH * BLACK_H,
    fl = (m) => {
      const f = G.flash[m];
      return f && now - f.t < 240 ? f : null;
    },
    light = (m, x0, w, h) => {
      const f = fl(m),
        L = lit[m];
      if (L) {
        const rgb = rgbC(L.col),
          gr = g2.createLinearGradient(0, hitY, 0, hitY + h);
        gr.addColorStop(0, 'rgba(' + rgb + ',' + 0.85 * L.k + ')');
        gr.addColorStop(0.55, 'rgba(' + rgb + ',' + 0.5 * L.k + ')');
        gr.addColorStop(1, 'rgba(' + rgb + ',' + 0.18 * L.k + ')');
        g2.fillStyle = gr;
        g2.fillRect(x0, hitY, w, h);
      } else if (held[m] && !f) {
        g2.fillStyle = 'rgba(' + UI.cyanRgb + ',.3)';
        g2.fillRect(x0, hitY, w, h);
      }
      if (f) {
        const k = 1 - (now - f.t) / 240;
        g2.fillStyle = f.bad ? 'rgba(255,70,100,' + 0.7 * k + ')' : 'rgba(255,255,255,' + 0.6 * k + ')';
        g2.fillRect(x0, hitY, w, h);
      }
    };
  g2.drawImage(kb.white, 0, hitY, W, kbH);
  lay.whites.forEach((m, i) => {
    if (lit[m] || held[m] || G.flash[m]) light(m, i * ww + 0.5, ww - 1, kbH - 2);
  });
  g2.drawImage(kb.black, 0, hitY, W, kbH);
  for (let m = G.lo; m <= G.hi; m++)
    if (isBlack(m) && (lit[m] || held[m] || G.flash[m])) light(m, lay.keyX(m) - lay.bw / 2, lay.bw, bh);
  if (probe) G._probe = { notes: probe, keyX: lay.keyX, ww, bw: lay.bw, hitY };
  /* the line the notes land on: thin, lit, breathing with the beat */
  const pulse = 1 - (((G.beat % 1) + 1) % 1),
    lg = g2.createLinearGradient(0, hitY - 16, 0, hitY);
  lg.addColorStop(0, 'rgba(' + UI.cyanRgb + ',0)');
  lg.addColorStop(1, 'rgba(' + UI.cyanRgb + ',' + (0.1 + 0.12 * pulse + 0.1 * heat) + ')');
  g2.fillStyle = lg;
  g2.fillRect(0, hitY - 16, W, 16);
  g2.fillStyle = 'rgba(' + (heat > 0.5 ? UI.violetRgb : UI.cyanRgb) + ',' + (0.65 + 0.3 * pulse) + ')';
  g2.fillRect(0, hitY - 1, W, 2);
  /* a hit: a soft bloom on the key in the note's colour, and a few sparks on a Perfect */
  G.fx = G.fx.filter((f) => now - f.t < 420);
  for (const f of G.fx) {
    const k = (now - f.t) / 420,
      x = lay.keyX(Math.max(G.lo, Math.min(G.hi, f.m))),
      r = 22 + 30 * k,
      rgb = rgbC(f.col || UI.cyan),
      rg = g2.createRadialGradient(x, hitY, 0, x, hitY, r);
    rg.addColorStop(0, 'rgba(' + rgb + ',' + 0.6 * (1 - k) + ')');
    rg.addColorStop(1, 'rgba(' + rgb + ',0)');
    g2.fillStyle = rg;
    g2.fillRect(x - r, hitY - r, 2 * r, 2 * r);
  }
  G.parts = G.parts.filter((p) => now - p.t < 650);
  for (const p of G.parts) {
    const k = (now - p.t) / 1000,
      x = lay.keyX(Math.max(G.lo, Math.min(G.hi, p.m))) + Math.cos(p.a) * p.v * k,
      y = hitY + Math.sin(p.a) * p.v * k + 220 * k * k;
    g2.globalAlpha = Math.max(0, 1 - k / 0.65);
    g2.fillStyle = p.col;
    g2.fillRect(x - 1.25, y - 1.25, 2.5, 2.5);
  }
  g2.globalAlpha = 1;
  if (!free && lay.staffH > 0) drawStaff(lay);
  if (mic) {
    const heard = performance.now() - mic.noteT < 700 && mic.note > 0;
    g2.textAlign = 'right';
    g2.font = fontT(600, 11);
    g2.fillStyle = heard ? UI.good : UI.dim;
    g2.fillText(heard ? '🎤 hearing you' : '🎤 listening', W - 10, topY + 16);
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
    g2.strokeStyle = UI.cyan;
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
  g2.strokeStyle = UI.cyan;
  g2.lineWidth = 2;
  g2.beginPath();
  g2.moveTo(headX, 6);
  g2.lineTo(headX, h - 6);
  g2.stroke();
}

// touch keyboard on the canvas
const ptr = {};
function keyAt(e) {
  if (!game) return null;
  const r = cv.getBoundingClientRect(),
    x = e.clientX - r.left,
    y = e.clientY - r.top,
    lay = layout();
  if (y < lay.hitY) return null;
  if (y < lay.hitY + lay.kbH * 0.6)
    for (let m = game.lo; m <= game.hi; m++)
      if (isBlack(m) && Math.abs(x - lay.keyX(m)) < lay.bw / 2) return m;
  return lay.whites[Math.max(0, Math.min(lay.whites.length - 1, Math.floor(x / lay.ww)))];
}
cv.addEventListener('pointerdown', (e) => {
  const m = keyAt(e);
  if (m == null) return;
  e.preventDefault();
  ptr[e.pointerId] = m;
  press(m, 0.7, 'touch');
});
cv.addEventListener('pointermove', (e) => {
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
cv.addEventListener('pointerup', up);
cv.addEventListener('pointercancel', up);
cv.addEventListener('pointerleave', up);
