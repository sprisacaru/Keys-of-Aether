// Backstage: player card, shop, glossary, cards, daily setlist, mastery, celebration.
'use strict';
// ---------------- Backstage: player card, shop, glossary, daily setlist, mastery, celebration ----------------
const GLOSS = window.KOA_GLOSS || [],
  today = () => new Date().toLocaleDateString('en-CA');
const SHOP = [
  ...THEMES.filter((t) => t.price).map((t) => ({
    id: t.id,
    kind: 'Highway theme',
    name: t.name,
    price: t.price,
    d: 'Recolours the note highway in Journey and Arcade.',
  })),
  {
    id: 'snd-epiano',
    snd: 'epiano',
    kind: 'Piano sound',
    name: 'Electric piano',
    price: 500,
    d: 'Round and bell-like, the sound of seventies soul.',
  },
  {
    id: 'snd-musicbox',
    snd: 'musicbox',
    kind: 'Piano sound',
    name: 'Music box',
    price: 700,
    d: 'High, glassy and short. Für Elise as a jewellery box plays it.',
  },
  {
    id: 'snd-synth',
    snd: 'synth',
    kind: 'Piano sound',
    name: 'Synth lead',
    price: 900,
    d: 'Two detuned saw waves. Very 1984.',
  },
  {
    id: 'song-allofme',
    kind: 'Song slot',
    name: 'All of Me · John Legend',
    price: 0 /* free since 23 Dec 2026: it is the reason for the whole game, so nothing stands in front of it */,
    was: 3000,
    slot: true,
    d: 'The goal song, open from the start. You get the score yourself (a MusicXML or MIDI file) and bring it in on the Arcade screen, and the game turns it into an Arcade song.',
  },
  {
    id: 'song-firestone',
    kind: 'Song slot',
    name: 'Firestone · Kygo',
    price: 3000,
    slot: true,
    d: 'Encore song. Same route: your own file, through import.',
  },
  {
    id: 'song-nuvole',
    kind: 'Song slot',
    name: 'Nuvole Bianche · Einaudi',
    price: 3000,
    slot: true,
    d: 'Encore song. Same route: your own file, through import.',
  },
  {
    id: 'song-interstellar',
    kind: 'Song slot',
    name: 'Interstellar · Hans Zimmer',
    price: 3000,
    slot: true,
    d: 'The main theme from the 2014 film: a slow, repeating figure over long organ-like chords. Same route: your own file, through import.',
  },
  {
    id: 'song-barque',
    kind: 'The summit',
    name: "Une barque sur l'océan · Ravel",
    price: 8000,
    slot: true,
    d: 'From Miroirs, 1905: a boat on the open sea, painted in rolling arpeggios across the whole keyboard. Concert-pianist territory and the far end of the encore. It is in the public domain, so it can go into the Arcade as a real score once a clean public-domain engraving is found.',
  },
];
/* a song slot that costs nothing: its songs are open whatever the XP or the stars. The refund needs no saved mark: what
   was spent is worked out from today's prices, so 3,000 XP counts as unspent once, on every device, after any sync or
   restore. owned['song-allofme'] is kept as the record that he earned it. */
const freeSlot = (id) => SHOP.some((x) => x.id === id && x.slot && !x.price);
const totalXp = () => save.xp + arcSave().xp,
  spent = () =>
    SHOP.reduce((t, it) => t + ((save.owned || {})[it.id] ? it.price : 0), 0) +
    Object.keys(save.owned || {}).reduce(
      (t, k) => t + (k.slice(0, 3) === 'my:' && typeof save.owned[k] === 'number' ? save.owned[k] : 0),
      0,
    ),
  wallet = () => totalXp() - spent();
function mastery(id) {
  const r = rec(id),
    LS = SHRINES.find((x) => x.learn === id || (x.also || []).includes(id)),
    l = !LS || !!save.shrines[LS.id],
    f = !FEEL[id] || !!save.shrines['feel-' + id];
  const lvl = !(r.stars >= 1) ? 0 : r.stars < 3 ? 1 : !r.fast ? 2 : !(l && f) ? 3 : 4;
  return {
    lvl,
    icon: ['', '🥉', '🥈', '🥇', '👑'][lvl],
    name: ['Not cleared', 'Bronze', 'Silver', 'Gold', 'Crown'][lvl],
    next: [
      'clear it for Bronze',
      'three stars for Silver',
      'pass the ⚡ fast run for Gold',
      'finish Learn and Feel for the Crown',
      'fully mastered',
    ][lvl],
  };
}
function dailyGet() {
  if (!save.daily || save.daily.d !== today()) save.daily = { d: today(), r: 0, a: 0, f: 0, c: 0 };
  return save.daily;
}
function dailyMark(k) {
  const D = dailyGet();
  if (D[k]) return;
  D[k] = 1;
  if (D.r && D.a && D.f && !D.c) {
    D.c = 1;
    save.xp += 150;
  }
  persist();
}
const dailyHtml = () => {
  weekGet();
  const D = dailyGet(),
    b = (k, t) => `<span style="white-space:nowrap">${D[k] ? '☑' : '☐'} ${t}</span>`;
  return `<b>Today's setlist</b> ${b('r', 'Practise: a reps round')} · ${b('f', 'Feel: a take or a two-players pick')} · ${b('a', 'Arcade: finish a song')}${D.c ? ' · <b style="color:var(--gold)">done, +150 XP</b>' : ' · all three: +150 XP'}`;
};
function badges() {
  const o = order(),
    cleared = o.filter((id) => starsOf(id) >= 1).length,
    passed = SHRINES.filter((S) => save.shrines[S.id]).length,
    feels = o.filter((id) => save.shrines['feel-' + id]).length,
    A = arcSave(),
    fc = arcAnyFC(),
    crowns = o.filter((id) => mastery(id).lvl === 4).length;
  return [
    ['First lesson', 'Pass any lesson', passed >= 1],
    ['Scholar', 'Pass every lesson in region 1', passed >= SHRINES.length && SHRINES.length > 0],
    ['First light', 'Clear your first stop', cleared >= 1],
    ['The Silence breaks', 'Beat the region 1 boss', starsOf(bossId()) >= 1],
    ['World 1 clear', 'Clear every stop', cleared >= o.length],
    ['Reader', 'Pass the reading trial', starsOf('trial-r1') >= 1],
    ['From the soul', 'Do Feel on five stops', feels >= 5],
    ['On stage', 'Earn 8 Arcade stars', arcStars() >= 8],
    ['Flawless', 'Full combo on any Arcade song', fc],
    ['Crowned', 'Earn a Crown on any stop', crowns >= 1],
    ['Regular', 'Seven-day streak', save.streak.count >= 7],
    ['Level 10', 'Reach level 10', 1 + Math.floor(save.xp / 200) >= 10],
  ];
}
const PEOPLE = [
  [
    'Pythagoras',
    'c. 570 to 495 BC',
    () => !!save.shrines['ln-r1-01'],
    'Pass lesson 1',
    `Tradition credits him with noticing that a string half as long sounds an octave higher, and two thirds as long a fifth. The famous story that he worked it out from blacksmiths' hammers is a legend, and the physics in it is wrong. The ratios are right.`,
  ],
  [
    'Guido of Arezzo',
    'c. 991 to after 1033',
    () => !!save.shrines['ln-r1-05'],
    'Pass lesson 5',
    `A Benedictine monk and choir teacher who was tired of singers needing years to learn chants by ear. He drew lines to fix how high each note sat, and named the notes ut, re, mi, fa, sol, la after the opening syllables of a hymn. Do, re, mi comes from him.`,
  ],
  [
    'Bartolomeo Cristofori',
    '1655 to 1731',
    () => !!save.shrines['ln-r1-12'],
    'Pass the lesson on loud and soft',
    `Born in Padua, and from 1688 keeper of instruments to Prince Ferdinando de' Medici in Florence. A Medici inventory of 1700 lists a keyboard instrument "newly invented by Bartolomeo Cristofori", with hammers in place of a harpsichord's plucking quills, so that it could play soft or loud depending on touch. It was soon being described as a harpsichord "col piano e forte", with soft and loud. The name got shortened.`,
  ],
  [
    'Ludwig van Beethoven',
    '1770 to 1827',
    () => starsOf(bossId()) >= 1,
    'Beat the region 1 boss',
    `He was almost completely deaf when the Ninth Symphony was first performed in 1824, and by the usual account had to be turned around to see the audience applauding. Für Elise, written in 1810, was not published until 1867, forty years after he died. The scholar who found the manuscript copied it out, and the manuscript has not been seen since.`,
  ],
  [
    'Johann Sebastian Bach',
    '1685 to 1750',
    () => arcRecAny('prel'),
    'Earn a star on Prelude in C',
    `The Prelude in C opens The Well-Tempered Clavier of 1722, a book with a prelude and fugue in every one of the 24 keys. It was a demonstration that a keyboard could be tuned to play in all of them, and it became the daily bread of pianists ever after.`,
  ],
  [
    'Friedrich Burgmüller',
    '1806 to 1874',
    () => arcRecAny('arab'),
    "Earn a star on L'Arabesque",
    `A German composer who moved to Paris and made his living teaching. His 25 Easy and Progressive Studies, Opus 100, have been on beginners' music stands since the 1850s, because each one is a real piece that happens to teach one thing.`,
  ],
  [
    'Edvard Grieg',
    '1843 to 1907',
    () => arcRecAny('king'),
    'Earn a star on Mountain King',
    `He wrote In the Hall of the Mountain King in 1875 for Ibsen's play Peer Gynt, first staged in 1876. He told a friend it so reeked of cow-pies and exaggerated Norwegian-ness that he could not bear to hear it, and hoped the irony would come through. It became one of the most recognised tunes ever written. Composers do not get to choose.`,
  ],
  [
    'Erik Satie',
    '1866 to 1925',
    () => arcRecAny('gym'),
    'Earn a star on Gymnopédie No. 1',
    `He published the first of the Gymnopédies in 1888, in his early twenties, while playing piano in the cabarets of Montmartre. At a time when music was getting bigger and louder, he wrote three slow, bare pieces that barely move. Ambient music starts here.`,
  ],
  [
    'Scott Joplin',
    'c. 1868 to 1917',
    () => arcRecAny('entertainer'),
    'Earn a star on The Entertainer',
    `The king of ragtime published The Entertainer in 1902. It was half forgotten until the film The Sting used it in 1973 and sent it into the top ten seventy years late. He was awarded a Pulitzer Prize in 1976, nearly sixty years after his death.`,
  ],
  [
    'Claude Debussy',
    '1862 to 1918',
    () => arcRecAny('clair'),
    'Earn a star on Clair de Lune',
    `Clair de lune is the third movement of his Suite bergamasque, begun around 1890 and not published until 1905. The title, "moonlight", comes from a poem by Paul Verlaine. He disliked being called an Impressionist. Everyone did it anyway.`,
  ],
];
const arcRecAny = (id) => [0, 1, 2, 3, 4].some((d) => (arcRec(id, d).stars || 0) >= 1);
const WEEK_GOAL = 1200,
  weekKey = () => {
    const d = new Date(),
      day = (d.getDay() + 6) % 7;
    d.setDate(d.getDate() - day);
    return d.toLocaleDateString('en-CA');
  };
function weekGet() {
  const k = weekKey();
  if (!save.week || save.week.k !== k) {
    save.week = { k, x0: totalXp() };
  }
  return { got: Math.max(0, totalXp() - save.week.x0), goal: WEEK_GOAL };
}
/* ---------- The road to All of Me: the headline goal as six steps, all worked out from what is already saved ----------
   Nothing new is stored. The song itself comes only from his own file (never from this repo). */
function roadAom() {
  /* the menu knows the stops before the Journey is opened; World 1's two All of Me stops are not part of this step
     (they need the file, which is step 4) */
  const o = ((index ? order() : menuStops) || []).filter((id) => !/-aom/.test(id)),
    cleared = o.filter((id) => starsOf(id) >= 1).length,
    w = save.warm || {},
    stg =
      (w.stage || {})[0] || 0 /* the warm-up's first progression is the four chords of the easy version */,
    mine = ARC.filter((s) => s.mine && (myKey(s) === 'song-allofme' || /all of me/i.test(s.title || ''))),
    best = (d) => Math.max(0, ...mine.map((s) => arcRec(s.id, d).stars || 0)),
    R = [0, 1, 4, 2, 3].map((d) => [DIFF[d], best(d)]),
    rungsDone = R.filter((r) => r[1] >= 1).length,
    first = heartLevel('ode').best;
  const steps = [
    {
      t: 'The ground floor',
      d: 'Clear the stops of World 1 on the Journey: the keys, the five-finger position, the left hand, both hands together. Its final boss is the opening of All of Me itself.',
      a: cleared,
      b: o.length || 1 /* until the stops are known, not done */,
    },
    {
      t: 'The four chords',
      d: 'The chord drill in the Warm-up starts on Em, C, G and D: the chords under the easy version. Climb all its steps.',
      a: Math.min(stg, WSTAGE.length),
      b: WSTAGE.length,
    },
    {
      t: 'One piece by heart',
      d: 'Learn how to memorise on something short: Ode to Joy, from the By heart door, played through with nothing on the screen.',
      a: first >= 2 ? 1 : 0,
      b: 1,
    },
    {
      t: 'Your score',
      d: 'Bring in the score you bought or downloaded (MusicXML or MIDI) on the Arcade screen.',
      a: mine.length ? 1 : 0,
      b: 1,
    },
    {
      t: 'Up the rungs',
      d: 'Easy, Medium, Left hand, Hard, Expert: at least one star on each.',
      a: rungsDone,
      b: 5,
      note: mine.length ? R.map((r) => r[0] + ' ' + r[1] + '★').join(' · ') : '',
    },
    {
      t: 'All of Me, without the game',
      d: 'From memory, with nothing on the screen, and still there a week later. By heart will take your own file in a later update. Singing over it is yours to add or leave.',
      a: Math.max(0, ...mine.map((s) => heartLevel(s.id).best)) >= 3 ? 1 : 0,
      b: 1,
    },
  ];
  const at = steps.findIndex((x) => x.a < x.b);
  return { steps, at: at < 0 ? steps.length : at };
}
/* where the XP went: everything earned, each thing bought with its price, and what is left */
function xpHtml() {
  const own = save.owned || {},
    rows = SHOP.filter((it) => own[it.id] && it.price).map((it) => [it.name, it.price]);
  for (const k in own)
    if (k.slice(0, 3) === 'my:' && typeof own[k] === 'number') {
      const s = ARC.find((x) => x.mine && myKey(x) === k);
      rows.push([(s ? s.title : 'One of your files') + ' (your file, unlocked)', own[k]]);
    }
  const back = SHOP.filter((it) => own[it.id] && it.was);
  return `<div class="card" id="xpCard"><h2 class="disp">Where your XP went</h2><p>${totalXp().toLocaleString()} XP earned, ${spent().toLocaleString()} spent, <b style="color:var(--gold)">${wallet().toLocaleString()} to spend</b>.</p>${
    rows.length
      ? `<div class="small" style="margin-top:6px">${rows.map((r) => `${hesc(r[0])} · ${r[1].toLocaleString()} XP`).join('<br>')}</div>`
      : '<p class="small">Nothing bought yet.</p>'
  }${back.map((it) => `<p class="small" style="margin-top:8px;color:var(--gold)">${hesc(it.name)}: the ${it.was.toLocaleString()} XP you spent on it is back in your purse. The song is free now, and it stays marked as earned.</p>`).join('')}<p class="small" style="margin-top:8px">Earned XP never goes down; spending only moves it into what you bought. XP earned on two devices before they sync is counted once, from the device with more.</p></div>`;
}
function roadHtml() {
  const R = roadAom();
  return `<div class="card" id="roadAom"><h2 class="disp">The road to All of Me · step ${Math.min(R.at + 1, 6)} of 6</h2>${R.steps
    .map((x, i) => {
      const done = x.a >= x.b,
        cur = i === R.at;
      return `<div class="roadS${done ? ' done' : cur ? ' cur' : ''}"><span class="roadN">${done ? '✓' : i + 1}</span><div><b>${x.t}</b>${x.b > 1 ? ` <span class="small">· ${x.a} of ${x.b}</span>` : ''}<div class="small">${x.d}${x.note ? ` <i>${x.note}</i>` : ''}</div>${x.b > 1 && !done ? `<div class="bar"><i style="width:${Math.round((100 * x.a) / x.b)}%"></i></div>` : ''}</div></div>`;
    })
    .join(
      '',
    )}<p class="small" style="margin-top:8px">This road is the easy version in G that you own. The original is in A flat, four flats, with left-hand patterns and a swing that later regions teach.</p></div>`;
}
let hubFrom = 'map',
  hubTab = 'card';
function hubDraw() {
  [...$('hubTabs').children].forEach((b) => {
    b.className = 'hTab' + (b.dataset.tab === hubTab ? ' on' : '');
  });
  const o = order(),
    el = $('hubBody'),
    pct = (a, b) => (b ? Math.round((100 * a) / b) : 0),
    bar = (t, a, b, note) =>
      `<div class="small"><b style="color:var(--ink)">${t}</b> · ${a} of ${b} · ${note}</div><div class="bar"><i style="width:${pct(a, b)}%"></i></div>`;
  /* the panel at the top of every tab: rank, what has been earned, and what there is to spend */
  const rkNow = arcRank(),
    rkNext = RANKS.find((r) => r[0] > arcSave().xp),
    rkFrom = rkNow[0],
    rankPanel = `<div class="gPanel hRank"><div class="hrL"><span class="rLab">Rank</span><span class="hrName">${rkNow[1]}</span><span class="hrSub">${rkNext ? rkNext[1] + ' at ' + rkNext[0].toLocaleString() + ' Arcade XP' : 'The top rank'}</span></div><div class="hrM"><div class="hrBar"><i style="width:${rkNext ? Math.min(100, Math.round((100 * (arcSave().xp - rkFrom)) / (rkNext[0] - rkFrom))) : 100}%"></i></div><span class="hrSub">${totalXp().toLocaleString()} XP earned · ${arcStars()} stars</span></div><div class="hrR"><span class="rLab">To spend</span><span class="hrXp">${wallet().toLocaleString()} XP</span></div></div>`;
  $('hubXp').innerHTML = xpChip();
  if (hubTab === 'card') {
    const B = badges();
    el.innerHTML =
      rankPanel +
      `<div class="card"><h2 class="disp">Level ${1 + Math.floor(save.xp / 200)} · day streak ${streakNow()}</h2><p>Journey ${save.xp.toLocaleString()} XP · Arcade ${arcSave().xp.toLocaleString()} XP</p><p class="small" style="margin-top:8px">${dailyHtml()}</p><div class="small" style="margin-top:10px"><b style="color:var(--ink)">This week</b> · ${Math.min(weekGet().got, weekGet().goal)} of ${weekGet().goal} XP${weekGet().got >= weekGet().goal ? ' · <b style="color:var(--gold)">goal met</b>' : ''}</div><div class="bar"><i style="width:${Math.min(100, Math.round((100 * weekGet().got) / weekGet().goal))}%"></i></div></div>
        ${roadHtml()}${xpHtml()}<div class="card"><h2 class="disp">The three goals · world 1 of 7</h2>${bar('Play the piano', o.filter((id) => starsOf(id) >= 1).length, o.length, 'stops cleared')}${bar('Understand the why', SHRINES.filter((S) => save.shrines[S.id]).length, SHRINES.length, 'lessons passed')}${bar('Feel it', o.filter((id) => save.shrines['feel-' + id]).length, o.length, 'Feel parts done')}<p class="small">The finish line is the end of region 7: explain why the piano is the way it is, and play Für Elise complete and All of Me in full. Reading sheet music is optional: switch it on in the play screen whenever you are curious, and take it up properly later if you want to. Beyond it, the encore, and at the very top Ravel's Une barque sur l'océan.</p></div>
        <div class="card"><h2 class="disp">Badges · ${B.filter((b) => b[2]).length} of ${B.length}</h2><div class="grid2">${B.map((b) => `<div class="badge${b[2] ? '' : ' off'}"><b>${b[2] ? '🏅' : '🔒'} ${b[0]}</b><div class="small">${b[1]}</div></div>`).join('')}</div></div>`;
  }
  if (hubTab === 'mastery') {
    el.innerHTML =
      rankPanel +
      `<p class="arcLine">Bronze: cleared. Silver: three stars. Gold: the fast run too. Crown: with Learn and Feel done.</p><div class="card"><h2 class="disp">Mastery</h2><div class="grid2">${o
        .map((id) => {
          const m = mastery(id);
          return `<div class="badge${m.lvl ? '' : ' off'}"><b>${m.icon || '·'} ${lessons[id].title.replace(/^(BOSS|HEROIC|SONG) · /, '')}</b><div class="small">${m.name} · ${m.next}</div></div>`;
        })
        .join('')}</div></div>`;
  }
  if (hubTab === 'health') {
    el.innerHTML = `<div class="card"><h2 class="disp">Health</h2>${(() => {
      let L = [];
      try {
        L = JSON.parse(localStorage.getItem('koa_errlog') || '[]');
      } catch (e) {}
      return L.length
        ? `<p class="small">${L.length} problem${L.length > 1 ? 's' : ''} recorded on this device. Send these to Claude and they get fixed.</p><div class="small" id="hlText" style="margin-top:8px;font-family:monospace;white-space:pre-wrap;color:#ffd0e8">${L.map((x) => x.t + '  ' + x.w + ': ' + String(x.m).replace(/</g, '&lt;') + (x.n > 1 ? '  ×' + x.n : '')).join('\n')}</div><div class="rowb" style="margin-top:10px"><button data-health="copy">Copy the list</button><button data-health="clear" class="ghost">Clear</button></div>`
        : '<p class="small">No problems recorded on this device. If something breaks, it is written down here so it can be fixed.</p>';
    })()}<p class="small" style="margin-top:10px">${cloud ? "With cloud save on, this list and how the game runs here (frame rate and timing per run, the keyboard's name, the screen size) are copied to a diagnostics file in your private save repo, so Claude can read them. No notes or songs go with it." : 'With cloud save on, this list and how the game runs here would be copied to your private save repo, so Claude can read them.'}</p></div>`;
  }
  if (hubTab === 'shop') {
    const S = arcSave(),
      item = (kind, name, d, foot) =>
        `<div class="gPanel hItem" title="${hesc(d || '')}"><span class="rLab">${kind}</span><span class="hiName">${name}</span><div class="hiFoot">${foot}</div></div>`;
    el.innerHTML =
      rankPanel +
      '<p class="arcLine">Spending never lowers your rank. Songs you bring in are unlocked on their cards in the Arcade.</p><div class="hGrid">' +
      item(
        'Piano sound',
        'Grand piano',
        'Real recordings of a grand piano.',
        `<span class="ok">Yours</span><button data-use="default-sound" class="mBtn${(save.sound || 'grand') === 'grand' ? ' gold' : ''}">${(save.sound || 'grand') === 'grand' ? 'In use' : 'Use'}</button>`,
      ) +
      item(
        'Note colours',
        'Neon',
        'The colours the game starts with.',
        `<span class="ok">Yours</span><button data-use="default-theme" class="mBtn${(S.theme || 'neon') === 'neon' ? ' gold' : ''}">${(S.theme || 'neon') === 'neon' ? 'In use' : 'Use'}</button>`,
      ) +
      SHOP.map((it) => {
        const own = !!(save.owned || {})[it.id],
          using = own && (it.snd ? save.sound === it.snd : S.theme === it.id);
        return item(
          it.kind === 'Highway theme' ? 'Note colours' : it.kind,
          it.name,
          it.d,
          it.soon
            ? `<button class="mBtn" disabled>${it.price.toLocaleString()} XP · locked for now</button>`
            : it.slot && (own || !it.price)
              ? `<span class="ok">${own ? 'Earned' : 'Open'}</span><span class="hiHint">${mySongs.some((x) => x.slot === it.id) ? 'It is in your Arcade, as a gold card in its tier.' : 'Now bring your file in: the button at the top of the Arcade.'}</span>`
              : own
                ? `<span class="ok">Yours</span><button data-use="${it.id}" class="mBtn${using ? ' gold' : ''}">${using ? 'In use' : 'Use'}</button>`
                : `<button data-buy="${it.id}" class="mBtn gold" ${wallet() >= it.price ? '' : 'disabled'}>${it.price.toLocaleString()} XP</button>`,
        );
      }).join('') +
      '</div><p class="arcLine dim">Ember, Emerald and Gold note colours are earned with Arcade stars and chosen at the foot of the Arcade. The Grand piano sound is real recordings of a Yamaha C5: Salamander Grand Piano by Alexander Holm, CC BY 3.0.</p>';
  }
  if (hubTab === 'cards') {
    const ICON = ['🎵', '🎹', '🔤', '⏱', '📈', '🪜', '🎼', '🤝', '🎸', '🎉', '💌', '🔊'],
      got = SHRINES.filter((S) => save.shrines[S.id]).length,
      heardN = o.filter((id) => save.shrines['heard-' + id]).length;
    el.innerHTML = `<div class="card"><h2 class="disp">Idea cards · ${got} of ${SHRINES.length}</h2><p class="small">One card for each lesson you pass: the one idea worth keeping from it.</p><div class="grid2" style="margin-top:10px">${SHRINES.map((S, i) => (save.shrines[S.id] ? `<div class="badge" style="border-color:var(--gold)"><div style="font-size:26px">${ICON[i % ICON.length]}</div><b>${S.short}</b><div class="small" style="margin-top:4px;color:${UI.soft}">${S.takeaway}</div></div>` : `<div class="badge off"><div style="font-size:26px">🂠</div><b>Lesson ${i + 1}</b><div class="small">Pass the lesson to turn this card over.</div></div>`)).join('')}</div></div>
        <div class="card"><h2 class="disp">People · ${PEOPLE.filter((p) => p[2]()).length} of ${PEOPLE.length}</h2><p class="small">The people behind what you are learning. Each one is earned.</p><div class="grid2" style="margin-top:10px">${PEOPLE.map((p) => (p[2]() ? `<div class="badge" style="border-color:var(--accent)"><b>${p[0]}</b><div class="small" style="color:var(--accent)">${p[1]}</div><div class="small" style="margin-top:4px;color:${UI.soft}">${p[4]}</div></div>` : `<div class="badge off"><b>🔒 ${p[0]}</b><div class="small">${p[3]}</div></div>`)).join('')}</div></div>
        <div class="card"><h2 class="disp">Listening log · ${heardN} of ${o.filter((id) => FEEL[id]).length}</h2><p class="small">Each stop's Feel part names one real piece. Go and hear it, then tick it here for 10 XP.</p>${
          o
            .filter((id) => FEEL[id])
            .map((id) => {
              const open = !!save.shrines['feel-' + id] || starsOf(id) >= 1,
                h = !!save.shrines['heard-' + id];
              return open
                ? `<div style="margin-top:12px"><b>${FEEL[id].listen.piece}</b><div class="small">${FEEL[id].listen.what}</div><button data-heard="${id}" class="${h ? 'gold' : ''}" style="margin-top:6px">${h ? 'Heard it ✓' : 'I listened to it'}</button></div>`
                : '';
            })
            .join('') || '<p class="small">Nothing yet. Do the Feel part of a stop.</p>'
        }</div>`;
  }
  if (hubTab === 'gloss') {
    const open = (t) => t.g === 'game' || !!save.shrines[t.after],
      mine = GLOSS.filter((t) => !t.g && open(t)),
      locked = GLOSS.filter((t) => !open(t)).length,
      dl = (L) => '<dl class="gl">' + L.map((t) => `<dt>${t.t}</dt><dd>${t.d}</dd>`).join('') + '</dl>';
    el.innerHTML = `<div class="card"><h2 class="disp">Music words you have learned · ${mine.length}</h2>${mine.length ? dl(mine) : '<p class="small">None yet. Each lesson you pass adds its words here.</p>'}${locked ? `<p class="small" style="margin-top:12px">🔒 ${locked} more waiting in lessons you have not passed yet.</p>` : ''}</div><div class="card"><h2 class="disp">How the game talks</h2>${dl(GLOSS.filter((t) => t.g === 'game'))}</div>`;
  }
}
async function openHub(from, tab) {
  hubFrom = from;
  hubTab = tab || 'card';
  if (!index) {
    try {
      await loadLessons();
    } catch (e) {
      return;
    }
  }
  hubDraw();
  show('hub');
}
$('hubTabs').onclick = (e) => {
  const b = e.target.closest('button');
  if (b) {
    hubTab = b.dataset.tab;
    hubDraw();
    window.scrollTo(0, 0);
  }
};
$('hubBody').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const S = arcSave();
  if (b.dataset.heard) {
    const k = 'heard-' + b.dataset.heard;
    if (!save.shrines[k]) {
      save.shrines[k] = true;
      save.xp += 10;
      save.stats.feeling = (save.stats.feeling || 0) + 1;
      persist();
      chime(true);
    }
  }
  if (b.dataset.health === 'clear') {
    try {
      localStorage.removeItem('koa_errlog');
    } catch (e) {}
  }
  if (b.dataset.health === 'copy') {
    const t = ($('hlText') || {}).textContent || '';
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t);
      else {
        const ta = document.createElement('textarea');
        ta.value = t;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      b.textContent = 'Copied ✓';
    } catch (e) {
      b.textContent = 'Select the text and copy it';
    }
    return;
  }
  if (b.dataset.buy) {
    const it = SHOP.find((x) => x.id === b.dataset.buy);
    if (!it || it.soon || wallet() < it.price) return;
    save.owned = save.owned || {};
    save.owned[it.id] = true;
    if (it.snd) {
      save.sound = it.snd;
      prefSet('sound');
    } else if (!it.slot) {
      S.theme = it.id;
      prefSet('theme');
    }
    persist();
    chime(true);
    confetti();
  }
  if (b.dataset.use) {
    const id = b.dataset.use,
      it = SHOP.find((x) => x.id === id);
    if (id === 'default-sound') save.sound = 'grand';
    else if (id === 'default-theme') S.theme = 'neon';
    else if (it && it.snd) save.sound = it.snd;
    else if (it) S.theme = it.id;
    prefSet(id === 'default-sound' || (it && it.snd) ? 'sound' : 'theme');
    persist();
    if (!ctx) initAudio();
    [60, 64, 67].forEach((m, i) => setTimeout(() => tone(m, 0.6, 0.8), i * 140));
  }
  hubDraw();
};
$('hubBack').onclick = () => {
  if (hubFrom === 'arcade') renderArcade();
  else if (hubFrom === 'title') show('title');
  else renderMap();
};
$('btnMenuHub').onclick = () => {
  initAudio();
  openHub('title');
};
function toast(t) {
  let el = $('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.style.cssText =
      'position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:60;background:' +
      UI.panel +
      ';border:1px solid ' +
      UI.gold +
      ';color:' +
      UI.gold +
      ';padding:12px 18px;border-radius:12px;font-weight:800;letter-spacing:1px;text-align:center;max-width:90%;transition:opacity .6s';
    document.body.appendChild(el);
  }
  el.textContent = t;
  el.style.opacity = 1;
  clearTimeout(el._t);
  el._t = setTimeout(() => {
    el.style.opacity = 0;
  }, 4500);
}
let mapSang = 0;
function mapColour() {
  const w = $('mapSky'),
    o = order(),
    cl = o.filter((id) => starsOf(id) >= 1).length,
    boss = starsOf(bossId()) >= 1,
    gray = 0,
    set = (g) => {
      /* the picture's own brightening, from the design, with the grey laid over it while the Silence holds */
      w.style.filter = 'brightness(1.25) saturate(' + (1.2 * (1 - g)).toFixed(2) + ')';
    },
    motif = (v) =>
      [64, 64, 65, 67, 67, 65, 64, 62, 60, 60, 62, 64, 64, 62, 62].forEach((m, i) =>
        setTimeout(
          () => {
            if ($('map').classList.contains('on')) tone(m, v, i === 14 ? 1.6 : 0.5);
          },
          i * 300 + (i >= 13 ? 150 : 0),
        ),
      );
  if (boss && !save.shrines['colour-r1']) {
    save.shrines['colour-r1'] = true;
    persist();
    w.style.transition = 'none';
    set(0.7);
    setTimeout(() => {
      w.style.transition = 'filter 3.5s';
      set(0);
      toast('The Silence is broken. Colour and music return to Middle C Village.');
      if (ctx) motif(0.5);
      mapSang = Date.now();
      setTimeout(confetti, 1200);
    }, 700);
    return;
  }
  set(gray);
  if (boss && ctx && Date.now() - mapSang > 120000) {
    mapSang = Date.now();
    motif(0.22);
  }
}
function confetti() {
  let c = $('confetti');
  if (!c) {
    c = document.createElement('canvas');
    c.id = 'confetti';
    document.body.appendChild(c);
  }
  const W = (c.width = window.innerWidth),
    H = (c.height = window.innerHeight),
    x = c.getContext('2d'),
    cols = [UI.accent, UI.accent2, UI.gold, UI.good, UI.accent2Deep],
    P = Array.from({ length: 110 }, () => ({
      x: W / 2 + (Math.random() - 0.5) * W * 0.3,
      y: H * 0.32,
      vx: (Math.random() - 0.5) * 13,
      vy: -Math.random() * 13 - 3,
      s: 4 + Math.random() * 6,
      r: Math.random() * 6,
      c: cols[Math.floor(Math.random() * 5)],
    })),
    t0 = performance.now();
  c.style.display = '';
  (function step(now) {
    const t = (now - t0) / 1000;
    x.clearRect(0, 0, W, H);
    if (t > 2.4) {
      c.style.display = 'none';
      return;
    }
    P.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.42;
      p.vx *= 0.99;
      p.r += 0.2;
      x.save();
      x.translate(p.x, p.y);
      x.rotate(p.r);
      x.globalAlpha = Math.max(0, 1 - t / 2.4);
      x.fillStyle = p.c;
      x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      x.restore();
    });
    requestAnimationFrame(step);
  })(t0);
}
function celebrate(screen) {
  const el = $(screen === 'arcRes' ? 'arStars' : 'resStars'),
    tn = el.firstChild;
  if (!tn || tn.nodeType !== 3) return;
  const txt = tn.nodeValue,
    n = (txt.match(/★/g) || []).length;
  if (!n && !/☆/.test(txt)) return;
  let k = 0;
  const frag = document.createElement('span');
  frag.innerHTML = [...txt]
    .map((ch) =>
      ch === '★'
        ? `<span class="starPop" style="animation-delay:${(k++ * 0.28).toFixed(2)}s">★</span>`
        : ch === '☆'
          ? '<span class="starOff">★</span>'
          : ch,
    )
    .join('');
  el.replaceChild(frag, tn);
  if (!n) return;
  for (let i = 0; i < n; i++) setTimeout(() => tone(76 + [0, 4, 7, 12, 16][i % 5], 0.55, 0.5), 280 * i + 120);
  const big = screen === 'arcRes' ? n >= 3 : n >= 2;
  if (big) setTimeout(confetti, 280 * (n - 1) + 200);
}
