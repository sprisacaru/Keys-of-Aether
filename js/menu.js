// Menu: the today strip, the sound notice, and the start of the game.
'use strict';
/* ---------- the menu's "today" strip, and a notice when the browser has paused the sound ---------- */
/* the list of Journey stops, for the menu's "Stop 7 of 13": read from the bundle, or fetched once (it is small);
   the pieces themselves still load only when the Journey is opened */
let menuStops = null;
{
  const take = (ix) => {
    menuStops = ix.regions.flatMap((r) => r.lessons);
    try {
      renderToday();
    } catch (e) {}
  };
  if (window.KOA_BUNDLE) setTimeout(() => take(window.KOA_BUNDLE.index), 0);
  else
    fetch('lessons/index.json')
      .then((r) => r.json())
      .then(take)
      .catch(() => {});
}
function renderToday() {
  const el = $('todayStrip');
  if (!el) return;
  const w = save.warm || {},
    had = (w.days || {})[today()] || 0,
    D = save.daily && save.daily.d === today() ? save.daily : {},
    dot = (on) => `<span class="dot${on ? ' on' : ''}" aria-hidden="true"></span>`,
    n = streakNow(),
    st = saveStatus(),
    saveState = st.k === 'ok' ? ' ok' : st.k === 'bad' || st.k === 'fail' ? ' warnc' : '';
  /* the glow says what to do next: the Warm-up until today's three drills are done, then Journey and Arcade */
  const warmDone = (had & 7) === 7;
  $('btnWarm').classList.toggle('first', !warmDone);
  $('btnStart').classList.toggle('first', warmDone);
  $('btnArcade').classList.toggle('first', warmDone);
  $('btnStudio').classList.toggle('first', warmDone);
  /* today's three warm-up drills show on the Warm-up door itself */
  $('tsWarm').innerHTML = 'Today ' + [1, 2, 4].map((b) => dot(had & b)).join('');
  {
    /* the other two doors say where he is: the next stop on the Journey, and how many songs the Arcade holds */
    const ids = menuStops,
      done = ids ? ids.filter((id) => ((save.lessons || {})[id] || {}).stars > 0).length : 0;
    $('doorJ').textContent = ids
      ? done >= ids.length
        ? 'All ' + ids.length + ' stops cleared'
        : 'Stop ' + (done + 1) + ' of ' + ids.length
      : '';
    const songs = ARC.length;
    $('doorA').textContent = songs ? songs + ' songs' : '';
  }
  el.innerHTML =
    (n ? `<span class="chip streak">${n}-day streak</span>` : '') +
    `<span class="chip" title="Today's setlist: practise, feel, arcade">Setlist ${['r', 'f', 'a'].map((k) => dot(D[k])).join('')}</span>` +
    (typeof roadAom === 'function'
      ? (() => {
          let R;
          try {
            R = roadAom();
          } catch (e) {
            return ''; /* the Journey's lessons are not loaded yet */
          }
          return R.at < R.steps.length
            ? `<button class="chip road" id="tsRoad" title="The road to All of Me">All of Me · step ${R.at + 1} of 6: ${R.steps[R.at].t.toLowerCase()}</button>`
            : '<span class="chip ok">All of Me: played and sung</span>';
        })()
      : '') +
    `<span class="chip${saveState}" id="tsSave">${st.t}</span>`;
}
$('todayStrip').onclick = (e) => {
  if (e.target.closest('#tsRoad')) openHub('title', 'card');
};
setInterval(() => {
  const c = $('audChip');
  if (c) c.style.display = audioCheck() ? 'block' : 'none';
}, 1500);
/* the notice only shows once waking the engine has failed, so a tap on it starts a new one */
$('audChip').onclick = () => {
  if (audioCheck() || !ctx) audioRebuild();
  $('audChip').style.display = 'none';
};

function finish() {
  const G = game;
  if (!G) return;
  cancelAnimationFrame(raf);
  game = null;
  if (G.endHold) {
    Object.keys(G.live || {}).forEach((m) => G.endHold(G.live[m]));
    (G.sus || []).forEach((n) => G.endHold(n));
  }
  if (G.L.studio) return G.L.studio.listen ? sudShow() : sudPlay(); /* the rounds ran out: straight on */
  if (G.L.prac) return pracFinish(G);
  if (G.L.warm) {
    warmFinish(G);
    return;
  }
  if (G.L.arcade) {
    if (G.L.arcade.loop) loopFinish(G);
    else if (G.L.arcade.d === 5) G.notes.every((n) => n.state) ? learnFinish(G) : renderArcade();
    else G.arc ? arcFinish(G) : renderArcade();
    return;
  }
  if (G.mode === 'listen') {
    openIntro(G.L.id);
    return;
  }
  const c = noteCount(G);
  moreFn = null;
  coachAfter(G, false);
  resBase(G);
  if (G.tier === 'take') return finishTake(G);
  if (G.stakes && G.stakes.dead) return finishSilence(G, c);
  const { acc, stars } = journeyAcc(G, c);
  $('btnMore').style.display = G.reps ? '' : 'none';
  $('btnNextStop').style.display = 'none';
  if (G.L.trial) return finishTrial(G, c, acc);
  if (G.reps) return finishReps(G, c, acc);
  finishStop(G, c, acc, stars);
}
/* how the notes of a finished run went: perfect, good, missed */
function noteCount(G) {
  const total = G.notes.length,
    perfect = G.notes.filter((n) => n.state === 1).length,
    good = G.notes.filter((n) => n.state === 2).length;
  return { total, perfect, good, miss: total - perfect - good };
}
/* a Journey run's accuracy and stars (0 to 3); the wait mode always gives one star */
function journeyAcc(G, c) {
  if (G.mode === 'wait') return { acc: c.total / (c.total + G.strays), stars: 1 };
  const acc = Math.max(0, (c.perfect + 0.7 * c.good) / c.total - G.strays * 0.02);
  return { acc, stars: acc >= G.L.pass.stars3 ? 3 : acc >= G.L.pass.stars2 ? 2 : acc >= 0.4 ? 1 : 0 };
}
/* "Your take" on a Feel stop: nothing is scored */
function finishTake(G) {
  save.stats.feeling = (save.stats.feeling || 0) + 1;
  touchStreak();
  persist();
  dailyMark('f');
  coachAfter(G, true);
  $('btnMore').style.display = 'none';
  $('btnNextStop').style.display = 'none';
  $('resStars').textContent = '♪';
  $('resHead').textContent = 'Your take';
  $('resBody').innerHTML =
    'Nobody was counting. Now press <b>Hear it back</b> and listen the way you listened to the two players: where does it lean, where does it rest, and is the last note an arrival?' +
    (exLine(G) ? '<br>' + exLine(G) : '');
  show('results');
}
/* help under a Journey run that did not clear the stop */
function resFail(G) {
  const el = $('resBody'),
    src = pracStop(G.L);
  el.insertAdjacentHTML('beforeend', failHtml(G));
  failWire(el, G, src, (bars) => pracStart(src, { bars, f: LOOP_F0 }));
}
/* the boss run, lost on lives */
function finishSilence(G, c) {
  const { total, perfect, good } = c;
  coachAfter(G, false);
  $('btnMore').style.display = 'none';
  $('btnNextStop').style.display = 'none';
  $('resStars').textContent = '☆☆☆';
  $('resHead').textContent = 'The Silence holds';
  $('resBody').innerHTML =
    `You ran out of lives ${Math.round(Math.max(0, Math.min(1, G.beat / G.end)) * 100)}% of the way through, with ${perfect + good} of ${total} notes landed.<br>Three lives. Misses drain the meter, hits refill it, and an empty meter costs a life. The practice runs below have no lives to lose.`;
  resFail(G);
  show('results');
}
/* the reading trial: a new piece each time, scored on its own marks */
function finishTrial(G, c, acc) {
  const { total, perfect, good, miss } = c;
  const st = acc >= 0.9 ? 3 : acc >= 0.8 ? 2 : acc >= 0.65 ? 1 : 0,
    r = save.lessons['trial-r1'] || { stars: 0, best: 0 },
    firstPass = st >= 1 && !r.stars,
    gain = Math.round(30 + 70 * acc) + (firstPass ? 100 : 0);
  r.stars = Math.max(r.stars, st);
  r.best = Math.max(r.best, Math.round(acc * 100));
  save.lessons['trial-r1'] = r;
  save.xp += gain;
  save.stats.reading = (save.stats.reading || 0) + (st ? 4 : 1);
  touchStreak();
  persist();
  dailyMark('r');
  chime(st >= 1);
  moreFn = startTrial;
  resExtra(G, { pct: acc, notes: [perfect + good, total], gain });
  $('btnMore').style.display = '';
  $('resStars').textContent = '★'.repeat(st) + '☆'.repeat(3 - st) + ' 👁';
  $('resHead').textContent = st ? 'You can read music' : 'Not yet. The page will still be there tomorrow';
  $('resBody').innerHTML =
    `Accuracy ${Math.round(acc * 100)}% on a piece that did not exist until you pressed the button, with no falling notes · ${perfect} perfect, ${good} good, ${miss} missed. +${gain} XP.<br>` +
    (st
      ? 'That was reading: eyes on the staff, hands finding the keys. Every round is a new piece, so this never becomes memory.'
      : 'Pass mark is 65%. Look one note ahead of the one you are playing, and keep going after a slip.');
  show('results');
}
/* a reps round: fresh music for practice, XP but no stars */
function finishReps(G, c, acc) {
  const { total, perfect, good, miss } = c;
  const gain = G.mode === 'wait' ? 12 : Math.round(12 + 36 * acc);
  save.xp += gain;
  save.reps = (save.reps || 0) + 1;
  G.L.skills.forEach((s) => {
    save.stats[s] = (save.stats[s] || 0) + 1;
  });
  touchStreak();
  persist();
  dailyMark('r');
  lastReps = G.mode;
  chime(true);
  resExtra(G, { pct: G.mode === 'wait' ? null : acc, notes: [perfect + good, total], gain });
  $('resStars').textContent = '∞';
  $('resHead').textContent = 'Reps round ' + save.reps + ' done';
  $('resBody').innerHTML =
    (G.mode === 'wait'
      ? `${total} fresh notes read, ${G.strays} wrong key${G.strays === 1 ? '' : 's'}.`
      : `Accuracy ${Math.round(acc * 100)}% on music you had never seen · ${perfect} perfect, ${good} good, ${miss} missed.`) +
    ` +${gain} XP.<br>Every round is new, so this is real sight-reading practice.`;
  show('results');
}
/* a Journey stop: stars, the challenge runs, XP and the next stop */
function finishStop(G, c, acc, stars) {
  const { total, perfect, good, miss } = c;
  const slow = G.tier === 'slow';
  if (slow) stars = Math.min(stars, 1);
  if (slow && acc >= 0.4 && !G.L.reps && save.lessons) {
    const r1 = save.lessons[G.L.id] || (save.lessons[G.L.id] = { stars: 0, best: 0 });
    r1.slow = true;
  }
  const r = save.lessons[G.L.id] || { stars: 0, best: 0 },
    worldNow =
      G.L.final &&
      !G.tier &&
      stars >= 1 &&
      !(r.stars >= 1) /* the world's final boss, beaten for the first time */,
    first = stars > r.stars,
    passedTier = G.tier && !slow && stars >= 2,
    newBadge = passedTier && !r[G.tier];
  const gain =
    Math.round(
      (G.mode === 'wait' ? 15 : 20 + 60 * acc) * (G.bossy ? 2 : 1) * (slow ? 0.6 : G.tier ? 1.5 : 1),
    ) +
    (first && (!G.tier || slow) ? 25 * (stars - r.stars) : 0) +
    (newBadge ? 60 : 0);
  if (!G.tier || slow) {
    r.stars = Math.max(r.stars, stars);
    if (!slow) r.best = Math.max(r.best, Math.round(acc * 100));
  }
  if (passedTier) r[G.tier] = true;
  save.lessons[G.L.id] = r;
  save.xp += gain;
  G.L.skills.forEach((s) => {
    save.stats[s] = (save.stats[s] || 0) + Math.max(1, Math.round(gain / 20));
  });
  if (G.tier === 'blind' && passedTier) save.stats.reading += 3;
  touchStreak();
  persist();
  if (G.tier === 'blind' && stars >= 1) dailyMark('r');
  chime(stars >= 2 || G.mode === 'wait');
  $('resStars').textContent =
    '★'.repeat(stars) +
    '☆'.repeat(3 - stars) +
    (passedTier ? (G.tier === 'fast' ? ' ⚡' : G.tier === 'slow' ? ' (slow)' : ' 👁') : '');
  $('resHead').textContent =
    G.mode === 'wait'
      ? 'Practice complete'
      : stars >= 2
        ? G.tier
          ? 'Challenge passed!'
          : G.L.final
            ? 'Final boss down!'
            : G.L.boss
              ? 'The Silence breaks!'
              : G.L.heroic
                ? 'Heroic clear!'
                : G.L.quest
                  ? 'Song cleared!'
                  : 'The grid lights up'
        : stars === 1
          ? slow
            ? 'Cleared at slow speed. Now full speed'
            : 'Cleared. Tighten the timing for more stars'
          : 'Not yet. Again, a little calmer';
  $('resBody').innerHTML =
    G.mode === 'wait'
      ? `${total} notes, ${G.strays} wrong key${G.strays === 1 ? '' : 's'}. +${gain} XP.<br>The next stop is open. Come back and Perform when you want more stars.`
      : `Accuracy ${Math.round(acc * 100)}% · ${perfect} perfect, ${good} good, ${miss} missed · best combo ${G.best}. +${gain} XP.` +
        (miss > 2
          ? '<br>Tip: try the slow run, and count out loud.'
          : stars >= 2 && !G.tier
            ? '<br>Want more? Try the ⚡ and 👁 challenge runs.'
            : '');
  {
    const o = order(),
      n = o[o.indexOf(G.L.id) + 1];
    $('btnNextStop').style.display = n && unlocked(n) ? '' : 'none';
  }
  if (worldNow) {
    $('resHead').textContent = 'World 1 clear!';
    $('resBody').innerHTML +=
      '<br>You played the opening of All of Me with both hands. World 2 is next on the map.';
  }
  if (exLine(G)) $('resBody').innerHTML += '<br>' + exLine(G);
  resExtra(G, { pct: G.mode === 'wait' ? null : acc, notes: [perfect + good, total], gain });
  coachAfter(G, G.mode !== 'wait');
  if (!stars && !G.tier) resFail(G);
  show('results');
}
$('btnAgain').onclick = () => {
  feelStop();
  openIntro(current.id);
};
$('btnMore').onclick = () => {
  if (moreFn) return moreFn();
  const R = makeReps(current);
  if (R) startGame(lastReps, null, R);
};
$('btnMap').onclick = () => {
  feelStop();
  renderMap(true);
};
$('btnNextStop').onclick = () => {
  feelStop();
  const o = order(),
    n = o[o.indexOf(current.id) + 1];
  if (n && unlocked(n)) openIntro(n);
  else renderMap(true);
};

['cv', 'skb'].forEach((id) => {
  const c = $(id);
  c.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  c.addEventListener('contextmenu', (e) => e.preventDefault());
});
document.addEventListener('contextmenu', (e) => {
  if (!/TEXTAREA|INPUT/.test(e.target.tagName)) e.preventDefault();
});
document.addEventListener('selectstart', (e) => {
  if (!/TEXTAREA|INPUT/.test(e.target.tagName)) e.preventDefault();
});
window.addEventListener('orientationchange', () =>
  setTimeout(() => {
    if (game) resize();
  }, 250),
);
/* an iPad only lets sound start from the end of a tap, so that is where the engine is woken */
document.addEventListener('pointerup', audioTap, true);
document.addEventListener('click', audioTap, true);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && ctx) ctx.resume().catch(() => {});
  if (!document.hidden && cloud) {
    if (index || cloudRev !== saveRev) cloudSync();
    songsNudge();
  }
});
/* the game can sit open on the iPad for days: bring the menu's day (streak, drills, setlist) up to date on return */
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) renderToday();
});
// ---------------- Boot ----------------
palUse(arcSave().theme);
setTimeout(() => {
  try {
    renderToday();
  } catch (e) {}
  if (cloud) cloudSync().then(songsNudge);
}, 50);
/* ask the browser not to clear the game's storage when space runs low; it may say no */
try {
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
} catch (e) {}
$('btnStart').onclick = async () => {
  initAudio();
  initMidi();
  try {
    await loadLessons();
    renderMap();
    if (cloud) cloudSync();
  } catch (e) {
    $('titleNote').textContent = 'Could not load lessons: ' + e.message;
  }
};
