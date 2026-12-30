// Arcade: ranks, scoring, the song cards, the import check screen, the Arcade buttons.
'use strict';
const RANKS = [
  [0, 'Busker'],
  [400, 'Opening act'],
  [1500, 'Headliner'],
  [4500, 'Arena act'],
  [12000, 'Legend'],
];
/* Each theme is a palette: the right hand's colour, the left hand's (always lighter or darker, not only a
   different hue), the gold phrases, and what a hit gives off. How each is earned is unchanged. */
const THEMES = [
  {
    id: 'neon',
    name: 'Neon',
    R: '#35d7ff',
    L: '#9a6bff',
    star: '#f2c14e',
    kind: 'sparks',
    need: 0,
    ui: ['#35d7ff', '#7fe3ff', '#9a6bff', '#b79bff'],
  },
  {
    id: 'ember',
    name: 'Ember',
    R: '#ffb347',
    L: '#ff5a36',
    star: '#7fe3ff',
    kind: 'embers',
    need: 10,
    ui: ['#ff9a5c', '#ffc29b', '#ff6f3d', '#ffa585'],
  },
  {
    id: 'emerald',
    name: 'Emerald',
    R: '#3dffb0',
    L: '#2bb3ff',
    star: '#f2c14e',
    kind: 'sparks',
    need: 25,
    ui: ['#2fe0c0', '#86eedb', '#2bb3ff', '#80d1ff'],
  },
  {
    id: 'gold',
    name: 'Gold',
    R: '#ffd36b',
    L: '#e8962a',
    star: '#7fe3ff',
    kind: 'glints',
    fc: true,
    ui: ['#f3dfb2', '#f8ecd2', '#b48cff', '#cfb6ff'],
  },
  {
    id: 'ice',
    name: 'Ice',
    R: '#c4f1ff',
    L: '#7fb8ff',
    star: '#f2c14e',
    kind: 'shards',
    price: 400,
    ui: ['#9fe8ff', '#c9f3ff', '#7fb8ff', '#b0d3ff'],
  },
  {
    id: 'sunset',
    name: 'Sunset',
    R: '#ffb3c8',
    L: '#ff8a3d',
    star: '#7fe3ff',
    kind: 'embers',
    price: 600,
    ui: ['#ff8fb1', '#ffbdd1', '#ff8a3d', '#ffb98a'],
  },
  {
    id: 'noir',
    name: 'Noir',
    R: '#ffffff',
    L: '#9aa3b8',
    star: '#f2c14e',
    kind: 'dust',
    price: 800,
    ui: ['#e6e9f2', '#f2f4f8', '#9aa3b8', '#c2c8d6'],
  },
];
const arcSave = () => arcMig(save.arcade || (save.arcade = { xp: 0, songs: {}, theme: 'neon', v: 2 }));
const arcRec = (id, d) => (arcSave().songs[id] || {})[d] || { stars: 0, score: 0 };
/* Learn (rung 5) is practice in wait mode: its stars are shown on the song but do not open tiers or themes */
const arcStars = () =>
  Object.values(arcSave().songs).reduce(
    (a, s) => a + Object.entries(s).reduce((b, [d, r]) => b + (d === '5' ? 0 : r.stars || 0), 0),
    0,
  );
const arcAnyFC = () => Object.values(arcSave().songs).some((s) => Object.values(s).some((r) => r.fc));
const arcRank = () => RANKS.filter((r) => arcSave().xp >= r[0]).pop();
/* what earns a locked theme, in full and as a tag under its swatch */
const themeEarn = (t) =>
  t.price
    ? `buy it in the shop for ${t.price} XP`
    : t.fc
      ? 'play any rung with a full combo'
      : `earn ${t.need} Arcade stars`;
const themeTag = (t) => (t.price ? t.price + ' XP' : t.fc ? 'FC' : t.need + ' ★');
const themeOpen = (t) => (t.price ? !!(save.owned || {})[t.id] : t.fc ? arcAnyFC() : arcStars() >= t.need);
const starsH = (n) => '★'.repeat(n) + '<span style="opacity:.25">' + '★'.repeat(5 - n) + '</span>';
function arcSetup(G) {
  palUse(arcSave().theme);
  $('arcHud').style.display = G ? 'flex' : 'none';
  $('arcCap0').textContent = 'SCORE';
  $('arcNdlCap').textContent = 'CROWD';
  $('arcMidCap').textContent = 'OVERDRIVE';
  $('arcOdRow').style.display = '';
  $('arcPower').style.background = '';
  $('arcCrowd').style.background = '';
  if (!G) return;
  let ideal = 0;
  G.notes.forEach((n, i) => {
    ideal += 100 * Math.min(4, 1 + Math.floor(i / 10));
  });
  const size = {};
  G.notes.forEach((n) => {
    if (n.sp != null) size[n.sp] = (size[n.sp] || 0) + 1;
  });
  G.arc = {
    score: 0,
    streak: 0,
    best: 0,
    mult: 1,
    meter: 0.6,
    power: 0,
    on: false,
    ideal,
    size,
    got: {},
    broken: {},
    misses: 0,
    lose: [0.05, 0.06, 0.07, 0.09, 0.05][G.L.arcade.d],
    pop: '',
    popT: 0,
    failed: false,
    trace: [],
    ghost: arcRec(G.L.arcade.id, G.L.arcade.d).ghost || null,
  };
}
function arcHit(G, n, q) {
  const a = G.arc;
  a.streak++;
  a.best = Math.max(a.best, a.streak);
  a.mult = Math.min(4, 1 + Math.floor(a.streak / 10));
  a.score += (q === 'perfect' ? 100 : 70) * a.mult * (a.on ? 2 : 1);
  a.meter = Math.min(1, a.meter + (a.on ? 0.05 : 0.025));
  if (a.streak % 10 === 0 && a.streak <= 30) {
    a.pop = '×' + a.mult + ' multiplier';
    a.popT = performance.now();
  }
  if (n.sp != null && !a.broken[n.sp]) {
    a.got[n.sp] = (a.got[n.sp] || 0) + 1;
    if (a.got[n.sp] === a.size[n.sp]) {
      a.power = Math.min(1, a.power + 0.25);
      a.pop = 'Phrase clean: overdrive +';
      a.popT = performance.now();
      tone(96, 0.25, 0.25);
    }
  }
}
function arcBonus(G, pts, label) {
  const a = G.arc;
  a.score += pts * a.mult * (a.on ? 2 : 1);
  a.pop = label;
  a.popT = performance.now();
}
function exLine(G) {
  const e = G.ex,
    out = [];
  if (e.holdN) out.push(`held ${e.holdOk} of ${e.holdN} long notes`);
  if (e.touchN) out.push(`touch ${e.touchOk} of ${e.touchN}`);
  if (e.pedN) out.push(`pedal ${e.pedOk} of ${e.pedN}`);
  return out.length ? 'Expression: ' + out.join(' · ') : '';
}
function arcMiss(G, n) {
  const a = G.arc;
  if (a.failed) return;
  a.streak = 0;
  a.mult = 1;
  a.misses++;
  a.meter -= n ? a.lose : a.lose * 0.5;
  if (n && n.sp != null) a.broken[n.sp] = 1;
  if (a.meter <= 0) {
    a.meter = 0;
    a.failed = true;
    G.done = true;
    chime(false);
    setTimeout(() => {
      if (game === G) finish();
    }, 500);
  }
}
function arcFrame(G, adv, now) {
  const a = G.arc;
  {
    const k = Math.floor(G.beat / 4);
    if (k >= 0 && k >= a.trace.length) a.trace[k] = Math.round(a.score / 100);
    const gh =
        a.ghost && a.ghost.length ? (a.ghost[Math.min(Math.max(k, 0), a.ghost.length - 1)] || 0) * 100 : null,
      el = $('arcGhost');
    if (gh == null) el.textContent = '';
    else {
      const df = a.score - gh;
      el.textContent = 'vs your best ' + (df >= 0 ? '+' : '−') + Math.abs(df).toLocaleString();
      el.style.color = df >= 0 ? UI.good : UI.bad;
    }
  }
  if (a.on) {
    a.power -= adv / 16;
    if (a.power <= 0) {
      a.power = 0;
      a.on = false;
    }
  } else if (
    a.power >= 0.5 &&
    G.beat > 0 &&
    Math.floor(G.beat / G.bar) !== Math.floor((G.beat - adv) / G.bar)
  ) {
    a.on = true;
    a.pop = 'OVERDRIVE: double points';
    a.popT = now;
    [84, 88, 91].forEach((m, i) => setTimeout(() => tone(m, 0.3, 0.3), i * 70));
  }
  $('arcScore').textContent = a.score.toLocaleString();
  $('arcMult').textContent = '×' + a.mult * (a.on ? 2 : 1);
  $('arcStreakN').textContent = a.streak;
  $('arcMult').style.color = a.on ? UI.accent : '';
  const c = $('arcCrowd');
  c.style.width = Math.round(a.meter * 100) + '%';
  c.style.background =
    a.meter < 0.25
      ? UI.bad
      : a.meter < 0.5
        ? UI.gold
        : ''; /* the design's cyan-to-violet bar while the crowd is with you */
  $('arcPower').style.width = Math.round(a.power * 100) + '%';
  $('arcPower').style.boxShadow = a.on ? '0 0 10px ' + UI.accent : 'none';
  return a.failed
    ? 'The crowd is leaving…'
    : now - a.popT < 1400
      ? a.pop
      : a.meter < 0.25
        ? 'Crowd is turning!'
        : '';
}
function arcFinish(G) {
  const a = G.arc,
    { id, d } = G.L.arcade,
    S = arcSave(),
    song = ARC.find((s) => s.id === id),
    total = G.notes.length,
    hit = G.notes.filter((n) => n.state === 1 || n.state === 2).length,
    r = a.score / a.ideal;
  const stars = a.failed ? 0 : r >= 0.95 ? 5 : r >= 0.8 ? 4 : r >= 0.6 ? 3 : r >= 0.4 ? 2 : 1,
    fc = !a.failed && hit === total && a.misses === 0;
  const before = { stars: arcStars(), rank: arcRank()[1], themes: THEMES.filter(themeOpen).map((t) => t.id) },
    old = arcRec(id, d);
  const gain = a.failed
    ? Math.min(60, Math.round(a.score / 2000))
    : Math.min([250, 350, 450, 600, 300][d], Math.round((a.score / 500) * [1, 1.4, 1.8, 2.5, 1.2][d])) +
      Math.max(0, stars - (old.stars || 0)) *
        20; /* capped per run, so one long song cannot pay for the whole shop */
  const subNow =
    DIFF[d] + ' · ' + diffSub(song, d); /* the speed this run was played at, before any step up */
  const stepUp =
    (d === 2 || (d === 0 && (ARC.find((x) => x.id === id) || {}).mine)) &&
    !a.failed &&
    stars >= 3 &&
    (old.step || 0) < 2;
  (S.songs[id] = S.songs[id] || {})[d] = Object.assign({}, old, {
    step: (old.step || 0) + (stepUp ? 1 : 0),
    stars: Math.max(old.stars || 0, stars),
    score: Math.max(old.score || 0, a.failed ? 0 : a.score),
    fc: !!(old.fc || fc),
    ghost: !a.failed && a.score >= (old.score || 0) ? a.trace : old.ghost,
    days: a.failed ? old.days : dayBest(old.days, Math.round((100 * hit) / (total || 1))),
  });
  if (!S.songs[id][d].days) delete S.songs[id][d].days;
  S.xp += gain;
  touchStreak();
  persist();
  if (!a.failed) dailyMark('a');
  const news = [];
  TIERS.forEach((t, i) => {
    if (
      before.stars < t.need &&
      arcStars() >= t.need &&
      !(t.extra && !ARC.some((s) => s.mine && myTier(s) === i))
    )
      news.push('New tier unlocked: ' + t.name);
  });
  THEMES.forEach((t) => {
    if (!before.themes.includes(t.id) && themeOpen(t)) news.push('New highway theme: ' + t.name);
  });
  if (arcRank()[1] !== before.rank) news.push('New rank: ' + arcRank()[1]);
  if (!a.failed && a.score > (old.score || 0) && old.score) news.push('New high score');
  if (stepUp)
    news.push('Three stars on ' + DIFF[d] + ': next time it runs at ' + rungSpeed(song, d) + ' speed');
  $('arStars').innerHTML = starsH(stars);
  $('arHead').textContent = a.failed
    ? 'The crowd walked out'
    : fc
      ? 'FULL COMBO'
      : ['', 'You got through it', 'Decent set', 'The crowd is with you', 'Huge', 'Legendary'][stars];
  $('arTitle').textContent = song.title;
  $('arSub').textContent = subNow;
  $('arPct').textContent = Math.round((100 * hit) / (total || 1)) + '%';
  $('arCells').innerHTML = cellsHtml([
    [
      'Score',
      a.score.toLocaleString(),
      a.failed
        ? 'not kept: the crowd left'
        : !old.score
          ? 'your first score on this rung'
          : a.score > old.score
            ? 'best so far, up ' + (a.score - old.score).toLocaleString()
            : 'your best is ' + old.score.toLocaleString(),
      0,
      'arScore',
    ],
    timingCell(G),
    exprCell(G),
    ['Earned', '+' + gain + ' XP', wallet().toLocaleString() + ' to spend', 1],
  ]);
  /* one or two lines: what changed because of this run, then the count. Score, expression and XP are in the panels. */
  $('arBody').innerHTML =
    (news.length ? '<b>' + news.join(' · ') + '.</b><br>' : '') +
    `${hit} of ${total} notes · best streak ${a.best}` +
    (a.failed
      ? `. You got ${Math.round(Math.max(0, Math.min(1, G.beat / G.end)) * 100)}% of the way through. Miss fewer in a row and the crowd stays.`
      : '');
  $('arPctL').textContent = 'NOTES ON TIME';
  $('arBody').insertAdjacentHTML('beforeend', lagOffer(G));
  arBtns('Play again', () => startArcade(id, d));
  troubleShow(G, id, d);
  const nx = $('arNext');
  {
    let nd = RUNGS[RUNGS.indexOf(d) + 1];
    if (nd === 4 && !hasL(song)) nd = undefined;
    if (stepUp) nd = d;
    nx.style.display = !a.failed && stars >= 3 && nd !== undefined ? '' : 'none';
    if (nd !== undefined)
      nx.textContent =
        'Next: ' + DIFF[nd] + (rungSpeed(song, nd) === 'full' ? '' : ' at ' + rungSpeed(song, nd));
    nx.onclick = () => startArcade(id, nd);
  }
  if (!a.failed) chime(true);
  show('arcRes');
  window.scrollTo(0, 0);
}
function startArcade(id, d, listen) {
  const s = ARC.find((x) => x.id === id);
  if (!s) return;
  if (!listen && myLocked(s)) {
    toast('Earn this song first: unlock it on its card');
    return;
  }
  if (!listen && s.mine && !tierOpen(s)) {
    toast(TIERS[myTier(s)].name + ' is not open yet: earn more stars');
    return;
  }
  if (d === 5 && !listen) {
    learnPick(s);
    return;
  }
  const lv = arcLv(fingerSong(s), listen ? 3 : d);
  current = null;
  startGame(listen ? 'listen' : 'perform', null, {
    id: 'arc-' + id,
    title: s.title + (listen ? '' : ' · ' + DIFF[d]),
    tempo: lv.tempo,
    tm: lv.tm,
    kit: !!s.mine || !s.real,
    timeSig: s.timeSig,
    key: lv.key || s.key,
    dyn: !!s.dyn,
    pedal: lv.pedal || [],
    notes: lv.notes,
    skills: [],
    arcade: { id, d },
    guide: s.guide && s.guide.length ? s.guide : null,
    lyr: s.lyr && s.lyr.length ? s.lyr : null,
  });
}
function arcWhy(id) {
  const stop = ((window.KOA_FEEL || {})._arcade || {})[id],
    LS = stop && SHRINES.find((x) => x.learn === stop || (x.also || []).includes(stop));
  return LS ? ` <span style="color:var(--gold)">Why it works: Journey lesson “${LS.title}”.</span>` : '';
}
/* the colour themes: chosen in Settings since 30 Dec 2026, so the song list is only songs */
function themesDraw() {
  const S = arcSave();
  $('arcThemes').innerHTML = THEMES.map((t) => {
    const open = themeOpen(t);
    return `<button class="thSw${S.theme === t.id ? ' on' : ''}${open ? '' : ' lock'}" data-theme="${t.id}" style="--a:${t.R};--b:${t.L}" aria-pressed="${S.theme === t.id}" aria-label="${t.name}${open ? '' : ', locked: ' + themeEarn(t)}" title="${t.name}${open ? '' : ': ' + themeEarn(t)}"><i></i><span class="thN">${t.name}</span>${open ? '' : `<span class="thT">${themeTag(t)}</span>`}</button>`;
  }).join('');
}
function renderArcade() {
  const S = arcSave(),
    tot = arcStars(),
    rk = arcRank(),
    nextR = RANKS.find((r) => r[0] > S.xp);
  $('arcRank').innerHTML =
    `<span class="xp">${wallet().toLocaleString()} XP</span><span class="sep">·</span>${rk[1]}<span class="sep">·</span>${tot} ★`;
  $('arcRank').title = nextR ? `Next rank, ${nextR[1]}, at ${nextR[0]} Arcade XP (you have ${S.xp}).` : '';
  $('impPick').style.display = IMP ? '' : 'none';
  $('arcTop').innerHTML = `<button class="chipB" id="arcMic">${$('btnMic').textContent}</button>`;
  themesDraw();
  $('arcNote').innerHTML =
    'Tap a song to see its six rungs, from learning it to both hands at full speed. ' +
    '<details class="more inl"><summary>How the rungs and scoring work</summary><span class="moreBody">' +
    (nextR ? `Next rank, ${nextR[1]}, at ${nextR[0]} XP. ` : '') +
    '<b>Learn:</b> optional. Each note waits at the line until you play it, right hand, then left, then both; stars count the keys right on the first press. <b>Easy:</b> the right hand, slow. <b>Medium:</b> the right hand at full speed. <b>Left hand:</b> the left hand alone, slow, so it knows its part before it has company. <b>Hard:</b> both hands at half speed; pass it with three stars and it speeds up, to 65% and then 80%. <b>Expert:</b> both hands at full speed, and on a real piano score that means every note the composer wrote. On your own files the slow rungs are set by how busy the song is, and Easy climbs too. Arrangements are tunes that were never piano pieces. Everything is in time. Hit streaks to multiply your score, play the gold phrases cleanly to charge overdrive (it switches on by itself and doubles your points), and keep the crowd meter off the floor. After a run, the results name the bars you missed most; Loop these bars plays just those, slow at first and faster after each clean pass.</span></details>' +
    (mic
      ? ' <span style="color:' +
        UI.warn +
        '">On the microphone, Hard and Expert will miss notes you played: both hands need the cable.</span>'
      : '');
  myDraw();
  show('arcade');
  window.scrollTo(0, 0);
}
/* ---- one row per song: name, kind and difficulty; the five rungs as connected nodes; best score or the unlock
   button; a round Listen button. Copied from design/screens/arcade.html. ---- */
const STAR_PATH = 'M6 0.8l1.6 3.3 3.6 0.5-2.6 2.5 0.6 3.6L6 9l-3.2 1.7 0.6-3.6L0.8 4.6l3.6-0.5z',
  starsSvg = (n) =>
    `<span class="st5" role="img" aria-label="${n} of 5 stars">` +
    [0, 1, 2, 3, 4]
      .map(
        (i) =>
          `<svg aria-hidden="true" width="9" height="9" viewBox="0 0 12 12"><path d="${STAR_PATH}" fill="${i < n ? UI.accent : 'rgba(160,170,230,0.22)'}"/></svg>`,
      )
      .join('') +
    '</span>',
  lvDotsRow = (s) => {
    const lv = myLevel(s);
    return (
      '<span class="lvd" title="difficulty">' +
      [1, 2, 3, 4, 5].map((i) => `<i${i <= lv ? ' class="on"' : ''}></i>`).join('') +
      `<span>${['Very easy', 'Easy', 'Medium', 'Hard', 'Very hard'][lv - 1]}</span></span>`
    );
  },
  rungSpeed = (s, d) => {
    if (d === 5) return 'wait';
    const p = Math.round((100 * arcLv(s, d).tempo) / s.levels[2].tempo);
    return p >= 100 ? 'full' : p + '%';
  },
  LISTEN_ICON =
    '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><path d="M4 2.5v9l7.5-4.5z"/></svg>';
function rungRow(s, off) {
  /* off: a function saying why a rung cannot be played ('' if it can) */
  return (
    '<div class="lv">' +
    RUNGS.map((d, i) => {
      const r = arcRec(s.id, d),
        why = d === 5 && off(d) === 'no part' ? '' : off(d),
        done = !why && (r.stars || 0) > 0,
        lsub = d === 5 && !done && !why ? learnSub(s) : '';
      return (
        `<button class="${done ? 'done' : ''}${d === 5 ? ' lrn' : ''}" ${why ? 'disabled' : ''} data-song="${s.id}" data-d="${d}" aria-label="${DIFF[d]}${why ? ', ' + why : done ? ', ' + r.stars + ' of 5 stars' : ''}" title="${hesc(diffSub(s, d))}${r.score ? ' · best ' + r.score.toLocaleString() : ''}">` +
        `<span class="nd" aria-hidden="true"></span>${i < RUNGS.length - 1 ? '<span class="ln" aria-hidden="true"></span>' : ''}` +
        `<span class="nm">${DIFF[d]}${r.fc ? ' ✦' : ''}</span>` +
        (why
          ? `<span class="sb">${why}</span>`
          : done
            ? /* a lit rung shows its stars; a slowed rung keeps its speed beside them, since Hard and Easy climb */
              `<span class="sd">${starsSvg(r.stars)}${rungSpeed(s, d) === 'full' ? '' : `<span class="sb">${rungSpeed(s, d)}</span>`}</span>`
            : `<span class="sb">${lsub || rungSpeed(s, d)}</span>`) +
        '</button>'
      );
    }).join('') +
    '</div>'
  );
}
const rungLines = (s) =>
  '<span class="rl">' +
  RUNGS.map((d) => {
    const r = arcRec(s.id, d);
    return `<b>${DIFF[d]}:</b> ${diffSub(s, d)}${d < 2 && s.levels[0].key && s.levels[0].key !== s.key ? ', easy key' : ''}${d === 3 && s.real ? ', as written' : ''}${r.score ? ', best ' + r.score.toLocaleString() : ''}.`;
  }).join(' ') +
  '</span>';
const bestOf = (s) => Math.max(0, ...RUNGS.map((d) => arcRec(s.id, d).score || 0));
/* which songs the list shows: all of them, only those he can play now, or only his own files (not saved) */
let arcFilter = 'all';
/* the one song whose rungs are showing; undefined until the list is first drawn, null once he has closed it */
let arcOpenId;
const rowOpen = (s) => (arcOpenId === s.id ? ' open' : ''),
  rowHead = (s) => `role="button" tabindex="0" aria-expanded="${arcOpenId === s.id}"`,
  /* on a closed row: one dot a rung, lit when it has stars */
  rungPips = (s) => {
    const on = RUNGS.map((d) => (arcRec(s.id, d).stars || 0) > 0);
    return `<span class="sSum" role="img" aria-label="${on.filter(Boolean).length} of ${RUNGS.length} rungs done">${on.map((x) => `<i${x ? ' class="on"' : ''}></i>`).join('')}</span>`;
  };
const favBtn = (s) =>
  `<button class="sFav${isFav(s.id) ? ' on' : ''}" data-fav="${s.id}" aria-pressed="${isFav(s.id)}" aria-label="${isFav(s.id) ? 'Unstar' : 'Star'} ${hesc(s.title)}" title="${isFav(s.id) ? 'Starred: kept at the top' : 'Star it to keep it at the top'}"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 12 12"><path d="${STAR_PATH}"/></svg></button>`;
/* what a hand is missing, said on the card: a file with one hand only can never sound like the piece */
const handsNote = (s) =>
  !s.hands.l
    ? 'Right hand only: this file has no left hand'
    : !s.hands.r
      ? 'Left hand only: this file has no right hand'
      : Math.min(s.hands.l, s.hands.r) < 0.08 * Math.max(s.hands.l, s.hands.r)
        ? 'Almost no ' + (s.hands.l < s.hands.r ? 'left' : 'right') + ' hand: see Fix the hands'
        : '';
function builtCard(s, open) {
  const best = bestOf(s);
  return (
    `<div class="song srow${open ? '' : ' locked'}${rowOpen(s)}" data-row="${s.id}"><div class="sInfo" ${rowHead(s)}><span class="t">${s.title}</span><span class="sKind">${s.real ? 'Real score' : 'Arrangement'} · ${s.by}, ${s.year}</span><span class="sLv">${lvDotsRow(s)}</span></div>` +
    rungPips(s) +
    rungRow(s, (d) => (!open ? 'locked' : d === 4 && !hasL(s) ? 'no part' : '')) +
    `<div class="sRight">${best ? `<span class="bestN">${best.toLocaleString()}</span><span class="bestL">BEST</span>` : !open && isFav(s.id) ? `<span class="bestL">OPENS AT ${TIERS[tierOf(s)].need} ★</span>` : ''}</div>` +
    favBtn(s) +
    `<button class="sListen" data-listen="${s.id}" aria-label="Listen to ${hesc(s.title)}">${LISTEN_ICON}</button>` +
    `<details class="more"><summary>About this piece</summary><div class="moreBody">${s.blurb}${arcWhy(s.id)}${s.lic ? ` <span style="opacity:.75">Chart made from the Mutopia Project engraving by ${s.credit}, ${s.lic}.</span>` : ''}${progChart(s)}${s.dyn || (s.levels[2].pedal || []).length ? ' <i>Has ' + [s.dyn ? 'loud/soft marks' : '', (s.levels[2].pedal || []).length ? (s.pedalFrom === 'bar' ? 'suggested pedalling' : 'pedal marks') : ''].filter(Boolean).join(' and ') + '.</i>' : ''} ${rungLines(s)}</div></details></div>`
  );
}
function arcCards() {
  const tot = arcStars(),
    mineAll = ARC.filter((s) => s.mine),
    first = myFirst(),
    f = mineAll.length ? arcFilter : arcFilter === 'mine' ? 'all' : arcFilter;
  $('arcFilt').innerHTML = [
    ['all', 'All songs'],
    ['play', 'Playable now'],
    ...(mineAll.length ? [['mine', 'Your files']] : []),
  ]
    .map(([k, n]) => `<button data-filt="${k}" aria-pressed="${f === k}">${n}</button>`)
    .join('');
  const head = '';
  let shown = 0;
  const wanted = (s) => f !== 'mine' || s.mine,
    card = (s) => {
      const ti = tierOf(s),
        open = tot >= TIERS[ti].need;
      return s.mine ? myCard(s, open, TIERS[ti], tot, first) : builtCard(s, open);
    },
    /* the songs he starred come first, easiest first, whatever tier they are in */
    favHtml = () => {
      const L = ARC.filter(
        (s) => isFav(s.id) && wanted(s) && (f !== 'play' || (tierOpen(s) && !myLocked(s))),
      ).sort(byHard);
      shown += L.length;
      return L.length
        ? `<div class="tierH" id="favH"><h2 class="disp" style="color:var(--gold)">Starred</h2><span class="small">the songs you want to play</span><span class="hair" aria-hidden="true"></span></div><div class="tierSongs">${L.map(card).join('')}</div>`
        : '';
    };
  if (arcOpenId === undefined) {
    const L0 = ARC.filter((s) => wanted(s) && tierOpen(s)).sort(
      (a, b) => isFav(b.id) - isFav(a.id) || byHard(a, b),
    );
    arcOpenId = L0.length ? L0[0].id : null;
  }
  $('arcList').innerHTML =
    head +
    favHtml() +
    TIERS.map((t, ti) => {
      const open = tot >= t.need,
        here = ARC.filter(
          (s) => tierOf(s) === ti && wanted(s) && !isFav(s.id) && (f !== 'play' || (open && !myLocked(s))),
        ).sort(byHard);
      if ((t.extra || f !== 'all') && !here.length) return '';
      shown += here.length;
      const n = here.length,
        hd = `<h2 class="disp">${t.name}</h2><span class="small">${open ? 'open' : 'opens at ' + t.need + ' ★ · you have ' + tot + ` · <b>${n} song${n === 1 ? '' : 's'}, tap to look</b>`}</span><span class="hair" aria-hidden="true"></span>`,
        songs = here.map(card).join('');
      /* a tier he cannot play yet is folded to its heading, so the list is mostly what he can play */
      return open || f !== 'all'
        ? `<div class="tierH">${hd}</div><div class="tierSongs">${songs}</div>`
        : `<details class="tierFold"><summary class="tierH">${hd}</summary><div class="tierSongs">${songs}</div></details>`;
    }).join('') +
    (shown ? '' : '<p class="arcLine">Nothing here yet.</p>');
}
function myDraw() {
  const el = $('arcMine');
  arcCards();
  $('impMsg').innerHTML = impNote;
  if (!IMP) {
    el.innerHTML = '';
    return;
  }
  const mine = ARC.filter((s) => s.mine),
    old = mySongs.filter((P) => (P.rv || 0) < IMP.READER);
  /* at the top, beside the button that does it */
  if (!impNote && old.length)
    $('impMsg').innerHTML =
      `<span id="mineOld" style="color:var(--gold)">To sound like the real piece, bring ${old.length === 1 ? 'this file' : 'these files'} in once more: ${old.map((P) => hesc(P.title)).join(', ')}. The game now follows second endings, jumps, changes of speed, loud and soft, and the pedal. Scores, unlocks and your corrections stay.</span>`;
  el.innerHTML = `<div class="tierH" id="mineH"><h2 class="disp" style="color:var(--gold)">Your files</h2><span class="hair" aria-hidden="true"></span></div><p class="arcLine" id="mineNote">${mine.length} song${mine.length === 1 ? '' : 's'} from files you own, placed in the tiers above by how hard they are · ${cloud ? songsNote || 'syncing…' : 'kept on this device only'}</p><p class="arcLine dim">Bring in a MusicXML (.mxl) or MIDI (.mid) file you bought or downloaded with your own account. Pick one to check it first, or pick several at once and the game files them all. ${cloud ? 'With cloud save on, they reach your other devices by themselves.' : 'Turn on cloud save (in Settings, from the menu) and they reach your other devices by themselves.'}</p>`;
}
function myCard(s, open, t, tot, first) {
  const lock = myLocked(s),
    pr = myPrice(s),
    can = wallet() >= pr,
    nv = myGroup(s).length,
    best = bestOf(s),
    ren = renId === s.id;
  return (
    `<div class="song srow mine${lock || !open ? ' shut' : ''}${rowOpen(s) || (ren ? ' open' : '')}" data-row="${s.id}"><div class="sInfo" ${rowHead(s)}><span class="t">${hesc(s.title)}</span><span class="sKind"><span class="yf">YOUR FILE</span><span class="sep">·</span>${s.sing ? 'Sing and play' : 'Solo piano'}${nv > 1 ? ' · ' + nv + ' versions' : ''}</span>${handsNote(s) ? `<span class="sNote warn" style="text-align:left">${handsNote(s)}</span>` : ''}<span class="sLv">${lvDotsRow(s)}</span></div>` +
    rungPips(s) +
    rungRow(s, (d) =>
      lock || !open ? 'locked' : (d < 2 && !s.hands.r) || (d > 1 && !s.hands.l) ? 'no part' : '',
    ) +
    '<div class="sRight">' +
    (lock
      ? `<button class="mBtn gold unl" data-unlock="${s.id}" ${can ? '' : 'disabled'}>Unlock · ${pr.toLocaleString()} XP</button>` +
        (first === myKey(s) ? '<span class="sNote good">Good one to unlock first</span>' : '') +
        (can ? '' : `<span class="sNote warn">${(pr - wallet()).toLocaleString()} more XP to go</span>`) +
        (open ? '' : `<span class="sNote warn">and ${t.need - tot} more ★ for ${t.name}</span>`)
      : !open
        ? `<span class="sNote warn">${t.name} opens at ${t.need} ★: ${t.need - tot} more to go</span>`
        : best
          ? `<span class="bestN">${best.toLocaleString()}</span><span class="bestL">BEST</span>`
          : '') +
    '</div>' +
    favBtn(s) +
    `<button class="sListen" data-listen="${s.id}" aria-label="Listen to ${hesc(s.title)}">${LISTEN_ICON}</button>` +
    `<details class="more"${ren ? ' open' : ''}><summary>Details · rename · remove</summary><div class="moreBody">` +
    (ren
      ? `<div class="renBox">Song name<input id="renT" maxlength="60" value="${hesc(s.name)}">Version<input id="renV" maxlength="30" value="${hesc(s.ver)}">Speed, in beats a minute<input id="renS" type="number" min="30" max="600" inputmode="numeric" value="${s.levels[2].tempo}"></div><div class="rowb" style="margin:8px 0"><button class="mBtn gold" data-rensave="${s.id}">Save</button><button class="mBtn" data-rencancel="1">Cancel</button></div>`
      : `${s.bars} bars · ${s.hands.r} right-hand and ${s.hands.l} left-hand notes${s.sing ? ' · the game plays the tune softly while you play the piano part' : ''}${s.lyr.length ? ' · words on screen' : ''}${(s.levels[2].pedal || []).length ? (s.pedalFrom === 'source' ? ' · pedal marks from your file' : ' · suggested pedalling') + ' on Hard and Expert' : ''}.${lock ? ' Listening is free.' + (nv > 1 ? ' Unlocking opens all ' + nv + ' versions.' : '') : ''} ${rungLines(s)}${progChart(s)}<div class="rowb" style="margin-top:8px"><button class="mBtn" data-hands="${s.id}">Fix the hands</button><button class="mBtn" data-ren="${s.id}">Rename · speed</button><button class="mBtn" data-del="${s.id}">Remove</button></div>`) +
    '</div></details></div>'
  );
}
$('impPick').onclick = () => {
  impNote = '';
  $('impMsg').innerHTML = '';
  $('impFile').value = '';
  $('impFile').click();
};
/* a tap on a song opens its rungs and closes the one that was open */
function arcRowToggle(id) {
  arcOpenId = arcOpenId === id ? null : id;
  $('arcList')
    .querySelectorAll('.srow')
    .forEach((el) => {
      const on = el.dataset.row === arcOpenId;
      el.classList.toggle('open', on);
      el.querySelector('.sInfo').setAttribute('aria-expanded', on);
    });
}
$('arcList').onkeydown = (e) => {
  const h = (e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('.sInfo');
  if (!h) return;
  e.preventDefault();
  arcRowToggle(h.closest('.srow').dataset.row);
};
$('arcList').onclick = $('arcMine').onclick = (e) => {
  const row = e.target.closest('.srow');
  if (row && row.dataset.row && !e.target.closest('button,details,input,a,label'))
    return arcRowToggle(row.dataset.row);
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  if (b.dataset.fav) {
    const id = b.dataset.fav,
      on = !isFav(id);
    if (!favSet(id, on)) toast('This device did not store the change. It is only on screen for now.');
    myDraw();
    toast(on ? 'Starred: it is at the top now' : 'No longer starred');
    const again = $('arcList').querySelector(`[data-fav="${id}"]`);
    if (again) again.focus({ preventScroll: true });
    return;
  }
  if (b.dataset.unlock) {
    const u = ARC.find((x) => x.id === b.dataset.unlock);
    if (!u || !myLocked(u)) return;
    const pr = myPrice(u);
    if (wallet() < pr) return;
    save.owned = save.owned || {};
    save.owned[myKey(u)] = u.slot ? true : pr;
    persist();
    chime(true);
    confetti();
    myDraw();
  } else if (b.dataset.hands) openHands(b.dataset.hands);
  else if (b.dataset.ren) {
    renId = b.dataset.ren;
    myDraw();
  } else if (b.dataset.rencancel) {
    renId = null;
    myDraw();
  } else if (b.dataset.rensave) {
    const P = mySongs.find((x) => x.id === b.dataset.rensave),
      t = $('renT').value.trim(),
      sp = Math.round(+$('renS').value);
    if (P) {
      if (t) P.title = t;
      P.ver = $('renV').value.trim();
      if (sp >= 30 && sp <= 600) P.tempo = sp;
      P.m = songStamp(P);
      if (!myStore()) toast('This device did not store the change. It is only on screen for now.');
      myLoad();
    }
    renId = null;
    myDraw();
    songsSync();
  } else if (b.dataset.listen)
    startArcade(b.dataset.listen, 3, true); /* the whole piece, both hands, at its own speed */
  else if (b.dataset.song) startArcade(b.dataset.song, +b.dataset.d);
  else if (b.dataset.del) {
    if (b.dataset.sure) {
      mySongs = mySongs.filter((x) => x.id !== b.dataset.del);
      myGone.push(b.dataset.del);
      goneStore();
      myStore();
      myLoad();
      myDraw();
      toast('Removed. Your scores for it are kept.');
      songsSync();
    } else {
      b.dataset.sure = '1';
      b.textContent = 'Tap again to remove';
      b.style.color = UI.bad;
    }
  }
};
/* ---- the check screen: what is in the file, and who plays what ---- */
let imp = null,
  impNote = '',
  renId = null;
const ROLES = [
  ['R', 'Right hand'],
  ['L', 'Left hand'],
  ['auto', 'Both hands: follow each hand (best guess)'],
  ['split', 'Both hands: split by pitch'],
  ['spread', 'Both hands: lowest note left, rest right'],
  ['guide', 'Guide: the game plays it softly'],
  ['skip', 'Leave out'],
];
function impGuess(R, name, roles) {
  const low = (R.title + ' ' + name).toLowerCase(),
    hit = SHOP.filter((x) => x.slot).find(
      (x) =>
        low.replace(/[-_]+/g, ' ').indexOf(x.name.split(' · ')[0].toLowerCase().replace(/^une /, '')) >= 0 ||
        (x.id === 'song-barque' && /barque/.test(low)),
    ),
    title = hit ? hit.name.split(' · ')[0] : R.title,
    base =
      roles.indexOf('guide') >= 0 ? 'Sing and play' : /easy|simple|beginner/i.test(name) ? 'Simple' : 'Solo',
    taken = mySongs.filter((x) => (hit ? x.slot === hit.id : x.title === title)).map((x) => x.ver);
  let ver = base,
    k = 2;
  while (taken.indexOf(ver) >= 0) ver = base + ' ' + k++;
  return { hit, title, ver };
}
const readFile = (f) =>
  new Promise((res, rej) => {
    const rd = new FileReader();
    rd.onload = () => res(new Uint8Array(rd.result));
    rd.onerror = () => rej(new Error('could not be opened'));
    rd.readAsArrayBuffer(f);
  });
/* the bars of a stored song, each as the notes in it, whoever plays them and wherever it comes */
const impBars = (x) => {
  const bar = x.timeSig[0],
    by = {};
  x.n.forEach((n) => {
    const b = Math.floor(n[1] / bar + 1e-6);
    (by[b] = by[b] || []).push(n);
  });
  return Object.keys(by).map((b) => {
    const at = (n) => n[0] + '@' + Math.round((n[1] - b * bar) * 96);
    return { k: by[b].map(at).sort().join(), n: by[b], at };
  });
};
/* The same piece, though the bars may come in another order: files read before 30 Dec 2026 had second endings and
   "back to the sign" jumps wrong. Nine in ten of the old song's bars must be in the new one. */
const impSame = (a, b) => {
  const B = new Set(impBars(b).map((x) => x.k)),
    A = impBars(a);
  return A.length > 0 && A.filter((x) => B.has(x.k)).length >= 0.9 * A.length;
};
/* his hands for a song read again: by the exact place, else from the same bar elsewhere in the song */
function impHands(O, N) {
  const place = (n) => n[0] + '@' + n[1],
    exact = new Map(O.n.map((n) => [place(n), n[3]])),
    same = O.n.length === N.n.length && N.n.every((n) => exact.has(place(n))),
    bars = new Map();
  impBars(O).forEach((x) => {
    if (!bars.has(x.k)) bars.set(x.k, new Map(x.n.map((n) => [x.at(n), n[3]])));
  });
  if (same) N.n.forEach((n) => (n[3] = exact.get(place(n))));
  else
    impBars(N).forEach((x) => {
      const h = bars.get(x.k);
      if (h) x.n.forEach((n) => (n[3] = h.get(x.at(n))));
    });
}
async function impMany(files) {
  /* several files at once: each is filed with the game's own guess, no check screen */
  const added = [],
    fresh = [],
    notes = [],
    was0 = {}, // id -> the song as it was, for those refreshed from a file
    new0 = [];
  for (const f of files) {
    try {
      const R = IMP.parse(await readFile(f), f.name),
        G0 = impGuess(R, f.name, R.roles),
        S = IMP.build(R, R.roles, {
          title: G0.title,
          ver: G0.ver,
          slot: G0.hit ? G0.hit.id : '',
          by: G0.hit ? G0.hit.name.split(' · ')[1] || '' : '',
          at: Date.now() + added.length,
          id: 'my-' + (Date.now() + added.length).toString(36) + Math.random().toString(36).slice(2, 5),
        });
      /* The same file again: the song is refreshed, and his own corrections (hands, speed, names) stay. A different
         piece in a file of the same name is a new song. */
      const N = IMP.pack(S),
        was = mySongs.findIndex((x) => x.src && x.src.file === f.name && impSame(x, N));
      if (was >= 0) {
        const O = mySongs[was];
        impHands(O, N);
        /* a speed he set stays; the old reader's (the first in the file) gives way to the one the song mostly has */
        if (O.tempo !== R.tempo0) N.tempo = O.tempo;
        N.id = O.id;
        N.at = O.at;
        N.slot = O.slot || N.slot;
        N.title = O.title;
        N.ver = O.ver;
        N.m = songStamp(O);
        N.t1 = O.t1;
        was0[O.id] = O;
        mySongs[was] = N;
        fresh.push(N.title + (N.ver ? ' · ' + N.ver : ''));
      } else {
        if (mySongs.some((x) => x.title === N.title && x.ver === N.ver))
          S.ver = N.ver = ((N.ver || 'Version') + ' · another file').slice(0, 30);
        mySongs.push(N);
        new0.push(S.id);
        added.push(S.title + (S.ver ? ' · ' + S.ver : ''));
      }
      if (R.warn.length) notes.push(f.name + ': ' + R.warn[0]);
    } catch (e) {
      notes.push(f.name + ': ' + ((e && e.message) || 'could not be read'));
    }
  }
  if ((added.length || fresh.length) && !myStore()) {
    /* take back only what this import did: a sync may have brought other songs in meanwhile */
    mySongs = mySongs.filter((x) => !new0.includes(x.id)).map((x) => was0[x.id] || x);
    notes.unshift('This device would not store the songs.');
    added.length = 0;
    fresh.length = 0;
  }
  myLoad();
  renderArcade();
  if (added.length || fresh.length) {
    toast(
      added.length
        ? added.length + ' song' + (added.length === 1 ? '' : 's') + ' added to your Arcade'
        : 'Refreshed from the file',
    );
    songsSync();
  }
  impNote =
    (added.length
      ? '<span style="color:' + UI.good + '">Added: ' + added.map(hesc).join(', ') + '.</span> '
      : '') +
    (fresh.length
      ? '<span style="color:' +
        UI.good +
        '">Already here, refreshed from the file (scores and your corrections kept): ' +
        fresh.map(hesc).join(', ') +
        '.</span> '
      : '') +
    notes.map(hesc).join(' ');
  const m = $('impMsg');
  if (m) m.innerHTML = impNote;
  return added.length;
}
function impOpen(bytes, name) {
  imp = null;
  let R;
  try {
    R = IMP.parse(bytes, name);
  } catch (e) {
    impNote = hesc((e && e.message) || 'That file could not be read.');
    const m = $('impMsg');
    if (m) m.innerHTML = impNote;
    window.koaLog('import', e && e.message); /* never the file's name: this line can reach the diagnostics */
    return false;
  }
  imp = { R, roles: R.roles.slice() };
  const slots = SHOP.filter((x) => x.slot),
    G0 = impGuess(R, name, imp.roles),
    hit = G0.hit;
  $('impSlot').innerHTML =
    slots
      .map(
        (x) =>
          `<option value="${x.id}">${hesc(x.name)}${(save.owned || {})[x.id] ? ' (earned ✓)' : ' (' + x.price.toLocaleString() + ' XP to play)'}</option>`,
      )
      .join('') + '<option value="">Another song (not on your list)</option>';
  $('impSlot').value = hit ? hit.id : '';
  $('impTitle').value = G0.title;
  $('impTempo').value = R.tempo;
  $('impVer').value = G0.ver;
  $('impSplit').innerHTML = [48, 50, 52, 53, 55, 57, 59, 60, 62, 64, 65, 67]
    .map(
      (m) =>
        `<option value="${m}"${m === 60 ? ' selected' : ''}>${IMP.nname(m)}${m === 60 ? ' (Middle C)' : ''}</option>`,
    )
    .join('');
  $('impSum').innerHTML =
    `${hesc(R.file)} · ${R.fmt} · ${R.bars} bars in ${R.timeSig[0]}/${R.timeSig[1]} · key of ${R.key.replace('b', '♭').replace('#', '♯')}${R.tempoKnown ? '' : ' · the file gives no speed, so 120 is a starting guess'}`;
  $('impParts').innerHTML = R.parts
    .map(
      (p, i) =>
        `<div class="impRow"><span class="ipT"><b>${hesc(p.name)}</b><span>${p.n} notes · ${p.range}${p.poly === 1 ? ' · one note at a time' : ' · up to ' + p.poly + ' notes together'}${p.words ? ' · has the words' : ''}</span></span><select data-part="${i}">${ROLES.map((r) => `<option value="${r[0]}"${imp.roles[i] === r[0] ? ' selected' : ''}>${r[1]}</option>`).join('')}</select></div>`,
    )
    .join('');
  $('impWarn').innerHTML = R.warn
    .map(
      (w) =>
        `<div class="card" style="border-color:${UI.warn}"><p class="small" style="color:#ffcf9a;margin:0">${hesc(w)}</p></div>`,
    )
    .join('');
  $('impErr').textContent = '';
  impSum();
  show('impScr');
  return true;
}
function impBuild() {
  return IMP.build(imp.R, imp.roles, {
    split: +$('impSplit').value || 60,
    tempo: +$('impTempo').value || imp.R.tempo,
    title: $('impTitle').value.trim() || imp.R.title,
    ver: $('impVer').value.trim(),
    slot: $('impSlot').value,
    at: Date.now(),
  });
}
function impSum() {
  $('impSplitRow').style.display = imp.roles.some((r) => r === 'split' || r === 'spread') ? 'flex' : 'none';
  let S;
  try {
    S = impBuild();
  } catch (e) {
    $('impHands').innerHTML = `<b style="color:${UI.bad}">${hesc(e.message)}</b>`;
    $('impSave').disabled = true;
    return null;
  }
  $('impSave').disabled = false;
  $('impHands').innerHTML =
    `<b style="color:var(--ink)">You play:</b> right hand ${S.stats.r} notes, left hand ${S.stats.l}. ` +
    (S.stats.r && S.stats.l
      ? 'Easy and Medium are the right hand alone, Left hand is the left alone, Hard and Expert are both hands.'
      : S.stats.r
        ? 'Right hand only, so Easy and Medium.'
        : 'Left hand only, so the Left hand, Hard and Expert rungs.') +
    (S.sing
      ? ` <b style="color:var(--gold)">Sing and play:</b> the game plays the guide line softly (${S.stats.g} notes) and does not score it.`
      : '') +
    (S.lyr.length ? ` The words show on screen as they are sung (${S.lyr.length} lines).` : '') +
    '';
  $('impLock').textContent = (save.owned || {})[$('impSlot').value || myKey({ name: $('impTitle').value })]
    ? ''
    : 'Not earned yet. You can save it and listen now; it goes in the Arcade by how hard it is, as a gold row, and you unlock it there with XP.';
  return S;
}
$('impParts').onchange = (e) => {
  const t = e.target;
  if (t.dataset.part != null) {
    imp.roles[+t.dataset.part] = t.value;
    if (imp.roles.indexOf('guide') >= 0 && /^(Solo|Easy|Version \d+)$/.test($('impVer').value))
      $('impVer').value = 'Sing and play';
    impSum();
  }
};
$('impSplit').onchange = impSum;
$('impSlot').onchange = () => {
  const it = SHOP.find((x) => x.id === $('impSlot').value);
  if (it) $('impTitle').value = it.name.split(' · ')[0];
  impSum();
};
$('impTempo').onchange = impSum;
function impSave() {
  const S = impSum();
  if (!S) return false;
  const it = SHOP.find((x) => x.id === S.slot);
  if (it && !S.by) S.by = it.name.split(' · ')[1] || '';
  mySongs.push(IMP.pack(S));
  if (!myStore()) {
    mySongs.pop();
    $('impErr').textContent =
      'This device would not store the song (its storage for this page may be full or switched off).';
    return false;
  }
  imp = null;
  myLoad();
  renderArcade();
  toast('“' + S.title + '” is in your Arcade');
  songsSync();
  return S.id;
}
$('impSave').onclick = impSave;
$('impCancel').onclick = $('impBack').onclick = () => {
  imp = null;
  renderArcade();
};
$('impFile').onchange = (e) => {
  const fs = e.target.files ? [].slice.call(e.target.files) : [];
  if (!fs.length) return;
  if (fs.length > 1 || mySongs.some((x) => x.src && x.src.file === fs[0].name)) {
    impMany(fs);
    return;
  }
  readFile(fs[0]).then(
    (b) => impOpen(b, fs[0].name),
    () => {
      impNote = 'That file could not be opened.';
      $('impMsg').innerHTML = impNote;
    },
  );
};

$('arcTop').onclick = async (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  if (b.id === 'arcMic') {
    await $('btnMic').onclick();
    renderArcade();
  }
};
$('arcThemes').onclick = (e) => {
  const b = e.target.closest('[data-theme]');
  if (!b) return;
  const t = THEMES.find((x) => x.id === b.dataset.theme);
  if (!themeOpen(t)) {
    $('setThemeMsg').textContent = `${t.name} is locked: ${themeEarn(t)}.`;
    return;
  }
  arcSave().theme = t.id;
  prefSet('theme');
  persist();
  palUse(t.id);
  themesDraw();
  $('setThemeMsg').textContent = `Colours: ${t.name}.`;
};
$('arcBack').onclick = () => show('title');
$('arcFilt').onclick = (e) => {
  const b = e.target.closest('[data-filt]');
  if (!b) return;
  arcFilter = b.dataset.filt;
  arcCards();
};
$('btnArcade').onclick = () => {
  initAudio();
  initMidi();
  if (!ARC.length) {
    $('titleNote').textContent = 'Arcade songs did not load.';
    return;
  }
  renderArcade();
  if (cloud) {
    cloudSync();
    songsSync();
  }
};

/* ---- Learn: the first rung, in wait mode. Three steps: the right hand, the left hand, then both; each opens
   when the one before is finished, and any opened step can be picked again. Stars count the keys right on the
   first press, not timing. It is optional and never blocks another rung. Saved as rung 5 with a field per step
   (r, l, b: that step's best stars) and stars (the last step's); numbers merge by taking the larger. ---- */
const LEARN_STEPS = [
  ['r', 'Right hand', 'R'],
  ['l', 'Left hand', 'L'],
  ['b', 'Both hands', ''],
];
const learnSteps = (s) => {
  const N = s.levels[2].notes,
    hasR = N.some((n) => n.hand !== 'L'),
    hasLh = N.some((n) => n.hand === 'L');
  return hasR && hasLh ? LEARN_STEPS : LEARN_STEPS.filter((x) => x[0] === (hasLh ? 'l' : 'r'));
};
const learnOpen = (s, k) => {
  const st = learnSteps(s),
    i = st.findIndex((x) => x[0] === k),
    r = arcRec(s.id, 5);
  return i === 0 || (i > 0 && (r[st[i - 1][0]] || 0) > 0);
};
const learnSub = (s) => {
  const st = learnSteps(s),
    r = arcRec(s.id, 5),
    n = st.filter((x) => (r[x[0]] || 0) > 0).length;
  return n ? n + ' of ' + st.length : 'wait';
};
/* the guesses: 95% right on the first press is five stars, 85% four, 70% three, 50% two */
const learnStars = (acc) => (acc >= 0.95 ? 5 : acc >= 0.85 ? 4 : acc >= 0.7 ? 3 : acc >= 0.5 ? 2 : 1);
function learnPick(s) {
  const r = arcRec(s.id, 5),
    st = learnSteps(s);
  $('lpTitle').textContent = s.title;
  $('lpSteps').innerHTML = st
    .map(([k, nm], i) => {
      const open = learnOpen(s, k);
      return `<button class="lpStep${(r[k] || 0) > 0 ? ' done' : ''}" data-lstep="${k}" ${open ? '' : 'disabled'}><b>${nm}</b><span>${open ? ((r[k] || 0) > 0 ? starsSvg(r[k]) : 'not played yet') : 'opens after ' + st[i - 1][1].toLowerCase()}</span></button>`;
    })
    .join('');
  $('learnPick').dataset.song = s.id;
  $('learnPick').style.display = 'flex';
}
$('learnPick').onclick = (e) => {
  const b = e.target.closest('button');
  if (e.target === $('learnPick') || (b && b.id === 'lpClose')) {
    $('learnPick').style.display = 'none';
    return;
  }
  if (b && b.dataset.lstep && !b.disabled) {
    $('learnPick').style.display = 'none';
    startLearn($('learnPick').dataset.song, b.dataset.lstep);
  }
};
function startLearn(id, k) {
  const s = ARC.find((x) => x.id === id);
  if (!s) return;
  if (myLocked(s) || (s.mine && !tierOpen(s))) return startArcade(id, 0);
  const step = learnSteps(s).find((x) => x[0] === k) || learnSteps(s)[0],
    lv = arcLv(fingerSong(s), 5);
  current = null;
  startGame('wait', null, {
    id: 'arc-' + id,
    title: s.title + ' · Learn · ' + step[1].toLowerCase(),
    tempo: lv.tempo,
    timeSig: s.timeSig,
    key: lv.key || s.key,
    dyn: false,
    pedal: [],
    notes: lv.notes.filter((n) => !step[2] || (step[2] === 'L' ? n.hand === 'L' : n.hand !== 'L')),
    skills: [],
    arcade: { id, d: 5, step: step[0] },
    guide: null,
    lyr: s.lyr && s.lyr.length ? s.lyr : null,
  });
}
function learnFinish(G) {
  const { id, step } = G.L.arcade,
    s = ARC.find((x) => x.id === id),
    S = arcSave(),
    total = G.notes.length,
    clean = G.notes.filter((n) => !n.slip).length,
    acc = clean / (total || 1),
    stars = learnStars(acc),
    st = learnSteps(s),
    last = st[st.length - 1][0] === step,
    old = arcRec(id, 5),
    idx = st.findIndex((x) => x[0] === step),
    nextK = idx >= 0 && idx < st.length - 1 ? st[idx + 1][0] : null,
    newOpen = nextK && !(old[step] > 0),
    gain = Math.min(25, stars * (last ? 5 : 3)); /* a guess, and always less than Easy pays */
  const rec = Object.assign({}, old);
  rec[step] = Math.max(old[step] || 0, stars);
  if (last) rec.stars = Math.max(old.stars || 0, stars);
  rec.score = old.score || 0;
  rec.days = dayBest(old.days, Math.round(acc * 100));
  (S.songs[id] = S.songs[id] || {})[5] = rec;
  S.xp += gain;
  touchStreak();
  persist();
  const stepName = (st[idx] || st[0])[1];
  $('arStars').innerHTML = starsH(stars);
  $('arHead').textContent = ['', 'Keep going', 'Getting there', 'Learned', 'Learned well', 'Learned cleanly'][
    stars
  ];
  $('arTitle').textContent = s.title;
  $('arSub').textContent = 'Learn · ' + stepName.toLowerCase() + ' · wait mode';
  $('arPct').textContent = Math.round(acc * 100) + '%';
  $('arPctL').textContent = 'RIGHT ON THE FIRST PRESS';
  $('arCells').innerHTML = cellsHtml([
    ['First press', clean + ' of ' + total, 'keys right first time', 0],
    ['Wrong keys', String(G.strays || 0), 'stars count first presses, not timing', 0],
    ['Earned', '+' + gain + ' XP', wallet().toLocaleString() + ' to spend', 1],
  ]);
  $('arBody').innerHTML =
    (newOpen ? '<b>' + st[idx + 1][1] + ' is open.</b><br>' : '') +
    'Learn is optional: every other rung is open whether you play it or not.';
  $('arTrouble').innerHTML = '';
  arBtns('Play again', () => startLearn(id, step));
  const nx = $('arNext');
  nx.style.display = '';
  nx.textContent = nextK ? 'Next: ' + st[idx + 1][1].toLowerCase() : 'Next: Easy';
  nx.onclick = () => (nextK ? startLearn(id, nextK) : startArcade(id, 0));
  chime(true);
  show('arcRes');
  window.scrollTo(0, 0);
}

/* ---- trouble spots: the two or three bars missed most in a run, and a loop that plays just those bars, starting
   slow and stepping up after each clean pass until the rung's own speed ---- */
const LOOP_F0 = 0.6,
  LOOP_STEP = 0.1; /* guesses: start at 60% of the rung's speed, 10% faster after each clean pass */
function troubleBars(G) {
  const per = {};
  G.notes.forEach((n) => {
    if (n.state !== 3) return;
    const b = Math.floor(n.start / G.bar + 1e-6);
    per[b] = (per[b] || 0) + 1;
  });
  return Object.keys(per)
    .map((b) => [+b, per[b]])
    .sort((a, b) => b[1] - a[1] || a[0] - b[0])
    .slice(0, 3);
}
const barList = (bars) =>
  bars.length === 1
    ? 'bar ' + bars[0]
    : 'bars ' + bars.slice(0, -1).join(', ') + ' and ' + bars[bars.length - 1];
function troubleShow(G, id, d) {
  const tb = troubleBars(G),
    el = $('arTrouble');
  if (G.arc.failed) {
    /* the crowd left: say why, and offer the way back in that fits what happened */
    el.innerHTML = failHtml(G);
    failWire(el, G, pracArc(id, d), (bars) => startLoop(id, d, bars, LOOP_F0));
    $('arAgain').classList.toggle('gold', G.failA.pick === 'again');
    return;
  }
  if (!tb.length) {
    el.innerHTML = '';
    return;
  }
  const bars = tb.map((x) => x[0]).sort((a, b) => a - b);
  el.innerHTML =
    `<div class="trTxt"><span class="resLab">TROUBLE SPOTS</span>${barList(tb.map((x) => x[0] + 1))}: ` +
    tb.map((x) => x[1] + ' missed').join(', ') +
    `</div><button class="mBtn gold" id="arLoop">Loop these bars</button>`;
  $('arLoop').onclick = () => startLoop(id, d, bars, LOOP_F0);
}
function startLoop(id, d, bars, f) {
  const s = ARC.find((x) => x.id === id);
  if (!s) return;
  const lv = arcLv(fingerSong(s), d),
    bar = s.timeSig[0],
    notes = [];
  bars.forEach((b, k) =>
    lv.notes.forEach((n) => {
      if (Math.floor(n.start / bar + 1e-6) === b)
        notes.push(Object.assign({}, n, { start: k * bar + n.start - b * bar }));
    }),
  );
  if (!notes.length) return;
  current = null;
  startGame('perform', null, {
    id: 'arc-' + id,
    title:
      s.title +
      ' · ' +
      DIFF[d] +
      ' · loop ' +
      barList(bars.map((b) => b + 1)) +
      ' at ' +
      Math.round(f * 100) +
      '%',
    tempo: Math.max(30, Math.round(lv.tempo * f)),
    timeSig: s.timeSig,
    key: lv.key || s.key,
    dyn: false,
    pedal: [],
    notes,
    skills: [],
    arcade: { id, d, loop: { bars, f } },
    guide: null,
    lyr: null,
  });
}
function loopFinish(G) {
  const { id, d, loop } = G.L.arcade,
    clean = G.notes.every((n) => n.state === 1 || n.state === 2);
  if (clean && loop.f >= 1 - 1e-6) {
    toast('Clean at full speed. Those bars are yours.');
    renderArcade();
    return;
  }
  const f = clean ? Math.min(1, Math.round((loop.f + LOOP_STEP) * 100) / 100) : loop.f;
  toast(
    clean
      ? 'Clean pass: now ' + Math.round(f * 100) + '% speed'
      : 'Not clean yet: again at ' + Math.round(f * 100) + '%',
  );
  startLoop(id, d, loop.bars, f);
}

/* ---- progress: the best accuracy on each rung, one number a day, for the last 60 days ---- */
function dayBest(days, pct) {
  const o = Object.assign({}, days || {}),
    t = today(),
    cut = new Date(Date.now() - DAYS_KEEP * 864e5).toLocaleDateString('en-CA');
  o[t] = Math.max(o[t] || 0, pct);
  for (const k in o) if (k <= cut) delete o[k];
  return mergeDays(o, null);
}
const PROG_COL = () => ({ 5: UI.soft, 0: UI.accent, 1: UI.accent2, 4: UI.magenta, 2: UI.gold, 3: UI.good });
function progChart(s) {
  const recs = arcSave().songs[s.id] || {},
    col = PROG_COL(),
    t0 = new Date(today() + 'T12:00:00').getTime(),
    W = 300,
    H = 96,
    L0 = 26,
    T0 = 6,
    PW = W - L0 - 6,
    PH = H - T0 - 16,
    xOf = (k) => L0 + PW * (1 - (t0 - new Date(k + 'T12:00:00').getTime()) / (864e5 * (DAYS_KEEP - 1))),
    yOf = (v) => T0 + PH * (1 - v / 100);
  const lines = RUNGS.filter((d) => recs[d] && recs[d].days && Object.keys(recs[d].days).length).map((d) => {
    const pts = Object.keys(recs[d].days)
      .sort()
      .filter((k) => xOf(k) >= L0 - 0.5)
      .map((k) => [xOf(k), yOf(recs[d].days[k])]);
    return { d, pts };
  });
  if (!lines.some((l) => l.pts.length)) return '';
  const grid = [0, 50, 100]
    .map(
      (v) =>
        `<line x1="${L0}" x2="${W - 6}" y1="${yOf(v)}" y2="${yOf(v)}" stroke="${UI.line}" stroke-width="0.5"/><text x="${L0 - 4}" y="${yOf(v) + 3}" text-anchor="end">${v}%</text>`,
    )
    .join('');
  const marks = lines
    .map(
      (l) =>
        (l.pts.length > 1
          ? `<polyline fill="none" stroke="${col[l.d]}" stroke-width="1.5" stroke-linejoin="round" points="${l.pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}"/>`
          : '') +
        l.pts
          .map((p) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.4" fill="${col[l.d]}"/>`)
          .join(''),
    )
    .join('');
  return (
    `<div class="prog"><div class="progH">Best accuracy each day, last ${DAYS_KEEP} days</div>` +
    `<svg class="progC" viewBox="0 0 ${W} ${H}" role="img" aria-label="Best accuracy each day on each rung">${grid}${marks}` +
    `<text x="${L0}" y="${H - 2}">${DAYS_KEEP} days ago</text><text x="${W - 6}" y="${H - 2}" text-anchor="end">today</text></svg>` +
    `<div class="progK">${lines.map((l) => `<span><i style="background:${col[l.d]}"></i>${DIFF[l.d]}</span>`).join('')}</div></div>`
  );
}
