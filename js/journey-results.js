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
        th = hn.find((n) => n.finger === 1);
      return `<b>${nm}:</b> starts on ${noteName(f.pitch)}${f.finger ? ' with ' + (f.finger === 1 ? 'the thumb' : FING[f.finger]) : ''}. Plays from ${noteName(lo)} up to ${noteName(hi)}${th ? ', thumb on ' + noteName(th.pitch) : ''}.`;
    });
  $('hcKick').textContent =
    'BEFORE YOU START · ' +
    (G.L.title || '').toUpperCase() +
    (d >= 0 ? ' (' + DIFFSUB[d].replace('both hands · slow', 'both hands · slow speed') + ')' : '');
  $('hcText').innerHTML = lines.join('<br>');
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
    first[ns.find((n) => n.hand === h).pitch] = 1;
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
    persist();
    lab();
    if (game) game.sc = null;
  };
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
  $('arcPower').style.background = boss ? UI.violet : '';
  $('arcPower').style.boxShadow = 'none';
  const P = G.L.pass || {},
    st =
      hit + miss === 0 ? 0 : acc >= (P.stars3 || 0.9) ? 3 : acc >= (P.stars2 || 0.7) ? 2 : acc >= 0.4 ? 1 : 0,
    mc = [UI.soft, UI.gold, UI.warn, UI.violet][st];
  $('arcMult').textContent = '★' + st;
  $('arcMult').style.color = mc;
  $('arcStreakN').textContent = G.combo;
  return G.call && performance.now() - G.call.t < 1500 ? G.call.s : '';
}
function touchStreak() {
  const today = new Date().toLocaleDateString('en-CA'),
    y = new Date(Date.now() - 864e5).toLocaleDateString('en-CA');
  const y2 = new Date(Date.now() - 2 * 864e5).toLocaleDateString('en-CA'),
    g = save.streak.grace,
    graceOk = !g || (Date.now() - new Date(g).getTime()) / 864e5 >= 7;
  if (save.streak.last !== today) {
    if (save.streak.last === y) save.streak.count++;
    else if (save.streak.last === y2 && graceOk) {
      save.streak.count++;
      save.streak.grace = today;
    } else save.streak.count = 1;
    save.streak.last = today;
  }
}
let lastReps = 'wait';
