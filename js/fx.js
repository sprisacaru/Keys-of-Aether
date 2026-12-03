// Effects on the play screen: the theme's palette, a hit dissolving into sparks, a held note burning down like a
// fuse, a missed note going grey, the streak heat on the landing line, and the shimmer on approaching notes.
'use strict';
/* ---- how much of it this device draws: full, light or off ----
   Kept on this device only (it is about the device, not about progress), so it is not part of the save.
   With no choice made, a device that asks for reduced motion starts with effects off. */
const FXKEY = 'koa_fx_v1',
  FX_LEVELS = ['full', 'light', 'off'];
let fxLevel = (() => {
  try {
    const v = localStorage.getItem(FXKEY);
    if (FX_LEVELS.includes(v)) return v;
  } catch (e) {}
  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : 'full';
})();
function fxSet(v) {
  if (!FX_LEVELS.includes(v)) return;
  fxLevel = v;
  try {
    localStorage.setItem(FXKEY, v);
  } catch (e) {}
}
/* the level in force for this run: the chosen one, or lower if the device could not keep up */
const fxNow = (G) => FX_LEVELS[Math.max(FX_LEVELS.indexOf(fxLevel), (G && G.fxDown) || 0)];
const FX_CAP = { full: 700, light: 180, off: 0 },
  FX_RATE = { full: 1, light: 0.4, off: 0 };

/* ---- the palette of the chosen theme: right hand, left hand, gold phrases, and what a hit gives off ---- */
let PAL = { R: '#35d7ff', L: '#9a6bff', star: '#f2c14e', kind: 'sparks' };
/* The theme also tints the rest of the app, subtly: the accents of buttons, highlights and headings, the lit towns
   on the Journey, and a faint cast over the pictures. Gold (his files, XP), green (done) and amber (streaks) keep
   their meaning in every theme. Neon is the stylesheet's own colours, so it sets nothing. */
function themeApply(t) {
  const r = document.documentElement,
    st = r.style,
    K = ['--accent', '--accent-soft', '--accent2', '--accent2-soft'];
  if (t.id === 'neon' || !t.ui) {
    K.concat(['--accent-rgb', '--accent2-rgb']).forEach((k) => st.removeProperty(k));
    r.classList.remove('themed');
  } else {
    K.forEach((k, i) => st.setProperty(k, t.ui[i]));
    st.setProperty('--accent-rgb', rgbOf(t.ui[0]));
    st.setProperty('--accent2-rgb', rgbOf(t.ui[2]));
    r.classList.add('themed');
  }
  uiRead();
}
function palUse(id) {
  const t = THEMES.find((x) => x.id === id) || THEMES[0];
  PAL = { id: t.id, R: t.R, L: t.L, star: t.star, kind: t.kind };
  themeApply(t);
  const line = $('landLine');
  if (line) {
    line.style.setProperty('--lR', t.R);
    line.style.setProperty('--lL', t.L);
  }
  return PAL;
}

/* ---- the pictures every particle is drawn from, made once per colour and kind ---- */
const FX_SPR = {};
function fxSprite(col, shape) {
  const key = col + shape;
  if (FX_SPR[key]) return FX_SPR[key];
  const S = 32,
    c = document.createElement('canvas');
  c.width = c.height = S;
  const x = c.getContext('2d'),
    rgb = rgbC(col);
  if (shape === 'chip') {
    /* a fragment of a note: a small glowing square with a white-hot middle */
    const g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(' + rgb + ',.55)');
    g.addColorStop(1, 'rgba(' + rgb + ',0)');
    x.fillStyle = g;
    x.fillRect(0, 0, S, S);
    x.fillStyle = 'rgba(' + rgb + ',1)';
    x.fillRect(8, 8, 16, 16);
    x.fillStyle = 'rgba(255,255,255,.9)';
    x.fillRect(12, 12, 8, 8);
  } else if (shape === 'star') {
    /* a four-pointed glint */
    const g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.25, 'rgba(' + rgb + ',.9)');
    g.addColorStop(1, 'rgba(' + rgb + ',0)');
    x.fillStyle = g;
    x.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4,
        r = i % 2 ? 3 : 16;
      x.lineTo(16 + Math.cos(a) * r, 16 + Math.sin(a) * r);
    }
    x.fill();
  } else {
    /* a soft round spark with a white-hot middle */
    const g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.18, 'rgba(' + rgb + ',1)');
    g.addColorStop(0.5, 'rgba(' + rgb + ',.35)');
    g.addColorStop(1, 'rgba(' + rgb + ',0)');
    x.fillStyle = g;
    x.fillRect(0, 0, S, S);
  }
  return (FX_SPR[key] = c);
}
/* a soft horizontal glow: the streak heat along the line, and a note's glow as it nears the line */
function fxBand(col) {
  const key = col + 'band';
  if (FX_SPR[key]) return FX_SPR[key];
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 32;
  const x = c.getContext('2d'),
    rgb = rgbC(col),
    g = x.createRadialGradient(32, 16, 0, 32, 16, 32);
  x.translate(0, 0);
  g.addColorStop(0, 'rgba(' + rgb + ',.9)');
  g.addColorStop(0.4, 'rgba(' + rgb + ',.3)');
  g.addColorStop(1, 'rgba(' + rgb + ',0)');
  x.setTransform(1, 0, 0, 0.5, 0, 8);
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return (FX_SPR[key] = c);
}

/* ---- particles ----
   Each theme gives off its own kind: sparks (quick, arcing), embers (slow, swaying up), glints (four-pointed,
   popping in place), shards (glints that break into pieces), dust (pale, slow). */
const FX_KIND = {
  sparks: { vy: [120, 260], vx: 45, g: 260, life: [0.32, 0.55], size: [5, 9], shape: 'dot' },
  embers: { vy: [45, 95], vx: 14, g: -10, life: [0.8, 1.4], size: [4.5, 8], shape: 'dot', sway: 1 },
  glints: { vy: [15, 50], vx: 20, g: 0, life: [0.3, 0.5], size: [9, 15], shape: 'star', pop: 1 },
  shards: { vy: [30, 70], vx: 25, g: 0, life: [0.35, 0.5], size: [9, 14], shape: 'star', pop: 1, split: 1 },
  dust: { vy: [15, 40], vx: 12, g: -4, life: [1.1, 1.9], size: [4, 7], shape: 'dot', soft: 1 },
  frag: { vy: [-60, 60], vx: 110, g: 60, life: [0.2, 0.32], size: [2, 3.5], shape: 'dot' },
  /* the pieces a note breaks into: they float up and drift apart, slowing as they go */
  chip: { vy: [90, 270], vx: 110, g: -30, life: [0.55, 1.1], size: [4.5, 8.5], shape: 'chip', drag: 1 },
};
const rnd = (a, b) => a + Math.random() * (b - a);
/* n particles of the theme's kind at (x, y), in the field's own pixels; power scales speed and size */
function fxSpawn(G, x, y, col, n, power, kind) {
  const lv = fxNow(G),
    cap = FX_CAP[lv];
  if (!cap) return;
  n = n * FX_RATE[lv];
  const P = G.fxp || (G.fxp = []),
    K = FX_KIND[kind || PAL.kind] || FX_KIND.sparks,
    now = performance.now();
  for (let i = 0; i < n; i++) {
    if (i + 1 > n && Math.random() > n - i) break;
    if (P.length >= cap) return; /* the cap: new ones wait until old ones fade */
    P.push({
      x: x + rnd(-1, 1) * (power > 1 ? 3 : 1),
      y,
      vx: rnd(-1, 1) * K.vx * Math.min(power, 1.4),
      vy: -rnd(K.vy[0], K.vy[1]) * (kind === 'frag' ? -1 : 1) * Math.min(power, 1.5),
      t: now,
      life: rnd(K.life[0], K.life[1]) * 1000,
      s: rnd(K.size[0], K.size[1]) * Math.min(power, 1.3),
      K,
      col,
      ph: Math.random() * 6.28,
    });
  }
  window.__pmax = Math.max(window.__pmax || 0, P.length);
}
/* move and draw them, added onto what is there so they glow; above the line only, under the notes */
function fxDraw(G, now, dt, hitY) {
  const P = G.fxp;
  if (!P || !P.length) return;
  g2.globalCompositeOperation = 'lighter';
  let w = 0;
  for (let i = 0; i < P.length; i++) {
    const p = P[i],
      age = now - p.t,
      k = age / p.life;
    if (age < 0) {
      /* not loose yet: the burning edge has not reached this piece */
      P[w++] = p;
      continue;
    }
    if (k >= 1) continue;
    const K = p.K;
    p.vy += K.g * dt;
    if (K.drag) {
      p.vx *= 1 - 1.6 * dt;
      p.vy *= 1 - 1.1 * dt;
    }
    p.x += (p.vx + (K.sway ? Math.sin(age / 180 + p.ph) * 22 : 0)) * dt;
    p.y += p.vy * dt;
    if (K.split && k > 0.45) {
      /* ice: the glint breaks apart */
      for (let j = 0; j < 3; j++) fxSpawn(G, p.x, p.y, p.col, 1, 1, 'frag');
      continue;
    }
    if (p.y > hitY + 2) continue;
    P[w++] = p;
    const a = K.pop ? Math.sin(Math.PI * k) : (1 - k) * (K.soft ? 0.4 : 1),
      s = p.s * (K.pop ? 0.6 + 0.8 * Math.sin(Math.PI * k) : 1 - 0.4 * k);
    if (a <= 0.01) continue;
    g2.globalAlpha = Math.min(1, a);
    g2.drawImage(fxSprite(p.col, K.shape), p.x - s, p.y - s, 2 * s, 2 * s);
  }
  P.length = w;
  g2.globalAlpha = 1;
  g2.globalCompositeOperation = 'source-over';
}

/* ---- a note breaking up: the bar is cut into small pieces, and each comes loose as the burning edge passes it,
   bottom first, over dur milliseconds; density 1 is every piece, less for a good hit or a lighter setting ---- */
function fxShatter(G, x0, yTop, w, h, col, density, dur) {
  const lv = fxNow(G),
    cap = FX_CAP[lv];
  if (!cap) return;
  const P = G.fxp || (G.fxp = []),
    K = FX_KIND.chip,
    now = performance.now(),
    cols = Math.max(2, Math.round(w / 7)),
    rows = Math.max(2, Math.min(26, Math.round(h / 7))),
    keep = density * FX_RATE[lv];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      if (P.length >= cap) return;
      if (Math.random() > keep) continue;
      const x = x0 + ((c + 0.5) * w) / cols + rnd(-1.5, 1.5),
        y = yTop + h - ((r + 0.5) * h) / rows;
      P.push({
        x,
        y,
        vx: (x - (x0 + w / 2)) * 3.2 + rnd(-1, 1) * K.vx,
        vy: -rnd(K.vy[0], K.vy[1]),
        t: now + (r / rows) * dur,
        life: rnd(K.life[0], K.life[1]) * 1000,
        s: rnd(K.size[0], K.size[1]),
        K,
        col: Math.random() < 0.18 ? '#ffffff' : col,
        ph: Math.random() * 6.28,
      });
    }
  window.__pmax = Math.max(window.__pmax || 0, P.length);
}
/* the burning edge itself: white-hot across the bar, with a wider glow in the note's colour */
function fxEdge(x, y, w, col, a) {
  g2.globalCompositeOperation = 'lighter';
  g2.globalAlpha = Math.min(1, a);
  g2.drawImage(fxBand(col), x - w * 0.55, y - 16, w * 2.1, 30);
  g2.drawImage(fxBand('#ffffff'), x - w * 0.15, y - 6, w * 1.3, 11);
  g2.globalAlpha = 1;
  g2.globalCompositeOperation = 'source-over';
}

/* ---- a hit: sparks in the note's colour, more for a perfect, and a short flare on the key ---- */
function fxHit(G, x, y, col, q, width) {
  const big = q === 'perfect',
    n = big ? 16 : 6;
  for (let i = 0; i < n; i++) fxSpawn(G, x + rnd(-0.5, 0.5) * width, y, col, 1, big ? 1.25 : 0.85);
  if (big) (G.flares || (G.flares = [])).push({ x, t: performance.now(), col });
}
function fxFlares(G, now, hitY) {
  if (!G.flares || !G.flares.length) return;
  G.flares = G.flares.filter((f) => now - f.t < 260);
  g2.globalCompositeOperation = 'lighter';
  for (const f of G.flares) {
    const k = (now - f.t) / 260,
      a = 1 - k,
      h = 90 + 90 * k,
      sw = 90 + 220 * k;
    /* a column of light up from the key, and a flash that runs out along the line */
    g2.globalAlpha = a * 0.95;
    g2.drawImage(fxSprite(f.col, 'dot'), f.x - 18, hitY - h, 36, h * 1.15);
    g2.globalAlpha = a * 0.8;
    g2.drawImage(fxSprite('#ffffff', 'dot'), f.x - 7, hitY - h * 0.6, 14, h * 0.7);
    g2.globalAlpha = a * 0.85;
    g2.drawImage(fxBand(f.col), f.x - sw / 2, hitY - 14, sw, 26);
    g2.globalAlpha = a * 0.6;
    g2.drawImage(fxBand('#ffffff'), f.x - sw / 4, hitY - 6, sw / 2, 10);
  }
  g2.globalAlpha = 1;
  g2.globalCompositeOperation = 'source-over';
}

/* ---- streak heat: the line brightens at 10 in a row, sparks drift up off the keys at 25, it glows hot at 50;
   a miss cools it over a second ---- */
function fxHeat(G, now, dt, lay) {
  const c = G.combo || 0,
    target = c >= 50 ? 1 : c >= 25 ? 0.62 : c >= 10 ? 0.32 : 0,
    h = G.heat || 0;
  G.heat = target > h ? Math.min(target, h + dt * 1.6) : Math.max(target, h - dt); /* cools over a second */
  const heat = G.heat,
    line = $('landLine'),
    b = Math.round(heat * 10) / 10;
  if (line && line._b !== b) {
    line._b = b;
    line.style.filter = b ? 'brightness(' + (1 + b * 0.9).toFixed(2) + ')' : '';
  }
  if (!heat || fxNow(G) === 'off') return;
  const { W, hitY } = lay;
  g2.globalCompositeOperation = 'lighter';
  g2.globalAlpha = Math.min(1, heat * 0.85);
  g2.drawImage(fxBand(PAL.R), -W * 0.1, hitY - 34 * (0.6 + heat), W * 1.2, 44 * (0.6 + heat));
  if (heat > 0.8) {
    g2.globalAlpha = Math.min(1, (heat - 0.8) * 4);
    g2.drawImage(fxBand('#ffffff'), W * 0.05, hitY - 12, W * 0.9, 16);
  }
  g2.globalAlpha = 1;
  g2.globalCompositeOperation = 'source-over';
  if (c >= 25 && Math.random() < dt * (c >= 50 ? 9 : 5)) {
    const m = G.lo + Math.floor(Math.random() * (G.hi - G.lo + 1));
    fxSpawn(
      G,
      lay.keyX(m),
      hitY - 1,
      Math.random() < 0.5 ? PAL.R : PAL.L,
      1,
      0.7,
      PAL.kind === 'sparks' ? 'embers' : PAL.kind,
    );
  }
}

/* ---- the frame-rate watch: if this device cannot keep up, the effects step down for the rest of the run ---- */
function fxWatch(G, dt) {
  if (!dt || dt > 0.25) return; /* a pause, not a slow frame */
  const w = G.fxw || (G.fxw = { n: 0, slow: 0, tn: 0, tt: 0, ts: 0 });
  w.n++;
  w.tn++;
  w.tt += dt;
  if (dt > 1 / 40) {
    w.slow++;
    w.ts++;
  }
  if (w.n >= 90) {
    if (w.slow > 30 && (G.fxDown || 0) < 2) G.fxDown = (G.fxDown || 0) + 1;
    w.n = w.slow = 0;
  }
}

/* the Effects setting: full, light or off */
$('setFx').onclick = (e) => {
  const b = e.target.closest('[data-fx]');
  if (!b) return;
  fxSet(b.dataset.fx);
  renderSettings();
};
