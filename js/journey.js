// Journey: Learn (lessons), the 88-key finder, staff pictures, the stop page, Feel.
'use strict';
// ---------------- Rune shrines: the why behind the music ----------------
const RATIO = { 12: '2 : 1', 7: '3 : 2', 5: '4 : 3', 4: '5 : 4', 3: '6 : 5', 6: '45 : 32', 1: '16 : 15' };
const BLEND = {
  12: 'waves line up every time: the same note, higher',
  7: 'waves line up often: open and stable',
  4: 'bright and sweet',
  3: 'a shade darker',
  1: 'waves rarely line up: rough, tense',
  6: 'restless',
};
const SHRINES = window.KOA_LEARN || []; /* lesson content lives in learn/*.js */
const shrineOpen = (S) => starsOf(S.after) >= 1 || starsOf(bossId()) >= 1;
let shrine = null;
const SKLO = 60,
  SKHI = 84;
function sizeCv(c) {
  const r = c.getBoundingClientRect(),
    d = Math.min(window.devicePixelRatio || 1, 2);
  c.width = Math.round(r.width * d);
  c.height = Math.round(r.height * d);
  const x = c.getContext('2d');
  x.setTransform(d, 0, 0, d, 0, 0);
  return [x, r.width, r.height];
}
/* start the pulse on a Learn page: n beats to the bar, count clicks in all (then it stops) */
function pulseStart(sh, n, count) {
  if (sh.snd) sh.snd.stop();
  sh.pulseN = n;
  sh.pulseEnd = count;
  sh.pulseSched = 0;
  sh.pulseT0 = Infinity; /* until the audio engine is awake */
  audioReady(() => {
    /* a moment's lead, so the first click can be scheduled on time; and the same moment on the audio clock */
    const lead = 0.06 + outLag();
    sh.pulseT0 = performance.now() + lead * 1000;
    sh.pulseCtx = ctx ? ctx.currentTime + lead : 0;
  });
}
function playSound(snd) {
  if (snd.pulse) {
    shrine.plain = false; /* the strong first beat is the whole point here (a plain pulse page may have come before) */
    pulseStart(shrine, snd.pulse, snd.pulse * 4);
    $('sv').style.display = 'block'; /* in the check the circles are hidden until a pulse is played */
    return;
  }
  /* each key and wave lights as its note is heard (they used to light as it was sent, ahead of the sound) */
  const sh = shrine,
    evs = snd.chords
      ? snd.chords.map((ch, i) => ({ at: (i * (snd.gap || 700)) / 1000, m: ch, vel: 0.5, dur: 1.3 }))
      : snd.mode === 'together'
        ? [{ at: 0, m: snd.notes, vel: 0.6, dur: 1.6 }]
        : snd.notes.map((m, i) => ({ at: (i * (snd.gap || 300)) / 1000, m, vel: 0.6, dur: 0.7 })),
    viz = snd.chords ? null : snd.viz || (sh.viz && snd.notes.length <= 2 && !sh.quiz ? snd.notes : null);
  if (sh.snd) sh.snd.stop();
  sh.pulseEnd = 0;
  sh.snd = playTimed(evs, (e) => {
    if (shrine !== sh) return;
    if (viz) sh.viz = viz;
    if (!sh.quiz && !snd.chords) staffLit(evs, e);
    [].concat(e.m).forEach((m) => {
      sh.flash[m] = performance.now();
      if (snd.keep) sh.hl = Object.assign({}, sh.hl, { [m]: NAMES[m % 12] });
    });
  });
}
/* when a demo plays the very notes on the page's staff, each notehead lights as it is heard */
function staffLit(evs, e) {
  const p = shrine.S.pages[shrine.step],
    n = p && p.staff && p.staff.notes;
  if (n && n.length === evs.length && evs.every((x, i) => x.m === n[i])) picLit(evs.indexOf(e), 0.3);
}
function openShrine(id) {
  const S = SHRINES.find((x) => x.id === id);
  shrine = {
    S,
    step: 0,
    quiz: false,
    q: 0,
    miss: 0,
    tried: false,
    doOk: true,
    doSt: null,
    viz: null,
    hl: {},
    flash: {},
    pulseN: 0,
    pulseT0: 0,
    pulseEnd: 0,
    pulseSched: 0,
    lock: false,
    onPress(m) {
      this.flash[m] = performance.now();
      const pg = !this.quiz && !this.done && S.pages[this.step];
      if (pg && pg.follow) this.viz = [m];
      if (pg && pg.do && !this.doOk) doStep(m);
      if (this.quiz && !this.lock) {
        const it = S.quiz[this.q];
        if (it.type === 'key') answer(it.midi ? it.midi.includes(m) : it.pcs.includes(m % 12));
      }
    },
  };
  show('shrine');
  renderShrine();
  requestAnimationFrame(shLoop);
}
/* a page's words: a string is a paragraph, {ul} and {ol} are lists, {tb} a table (first row is the head), {key} the
   line to remember */
function pageHtml(t) {
  const li = (a) => a.map((x) => `<li>${x}</li>`).join('');
  return []
    .concat(t)
    .map((b) => {
      if (typeof b === 'string') return `<p>${b}</p>`;
      if (b.ul) return `<ul>${li(b.ul)}</ul>`;
      if (b.ol) return `<ol>${li(b.ol)}</ol>`;
      if (b.key) return `<p class="key">${b.key}</p>`;
      const [h, ...rows] = b.tb;
      return `<table><tr>${h.map((c) => `<th scope="col">${c}</th>`).join('')}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
    })
    .join('');
}
function renderShrine() {
  const sh = shrine,
    S = sh.S;
  $('shTitle').textContent = S.title;
  $('shFb').textContent = '';
  sh.lock = false;
  if (sh.snd) sh.snd.stop();
  $('shPic').style.display = 'none';
  $('skb').style.display = 'block';
  sh.pulseN = 0;
  sh.pulseEnd = 0;
  sh.tsig = false;
  const btn = (label, cls, fn) => {
    const b = document.createElement('button');
    b.textContent = label;
    b.className = cls;
    b.onclick = fn;
    return b;
  };
  const demo = $('shDemo'),
    nav = $('shNav');
  demo.innerHTML = '';
  nav.innerHTML = '';
  if (sh.failed) {
    $('shDots').textContent = 'Check';
    $('shH').textContent = 'Not passed yet';
    $('shT').textContent =
      `${S.quiz.length - sh.miss} of ${S.quiz.length} right on the first try. You need ${S.pass}. Read back through the pages that tripped you, then retake it.`;
    sh.viz = null;
    sh.hl = {};
    sh.circle = false;
    $('shStaff').innerHTML = '';
    nav.appendChild(
      btn('◀ Review the lesson', 'ghost', () => {
        sh.failed = false;
        sh.quiz = false;
        sh.step = 0;
        renderShrine();
      }),
    );
    nav.appendChild(
      btn('Retake the check ▶', 'pink', () => {
        sh.failed = false;
        sh.quiz = true;
        sh.q = 0;
        sh.miss = 0;
        renderShrine();
      }),
    );
  } else if (sh.done) {
    $('shDots').textContent = 'Lesson passed';
    $('shH').textContent = S.learn
      ? `✦ Passed: ${S.quiz.length - sh.miss} of ${S.quiz.length} first try`
      : '✦ Lesson passed';
    $('shT').textContent = S.takeaway + (sh.gain ? ` +${sh.gain} XP.` : '');
    sh.viz = null;
    sh.hl = {};
    sh.circle = false;
    $('shStaff').innerHTML = '';
    nav.appendChild(
      S.learn
        ? btn('Now play it ▶', 'gold', () => {
            const to = sh.from || S.learn;
            shrine = null;
            openIntro(to);
          })
        : btn('Walk on ▶', '', () => {
            shrine = null;
            renderMap(true);
          }),
    );
  } else if (!sh.quiz) {
    const p = S.pages[sh.step];
    $('shDots').textContent = `Page ${sh.step + 1} of ${S.pages.length}`;
    $('shH').textContent = p.h;
    $('shT').innerHTML = pageHtml(p.t);
    sh.doOk = !p.do || !!(sh.doneDo && sh.doneDo[sh.step]);
    sh.doSt = { i: 0, seen: {}, first: null };
    if (p.do)
      $('shFb').innerHTML = sh.doOk
        ? '<span style="color:' + UI.good + '">Done.</span>'
        : '<b style="color:' + UI.gold + '">' + p.do.text + '</b>';
    sh.viz = p.viz || null;
    sh.hl = p.hl || {};
    sh.circle = !!p.circle;
    $('shStaff').innerHTML = p.staff ? staffSVG(p.staff) : '';
    sh.tsig = !!p.timesig;
    if (p.pulse || p.timesig) {
      /* the beat circles show, but the click only runs when asked, for a few bars (eight on a page that asks
         him to tap along), so it does not tick on while he reads */
      sh.pulseN = p.pulse || 4;
      sh.pulseEnd = 0;
      sh.plain = !!p.plain;
      if (!(p.demos || []).some((d) => d.pulse)) {
        const bars = p.do ? 8 : 4,
          b = btn('▶ Hear the pulse', 'gold', () => {
            if (sh.pulseEnd && sh.pulseSched < sh.pulseEnd) {
              sh.pulseEnd = 0;
              b.textContent = '▶ Hear the pulse';
              return;
            }
            pulseStart(sh, p.pulse || 4, (p.pulse || 4) * bars);
            b.textContent = '■ Stop';
            setTimeout(
              () => {
                if (b.textContent === '■ Stop') b.textContent = '▶ Hear the pulse';
              },
              (60000 / 84) * (p.pulse || 4) * bars + 200,
            );
          });
        demo.appendChild(b);
      }
    }
    (p.demos || []).forEach((d) =>
      demo.appendChild(
        btn(d.label, 'gold', () => {
          if (d.pulse) {
            pulseStart(sh, d.pulse, d.pulse * 4);
            sh.plain = false;
          } else playSound(d);
        }),
      ),
    );
    if (p.pic) {
      picShow(p.pic, sh, demo, btn);
      /* the picture takes the keyboard's place, unless the page asks him to play or marks keys */
      if (!p.do && !p.hl) $('skb').style.display = 'none';
    }
    if (sh.step > 0)
      nav.appendChild(
        btn('◀ Back', 'ghost', () => {
          sh.step--;
          renderShrine();
        }),
      );
    const nx =
      sh.step < S.pages.length - 1
        ? btn('Next ▶', '', () => {
            sh.step++;
            renderShrine();
            window.scrollTo(0, 0);
          })
        : btn('Start the check ▶', 'pink', () => {
            sh.quiz = true;
            sh.q = 0;
            sh.miss = 0;
            sh.tried = false;
            renderShrine();
            window.scrollTo(0, 0);
          });
    nx.id = 'shNext';
    if (!sh.doOk) {
      nx.disabled = true;
      nx.style.opacity = 0.35;
    }
    nav.appendChild(nx);
    if (!sh.doOk) nav.appendChild(btn('Skip', 'ghost', () => doDone()));
  } else {
    const it = S.quiz[sh.q];
    $('shDots').textContent = `Check ${sh.q + 1} of ${S.quiz.length}`;
    sh.tried = false;
    $('shH').textContent = it.type === 'key' ? 'Answer on the keys' : 'Choose';
    $('shT').textContent = it.q;
    sh.viz = null;
    sh.hl = {};
    sh.circle = false;
    $('shStaff').innerHTML = it.staff ? staffSVG(Object.assign({ noLabel: true }, it.staff)) : '';
    (it.sounds || []).forEach((d) => demo.appendChild(btn(d.label, 'gold', () => playSound(d))));
    if (it.type === 'choice')
      it.opts.forEach((o, i) =>
        nav.appendChild(
          btn(o, '', () => {
            if (!sh.lock) answer(i === it.a);
          }),
        ),
      );
    else $('shFb').textContent = 'Tap a key below, or play it on your piano.';
  }
  $('sv').style.display = sh.viz || sh.pulseN || sh.circle || sh.tsig ? 'block' : 'none';
  $('sv').classList.toggle('tall', !!sh.tsig);
}
function doDone() {
  const sh = shrine;
  sh.doOk = true;
  (sh.doneDo = sh.doneDo || {})[sh.step] = 1;
  $('shFb').innerHTML = '<span style="color:' + UI.good + '">Done.</span>';
  const b = $('shNext');
  if (b) {
    b.disabled = false;
    b.style.opacity = 1;
  }
  [79, 84].forEach((m, i) => setTimeout(() => tone(m, 0.3, 0.3), i * 90));
  const s = [...$('shNav').children].find((x) => x.textContent === 'Skip');
  if (s) s.remove();
}
function doStep(m) {
  const sh = shrine,
    d = sh.S.pages[sh.step].do,
    st = sh.doSt;
  let left = '';
  if (d.kind === 'span') {
    if (st.first == null) st.first = m;
    else if (Math.abs(m - st.first) >= d.span) return doDone();
    left = 'Now one much higher or lower.';
  } else if (d.kind === 'octs') {
    if (m % 12 === d.pc) st.seen[m] = 1;
    const n = Object.keys(st.seen).length;
    if (n >= d.n) return doDone();
    left = `${n} of ${d.n} found.`;
  } else if (d.kind === 'taps') {
    st.i++;
    if (st.i >= d.n) return doDone();
    left = `${st.i} of ${d.n}.`;
  } else if (d.kind === 'pcs') {
    if (d.pcs.includes(m % 12)) st.seen[m % 12] = 1;
    const n = Object.keys(st.seen).length;
    if (n >= d.pcs.length) return doDone();
    left = `${n} of ${d.pcs.length} found.`;
  } else if (d.kind === 'seq') {
    if (m === d.seq[st.i]) st.i++;
    else st.i = m === d.seq[0] ? 1 : 0;
    if (st.i >= d.seq.length) return doDone();
    left = `${st.i} of ${d.seq.length}.`;
  }
  $('shFb').innerHTML = '<b style="color:' + UI.gold + '">' + d.text + '</b> ' + left;
}
function answer(ok) {
  const sh = shrine,
    it = sh.S.quiz[sh.q];
  if (!ok) {
    if (!sh.tried) {
      sh.tried = true;
      sh.miss++;
    }
    $('shFb').innerHTML = '<span style="color:' + UI.bad + '">Not quite.</span> ' + it.hint;
    return;
  }
  sh.lock = true;
  $('shFb').innerHTML = '<span style="color:' + UI.good + '">Correct.</span> ' + (it.why || '');
  [79, 84].forEach((m, i) => setTimeout(() => tone(m, 0.4, 0.4), i * 90));
  setTimeout(() => {
    if (shrine !== sh) return;
    if (sh.q < sh.S.quiz.length - 1) {
      sh.q++;
      renderShrine();
    } else {
      if (sh.S.pass && sh.S.quiz.length - sh.miss < sh.S.pass) {
        sh.failed = true;
        renderShrine();
        return;
      }
      const firstTime = !save.shrines[sh.S.id];
      sh.gain = firstTime ? (sh.S.learn ? 120 : 60) : 10;
      save.shrines[sh.S.id] = true;
      save.xp += sh.gain;
      save.stats.theory += firstTime ? 6 : 1;
      save.stats.ear += firstTime ? 2 : 0;
      touchStreak();
      persist();
      sh.done = true;
      chime(true);
      renderShrine();
    }
  }, 1500);
}
/* The time signature, drawn: 4/4 and 3/4 side by side, what each number means, and one bar of beats under each.
   The beats of whichever one is playing light up in time with the click. */
function tsigDraw(x, W, H, sh, now, period) {
  const k = Math.floor((now - sh.pulseT0) / period),
    running = sh.pulseEnd > 0 && k >= 0 && k < sh.pulseEnd,
    half = W / 2;
  [4, 3].forEach((top, side) => {
    const cx = half * side + half / 2,
      on = running && sh.pulseN === top,
      numX = cx - Math.min(70, half * 0.28);
    /* the two numbers, stacked */
    x.textAlign = 'center';
    x.fillStyle = on ? '#fff' : UI.ink;
    x.font = `700 44px ${UI.fontDisp}`;
    x.fillText(String(top), numX, 52);
    x.fillText('4', numX, 98);
    x.fillStyle = UI.line;
    x.fillRect(numX - 20, 60, 40, 2);
    /* what each means */
    x.textAlign = 'left';
    x.font = `700 14px ${UI.fontText}`;
    x.fillStyle = UI.accent;
    x.fillText(`${top} beats`, numX + 32, 38);
    x.font = `500 12px ${UI.fontText}`;
    x.fillStyle = UI.soft;
    x.fillText('in each bar', numX + 32, 54);
    /* a quarter note, drawn: a filled oval and a stem */
    const qx = numX + 40,
      qy = 90;
    x.fillStyle = UI.ink;
    x.beginPath();
    x.ellipse(qx, qy, 6, 4.4, -0.35, 0, 2 * Math.PI);
    x.fill();
    x.fillRect(qx + 4.6, qy - 24, 1.6, 24);
    x.font = `700 14px ${UI.fontText}`;
    x.fillStyle = UI.accent;
    x.fillText('= one beat', qx + 14, qy - 2);
    x.font = `500 12px ${UI.fontText}`;
    x.fillStyle = UI.soft;
    x.fillText('a quarter note', qx + 14, qy + 14);
    /* one bar of beats */
    const bw = Math.min(half - 40, 70 * top),
      x0 = cx - bw / 2;
    for (let i = 0; i < top; i++) {
      const bx = x0 + (bw * (i + 0.5)) / top,
        lit = on && ((k % top) + top) % top === i,
        strong = i === 0;
      x.beginPath();
      x.arc(bx, H - 46, (strong ? 15 : 11) + (lit ? 6 : 0), 0, 2 * Math.PI);
      x.fillStyle = lit ? (strong ? UI.accent2 : UI.accent) : UI.track;
      x.shadowColor = x.fillStyle;
      x.shadowBlur = lit ? 18 : 0;
      x.fill();
      x.shadowBlur = 0;
      x.fillStyle = UI.quiet;
      x.textAlign = 'center';
      x.font = `${strong ? 800 : 600} 11px ${UI.fontText}`;
      x.fillText(strong ? 'ONE' : ['one', 'two', 'three', 'four'][i], bx, H - 14);
    }
    /* bar lines either side of the bar */
    x.fillStyle = UI.line;
    x.fillRect(x0 - 6, H - 66, 2, 40);
    x.fillRect(x0 + bw + 4, H - 66, 2, 40);
  });
  x.fillStyle = UI.line;
  x.fillRect(half - 0.5, 16, 1, H - 32);
}
function shLoop(now) {
  if (!shrine) return;
  const sh = shrine;
  // viz
  const sv = $('sv');
  {
    const period = 60000 / 84;
    /* each click is scheduled on the audio clock a little ahead, so it is heard as its circle lights up
     (the browser's reported output delay taken off); it used to sound a frame late plus that delay */
    while (
      sh.pulseN &&
      sh.pulseSched < sh.pulseEnd &&
      sh.pulseT0 + sh.pulseSched * period <= now + 120 + outLag() * 1000
    ) {
      const j = sh.pulseSched++;
      if (ctx)
        click(
          !sh.plain && j % sh.pulseN === 0,
          false,
          sh.pulseCtx + (j * period) / 1000 - ctx.currentTime - outLag(),
        );
    }
  }
  if (sv.style.display !== 'none') {
    const [x, W, H] = sizeCv(sv);
    x.clearRect(0, 0, W, H);
    const period = 60000 / 84;
    if (sh.tsig) tsigDraw(x, W, H, sh, now, period);
    else if (sh.pulseN) {
      const k = Math.floor((now - sh.pulseT0) / period),
        n = sh.pulseN,
        running = k >= 0 && k < sh.pulseEnd;
      for (let i = 0; i < n; i++) {
        const cx = (W * (i + 0.5)) / n,
          on = running && k % n === i,
          strong = i === 0 && !sh.plain;
        x.beginPath();
        x.arc(cx, H * 0.45, (strong ? 22 : 15) + (on ? 8 : 0), 0, 2 * Math.PI);
        x.fillStyle = on ? (strong ? UI.accent2 : UI.accent) : UI.track;
        x.shadowColor = x.fillStyle;
        x.shadowBlur = on ? 22 : 0;
        x.fill();
        x.shadowBlur = 0;
        x.fillStyle = UI.quiet;
        x.font = `${strong ? 800 : 600} ${strong ? 15 : 12}px sans-serif`;
        x.textAlign = 'center';
        x.fillText(strong ? 'ONE' : ['one', 'two', 'three', 'four'][i], cx, H - 14);
      }
    } else if (sh.circle) {
      const ORD = [0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5],
        cx = W / 2,
        cy = H / 2,
        R = Math.min(H * 0.38, 62),
        lit = {};
      Object.keys(sh.hl).forEach((m) => {
        lit[m % 12] = 1;
      });
      const pt = (i) => [cx + R * Math.sin((i * Math.PI) / 6), cy - R * Math.cos((i * Math.PI) / 6)];
      x.strokeStyle = UI.line;
      x.lineWidth = 1.5;
      x.beginPath();
      x.arc(cx, cy, R, 0, 2 * Math.PI);
      x.stroke();
      x.strokeStyle = UI.gold;
      x.lineWidth = 2;
      x.shadowColor = UI.gold;
      x.shadowBlur = 8;
      for (let i = 0; i < 12; i++) {
        const a = ORD[i],
          b = ORD[(i + 1) % 12];
        if (lit[a] && lit[b]) {
          const [x1, y1] = pt(i),
            [x2, y2] = pt(i + 1);
          x.beginPath();
          x.moveTo(x1, y1);
          x.lineTo(x2, y2);
          x.stroke();
        }
      }
      x.shadowBlur = 0;
      ORD.forEach((pc, i) => {
        const [px, py] = pt(i),
          bl = isBlack(pc),
          on = lit[pc];
        x.beginPath();
        x.arc(px, py, on ? 11 : 8, 0, 2 * Math.PI);
        x.fillStyle = on ? (bl ? UI.accent2 : '#ffe9a0') : UI.track;
        x.shadowColor = x.fillStyle;
        x.shadowBlur = on ? 12 : 0;
        x.fill();
        x.shadowBlur = 0;
        x.fillStyle = on ? UI.panel : UI.dim;
        x.font = '700 9px sans-serif';
        x.textAlign = 'center';
        x.fillText(NAMES[pc], px, py + 3);
      });
      x.fillStyle = UI.quiet;
      x.font = '600 10px sans-serif';
      x.textAlign = 'left';
      x.fillText('each step clockwise', 8, 16);
      x.fillText('= up a fifth', 8, 30);
      x.textAlign = 'right';
      x.fillText(Object.keys(lit).length + ' of 12 notes', W - 8, 16);
    } else if (sh.viz) {
      const ns = sh.viz,
        base = Math.min(...ns),
        cols = [UI.accent, UI.accent2],
        rows = ns.length + (ns.length > 1 ? 1 : 0),
        band = H / rows,
        ph = now / 500;
      const wave = (f, yc, col, amp, lw) => {
        x.strokeStyle = col;
        x.lineWidth = lw;
        x.shadowColor = col;
        x.shadowBlur = 8;
        x.beginPath();
        for (let px = 0; px <= W; px += 2) {
          const y = yc - f(px / W) * amp;
          px ? x.lineTo(px, y) : x.moveTo(px, y);
        }
        x.stroke();
        x.shadowBlur = 0;
      };
      const fr = ns.map((n) => Math.pow(2, (n - base) / 12)),
        cyc = ns.length === 1 ? 3 * Math.pow(2, (ns[0] - 60) / 12) : 3;
      if (ns.length > 1) {
        const P = { 12: 1, 7: 2, 5: 3, 4: 4, 3: 5 }[Math.abs(ns[1] - ns[0])];
        if (P) {
          x.save();
          x.strokeStyle = 'rgba(' + UI.goldRgb + ',.55)';
          x.lineWidth = 1;
          x.setLineDash([4, 5]);
          for (let k = Math.ceil(-ph / (2 * Math.PI) / P) * P; ; k += P) {
            const px = ((k + ph / (2 * Math.PI)) / cyc) * W;
            if (px > W) break;
            if (px >= 0) {
              x.beginPath();
              x.moveTo(px, 16);
              x.lineTo(px, H - 2);
              x.stroke();
            }
          }
          x.restore();
        }
      }
      ns.forEach((n, i) => {
        wave(
          (t) => Math.cos(2 * Math.PI * cyc * fr[i] * t - ph * fr[i]),
          band * (i + 0.64),
          cols[i % 2],
          band * 0.24,
          2,
        );
        x.fillStyle = cols[i % 2];
        x.font = '700 11px sans-serif';
        x.textAlign = 'left';
        x.fillText(
          `${NAMESF[n % 12]} · about ${Math.round(440 * Math.pow(2, (n - 69) / 12))} shakes a second`,
          8,
          band * i + 13,
        );
      });
      if (ns.length > 1) {
        wave(
          (t) => fr.reduce((a, f) => a + Math.cos(2 * Math.PI * cyc * f * t - ph * f), 0) / ns.length,
          band * (rows - 0.36),
          '#fff',
          band * 0.26,
          2.4,
        );
        const d = Math.abs(ns[1] - ns[0]);
        x.fillStyle = UI.ink;
        x.font = '700 11px sans-serif';
        x.fillText(
          `Together${RATIO[d] ? ' · ratio ' + RATIO[d] : ''}${BLEND[d] ? ' · ' + BLEND[d] : ''}`,
          8,
          band * (rows - 1) + 13,
        );
      }
    }
  }
  // keyboard
  const [k, W, H] = sizeCv($('skb')),
    whites = [];
  for (let m = SKLO; m <= SKHI; m++) if (!isBlack(m)) whites.push(m);
  const ww = W / whites.length,
    bw = ww * 0.6,
    kx = (m) => (!isBlack(m) ? (whites.indexOf(m) + 0.5) * ww : whites.indexOf(m - 1) * ww + ww);
  const lit = (m) => sh.flash[m] && now - sh.flash[m] < 320;
  whites.forEach((m, i) => {
    k.fillStyle = lit(m) || held[m] ? UI.accent : sh.hl[m] ? '#ffe9a0' : UI.ink;
    k.fillRect(i * ww + 1, 0, ww - 2, H - 2);
    k.fillStyle = sh.hl[m] ? '#7a5a00' : UI.dim;
    k.font = '700 11px sans-serif';
    k.textAlign = 'center';
    k.fillText(sh.hl[m] || (m % 12 === 0 ? 'C' : ''), (i + 0.5) * ww, H - 10);
  });
  for (let m = SKLO; m <= SKHI; m++)
    if (isBlack(m)) {
      k.fillStyle = lit(m) || held[m] ? UI.accent2 : sh.hl[m] ? '#c79a00' : UI.panel;
      k.fillRect(kx(m) - bw / 2, 0, bw, H * 0.6);
      if (sh.hl[m]) {
        k.fillStyle = '#fff';
        k.font = '700 10px sans-serif';
        k.fillText(sh.hl[m], kx(m), H * 0.5);
      }
    }
  requestAnimationFrame(shLoop);
}
{
  const c = $('skb'),
    sp = {};
  const at = (e) => {
    const r = c.getBoundingClientRect(),
      x = e.clientX - r.left,
      y = e.clientY - r.top,
      whites = [];
    for (let m = SKLO; m <= SKHI; m++) if (!isBlack(m)) whites.push(m);
    const ww = r.width / whites.length;
    if (y < r.height * 0.6)
      for (let m = SKLO; m <= SKHI; m++)
        if (isBlack(m) && Math.abs(x - (whites.indexOf(m - 1) * ww + ww)) < ww * 0.3) return m;
    return whites[Math.max(0, Math.min(whites.length - 1, Math.floor(x / ww)))];
  };
  c.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const m = at(e);
    sp[e.pointerId] = m;
    press(m, 0.7, 'touch');
  });
  const upk = (e) => {
    if (sp[e.pointerId] != null) {
      release(sp[e.pointerId]);
      delete sp[e.pointerId];
    }
  };
  c.addEventListener('pointerup', upk);
  c.addEventListener('pointercancel', upk);
  c.addEventListener('pointerleave', upk);
}
$('shBack').onclick = () => {
  const S = shrine && shrine.S,
    to = shrine && shrine.from;
  shrine = null;
  if (S && S.learn) openIntro(to || S.learn);
  else renderMap();
};

// ---------------- 88-key finder ----------------
function finderSVG(lo, hi) {
  const W = 520,
    ww = W / 52;
  let s = '',
    wi = 0,
    mcX = 0;
  for (let m = 21; m <= 108; m++) {
    if (isBlack(m)) continue;
    const on = m >= lo && m <= hi;
    if (m === 60) mcX = wi * ww + ww / 2;
    s += `<rect x="${(wi * ww).toFixed(1)}" y="14" width="${(ww - 0.8).toFixed(1)}" height="34" rx="1.5" fill="${on ? UI.accent : '#d8d3f3'}"/>`;
    wi++;
  }
  wi = 0;
  for (let m = 21; m <= 108; m++) {
    if (isBlack(m)) {
      const on = m >= lo && m <= hi;
      s += `<rect x="${(wi * ww - ww * 0.3).toFixed(1)}" y="14" width="${(ww * 0.6).toFixed(1)}" height="21" fill="${on ? UI.accent2 : UI.panel}"/>`;
    } else wi++;
  }
  s += `<path d="M${mcX} 50l-5 8h10z" fill="${UI.gold}"/><text x="${mcX}" y="70" text-anchor="middle" fill="${UI.gold}" font-size="11" font-weight="700">Middle C</text><text x="0" y="9" fill="${UI.quiet}" font-size="9">low</text><text x="${W}" y="9" text-anchor="end" fill="${UI.quiet}" font-size="9">high</text>`;
  return `<svg viewBox="0 0 ${W} 74" style="width:100%;display:block">${s}</svg>`;
}
const rangeOf = (L) => {
  const p = L.notes.filter((n) => n.pitch !== 'any').map((n) => n.pitch);
  let lo = p.length ? Math.min(60, ...p) : 60,
    hi = p.length ? Math.max(...p) : 67;
  hi = Math.max(hi, lo + 7);
  while (isBlack(lo)) lo--;
  while (isBlack(hi)) hi++;
  if ((window.innerWidth || 0) >= 700) {
    const wc = () => {
      let c = 0;
      for (let m = lo; m <= hi; m++) if (!isBlack(m)) c++;
      return c;
    };
    let flip = 0;
    while (wc() < 22 && (lo > 21 || hi < 108)) {
      if ((flip++ % 2 === 0 && hi < 108) || lo <= 21) {
        hi++;
        while (isBlack(hi)) hi++;
      } else {
        lo--;
        while (isBlack(lo)) lo--;
      }
    }
  }
  /* on a tablet every piece shows about three octaves, so Journey and Arcade look alike */ return [lo, hi];
};
const nm = (m, L) => (FLAT_KEYS.includes(L.key) ? NAMESF : NAMES)[m % 12];
const whiteSteps = (m) => [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6][(m - 60) % 12] + 7 * Math.floor((m - 60) / 12);

// ---------------- Staff pictures ----------------
function staffSVG(o) {
  const notes = o.notes,
    bass = o.clef === 'bass',
    base = bass ? 18 : 30,
    sp = 9,
    bottom = 74,
    x0 = 84,
    dx = 46,
    W = Math.max(210, x0 + dx * notes.length + 10),
    flats = FLAT_KEYS.includes(o.key);
  let s = '';
  for (let i = 0; i < 5; i++)
    s += `<line x1="8" x2="${W - 8}" y1="${bottom - i * sp}" y2="${bottom - i * sp}" stroke="${UI.dim}" stroke-width="1"/>`;
  s += bass
    ? `<text x="12" y="${bottom - sp * 0.9}" font-size="${sp * 3.6}" fill="${UI.soft}" font-family="serif">𝄢</text>`
    : `<text x="10" y="${bottom + sp * 0.9}" font-size="${sp * 5.2}" fill="${UI.soft}" font-family="serif">𝄞</text>`;
  notes.forEach((m, i) => {
    const x = x0 + i * dx,
      info = dia(m, flats),
      y = bottom - ((info.d - base) * sp) / 2,
      len = (o.lens || [])[i] || 1,
      name = (flats ? NAMESF : NAMES)[m % 12] + (m === 60 ? ' (Middle C)' : '');
    for (let d = base - 2; d >= info.d; d -= 2)
      s += `<line x1="${x - sp * 1.1}" x2="${x + sp * 1.1}" y1="${bottom - ((d - base) * sp) / 2}" y2="${bottom - ((d - base) * sp) / 2}" stroke="${UI.dim}" stroke-width="1.4"/>`;
    for (let d = base + 10; d <= info.d; d += 2)
      s += `<line x1="${x - sp * 1.1}" x2="${x + sp * 1.1}" y1="${bottom - ((d - base) * sp) / 2}" y2="${bottom - ((d - base) * sp) / 2}" stroke="${UI.dim}" stroke-width="1.4"/>`;
    s += `<ellipse class="pN" data-i="${i}" cx="${x}" cy="${y}" rx="${sp * 0.64}" ry="${sp * 0.47}" transform="rotate(-20 ${x} ${y})" fill="${len >= 2 ? 'none' : UI.gold}" stroke="${UI.gold}" stroke-width="1.8"/>`;
    const up = info.d < base + 4;
    if (len < 4) {
      s += up
        ? `<line x1="${x + sp * 0.58}" x2="${x + sp * 0.58}" y1="${y}" y2="${y - sp * 3}" stroke="${UI.gold}" stroke-width="1.6"/>`
        : `<line x1="${x - sp * 0.58}" x2="${x - sp * 0.58}" y1="${y}" y2="${y + sp * 3}" stroke="${UI.gold}" stroke-width="1.6"/>`;
      if (len < 1)
        s += up
          ? `<line x1="${x + sp * 0.58}" x2="${x + sp * 1.45}" y1="${y - sp * 3}" y2="${y - sp * 1.7}" stroke="${UI.gold}" stroke-width="1.6"/>`
          : `<line x1="${x - sp * 0.58}" x2="${x + sp * 0.3}" y1="${y + sp * 3}" y2="${y + sp * 1.7}" stroke="${UI.gold}" stroke-width="1.6"/>`;
    }
    if (info.acc)
      s += `<text x="${x - sp * 0.9}" y="${y + sp * 0.6}" text-anchor="end" font-size="${sp * 1.9}" fill="${UI.gold}" font-family="serif">${info.acc}</text>`;
    if (len === 1.5 || len === 3)
      s += `<circle cx="${x + sp * 1.2}" cy="${y - ((info.d - base) % 2 === 0 ? sp * 0.3 : 0)}" r="1.9" fill="${UI.gold}"/>`;
    if (!o.noLabel)
      s += `<text x="${x}" y="118" text-anchor="middle" font-size="11" font-weight="700" fill="${UI.gold}">${o.lens ? (len === 1 ? '1 beat' : len === 0.5 ? '½ beat' : len + ' beats') : name}</text>`;
  });
  return `<svg viewBox="0 0 ${W} 124" style="display:block;width:${W}px;max-width:100%;margin:6px 0 4px;background:${UI.inset};border-radius:10px">${s}</svg>`;
}

// ---------------- Intro ----------------
let current = null;
function openIntro(id) {
  songStops();
  current = lessons[id];
  const L = current,
    [lo, hi] = rangeOf(L),
    r = rec(id);
  {
    const o = order();
    $('inStopN').textContent = 'Stop ' + (o.indexOf(id) + 1) + ' of ' + o.length + stopTag(L);
  }
  $('inTitle').textContent = stopName(L);
  $('inLead').textContent = L.intro;
  $('inIdea').textContent = L.intro;
  $('inXp').innerHTML = xpChip();
  {
    const LS = SHRINES.find((s) => s.learn === id || (s.also || []).includes(id));
    $('inLearnT').textContent = LS ? LS.short : '';
    $('inLearnS').textContent = LS
      ? ''
      : 'The full lesson for this stop is not written yet. Short notes for now:';
  }
  {
    /* the line under the cards: where this piece's real score is in the Arcade, if it is there */
    const F = FEEL[id],
      song = F && F.arc && ARC.find((x) => x.id === F.arc);
    $('inArcLine').style.display = song ? '' : 'none';
    if (song)
      $('inArcT').textContent = 'In the Arcade: the real score behind this stop is ' + song.title + '.';
  }
  $('inFind').innerHTML = finderSVG(lo, hi);
  const firstR = L.notes.find((n) => n.hand === 'R' && n.pitch !== 'any'),
    firstL = L.notes.find((n) => n.hand === 'L');
  $('inFindT').innerHTML =
    (firstR
      ? `The blue zone is the only part of the piano this lesson uses. <b>Middle C</b> is the white key just left of the pair of two black keys nearest the centre of your keyboard: the fourth C counting from the left end, just below the red number display on your Alesis. Right hand starts with finger ${firstR.finger} on <b>${nm(firstR.pitch, L)}</b>${firstR.pitch === 60 ? ' (Middle C)' : firstR.pitch > 60 ? `, ${whiteSteps(firstR.pitch)} white key${whiteSteps(firstR.pitch) === 1 ? '' : 's'} above Middle C` : ''}.`
      : firstL
        ? 'The blue zone is the only part of the piano this lesson uses. It sits just left of <b>Middle C</b> (the fourth C from the left end, below the red number display).'
        : 'This is a rhythm drill: any key works. Use Middle C, the fourth C from the left end, just below the red number display.') +
    (firstL
      ? ` Left hand starts with finger ${firstL.finger} on <b>${nm(firstL.pitch, L)}</b>, the ${['next', 'second', 'third'][Math.ceil((60 - firstL.pitch) / 12) - 1] || 'low'} ${nm(firstL.pitch, L)} below Middle C.`
      : '');
  $('inTechT').textContent = L.technique.title;
  $('inTech').textContent = L.technique.feel;
  $('inTheory').style.display = SHRINES.find((s) => s.learn === id || (s.also || []).includes(id))
    ? 'none'
    : 'block';
  $('inSetup').open = !(r.stars >= 1);
  $('inMore').open = r.stars >= 1;
  $('inTheory').innerHTML =
    '<div style="height:10px"></div>' +
    L.theory
      .map(
        (t) =>
          `<div class="t">${t.q}</div><p>${t.a}</p>${t.staff ? staffSVG(t.staff) : ''}<div style="height:10px"></div>`,
      )
      .join('');
  const uniq = (h) =>
      [...new Set(L.notes.filter((n) => n.hand === h && n.pitch !== 'any').map((n) => n.pitch))].sort(
        (a, b) => a - b,
      ),
    rs = uniq('R'),
    ls = uniq('L');
  $('inStaff').innerHTML =
    (rs.length
      ? `<p class="small">Every note in this lesson, low to high${ls.length ? ' (right hand)' : ''}:</p>` +
        staffSVG({ notes: rs, key: L.key })
      : '') +
    (ls.length ? '<p class="small">Left hand:</p>' + staffSVG({ notes: ls, key: L.key, clef: 'bass' }) : '');
  $('inStaffCard').style.display = rs.length || ls.length ? 'block' : 'none';
  const can = (r.stars || 0) >= 1;
  $('btnFast').disabled = $('btnBlind').disabled = !can;
  $('btnFast').style.opacity = $('btnBlind').style.opacity = can ? 1 : 0.35;
  $('inChalT').textContent = can
    ? 'You cleared this. Now push it: each challenge run you pass earns a badge and bonus XP.' +
      (r.fast ? ' ⚡ done.' : '') +
      (r.blind ? ' 👁 done.' : '')
    : 'Clear this stop once to unlock harder runs.';
  $('inReps').style.display = makeReps(L) ? 'block' : 'none';
  {
    const r0 = rec(id),
      slowFirst = !r0.slow && !(r0.stars >= 1);
    $('btnSlow').className = slowFirst ? 'pink' : 'ghost';
    $('btnPerform').className = slowFirst ? '' : 'pink';
    $('btnSlow').textContent = '① Slow run (70% speed)' + (r0.slow ? ' ✓' : '');
    $('inSlowTip').textContent = slowFirst
      ? 'Slow first. Play it once at 70% and get the notes right; then full speed is mostly a matter of letting go. Slow, correct playing is how hands learn a passage.'
      : 'Stuck on a spot at full speed? Go back to the slow run. That is not a retreat, it is the method.';
  }
  feelOpen(id);
  stepInit(id);
  show('intro');
}
// ---------------- Feel: the same phrase played two ways, your own take, and the teacher's voice ----------------
const FEEL = window.KOA_FEEL || {};
let feelT = [],
  feelShaped = 'A',
  lastTake = null,
  moreFn = null;
function feelStop() {
  feelT.forEach((t) => (t && t.iv ? clearInterval(t.iv) : clearTimeout(t)));
  feelT = [];
  ['feelA', 'feelB', 'btnHear'].forEach((id) => {
    const b = $(id);
    if (b && b.dataset.lbl) b.textContent = b.dataset.lbl;
  });
}
function feelRun(evs, btn) {
  /* evs: [{at (s), m, vel, dur}] */ const was = btn.dataset.on === '1';
  feelStop();
  ['feelA', 'feelB', 'btnHear'].forEach((id) => {
    $(id).dataset.on = '';
  });
  if (was) return;
  if (!ctx) initAudio();
  if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
  btn.dataset.lbl = btn.dataset.lbl || btn.textContent;
  btn.dataset.on = '1';
  btn.textContent = '■ Stop';
  let end = 0;
  evs.forEach((e) => (end = Math.max(end, e.at + Math.min(e.dur, 1.2))));
  /* each note goes to the audio clock a quarter second ahead of time, from a timer every 50 ms: steady timing
     however busy the page is, and Stop cuts it off within that quarter second */
  const t0 = (ctx ? ctx.currentTime : 0) + 0.08,
    todo = evs.slice().sort((a, b) => a.at - b.at);
  let i = 0;
  const pump = () => {
    if (!ctx) return;
    while (i < todo.length && t0 + todo[i].at <= ctx.currentTime + 0.25) {
      const e = todo[i++];
      tone(e.m, e.vel, e.dur, !!e.x, t0 + e.at - ctx.currentTime);
    }
  };
  pump();
  const iv = setInterval(pump, 50);
  feelT.push({ iv });
  feelT.push(
    setTimeout(
      () => {
        btn.dataset.on = '';
        feelStop();
      },
      end * 1000 + 300,
    ),
  );
}
function feelPhrase(L, shaped) {
  /* the opening of the piece, either dead level and strict, or shaped the way a musician would */
  const bar = L.timeSig[0],
    spb = 60 / L.tempo,
    nb = 8 * bar * spb <= 17 ? 8 : 4,
    lim = nb * bar,
    ns = L.notes.filter((n) => n.start < lim - 1e-6),
    hasR = ns.some((n) => n.hand === 'R'),
    mel = (n) => !hasR || n.hand === 'R';
  const lastStart = Math.max(...ns.map((n) => n.start)),
    warp = (b) => {
      const s0 = lim - bar;
      return 0.15 + (b <= s0 || !shaped ? b * spb : s0 * spb + (b - s0) * spb * (1 + (0.6 * (b - s0)) / bar));
    };
  const peaks = {};
  if (shaped)
    for (let p = 0; p * 4 * bar < lim; p++) {
      const a = p * 4 * bar,
        z = Math.min(lim, a + 4 * bar),
        m = ns.filter((n) => mel(n) && n.pitch !== 'any' && n.start >= a && n.start < z);
      let pk = 0.6;
      if (m.length) {
        const top = m.reduce((x, y) => (y.pitch > x.pitch ? y : x)),
          x = (top.start - a) / (z - a);
        if (x >= 0.25 && x <= 0.85) pk = x;
      }
      peaks[p] = pk;
    }
  return ns.map((n) => {
    const m = n.pitch === 'any' ? 72 : n.pitch,
      len = n.len * spb;
    if (!shaped) return { at: warp(n.start), m, vel: 0.6, dur: Math.max(0.11, len * 0.45), x: 1 };
    const p = Math.floor(n.start / (4 * bar) + 1e-6),
      a = p * 4 * bar,
      z = Math.min(lim, a + 4 * bar),
      x = (n.start - a) / (z - a),
      pk = peaks[p],
      sh = x <= pk ? x / pk : 1 - (x - pk) / (1 - pk),
      last = n.start === lastStart;
    let vel = 0.26 + 0.62 * sh * sh;
    if (n.pitch === 'any') {
      const inBar = n.start % bar;
      vel = inBar < 1e-6 ? 0.92 : Math.abs(inBar - Math.round(inBar)) < 1e-6 ? 0.5 : 0.26;
    } else if (!mel(n)) vel *= 0.5;
    if (last) vel *= 0.55;
    return {
      at: warp(n.start) + (last ? 0.2 : 0),
      m,
      vel,
      dur: last ? Math.max(2.6, len * 1.8) : len * 1.12 + 0.04,
      x: last ? 0 : 1,
    };
  });
}
function feelOpen(id) {
  const F = FEEL[id],
    L = lessons[id];
  feelStop();
  $('inFeel').style.display = F ? '' : 'none';
  $('inCoach').textContent = F ? F.before : '';
  $('inCoach').style.display = F ? '' : 'none';
  if (!F) return;
  feelShaped = Math.random() < 0.5 ? 'A' : 'B';
  $('feelAsk').textContent = F.ask;
  $('feelTell').textContent = F.tell;
  $('feelListen').innerHTML = `<b>${F.listen.piece}.</b> ${F.listen.what}`;
  const done = !!save.shrines['feel-' + id];
  $('feelAfter').style.display = done ? 'block' : 'none';
  $('feelVerdict').textContent = '';
  const song = F.arc && (window.KOA_ARCADE || { songs: [] }).songs.find((x) => x.id === F.arc);
  $('feelArc').innerHTML = song
    ? `<button class="ghost" id="feelArcB">★ The real score is in the Arcade: ${song.title}</button>`
    : '';
  if (song)
    $('feelArcB').onclick = () => {
      feelStop();
      renderArcade();
    };
  $('feelA').onclick = () => feelRun(feelPhrase(L, feelShaped === 'A'), $('feelA'));
  $('feelB').onclick = () => feelRun(feelPhrase(L, feelShaped === 'B'), $('feelB'));
  const pick = (p) => {
    const right = p === feelShaped;
    $('feelVerdict').textContent = right
      ? `Player ${p} it is. Here is what ${p} was doing that the other one was not.`
      : `You picked the level one, which is a fair taste: it is cleaner. But listen to Player ${feelShaped} once more with this in mind.`;
    $('feelAfter').style.display = 'block';
    if (!save.shrines['feel-' + id]) {
      save.shrines['feel-' + id] = true;
      save.stats.feeling = (save.stats.feeling || 0) + 1;
      save.xp += 20;
      persist();
      dailyMark('f');
    }
    stepShow(1, true);
  };
  $('feelPA').onclick = () => pick('A');
  $('feelPB').onclick = () => pick('B');
}
let stepAt = 0;
function stepState(id) {
  const LS = SHRINES.find((x) => x.learn === id || (x.also || []).includes(id)),
    cleared = starsOf(id) >= 1,
    d0 = !LS || !!save.shrines[LS.id] || cleared,
    d1 = !FEEL[id] || !!save.shrines['feel-' + id] || cleared;
  return { done: [d0, d1, cleared], open: [true, d0, d0 && d1], has: [true, !!FEEL[id], true] };
}
/* The stop opens on its three cards (design/screens/lesson.html): the step to do next is lit and carries
   START. Learn starts its lesson straight from the card; Feel and Play open their panel under the cards. */
let stepOpen = false;
function stepShow(k, open) {
  const id = current.id,
    st = stepState(id),
    LS = SHRINES.find((x) => x.learn === id || (x.also || []).includes(id));
  if (!st.open[k] || !st.has[k]) return;
  stepAt = k;
  stepOpen = !!open && (k > 0 || !LS);
  feelStop();
  ['inLearn', 'inFeel', 'inPlay'].forEach((c, i) => {
    $(c).style.display = stepOpen && i === k ? '' : 'none';
  });
  const M = mastery(id),
    r = rec(id),
    desc = [
      LS
        ? LS.short + '. About fifteen minutes: the idea, things to try on the keys, a short check.'
        : 'Short notes on what this stop is about.',
      'Two players, the same notes. Hear the difference, then record your own take, with nobody keeping score.',
      'The piece itself, with the falling notes. One star opens the next stop; three is the piece learned.',
    ],
    foot = [
      LS
        ? st.done[0]
          ? '<span class="ok">Done</span><button class="mBtn" id="btnLearn">Review the lesson</button>'
          : '<button class="mBtn prim stGo" id="btnLearn">Start</button><span>+120 XP</span>'
        : '<button class="mBtn stGo">Open</button>',
      st.done[1]
        ? '<span class="ok">Done</span>'
        : st.open[1]
          ? '<button class="mBtn prim stGo">Start</button><span>+20 XP</span>'
          : '<span>After Learn</span>',
      st.done[2]
        ? `<span class="ok">${'★'.repeat(r.stars || 0)}${'☆'.repeat(3 - (r.stars || 0))} ${M.name}</span><button class="mBtn stGo">Play</button>`
        : st.open[2]
          ? '<button class="mBtn prim stGo">Start</button>'
          : `<span>After ${st.has[1] && !st.done[1] && st.done[0] ? 'Feel' : 'Learn'}</span>`,
    ];
  [...$('inSteps').children].forEach((b, i) => {
    b.className =
      'stCard' + (i === k ? ' on' : '') + (st.done[i] ? ' done' : '') + (st.open[i] ? '' : ' shut');
    b.style.display = st.has[i] ? '' : 'none';
    b.innerHTML = `<span class="stN">Step ${i + 1}</span><span class="stT">${['Learn', 'Feel', 'Play'][i]}</span><span class="stD">${desc[i]}</span><div class="stF">${foot[i]}</div>`;
  });
  const bl = $('btnLearn');
  if (bl && LS)
    bl.onclick = (e) => {
      e.stopPropagation();
      openShrine(LS.id);
      if (shrine) shrine.from = id;
    };
  if (stepOpen) {
    const el = $(['inLearn', 'inFeel', 'inPlay'][k]);
    if (el.scrollIntoView) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
  } else window.scrollTo(0, 0);
}
function stepInit(id) {
  const st = stepState(id);
  stepShow(st.done[2] ? 2 : !st.done[0] ? 0 : !st.done[1] && st.has[1] ? 1 : 2);
}
$('inSteps').onclick = (e) => {
  const c = e.target.closest('.stCard');
  if (!c || c.classList.contains('shut')) return;
  const k = +c.dataset.step,
    bl = k === 0 && $('btnLearn');
  if (bl) bl.onclick(e);
  else stepShow(k, true);
};
$('inArcGo').onclick = () => {
  feelStop();
  renderArcade();
};
$('feelNext').onclick = () => stepShow(2, true);
$('btnTake').onclick = () => {
  feelStop();
  startGame('perform', 'take');
};
$('btnHear').onclick = () => {
  if (!lastTake || !lastTake.length) return;
  const t0 = lastTake[0].t;
  feelRun(
    lastTake.map((e) => ({
      at: 0.15 + (e.t - t0) / 1000,
      m: e.m,
      vel: e.vel,
      dur: Math.max(0.12, Math.min(6, ((e.off || e.t + 900) - e.t) / 1000)),
      x: 1,
    })),
    $('btnHear'),
  ); /* played back with your real note lengths, so gaps and joins are audible */
};
function coachAfter(G, show) {
  const F = G && G.L && FEEL[G.L.id];
  $('resCoach').textContent = show && F ? F.after : '';
  lastTake = G && G.rec && G.rec.length > 1 ? G.rec : null;
  $('btnHear').style.display = lastTake ? '' : 'none';
}
const trialBase = () =>
  ['r1-13-three-homes', 'r1-12-together', 'r1-03-five']
    .map((id) => lessons[id])
    .find((L) => L && makeReps(L));
function startTrial() {
  const B = trialBase();
  if (!B) return;
  current = B;
  const R = makeReps(B);
  R.notes.forEach((n) => {
    n.finger = 0;
  });
  startGame(
    'perform',
    'blind',
    Object.assign(R, { id: 'trial-r1', title: 'Region 1 reading trial', trial: true, reps: false }),
  );
}
$('btnTrial').onclick = () => startTrial();
$('btnBack').onclick = () => {
  feelStop();
  renderMap();
};
$('btnListen').onclick = () => startGame('listen');
$('btnPerform').onclick = () => startGame('perform');
$('btnSlow').onclick = () => startGame('perform', 'slow');
$('btnRepsP').onclick = () => startGame('perform', null, makeReps(current));
$('btnFast').onclick = () => startGame('perform', 'fast');
$('btnBlind').onclick = () => startGame('perform', 'blind');
