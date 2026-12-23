// Lesson pictures for World 1, lessons 1 to 12 (lesson 5's own are in pictures.js, with the helpers). Same rules: each
// is an original drawing that makes the point the words beside it make, and its notes light as they are heard.
'use strict';
const pBig = (y, t, c) => pTxt(230, y, t, { s: 21, c: c || UI.ink, f: UI.fontDisp }),
  pFoot = (t, c) => pTxt(230, 316, t, { s: 13, c: c || UI.gold, w: 600 }),
  pBox = (x, y, w, h, c, o = {}) =>
    `<rect${o.i != null ? ` class="pN" data-i="${o.i}"` : ''} x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r == null ? 6 : o.r}" fill="${o.f || c}" fill-opacity="${o.o == null ? 1 : o.o}"${o.st ? ` stroke="${c}" stroke-width="1.5"` : ''}/>`,
  pDot = (x, y, r, c, i) =>
    `<circle${i != null ? ` class="pN" data-i="${i}"` : ''} cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`,
  pPath = (d, c, w = 2, o = '') =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`,
  /* a hop from one x to another, h high (negative h hangs below) */
  pHop = (x1, x2, y, h, c, w = 2) => pPath(`M${x1} ${y}Q${(x1 + x2) / 2} ${y - 2 * h} ${x2} ${y}`, c, w),
  /* a curve from a function of 0..1 */
  pWave = (x, y, w, fn, c, sw = 2.2, o = '') => {
    let d = '';
    for (let i = 0; i <= 200; i++)
      d += (i ? 'L' : 'M') + (x + (w * i) / 200).toFixed(1) + ' ' + (y - fn(i / 200)).toFixed(1);
    return pPath(d, c, sw, o);
  },
  pSin = (n) => (t) => Math.sin(t * n * 2 * Math.PI),
  pStaff = (x1, x2, yb, G, c) =>
    [0, 1, 2, 3, 4].map((i) => pLine(x1, yb - i * G, x2, yb - i * G, c || UI.quiet, 1.4)).join('');
/* a piece of keyboard: nW white keys up from lo. lab, tint: by MIDI number; idx: which note of the tune lights a key */
function pKeys(x, y, w, h, lo, nW, o = {}) {
  const ww = w / nW,
    lab = o.lab || {},
    tint = o.tint || {},
    idx = o.idx || {},
    cx = {};
  let whites = '',
    blacks = '',
    k = 0;
  const key = (m, X, W, H, fill, extra) =>
    `<rect${idx[m] != null ? ` class="pN" data-i="${idx[m]}"` : ''} x="${X.toFixed(1)}" y="${y}" width="${W.toFixed(1)}" height="${H}" rx="${Math.min(3, W / 6)}" fill="${fill}"${extra}/>`;
  for (let m = lo; k < nW || (k === nW && isBlack(m) && 0); m++) {
    if (isBlack(m)) {
      const X = x + k * ww - ww * 0.3;
      cx[m] = X + ww * 0.3;
      blacks += key(
        m,
        X,
        ww * 0.6,
        h * 0.62,
        tint[m] || '#0b0e1f',
        ` stroke="${UI.quiet}" stroke-width=".6"`,
      );
      if (lab[m])
        blacks += pTxt(cx[m], y + h * 0.5, lab[m], {
          s: Math.min(12, ww * 0.42),
          w: 700,
          c: tint[m] ? '#1b1f3a' : UI.gold,
        });
    } else {
      const X = x + k * ww;
      cx[m] = X + ww / 2;
      whites += key(m, X + 0.7, ww - 1.4, h, tint[m] || UI.ink, '');
      if (lab[m])
        whites += pTxt(cx[m], y + h - 9, lab[m], { s: Math.min(14, ww * 0.5), w: 700, c: '#1b1f3a' });
      k++;
    }
  }
  return { s: whites + blacks, cx };
}
/* a line of years, each with a name and one line under it */
function pTime(rows, y0, dy) {
  return (
    pLine(112, y0 - 4, 112, y0 + (rows.length - 1) * dy - 4, UI.quiet, 2) +
    rows
      .map(([yr, name, sub, hot], i) => {
        const y = y0 + i * dy;
        return (
          pTxt(94, y, yr, { s: 14, w: 700, a: 'end', c: hot ? UI.gold : UI.soft }) +
          pDot(112, y - 5, hot ? 7 : 5, hot ? UI.gold : UI.accent) +
          pTxt(132, y, name, { s: 16, a: 'start', w: 600, c: hot ? UI.gold : UI.ink }) +
          pTxt(132, y + 17, sub, { s: 12.5, a: 'start' })
        );
      })
      .join('')
  );
}
const TRI = { C: [60, 64, 67], F: [60, 65, 69], G: [59, 62, 67] };

Object.assign(PICS, {
  // ---- lesson 1 ----
  clapnote: {
    tune: { notes: [60], gap: 2 },
    hear: '▶ Hear the note',
    draw() {
      const rnd = (t) => Math.sin(t * 211) * 0.5 + Math.sin(t * 487 + 1) * 0.3 + Math.sin(t * 1013 + 2) * 0.4;
      return (
        pTxt(24, 36, 'A CLAP', { s: 12, w: 700, a: 'start', c: UI.magenta }) +
        pWave(24, 92, 412, (t) => (t < 0.04 ? 0 : 46 * Math.exp(-(t - 0.04) * 14) * rnd(t)), UI.magenta) +
        pTxt(436, 138, 'one untidy shove of air, then nothing', { s: 13, a: 'end' }) +
        pLine(24, 158, 436, 158, UI.line) +
        pTxt(24, 184, 'A PIANO KEY', { s: 12, w: 700, a: 'start', c: UI.gold }) +
        pWave(
          24,
          238,
          412,
          (t) => 36 * Math.exp(-t * 0.8) * pSin(13)(t),
          UI.gold,
          2.4,
          'class="pN" data-i="0"',
        ) +
        pFoot('the same swing, over and over: you can sing it')
      );
    },
  },
  landmarks: {
    tune: { notes: [60, 67, 72], gap: 0.8 },
    hear: '▶ C, G, C',
    draw() {
      const K = pKeys(30, 186, 400, 104, 60, 8, {
          lab: { 60: 'C', 67: 'G', 72: 'C' },
          tint: { 60: UI.gold, 67: UI.accent, 72: UI.gold },
          idx: { 60: 0, 67: 1, 72: 2 },
        }),
        a = K.cx[60],
        g = K.cx[67],
        c = K.cx[72];
      return (
        pBig(36, 'Two landmarks, one map') +
        pHop(a, c, 176, 56, UI.gold, 2.4) +
        pTxt((a + c) / 2, 82, 'octave · 2 to 1 · the same note, higher', { s: 13, c: UI.gold, w: 600 }) +
        pHop(a, g, 176, 28, UI.accent, 2.4) +
        pTxt((a + g) / 2, 169, 'fifth · 3 to 2', { s: 13, c: UI.accent, w: 600 }) +
        K.s +
        pFoot('two black keys · three black keys · repeat', UI.soft)
      );
    },
  },
  // ---- lesson 2 ----
  missing: {
    draw() {
      const K = pKeys(30, 110, 400, 150, 60, 8, {
          lab: { 60: 'C', 62: 'D', 64: 'E', 65: 'F', 67: 'G', 69: 'A', 71: 'B', 72: 'C' },
        }),
        q = (a, b) => {
          const x = (K.cx[a] + K.cx[b]) / 2;
          return (
            `<rect x="${x - 15}" y="110" width="30" height="93" rx="3" fill="${UI.gold}" fill-opacity=".12" stroke="${UI.gold}" stroke-width="2" stroke-dasharray="5 5"/>` +
            pTxt(x, 166, '?', { s: 26, w: 700, c: '#a8720c' }) +
            pArrow(x, 72, x, 102, UI.gold)
          );
        };
      return (
        pTxt(230, 44, 'Two black keys never turned up for work', { s: 18, c: UI.ink, f: UI.fontDisp }) +
        K.s +
        q(64, 65) +
        q(71, 72) +
        pFoot('E to F, and B to C. Why there?')
      );
    },
  },
  wolf: {
    views: ['For centuries', 'Now'],
    draw(v) {
      const N = ['C', 'G', 'D', 'A', 'E', 'B', 'F♯', 'C♯', 'G♯', 'E♭', 'B♭', 'F'];
      let s =
        pBig(38, v ? 'Everyone takes a sliver' : 'One fifth takes all of it') +
        pTxt(230, 60, 'how far each of the twelve fifths is from a perfect 3 to 2', { s: 12.5 }) +
        pLine(28, 92, 432, 92, UI.accent, 2) +
        pTxt(432, 84, 'perfect', { s: 11, a: 'end', c: UI.accent });
      N.forEach((n, i) => {
        const x = 34 + i * 33.5,
          h = v ? 15 : i === 8 ? 168 : 2;
        s +=
          pBox(x, 92, 25, h, v ? UI.gold : i === 8 ? UI.bad : UI.good, { r: 3 }) +
          pTxt(x + 12.5, 286, n, { s: 11, c: !v && i === 8 ? UI.bad : UI.quiet, w: 600 });
      });
      return (
        s +
        (v ? '' : pTxt(290, 190, 'the wolf', { s: 20, a: 'end', c: UI.bad, f: UI.fontDisp })) +
        pFoot(
          v ? 'All a hair out. Nobody notices.' : 'Eleven are perfect. One howls, so you never play it.',
          v ? UI.gold : UI.bad,
        )
      );
    },
  },
  chain: {
    tune: { notes: [65, 67, 69, 71, 72, 74, 76, 77], gap: 0.3 },
    hear: '▶ The seven, in order',
    draw() {
      const W = ['F', 'C', 'G', 'D', 'A', 'E', 'B'],
        B = ['F♯', 'C♯', 'G♯', 'D♯', 'A♯'],
        K = pKeys(30, 206, 400, 84, 65, 8, {
          idx: { 65: 0, 67: 1, 69: 2, 71: 3, 72: 4, 74: 5, 76: 6, 77: 7 },
          lab: { 65: 'F', 67: 'G', 69: 'A', 71: 'B', 72: 'C', 74: 'D', 76: 'E', 77: 'F' },
          tint: { 66: UI.gold, 68: UI.gold, 70: UI.gold, 73: UI.gold, 75: UI.gold },
        });
      const row = (L, y, x0, c, t) =>
        L.map((n, i) => {
          const x = x0 + i * 56;
          return (
            (i ? pLine(x - 40, y, x - 16, y, UI.quiet, 2) : '') +
            pDot(x, y, 17, c) +
            pTxt(x, y + 5, n, { s: 14, w: 700, c: t })
          );
        }).join('');
      return (
        pTxt(30, 30, 'Stack six fifths: the white keys', { s: 14, a: 'start', c: UI.ink, w: 600 }) +
        row(W, 62, 62, UI.ink, '#1b1f3a') +
        pTxt(30, 112, 'Five more: the black keys', { s: 14, a: 'start', c: UI.gold, w: 600 }) +
        row(B, 144, 62, UI.gold, '#1b1f3a') +
        pTxt(386, 149, 'then F again,', { s: 12, c: UI.soft }) +
        pTxt(386, 164, 'nearly', { s: 12, c: UI.soft }) +
        pTxt(230, 194, 'sorted by height', { s: 12 }) +
        K.s +
        pFoot('7 + 5 = 12')
      );
    },
  },
  // ---- lesson 3 ----
  mislabel: {
    tune: { notes: [57, 59, 60, 62, 64, 65, 67], gap: 0.4 },
    hear: '▶ The alphabet, in order',
    draw() {
      const L = { 57: 'A', 59: 'B', 60: 'C', 62: 'D', 64: 'E', 65: 'F', 67: 'G', 69: 'A' },
        K = pKeys(30, 130, 400, 130, 57, 8, {
          lab: L,
          tint: { 57: UI.accent, 60: UI.gold },
          idx: { 57: 0, 59: 1, 60: 2, 62: 3, 64: 4, 65: 5, 67: 6 },
        });
      return (
        pTxt(K.cx[57] - 20, 60, 'The alphabet', { s: 14, a: 'start', c: UI.accent, w: 700 }) +
        pTxt(K.cx[57] - 20, 78, 'starts here', { s: 14, a: 'start', c: UI.accent, w: 700 }) +
        pArrow(K.cx[57], 88, K.cx[57], 122, UI.accent) +
        pTxt(K.cx[60] - 16, 60, 'Every piano book', { s: 14, a: 'start', c: UI.gold, w: 700 }) +
        pTxt(K.cx[60] - 16, 78, 'starts here', { s: 14, a: 'start', c: UI.gold, w: 700 }) +
        pArrow(K.cx[60], 88, K.cx[60], 122, UI.gold) +
        K.s +
        pFoot('Two keys apart, and five hundred years.', UI.soft)
      );
    },
  },
  neume: {
    views: ['The marks', 'One singer', 'Another singer'],
    tunes: [null, { notes: [60, 62, 64, 62, 60], gap: 0.45 }, { notes: [60, 65, 69, 64, 57], gap: 0.45 }],
    draw(v) {
      const M = [1, 1, 1, 0, 0],
        T = [null, [0, 1, 2, 1, 0], [0, 3, 5, 2, -2]][v];
      let s = pTxt(230, 34, v ? 'read as…' : 'All the page told you', { s: 18, c: UI.ink, f: UI.fontDisp });
      M.forEach((up, i) => {
        const x = 96 + i * 62;
        s += pPath(`M${x} ${up ? 96 : 66}q${up ? 6 : 11} ${up ? -8 : 8} 18 ${up ? -30 : 30}`, UI.gold, 5.5);
      });
      s += pTxt(230, 128, ['up', 'up', 'up', 'down', 'down'].join('      ·      '), { s: 12 });
      if (T) {
        const y = (d) => 236 - d * 13;
        s +=
          pPath('M' + T.map((d, i) => `${105 + i * 62} ${y(d)}`).join('L'), UI.accent, 1.6, 'opacity=".5"') +
          T.map((d, i) => pNote(105 + i * 62, y(d), i, { r: 11 })).join('');
      } else s += pTxt(230, 206, '?', { s: 72, c: UI.accent2, f: UI.fontDisp });
      return (
        s +
        pFoot(
          [
            'Up and down, but not by how much.',
            'Small steps: fits the marks.',
            'Big leaps: fits the marks just as well.',
          ][v],
        )
      );
    },
  },
  gamut: {
    tune: { notes: [43, 45, 47, 48, 50, 52, 53, 55], gap: 0.3 },
    hear: '▶ Up from gamma',
    draw() {
      const K = pKeys(24, 170, 412, 84, 43, 14, {
        lab: { 43: 'Γ', 45: 'A', 47: 'B', 48: 'C', 50: 'D', 52: 'E', 53: 'F', 55: 'G' },
        tint: { 43: UI.gold, 45: UI.accent },
        idx: { 43: 0, 45: 1, 47: 2, 48: 3, 50: 4, 52: 5, 53: 6, 55: 7 },
      });
      return (
        `<text x="230" y="74" text-anchor="middle" font-size="40" font-family="${UI.fontDisp.replace(/"/g, "'")}" fill="${UI.ink}"><tspan fill="${UI.gold}">gam</tspan>ma + <tspan fill="${UI.gold}">ut</tspan> = <tspan fill="${UI.gold}">gamut</tspan></text>` +
        pTxt(24, 122, 'one more note below A,', { s: 13, a: 'start', c: UI.gold, w: 600 }) +
        pTxt(24, 139, 'named with a Greek letter', { s: 13, a: 'start', c: UI.gold, w: 600 }) +
        pArrow(K.cx[43], 146, K.cx[43], 164, UI.gold) +
        K.s +
        pArrow(30, 276, 432, 276, UI.soft) +
        pFoot('from the bottom note to the top: the whole gamut', UI.ink)
      );
    },
  },
  alphatime: {
    draw: () =>
      pTime(
        [
          ['about 500', 'Letters for notes', 'Boethius, in a book on music'],
          ['about 1000', 'A to G, then start again', 'an unknown Italian; Guido adds do, re, mi'],
          ['1547', 'Twelve modes', 'C and A get a home each, at last'],
          ['1600s', 'Major and minor win', 'home on C, home on A', 1],
          ['now', 'Middle C', 'an old alphabet around a newer centre'],
        ],
        46,
        61,
      ),
  },
  // ---- lesson 4 ----
  birthday: {
    views: ['Both', 'Only the notes', 'Only the rhythm'],
    tunes: [
      {
        notes: [67, 67, 69, 67, 72, 71],
        at: [0, 0.45, 0.6, 1.2, 1.8, 2.4],
        dur: [0.4, 0.15, 0.55, 0.55, 0.55, 1.2],
      },
      { notes: [67, 67, 69, 67, 72, 71], gap: 0.6 },
      {
        notes: [67, 67, 67, 67, 67, 67],
        at: [0, 0.45, 0.6, 1.2, 1.8, 2.4],
        dur: [0.3, 0.13, 0.4, 0.4, 0.4, 0.9],
      },
    ],
    draw(v) {
      const at = v === 1 ? [0, 1, 2, 3, 4, 5] : [0, 0.75, 1, 2, 3, 4],
        ln = v === 1 ? [1, 1, 1, 1, 1, 1] : [0.75, 0.25, 1, 1, 1, 2],
        d = v === 2 ? [0, 0, 0, 0, 0, 0] : [0, 0, 1, 0, 3, 2],
        U = 62;
      let s = pBig(40, ['Which, and when', 'Which, without when', 'When, without which'][v]);
      for (let i = 0; i <= 6; i++) s += pLine(44 + i * U, 80, 44 + i * U, 262, UI.line, 1);
      s += at
        .map((a, i) =>
          pBox(45 + a * U, 212 - d[i] * 36, ln[i] * U - 4, 26, v === 1 ? UI.accent : UI.gold, { i, r: 7 }),
        )
        .join('');
      return (
        s +
        pTxt(230, 284, 'each gap is one beat', { s: 11.5, c: UI.quiet }) +
        pFoot(
          [
            '“Happy Birthday to you”',
            'Every note right. Do you know it?',
            'One note only, and you know it at once.',
          ][v],
        )
      );
    },
  },
  inflation: {
    draw() {
      const R = [
        ['Brevis', '“short”', 8, UI.quiet],
        ['Semibreve', '“half-short”', 4, UI.accent],
        ['Minim', '“the smallest”', 2, UI.gold],
        ['Crotchet', 'quarter note', 1, UI.accent2],
        ['Quaver', 'eighth note', 0.5, UI.accent2],
      ];
      return (
        pTxt(230, 32, 'Names for “short” that now mean long', { s: 18, c: UI.ink, f: UI.fontDisp }) +
        R.map(([n, sub, b, c], i) => {
          const y = 58 + i * 48;
          return (
            pTxt(126, y + 14, n, { s: 14, a: 'end', w: 600, c: UI.ink }) +
            pTxt(126, y + 29, sub, { s: 11.5, a: 'end', i: 1 }) +
            pBox(138, y, b * 32, 30, c, { r: 6, o: 0.9 }) +
            pTxt(
              b * 32 + (b > 4 ? 128 : 148),
              y + 20,
              b === 0.5 ? '½ beat' : b + (b === 1 ? ' beat' : ' beats'),
              {
                s: 12.5,
                w: 700,
                a: b > 4 ? 'end' : 'start',
                c: b > 4 ? '#0b0e1f' : UI.soft,
              },
            )
          );
        }).join('') +
        pFoot('Each new “shortest note” was soon not short enough.', UI.soft)
      );
    },
  },
  halving: {
    tune: {
      notes: [60, 60, 60, 64, 64, 64, 64, 67, 67, 67, 67, 67, 67, 67, 67],
      at: [0, 2.4, 3.6, 4.8, 5.4, 6, 6.6, 7.2, 7.5, 7.8, 8.1, 8.4, 8.7, 9, 9.3],
      dur: [2.2, 1.1, 1.1, 0.5, 0.5, 0.5, 0.5, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25],
    },
    hear: '▶ Hear a bar of each',
    draw() {
      let i = 0,
        s = '';
      [
        [1, 'Whole', UI.accent],
        [2, 'Half', UI.accent],
        [4, 'Quarter', UI.gold],
        [8, 'Eighth', UI.gold],
      ].forEach(([n, name, c], r) => {
        const y = 66 + r * 54,
          w = 336 / n;
        s += pTxt(82, y + 24, name, { s: 13.5, a: 'end', w: 600, c: UI.ink });
        for (let k = 0; k < n; k++) s += pBox(94 + k * w, y, w - 4, 38, c, { i: i++, r: 6, o: 0.92 });
      });
      return (
        [1, 2, 3, 4]
          .map((b, k) => pTxt(134 + k * 84, 50, b, { s: 16, w: 700, c: k ? UI.soft : UI.gold }))
          .join('') +
        pTxt(82, 50, 'beat', { s: 12, a: 'end' }) +
        s +
        pFoot('One bar, cut in half, and in half again.')
      );
    },
  },
  // ---- lesson 6 ----
  voice: {
    views: ['In C', 'Moved up to F'],
    tunes: [
      { notes: [55, 60, 62, 64, 60, 57, 55], gap: 0.36 },
      { notes: [60, 65, 67, 69, 65, 62, 60], gap: 0.36 },
    ],
    draw(v) {
      const y = (m) => 262 - (m - 53) * 9.4,
        T = this.tunes[v].notes,
        lo = 59,
        X = (i) => 128 + i * 44;
      return (
        pBig(36, v ? 'Every note in reach' : 'The low notes are a growl') +
        pBox(98, y(71), 330, y(lo) - y(71), UI.good, { r: 10, o: 0.13 }) +
        pTxt(426, y(71) - 8, 'where this singer sounds good', { s: 11.5, a: 'end', c: UI.good, w: 600 }) +
        pArrow(60, 278, 60, 92, UI.quiet) +
        pTxt(60, 82, 'higher', { s: 11 }) +
        pPath('M' + T.map((m, i) => `${X(i)} ${y(m)}`).join('L'), UI.soft, 1.4, 'opacity=".6"') +
        T.map((m, i) => pNote(X(i), y(m), i, { r: 11, c: m < lo ? UI.bad : UI.gold })).join('') +
        pFoot('Same stencil, same tune. Only the starting place moved.', UI.soft)
      );
    },
  },
  stencils: {
    tune: {
      notes: [60, 62, 64, 65, 67, 69, 71, 72, 67, 69, 71, 72, 74, 76, 78, 79, 65, 67, 69, 70, 72, 74, 76, 77],
      gap: 0.25,
    },
    hear: '▶ Hear all three',
    draw() {
      const S = [0, 2, 4, 5, 7, 9, 11, 12],
        R = [
          ['C', 'C D E F G A B C', 'none'],
          ['G', 'G A B C D E F♯ G', 'one sharp'],
          ['F', 'F G A B♭ C D E F', 'one flat'],
        ],
        x = (k) => 62 + k * 28;
      let s = pBig(34, 'One stencil, three homes');
      R.forEach(([k, names, n], r) => {
        const y = 82 + r * 68;
        s += pLine(x(0), y, x(12), y, UI.quiet, 2) + pTxt(30, y + 6, k, { s: 22, c: UI.ink, f: UI.fontDisp });
        names.split(' ').forEach((nm, i) => {
          const odd = nm.length > 1;
          s +=
            pDot(x(S[i]), y, 15, odd ? UI.gold : UI.accent, r * 8 + i) +
            pTxt(x(S[i]), y + 5, nm, { s: 13, w: 700, c: '#0b0e1f' });
        });
        s += pTxt(x(12), y + 32, n, { s: 11.5, a: 'end', c: r ? UI.gold : UI.soft, w: 600 });
      });
      ['W', 'W', '½', 'W', 'W', 'W', '½'].forEach(
        (w, i) =>
          (s += pTxt((x(S[i]) + x(S[i + 1])) / 2, 292, w, {
            s: 15,
            w: 700,
            c: w === '½' ? UI.gold : UI.ink,
          })),
      );
      return s + pFoot('the gaps never change', UI.soft);
    },
  },
  // ---- lesson 7 ----
  reach: {
    views: ['One staff', 'Two staves'],
    draw(v) {
      const x = 20,
        w = 420,
        ww = w / 52,
        K = pKeys(x, 176, w, 70, 21, 52, {}),
        band = (a, b, c, t) =>
          pBox(K.cx[a] - ww / 2, 170, K.cx[b] - K.cx[a] + ww, 82, c, { r: 5, o: 0.3, st: 1 }) +
          pLine((K.cx[a] + K.cx[b]) / 2, 140, (K.cx[a] + K.cx[b]) / 2, 168, c) +
          pStaff((K.cx[a] + K.cx[b]) / 2 - 42, (K.cx[a] + K.cx[b]) / 2 + 42, 134, 9, UI.ink) +
          pTxt((K.cx[a] + K.cx[b]) / 2, 86, t, { s: 13, c, w: 700 });
      return (
        pBig(40, v ? 'Two staves meet at Middle C' : '11 notes out of 52') +
        K.s +
        band(64, 77, UI.gold, v ? 'right hand' : 'one staff') +
        (v ? band(43, 57, UI.accent, 'left hand') : '') +
        pArrow(K.cx[60], 286, K.cx[60], 256, UI.ink) +
        pTxt(K.cx[60], 302, 'Middle C', { s: 12, c: UI.ink, w: 600 })
      );
    },
  },
  nineclefs: {
    draw() {
      const N = [
        ['G', 1],
        ['G', 2],
        ['C', 1],
        ['C', 2],
        ['C', 3],
        ['C', 4],
        ['F', 3],
        ['F', 4],
        ['F', 5],
      ];
      return (
        pBig(34, 'Nine places for three letters') +
        N.map(([l, n], i) => {
          const c = i % 3,
            r = Math.floor(i / 3),
            x = 34 + c * 136,
            yb = 116 + r * 78,
            y = yb - (n - 1) * 10,
            hot = i === 1 || i === 7;
          return (
            pStaff(x, x + 118, yb, 10, hot ? UI.ink : UI.quiet) +
            pLine(x, y, x + 118, y, hot ? UI.gold : UI.accent, 2.4) +
            pDot(x + 22, y, 12, hot ? UI.gold : UI.accent) +
            pTxt(x + 22, y + 5, l, { s: 14, w: 700, c: '#0b0e1f' }) +
            (hot
              ? pTxt(x + 114, yb - 45, i === 1 ? 'treble' : 'bass', { s: 11.5, a: 'end', w: 700, c: UI.gold })
              : '')
          );
        }).join('') +
        pFoot('Only the two gold ones are left on the piano.')
      );
    },
  },
  grandmap: {
    tune: { notes: [60, 67, 60, 53], gap: 0.7 },
    hear: '▶ C up to G, C down to F',
    draw() {
      const G = 17,
        ym = 164,
        y = (d) => ym - (d * G) / 2; /* d: letters from Middle C */
      let s = '';
      for (let i = 1; i <= 5; i++)
        s +=
          pLine(40, y(2 * i), 420, y(2 * i), i === 2 ? UI.gold : UI.quiet, i === 2 ? 2.4 : 1.4) +
          pLine(40, y(-2 * i), 420, y(-2 * i), i === 2 ? UI.accent : UI.quiet, i === 2 ? 2.4 : 1.4);
      return (
        pLine(40, ym, 420, ym, UI.ink, 1.2, '3 7') +
        s +
        pLine(212, ym, 248, ym, UI.ink, 2) +
        pNote(230, ym, 0, { r: 10, c: UI.ink }) +
        pNote(230, ym, 2, { r: 10, c: UI.ink }) +
        pNote(300, y(4), 1, { r: 10 }) +
        pNote(300, y(-4), 3, { r: 10, c: UI.accent }) +
        pTxt(262, ym - 6, 'Middle C, the missing line', { s: 12, a: 'start', c: UI.ink, w: 600 }) +
        pTxt(320, y(4) - 7, 'G, the treble clef', { s: 12, a: 'start', c: UI.gold, w: 700 }) +
        pTxt(320, y(-4) - 7, 'F, the bass clef', { s: 12, a: 'start', c: UI.accent, w: 700 }) +
        pPath(`M196 ${ym - 5}Q150 ${y(2)} 196 ${y(4)}`, UI.gold) +
        pTxt(158, y(2) + 4, 'a fifth', { h: 1, s: 12, a: 'end', c: UI.gold, w: 600 }) +
        pPath(`M196 ${ym + 5}Q150 ${y(-2)} 196 ${y(-4)}`, UI.accent) +
        pTxt(158, y(-2) + 4, 'a fifth', { h: 1, s: 12, a: 'end', c: UI.accent, w: 600 }) +
        pTxt(230, 38, 'Eleven lines, minus one', { s: 21, c: UI.ink, f: UI.fontDisp }) +
        pFoot('a mirror, folded at Middle C', UI.soft)
      );
    },
  },
  // ---- lesson 8 ----
  moods: {
    views: ['Sweet', 'Hollow', 'Tense'],
    tunes: [
      { notes: [[60, 64]], gap: 2 },
      { notes: [[60, 67]], gap: 2 },
      { notes: [[60, 61]], gap: 2 },
    ],
    draw(v) {
      const r = [5 / 4, 3 / 2, 16 / 15][v],
        c = [UI.gold, UI.accent, UI.bad][v],
        a = pSin(8),
        b = pSin(8 * r);
      return (
        pBig(38, ['C and E', 'C and G', 'C and C♯'][v], c) +
        pWave(24, 92, 412, (t) => 17 * a(t), UI.soft, 1.6) +
        pWave(24, 138, 412, (t) => 17 * b(t), UI.soft, 1.6) +
        pTxt(230, 182, 'together, at your ear', { s: 12 }) +
        pWave(24, 240, 412, (t) => 23 * (a(t) + b(t)), c, 2.6, 'class="pN" data-i="0"') +
        pFoot(
          [
            'a neat pattern that keeps coming back',
            'simpler still: open and steady',
            'swelling and shrinking: a throb',
          ][v],
          c,
        )
      );
    },
  },
  gaps: {
    tune: {
      notes: [
        [60, 64],
        [60, 67],
        [60, 72],
      ],
      gap: 1.1,
    },
    hear: '▶ Third, fifth, octave',
    draw() {
      const K = pKeys(30, 214, 400, 80, 60, 8, {
          lab: { 60: 'C', 62: 'D', 64: 'E', 65: 'F', 67: 'G', 69: 'A', 71: 'B', 72: 'C' },
          tint: { 64: UI.gold, 67: UI.accent, 72: UI.accent2 },
          idx: { 64: 0, 67: 1, 72: 2 },
        }),
        a = K.cx[60],
        one = (m, h, c, t) =>
          pHop(a, K.cx[m], 206, h, c, 2.6) +
          pTxt((a + K.cx[m]) / 2, 206 - h + 5, t, { s: 13, c, w: 700, h: 1 });
      return (
        pBig(34, 'Count both ends') +
        one(72, 130, UI.accent2, 'octave · 8 letters · 2 to 1') +
        one(67, 80, UI.accent, 'fifth · 5 letters · 3 to 2') +
        one(64, 30, UI.gold, 'third · 3 · 5 to 4') +
        K.s
      );
    },
  },
  // ---- lesson 9 ----
  threecolours: {
    tune: {
      notes: ['C', 'C', 'C', 'C', 'C', 'C', 'G', 'G', 'C', 'C', 'F', 'F', 'C', 'G', 'C', 'C'].map(
        (k) => TRI[k],
      ),
      gap: 0.5,
    },
    hear: '▶ Hear the chords',
    draw() {
      const S = 'CCCCCCGGCCFFCGCC',
        col = { C: UI.gold, F: UI.accent, G: UI.magenta };
      return (
        pBig(34, 'When the Saints Go Marching In') +
        pTxt(230, 54, 'a whole song: sixteen bars, three colours', { s: 12.5 }) +
        [...S]
          .map((k, i) => {
            const x = 44 + (i % 4) * 94,
              y = 72 + Math.floor(i / 4) * 54;
            return (
              pBox(x, y, 88, 46, col[k], { i, r: 9, o: 0.9 }) +
              pTxt(x + 44, y + 31, k, { s: 22, c: '#0b0e1f', f: UI.fontDisp, w: 700 })
            );
          })
          .join('') +
        pFoot('C, F and G. Nothing else.')
      );
    },
  },
  pillars: {
    tune: { notes: [TRI.C, TRI.F, TRI.C, TRI.G, TRI.C], gap: 0.9 },
    hear: '▶ Home, away, home, away, home',
    draw() {
      const c = (x, y, r, col, n, l, ix) =>
        pDot(x, y, r, col, ix) +
        pTxt(x, y + 4, n, { s: 28, c: '#0b0e1f', f: UI.fontDisp, w: 700 }) +
        pTxt(x, y + 21, l, { s: 13, c: '#0b0e1f', w: 700 });
      return (
        pBig(38, 'Three pillars') +
        c(230, 150, 50, UI.gold, 'I', 'C', 0) +
        c(78, 208, 38, UI.accent, 'IV', 'F', 1) +
        c(382, 208, 38, UI.magenta, 'V', 'G', 3) +
        pPath('M112 184Q142 150 170 148', UI.accent, 2, 'stroke-dasharray="2 7"') +
        pTxt(116, 140, 'drifts home', { s: 13, c: UI.accent, w: 600 }) +
        pPath('M348 184Q318 150 290 148', UI.magenta, 6) +
        pPath('M302 136L288 148L302 160', UI.magenta, 6) +
        pTxt(352, 140, 'pulls home', { s: 13, c: UI.magenta, w: 600 }) +
        pTxt(78, 272, 'F A C', { s: 13, w: 600 }) +
        pTxt(230, 226, 'C E G', { s: 13, w: 600 }) +
        pTxt(382, 272, 'G B D', { s: 13, w: 600 }) +
        pFoot('one fifth down · home · one fifth up', UI.soft)
      );
    },
  },
  // ---- lesson 10 ----
  thirty: {
    tune: { notes: [64, 64, 65, 67, 67, 65, 64, 62], gap: 0.42 },
    hear: '▶ What all the fuss was about',
    draw() {
      const N = this.tune.notes;
      return (
        pTxt(30, 34, 'about thirty years', { s: 13, a: 'start', w: 600 }) +
        pLine(34, 78, 414, 78, UI.quiet, 2) +
        [
          [40, '1790s', '✗'],
          [218, '1808', '✗'],
          [262, '1811', '✗'],
          [412, '1824', '✓'],
        ]
          .map(
            ([x, y, m]) =>
              pDot(x, 78, m === '✓' ? 8 : 5, m === '✓' ? UI.gold : UI.quiet) +
              pTxt(x, 60, m, { s: 16, w: 700, c: m === '✓' ? UI.gold : UI.bad }) +
              pTxt(x, 102, y, { s: 12, w: 600, c: m === '✓' ? UI.gold : UI.soft }),
          )
          .join('') +
        pTxt(30, 146, 'five notes, side by side', { s: 13, a: 'start', w: 600, c: UI.gold }) +
        pStaff(30, 430, 262, 18) +
        N.map((m, i) => pNote(64 + i * 47, 262 - (pStep(m) - 2) * 9, i, { r: 10 })).join('') +
        pFoot('Simple is what was left when everything else was crossed out.', UI.soft)
      );
    },
  },
  vienna: {
    draw() {
      let s = '';
      const arc = (r, n, c, sz, a0 = 200, a1 = 340) => {
        for (let i = 0; i < n; i++) {
          const a = ((a0 + ((a1 - a0) * i) / (n - 1)) * Math.PI) / 180;
          s += pDot(230 + r * Math.cos(a), 206 + r * 0.82 * Math.sin(a), sz, c);
        }
      };
      arc(172, 27, UI.accent2, 5.5);
      arc(152, 24, UI.accent2, 5.5);
      arc(116, 17, UI.accent, 5);
      arc(92, 13, UI.accent, 5);
      arc(68, 9, UI.accent, 5);
      for (let r = 0; r < 3; r++)
        for (let i = 0; i < 19; i++)
          s += pDot(68 + i * 18 + (r % 2 ? 9 : 0) - 4, 264 + r * 15, 4.5, UI.quiet);
      return (
        s +
        pTxt(230, 34, 'the choir, waiting to stand up and sing', { s: 12.5, c: UI.accent2, w: 600 }) +
        pTxt(22, 200, 'the orchestra', { s: 12.5, a: 'start', c: UI.accent, w: 600 }) +
        pDot(230, 206, 10, UI.gold) +
        pArrow(230, 192, 230, 166, UI.gold) +
        pTxt(218, 230, 'Beethoven, still beating time', { s: 12.5, a: 'end', c: UI.gold, w: 700 }) +
        pDot(262, 200, 7, UI.magenta) +
        pPath('M272 194Q296 206 274 224', UI.magenta, 2.2) +
        pPath('M284 224L273 225L274 214', UI.magenta, 2.2) +
        pTxt(300, 212, 'Caroline Unger', { s: 12.5, a: 'start', c: UI.magenta, w: 700 }) +
        pTxt(300, 228, 'turns him round', { s: 12.5, a: 'start', c: UI.magenta }) +
        pTxt(230, 316, 'the audience, on its feet', { s: 13, c: UI.ink, w: 600 })
      );
    },
  },
  reachable: {
    draw() {
      const R = [
        ['Ode to Joy, first lines', 5, UI.gold],
        ['Happy Birthday', 8, UI.accent],
        ['The Star-Spangled Banner', 12, UI.magenta],
      ];
      return (
        pBig(38, 'How far the voice has to reach') +
        pTxt(230, 60, 'letters from the lowest note to the highest', { s: 12.5 }) +
        R.map(([n, k, c], i) => {
          const y = 88 + i * 68;
          let b = '';
          for (let j = 0; j < 12; j++)
            b += pBox(40 + j * 32, y + 12, 28, 28, j < k ? c : UI.line, { r: 6, o: j < k ? 0.92 : 0.5 });
          return (
            pTxt(40, y, n, { s: 14, a: 'start', c: UI.ink, w: 600 }) +
            pTxt(420, y, k, { s: 15, a: 'end', c, w: 700 }) +
            b
          );
        }).join('') +
        pFoot('Small enough for a child, a butcher and a football crowd.')
      );
    },
  },
  early: {
    views: ['Your version', 'Beethoven’s'],
    tunes: [
      {
        notes: [60, 62, 55, 64, 64, 65, 67],
        at: [0, 0.55, 1.1, 2.2, 2.75, 3.3, 3.85],
        dur: [0.5, 0.5, 1.05, 0.5, 0.5, 0.5, 0.9],
      },
      {
        notes: [60, 62, 55, 64, 64, 65, 67],
        at: [0, 0.55, 1.1, 1.65, 2.75, 3.3, 3.85],
        dur: [0.5, 0.5, 0.5, 1.05, 0.5, 0.5, 0.9],
      },
    ],
    draw(v) {
      const at = v ? [0, 1, 2, 3, 5, 6, 7] : [0, 1, 2, 4, 5, 6, 7],
        ln = v ? [1, 1, 1, 2, 1, 1, 1] : [1, 1, 2, 1, 1, 1, 1],
        d = [5, 6, 2, 7, 7, 8, 9],
        nm = ['C', 'D', 'G', 'E', 'E', 'F', 'G'],
        U = 50;
      let s = pBig(38, v ? 'It cannot wait' : 'It waits its turn');
      for (let i = 0; i < 8; i++)
        s += pTxt(55 + i * U, 78, (i % 4) + 1, {
          s: 14,
          w: 700,
          c: i === 3 && v ? UI.gold : i % 4 ? UI.quiet : UI.ink,
        });
      return (
        s +
        pLine(30, 88, 30, 276, UI.quiet) +
        pLine(30 + 4 * U, 62, 30 + 4 * U, 276, UI.ink, 2.4) +
        pTxt(30 + 2 * U, 294, 'end of line 3', { s: 12 }) +
        pTxt(30 + 6 * U, 294, 'line 4', { s: 12 }) +
        at
          .map(
            (a, i) =>
              pBox(32 + a * U, 256 - d[i] * 17, ln[i] * U - 5, 23, i === 3 ? UI.gold : UI.accent, {
                i,
                r: 6,
              }) + pTxt(32 + a * U + 15, 256 - d[i] * 17 + 16.5, nm[i], { s: 13, w: 700, c: '#0b0e1f' }),
          )
          .join('') +
        pFoot(
          v
            ? 'The E jumps in on beat 4 and holds across the line.'
            : 'The E comes in on beat 1, after the bar line.',
        )
      );
    },
  },
  aaba: {
    tune: {
      notes: [64, 64, 65, 67, 67, 65, 64, 62, 60, 60, 62, 64, 64, 62, 62],
      at: [0, 0.42, 0.84, 1.26, 1.68, 2.1, 2.52, 2.94, 3.36, 3.78, 4.2, 4.62, 5.04, 5.67, 5.88],
      dur: [0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.6, 0.2, 0.8],
    },
    hear: '▶ Line 1, the question',
    draw() {
      const A = [4, 4, 5, 6, 6, 5, 4, 3, 2, 2, 3, 4, 4, 3],
        L = [
          ['A', A.concat(3), 'asks: stops on D', UI.accent],
          ['A', A.slice(0, 12).concat(3, 2, 2), 'answers: home on C', UI.gold],
          ['B', [3, 3, 4, 2, 3, 5, 4, 2, 3, 5, 4, 3, 2, 3, -1], 'wanders: drops to low G', UI.magenta],
          ['A', A.slice(0, 12).concat(3, 2, 2), 'answers again: home', UI.gold],
        ];
      return L.map(([n, T, t, c], r) => {
        const y = 66 + r * 70,
          X = (i) => 74 + i * 25.5,
          Y = (d) => y - (d - 4) * 7.5;
        return (
          pTxt(34, y + 9, n, { s: 30, c, f: UI.fontDisp }) +
          pPath('M' + T.map((d, i) => `${X(i)} ${Y(d)}`).join('L'), c, 1.6, 'opacity=".55"') +
          T.map((d, i) =>
            pNote(X(i), Y(d), r ? 99 : i, {
              r: i === T.length - 1 ? 8 : 5,
              c: i === T.length - 1 ? c : UI.soft,
            }),
          ).join('') +
          pTxt(r === 3 ? 408 : 432, y - 28, t, { s: 12, a: 'end', c, w: 600 })
        );
      }).join('');
    },
  },
  // ---- lesson 12 (dynamics, length, pedal) ----
  typewriter: {
    views: ['Typewriter', 'Musician'],
    tunes: [
      { notes: [64, 64, 65, 67, 67, 65, 64, 62], gap: 0.45, dur: [0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3] },
      {
        notes: [64, 64, 65, 67, 67, 65, 64, 62],
        gap: 0.45,
        dur: [0.55, 0.45, 0.55, 0.6, 0.45, 0.6, 0.6, 1.4],
        vel: [0.3, 0.36, 0.48, 0.72, 0.62, 0.5, 0.4, 0.3],
      },
    ],
    draw(v) {
      const T = this.tunes[v],
        d = [2, 2, 3, 4, 4, 3, 2, 1];
      return (
        pBig(38, v ? 'The same notes, saying something' : 'Every note right') +
        T.notes
          .map((m, i) => {
            const h = v ? T.vel[i] * 38 : 14,
              y = 214 - d[i] * 26;
            return (
              pBox(38 + i * 48, y - h / 2, Math.min(56, T.dur[i] * (v ? 78 : 92)), h, v ? UI.gold : UI.soft, {
                i,
                r: Math.min(8, h / 2),
              }) + pBox(48 + i * 48, 282 - h * 1.3, 14, h * 1.3, v ? UI.accent : UI.quiet, { r: 3 })
            );
          })
          .join('') +
        pLine(34, 283, 430, 283, UI.quiet) +
        pTxt(34, 226, 'how loud', { s: 11.5, a: 'start' }) +
        pFoot(
          v ? 'It swells to the top, joins up, and dies away.' : 'One loudness, one length. It clatters.',
          v ? UI.gold : UI.soft,
        )
      );
    },
  },
  hammer: {
    views: ['Harpsichord', 'Piano'],
    draw(v) {
      const side = (x, t, big) => {
        const amp = v ? (big ? 24 : 6) : 13;
        return (
          pTxt(x + 95, 78, t, { s: 13, w: 700, c: UI.ink }) +
          pWave(x, 118, 190, (q) => amp * Math.sin(q * Math.PI) * pSin(5)(q), v ? UI.gold : UI.soft, 2.4) +
          (v
            ? pLine(x + 40, 268, x + 95, 176, UI.quiet, 5) +
              `<ellipse cx="${x + 95}" cy="168" rx="17" ry="13" fill="${UI.ink}"/>` +
              (big
                ? [0, 1, 2]
                    .map((k) =>
                      pLine(x + 122 + k * 9, 178 + k * 9, x + 112 + k * 9, 196 + k * 9, UI.gold, 2.4),
                    )
                    .join('')
                : '')
            : pBox(x + 88, 160, 14, 104, UI.quiet, { r: 3 }) +
              `<path d="M${x + 88} 176L${x + 74} 168L${x + 88} 164Z" fill="${UI.ink}"/>` +
              pTxt(x + 66, 184, 'quill', { s: 11.5, a: 'end' })) +
          pTxt(x + 95, 290, v ? (big ? 'LOUD' : 'soft') : 'the same', {
            s: v && big ? 20 : 14,
            w: 700,
            c: v ? UI.gold : UI.soft,
          })
        );
      };
      return (
        pBig(38, v ? 'A hammer, thrown at the string' : 'A quill plucks the string') +
        side(30, 'gentle press', 0) +
        side(240, 'fast press', 1) +
        pLine(230, 70, 230, 294, UI.line) +
        pTxt(
          230,
          318,
          v
            ? 'Faster key, faster hammer, bigger sound.'
            : 'It can only pluck. Pressing faster changes nothing.',
          { s: 13 },
        )
      );
    },
  },
  dampers: {
    views: ['Pedal up', 'Pedal down'],
    draw(v) {
      let s = pBig(38, v ? 'Every string is free' : 'One key, one string');
      for (let i = 0; i < 7; i++) {
        const x = 62 + i * 56,
          hit = i === 1,
          sing = hit ? 11 : v && (i === 3 || i === 5) ? 5 : 0,
          up = v || hit;
        let d = '';
        for (let k = 0; k <= 60; k++) {
          const t = k / 60;
          d +=
            (k ? 'L' : 'M') +
            (x + sing * Math.sin(Math.PI * t) * Math.sin(t * 6 * Math.PI)).toFixed(1) +
            ' ' +
            (92 + t * 176).toFixed(1);
        }
        s +=
          pPath(d, sing ? (hit ? UI.gold : UI.accent) : UI.quiet, sing ? 2.6 : 1.8) +
          pBox(x - (up ? 34 : 13), 160, 24, 20, up ? UI.quiet : UI.magenta, { r: 4, o: up ? 0.6 : 1 }) +
          (hit ? pTxt(x, 82, 'you play', { s: 11.5, c: UI.gold, w: 600 }) : '') +
          (v && sing && !hit ? pTxt(x, 82, 'joins in', { s: 11.5, c: UI.accent, w: 600 }) : '');
      }
      return (
        s +
        pTxt(230, 292, v ? 'all the felt pads lift away' : 'the felt pads hold every other string still', {
          s: 13,
          c: v ? UI.ink : UI.magenta,
          w: 600,
        }) +
        pTxt(
          230,
          312,
          v ? 'Strings you never touched ring along.' : 'Let go of the key and its pad drops back too.',
          { s: 12.5 },
        )
      );
    },
  },
  pedalling: {
    views: ['Changed just after', 'Never changed'],
    tunes: [
      { notes: [TRI.C, TRI.F, TRI.G, TRI.C], gap: 1, dur: [1.02, 1.02, 1.02, 1.8] },
      { notes: [TRI.C, TRI.F, TRI.G, TRI.C], gap: 1, dur: [4.6, 3.6, 2.6, 1.8] },
    ],
    draw(v) {
      const X = (i) => 78 + i * 88,
        c = [UI.gold, UI.accent, UI.magenta, UI.gold];
      let foot = '';
      for (let i = 0; i < 4; i++)
        foot += v
          ? ''
          : pPath(
              `M${X(i) + (i ? 14 : 4)} 262H${X(i) + 90}${i < 3 ? 'L' + (X(i) + 96) + ' 244L' + (X(i) + 102) + ' 262' : ''}`,
              UI.ink,
              4,
            );
      return (
        pBig(36, v ? 'Soup' : 'Clean', v ? UI.bad : UI.good) +
        pTxt(64, 90, 'hands', { s: 12.5, a: 'end', w: 600 }) +
        ['C', 'F', 'G', 'C']
          .map(
            (n, i) =>
              pBox(X(i), 68, 44, 34, c[i], { i, r: 8 }) +
              pTxt(X(i) + 22, 91, n, { s: 18, w: 700, c: '#0b0e1f' }),
          )
          .join('') +
        pTxt(64, 176, 'sound', { s: 12.5, a: 'end', w: 600 }) +
        c
          .map((k, i) =>
            v
              ? pBox(X(i), 128 + i * 21, 4 * 88 - i * 88, 19, k, { r: 5, o: 0.75 })
              : pBox(X(i) + (i ? 2 : 0), 150, i < 3 ? 92 : 88, 40, k, { r: 6, o: 0.75 }),
          )
          .join('') +
        pTxt(64, 266, 'foot', { s: 12.5, a: 'end', w: 600 }) +
        (v ? pPath(`M${X(0) + 4} 262H${X(3) + 88}`, UI.ink, 4) : foot) +
        (v
          ? ''
          : pArrow(X(1) + 8, 218, X(1) + 8, 240, UI.good) +
            pTxt(X(1) + 20, 226, 'up and down again, just after the chord', {
              s: 12,
              a: 'start',
              c: UI.good,
              w: 600,
            })) +
        pFoot(
          v ? 'Four chords, all still ringing at once.' : 'Each chord is wiped as the next one is caught.',
          v ? UI.bad : UI.soft,
        )
      );
    },
  },
  hears: {
    views: ['Cable', 'On-screen keys', 'Microphone'],
    draw(v) {
      const on = [
          [1, 1, 1, 1],
          [1, 0, 1, 0],
          [1, 0, 0, 0],
        ][v],
        c = (i) => (on[i] ? UI.gold : UI.dim),
        tag = (x, y, i, t) =>
          pTxt(x, y, t, { s: 13.5, w: 700, c: on[i] ? UI.gold : UI.quiet }) +
          pTxt(x, y + 17, on[i] ? 'heard' : 'not heard', { s: 11.5, c: on[i] ? UI.good : UI.quiet });
      return (
        pBig(36, 'The life of one note') +
        pLine(40, 222, 426, 222, UI.quiet) +
        `<path d="M84 222L96 104Q150 150 288 168L306 222Z" fill="${UI.accent}" fill-opacity=".16"/>` +
        pPath('M84 222L96 104', c(0), 5) +
        pPath('M96 104Q150 150 288 168', UI.accent, 2) +
        pPath('M288 168L306 222', c(2), 5) +
        pLine(60, 222, 60, 104, c(1), 5) +
        pPath('M54 104H66', c(1), 4) +
        pPath('M96 240V250H352V240', c(3), 4) +
        tag(142, 88, 0, 'the start') +
        tag(74, 66, 1, 'how loud') +
        tag(356, 180, 2, 'the let-go') +
        tag(224, 274, 3, 'the pedal') +
        pFoot(
          [
            'Cable: everything (the pedal needs one plugged in).',
            'On-screen: when, and how long.',
            'Microphone: only when it begins.',
          ][v],
          UI.soft,
        )
      );
    },
  },
  keytosound: {
    draw() {
      const R = [
        ['Finger', 'how fast the key goes down', 'how LOUD', UI.gold],
        ['Finger', 'when the key comes up', 'how LONG', UI.accent],
        ['Foot', 'every damper lifted', 'what still RINGS', UI.magenta],
      ];
      return (
        pBig(40, 'Three controls on every note') +
        R.map(([a, b, c, k], i) => {
          const y = 72 + i * 80;
          return (
            pBox(24, y, 76, 58, k, { r: 12, o: 0.92 }) +
            pTxt(62, y + 35, a, { s: 15, w: 700, c: '#0b0e1f' }) +
            pArrow(108, y + 29, 132, y + 29, k) +
            pTxt(142, y + 34, b, { s: 13.5, a: 'start' }) +
            pTxt(436, y + 34, c, { s: 14, a: 'end', w: 700, c: k })
          );
        }).join('') +
        pFoot('The right notes are only where it starts.', UI.soft)
      );
    },
  },
  // ---- lesson 11 (Für Elise) ----
  lostpage: {
    draw: () =>
      pTime(
        [
          ['1810', 'Beethoven writes it', 'one page, dated 27 April, put away', 1],
          ['1827', 'He dies', 'the piece still in a drawer'],
          ['1867', 'Ludwig Nohl prints it', '“Für Elise”, or was it “Für Therese”?', 1],
          ['now', 'The page itself is lost', 'so nobody can check'],
        ],
        58,
        72,
      ),
  },
  elisemap: {
    draw() {
      const R = [
        ['The wobble and the fall', 'bars 2 to 9', 8, UI.gold],
        ['The same again', 'bars 10 to 17', 8, UI.gold],
        ['The brighter strain', 'bars 18 to 22', 5, UI.accent],
        ['The opening, once more', 'bars 23 to 30', 8, UI.gold],
      ];
      return (
        [1, 2, 3]
          .map(
            (b, i) =>
              pDot(158 + i * 72, 40, i ? 14 : 20, i ? UI.quiet : UI.gold) +
              pTxt(158 + i * 72, 46, b, { s: i ? 14 : 18, w: 700, c: '#0b0e1f' }),
          )
          .join('') +
        pTxt(230, 82, 'ONE two three, and it rocks', { s: 13 }) +
        R.map(([n, b, k, c], i) => {
          const y = 102 + i * 48;
          return (
            pBox(34, y, k * 49, 40, c, { r: 9, o: 0.9 }) +
            pTxt(48, y + 25, n, { s: 14, a: 'start', w: 700, c: '#0b0e1f' }) +
            pTxt(k > 6 ? 412 : 292, y + 25, b, {
              s: 12,
              a: k > 6 ? 'end' : 'start',
              w: 600,
              c: k > 6 ? '#0b0e1f' : UI.soft,
            })
          );
        }).join('') +
        pFoot('Learn the gold part and you have most of it.')
      );
    },
  },
  eliseleans: {
    tune: {
      notes: [76, 75, 76, 75, 76, 71, 74, 72, 69],
      gap: 0.3,
      dur: [0.35, 0.35, 0.35, 0.35, 0.35, 0.35, 0.35, 0.35, 1.4],
    },
    hear: '▶ Hear the hook',
    draw() {
      const K = pKeys(26, 176, 408, 108, 67, 8, {
          lab: { 68: 'G♯', 69: 'A', 71: 'B', 72: 'C', 74: 'D', 75: 'D♯', 76: 'E' },
          tint: { 69: UI.gold, 68: UI.accent, 75: UI.accent },
        }),
        N = this.tune.notes,
        mark = N.map(
          (m, i) =>
            `<circle class="pN" data-i="${i}" cx="${K.cx[m]}" cy="${isBlack(m) ? 190 : 256}" r="5" fill="${UI.accent2}"/>`,
        ).join('');
      return (
        pBig(38, 'Two black keys that lean') +
        pHop(K.cx[75], K.cx[76], 168, 26, UI.accent, 3) +
        pTxt(K.cx[76] + 14, 122, 'the wobble', { s: 13, a: 'end', c: UI.accent, w: 700 }) +
        pTxt(K.cx[76] + 14, 138, 'D♯ into E', { s: 12, a: 'end' }) +
        pHop(K.cx[68], K.cx[69], 168, 26, UI.accent, 3) +
        pTxt(K.cx[68] - 24, 122, 'the way home', { s: 13, a: 'start', c: UI.accent, w: 700 }) +
        pTxt(K.cx[68] - 24, 138, 'G♯ into A', { s: 12, a: 'start' }) +
        K.s +
        mark +
        pFoot('home is A: same white keys, darker weather')
      );
    },
  },
  // ---- pages whose sounds sit below the on-screen keys, or say more in a drawing ----
  lowhigh: {
    views: ['High: C and E', 'Low: C and E', 'Low: C and G'],
    tunes: [
      { notes: [[72, 76]], gap: 1.6 },
      { notes: [[36, 40]], gap: 1.6 },
      { notes: [[36, 43]], gap: 1.6 },
    ],
    draw(v) {
      const [a, b] = this.tunes[v].notes[0],
        c = v === 1 ? UI.bad : UI.good,
        K = pKeys(20, 214, 420, 74, 36, 28, { tint: { [a]: c, [b]: c }, idx: { [a]: 0, [b]: 0 } }),
        x = Math.max(110, (K.cx[a] + K.cx[b]) / 2);
      return (
        pBig(38, ['Two clear notes', 'One muddy growl', 'Clear again: more room'][v], c) +
        (v === 1
          ? [0, 1, 2, 3, 4, 5]
              .map((k) =>
                pDot(x - 34 + k * 14, 128 + (k % 2) * 12, 30, UI.bad).replace('/>', ' opacity=".28"/>'),
              )
              .join('')
          : pDot(x - (v ? 44 : 28), 130, v ? 34 : 19, UI.good) +
            pDot(x + (v ? 44 : 28), 130, v ? 34 : 19, UI.accent)) +
        pLine(x, 176, (K.cx[a] + K.cx[b]) / 2, 208, c, 2) +
        K.s +
        pFoot(
          [
            'High up, close together is fine.',
            'The very same pair, three octaves down.',
            'So low notes are spaced wide.',
          ][v],
          UI.soft,
        )
      );
    },
  },
  resolve: {
    views: ['Tension', 'Release'],
    tunes: [
      { notes: [[59, 65]], gap: 1.8 },
      { notes: [[60, 64]], gap: 1.8 },
    ],
    draw(v) {
      const K = pKeys(30, 170, 400, 116, 59, 6, {
        lab: { 59: 'B', 60: 'C', 62: 'D', 64: 'E', 65: 'F', 67: 'G' },
        tint: v ? { 60: UI.gold, 64: UI.gold } : { 59: UI.bad, 65: UI.bad },
        idx: v ? { 60: 0, 64: 0 } : { 59: 0, 65: 0 },
      });
      return (
        pBig(44, v ? 'and the answer' : 'a question…', v ? UI.gold : UI.bad) +
        pHop(K.cx[59], K.cx[60] - 4, 160, 26, v ? UI.gold : UI.quiet, 3) +
        pHop(K.cx[65], K.cx[64] + 4, 160, 26, v ? UI.gold : UI.quiet, 3) +
        pTxt((K.cx[59] + K.cx[60]) / 2, 112, 'half step up', { s: 12.5, w: 600 }) +
        pTxt((K.cx[64] + K.cx[65]) / 2, 112, 'half step down', { s: 12.5, w: 600 }) +
        K.s +
        pFoot(
          v ? 'Both notes moved one key. That is all it took.' : 'B wants to rise. F wants to fall.',
          UI.soft,
        )
      );
    },
  },
  loudness: {
    tune: { notes: [60, 60, 60, 60, 60, 60], gap: 0.7, vel: [0.14, 0.25, 0.38, 0.52, 0.72, 0.98] },
    hear: '▶ From pp to ff',
    draw() {
      const N = ['pp', 'p', 'mp', 'mf', 'f', 'ff'],
        W = ['very soft', 'soft', 'medium soft', 'medium loud', 'loud', 'very loud'];
      return (
        pBig(38, 'How fast the key goes down') +
        N.map((n, i) => {
          const h = 26 + i * 27,
            x = 32 + i * 67;
          return (
            pBox(x, 236 - h, 58, h, UI.gold, { i, r: 8, o: 0.4 + i * 0.12 }) +
            `<text x="${x + 29}" y="264" text-anchor="middle" font-size="23" font-style="italic" font-weight="700" font-family="serif" fill="${UI.ink}">${n}</text>` +
            pTxt(x + 29, 282, W[i], { s: 10.5 })
          );
        }).join('') +
        pTxt(32, 96, 'slow sink', { s: 13, a: 'start', w: 600 }) +
        pArrow(100, 92, 344, 92, UI.quiet) +
        pTxt(352, 82, 'quick drop', { s: 13, a: 'end', w: 600, h: 1 }) +
        pFoot('The same key every time. Only the speed changes.', UI.soft)
      );
    },
  },
  amchords: {
    views: ['I: A C E', 'V: E G♯ B', 'I  V  I'],
    tunes: [
      { notes: [[57, 60, 64]], gap: 1.4 },
      { notes: [[52, 56, 59]], gap: 1.4 },
      {
        notes: [
          [57, 60, 64],
          [52, 56, 59],
          [57, 60, 64],
        ],
        gap: 0.9,
      },
    ],
    draw(v) {
      const one = (m, c) => Object.fromEntries(m.map((x) => [x, c])),
        I = [57, 60, 64],
        V = [52, 56, 59],
        lab = { 52: 'E', 56: 'G♯', 57: 'A', 59: 'B', 60: 'C', 64: 'E' },
        K = pKeys(30, 168, 400, 118, 52, 8, {
          lab,
          tint: { ...(v !== 1 ? one(I, UI.gold) : {}), ...(v ? one(V, UI.magenta) : {}) },
          idx:
            v === 2 ? { ...one(I, 0), ...one(V, 1) } : v ? { 52: 0, 56: 0, 59: 0 } : { 57: 0, 60: 0, 64: 0 },
        });
      return (
        pBig(44, ['Home: A minor', 'Away: E major', 'Home, away, home'][v], v === 1 ? UI.magenta : UI.gold) +
        (v
          ? pHop(K.cx[56], K.cx[57], 158, 24, UI.accent, 3) +
            pTxt(K.cx[57] + 20, 116, 'the borrowed G♯ pulls up to A', {
              s: 13,
              a: 'start',
              c: UI.accent,
              w: 600,
            })
          : pTxt(230, 116, 'three white keys, the darker kind of chord', { s: 13 })) +
        K.s +
        pFoot('two chords carry the whole opening', UI.soft)
      );
    },
  },
});
