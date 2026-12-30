// Journey: the results screen.
'use strict';
// ---------------- Results ----------------
function juice(good) {
  const c = $('cv');
  c.classList.remove('shake');
  void c.offsetWidth;
  c.classList.add('shake');
  if (game) game.flashT = { t: performance.now(), good };
  if (!ctx) return;
  if (good) {
    [0, 70, 150].forEach((d, i) => setTimeout(() => noise(0.5, 'bandpass', 900 + i * 500, 0.07), d));
  }
}
function stakeMiss(G) {
  const S = G.stakes;
  if (S.dead) return;
  S.meter -= 0.1;
  if (S.meter > 0) return;
  S.lives--;
  tone(40, 0.7, 0.6);
  juice(false);
  if (S.lives > 0) {
    S.meter = 0.5;
    G.call = { t: performance.now(), s: S.lives === 1 ? 'LAST LIFE' : 'LIFE LOST' };
    return;
  }
  S.dead = true;
  G.done = true;
  chime(false);
  setTimeout(() => {
    if (game === G) finish();
  }, 500);
}
const noteName = (m) =>
    ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'][m % 12] + (Math.floor(m / 12) - 1),
  FING = ['', 'thumb', 'finger 2', 'finger 3', 'finger 4', 'finger 5'];
function handCard(G, mode, tier) {
  const el = $('handCard'),
    d = G.L.arcade ? G.L.arcade.d : -1,
    ns = G.notes.filter((n) => n.pitch !== 'any');
  el.style.display = 'none';
  G.hold = false;
  if (
    mode !== 'perform' ||
    tier === 'blind' ||
    !ns.length ||
    G.L.studio ||
    (d >= 2 && save.handSkip) ||
    (navigator.webdriver && !window.__koaCard)
  )
    return; /* automated tests skip the card unless they ask for it */
  const hands = [
      ['R', 'Right hand'],
      ['L', 'Left hand'],
    ].filter((h) => ns.some((n) => n.hand === h[0])),
    lines = hands.map(([h, nm]) => {
      const hn = ns.filter((n) => n.hand === h),
        f = hn[0],
        ps = hn.map((n) => n.pitch),
        lo = Math.min(...ps),
        hi = Math.max(...ps),
        ths = [...new Set(hn.filter((n) => n.finger === 1).map((n) => n.pitch))],
        th = ths.length === 1; /* a hand that moves has its thumb in many places */
      return `<b>${nm}:</b> starts on ${noteName(f.pitch)}${f.finger ? ' with ' + (f.finger === 1 ? 'the thumb' : FING[f.finger]) : ''}. Plays from ${noteName(lo)} up to ${noteName(hi)}${th ? ', thumb on ' + noteName(ths[0]) : ''}.`;
    });
  $('hcKick').textContent =
    'BEFORE YOU START · ' +
    (G.L.title || '').toUpperCase() +
    (d >= 0 ? ' (' + DIFFSUB[d].replace('both hands · slow', 'both hands · slow speed') + ')' : '');
  $('hcText').innerHTML =
    lines.join('<br>') +
    (d >= 0 && ns.some((n) => n.finger)
      ? '<br><span style="color:var(--quiet)">The numbers on the notes are fingers, 1 for the thumb to 5 for the little finger. They are a suggestion: if another finger feels better, use it.</span>'
      : '');
  const blacks = [...new Set(ns.filter((n) => isBlack(n.pitch)).map((n) => n.pitch % 12))].map((pc) =>
    noteName(pc + 12).replace(/\d+$/, ''),
  );
  $('hcBlack').textContent = blacks.length
    ? 'Black keys in this piece: ' + blacks.join(', ') + '.'
    : 'White keys only in this piece.';
  $('hcSkip').checked = !!save.handSkip;
  el.style.display = 'flex';
  G.hold = true;
  const c = $('hcKeys'),
    W = c.clientWidth || 700,
    H = 150,
    dp = Math.min(2, window.devicePixelRatio || 1);
  c.width = W * dp;
  c.height = H * dp;
  const x = c.getContext('2d');
  x.scale(dp, dp);
  let lo = Math.min(...ns.map((n) => n.pitch)) - 2,
    hi = Math.max(...ns.map((n) => n.pitch)) + 2;
  while (isBlack(lo)) lo--;
  while (isBlack(hi)) hi++;
  const wk = [];
  for (let m = lo; m <= hi; m++) if (!isBlack(m)) wk.push(m);
  const w = W / wk.length,
    use = {};
  for (const n of ns) {
    const u = use[n.pitch] || (use[n.pitch] = { h: n.hand, f: n.finger || 0 });
    if (u.f !== (n.finger || 0)) u.f = 0;
  }
  const first = {};
  hands.forEach(([h]) => {
    const f = ns.find((n) => n.hand === h);
    first[f.pitch] = 1;
    use[f.pitch].f = f.finger || 0; /* where the hand starts is always numbered */
  });
  const colOf = (u) => (u.h === 'L' ? G.pal[1] : G.pal[0]);
  wk.forEach((m, i) => {
    const u = use[m];
    x.fillStyle = u ? (u.h === 'L' ? '#ddd3ff' : '#c4f9ff') : '#f1efff';
    x.strokeStyle = UI.track;
    x.fillRect(i * w + 1, 0, w - 2, H);
    x.strokeRect(i * w + 1, 0, w - 2, H);
    if (w >= 15) {
      x.fillStyle = m === 60 ? '#b8860b' : '#5a548a';
      x.font = `700 ${w < 24 ? 9 : 11}px sans-serif`;
      x.textAlign = 'center';
      x.fillText(noteName(m), i * w + w / 2, H - 8);
    }
    if (u && w >= 12) {
      const r = Math.min(13, w * 0.36);
      x.fillStyle = colOf(u);
      x.beginPath();
      x.arc(i * w + w / 2, H - 42, r, 0, 2 * Math.PI);
      x.fill();
      if (first[m]) {
        x.strokeStyle = UI.gold;
        x.lineWidth = 3;
        x.stroke();
        x.lineWidth = 1;
      }
      if (u.f) {
        x.fillStyle = UI.bg;
        x.font = `800 ${Math.round(r * 1.15)}px sans-serif`;
        x.fillText(u.f, i * w + w / 2, H - 42 + r * 0.4);
      }
    }
  });
  for (let m = lo; m <= hi; m++)
    if (isBlack(m)) {
      const i = wk.indexOf(m - 1),
        u = use[m];
      x.fillStyle = u ? (u.h === 'L' ? G.pal[1] : G.pal[2]) : '#17122e';
      x.fillRect((i + 1) * w - w * 0.3, 0, w * 0.6, H * 0.58);
      if (u && u.f && w >= 12) {
        x.fillStyle = UI.bg;
        x.font = `800 ${Math.round(Math.min(13, w * 0.4))}px sans-serif`;
        x.textAlign = 'center';
        x.fillText(u.f, (i + 1) * w, H * 0.46);
      }
    }
}
$('hcGo').onclick = () => {
  save.handSkip = $('hcSkip').checked;
  prefSet('handSkip');
  persist();
  $('handCard').style.display = 'none';
  if (game) {
    game.hold = false;
    game.last = performance.now();
  }
};
{
  const lab = () => {
    $('btnSheet').className = 'pBtn' + (save.sheet === true ? ' on' : '');
    $('btnSheet').setAttribute('aria-label', 'Sheet music: ' + (save.sheet === true ? 'on' : 'off'));
  };
  lab();
  $('btnSheet').onclick = () => {
    save.sheet = save.sheet !== true;
    prefSet('sheet');
    persist();
    lab();
    if (game) game.sc = null;
  };
}
/* ---- the results screens' four panels (design/screens/results.html) ---- */
function timingCell(G) {
  const T = G.tm;
  if (!T || !T.n) return ['Timing', '—', mic ? 'not measured with the microphone' : 'no notes were timed'];
  const avg = T.s / T.n,
    sd = Math.sqrt(Math.max(0, T.q / T.n - avg * avg));
  return [
    'Timing',
    Math.abs(avg) < 8 ? 'on the beat' : Math.round(Math.abs(avg)) + ' ms ' + (avg > 0 ? 'late' : 'early'),
    'on average; ' + (sd < 30 ? 'steady' : sd < 55 ? 'a little uneven' : 'uneven'),
  ];
}
function exprCell(G) {
  const e = G.ex || {},
    P = [];
  if (e.pedN) P.push([e.pedOk + ' of ' + e.pedN, 'pedal changes caught']);
  if (e.holdN) P.push([e.holdOk + ' of ' + e.holdN, 'long notes held']);
  if (e.touchN) P.push([e.touchOk + ' of ' + e.touchN, 'notes at the marked loudness']);
  if (!P.length) return ['Expression', '—', 'nothing to judge in this run'];
  return [
    'Expression',
    P[0][0],
    P[0][1] +
      P.slice(1)
        .map((p) => ' · ' + p[0] + ' ' + p[1])
        .join(''),
  ];
}
const cellsHtml = (cells) =>
  cells
    .filter(Boolean)
    .map(
      (c) =>
        `<div class="rCell"><span class="rLab">${c[0]}</span><span class="rVal${c[3] ? ' gold' : ''}"${c[4] ? ' id="' + c[4] + '"' : ''}>${c[1]}</span><span class="rSub">${c[2] || ''}</span></div>`,
    )
    .join('');
/* the Journey's results start from this: the piece, the kind of run, and the two panels every run has */
function resBase(G) {
  $('resTitle').textContent = String(G.L.title || '').replace(/^(BOSS|HEROIC|SONG) · /, '');
  $('resSub').textContent = $('hudTag').textContent || (G.mode === 'wait' ? 'practice' : 'full speed');
  $('resPct').textContent = '';
  $('resCells').innerHTML = cellsHtml([timingCell(G), exprCell(G)]);
}
function resExtra(G, o) {
  {
    const old = document.querySelector('#results .lagOffer');
    if (old) old.remove();
    const h = lagOffer(G);
    if (h) $('resCoach').insertAdjacentHTML('afterend', h);
  }
  $('resPct').textContent = o.pct == null ? '' : Math.round(o.pct * 100) + '%';
  $('resCells').innerHTML = cellsHtml([
    o.notes ? ['Notes', o.notes[0] + ' of ' + o.notes[1], 'best run of ' + G.best + ' in a row'] : null,
    timingCell(G),
    exprCell(G),
    o.gain != null ? ['Earned', '+' + o.gain + ' XP', wallet().toLocaleString() + ' to spend', 1] : null,
  ]);
}
function journeyHud(G) {
  /* the same top bar as the Arcade, fed with Journey numbers */ const hit = G.notes.filter(
      (n) => n.state === 1 || n.state === 2,
    ).length,
    miss = G.notes.filter((n) => n.state === 3).length,
    total = G.notes.length || 1,
    acc = hit + miss ? hit / (hit + miss) : 1,
    S = G.stakes,
    boss = !!G.bossy;
  $('arcHud').style.display = 'flex';
  $('arcScore').textContent = hit + ' / ' + total;
  $('arcGhost').textContent = S
    ? '♥'.repeat(S.lives) + '♡'.repeat(3 - S.lives)
    : G.mode === 'listen'
      ? 'listening'
      : '';
  $('arcGhost').style.color = UI.bad;
  $('arcCap0').textContent = 'NOTES';
  $('arcNdlCap').textContent = S ? 'NERVE' : 'ACCURACY';
  {
    const v = Math.max(0, Math.min(1, S ? S.meter : acc)),
      c = $('arcCrowd');
    c.style.width = Math.round(v * 100) + '%';
    c.style.background = v < 0.25 ? UI.bad : v < 0.5 ? UI.gold : '';
  }
  /* the second bar is only for the boss, whose health it shows; the piece's progress is in the other panel */
  $('arcOdRow').style.display = boss ? '' : 'none';
  $('arcMidCap').textContent = 'THE SILENCE';
  $('arcPower').style.width = Math.round(100 * (1 - hit / total)) + '%';
  $('arcPower').style.background = boss ? UI.accent2 : '';
  $('arcPower').style.boxShadow = 'none';
  const P = G.L.pass || {},
    st =
      hit + miss === 0 ? 0 : acc >= (P.stars3 || 0.9) ? 3 : acc >= (P.stars2 || 0.7) ? 2 : acc >= 0.4 ? 1 : 0,
    mc = [UI.soft, UI.gold, UI.warn, UI.accent2][st];
  $('arcMult').textContent = '★' + st;
  $('arcMult').style.color = mc;
  $('arcStreakN').textContent = G.combo;
  return G.call && performance.now() - G.call.t < 1500 ? G.call.s : '';
}
/* the calendar day n days before a YYYY-MM-DD day (counted on the calendar, so a clock change cannot skip one) */
function dayBefore(day, n) {
  const d = new Date(day + 'T12:00:00');
  d.setDate(d.getDate() - n);
  return d.toLocaleDateString('en-CA');
}
/* the streak as it stands on a day: the stored count belongs to the last day he played, so it only still holds if
   that was today or yesterday, or the day before that with the week's one free miss unused. Otherwise it is 0.
   Every screen shows this, never the stored count, which is only put right at the next finished run. */
function streakNow(day) {
  const s = save.streak || {},
    d = day || new Date().toLocaleDateString('en-CA');
  if (!s.last || !s.count) return 0;
  if (s.last >= dayBefore(d, 1)) return s.count;
  return s.last === dayBefore(d, 2) && (!s.grace || s.grace <= dayBefore(d, 7)) ? s.count : 0;
}
function touchStreak() {
  const d = new Date().toLocaleDateString('en-CA');
  if (save.streak.last === d) return;
  const n = streakNow(d);
  /* two days ago and still alive: the free miss is what kept it */
  if (n && save.streak.last === dayBefore(d, 2)) save.streak.grace = d;
  save.streak.count = n + 1;
  save.streak.last = d;
}
let lastReps = 'wait';
