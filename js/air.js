// What moves behind the game: northern lights over the play screen that follow the chords and his hits, mirrored in
// the lake below; stars, moonlight and drifting mist over the Journey map; dust in the light on the menu.
// All of it obeys the Effects setting, stays darker than any note, and is drawn small and stretched, so it is cheap.
'use strict';
/* ---- a colour for each chord: major chords near the right hand's colour, minor ones near the left hand's, turned
   by how far the chord lies from home. The same chord is the same colour all through a song. ---- */
const hslOf = (hex) => {
    const [r, g, b] = rgbOf(hex)
        .split(',')
        .map((x) => x / 255),
      mx = Math.max(r, g, b),
      mn = Math.min(r, g, b),
      d = mx - mn,
      l = (mx + mn) / 2,
      h = !d ? 0 : mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l];
  },
  rgbHsl = (h, s, l) => {
    const f = (n) => {
      const k = (n + (((h % 360) + 360) % 360) / 30) % 12;
      return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
    };
    return [f(0), f(8), f(4)];
  };
function chordTint(name, key) {
  const dark = /[m°]$/.test(name),
    [h, s, l] = hslOf(dark ? PAL.L : PAL.R),
    /* steps from home along the fifths; a minor chord is counted from the minor home */
    d = fifOf(name) - key.t - (dark && !key.minor ? 3 : 0) + (!dark && key.minor ? 3 : 0),
    turn = Math.max(-3, Math.min(3, d)) * -24;
  return rgbHsl(h + turn, Math.min(0.78, s), Math.max(0.5, Math.min(0.62, l)));
}

/* ---- the play screen ---- */
const AIR = { x: null, w: 0, h: 0, rgb: [60, 160, 255], e: 0, t: 0, seen: 0, hits: [], strip: {} };
/* one upright strip of light: faint at the top, brightest near its foot */
function airStrip(rgb) {
  const k = rgb.map((v) => Math.round(v / 12) * 12).join();
  if (AIR.strip[k]) return AIR.strip[k];
  if (Object.keys(AIR.strip).length > 80) AIR.strip = {};
  const c = document.createElement('canvas'),
    g = c.getContext('2d'),
    gr = g.createLinearGradient(0, 0, 0, 64);
  c.width = 2;
  c.height = 64;
  gr.addColorStop(0, `rgba(${k},0)`);
  gr.addColorStop(0.4, `rgba(${k},.3)`);
  gr.addColorStop(0.74, `rgba(${k},.85)`);
  gr.addColorStop(1, `rgba(${k},0)`);
  g.fillStyle = gr;
  g.fillRect(0, 0, 2, 64);
  return (AIR.strip[k] = c);
}
function airPlay(G, now, lay) {
  const el = $('playAir'),
    lv = fxNow(G),
    A = AIR;
  if (lv === 'off' || G.mode === 'free') {
    if (A.on !== false) el.style.display = 'none';
    A.on = false;
    return;
  }
  if (A.on !== true) el.style.display = '';
  A.on = true;
  /* it drifts slowly: ten pictures a second are enough, and it must never cost the notes their smoothness */
  const dt = (now - A.t) / 1000;
  if (dt >= 0 && dt < (lv === 'full' ? 0.1 : 0.2)) return;
  A.t = now;
  const PH = cv._ph || lay.H,
    q = 8,
    w = Math.max(60, Math.round(lay.W / q)),
    h = Math.max(60, Math.round(PH / q));
  if (!A.x || el.width !== w || el.height !== h) {
    el.width = w;
    el.height = h;
    A.x = el.getContext('2d');
  }
  const g = A.x,
    step = Math.min(0.25, Math.max(0, dt)),
    run = G.fx || [];
  if (A.G !== G) {
    A.G = G;
    A.seen = 0;
    A.e = 0;
    A.hits = [];
    A.rgb = rgbOf(PAL.R).split(',').map(Number);
  }
  for (const f of run)
    if (f.t > A.seen) {
      A.seen = f.t;
      A.e = Math.min(1, A.e + (f.q === 'perfect' ? 0.2 : 0.12));
      A.hits.push({ x: lay.keyX(f.m) / q, t: f.t, col: f.col });
    }
  if (A.hits.length > 24) A.hits.splice(0, A.hits.length - 24);
  A.e *= Math.exp(-step * 0.9);
  /* the colour follows the chord, over about half a second */
  const C = G.ch,
    want = C && C.i != null ? chordTint(C.H.list[C.i].name, C.H.key) : rgbOf(PAL.R).split(',').map(Number);
  A.rgb = A.rgb.map((v, i) => v + (want[i] - v) * Math.min(1, step * 4));
  const second = rgbOf(PAL.L).split(',').map(Number),
    hz = airHorizon(lay.W, PH) / q,
    T = now / 1000,
    warm = 0.34 + 0.5 * A.e + 0.16 * Math.min(1, (G.combo || 0) / 50);
  g.clearRect(0, 0, w, h);
  g.globalCompositeOperation = 'lighter';
  const cols = lv === 'full' ? 2 : 3;
  for (let r = 0; r < 2; r++) {
    const rgb = r === 1 ? A.rgb.map((v, i) => v * 0.55 + second[i] * 0.45) : A.rgb,
      sp = airStrip(rgb);
    for (let x = 0; x < w; x += cols) {
      const u = x / w,
        n1 = Math.sin(u * (5 + r * 2.3) + T * (0.16 + r * 0.05) + r * 2.1),
        n2 = Math.sin(u * (13 + r * 5) - T * (0.31 - r * 0.06) + r),
        n3 = Math.sin(u * 31 + T * 0.7 + r * 4 + n1 * 2),
        a = Math.max(0, 0.42 + 0.34 * n1 + 0.2 * n2 + 0.09 * n3) * warm;
      if (a < 0.02) continue;
      const foot = hz * (0.66 + r * 0.1 + 0.1 * n1 + 0.05 * n2),
        tall = hz * (0.42 + 0.16 * n2 + 0.22 * A.e);
      g.globalAlpha = Math.min(0.58, a);
      g.drawImage(sp, x, foot - tall, cols, tall);
    }
  }
  /* the lake: the lights upside down, broken up by small waves */
  g.globalCompositeOperation = 'source-over';
  const deep = Math.min(h - hz, hz * 0.8);
  /* from a copy of the sky: a canvas drawn onto itself is copied whole each time on an iPad */
  if (!A.sky) A.sky = document.createElement('canvas');
  if (A.sky.width !== w || A.sky.height !== h) {
    A.sky.width = w;
    A.sky.height = h;
  }
  const sk = A.sky.getContext('2d');
  sk.clearRect(0, 0, w, h);
  sk.drawImage(el, 0, 0);
  for (let y = 0; y < deep; y += 2) {
    const k = y / deep,
      from = hz - 1 - (y / deep) * hz * 0.92,
      off = Math.sin(y * 1.8 + T * 1.7) * (0.3 + 1.6 * k);
    if (from < 1) break;
    g.globalAlpha = 0.6 * (1 - k * 0.75);
    g.drawImage(A.sky, 0, from, w, 2, off, hz + y, w, 2);
  }
  /* each note he hits throws its light across the water */
  g.globalCompositeOperation = 'lighter';
  A.hits = A.hits.filter((b) => now - b.t < 1300);
  if (lv === 'full')
    for (const b of A.hits) {
      const k = (now - b.t) / 1300,
        sp = fxSprite(b.col, 'dot');
      for (let y = 1, i = 0; y < h - hz; y += 3, i++) {
        const z = y / (h - hz),
          wd = (2.5 + 7.5 * z) * (0.7 + 0.5 * k) * (0.75 + 0.25 * Math.sin(i * 2.4 + T * 5));
        g.globalAlpha = (1 - k) * 0.55 * (0.45 + 0.55 * z);
        g.drawImage(sp, b.x - wd + Math.sin(i * 1.9 + T * 3) * 0.8, hz + y - 0.8, wd * 2, 2);
      }
    }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}
/* where the shore is on this screen: the picture (1152 by 864) covers #playSky, its ridge meets the lake at 0.545 */
const airHorizon = (W, PH) => {
  const sh = PH - 74 /* the box of #playSky: 40px above the screen, 74px short of it */,
    k = Math.max(W / 1152, sh / 864);
  return -40 + (sh - 864 * k) / 2 + 864 * k * 0.545;
};

/* ---- the Journey map and the menu ---- */
const AIRS = {
  mapAir: { on: 'map', n: 90 },
  menuAir: { on: 'title', n: 46 },
};
function airFrame(now) {
  requestAnimationFrame(airFrame);
  if (game || document.hidden || now - (airFrame.t || 0) < 48) return;
  airFrame.t = now;
  for (const id in AIRS) {
    const S = AIRS[id],
      el = $(id);
    if (!$(S.on).classList.contains('on')) continue;
    if (fxLevel === 'off') {
      if (S.drawn) el.width = el.width;
      S.drawn = false;
      continue;
    }
    /* drawn at half size and stretched: it is all soft light */
    const w = window.innerWidth,
      h = window.innerHeight,
      cw = Math.ceil(w / 2),
      ch = Math.ceil(h / 2);
    if (el.width !== cw || el.height !== ch || !S.g) {
      el.width = cw;
      el.height = ch;
      S.g = el.getContext('2d');
      S.g.setTransform(0.5, 0, 0, 0.5, 0, 0);
    }
    if (!S.p) {
      const R = rng(id === 'mapAir' ? 77 : 41);
      S.p = Array.from({ length: S.n }, () => ({
        x: R(),
        y: R(),
        s: 0.5 + R() * R() * 1.6,
        a: 0.25 + 0.75 * R(),
        v: 0.4 + 1.4 * R(),
        f: R() * 7,
      }));
    }
    S.drawn = true;
    S.g.clearRect(0, 0, w, h);
    (id === 'mapAir' ? airMap : airMenu)(S, S.g, w, h, now / 1000, fxLevel === 'light');
    S.g.globalAlpha = 1;
  }
}
function airMap(S, g, w, h, T, light) {
  g.fillStyle = '#eaf0ff';
  S.p.forEach((p, i) => {
    if (light && i % 2) return;
    /* fewer and fainter towards the mountains */
    const y = p.y * p.y * 0.3;
    g.globalAlpha = p.a * (1 - y / 0.31) * (0.65 + 0.35 * Math.sin(T * p.v + p.f));
    g.fillRect(p.x * w, y * h, p.s + 1.2, p.s + 1.2);
  });
  /* mist: large soft clouds crossing the valley, each at its own pace */
  const soft = fxSprite('#8fa6e8', 'dot');
  for (let i = 0; i < (light ? 2 : 4); i++) {
    const wd = w * (0.55 + 0.12 * i),
      sp = w + wd,
      x = ((T * (7 + i * 3) + i * sp * 0.31) % sp) - wd;
    g.globalAlpha = 0.13 - i * 0.015;
    g.drawImage(soft, x, h * (0.42 + 0.085 * i), wd, h * (0.09 + 0.03 * i));
  }
  if (light) return;
  /* a shooting star every eleven seconds or so */
  const n = Math.floor(T / 11),
    k = (T % 11) / 0.9;
  if (k < 1) {
    const x = (0.25 + 0.6 * ((n * 0.618) % 1)) * w,
      y = (0.04 + 0.09 * ((n * 0.37) % 1)) * h,
      L = 90,
      dx = k * 190,
      gr = g.createLinearGradient(x + dx - L, y + (dx - L) * 0.35, x + dx, y + dx * 0.35);
    gr.addColorStop(0, 'rgba(234,240,255,0)');
    gr.addColorStop(1, 'rgba(234,240,255,1)');
    g.globalAlpha = Math.sin(Math.PI * k) * 0.8;
    g.strokeStyle = gr;
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(x + dx - L, y + (dx - L) * 0.35);
    g.lineTo(x + dx, y + dx * 0.35);
    g.stroke();
  }
}
function airMenu(S, g, w, h, T, light) {
  g.globalCompositeOperation = 'lighter';
  /* the light behind the piano breathes, slowly passing from one colour to the other */
  const b = 0.5 + 0.5 * Math.sin(T * 0.35);
  g.globalAlpha = 0.16 + 0.1 * b;
  g.drawImage(fxSprite(UI.accent2, 'dot'), w * 0.5, h * 0.02, w * 0.62, h * 0.9);
  g.globalAlpha = 0.16 - 0.08 * b;
  g.drawImage(fxSprite(UI.accent, 'dot'), w * 0.3, h * 0.12, w * 0.5, h * 0.6);
  S.p.forEach((p, i) => {
    if (light && i % 3) return;
    const x = 0.4 + 0.6 * ((((p.x + T * 0.004 * p.v) % 1) + 1) % 1),
      y = (((p.y - T * 0.007 * p.v) % 1) + 1) % 1,
      s = p.s * 3.4;
    g.globalAlpha = p.a * 0.75 * Math.sin(Math.PI * y) * (0.55 + 0.45 * Math.sin(T * p.v + p.f));
    g.drawImage(fxSprite(i % 2 ? UI.accent : UI.accent2, 'dot'), x * w - s, y * h - s, 2 * s, 2 * s);
  });
  g.globalCompositeOperation = 'source-over';
}
requestAnimationFrame(airFrame);
