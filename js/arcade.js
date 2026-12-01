// Arcade: ranks, scoring, the song cards, the import check screen, the Arcade buttons.
'use strict';
const RANKS = [
  [0, 'Busker'],
  [400, 'Opening act'],
  [1500, 'Headliner'],
  [4500, 'Arena act'],
  [12000, 'Legend'],
];
const THEMES = [
  { id: 'neon', name: 'Neon', f: '', need: 0 },
  { id: 'ember', name: 'Ember', f: 'hue-rotate(150deg) saturate(1.15)', need: 10 },
  { id: 'emerald', name: 'Emerald', f: 'hue-rotate(-80deg)', need: 25 },
  { id: 'gold', name: 'Gold', f: 'sepia(.75) saturate(2.4) hue-rotate(-12deg)', fc: true },
  { id: 'ice', name: 'Ice', f: 'hue-rotate(40deg) saturate(.7) brightness(1.1)', price: 400 },
  { id: 'sunset', name: 'Sunset', f: 'hue-rotate(110deg) saturate(1.4)', price: 600 },
  { id: 'noir', name: 'Noir', f: 'grayscale(1) contrast(1.15)', price: 800 },
];
const arcSave = () => arcMig(save.arcade || (save.arcade = { xp: 0, songs: {}, theme: 'neon', v: 2 }));
const arcRec = (id, d) => (arcSave().songs[id] || {})[d] || { stars: 0, score: 0 };
const arcStars = () =>
  Object.values(arcSave().songs).reduce(
    (a, s) => a + Object.values(s).reduce((b, r) => b + (r.stars || 0), 0),
    0,
  );
const arcAnyFC = () => Object.values(arcSave().songs).some((s) => Object.values(s).some((r) => r.fc));
const arcRank = () => RANKS.filter((r) => arcSave().xp >= r[0]).pop();
const themeOpen = (t) => (t.price ? !!(save.owned || {})[t.id] : t.fc ? arcAnyFC() : arcStars() >= t.need);
const stars5 = (n) => '★'.repeat(n) + '☆'.repeat(5 - n),
  starsH = (n) => '★'.repeat(n) + '<span style="opacity:.25">' + '★'.repeat(5 - n) + '</span>';
function arcSetup(G) {
  const th = THEMES.find((t) => t.id === arcSave().theme) || THEMES[0];
  $('cv').style.filter = th.f;
  $('arcHud').style.display = G ? 'flex' : 'none';
  $('arcNdlCap').textContent = 'CROWD';
  $('arcMidCap').textContent = 'OVERDRIVE';
  $('arcPower').style.background = '';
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
  $('arcStreak').textContent = '';
  $('arcStreakN').textContent = a.streak;
  $('arcNdl').setAttribute(
    'transform',
    'rotate(' + Math.round(-90 + 180 * Math.max(0, Math.min(1, a.meter))) + ' 38 40)',
  );
  {
    const mc = a.on ? UI.cyan : [UI.soft, UI.gold, UI.warn, UI.violet][Math.min(3, a.mult - 1)];
    $('arcDial').style.borderColor = mc;
    $('arcMult').style.color = mc;
  }
  const c = $('arcCrowd');
  c.style.width = Math.round(a.meter * 100) + '%';
  c.style.background = a.meter < 0.25 ? UI.bad : a.meter < 0.5 ? UI.gold : UI.good;
  $('arcPower').style.width = Math.round(a.power * 100) + '%';
  $('arcPower').style.boxShadow = a.on ? '0 0 10px ' + UI.cyan : 'none';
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
  const stepUp =
    (d === 2 || (d === 0 && (ARC.find((x) => x.id === id) || {}).mine)) &&
    !a.failed &&
    stars >= 3 &&
    (old.step || 0) < 2;
  (S.songs[id] = S.songs[id] || {})[d] = {
    step: (old.step || 0) + (stepUp ? 1 : 0),
    stars: Math.max(old.stars || 0, stars),
    score: Math.max(old.score || 0, a.failed ? 0 : a.score),
    fc: !!(old.fc || fc),
    ghost: !a.failed && a.score >= (old.score || 0) ? a.trace : old.ghost,
  };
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
  if (stepUp) news.push('Hard speeds up next time');
  $('arStars').innerHTML = starsH(stars);
  $('arHead').textContent = a.failed
    ? 'The crowd walked out'
    : fc
      ? 'FULL COMBO'
      : ['', 'You got through it', 'Decent set', 'The crowd is with you', 'Huge', 'Legendary'][stars];
  $('arScore').textContent = a.score.toLocaleString();
  $('arBody').innerHTML =
    `${song.title} · ${DIFF[d]}<br>${hit} of ${total} notes · best streak ${a.best}` +
    (a.failed
      ? `<br>You got ${Math.round(Math.max(0, Math.min(1, G.beat / G.end)) * 100)}% of the way through. Miss fewer in a row and the crowd stays.`
      : '') +
    (exLine(G) ? '<br>' + exLine(G) : '') +
    `<br>+${gain} arcade XP` +
    (news.length ? '<br><b style="color:' + UI.gold + '">' + news.join('<br>') + '</b>' : '');
  $('arAgain').onclick = () => startArcade(id, d);
  const nx = $('arNext');
  {
    let nd = RUNGS[RUNGS.indexOf(d) + 1];
    if (nd === 4 && !hasL(song)) nd = undefined;
    if (stepUp) nd = 2;
    nx.style.display = !a.failed && stars >= 3 && nd !== undefined ? '' : 'none';
    nx.textContent = stepUp ? 'Hard again, faster ▶' : 'Next rung: ' + DIFF[nd] + ' ▶';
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
  const lv = arcLv(s, listen && s.mine ? 3 : d);
  current = null;
  startGame(listen ? 'listen' : 'perform', null, {
    id: 'arc-' + id,
    title: s.title + ' · ' + DIFF[d],
    tempo: lv.tempo,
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
function renderArcade() {
  const S = arcSave(),
    tot = arcStars(),
    rk = arcRank(),
    nextR = RANKS.find((r) => r[0] > S.xp);
  $('arcRank').textContent = `${rk[1]} · ${S.xp} XP · ${tot} ★`;
  $('arcTop').innerHTML =
    `<button class="ghost" id="arcMic">${$('btnMic').textContent}</button>` +
    THEMES.map(
      (t) =>
        `<button class="${S.theme === t.id ? 'gold' : 'ghost'}" data-theme="${t.id}" ${themeOpen(t) ? '' : 'disabled style="opacity:.4"'}>${themeOpen(t) ? '' : '🔒 '}${t.name}</button>`,
    ).join('');
  $('arcNote').innerHTML =
    (nextR ? `Next rank, ${nextR[1]}, at ${nextR[0]} XP. ` : '') +
    'Five rungs a song: right hand slow, right hand, left hand, both hands slow, both hands.' +
    (mic
      ? ' <span style="color:' +
        UI.warn +
        '">On the microphone, Hard and Expert will miss notes you played: both hands need the cable.</span>'
      : '') +
    '<details class="more"><summary>How the rungs and the scoring work</summary><b>Easy:</b> the right hand, slow. <b>Medium:</b> the right hand at full speed. <b>Left hand:</b> the left hand alone, slow, so it knows its part before it has company. <b>Hard:</b> both hands at half speed; pass it with three stars and it speeds up, to 65% and then 80%. <b>Expert:</b> both hands at full speed, and on a real piano score that means every note the composer wrote. On your own files the slow rungs are set by how busy the song is, and Easy climbs too. Arrangements are tunes that were never piano pieces. Everything is in time. Hit streaks to multiply your score, play the gold phrases cleanly to charge overdrive (it switches on by itself and doubles your points), and keep the crowd meter off the floor.</details>';
  myDraw();
  show('arcade');
  window.scrollTo(0, 0);
}
function arcCards() {
  const tot = arcStars(),
    mineAll = ARC.filter((s) => s.mine),
    first = myFirst();
  $('arcList').innerHTML = TIERS.map((t, ti) => {
    const open = tot >= t.need,
      mine = mineAll
        .filter((s) => myTier(s) === ti)
        .sort((a, b) => myLocked(a) - myLocked(b) || myLevel(a) - myLevel(b) || (a.title < b.title ? -1 : 1));
    if (t.extra && !mine.length) return '';
    return (
      `<div class="tierH"><h2 class="disp">${t.name}</h2><span class="small">${open ? '' : '🔒 ' + (t.need - tot) + ' more ★ to unlock'}</span></div><div class="tierSongs">` +
      ARC.filter((s) => !s.mine && s.tier === ti)
        .map(
          (s) =>
            `<div class="card song${open ? '' : ' locked'}"><div class="t">${s.title}</div><div class="small"><b style="color:${s.real ? UI.good : '#a98bff'}">${s.real ? 'Real piano score' : 'Arrangement'}</b> · ${lvDots(s)} · ${s.by}, ${s.year}<details class="more"><summary>About this piece</summary>${s.blurb}${arcWhy(s.id)}${s.lic ? ` <span style="opacity:.75">Chart made from the Mutopia Project engraving by ${s.credit}, ${s.lic}.</span>` : ''}${s.dyn || (s.levels[2].pedal || []).length ? ' <i>Has ' + [s.dyn ? 'loud/soft marks' : '', (s.levels[2].pedal || []).length ? (s.pedalFrom === 'bar' ? 'suggested pedalling' : 'pedal marks') : ''].filter(Boolean).join(' and ') + '.</i>' : ''}</details></div><div class="lv">` +
            RUNGS.map((d) => {
              const r = arcRec(s.id, d),
                none = d === 4 && !hasL(s);
              return `<button ${open && !none ? '' : 'disabled'}${none ? ' style="opacity:.35"' : ''} data-song="${s.id}" data-d="${d}">${DIFF[d]}${r.fc ? ' ✦' : ''}<span style="display:block;font-size:10px;font-weight:400;letter-spacing:0;text-transform:none;opacity:.8">${none ? 'no left-hand part' : diffSub(s, d)}${d < 2 && s.levels[0].key && s.levels[0].key !== s.key ? ', easy key' : ''}${d === 3 && s.real ? ', as written' : ''}</span><small>${starsH(r.stars || 0)}</small>${r.score ? r.score.toLocaleString() : '&nbsp;'}</button>`;
            }).join('') +
            `</div>${open ? `<button class="ghost" data-listen="${s.id}" style="margin-top:8px;font-size:12px;padding:6px 10px">♪ Listen</button>` : ''}</div>`,
        )
        .join('') +
      mine.map((s) => myCard(s, open, t, tot, first)).join('') +
      '</div>'
    );
  }).join('');
}
function myDraw() {
  const el = $('arcMine');
  arcCards();
  if (!IMP) {
    el.innerHTML = '';
    return;
  }
  const mine = ARC.filter((s) => s.mine),
    nOpen = mine.filter((s) => !myLocked(s)).length;
  $('arcJump').innerHTML = mine.length
    ? `<button class="ghost" id="arcJumpB" style="font-size:12px;padding:6px 10px;margin:0 0 8px">＋ Bring in a song file ↓</button> <span class="small" style="color:var(--gold)">Your files: ${nOpen} unlocked, ${mine.length - nOpen} to earn · ${wallet().toLocaleString()} XP to spend</span>`
    : '';
  el.innerHTML = `<div class="tierH" id="mineH"><h2 class="disp" style="color:var(--gold)">Your files</h2><span class="small" id="mineNote">${mine.length} song${mine.length === 1 ? '' : 's'} from files you own, placed in the tiers above by how hard they are · ${cloud ? songsNote || 'syncing…' : 'kept on this device only'}</span></div><div class="card" style="margin:0 0 10px"><div class="rowb" style="align-items:center"><button class="gold" id="impPick">＋ Bring in a song file</button><span class="small" style="flex:1;min-width:200px">A MusicXML (.mxl) or MIDI (.mid) file you bought or downloaded with your own account. Pick one to check it first, or pick several at once and the game files them all. ${cloud ? 'With cloud save on, they reach your other devices by themselves.' : 'Turn on cloud save (the Cloud save button on the Journey map) and they reach your other devices by themselves.'}</span></div><p class="small" id="impMsg" style="color:${UI.warn};margin-top:6px">${impNote}</p></div>`;
}
function myCard(s, open, t, tot, first) {
  const lock = myLocked(s),
    pr = myPrice(s),
    lv = myLevel(s),
    can = wallet() >= pr,
    nv = myGroup(s).length;
  return (
    `<div class="card song mine" style="border-color:${lock || !open ? 'rgba(255,200,87,.35)' : 'var(--gold)'}">${renId === s.id ? `<div class="small" style="font-weight:700">Song name<input id="renT" maxlength="60" value="${hesc(s.name)}">Version<input id="renV" maxlength="30" value="${hesc(s.ver)}">Speed, in beats a minute<input id="renS" type="number" min="30" max="600" inputmode="numeric" value="${s.levels[2].tempo}"></div><div class="rowb" style="margin:8px 0"><button class="gold" data-rensave="${s.id}" style="font-size:12px;padding:6px 10px">Save</button><button class="ghost" data-rencancel="1" style="font-size:12px;padding:6px 10px">Cancel</button></div>` : `<div class="t">${hesc(s.title)}</div>`}<div class="small"><b style="color:var(--gold)">Your file · ${s.sing ? 'sing and play' : 'solo piano'}</b> · ${lvDots(s)}</div>${lock ? `<div class="rowb" style="margin:8px 0;align-items:center"><button class="gold" data-unlock="${s.id}" ${can ? '' : 'disabled'} style="font-size:12px;padding:6px 10px${can ? '' : ';opacity:.45'}">🔒 Unlock · ${pr.toLocaleString()} XP</button><span class="small" style="color:${UI.warn}">${can ? '' : (pr - wallet()).toLocaleString() + ' more XP to go. '}${nv > 1 ? 'Opens all ' + nv + ' versions. ' : ''}Listening is free.</span></div>${first === myKey(s) ? '<div class="small" style="color:' + UI.good + ';font-weight:700;margin:0 0 6px">★ Good one to unlock first: the gentlest of your locked songs.</div>' : ''}` : ''}${open ? '' : `<div class="small" style="color:${UI.warn};margin:6px 0">🔒 ${t.name} opens at ${t.need} ★: ${t.need - tot} more to go${lock ? ', as well as the XP' : ''}.</div>`}<div class="lv">` +
    RUNGS.map((d) => {
      const r = arcRec(s.id, d),
        off = lock || !open || (d < 2 && !s.hands.r) || (d > 1 && !s.hands.l);
      return `<button ${off ? 'disabled style="opacity:.4"' : ''} data-song="${s.id}" data-d="${d}">${DIFF[d]}${r.fc ? ' ✦' : ''}<span style="display:block;font-size:10px;font-weight:400;letter-spacing:0;text-transform:none;opacity:.8">${diffSub(s, d)}</span><small>${starsH(r.stars || 0)}</small>${r.score ? r.score.toLocaleString() : '&nbsp;'}</button>`;
    }).join('') +
    `</div><div class="rowb" style="margin-top:8px"><button class="ghost" data-listen="${s.id}" style="font-size:12px;padding:6px 10px">♪ Listen</button></div><details class="more"><summary>Details · rename · remove</summary><div class="small">${s.bars} bars · ${s.hands.r} right-hand and ${s.hands.l} left-hand notes${s.sing ? ' · the game plays the tune softly while you play the piano part' : ''}${s.lyr.length ? ' · words on screen' : ''}${(s.levels[2].pedal || []).length ? (s.pedalFrom === 'source' ? ' · pedal marks from your file' : ' · suggested pedalling') + ' on Hard and Expert' : ''}.</div><div class="rowb" style="margin-top:6px"><button class="ghost" data-ren="${s.id}" style="font-size:12px;padding:6px 10px">Rename · speed</button><button class="ghost" data-del="${s.id}" style="font-size:12px;padding:6px 10px">Remove</button></div></details></div>`
  );
}
$('arcJump').onclick = () => {
  const h = $('mineH');
  if (h && h.scrollIntoView) h.scrollIntoView();
};
$('arcList').onclick = $('arcMine').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  if (b.id === 'impPick') {
    impNote = '';
    $('impMsg').innerHTML = '';
    $('impFile').value = '';
    $('impFile').click();
  } else if (b.dataset.unlock) {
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
  } else if (b.dataset.ren) {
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
      P.m = Date.now();
      myStore();
      myLoad();
    }
    renId = null;
    myDraw();
    songsSync();
  } else if (b.dataset.listen)
    startArcade(b.dataset.listen, (ARC.find((x) => x.id === b.dataset.listen) || {}).mine ? 3 : 0, true);
  else if (b.dataset.song) startArcade(b.dataset.song, +b.dataset.d);
  else if (b.dataset.del) {
    if (b.dataset.sure) {
      mySongs = mySongs.filter((x) => x.id !== b.dataset.del);
      myGone.push(b.dataset.del);
      try {
        localStorage.setItem('koa_songs_gone', JSON.stringify(myGone));
      } catch (e) {}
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
async function impMany(files) {
  /* several files at once: each is filed with the game's own guess, no check screen */
  const added = [],
    fresh = [],
    notes = [],
    before = mySongs.slice();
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
      const was = mySongs.findIndex((x) => x.src && x.src.file === f.name);
      if (was >= 0) {
        const O = mySongs[was],
          N = IMP.pack(S);
        N.id = O.id;
        N.at = O.at;
        N.slot = O.slot || N.slot;
        N.title = O.title;
        N.ver = O.ver;
        N.m = Date.now();
        N.t1 = O.t1;
        mySongs[was] = N;
        fresh.push(N.title + (N.ver ? ' · ' + N.ver : ''));
      } else {
        mySongs.push(IMP.pack(S));
        added.push(S.title + (S.ver ? ' · ' + S.ver : ''));
      }
      if (R.warn.length) notes.push(f.name + ': ' + R.warn[0]);
    } catch (e) {
      notes.push(f.name + ': ' + ((e && e.message) || 'could not be read'));
    }
  }
  if ((added.length || fresh.length) && !myStore()) {
    mySongs = before;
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
        '">Already here, refreshed from the file (scores kept): ' +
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
    window.koaLog('import', (e && e.message) + ' [' + name + ']');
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
    `<div class="small">${hesc(R.file)}</div><div class="t" style="font-size:17px;font-weight:800">${hesc(R.title)}${R.by ? ' · ' + hesc(R.by) : ''}</div><p class="small">${R.fmt} · ${R.bars} bars in ${R.timeSig[0]}/${R.timeSig[1]} · key of ${R.key.replace('b', '♭').replace('#', '♯')} · ${R.tempoKnown ? 'speed from the file' : 'the file gives no speed, so 120 is a starting guess: change it below'}</p>`;
  $('impParts').innerHTML = R.parts
    .map(
      (p, i) =>
        `<div class="impRow"><span class="small"><b style="color:var(--ink)">${hesc(p.name)}</b><br>${p.n} notes · ${p.range}${p.poly === 1 ? ' · one note at a time' : ' · up to ' + p.poly + ' notes together'}${p.words ? ' · has the words' : ''}</span><select data-part="${i}">${ROLES.map((r) => `<option value="${r[0]}"${imp.roles[i] === r[0] ? ' selected' : ''}>${r[1]}</option>`).join('')}</select></div>`,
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
    (!(save.owned || {})[$('impSlot').value || myKey({ name: $('impTitle').value })]
      ? ' <b style="color:' +
        UI.warn +
        '">Not earned yet: you can save it and listen now. It is placed in an Arcade tier by how hard it is, as a gold card, and you unlock it there with XP.</b>'
      : '');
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
$('impBack').onclick = () => {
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
  } else if (b.dataset.theme) {
    arcSave().theme = b.dataset.theme;
    persist();
    renderArcade();
  }
};
$('arcBack').onclick = () => show('title');
$('arcToJ').onclick = () => $('btnStart').click();
$('arList').onclick = () => renderArcade();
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
