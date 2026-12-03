// Shared helpers used by every other file. Loaded first.
'use strict';
/* The palette and type, read once from the stylesheet's settings (index.html, ":root") so the drawn parts of the
   game (falling notes, keys, pictures, charts) and the page share one source. Change a colour there, not here. */
const UI = {};
/* read again by themeApply when the theme changes the accent colours */
function uiRead() {
  const cs = getComputedStyle(document.documentElement),
    v = (n) => cs.getPropertyValue('--' + n).trim(),
    o = UI;
  for (const n of [
    'accent',
    'accent2',
    'accent2-deep',
    'magenta',
    'gold',
    'good',
    'bad',
    'warn',
    'ink',
    'quiet',
    'soft',
    'dim',
    'bg',
    'panel',
    'inset',
    'line',
    'track',
  ]) {
    const k = n.replace(/-(.)/g, (m, c) => c.toUpperCase());
    o[k] = v(n);
    const rgb = v(n + '-rgb');
    if (rgb) o[k + 'Rgb'] = rgb;
  }
  o.fontText = v('font-text');
  o.fontDisp = v('font-disp');
  return o;
}
uiRead();
const $ = (id) => document.getElementById(id);
const NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'],
  NAMESF = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
const isBlack = (m) => [1, 3, 6, 8, 10].includes(m % 12);
const FLAT_KEYS = ['F', 'Bb', 'Eb', 'Ab', 'Db'];
const show = (id) => {
  document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('on', s.id === id));
  if (id === 'title') {
    try {
      renderToday();
    } catch (e) {}
  }
  if (id !== 'map') window.scrollTo(0, 0);
  if (id === 'results' || id === 'arcRes') setTimeout(() => celebrate(id), 30);
};
const rng = (seed) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
