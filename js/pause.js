// Pause: by hand, or by itself when the game is put away, the sound is cut, the keyboard is unplugged or the device
// stalls. Coming back starts a short run-up before the place he stopped, so the notes arrive in motion and nothing
// that happened meanwhile counts.
'use strict';
const LEAD_S = 2 /* seconds of run-up, a guess */,
  GAP_S = 1; /* a frame this late means the device stopped: pause instead of letting the song race on */
const PAUSE_WHY = {
  hand: '',
  away: 'You left the game, so it stopped here.',
  sound: 'The sound was cut off: a call, an alarm or another app. Resume brings it back.',
  keys: 'The keyboard was disconnected. Plug it back in, then resume.',
  gap: 'The device stopped for a moment, so the game waited.',
};
const practising = (G) => !!(G.mode === 'wait' || G.L.prac || G.L.studio || (G.L.arcade && G.L.arcade.loop));
/* true while the run-up after a pause is passing */
const inLead = (G) => G.leadTo != null && G.beat < G.leadTo;
function pauseGame(why) {
  const G = game;
  if (!G || G.done || G.paused || G.hold || G.mode === 'free' || !$('play').classList.contains('on'))
    return false;
  G.paused = { at: G.last, why };
  /* a long note held down when the game stops: count it if it was held long enough already, otherwise leave it out */
  Object.values(G.live || {})
    .concat(G.sus || [])
    .forEach((n) => {
      if (!n.holdDone && (G.beat - n.start) / n.len >= 0.7) G.endHold(n);
      n.holdDone = true;
    });
  G.live = {};
  G.sus = [];
  /* a key or the pedal let go while the game is away may never be reported */
  Object.keys(voices).forEach((m) => stopTone(+m));
  Object.keys(held).forEach((m) => delete held[m]);
  pedalHeld.length = 0;
  pedalDown = false;
  pauseShow();
  return true;
}
function pauseShow() {
  const G = game,
    P = G && G.paused;
  $('pauseBox').style.display = P ? 'flex' : 'none';
  $('btnPause').style.visibility = P ? 'hidden' : '';
  if (G && G.L.studio) sudPanel();
  if (!P) return;
  const bar = Math.max(1, Math.floor(Math.max(0, G.beat) / G.bar) + 1),
    bars = Math.max(1, Math.ceil(G.end / G.bar - 1e-6));
  $('pzWhere').textContent =
    $('hudTitle').textContent +
    ' · ' +
    (G.L.studio ? sudBar(G).toLowerCase() : 'bar ' + Math.min(bar, bars) + ' of ' + bars);
  $('pzWhy').textContent = PAUSE_WHY[P.why] || '';
  $('pzNote').textContent =
    G.mode === 'listen'
      ? 'It picks up a moment before this place.'
      : practising(G)
        ? 'The game plays you the last few beats first, then it is your turn.'
        : 'A short run-up comes first. Nothing in it counts, and your run goes on.';
  $('pzGo').disabled = false;
}
function resumeGame() {
  const G = game,
    P = G && G.paused;
  if (!P || P.going) return;
  P.going = true;
  $('pzGo').disabled = true;
  /* the sound first (it needs this tap), then the music, so the two start together */
  audioReady(() => {
    if (game !== G || G.paused !== P) return;
    const target = inLead(G) ? G.leadTo : G.beat,
      lead = Math.max(3, Math.ceil(LEAD_S / G.spb)),
      from = Math.max(-G.bar - 0.001, Math.floor(target) - lead),
      now = performance.now();
    if (G.mode === 'listen')
      G.notes.forEach((n) => {
        if (n.start >= from) {
          n.state = 0;
          n._snd = 0;
          n.fxDone = false;
        }
      });
    /* a recorded take: close the gap, so what is played after the pause follows on from what came before */
    const gap = now - P.at + secs(G, from, target) * 1000;
    (G.rec || []).forEach((e) => {
      e.off = (e.off || P.at) + gap;
      e.t += gap;
    });
    G.leadTo = G.mode === 'listen' ? null : target;
    G.leadFrom = from;
    G.leadN = (G.leadN || 0) + 1;
    G.beat = from;
    G.glide = 0;
    if (G.L.guide) {
      const i = G.L.guide.findIndex((x) => x[1] >= from - 1e-6);
      G.gi = i < 0 ? G.L.guide.length : i;
    }
    G.lastClick = G.lastHat = null;
    G.aud = null;
    clockOff = null;
    G.last = now;
    G.paused = null;
    pauseShow();
  });
}
/* the count shown during a run-up: 3, 2, 1, however fast the music is */
const leadCount = (G) =>
  Math.max(1, Math.min(3, Math.ceil((3 * (G.leadTo - G.beat)) / (G.leadTo - G.leadFrom))));
/* in practice, the game plays the notes of the run-up he has already played, softly */
function leadSing(G) {
  if (!practising(G) || mic) return;
  for (const n of G.notes)
    if (
      n.state &&
      n._lead !== G.leadN &&
      n.pitch !== 'any' &&
      n.start >= G.leadFrom &&
      n.start < G.leadTo - 1e-6 &&
      secs(G, G.beat, n.start) <= 0.12 + outLag()
    ) {
      n._lead = G.leadN;
      tone(n.pitch, 0.35, secs(G, n.start, n.start + n.len), true, audAt(G, n.start));
    }
}
$('btnPause').onclick = () => pauseGame('hand');
$('pzGo').onclick = resumeGame;
$('pzAgain').onclick = () => {
  const G = game;
  if (!G) return;
  const w = G.L.warm;
  if (G.L.studio) sudPlay(G.L.studio.listen);
  else if (w) startWarm(w.kind, w.kind === 'five' ? w.hand : w.st);
  else startGame(G.mode, G.tier, G.L0);
};
$('pzQuit').onclick = () => $('btnQuit').click();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseGame('away');
});
window.addEventListener('pagehide', () => pauseGame('away'));
