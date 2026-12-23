// Lesson pictures: what the right-hand side of a Learn page shows when the page has something to picture. Each is an
// original drawing in the game's own colours, made to show the point the words beside it make. A page names one with
// pic: 'name'; a picture may have views (buttons under it), and notes that light as they are heard. tune: one tune with
// its own button; tunes: one per view, played by the view's button. The rest of World 1's pictures: pictures-w1.js.
'use strict';
const PW = 460,
  PH = 330;
const pTxt = (x, y, t, o = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" font-size="${o.s || 13}" font-weight="${o.w || 500}" fill="${o.c || UI.soft}"${o.i ? ' font-style="italic"' : ''}${o.h ? ` stroke="${UI.panel || '#0b0e1f'}" stroke-width="7" paint-order="stroke" stroke-linejoin="round"` : ''}${o.f ? ` font-family="${o.f.replace(/"/g, "'")}"` : ''}>${t}</text>`;
const pLine = (x1, y1, x2, y2, c, w = 1.5, d = '') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${d ? ` stroke-dasharray="${d}"` : ''}/>`;
/* a note that lights when the i-th note of the tune is heard */
const pNote = (x, y, i, o = {}) =>
  `<ellipse class="pN" data-i="${i}" cx="${x}" cy="${y}" rx="${o.r || 9}" ry="${(o.r || 9) * 0.76}" transform="rotate(-18 ${x} ${y})" fill="${o.c || UI.gold}"/>`;
const pArrow = (x1, y1, x2, y2, c) => {
  const a = Math.atan2(y2 - y1, x2 - x1),
    p = (t) => `${(x2 - 9 * Math.cos(a + t)).toFixed(1)} ${(y2 - 9 * Math.sin(a + t)).toFixed(1)}`;
  return (
    pLine(x1, y1, x2, y2, c) +
    `<path d="M${p(0.45)}L${x2} ${y2}L${p(-0.45)}" fill="none" stroke="${c}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`
  );
};
const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
/* how many letters above Middle C a white key is */
const pStep = (m) => LETTERS.indexOf(NAMES[m % 12]) + 7 * (Math.floor(m / 12) - 5);

const PICS = {
  /* lesson 5, page 1: the same tune in words, and as a graph */
  words: {
    tune: { notes: [67, 71, 69, 65, 64], at: [0, 0.4, 0.8, 1.2, 1.6], dur: [0.5, 0.5, 0.5, 0.5, 1.8] },
    hear: '▶ Hear the tune',
    draw() {
      const X = [112, 166, 220, 274, 328],
        y = (m) => 262 - (pStep(m) - 2) * 25,
        T = this.tune.notes;
      return (
        pTxt(230, 34, '“It goes up a bit, then, sort of, down,', { s: 17, i: 1, c: UI.ink, f: UI.fontDisp }) +
        pTxt(230, 57, 'then there is a long one.”', { s: 17, i: 1, c: UI.ink, f: UI.fontDisp }) +
        pTxt(230, 84, 'IN WORDS: COULD YOU SING IT?', { s: 10, w: 600, c: UI.quiet }) +
        pLine(60, 98, 400, 98, UI.line) +
        pArrow(76, 292, 76, 122, UI.quiet) +
        pArrow(76, 292, 408, 292, UI.quiet) +
        pTxt(76, 114, 'higher', { s: 11 }) +
        pTxt(408, 312, 'later', { s: 11, a: 'end' }) +
        `<path d="M${T.map((m, i) => X[i] + ' ' + y(m)).join('L')}" fill="none" stroke="${UI.accent}" stroke-width="1.5" opacity=".45"/>` +
        `<rect class="pN" data-i="4" x="328" y="${y(T[4]) - 5}" width="62" height="10" rx="5" fill="${UI.gold}"/>` +
        T.map((m, i) => pNote(X[i], y(m), i)).join('') +
        pTxt(240, 312, 'the same tune as a graph', { s: 12, c: UI.gold, w: 600 })
      );
    },
  },
  /* lesson 5, page 3: squiggles, then one line, then the red F line and the yellow C line */
  lines: {
    views: ['No line', 'One line', 'Red and yellow'],
    tune: { notes: [65, 67, 69, 72, 71, 72, 69, 67, 65], gap: 0.42 },
    hear: '▶ Sing it',
    draw(v) {
      const T = this.tune.notes,
        ROW = 30,
        y = (m) => 262 - (pStep(m) - 2) * ROW /* E at the bottom, D at the top */,
        X = (i) => 146 + i * 31,
        red = '#ff5d5d',
        yel = '#ffd84a';
      let s = '';
      if (v === 2) {
        /* a keyboard stood on its side, each key level with its row: no black key inside a half step */
        for (let d = 2; d <= 8; d++) {
          const yy = 262 - (d - 2) * ROW,
            L = LETTERS[d % 7],
            hot = L === 'F' || L === 'C';
          s +=
            `<rect x="18" y="${yy - ROW / 2 + 0.75}" width="62" height="${ROW - 1.5}" rx="2" fill="${hot ? (L === 'F' ? '#ffd0d0' : '#fff0b5') : UI.ink}"/>` +
            pTxt(68, yy + 4.5, L, { s: 12, w: 700, c: '#1b1f3a' });
        }
        /* the black keys go on top, between the whites they part */
        for (let d = 2; d < 8; d++)
          if (LETTERS[d % 7] !== 'E' && LETTERS[d % 7] !== 'B')
            s += `<rect x="18" y="${262 - (d - 2) * ROW - ROW / 2 - 8}" width="36" height="16" rx="2" fill="#0b0e1f" stroke="${UI.quiet}" stroke-width=".6"/>`;
        [
          ['F', 3, red],
          ['C', 7, yel],
        ].forEach(([n, d, c]) => {
          const yy = 262 - (d - 2) * ROW;
          s +=
            `<path d="M86 ${yy + ROW}h7v${-ROW}h-7" fill="none" stroke="${c}" stroke-width="1.5"/>` +
            pTxt(98, yy + ROW / 2 + 4, 'half', { s: 10, w: 600, a: 'start', c }) +
            pLine(126, yy, 446, yy, c, 3) +
            pTxt(446, yy - 7, n + ' line', { s: 11, w: 700, a: 'end', c });
        });
      } else if (v === 1) {
        s +=
          pLine(126, y(65), 446, y(65), UI.ink, 2) +
          pTxt(376, y(65) + 17, 'this line is F: measure from here', { s: 12, a: 'end', c: UI.gold, w: 600 });
      }
      /* neumes: with no line, loose strokes that only lean up or down; with lines, square-cut marks in place */
      if (v === 0) {
        const M = [0, 1, 0, 1, 0, 1, 0, 0, 1];
        s +=
          T.map((m, i) => {
            const x = 90 + i * 34,
              up = [1, 1, 1, 1, 0, 1, 0, 0, 0][i],
              yy = 158 + M[i] * 7;
            return `<path class="pN" data-i="${i}" d="M${x} ${yy + (up ? 13 : -13)}q${up ? 5 : 9} ${up ? -7 : 7} 15 ${up ? -26 : 26}" fill="none" stroke="${UI.gold}" stroke-width="5" stroke-linecap="round"/>`;
          }).join('') +
          pTxt(230, 224, 'Glo   -   -   ri   -   -   a', { s: 21, c: UI.ink, f: UI.fontDisp }) +
          pTxt(230, 60, 'up… up… up… down…', { s: 17, i: 1, c: UI.ink, f: UI.fontDisp }) +
          pTxt(230, 82, 'but by how much?', { s: 13, c: UI.gold, w: 600 });
      } else
        s += T.map(
          (m, i) =>
            `<rect class="pN" data-i="${i}" x="${X(i) - 8}" y="${y(m) - 7}" width="16" height="14" rx="1.5" transform="skewY(-6)" style="transform-origin:${X(i)}px ${y(m)}px" fill="${UI.gold}"/>`,
        ).join('');
      s += pTxt(
        230,
        318,
        [
          'Fine, if you already know the tune.',
          'Now every mark has a height.',
          'Lines painted where there is no black key between: E to F, B to C.',
        ][v],
        { s: 13 },
      );
      return s;
    },
  },
  /* lesson 5, page 4: how many lines? four, five, seven, with the same note to find */
  howmany: {
    views: ['Four lines', 'Five', 'Seven'],
    draw(v) {
      const n = [4, 5, 7][v],
        G = 26,
        yb = 176 + ((n - 1) * G) / 2 - 4,
        T = [
          [0, 1, 2, 3, 4, 3, 2, 4, 6],
          [2, 3, 6, 5, 4, 6, 8, 7, 4],
          [1, 4, 6, 9, 8, 10, 12, 5, 3],
        ][v];
      let s = '';
      for (let i = 0; i < n; i++) s += pLine(40, yb - i * G, 420, yb - i * G, UI.quiet, 1.6);
      s += T.map((d, i) =>
        pNote(72 + i * 40, yb - (d * G) / 2, i, { r: 12, c: i === 4 ? UI.accent : UI.gold }),
      ).join('');
      s +=
        pTxt(
          230,
          32,
          [
            'Guido, about 1030',
            'The usual number since about the 1300s',
            'Some keyboard books, into the 1600s',
          ][v],
          {
            s: 20,
            c: UI.ink,
            f: UI.fontDisp,
          },
        ) +
        pTxt(
          230,
          54,
          [
            'Enough for any chant, and chant still uses four.',
            'Room for a wider tune, and still read at a glance.',
            'Quick: which line is the blue note on?',
          ][v],
          {
            s: 13,
            c: v === 2 ? UI.accent : UI.soft,
            w: v === 2 ? 600 : 500,
          },
        ) +
        pTxt(
          230,
          318,
          [
            'On a line or in a space: both count.',
            'A middle line, two above, two below.',
            'You had to count. That is why it died out.',
          ][v],
          {
            s: 13,
            c: UI.gold,
            w: 600,
          },
        );
      return s;
    },
  },
  /* lesson 5, last page: the whole lesson on one staff */
  staffmap: {
    tune: { notes: [60, 67, 69, 71, 74, 70], gap: 0.5 },
    hear: '▶ Hear them',
    draw() {
      const G = 24,
        yb = 218,
        y = (m) => yb - ((pStep(m === 70 ? 71 : m) - 2) * G) / 2,
        X = [134, 190, 236, 292, 348, 408],
        T = this.tune.notes;
      let s = '';
      for (let i = 0; i < 5; i++)
        s += pLine(34, yb - i * G, 436, yb - i * G, i === 1 ? UI.accent : UI.quiet, i === 1 ? 2.4 : 1.4);
      s +=
        `<text x="36" y="${yb + 21}" font-size="122" fill="${UI.ink}" font-family="serif">𝄞</text>` +
        pLine(X[0] - 17, y(60), X[0] + 17, y(60), UI.ink, 2) +
        T.map((m, i) => pNote(X[i], y(m), i, { r: 11 })).join('') +
        `<text x="${X[5] - 15}" y="${y(70) + 9}" font-size="30" text-anchor="end" fill="${UI.gold}" font-family="serif">♭</text>` +
        pTxt(X[0] + 24, y(60) + 6, 'Middle C, on a line of its own', { s: 12, a: 'start' }) +
        pTxt(182, 98, 'The clef curls round the G line', { s: 12, c: UI.accent, w: 600 }) +
        `<path d="M${X[1]} ${y(67) - 16}q18 -24 ${X[2] - X[1]} -12" fill="none" stroke="${UI.soft}" stroke-width="1.4"/>` +
        pTxt(207, y(67) - 40, 'step', { s: 12, w: 600, c: UI.ink }) +
        `<path d="M${X[3]} ${y(71) + 17}q34 18 ${X[4] - X[3]} -17" fill="none" stroke="${UI.soft}" stroke-width="1.4"/>` +
        pTxt(328, y(71) + 38, 'skip', { s: 12, w: 600, c: UI.ink }) +
        pTxt(436, 98, 'a black key', { s: 12, a: 'end' }) +
        pTxt(436, 113, 'borrows B’s place', { s: 12, a: 'end' }) +
        pArrow(18, 226, 18, 118, UI.quiet) +
        pTxt(12, 104, 'higher', { s: 11, a: 'start' }) +
        pArrow(150, 296, 420, 296, UI.quiet) +
        pTxt(142, 300, 'time', { s: 11, a: 'end' }) +
        pTxt(230, 48, 'A graph of sound', { s: 24, c: UI.ink, f: UI.fontDisp });
      return s;
    },
  },
};
/* light the i-th note of the picture (or of the staff) for as long as it sounds */
function picLit(i, sec) {
  document.querySelectorAll(`#shPic .pN[data-i="${i}"],#shStaff .pN[data-i="${i}"]`).forEach((e) => {
    e.classList.add('lit');
    setTimeout(() => e.classList.remove('lit'), Math.max(180, sec * 850));
  });
}
/* show a page's picture; its buttons go in the page's demo row, made with the page's own button maker */
function picShow(name, sh, demo, btn) {
  const P = PICS[name],
    box = $('shPic');
  box.style.display = P ? 'block' : 'none';
  box.innerHTML = '';
  if (!P) return;
  let v = 0;
  const vb = [],
    put = () => {
      box.innerHTML = `<svg viewBox="0 0 ${PW} ${PH}" role="img" aria-label="Picture for this page">${P.draw(v)}</svg>`;
      vb.forEach((b, i) => b.setAttribute('aria-pressed', i === v));
    },
    /* a note may be a chord: a list of pitches that sound, and light, together */
    play = (T) => {
      if (sh.snd) sh.snd.stop();
      sh.snd = playTimed(
        T.notes.flatMap((n, i) =>
          [].concat(n).map((m, k) => ({
            i,
            k,
            at: T.at ? T.at[i] : i * T.gap,
            m,
            vel: T.vel ? T.vel[i] : 0.55,
            dur: T.dur ? T.dur[i] : T.gap * 1.3,
          })),
        ),
        (e) => e.k || picLit(e.i, T.dur ? T.dur[e.i] : T.gap),
      );
    };
  (P.views || []).forEach((label, i) => {
    const T = P.tunes && P.tunes[i],
      b = btn((T ? '▶ ' : '') + label, 'picV', () => {
        if (sh.snd) sh.snd.stop();
        v = i;
        put();
        if (T) play(T);
      });
    vb.push(b);
    demo.appendChild(b);
  });
  if (P.tune) demo.appendChild(btn(P.hear, 'gold', () => play(P.tune)));
  put();
}
