// By heart: the screen, the practice runs with less and less help, and the performance with nothing on the screen.
// The rules (what comes next, what is saved, how a performance is judged) are in js/heart.js.
'use strict';
let hv = null; /* what the By heart screen is showing: { st, view, … } */
const hEsc = (t) => hesc(String(t));
const hBars = (p) => 'Bars ' + p.bars[0] + ' to ' + p.bars[1];
const hPart = (id) => hv.st.parts.find((p) => p.id === id);
function dayWord(k) {
  const n = dayNum(k) - dayNum(today());
  if (n <= 0) return 'today';
  if (n === 1) return 'tomorrow';
  const d = new Date(dayNum(k) * 864e5);
  return n < 7
    ? 'on ' + d.toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' })
    : 'on ' + d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
}

/* ---------- pictures: the shape of a phrase, drawn from its notes ---------- */
/* o: { from, to: beats; w, h; hand; lit: notes to draw in gold; lo, hi; left: draw the left hand's home or away boxes } */
function heartShape(notes, o) {
  const N = notes.filter((n) => !o.hand || (o.hand === 'L') === (n.hand === 'L')),
    lo = o.lo != null ? o.lo : Math.min(...N.map((n) => n.pitch)),
    hi = o.hi != null ? o.hi : Math.max(...N.map((n) => n.pitch)),
    X = (b) => (o.x || 0) + ((b - o.from) / (o.to - o.from)) * o.w,
    rowH = Math.min(o.th || 10, o.h / (hi - lo + 1)),
    Y = (m) => (o.y || 0) + (o.h - rowH) * (1 - (m - lo) / Math.max(1, hi - lo));
  return N.map((n) => {
    const w = Math.max(4, X(n.start + n.len) - X(n.start) - 3),
      gold = o.lit && o.lit(n);
    return `<rect data-hn="${n.start}:${n.pitch}" x="${X(n.start).toFixed(1)}" y="${Y(n.pitch).toFixed(1)}" width="${w.toFixed(1)}" height="${rowH.toFixed(1)}" rx="${(rowH / 2).toFixed(1)}" class="${gold ? 'hg' : n.hand === 'L' ? 'hl' : 'hr'}"/>`;
  }).join('');
}
/* the picture beside an explanation: the phrase large, with what matters marked, and its bars underneath */
function heartPic(p, pic) {
  const st = hv.st,
    W = 560,
    H = 190,
    from = p.at,
    to = p.bars[1] * st.bar,
    bw = W / (p.bars[1] - p.bars[0] + 1),
    vs = pic.vs && st.parts.find((x) => x.id === pic.vs),
    N = p.notes.filter((n) => (pic.hand === 'L') === (n.hand === 'L')),
    pitches = N.concat(vs ? vs.notes.filter((n) => (pic.hand === 'L') === (n.hand === 'L')) : []).map(
      (n) => n.pitch,
    ),
    lo = Math.min(...pitches),
    hi = Math.max(...pitches),
    fresh = p.diff && vs ? new Set(p.diff.fresh) : null,
    lit = fresh ? (n) => fresh.has(n) : pic.mark === 'low' ? (n) => n.pitch === lo : () => false,
    lines = Array.from(
      { length: p.bars[1] - p.bars[0] + 2 },
      (_, i) => `<line x1="${i * bw}" x2="${i * bw}" y1="0" y2="100%" class="hbl"/>`,
    ).join(''),
    row = (q, h, y, l) =>
      heartShape(q.notes, {
        hand: pic.hand,
        from: q.at,
        to: q.bars[1] * st.bar,
        w: W,
        h,
        y,
        th: 15,
        lo,
        hi,
        lit: l,
      });
  let body, HH;
  if (vs) {
    HH = 250;
    body = `<text x="4" y="16" class="htx">${hEsc(vs.name)}</text>${row(vs, 78, 26, null)}<text x="4" y="144" class="htx">${hEsc(p.name)}</text>${row(p, 78, 154, lit)}`;
  } else {
    HH = H + 34;
    body = row(p, H - 20, 12, lit);
    if (pic.map) {
      /* one word a bar: the lowest left-hand note tells home from away */
      for (let b = p.bars[0]; b <= p.bars[1]; b++) {
        const low = Math.min(
            ...st
              .cut(b, b)
              .filter((n) => n.hand === 'L')
              .map((n) => n.pitch),
          ),
          home = low % 12 === ({ C: 0, G: 7, D: 2, F: 5 }[st.song.key || 'C'] || 0);
        body += `<text x="${((b - p.bars[0] + 0.5) * bw).toFixed(1)}" y="${H + 18}" text-anchor="middle" class="hwd${home ? ' on' : ''}">${home ? 'HOME' : 'AWAY'}</text>`;
      }
    } else
      for (let b = p.bars[0]; b <= p.bars[1]; b++)
        body += `<text x="${((b - p.bars[0]) * bw + 6).toFixed(1)}" y="${H + 18}" class="htx">${b}</text>`;
  }
  return `<svg class="hPic" viewBox="0 0 ${W} ${HH}" role="img" aria-label="The shape of ${hEsc(p.name)}">${lines}${body}</svg>`;
}
/* the whole piece: one shape, a stretch for each phrase, brighter as it is learned. Tap a stretch to start there. */
function heartMap() {
  const st = hv.st,
    r = heartRec(st.id),
    R = st.notes.filter((n) => n.hand !== 'L').map((n) => n.pitch),
    lo = Math.min(...R),
    hi = Math.max(...R),
    total = st.parts[st.parts.length - 1].bars[1] - st.parts[0].bars[0] + 1;
  return st.parts
    .map((p) => {
      const lv = Math.min(1, ((r.p[p.id] || {}).lv || 0) / p.ladder.length),
        n = p.bars[1] - p.bars[0] + 1,
        done = lv >= 1;
      return (
        `<button class="hSeg${done ? ' done' : ''}${hv.part === p.id ? ' on' : ''}" data-hseg="${p.id}" style="flex:${n}" aria-label="${hEsc(p.name)}, ${hBars(p)}, ${done ? 'learned' : Math.round(lv * 100) + '% of the way'}">` +
        `<svg viewBox="0 0 240 74" preserveAspectRatio="none" aria-hidden="true" style="opacity:${(0.4 + 0.6 * lv).toFixed(2)}">${heartShape(p.notes, { hand: 'R', from: p.at, to: p.at + n * st.bar, w: 240, h: 74, th: 9, lo, hi })}</svg>` +
        `<span class="hSegN">${hEsc(p.name)}</span><span class="hSegB">${hBars(p)}${p.diff && p.diff.exact ? ' · nothing new' : ''}</span><i class="hSegP"><i style="width:${Math.round(lv * 100)}%"></i></i></button>`
      );
    })
    .join('');
}
const heartTrack = (L) =>
  HEART_STATES.map(
    (t, i) =>
      `<span class="hSt${i < L.now ? ' past' : i === L.now ? ' now' : i <= L.best ? ' was' : ''}"${i === L.now ? ' aria-current="step"' : ''}><i></i>${t}</span>`,
  ).join('<span class="hStL" aria-hidden="true"></span>');
const heartDial = (v, id) =>
  `<div class="hDial" role="group" aria-label="How much help" id="${id}">${HELP.map((t, i) => `<button data-hhelp="${i}" aria-pressed="${v === i}">${t}</button>`).join('')}</div>`;

/* ---------- the screen ---------- */
function openHeart(id) {
  const st = heartStudy(id || 'ode');
  if (!st) return toast('This piece did not load.');
  hv = { st, view: 'home', note: '' };
  renderHeart();
}
/* the words for the next thing: [label, heading, why, button] */
function heartSay(n) {
  const st = hv.st,
    p = n.part && hPart(n.part);
  if (n.k === 'idea')
    return [
      'Next: ' + p.name,
      p.ideas[n.idea].h,
      'One idea first, then your hands. It makes the notes easier to keep.',
      'Show me',
    ];
  if (n.k === 'step') {
    const s = p.ladder[Math.min(n.lv, p.ladder.length - 1)],
      hand = { R: 'right hand', L: 'left hand', B: 'both hands' }[s.h],
      why = [
        'Play it with everything on the screen. Nothing to remember yet, just let your hands meet it.',
        'The falling notes are gone. The keys still light up, so listen ahead instead of looking ahead.',
        'You get the first key and nothing else. If you stall, the next key lights up and you carry on.',
        'No help at all. If something slips, find your way back in. That is a skill too.',
      ][s.a];
    return [
      p.name + ' · ' + hBars(p).toLowerCase(),
      (s.e
        ? 'Hear it, then play it back'
        : ['Play it with help', 'Only the keys', 'Only the first note', 'From memory'][s.a]) +
        ', ' +
        hand,
      s.e
        ? 'The game plays it once. Then it is your turn, straight away, while it is still in your ear. ' +
          (s.a === 2 ? 'You get the first key and nothing else.' : 'The keys light up.')
        : why,
      'Play',
    ];
  }
  if (n.k === 'join')
    return [
      'The join',
      'From ' + hPart(n.a).name.toLowerCase() + ' into ' + hPart(n.b).name.toLowerCase(),
      ((st.def.joins || {})[n.a + '-' + n.b] ||
        'Every phrase gets practised from its beginning, so the way in from the one before is where memory breaks.') +
        '',
      'Play the join',
    ];
  if (n.k === 'recall')
    return [
      'First, a memory test',
      'Is ' + p.name.toLowerCase() + ' still there?',
      'No warming up. Pulling something back after a night away does more for memory than ten more goes while it is fresh, and it feels worse, which is how you know.',
      'Try it from memory',
    ];
  if (n.k === 'start')
    return [
      'Start anywhere',
      'The game names a place. You begin there.',
      'If you can only start from the top, one slip sends you back to the top. Concert pianists keep a list of places they can walk in at. These are yours.',
      'Name a place',
    ];
  if (n.k === 'dist')
    return [
      'A short distraction',
      'Think about something else, then play',
      'Playing a phrase twice in a row proves your short-term memory works. Congratulations. This checks the other one.',
      'Distract me',
    ];
  if (n.k === 'lost')
    return [
      'Get lost on purpose',
      'The game will push you off. Climb back on.',
      'Good performers slip too. They just have somewhere to go next. In the middle of a phrase the game will call a new place, and you go straight there without stopping.',
      'Push me',
    ];
  if (n.k === 'rest')
    return [
      HEART_STATES[heartLevel(st.id, st).now],
      'Now leave it alone until ' + dayWord(n.due).replace(/^on /, ''),
      'Honestly. Memory gets stronger when it has nearly gone and you fetch it back, so a little forgetting is the exercise. Come back ' +
        dayWord(n.due) +
        ' and play it before you warm up.',
      'Done for today',
    ];
  return n.cold
    ? [
        'Before you warm up',
        'Play it from memory, cold',
        'No practice first. What comes out now is what you really own.',
        'Go to the piano',
      ]
    : [
        'All of it',
        'Play the whole piece, with nothing on the screen',
        'Take your own time. A wrong note is only a wrong note, and slowing down is allowed. Keep going.',
        'Go to the piano',
      ];
}
function renderHeart(note) {
  if (!hv) return openHeart();
  heartQuiet();
  if (note !== undefined) hv.note = note;
  const st = hv.st,
    L = heartLevel(st.id, st);
  hv.next = heartNext(st, today());
  if (hv.view === 'home') hv.part = hv.next.part || hv.next.b || null;
  $('hpTitle').textContent = st.def.title;
  $('hpBy').textContent = st.def.by || '';
  $('hpTrack').innerHTML = heartTrack(L);
  $('hpMap').innerHTML = heartMap();
  $('hpTop').style.display = hv.view === 'home' || hv.view === 'part' ? '' : 'none';
  $('hpBody').className = 'gPanel hv-' + hv.view;
  $('hpBody').innerHTML = {
    home: heartHome,
    part: heartPartV,
    idea: heartIdeaV,
    quiz: heartQuizV,
    stage: heartStageV,
    report: heartReportV,
  }[hv.view](L);
  show('heart');
  window.scrollTo(0, 0);
}
function heartHome(L) {
  const n = hv.next,
    [lab, h, why, go] = heartSay(n),
    st = hv.st,
    step = n.k === 'step' && hPart(n.part).ladder[Math.min(n.lv, hPart(n.part).ladder.length - 1)];
  if (step && hv.help == null) hv.help = step.a;
  const fell =
    L.best > L.now && L.best >= 2
      ? `<p class="hNote">You have had this ${L.best === 3 ? 'kept' : 'by heart'} before, and that stays on the record. It has faded a little, which is what memories do. One good performance brings it back.</p>`
      : '';
  return (
    (hv.note ? `<p class="hNote" role="status">${hv.note}</p>` : fell) +
    `<span class="rLab">${hEsc(lab)}</span><h2 class="hH">${hEsc(h)}</h2><p class="hP">${why}</p>` +
    (step ? `<div class="hRow"><span class="hDl">Help</span>${heartDial(hv.help, 'hpDial')}</div>` : '') +
    (n.k === 'rest' ? heartReturns(L) : '') +
    `<div class="hRow hGo"><button class="mBtn prim" id="hpGo">${hEsc(go)}</button>` +
    (n.k === 'rest'
      ? '<button class="mBtn" data-hgo="stage">Play it anyway</button>'
      : n.k !== 'perf' && L.best >= 1
        ? '<button class="mBtn" data-hgo="stage">Perform it</button>'
        : '') +
    '<button class="mBtn" data-hgo="hear">Hear the piece</button></div>' +
    `<details class="hMore"><summary>How this works</summary><p>Four stages. <b>Learning:</b> you are getting to know it. <b>Hands together:</b> you have played every phrase with both hands. <b>By heart:</b> you played all of it in one go with nothing on the screen. <b>Kept:</b> you did that again after at least a week away, first thing, with no practice before it.</p><p>After By heart it asks for the piece again when 1, 3, 7, 21 and 60 days have passed since you last touched it. Late is fine, and early only moves the date. Nothing you have reached is erased. Tap any phrase above to work on it by itself.</p></details>` +
    `<p class="hFoot">${hEsc(st.def.line || '')}</p>`
  );
}
function heartReturns(L) {
  return `<div class="hRet" aria-label="Returns">${HEART_GAPS.map((g, i) => `<span class="${i < L.n ? 'ok' : i === L.n ? 'nx' : ''}">${g === 1 ? '1 day' : g + ' days'}${g === HEART_KEEP ? ' · Kept' : ''}</span>`).join('')}</div>`;
}
/* one phrase, on its own terms: any hand, any amount of help */
function heartPartV() {
  const p = hPart(hv.part),
    L = p.ladder[Math.min((heartRec(hv.st.id).p[p.id] || {}).lv || 0, p.ladder.length - 1)];
  if (hv.help == null) hv.help = L.a;
  if (!hv.hand) hv.hand = L.h;
  const hands = [
    ['R', 'Right hand'],
    ['L', 'Left hand'],
    ['B', 'Both hands'],
  ].filter(([h]) => h === 'B' || p.notes.some((n) => (n.hand === 'L') === (h === 'L')));
  return (
    `<span class="rLab">${hBars(p)}</span><h2 class="hH">${hEsc(p.name)}</h2><p class="hP">${hEsc(p.shape || '')}</p>` +
    `<div class="hRow"><span class="hDl">Hands</span><div class="hDial" role="group" aria-label="Which hand">${hands.map(([k, t]) => `<button data-hhand="${k}" aria-pressed="${hv.hand === k}">${t}</button>`).join('')}</div></div>` +
    `<div class="hRow"><span class="hDl">Help</span>${heartDial(hv.help, 'hpDial')}</div>` +
    `<div class="hRow hGo"><button class="mBtn prim" id="hpPart">Play from here</button><button class="mBtn" data-hgo="hearpart">Hear it</button>${(p.ideas || []).map((x, i) => `<button class="mBtn" data-hidea="${i}">${i ? 'The left hand' : 'The idea'}</button>`).join('')}<button class="mBtn" data-hgo="home">Back to what is next</button></div>`
  );
}
function heartIdeaV() {
  const p = hPart(hv.part),
    x = p.ideas[hv.idea],
    A = x.ask;
  return (
    `<div class="hIdea"><div class="hWords"><span class="rLab">${hEsc(p.name)} · ${hBars(p).toLowerCase()}</span><h2 class="hH">${hEsc(x.h)}</h2><div class="hTxt">${pageHtml(x.t)}</div></div>` +
    `<div class="hSide">${heartPic(p, x.pic)}<button class="mBtn" data-hgo="hearidea">${x.pic.vs ? 'Hear both' : 'Hear it'}</button>` +
    (A
      ? `<p class="hQ">${hEsc(A.q)}</p><div class="hOpts">${A.o.map((o, i) => `<button data-hans="${i}" ${hv.ans != null ? 'disabled' : ''} class="${hv.ans != null && i === A.a ? 'good' : hv.ans === i ? 'pick' : ''}">${hEsc(o)}</button>`).join('')}</div>${hv.ans != null ? `<p class="hA" role="status">${hv.ans === A.a ? A.yes : A.no}</p>` : ''}`
      : '') +
    `</div></div><div class="hRow hGo"><button class="mBtn${hv.ans == null && A ? '' : ' prim'}" id="hpGot">${hv.ans == null && A ? 'Skip the question' : 'My turn'}</button><button class="mBtn" data-hgo="home">Back</button></div>`
  );
}
function heartIdeaDone() {
  const r = heartPut(hv.st.id);
  r.x['seen:' + hv.part + ':' + hv.idea] = Date.now();
  persist();
  hv.view = 'home';
  hv.help = null;
  const n = heartNext(hv.st, today());
  /* straight to the keys: the idea is freshest now */
  if (n.k === 'step' && n.part === hv.part && !hv.free) return heartGo(n);
  hv.free = false;
  renderHeart('');
}

/* ---------- doing the next thing ---------- */
function heartGo(n) {
  const st = hv.st,
    pick = (a) => a[Math.floor(Math.random() * a.length)];
  hv.note = '';
  if (n.k === 'idea') {
    heartTouch(st.id);
    Object.assign(hv, { view: 'idea', part: n.part, idea: n.idea, ans: null, free: false });
    return renderHeart();
  }
  if (n.k === 'rest') {
    hv = null;
    renderToday();
    return show('title');
  }
  if (n.k === 'perf') {
    hv.view = 'stage';
    return renderHeart();
  }
  if (n.k === 'step') {
    const p = hPart(n.part),
      s = p.ladder[Math.min(n.lv, p.ladder.length - 1)],
      help = hv.help == null ? s.a : hv.help;
    return heartRun({
      k: 'step',
      part: p.id,
      bars: p.bars,
      hand: s.h,
      help,
      plan: s.a,
      echo: s.e && help > 0,
      say: p.name,
    });
  }
  if (n.k === 'recall')
    return heartRun({
      k: 'recall',
      part: n.part,
      bars: hPart(n.part).bars,
      hand: 'B',
      help: 3,
      say: hPart(n.part).name,
    });
  if (n.k === 'join') {
    const a = hPart(n.a),
      b = hPart(n.b);
    return heartRun({
      k: 'join',
      a: n.a,
      b: n.b,
      bars: [a.bars[1], Math.min(b.bars[1], b.bars[0] + 1)],
      hand: 'B',
      help: hv.soft === n.a ? 1 : 2,
      say: 'Bar ' + a.bars[1] + ' into ' + b.name.toLowerCase(),
    });
  }
  if (n.k === 'start') {
    const from = st.parts.slice(1).filter((p) => p.id !== hv.was),
      p = pick(from.length ? from : st.parts);
    hv.was = p.id;
    return heartRun({
      k: 'start',
      part: p.id,
      bars: [p.bars[0], p.bars[0] + 1],
      hand: 'B',
      help: 3,
      say: p.name + ', bar ' + p.bars[0],
    });
  }
  if (n.k === 'lost') {
    const i = Math.floor(Math.random() * (st.parts.length - 1)),
      a = st.parts[i],
      far = st.parts.slice(i + 1),
      b = pick(far);
    return heartRun({ k: 'lost', part: a.id, to: b.id, bars: a.bars, hand: 'B', help: 3, say: a.name });
  }
  if (n.k === 'dist') {
    const x = 12 + Math.floor(Math.random() * 7),
      y = 3 + Math.floor(Math.random() * 6),
      v = x * y,
      sum = {
        q: `What is ${x} times ${y}?`,
        o: [String(v - y), String(v), String(v + 10)],
        a: 1,
        why: `${v}. This one has nothing to do with music, which is the point.`,
      },
      own = (st.def.quiz || [])
        .slice()
        .sort(() => Math.random() - 0.5)
        .slice(0, 2);
    hv.quiz = { Q: [own[0], sum, own[1]].filter(Boolean), i: 0, ans: null, part: pick(st.parts).id };
    hv.view = 'quiz';
    return renderHeart();
  }
}
function heartQuizV() {
  const Z = hv.quiz,
    q = Z.Q[Z.i];
  if (!q)
    return `<span class="rLab">And now</span><h2 class="hH">${hEsc(hPart(Z.part).name)}, from memory</h2><p class="hP">${hBars(hPart(Z.part))}, both hands, no help. Go before you have time to think about it.</p><div class="hRow hGo"><button class="mBtn prim" id="hpQuizGo">Play</button></div>`;
  return `<span class="rLab">Distraction ${Z.i + 1} of ${Z.Q.length}</span><h2 class="hH">${hEsc(q.q)}</h2><div class="hOpts">${q.o.map((o, i) => `<button data-hquiz="${i}" ${Z.ans != null ? 'disabled' : ''} class="${Z.ans != null && i === q.a ? 'good' : Z.ans === i ? 'pick' : ''}">${hEsc(o)}</button>`).join('')}</div>${Z.ans != null ? `<p class="hA" role="status">${hEsc(q.why)}</p><div class="hRow hGo"><button class="mBtn prim" id="hpQuizNext">Next</button></div>` : ''}`;
}

/* ---------- a practice run: the play screen, waiting for him, with as much help as the dial says ---------- */
let heartSnd = null;
function heartQuiet() {
  if (heartSnd) heartSnd.stop();
  heartSnd = null;
}
function heartRun(c) {
  const st = hv.st;
  initAudio();
  initMidi();
  heartTouch(st.id);
  let notes = st.cut(c.bars[0], c.bars[1]);
  const from = (c.bars[0] - 1) * st.bar;
  notes = notes
    .filter((n) => c.hand === 'B' || (c.hand === 'L') === (n.hand === 'L'))
    .map((n) => Object.assign({}, n, { start: n.start - from }));
  if (c.k === 'lost') {
    /* the place he is sent to follows straight on in the run, two bars of it */
    const b = hPart(c.to),
      at = (c.bars[1] - c.bars[0] + 1) * st.bar;
    c = Object.assign({}, c, { cutAt: at, trip: 0.35 + Math.random() * 0.3 });
    st.cut(b.bars[0], b.bars[0] + 1).forEach((n) =>
      notes.push(Object.assign({}, n, { start: n.start - b.at + at })),
    );
  }
  if (!notes.length) return toast('That hand rests there.');
  current = null;
  startGame('wait', null, {
    id: 'heart-' + st.id,
    title: st.def.title + ' · by heart',
    tempo: st.tempo,
    timeSig: st.song.timeSig,
    key: st.song.key,
    dyn: false,
    pedal: [],
    notes,
    skills: [],
    guide: null,
    lyr: null,
    heart: c,
  });
}
/* called by startGame, so "Start again" on the pause panel works too */
function heartBegin(G) {
  const c = G.L.heart,
    ev = [];
  G.notes.sort((a, b) => a.start - b.start);
  G.notes.forEach((n) => {
    const l = ev[ev.length - 1];
    if (l && n.start - l[0].start < 0.02) l.push(n);
    else ev.push([n]);
  });
  G.hr = {
    c,
    ev,
    i: 0,
    help: c.help,
    most: c.help,
    wrong: 0,
    nudge: false,
    slips: new Set(),
    peeks: 0,
    late: [],
    t0: 0,
  };
  G.beat = -0.5;
  [G.lo, G.hi] = rangeOf({
    notes: hv.st.notes,
  }); /* the same keys on screen for every phrase, so places stay places */
  $('play').classList.add('heart');
  if (c.echo) {
    G.hr.hear = true;
    heartQuiet();
    const last = Math.max(...G.notes.map((n) => (n.start + n.len) * G.spb));
    heartSnd = playTimed(
      G.notes
        .map((n) => ({
          at: n.start * G.spb,
          m: n.pitch,
          vel: n.hand === 'L' ? 0.42 : 0.62,
          dur: n.len * G.spb,
        }))
        .concat({ at: last, m: [], end: true }),
      (e) => {
        if (game !== G) return;
        if (e.end) {
          G.hr.hear = false;
          heartHud(G);
        } else if (G.hr.help < 2)
          [].concat(e.m).forEach((m) => (G.flash[m] = { t: performance.now(), col: PAL.R }));
      },
    );
  }
  heartHud(G);
}
/* may the next keys be lit? */
const heartLit = (G) => {
  const h = G.hr;
  return !h.hear && (h.help <= 1 || h.nudge || (h.help === 2 && h.i === 0));
};
function heartHud(G) {
  const h = G.hr,
    c = h.c;
  $('hpHud').innerHTML =
    `<div class="hhT"><span class="rLab">${hEsc(c.say)} · ${{ R: 'right hand', L: 'left hand', B: 'both hands' }[c.hand]}</span>${heartDial(h.help, 'hhDial')}</div><div class="hhP" aria-hidden="true">${h.ev.map((e, i) => `<i class="${i < h.i ? (h.slips.has(i) ? 'sl' : 'on') : ''}" style="flex:${e[0].len || 1}"></i>`).join('')}</div>`;
  let big = '',
    small = '';
  if (h.hear) [big, small] = ['Listen', 'Then play it straight back.'];
  else if (h.trip)
    [big, small] = [hPart(c.to).name + '!', 'Bar ' + hPart(c.to).bars[0] + '. Go there now, do not stop.'];
  else if (h.nudge) small = 'The lit key is next. Carry on from there.';
  else if (h.i === 0 && h.help > 0)
    [big, small] = [
      c.echo
        ? 'Your turn'
        : c.k === 'start'
          ? hPart(c.part).name
          : ['', 'Follow the keys', 'The first key, then you', 'From memory'][h.help],
      c.k === 'start'
        ? 'Bar ' + hPart(c.part).bars[0] + '. Begin.'
        : 'Your own speed. The music waits for you.',
    ];
  $('hpMsg').innerHTML =
    (big ? `<b>${hEsc(big)}</b>` : '') +
    (small ? `<span>${hEsc(small)}</span>` : '') +
    (h.help >= 2 && !h.hear && !h.nudge && !heartLit(G)
      ? '<button class="mBtn" id="hhPeek">Show me one key</button>'
      : '');
}
function heartPeek(G) {
  const h = G.hr;
  if (!h || h.nudge || h.hear) return;
  h.nudge = true;
  h.peeks++;
  heartHud(G);
}
/* a key during a practice run. The next notes are right in any order; a note of the one after is let through when he is
   already on his way there, so two hands that are not quite together do not turn into a string of mistakes. */
function heartPress(G, m, t, src) {
  const h = G.hr,
    mic = src === 'mic',
    now = performance.now(),
    same = (p) => p === m || (mic && p % 12 === m % 12);
  if (h.hear || G.done) return;
  if (inLead(G)) {
    G.flash[m] = { t: now };
    return;
  }
  const cur = h.ev[h.i];
  if (!cur) return;
  let n = cur.find((x) => !x.state && same(x.pitch));
  if (!n) {
    const nx = h.ev[h.i + 1],
      half = cur.some((x) => x.state === 1);
    if (half && nx && nx.some((x) => same(x.pitch))) {
      cur.forEach((x) => {
        if (!x.state) {
          x.state = 3;
          h.late.push({ x, i: h.i, t: now });
        }
      });
      heartNextEv(G);
      n = nx.find((x) => same(x.pitch));
    }
  }
  if (!n) {
    const l = h.late.find((x) => x.x.state === 3 && same(x.x.pitch) && now - x.t < 500);
    if (l) {
      l.x.state = 1; /* the other hand, a moment behind: it was right after all */
      return;
    }
    if (cur.some((x) => x.state === 1 && same(x.pitch))) return; /* the same key twice: harmless */
    G.flash[m] = { t: now, bad: true };
    if (mic) return;
    G.strays++;
    h.slips.add(h.i);
    if (++h.wrong >= 2) heartPeek(G);
    else heartHud(G);
    return;
  }
  if (!h.t0) h.t0 = now;
  n.state = 1;
  G.hit(n, n.pitch, 'perfect');
  if (mic) cur.forEach((x) => (x.state = x.state || 1));
  G.glide = Math.max(G.glide || 0, n.start);
  if (h.ev[h.i].every((x) => x.state)) heartNextEv(G);
}
function heartNextEv(G) {
  const h = G.hr,
    c = h.c;
  h.i++;
  h.wrong = 0;
  h.nudge = false;
  if (c.k === 'lost' && h.at === undefined && h.i < h.ev.length && h.ev[h.i][0].start >= c.cutAt * c.trip) {
    /* the push: the rest of this phrase is taken away, and the next right key is in the other place */
    const at = h.ev.findIndex((e) => e[0].start >= c.cutAt - 1e-6);
    for (let i = h.i; i < at; i++) h.ev[i].forEach((n) => (n.state = 1));
    h.i = at;
    h.at = at;
    h.trip = performance.now();
    G.beat = G.glide = h.ev[at][0].start - 0.4;
  } else if (h.trip && !h.back && h.i > h.at) {
    h.back = (performance.now() - h.trip) / 1000;
    h.trip = 0;
  }
  heartHud(G);
}
function heartFinish(G) {
  const h = G.hr,
    c = h.c,
    st = hv.st,
    r = heartPut(st.id),
    now = Date.now(),
    late = new Set(h.late.filter((x) => x.x.state === 3).map((x) => x.i));
  late.forEach((i) => h.slips.add(i));
  const grade = heartGrade(h.ev.length, h.slips.size, h.peeks),
    pass = grade === 'perfect' || grade === 'clean',
    where = h.slips.size ? Math.floor(h.ev[Math.min(...h.slips)][0].start / st.bar + 1e-6) + c.bars[0] : 0,
    slipT =
      h.slips.size === 1
        ? `One slip, in bar ${where}. `
        : h.slips.size
          ? `${h.slips.size} slips, the first in bar ${where}. `
          : '';
  let note = '';
  touchStreak();
  if (c.k === 'step' || c.k === 'part' || c.k === 'recall' || c.k === 'dist') {
    const p = hPart(c.part),
      o = (r.p[p.id] = Object.assign({ lv: 0, b: 0 }, r.p[p.id])),
      was = o.lv,
      top = p.ladder.length;
    if (c.k === 'step' || c.k === 'part') {
      /* the step that matches what he really did: this hand, with the most help he used */
      const at = p.ladder.findIndex((s) => s.h === c.hand && s.a === h.most);
      if (at >= 0) {
        const nx = heartStep(p.ladder, at, grade);
        /* working on a phrase by choice can only move him on; the recommended step can also go back one */
        if (c.k === 'part') o.lv = nx > at && at <= o.lv + 1 ? Math.max(o.lv, nx) : o.lv;
        else if (grade !== 'again') o.lv = nx;
      }
    } else o.lv = pass ? top : Math.min(o.lv, Math.max(0, top - (grade === 'hard' ? 2 : 1)));
    if (pass && c.hand === 'B') o.b = Math.max(o.b || 0, h.most + 1);
    o.t = now;
    if (c.k === 'recall')
      note = pass
        ? 'Still there. That one has moved out of the waiting room.'
        : slipT + 'So now you know which phrase wants a visit. That is worth more than a lucky pass.';
    else if (c.k === 'dist')
      note = pass
        ? 'It survived. That was real memory, not an echo.'
        : slipT + 'The distraction worked. A short visit, then try again.';
    else if (o.lv >= top && was < top) note = `<b>${hEsc(p.name)}</b> is learned: both hands, no help.`;
    else if (grade === 'perfect') note = 'Spotless.' + (o.lv > was ? ' A little less help now.' : '');
    else if (pass) note = slipT + 'That is solid.' + (o.lv > was ? ' A little less help now.' : '');
    else if (grade === 'hard')
      note = slipT + 'One step more help. Nothing is lost: this is what the dial is for.';
    else note = slipT + 'Nearly. The same again, and look out for that bar.';
    if (pass && c.k === 'dist') r.x.dist = now;
  } else if (c.k === 'join') {
    if (pass) r.x['join:' + c.a + '-' + c.b] = now;
    hv.soft = pass ? null : c.a;
    note = pass ? 'Joined. That seam will hold.' : slipT + 'Once more, with the keys lit this time.';
  } else if (c.k === 'start') {
    hv.starts = pass ? (hv.starts || 0) + 1 : 0;
    if (hv.starts >= 2) r.x.start = now;
    note = !pass
      ? slipT + 'Another place, then.'
      : hv.starts >= 2
        ? 'Two doors, both open. You can walk in anywhere.'
        : 'Good. One more place.';
  } else if (c.k === 'lost') {
    if (pass) r.x.lost = now;
    note = h.back
      ? pass
        ? `Pushed off, and back in after ${h.back.toFixed(1)} seconds. Nobody in the room would have minded.`
        : slipT + `You were back in after ${h.back.toFixed(1)} seconds. Once more.`
      : 'Once more.';
  }
  persist();
  if (pass) chime(true);
  hv.help = null;
  hv.view = 'home';
  $('play').classList.remove('heart');
  renderHeart(note);
}

/* ---------- the performance: nothing on the screen ---------- */
function heartStageV() {
  const L = heartLevel(hv.st.id, hv.st),
    cold = !heartRec(hv.st.id).days[today()],
    deaf = mic && !midiName;
  return (
    `<div class="hStage"><span class="rLab">From memory</span><h2 class="hH">${hEsc(hv.st.def.title)}</h2>` +
    `<p class="hP">The screen will go dark. Begin when you like; it starts with your first note. Take your own time, lean on the notes you love, and if something goes wrong, keep going: step back in at the nearest place you know. Nobody will interrupt.</p>` +
    (cold && L.best >= 2
      ? '<p class="hP dim">You have not touched it today, so this one also counts as a return.</p>'
      : '') +
    (deaf
      ? '<p class="hNote">The microphone hears one note at a time, so it cannot follow two hands from memory. Connect the keyboard with the cable first.</p>'
      : '') +
    `<div class="hRow hGo"><button class="mBtn prim" id="hpBegin" ${deaf ? 'disabled' : ''}>I am ready</button><button class="mBtn" data-hgo="home">Not yet</button></div></div>`
  );
}
function heartPerform() {
  const st = hv.st,
    [lo, hi] = rangeOf({ notes: st.notes });
  Object.keys(held).forEach(
    (m) => delete held[m],
  ); /* a key whose release was never reported must not hold it open */
  feelStop();
  heartQuiet();
  initAudio();
  initMidi();
  current = null;
  game = baseGame({
    mode: 'free',
    L: {
      id: 'heart-' + st.id,
      title: st.def.title,
      timeSig: st.song.timeSig,
      tempo: st.tempo,
      notes: [],
      heart: { k: 'perf' },
    },
    lo,
    hi,
    two: true,
    trail: [],
    sus: [],
    live: {},
    ped: [],
    ex: {},
    end: 1,
    bar: st.bar,
    spb: 60 / st.tempo,
    perf: { X: [], at: 0, last: 0 },
    onPress(m, t, src) {
      const P = this.perf;
      if (src === 'mic') return;
      if (!P.X.length) {
        P.at = Date.now();
        $('hpQuiet').classList.add('gone');
      }
      P.X.push({ m, t });
      P.last = performance.now();
    },
  });
  palUse(arcSave().theme);
  game.pal = [PAL.R, PAL.L, PAL.R];
  pauseShow();
  const pl = $('play');
  pl.classList.remove('heart');
  pl.classList.add('bare');
  pl.classList.toggle('nokeys', !!midiName);
  $('hpQuiet').classList.remove('gone');
  $('hpQuiet').innerHTML = `<b>${hEsc(st.def.title)}</b><span>Begin when you like.</span>`;
  $('handCard').style.display = 'none';
  show('play');
  resize();
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(frame);
}
/* it ends by itself: a pause after the last notes of the piece, or a long silence */
function heartTick(G) {
  const P = G.perf,
    X = P.X,
    quiet = performance.now() - P.last;
  if (!X.length) return;
  const st = hv.st,
    end = st.notes.filter((n) => n.start >= st.notes[st.notes.length - 1].start - st.bar / 2),
    tail = X.slice(-end.length - 2).map((x) => x.m),
    closed = X.length > st.notes.length * 0.6 && end.every((n) => tail.includes(n.pitch));
  if ((closed && quiet > 3500 && !Object.keys(held).length) || quiet > 20000) heartPerfEnd();
}
function heartLeave() {
  cancelAnimationFrame(raf);
  game = null;
  $('play').classList.remove('bare', 'nokeys', 'heart');
}
/* the game was put away or the keyboard unplugged in the middle: that is nobody's performance, so nothing is written */
function heartCut(why) {
  heartLeave();
  hv.view = 'home';
  renderHeart(
    (PAUSE_WHY[why] || 'It was interrupted.') + ' That performance was not judged, and nothing was recorded.',
  );
  return true;
}
function heartPerfEnd() {
  const G = game;
  if (!G || !G.perf) return;
  const P = G.perf,
    st = hv.st;
  heartLeave();
  if (P.X.length < 6) {
    hv.view = 'home';
    return renderHeart('Too short to say anything about, so nothing was recorded.');
  }
  const J = heartJudge(st.notes, P.X, {
    bar: st.bar,
    spb: 60 / st.tempo,
    parts: st.parts.map((p) => ({ id: p.id, name: p.name, at: p.at, to: p.bars[1] * st.bar })),
  });
  touchStreak();
  hv.J = J;
  hv.log = heartLog(st.id, P.at, J.ok, Math.round(J.pc * 100));
  /* a phrase that fell apart goes back one step, so the next practice is about that */
  if (!J.ok && J.weak && J.weak.pc < HJ.part && J.why !== 'stopped') {
    const r = heartPut(st.id),
      p = hPart(J.weak.id),
      o = r.p[p.id];
    if (o && o.lv >= p.ladder.length) {
      o.lv = p.ladder.length - 1;
      o.t = Date.now();
      persist();
    }
  }
  if (J.ok) {
    /* the whole piece from memory proves every phrase of it */
    const r = heartPut(st.id);
    st.parts.forEach(
      (p) => (r.p[p.id] = Object.assign({}, r.p[p.id], { lv: p.ladder.length, b: 4, t: Date.now() })),
    );
    persist();
    chime(true);
    if (hv.log.now.best > hv.log.was.best) confetti();
  }
  hv.view = 'report';
  renderHeart();
}
function heartVerdict(J, g) {
  const up = g.now.best > g.was.best;
  if (J.ok) {
    if (up && g.now.best === 3)
      return [
        'Kept',
        `${g.gap} days away, no warm-up, and it was still there. That is no longer something you practised. It is something you know.`,
      ];
    if (up)
      return [
        'By heart',
        'You played the whole piece with nothing in front of you. That works on any piano, anywhere.',
      ];
    if (g.cold && g.gap && g.was.best >= 2)
      return ['Still there', `${g.gap === 1 ? 'A day' : g.gap + ' days'} away, and it came back cold.`];
    return ['A real performance', 'All of it, in one go, from memory.'];
  }
  const w = J.weak ? J.weak.name.toLowerCase() : '';
  return {
    nothing: [
      'I could not find the piece in that',
      'Too few of the notes matched to say anything useful. If you did play it, check that you started on the right keys.',
    ],
    pieces: [
      'Every part, but not in one go',
      'You have all the notes. What is missing is the thread through them. Next time, when it breaks, step in at the next phrase instead of going back.',
    ],
    stopped: [
      'It stopped in bar ' + ((J.stops[0] || {}).bar || 1),
      `About ${Math.round((J.stops[0] || {}).s || 0)} seconds of silence there. A breath is fine. This was a search. The way into that bar is worth a visit.`,
    ],
    restarts: [
      'Several beginnings',
      'One false start is forgiven. After that, the useful skill is carrying on from wherever you are.',
    ],
    short: [
      'It ran out before the end',
      `You got ${Math.round(J.last * 100)}% of the way. The start is safe; the rest wants the same attention.`,
    ],
    notes: [
      'Not there yet',
      `${Math.round(J.pc * 100)}% of the notes. The shape is coming; ${w} was the thinnest part.`,
    ],
    part: ['Nearly all of it', `Everything held except ${w}. That is one phrase, not a whole piece.`],
    fixes: [
      'A lot of stepping back',
      'You found your way back each time, which is good. Now try stepping forward instead.',
    ],
    extra: ['The notes are in there', 'So were quite a few others. Slower, and let each key be a decision.'],
    rhythm: [
      'The right notes, in search of a rhythm',
      'The pitches are safe. Sing it once in your head at an even pace, then play along with yourself.',
    ],
  }[J.why];
}
function heartReportV(L) {
  const J = hv.J,
    [h, t] = heartVerdict(J, hv.log),
    list = [];
  if (J.restarts)
    list.push(J.restarts === 1 ? 'One false start, forgiven.' : J.restarts + ' new beginnings from the top.');
  if (J.fixes.length)
    list.push(
      `Stepped back in at bar ${J.fixes.join(', bar ')}. Recovering counts for you, not against you.`,
    );
  if (J.hes.length) list.push(`A hesitation in bar ${[...new Set(J.hes.map((x) => x.bar))].join(', bar ')}.`);
  if (J.extra) list.push(J.extra === 1 ? 'One stray note.' : J.extra + ' stray notes.');
  if (J.ok && !list.length) list.push('No slips worth mentioning.');
  if (J.secs)
    list.push(
      `Your speed was about ${Math.round((60 / (60 / hv.st.tempo)) * J.speed)} beats a minute. Any speed is fine.`,
    );
  return (
    `<span class="rLab">${J.ok ? 'From memory' : 'What happened'}</span><h2 class="hH big">${hEsc(h)}</h2><p class="hP">${hEsc(t)}</p>` +
    (J.parts.length
      ? `<div class="hParts">${J.parts.map((p) => `<div class="${p.pc >= HJ.need ? 'ok' : p.pc >= HJ.part ? 'mid' : 'low'}" style="flex:1"><span>${hEsc(p.name)}</span><i><i style="width:${Math.round(p.pc * 100)}%"></i></i><b>${p.pc >= HJ.need ? 'held' : p.pc >= HJ.part ? 'mostly held' : 'came apart'}</b></div>`).join('')}</div>`
      : '') +
    (list.length ? `<ul class="hList">${list.map((x) => `<li>${hEsc(x)}</li>`).join('')}</ul>` : '') +
    (J.ok && L.due
      ? `<p class="hP dim">Now leave it alone until ${dayWord(L.due).replace(/^on /, '')}.</p>`
      : '') +
    `<div class="hRow hGo"><button class="mBtn prim" id="hpNextGo">${J.ok ? 'Done' : 'What to work on'}</button><button class="mBtn" data-hgo="stage">Perform it again</button></div>` +
    `<details class="hMore"><summary>What this can and cannot tell</summary><p><b>It can tell</b> which notes you played and when: whether you got from one end to the other, where you stopped, went back or skipped, and whether the rhythm kept roughly its shape at your own speed.</p><p><b>It cannot tell</b> whether it was beautiful. Speeding up, slowing down and holding a note back are never counted against you, but it cannot say whether they worked. It also cannot tell a slip from a choice, or see whether you had the music in front of you. Loudness, touch and pedal are not judged.</p><p>The limits are guesses for now: nine notes in ten, no silence much over four seconds, one false start, two places picked up again.</p></details>`
  );
}

/* ---------- wiring ---------- */
function heartHear(from, to, hand, el) {
  heartQuiet();
  initAudio();
  heartTouch(hv.st.id);
  const st = hv.st,
    spb = 60 / st.tempo,
    a = (from - 1) * st.bar,
    N = st.cut(from, to).filter((n) => !hand || (hand === 'L') === (n.hand === 'L'));
  heartSnd = playTimed(
    N.map((n) => ({
      at: (n.start - a) * spb,
      m: n.pitch,
      vel: n.hand === 'L' ? 0.42 : 0.62,
      dur: n.len * spb,
      n,
    })),
    (e) =>
      document.querySelectorAll(`#heart [data-hn="${e.n.start}:${e.n.pitch}"]`).forEach((r) => {
        r.classList.add('lit');
        setTimeout(() => r.classList.remove('lit'), e.dur * 900);
      }),
  );
}
$('heart').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled || !hv) return;
  const D = b.dataset,
    st = hv.st;
  if (b.id === 'hpBack') {
    if (hv.view !== 'home') {
      hv.view = 'home';
      hv.part = null;
      return renderHeart('');
    }
    heartQuiet();
    renderToday();
    return show('title');
  }
  if (D.hseg) {
    Object.assign(hv, { view: 'part', part: D.hseg, help: null, hand: null });
    return renderHeart();
  }
  if (D.hhelp) {
    hv.help = +D.hhelp;
    b.parentNode.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    return;
  }
  if (D.hhand) {
    hv.hand = D.hhand;
    b.parentNode.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    return;
  }
  if (D.hidea) {
    Object.assign(hv, { view: 'idea', idea: +D.hidea, ans: null, free: true });
    heartTouch(st.id);
    return renderHeart();
  }
  if (D.hans) {
    hv.ans = +D.hans;
    return renderHeart();
  }
  if (D.hquiz) {
    hv.quiz.ans = +D.hquiz;
    return renderHeart();
  }
  if (D.hgo === 'home') {
    Object.assign(hv, { view: 'home', part: null, help: null });
    return renderHeart('');
  }
  if (D.hgo === 'stage') {
    hv.view = 'stage';
    return renderHeart();
  }
  if (D.hgo === 'hear') return heartHear(1, st.parts[st.parts.length - 1].bars[1]);
  if (D.hgo === 'hearpart') return heartHear(hPart(hv.part).bars[0], hPart(hv.part).bars[1]);
  if (D.hgo === 'hearidea') {
    const p = hPart(hv.part),
      x = p.ideas[hv.idea].pic,
      vs = x.vs && hPart(x.vs);
    return heartHear(
      vs && vs.bars[1] === p.bars[0] - 1 ? vs.bars[0] : p.bars[0],
      p.bars[1],
      x.vs ? '' : x.hand,
    );
  }
  switch (b.id) {
    case 'hpGo':
      return heartGo(hv.next);
    case 'hpGot':
      return heartIdeaDone();
    case 'hpPart': {
      const p = hPart(hv.part);
      return heartRun({ k: 'part', part: p.id, bars: p.bars, hand: hv.hand, help: hv.help, say: p.name });
    }
    case 'hpQuizNext':
      hv.quiz.i++;
      hv.quiz.ans = null;
      return renderHeart();
    case 'hpQuizGo': {
      const p = hPart(hv.quiz.part);
      return heartRun({ k: 'dist', part: p.id, bars: p.bars, hand: 'B', help: 3, say: p.name });
    }
    case 'hpBegin':
      return heartPerform();
    case 'hpNextGo':
      Object.assign(hv, { view: 'home', help: null });
      return renderHeart('');
  }
};
$('play').addEventListener('click', (e) => {
  const b = e.target.closest('button'),
    G = game;
  if (!b || !G) return;
  if (b.id === 'hhPeek') heartPeek(G);
  else if (b.id === 'hpEnd') heartPerfEnd();
  else if (G.hr && b.dataset.hhelp) {
    G.hr.help = +b.dataset.hhelp;
    G.hr.most = Math.min(G.hr.most, G.hr.help);
    heartHud(G);
  }
});
$('btnHeart').onclick = () => {
  initAudio();
  initMidi();
  if (!ARC.length) {
    $('titleNote').textContent = 'The songs did not load, so By heart cannot open.';
    return;
  }
  openHeart();
  if (cloud) cloudSync();
};
/* the door on the menu says where he stands */
function heartDoor() {
  const L = heartLevel('ode');
  if (L.now >= 2) return L.due <= today() ? 'Ready to test' : HEART_STATES[L.now];
  return Object.keys(heartRec('ode').p).length ? HEART_STATES[L.now] : '';
}
