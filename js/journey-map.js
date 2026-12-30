// Journey: loading the pieces, the map (a glowing path over the valley picture), and Settings.
'use strict';
// ---------------- Lessons ----------------
let index = null;
const lessons = {};
async function loadLessons() {
  if (window.KOA_BUNDLE) {
    index = window.KOA_BUNDLE.index;
    Object.assign(lessons, window.KOA_BUNDLE.lessons);
    $('btnTest').style.display = 'none';
    songStops();
    return;
  }
  index = await (await fetch('lessons/index.json')).json();
  await Promise.all(
    index.regions
      .flatMap((r) => r.lessons)
      .map(async (id) => {
        lessons[id] = await (await fetch('lessons/' + id + '.json')).json();
      }),
  );
  songStops();
}
/* ---- stops made from his own file (the world's final boss) ----
   The repo holds only the stop's frame; the notes come from his file on this device, sixteen bars from the first
   bar that has notes, and the notes about the stop are worked out from what is found. Without the file the stop
   stays shut and says how to open it. */
const POS = [
  ['C', 60],
  ['G', 67],
  ['F', 65],
]; /* the three five-finger positions World 1 teaches, right hand, by their thumb note */
function songStops() {
  for (const id in lessons) {
    const L = lessons[id],
      F = L.fromSong;
    if (!F) continue;
    const all = ARC.filter((s) => s.mine && myKey(s) === F.slot),
      s = all[all.length - 1];
    if (!L._frame) L._frame = { intro: L.intro, theory: L.theory, tempo: L.tempo };
    if (!s) {
      Object.assign(L, {
        notes: [],
        needFile: true,
        songId: '',
        intro: 'Bring in your All of Me file in the Arcade to open this stop.',
        theory: [],
      });
      continue;
    }
    const hi = s.levels[2],
      bar = s.timeSig[0],
      first = Math.min(...hi.notes.map((n) => n.start)),
      b0 = Math.floor(first / bar + 1e-6),
      t0 = b0 * bar,
      t1 = t0 + F.bars * bar,
      notes = hi.notes
        .filter(
          (n) => n.start >= t0 - 1e-6 && n.start < t1 - 1e-6 && (F.hand === 'both' || n.hand === F.hand),
        )
        .map((n) => ({
          pitch: n.pitch,
          start: n.start - t0,
          len: Math.min(n.len, t1 - n.start),
          hand: n.hand,
          finger: 0,
          vel: n.vel,
        }));
    const R = notes.filter((n) => n.hand === 'R').map((n) => n.pitch),
      Lh = notes.filter((n) => n.hand === 'L').map((n) => n.pitch),
      nmK = (m) => (FLAT_KEYS.includes(s.key) ? NAMESF : NAMES)[m % 12] + (Math.floor(m / 12) - 1),
      /* how many right-hand notes are notes of each five-finger position World 1 teaches (by note name, any octave) */
      fit = POS.map(([k, th]) => {
        /* the same shape from each thumb note: C D E F G, G A B C D, F G A B-flat C */
        const set = [0, 2, 4, 5, 7].map((x) => (th + x) % 12);
        return [k, R.filter((p) => set.includes(p % 12)).length];
      }).sort((a, b) => b[1] - a[1]),
      sig = {
        C: 'no sharps or flats',
        G: 'one sharp, F sharp',
        D: 'two sharps',
        A: 'three sharps',
        E: 'four sharps',
        F: 'one flat, B flat',
        Bb: 'two flats',
        Eb: 'three flats',
        Ab: 'four flats',
        Db: 'five flats',
      }[s.key],
      theory = [];
    if (sig)
      theory.push({
        q: 'Key of ' + s.key.replace('b', ' flat').replace('#', ' sharp'),
        a: `Your file is written in ${s.key.replace('b', ' flat').replace('#', ' sharp')}: ${sig}. ${s.key === 'G' ? 'G is the second hand position you learned in World 1: the F sharp is the black key just right of F.' : 'That is the home note the song keeps returning to.'}`,
      });
    if (R.length)
      theory.push({
        q: 'Where your right hand sits',
        a: `The tune runs from ${nmK(Math.min(...R))} to ${nmK(Math.max(...R))}, ${R.length} notes in these ${F.bars} bars. ${fit[0][1]} of them fall under the ${fit[0][0]} position from World 1; the rest need the hand to move, which is what the three-homes stop practised.`,
      });
    if (Lh.length)
      theory.push({
        q: 'The left hand',
        a: `It plays ${Lh.length} notes, from ${nmK(Math.min(...Lh))} to ${nmK(Math.max(...Lh))}. Learn the right hand first (the stop before this one), then add the left with the slow run.`,
      });
    Object.assign(L, {
      notes,
      needFile: false,
      songId: s.id,
      key: s.key,
      timeSig: s.timeSig,
      tempo: hi.tempo,
      pedal:
        F.hand === 'both'
          ? (hi.pedal || [])
              .filter((p) => p[0] >= t0 && p[0] < t1)
              .map((p) => [p[0] - t0, Math.min(p[1], t1) - t0])
          : [],
      intro:
        L._frame.intro +
        ` Bars ${b0 + 1} to ${b0 + F.bars}${F.hand === 'R' ? ', the melody' : ''}, at ${hi.tempo} beats a minute.`,
      theory,
    });
  }
}
const order = () => index.regions.flatMap((r) => r.lessons);
const rec = (id) => save.lessons[id] || {};
const starsOf = (id) => rec(id).stars || 0;
const bossId = () => order().find((id) => lessons[id].boss);
const unlocked = (id) => {
  const l = lessons[id],
    o = order(),
    i = o.indexOf(id),
    bossDown = starsOf(bossId()) >= 1;
  if (l.boss) return true;
  if (l.heroic) return bossDown;
  if (l.fromSong && l.needFile) return false;
  if (l.final)
    /* the final boss: every stop before it cleared, except the optional heroic and Für Elise ones */
    return o.slice(0, i).every((x) => starsOf(x) >= 1 || optional(x));
  return i === 0 || bossDown || starsOf(o[i - 1]) >= 1;
};
/* optional stops (the heroic run, Für Elise): open, but the road leads past them to the world's final boss */
const optional = (id) =>
  lessons[id].heroic || (lessons[id].advanced && !lessons[id].fromSong && !lessons[id].final);
const frontier = () => {
  const o = order();
  return (
    o.find((id) => unlocked(id) && starsOf(id) < 1 && !lessons[id].boss && !optional(id)) ||
    o.find((id) => unlocked(id) && starsOf(id) < 1 && !lessons[id].boss) ||
    o.find((id) => starsOf(id) < 1) ||
    o[o.length - 1]
  );
};

// ---------------- The Journey map ----------------
/* Copied from design/screens/journey.html and the "Journey map" entry in design/DESIGN.md. Each stop is a small
   town on a road that winds into the distance. Towns not reached are dark silhouettes; a town lights up when its
   stop is cleared and stays lit; the current stop's town is larger and violet. Everything is drawn in the
   design's 1112 by 834 frame and the whole frame is scaled to fit the screen. */
const MAP_W = 1112,
  MAP_H = 834;
/* the road: one smooth curve from the foreground (d = 0) to the horizon (d = 1). Its shape was found by a search
   over a few thousand curves for one where fifteen stops fit with no town, number or panel touching another,
   whichever stop is the current (larger) one. test-fast checks that this stays true. */
const roadAt = (d) => [
    617 - 11 * d + (343.8 - 19.4 * d) * Math.sin(3.57 * Math.PI * Math.pow(d, 1.044) - 0.182),
    789.8 - 458.1 * (1 - Math.pow(1 - d, 1.584)),
  ],
  roadScale = (d) => 1 - 0.536 * d /* everything shrinks with distance */,
  /* where stop i of n sits: evenly along the road as the eye sees it, so far stops stand closer together */
  roadStops = (n) => {
    const M = 600,
      L = [0];
    let a = roadAt(0);
    for (let i = 1; i <= M; i++) {
      const b = roadAt(i / M);
      L.push(L[i - 1] + Math.hypot(b[0] - a[0], (b[1] - a[1]) * 1.6) / roadScale((i - 0.5) / M));
      a = b;
    }
    let j = 0;
    return Array.from({ length: n }, (_, i) => {
      if (n < 2) return 0;
      while (j < M && L[j] < (L[M] * i) / (n - 1) - 1e-9) j++;
      return j / M;
    });
  },
  /* how wide a town is drawn: the current one larger, a boss's a little taller */
  townW = (d, isCur) => (isCur ? 131 : 122) * roadScale(d),
  roadPath = (d0, d1) => {
    let s = '';
    for (let j = 0; j <= 14; j++) {
      const p = roadAt(d0 + ((d1 - d0) * j) / 14);
      s += (j ? ' L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1);
    }
    return s;
  };
/* One town, in a 160 by 130 box with the ground along the bottom: a back row of plain blocks, a front row of
   five buildings (six, with a clock tower, for a boss stop and the last stop) chosen from house, block, tower
   and hall, two street lamps and two trees. It is drawn from a seed that is the stop's number, and the same
   random numbers are used whatever its state, so a town is the same town dark, lit or current.
   state: 'dark' (not reached), 'lit' (done, cyan), 'cur' (current, violet). wait: seconds before its windows
   start to come on, when it is lighting up as a moment. */
function townSvg(k, state, big, wait) {
  const R = rng(1000 + k * 7919),
    r = (a, b) => a + (b - a) * R(),
    lit = state !== 'dark',
    acc = state === 'cur' ? UI.accent2 : UI.accent,
    F = lit ? `url(#tf${k})` : '#070916',
    B = lit ? `url(#tb${k})` : '#05060f',
    S = lit ? acc : 'rgba(160,170,230,0.30)',
    so = lit ? 0.95 : 1,
    fs = `fill="${F}" stroke="${S}" stroke-opacity="${so}" stroke-width="0.9" stroke-linejoin="round"`,
    f1 = (v) => v.toFixed(1),
    dly = () => ((wait || 0) + R()).toFixed(2);
  let out = '',
    tip = { x: 80, y: 130 };
  const glow = (el) => {
      /* anything that shines: only on a lit town, and able to come on late */
      const d = dly();
      if (lit) out += el.replace('/>', ` class="tw" style="animation-delay:${d}s"/>`);
    },
    win = (x, y, w, h, p) => {
      const on = R() < p,
        c = R(),
        o = (0.72 + 0.28 * R()).toFixed(2),
        col = c < 0.55 ? '#f4fbff' : c < 0.8 ? acc : '#cbbcff';
      if (on)
        glow(
          `<rect x="${f1(x)}" y="${f1(y)}" width="${w}" height="${h}" rx="0.4" fill="${col}" opacity="${o}"/>`,
        );
      else dly();
    },
    door = (cx, top, rr, o) => {
      const d = `M${f1(cx - rr)} 130 V${f1(top)} a${rr} ${rr} 0 0 1 ${f1(2 * rr)} 0 V130 Z`;
      if (lit) glow(`<path d="${d}" fill="#ffe9b0" opacity="${o}"/>`);
      else {
        dly();
        out += `<path d="${d}" fill="#04050c" opacity="1"/>`;
      }
    },
    top = (x, y) => {
      if (y < tip.y) tip = { x, y };
    };
  /* the back row */
  for (let x = 10, j = 0; j < 7 && x < 138; j++) {
    const w = r(12, 20),
      h = r(24, 42),
      y = 130 - h,
      cols = w > 15.5 ? 2 : 1;
    out += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${B}" stroke="${S}" stroke-opacity="${lit ? 0.35 : 0.5}" stroke-width="0.6"/>`;
    for (let yy = y + 4; yy < 123; yy += 8.5)
      for (let c = 0; c < cols; c++)
        win(cols === 2 ? x + 3.1 + c * (w - 9.6) : x + w / 2 - 1.7, yy, 3.4, 5.3, 0.36);
    x += w + r(2, 5);
  }
  /* the front row: which buildings, then how wide each is so that they fill the box */
  const kinds = ['hall', 'block', 'tower', 'house', ['block', 'house', 'block'][Math.floor(R() * 3)]];
  if (big) kinds.push('clock');
  for (let i = kinds.length - 1; i > 0; i--) {
    const j = Math.floor(R() * (i + 1));
    [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
  }
  const ws = kinds.map((t) =>
      t === 'hall'
        ? r(30, 34)
        : t === 'block'
          ? r(19, 22)
          : t === 'tower'
            ? r(13, 15)
            : t === 'clock'
              ? 20
              : r(19, 21.5),
    ),
    gap = 2.6,
    fit = (120.6 - gap * (kinds.length - 1)) / ws.reduce((a, b) => a + b, 0);
  let x = 19.5;
  kinds.forEach((t, bi) => {
    const w = ws[bi] * fit,
      cx = x + w / 2;
    if (t === 'house') {
      const h = r(27, 29.5),
        y = 130 - h;
      out += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" ${fs} /><path d="M${f1(x - 1.5)} ${f1(y)} L${f1(cx)} ${f1(y - 11.2)} L${f1(x + w + 1.5)} ${f1(y)} Z" ${fs} /><rect x="${f1(x + w * 0.68)}" y="${f1(y - 10.6)}" width="3.2" height="6.9" ${fs} />`;
      for (let c = 0; c < 2; c++) win(x + 3 + c * 5.3, y + 4, 3.8, 4.8, 0.85);
      door(cx, 122, 2.6, 0.95);
      top(cx, y - 11.2);
    } else if (t === 'block') {
      const h = r(44, 60),
        y = 130 - h,
        ax = x + w * 0.3,
        nc = Math.max(2, Math.floor((w - 4.4) / 4.1));
      out += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" ${fs} /><rect x="${f1(x - 1)}" y="${f1(y - 2.4)}" width="${f1(w + 2)}" height="2.4" ${fs} /><path d="M${f1(ax)} ${f1(y - 2.4)} v-9" stroke="${S}" stroke-opacity="${so}" stroke-width="0.9" stroke-linejoin="round" fill="none"/>`;
      glow(`<circle cx="${f1(ax)}" cy="${f1(y - 12)}" r="1.3" fill="#ff8fa3"/>`);
      for (let yy = y + 4; yy < 122; yy += 7)
        for (let c = 0; c < nc; c++) win(x + 3.1 + c * 4.1, yy, 2.6, 3.8, 0.72);
      top(ax, y - 11.4);
    } else if (t === 'tower') {
      const h = r(70, 84),
        y = 130 - h;
      out += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" ${fs} /><rect x="${f1(x - 1.5)}" y="${f1(y + 10)}" width="${f1(w + 3)}" height="2" ${fs} /><path d="M${f1(x)} ${f1(y)} L${f1(cx)} ${f1(y - 22)} L${f1(x + w)} ${f1(y)} Z" ${fs} />`;
      glow(`<circle cx="${f1(cx)}" cy="${f1(y - 22)}" r="2" fill="#ffffff"/>`);
      glow(`<circle cx="${f1(cx)}" cy="${f1(y - 22)}" r="5" fill="${acc}" opacity="0.45"/>`);
      for (let yy = y + 16; yy < 121; yy += 7.4)
        for (let c = 0; c < 2; c++) win(cx - 3.8 + c * 4.7, yy, 3.0, 4.2, 0.75);
      top(cx, y - 22);
    } else if (t === 'hall') {
      const h = r(28, 31),
        y = 130 - h,
        rx = (w - 12.2) / 2,
        ry = rx * 1.06;
      out += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" ${fs} /><path d="M${f1(cx - rx)} ${f1(y)} A${f1(rx)} ${f1(ry)} 0 0 1 ${f1(cx + rx)} ${f1(y)} Z" ${fs} /><path d="M${f1(cx)} ${f1(y - ry)} v-7" stroke="${S}" stroke-opacity="${so}" stroke-width="0.9" stroke-linejoin="round" fill="none"/>`;
      for (let c = -1; c <= 1; c++) door(cx + c * (w * 0.3), 119, 3.2, 0.9);
      for (let c = -1; c <= 1; c++) win(cx - 1.8 + c * 5.8, y + 4, 3.6, 3.8, 0.92);
      top(cx, y - ry - 7);
    } else {
      /* the clock tower of a boss stop or the last stop: the tallest thing in the town */
      out += `<rect x="${f1(x)}" y="26.0" width="${f1(w)}" height="104.0" ${fs} /><rect x="${f1(x - 2)}" y="50.0" width="${f1(w + 4)}" height="2.4" ${fs} /><path d="M${f1(x - 1)} 26.0 L${f1(cx)} -4.0 L${f1(x + w + 1)} 26.0 Z" ${fs} /><circle cx="${f1(cx)}" cy="38.0" r="6.4" fill="${lit ? '#f4fbff' : '#0b0d1c'}" stroke="${S}" stroke-opacity="${so}" stroke-width="0.9" stroke-linejoin="round" />`;
      if (lit)
        out += `<path d="M${f1(cx)} 38.0 v-4.4 M${f1(cx)} 38.0 h3.2" stroke="#10204a" stroke-width="1.1" stroke-linecap="round" fill="none"/>`;
      glow(`<circle cx="${f1(cx)}" cy="-4.0" r="2.4" fill="#ffffff"/>`);
      glow(`<circle cx="${f1(cx)}" cy="-4.0" r="7" fill="${acc}" opacity="0.5"/>`);
      for (let yy = 58; yy < 121; yy += 7.6)
        for (let c = 0; c < 3; c++) win(x + 3.3 + c * ((w - 9.8) / 2), yy, 3.2, 4.4, 0.75);
      top(cx, -4);
    }
    x += w + gap * fit;
  });
  /* two street lamps and two trees on the ground line */
  for (const lx of [14, 146]) {
    out += `<path d="M${lx} 130 v-15" stroke="${S}" stroke-opacity="${so}" stroke-width="0.9" fill="none"/>`;
    if (lit) {
      glow(`<circle cx="${lx}" cy="114" r="5.5" fill="#ffe9b0" opacity="0.35"/>`);
      glow(`<circle cx="${lx}" cy="114" r="1.9" fill="#fff6d8"/>`);
    } else {
      dly();
      dly();
      out += `<circle cx="${lx}" cy="114" r="1.6" fill="#0b0d1c" stroke="${S}" stroke-width="0.6"/>`;
    }
  }
  for (const tx of [26, 134])
    out += `<path d="M${tx} 130 v-8" stroke="${S}" stroke-opacity="0.6" stroke-width="0.9" fill="none"/><circle cx="${tx}" cy="118" r="5.2" fill="${lit ? '#0c1f3f' : '#060814'}" stroke="${S}" stroke-opacity="0.6" stroke-width="0.7"/>`;
  return {
    tip,
    svg:
      '<svg aria-hidden="true" width="100%" height="100%" viewBox="0 -4 160 134" preserveAspectRatio="xMidYMax meet" style="display:block;overflow:visible">' +
      (lit
        ? `<defs><linearGradient id="tf${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22327a"/><stop offset="1" stop-color="#0b1236"/></linearGradient><linearGradient id="tb${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141d4e"/><stop offset="1" stop-color="#080c26"/></linearGradient></defs>`
        : '') +
      out +
      '</svg>',
  };
}
/* the lit road in one piece, for the light that walks along it to the current stop */
const roadLong = (d) =>
  Array.from({ length: 81 }, (_, j) => {
    const p = roadAt((d * j) / 80);
    return (j ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1);
  }).join(' ');
const stopName = (L) => String(L.title || '').replace(/^(MINI-BOSS|FINAL BOSS|BOSS|HEROIC|SONG) · /, ''),
  stopTag = (L) => (L.final ? ' · final boss' : L.boss ? ' · mini-boss' : L.heroic ? ' · heroic' : ''),
  xpChip = () => {
    const rk = arcRank();
    return `<span class="xp">${wallet().toLocaleString()} XP</span><span class="sep">·</span>${rk[1]}<span class="sep">·</span>${arcStars()} ★`;
  };
/* the stops that were cleared the last time the map was drawn, so that a newly cleared one can light up as a
   moment. Kept in memory only: it is not part of the save. */
let mapSeen = null;
function mapFit() {
  const w = $('sceneWrap'),
    st = $('mapStage');
  if (!st || !w.clientWidth) return;
  const k = Math.min(w.clientWidth / MAP_W, w.clientHeight / MAP_H);
  st.style.transform = `translate(${((w.clientWidth - MAP_W * k) / 2).toFixed(1)}px,${((w.clientHeight - MAP_H * k) / 2).toFixed(1)}px) scale(${k.toFixed(4)})`;
  st.style.setProperty('--tap', (44 / k).toFixed(1) + 'px'); /* every town can be touched in a 44px square */
}
window.addEventListener('resize', mapFit);
/* World 1 is cleared when its final boss is beaten */
const worldClear = () => order().some((id) => lessons[id].final && starsOf(id) >= 1);
function renderMap() {
  songStops();
  const o = order(),
    n = o.length,
    cur = frontier(),
    L = lessons[cur],
    doneN = o.filter((id) => starsOf(id) >= 1).length,
    all = doneN >= n,
    ci = all ? n - 1 : o.indexOf(cur),
    stopsAt = roadStops(n),
    dOf = (i) => stopsAt[i],
    px = (v) => v.toFixed(1) + 'px',
    still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    fresh = mapSeen && !still ? o.filter((id) => starsOf(id) >= 1 && !mapSeen.has(id)) : [],
    moment = fresh.length > 0;
  mapSeen = new Set(o.filter((id) => starsOf(id) >= 1));
  $('mapXp').innerHTML = xpChip();
  $('mapRegLab').textContent = 'World ' + index.regions[0].id + ' of 7';
  $('mapRegion').textContent = index.regions[0].name;
  $('mapProgN').textContent = doneN;
  $('mapProgOf').textContent = 'of ' + n + ' stops';
  $('mapProgStars').textContent = o.reduce((a, id) => a + starsOf(id), 0) + ' ★';
  $('mapProgBar').style.width = Math.round((100 * doneN) / n) + '%';
  /* the road: behind the current stop it is lit, ahead of it a faint dotted line */
  let road = '';
  for (let i = 0; i < n - 1; i++) {
    const p = roadPath(dOf(i), dOf(i + 1)),
      s = roadScale(dOf(i)),
      f = (v) => (v * s).toFixed(2),
      rd = `d="${p}" fill="none" stroke-linecap="round" stroke-linejoin="round"`,
      isNew = moment && fresh.includes(o[i]) && i < ci;
    if (i >= ci || isNew)
      road += `<path ${rd} stroke="#8f9bd8" stroke-width="${f(20)}" opacity="0.10" filter="url(#jb2)"/><path ${rd} stroke="#aab2d6" stroke-width="${f(2.25)}" stroke-dasharray="${f(2)} ${f(9)}" opacity="0.7"/>`;
    if (i < ci)
      road += `<g${isNew ? ' class="rdNew"' : ''}><path ${rd} pathLength="1" stroke="${UI.accent2}" stroke-width="${f(34)}" opacity="0.22" filter="url(#jb1)"/><path ${rd} pathLength="1" stroke="${UI.accent}" stroke-width="${f(12)}" opacity="0.55" filter="url(#jb2)"/><path ${rd} pathLength="1" stroke="#eafaff" stroke-width="${f(3.2)}"/></g>`;
  }
  let h =
    `<svg id="scene" aria-hidden="true" width="${MAP_W}" height="${MAP_H}" viewBox="0 0 ${MAP_W} ${MAP_H}"><defs><filter id="jb1" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter><filter id="jb2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter></defs>${road}${ci > 0 && !still && fxLevel !== 'off' ? `<circle class="rdLight" r="4" fill="#fff"><animateMotion dur="${(2 + ci * 1.3).toFixed(1)}s" repeatCount="indefinite" path="${roadLong(dOf(ci))}"/></circle>` : ''}</svg>` +
    '<div class="mapMist a" aria-hidden="true"></div><div class="mapMist b" aria-hidden="true"></div>';
  /* the towns, the farthest first so that nearer ones sit in front */
  for (let i = n - 1; i >= 0; i--) {
    const id = o[i],
      l = lessons[id],
      st = starsOf(id),
      open = unlocked(id),
      isCur = !all && id === cur,
      state = isCur ? 'cur' : st >= 1 ? 'lit' : 'dark',
      d = dOf(i),
      s = roadScale(d),
      [x, y] = roadAt(d),
      w = townW(d, isCur),
      th = (w * 134) / 160,
      acc = isCur ? UI.accent2 : UI.accent,
      isNew = moment && (isCur || fresh.includes(id)),
      wait = isNew ? (isCur ? 2 : 0) : null,
      T = townSvg(i + 1, state, l.boss || i === n - 1, wait),
      nm = hesc(stopName(l)),
      fade = isNew ? ` mapIn" style="animation-delay:${wait}s;` : '" style="',
      ell = (cls, ew, eh, extra) =>
        `<div aria-hidden="true" class="${cls}${fade}left:${px(x - ew / 2)};top:${px(y - eh / 2)};width:${px(ew)};height:${px(eh)};${extra}"></div>`;
    if (state === 'dark') h += ell('tSh', 1.25 * w, 0.25 * w, '');
    else {
      h += ell(
        'tPool',
        (isCur ? 1.5 : 1.25) * w,
        (isCur ? 0.3 : 0.25) * w,
        `background:radial-gradient(closest-side,${acc}cc 0%,${acc}40 55%,transparent 100%)`,
      );
      h += `<div aria-hidden="true" class="tHalo${fade}left:${px(x - 0.7 * w)};top:${px(y + 4 - 0.92 * w)};width:${px(1.4 * w)};height:${px(0.92 * w)};background:radial-gradient(closest-side,${acc}40 0%,transparent 100%);filter:blur(${isCur ? 4 : 5}px)"></div>`;
    }
    if (isCur) {
      const k = w / 160,
        bx = x - w / 2 + T.tip.x * k,
        by = y - th + (T.tip.y + 4) * k;
      h +=
        ell('tRing', 2.25 * w, 0.45 * w, 'border-color:rgba(183,155,255,0.6)') +
        ell('tRing', 3.3 * w, 0.66 * w, 'border-color:rgba(183,155,255,0.28)');
      h += `<div aria-hidden="true" class="tBeam${fade}left:${px(bx - 0.036 * w)};top:${px(by + 5 - 1.05 * w)};width:${px(0.072 * w)};height:${px(1.05 * w)}"></div>`;
    }
    h += `<button class="mTown nodeG ${st >= 1 ? 'done' : isCur ? 'cur' : open ? 'open' : 'lock'}${isNew ? ' mapNew' : ''}" data-id="${id}" ${open ? '' : 'disabled'} aria-label="Stop ${i + 1}: ${nm}${st ? ', ' + st + ' of 3 stars' : open ? '' : ', not reached yet'}" title="${nm}${st ? ' ' + '★'.repeat(st) : ''}" style="left:${px(x - w / 2)};top:${px(y - th)};width:${px(w)};height:${px(th)};filter:${state === 'dark' ? 'none' : `drop-shadow(0 0 ${(10 * s).toFixed(1)}px ${acc})`}${isNew ? `;animation-delay:${wait}s` : ''}">${T.svg}${isNew ? `<span class="tOld" style="animation-delay:${wait}s">${townSvg(i + 1, 'dark', l.boss || i === n - 1).svg}</span>` : ''}</button>`;
    {
      const bh = Math.round(5 + 17 * s),
        pill = `min-width:${bh + 2}px;height:${bh}px;padding:0 ${s > 0.85 ? 5 : 4}px;font-size:${Math.round(5 + 7 * s)}px`;
      if (state !== 'dark')
        h += `<div class="tBadge${fade}left:${px(x - 60)};top:${px(y + 12)}"><span style="${pill};background:${acc}">${i + 1}</span>${
          st >= 1
            ? `<span role="img" aria-label="${st} of 3 stars" class="tStars">${[0, 1, 2].map((j) => `<svg aria-hidden="true" width="${s > 0.85 ? 9 : 8}" height="${s > 0.85 ? 9 : 8}" viewBox="0 0 12 12"><path d="${STAR_PATH}" fill="${j < st ? UI.accent : 'rgba(160,170,230,0.22)'}"/></svg>`).join('')}</span>`
            : ''
        }</div>`;
      else if (open)
        /* a town not yet lit that he may still enter (the boss is always open): its number in an outline */
        h += `<div class="tBadge" style="left:${px(x - 60)};top:${px(y + 12)}"><span class="tOpen" style="${pill}">${i + 1}</span></div>`;
    }
    if (isCur) {
      /* beside its own number, so it cannot be read as another town's label */
      const flip = x + 190 > MAP_W - 20;
      h += `<div class="tCard${fade}${flip ? `right:${px(MAP_W - x + 24)}` : `left:${px(x + 24)}`};top:${px(y + 8)}">You are here${stopTag(l)}</div>`;
    }
  }
  $('sceneWrap').innerHTML = `<div id="mapStage"${moment ? ' class="moment"' : ''}>${h}</div>`;
  document.querySelectorAll('#sceneWrap .mTown').forEach((b) => {
    b.onclick = () => {
      if (unlocked(b.dataset.id)) openIntro(b.dataset.id);
    };
  });
  {
    const S = stepState(cur),
      r = rec(cur),
      i = o.indexOf(cur);
    $('mapCurLab').textContent = worldClear()
      ? 'World 1 clear · World 2 is next'
      : 'Current stop · ' + (i + 1) + stopTag(L);
    $('mapCurT').textContent = stopName(L);
    $('mapCurS').innerHTML =
      (S.has[0] ? `<span class="${S.done[0] ? 'ok' : ''}">Learn${S.done[0] ? ' ✓' : ''}</span>` : '') +
      (S.has[1] ? `<span class="${S.done[1] ? 'ok' : ''}">Feel${S.done[1] ? ' ✓' : ''}</span>` : '') +
      `<span class="${r.stars ? 'ok' : ''}">Play: ${r.stars ? '★'.repeat(r.stars) + '☆'.repeat(3 - r.stars) : 'not yet'}</span>`;
    $('mapGo').onclick = () => openIntro(cur);
    const nx = o.find((id, j) => j > i && starsOf(id) < 1);
    $('mapNextLine').textContent = nx ? 'Next: ' + stopName(lessons[nx]) : '';
  }
  {
    const open = starsOf(bossId()) >= 1 && !!trialBase(),
      tr = rec('trial-r1');
    $('btnTrial').style.display = open ? '' : 'none';
    $('btnTrial').textContent = 'Reading trial (optional)' + (tr.stars ? ' ' + '★'.repeat(tr.stars) : '');
  }
  mapColour();
  show('map');
  mapFit();
  window.scrollTo(0, 0);
}
$('btnMenu').onclick = () => show('title');

// ---------------- Settings ----------------
/* Copied from design/screens/settings.html. Everything that used to sit beside the Journey map lives here:
   the keyboard's state, microphone, drum beat, sheet music, the game's own piano on his keys, cloud save and
   backup, reset, and the connection test. The design's piano volume is not here: the game has no such setting. */
let setFrom = 'title';
const swSet = (id, on) => {
  const b = $(id);
  b.classList.toggle('on', !!on);
  b.setAttribute('aria-checked', on ? 'true' : 'false');
};
function renderSettings() {
  chipIn();
  themesDraw();
  $('setKb').textContent = midiName ? 'Connected' : mic ? 'Microphone' : 'Not connected';
  $('setKb').className = midiName ? 'ok' : '';
  swSet('btnMic', !!mic);
  swSet('btnBeat', save.beat);
  swSet('setSheet', save.sheet === true);
  $('btnSound').textContent = 'Game piano on my keys: ' + save.echo;
  beatLbl();
  document
    .querySelectorAll('#setFx [data-fx]')
    .forEach((b) => b.setAttribute('aria-pressed', b.dataset.fx === fxLevel));
  $('btnCloud').textContent = 'Cloud save: ' + (cloud ? 'on' : 'off');
  $('setCloudS').textContent = !cloud
    ? 'Saved on this device only. Cloud save keeps your progress and your songs in your own private save.'
    : saveStatus().t.replace(/([^…])$/, '$1.') +
      ' ' +
      (songsPend()
        ? songsPend() + ' of your own songs waiting to be backed up.'
        : mySongs.length
          ? 'Your ' +
            mySongs.length +
            ' own song' +
            (mySongs.length === 1 ? ' is' : 's are') +
            ' in your private save too.'
          : '');
  $('btnTest').style.display = window.KOA_BUNDLE ? 'none' : '';
  $('setLagS').textContent = keyLag.ms
    ? 'Adjusted by ' +
      Math.abs(keyLag.ms) +
      ' ms on this device, because your notes kept landing ' +
      (keyLag.ms > 0 ? 'late' : 'early') +
      ' by the same amount: that is usually the screen and the cable.'
    : 'Not adjusted. After a few runs, if every note lands early or late by the same amount, the game offers to correct for this device.';
  $('btnLag').style.display = keyLag.ms ? '' : 'none';
  $('setSndS').textContent =
    (sndLag ? (sndLag > 0 ? '+' : '−') + Math.abs(sndLag) + ' ms. ' : '') +
    'If lights come before the sound, press Test and then + until the dot and the tick land together.';
}
function openSettings(from) {
  setFrom = from || 'title';
  renderSettings();
  show('settings');
  window.scrollTo(0, 0);
}
$('setBack').onclick = () => {
  if (setFrom === 'map' && index) renderMap();
  else show('title');
};
$('btnMenuSet').onclick = () => openSettings('title');
/* the sound delay: a dot and a tick, sixteen times, to line up by ear and eye while it runs */
let sndT = 0;
$('setSnd').onclick = (e) => {
  const b = e.target.closest('[data-snd]');
  if (!b) return;
  if (b.dataset.snd !== 'test') {
    sndLagSet(sndLag + +b.dataset.snd);
    renderSettings();
    return;
  }
  clearInterval(sndT);
  audioReady(() => {
    let i = 0,
      next = performance.now() + 500;
    sndT = setInterval(() => {
      const now = performance.now();
      if (!ctx || i >= 16 || !$('settings').classList.contains('on')) return clearInterval(sndT);
      if (next - now > 100 + outLag() * 1000) return;
      click(i % 4 === 0, false, (next - now) / 1000 - outLag());
      setTimeout(() => $('sndDot').classList.add('on'), next - now);
      setTimeout(() => $('sndDot').classList.remove('on'), next - now + 110);
      i++;
      next += 600;
    }, 15);
  });
};
$('btnLag').onclick = () => {
  keyLag.ms = 0;
  keyLag.runs = [];
  keyLagSave();
  renderSettings();
};
$('setSheet').onclick = () => {
  save.sheet = save.sheet !== true;
  prefSet('sheet');
  persist();
  $('btnSheet').className = 'pBtn' + (save.sheet === true ? ' on' : '');
  renderSettings();
};
$('btnSound').onclick = () => {
  save.echo = { auto: 'on', on: 'off', off: 'auto' }[save.echo];
  persist();
  $('btnSound').textContent = 'Game piano on my keys: ' + save.echo;
};
const beatLbl = () => {
  $('btnBeat').setAttribute('aria-label', 'Drum beat: ' + (save.beat ? 'on' : 'off'));
};
$('btnBeat').onclick = () => {
  save.beat = !save.beat;
  persist();
  beatLbl();
  renderSettings();
};
$('btnMic').onclick = async () => {
  const b = $('btnMic');
  if (mic) {
    stopMic();
    b.textContent = 'Microphone: off';
    renderSettings();
    return;
  }
  b.textContent = 'Microphone: asking…';
  const r = await startMic();
  if (r === true) {
    b.textContent = 'Microphone: on';
    if (save.beat) {
      save.beat = false;
      persist();
      beatLbl();
    }
    $('micNote').textContent =
      'The game now listens for single notes from your piano. Keep the room quiet and the phone close to the keyboard. In Perform you get a soft click for the beat (the drums stay off so the mic can hear you; with headphones on the phone you can switch Drum beat back on). The game learns the mic delay as you play, so the first notes of a Perform run are judged loosely.';
  } else {
    b.textContent = 'Microphone: off';
    $('micNote').textContent = window.KOA_BUNDLE
      ? 'The microphone is blocked inside the Claude app. Open the GitHub link in Safari to use it.'
      : r === 'NotAllowedError'
        ? 'Microphone permission was refused. Allow it for this site in Safari settings, then tap again.'
        : 'Could not start the microphone (' + r + ').';
  }
  renderSettings();
};
$('btnCloud').onclick = () => {
  const b = $('cloudBox');
  b.style.display = b.style.display === 'none' ? 'block' : 'none';
  if (cloud) $('cloudRepo').value = cloud.repo;
  cloudSay(
    cloudNote ||
      (window.KOA_BUNDLE
        ? 'Cloud save only works on the GitHub link, not inside the Claude app.'
        : cloud
          ? 'Connected.'
          : 'Not connected.'),
  );
};
$('btnCloudOn').onclick = async () => {
  const repo = $('cloudRepo')
      .value.trim()
      .replace(/^https?:\/\/github\.com\//, '')
      .replace(/\/$/, ''),
    token = $('cloudTok').value.trim() || (cloud && cloud.token) || '';
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) return cloudSay('Type the repo as yourname/reponame.');
  if (!token) return cloudSay('Paste the access token.');
  if (!cloud || cloud.repo !== repo) {
    songSha = {}; /* another repo: nothing has been agreed with it yet */
    shaStore();
  }
  cloud = { repo, token };
  cloudSha = null;
  cloudSay('Connecting…');
  if (await cloudSync()) {
    const kept = stSet(CKEY, JSON.stringify(cloud));
    $('cloudTok').value = '';
    cloudSay(
      cloudNote +
        (kept
          ? ' This device is connected.'
          : ' But this device did not store the connection, so it will be off again when the game is closed.'),
    );
    renderSettings();
    songsSync().then(() => renderSettings());
  } else {
    const why = cloudNote;
    cloud = null;
    try {
      cloud = JSON.parse(localStorage.getItem(CKEY));
    } catch (e) {}
    cloudSay(why);
  }
};
$('btnCloudNow').onclick = () => {
  if (cloud) {
    cloudSay('Syncing…');
    cloudSync();
  } else cloudSay('Connect first.');
};
$('btnCloudOff').onclick = () => {
  cloud = null;
  try {
    localStorage.removeItem(CKEY);
  } catch (e) {}
  cloudSay('Disconnected. Progress on this device is kept.');
};
$('btnTest').onclick = () => {
  location.href = 'test.html';
};
{
  let armed = 0;
  $('btnReset').onclick = () => {
    const b = $('btnReset'),
      now = Date.now();
    if (now - armed > 4000) {
      armed = now;
      b.textContent = 'Tap again to erase all progress';
      b.style.borderColor = UI.bad;
      b.style.color = UI.bad;
      setTimeout(() => {
        if (Date.now() - armed >= 4000) {
          b.textContent = 'Reset progress';
          b.style.borderColor = '';
          b.style.color = '';
        }
      }, 4100);
      return;
    }
    armed = 0;
    /* Keep the save first; without that there is no reset. The copy with the most in it keeps this place, where a
       button leads to it; a smaller one goes to the other kept copies, and an empty one is not kept. */
    let had = null;
    try {
      had = JSON.parse(localStorage.getItem('koa_save_before_reset'));
    } catch (e) {}
    const bare = (s) => !s || (!s.xp && !Object.keys(s.lessons || {}).length && !((s.arcade || {}).xp > 0)),
      worth = (s) => (bare(s) ? 0 : (s.xp || 0) + ((s.arcade || {}).xp || 0)),
      kept =
        worth(had) > worth(save)
          ? bare(save) || syncSnapKeep(JSON.stringify(save), 'reset')
          : (bare(had) || syncSnapKeep(JSON.stringify(had), 'reset')) &&
            stSet('koa_save_before_reset', JSON.stringify(save));
    if (!kept) {
      delete storeBad.koa_save_before_reset;
      $('micNote').textContent =
        'Not reset: this device has no room to keep a copy of your progress first. Make a backup, then try again.';
      return;
    }
    const keep = { micLag: save.micLag, echo: save.echo, beat: save.beat };
    save = Object.assign(blank(), keep, { resetAt: Math.max(now, resetNow()) });
    persist();
    if (cloud) cloudSync();
    b.textContent = 'Reset progress';
    b.style.borderColor = '';
    b.style.color = '';
    $('micNote').textContent =
      'Progress reset to zero' +
      (cloud ? ', on this device and in your cloud save' : '') +
      '. The old save is kept under Backup in case you want it back.';
    renderSettings();
  };
}
