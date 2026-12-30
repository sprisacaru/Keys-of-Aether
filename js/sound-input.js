// Sound and input: the piano sound, MIDI, the sustain pedal, the microphone.
'use strict';
// ---------------- Audio ----------------
let ctx = null,
  master = null;
const voices = {};
/* One audio engine for the whole visit. Every door on the menu used to build a new one, and an iPad allows only a
   few: after that, or after the iPad paused one (the screen locked, a call, another app), there was no sound and
   "tap here" only poked at the dead engine. */
function initAudio() {
  if (ctx && ctx.state !== 'closed') return void ctx.resume().catch(() => {});
  try {
    ctx = new AudioContext();
    ctx.onstatechange = audioState;
    const comp = ctx.createDynamicsCompressor();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(comp);
    comp.connect(ctx.destination);
    ctx.resume().catch(() => {});
    if (mic) micWire();
    setTimeout(loadSamples, 100); /* unpack the piano now, not on the first note */
  } catch (e) {}
}
/* a call, an alarm or another app stops the engine while a piece is running: stop the piece too */
let audRan = false;
function audioState() {
  if (this !== ctx) return;
  if (ctx.state === 'running') audRan = true;
  else if (audRan) {
    audRan = false;
    pauseGame('sound');
  }
}
/* throw the engine away and start a new one; must be called from a tap, or the iPad keeps it silent */
function audioRebuild() {
  const old = ctx;
  ctx = null;
  try {
    if (old) old.close().catch(() => {});
  } catch (e) {}
  Object.keys(voices).forEach((m) => delete voices[m]);
  if (!Object.keys(SMP).length) smpAsked = false;
  clockOff = null;
  if (game) game.aud = null;
  if (shrine) shrine.pulseEnd = 0;
  initAudio();
  window.koaLog('sound', 'the audio engine was stuck (' + (old ? old.state : 'none') + ') and was restarted');
}
/* is it stuck: not running, or "running" with a clock that stands still (looked at from a timer) */
const audWatch = { t: -1, frozen: false, tried: 0 };
function audioCheck() {
  if (!ctx || document.hidden) {
    audWatch.t = -1;
    return false;
  }
  audWatch.frozen = ctx.state === 'running' && ctx.currentTime === audWatch.t;
  audWatch.t = ctx.currentTime;
  return ctx.state !== 'running' || audWatch.frozen;
}
/* on any tap: wake a paused engine; if an earlier tap already tried and it is still dead, replace it */
function audioTap() {
  if (!ctx || (ctx.state === 'running' && !audWatch.frozen)) {
    audWatch.tried = 0;
    return;
  }
  const now = performance.now();
  if (audWatch.tried && now - audWatch.tried > 400) {
    audWatch.tried = 0;
    audWatch.frozen = false;
    return audioRebuild();
  }
  if (!audWatch.tried) audWatch.tried = now;
  ctx.resume().catch(() => {});
}
/* run fn once the engine is running (at once if it is; half a second at most if it is waking up) */
function audioReady(fn) {
  if (!ctx) initAudio();
  if (!ctx || ctx.state === 'running') return fn();
  let done = false;
  const go = () => {
    if (done) return;
    done = true;
    fn();
  };
  ctx.resume().then(go, go);
  setTimeout(go, 500);
}
/* Play notes so that heard(e) runs at the moment each one is heard, not when it is sent: the notes go to the audio
   clock a little ahead, and what is drawn waits out the time the sound takes to reach the speaker.
   evs: [{ at (seconds), m (a note or several), vel, dur }]. Returns { stop, t0 }: t0 is when at = 0 is heard. */
function playTimed(evs, heard) {
  const P = { off: false, iv: 0, t0: Infinity };
  P.stop = () => {
    P.off = true;
    clearInterval(P.iv);
  };
  audioReady(() => {
    if (P.off) return;
    const c0 = (ctx ? ctx.currentTime : 0) + 0.06,
      todo = evs.slice().sort((a, b) => a.at - b.at);
    P.t0 = performance.now() + (0.06 + outLag()) * 1000;
    let i = 0;
    const pump = () => {
      while (!P.off && ctx && i < todo.length && c0 + todo[i].at <= ctx.currentTime + 0.15) {
        const e = todo[i++];
        [].concat(e.m).forEach((m) => tone(m, e.vel, e.dur, false, c0 + e.at - ctx.currentTime));
        setTimeout(() => P.off || heard(e), Math.max(0, P.t0 + e.at * 1000 - performance.now()));
      }
      if (i >= todo.length) clearInterval(P.iv);
    };
    P.iv = setInterval(pump, 30);
    pump();
  });
  return P;
}
const SND = {
  grand: {
    p: [
      [1, 'triangle', 1],
      [2, 'sine', 0.35],
      [3, 'sine', 0.12],
    ],
    k: 1,
  },
  epiano: {
    p: [
      [1, 'sine', 1],
      [2, 'sine', 0.16],
      [4, 'sine', 0.1],
      [7, 'sine', 0.03],
    ],
    k: 1.2,
  },
  synth: {
    p: [
      [1, 'sawtooth', 0.55],
      [1.005, 'sawtooth', 0.35],
      [2, 'square', 0.08],
    ],
    k: 0.9,
  },
  musicbox: {
    p: [
      [2, 'sine', 1],
      [6, 'sine', 0.22],
      [10.8, 'sine', 0.08],
    ],
    k: 0.55,
  },
};
const SMP = {};
let smpAsked = false;
/* Where a recording's note really begins, in seconds. The low strings start with 10 to 18 ms of soft hammer noise
   before the note speaks, the high ones with 3 to 6, so bass notes used to sound late against the tune. All are now
   started from the same point: just before the sound reaches a tenth of its peak. */
function smpOnset(d, rate) {
  let first = 0,
    pk = 0;
  while (first < d.length && Math.abs(d[first]) < 0.004) first++;
  const end = Math.min(d.length, first + Math.round(rate * 0.5));
  for (let i = first; i < end; i++) pk = Math.max(pk, Math.abs(d[i]));
  let i = first;
  while (i < end && Math.abs(d[i]) < pk * 0.1) i++;
  return Math.max(0, i / rate - 0.003);
}
function loadSamples() {
  const S = window.KOA_SAMPLES;
  if (smpAsked || !S || !ctx) return;
  smpAsked = true;
  Object.keys(S).forEach((k) => {
    try {
      const b = atob(S[k]),
        u = new Uint8Array(b.length);
      for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
      ctx.decodeAudioData(
        u.buffer,
        (buf) => {
          const d = buf.getChannelData(0);
          SMP[k] = { buf, off: smpOnset(d, buf.sampleRate) };
        },
        () => {},
      );
    } catch (e) {}
  });
}
function tone(m, vel, dur, exact, at) {
  /* exact: stop the note when dur is up (a real key release), instead of letting it ring.
     at: start this many seconds from now (scheduled on the audio clock, for the listen mode) */
  if (!ctx) return;
  at = Math.max(0, at || 0);
  stopTone(m, true, at);
  loadSamples();
  if ((save.sound || 'grand') === 'grand') {
    let best = null;
    for (const k in SMP) if (best === null || Math.abs(k - m) < Math.abs(best - m)) best = +k;
    if (best !== null) {
      const now = ctx.currentTime + at,
        S = SMP[best],
        src = ctx.createBufferSource(),
        g = ctx.createGain(),
        lp = ctx.createBiquadFilter(),
        v = (0.12 + 0.75 * vel * vel) * 1.5,
        hold = exact && dur ? dur + 0.09 : dur ? dur * 1.2 + 0.3 : 7,
        fadeAt = exact && dur ? dur : Math.max(0.05, hold - 0.35);
      src.buffer = S.buf;
      src.playbackRate.value = Math.pow(2, (m - best) / 12);
      lp.type = 'lowpass';
      lp.frequency.value = 1500 + 15000 * vel;
      src.connect(lp);
      lp.connect(g);
      g.connect(master);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(v, now + 0.002); /* no click from starting inside the recording */
      g.gain.setValueAtTime(v, now + fadeAt);
      g.gain.exponentialRampToValueAtTime(0.0008, now + hold);
      src.start(now, S.off);
      src.stop(now + hold + 0.05);
      voices[m] = { g, oscs: [src], t: now, v };
      return;
    }
  }
  const f = 440 * Math.pow(2, (m - 69) / 12),
    now = ctx.currentTime + at,
    v = 0.15 + 0.5 * vel;
  const g = ctx.createGain(),
    lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = Math.min(9000, f * (4 + 8 * vel));
  const snd = SND[save.sound] || SND.grand,
    oscs = snd.p.map(([k, type, a]) => {
      const o = ctx.createOscillator(),
        og = ctx.createGain();
      o.type = type;
      o.frequency.value = f * k;
      og.gain.value = a;
      o.connect(og);
      og.connect(lp);
      o.start(now);
      return o;
    });
  lp.connect(g);
  g.connect(master);
  const decay = (dur || Math.max(0.8, 3 - (m - 40) * 0.03)) * snd.k;
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(v, now + 0.006);
  g.gain.exponentialRampToValueAtTime(v * 0.35, now + Math.min(0.25, decay * 0.5));
  g.gain.exponentialRampToValueAtTime(0.0008, now + decay);
  oscs.forEach((o) => o.stop(now + decay + 0.05));
  voices[m] = { g, oscs, t: now, v };
}
function stopTone(m, hard, at) {
  const vc = voices[m];
  if (!vc || !ctx) return;
  delete voices[m];
  const now = ctx.currentTime + (at || 0),
    rel = hard ? 0.03 : 0.2;
  try {
    vc.g.gain.cancelScheduledValues(now);
    /* a note still waiting on the audio clock has no level of its own yet: use the one it will have */
    vc.g.gain.setValueAtTime(vc.t > ctx.currentTime ? vc.v : Math.max(vc.g.gain.value, 0.0008), now);
    vc.g.gain.exponentialRampToValueAtTime(0.0005, now + rel);
    vc.oscs.forEach((o) => o.stop(now + rel + 0.02));
  } catch (e) {}
}
/* How long sound takes from the game to the speaker, in seconds. Chrome reports it. An iPad often reports only its
   own share, so 25 ms (a guess) is added there. Neither knows about every Bluetooth speaker, so Settings has a
   "Sound delay" he can set by ear and eye; it belongs to the device and is not in the save. */
const SNDKEY = 'koa_sndlag_v1';
let sndLag = 0; /* ms on top of what is reported */
try {
  sndLag = Math.max(-100, Math.min(400, +localStorage.getItem(SNDKEY) || 0));
} catch (e) {}
const outLag = () =>
  ctx ? Math.max(0, (ctx.outputLatency || (ctx.baseLatency || 0) + 0.025) + sndLag / 1000) : 0;
function sndLagSet(ms) {
  sndLag = Math.max(-100, Math.min(400, ms));
  try {
    localStorage.setItem(SNDKEY, String(sndLag));
  } catch (e) {}
}
/* click, noise, kick, hat and snare take at: start that many seconds from now, on the audio clock */
function click(strong, soft, at) {
  if (!ctx) return;
  const o = ctx.createOscillator(),
    g = ctx.createGain(),
    now = ctx.currentTime + Math.max(0, at || 0);
  o.frequency.value = strong ? 1500 : 1000;
  g.gain.setValueAtTime((strong ? 0.25 : 0.14) * (soft ? 0.45 : 1), now);
  g.gain.exponentialRampToValueAtTime(0.0005, now + (soft ? 0.03 : 0.05));
  o.connect(g);
  g.connect(master);
  o.start(now);
  o.stop(now + 0.06);
}
let noiseBuf = null;
function noise(dur, type, freq, v, at) {
  if (!ctx) return;
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = ctx.createBufferSource(),
    f = ctx.createBiquadFilter(),
    g = ctx.createGain(),
    now = ctx.currentTime + Math.max(0, at || 0);
  s.buffer = noiseBuf;
  f.type = type;
  f.frequency.value = freq;
  g.gain.setValueAtTime(v, now);
  g.gain.exponentialRampToValueAtTime(0.0005, now + dur);
  s.connect(f);
  f.connect(g);
  g.connect(master);
  s.start(now);
  s.stop(now + dur + 0.02);
}
function kick(v, at) {
  if (!ctx) return;
  const o = ctx.createOscillator(),
    g = ctx.createGain(),
    now = ctx.currentTime + Math.max(0, at || 0);
  o.frequency.setValueAtTime(160, now);
  o.frequency.exponentialRampToValueAtTime(42, now + 0.13);
  g.gain.setValueAtTime(v, now);
  g.gain.exponentialRampToValueAtTime(0.0005, now + 0.22);
  o.connect(g);
  g.connect(master);
  o.start(now);
  o.stop(now + 0.24);
}
const hat = (v, at) => noise(0.045, 'highpass', 7500, v, at),
  snare = (v, at) => {
    noise(0.13, 'bandpass', 1900, v, at);
  };
/* The click, count-in and drum beat. Each beat is scheduled on the audio clock a little ahead, timed so it reaches
   the speaker when the music's position reaches it (the browser's reported output delay taken off). It used to
   sound on the first frame after the beat had passed, one frame late plus that delay. */
const BEAT_AHEAD = 0.1; /* seconds of beats scheduled ahead */
/* When, in seconds from now, a sound for beat b should start so it is heard as the music's position reaches b.
   The music's position belongs to the screen's frame clock (G.last is the frame time G.beat was worked out for);
   sounds go on the audio clock, which moves in steps. Each run keeps an anchor, a beat and the audio time it
   falls on, and counts every sound from it, so evenly spaced beats stay exactly even. The anchor is placed from
   the gap between the two clocks, measured on every call and smoothed (one reading is off by a few ms), and it
   is placed again only if the music drifts from it by more than 30 ms (a pause, a stalled frame). */
let clockOff = null;
function audAt(G, b) {
  const sample = ctx.currentTime - performance.now() / 1000;
  if (clockOff == null || Math.abs(sample - clockOff) > 0.05) clockOff = sample;
  else clockOff += 0.1 * (sample - clockOff);
  const est = (G.last || performance.now()) / 1000 + secs(G, G.beat, b) + clockOff,
    A = G.aud;
  let t = A ? A.t + secs(G, A.b, b) : est;
  if (!A || Math.abs(t - est) > 0.03) {
    G.aud = { t: est, b };
    t = est;
  }
  return t - ctx.currentTime - outLag();
}
function drums(G, beat, bar) {
  const when = (b) => audAt(G, b),
    ahead = BEAT_AHEAD + outLag(),
    kit = save.beat && !(G.L && G.L.kit === false) /* a classical score gets the click, not a drum kit */,
    reach = beatIn(G, beat, ahead),
    upTo = Math.floor(reach + 1e-6),
    /* from the beat after the last one scheduled; at the start (or after a jump) from the current beat */
    from = (last, b0) => (last == null || last < Math.floor(b0) - 1 ? Math.ceil(b0 - 1e-6) : last + 1),
    quiet = (at) => {
      if (mic) mic.muteUntil = performance.now() + Math.max(0, at) * 1000 + 150;
    };
  if (G.L && G.L.timeSig && G.L.timeSig[1] === 8) {
    /* 3/8, 9/8: a soft click on the main pulses, no drum kit */
    for (let f9 = from(G.lastClick, beat); f9 <= upTo; f9++) {
      const i = ((f9 % bar) + bar) % bar;
      if (i % 3 === 0) {
        click(i === 0, true, when(f9));
        quiet(when(f9));
      }
    }
    G.lastClick = Math.max(G.lastClick == null ? -1e9 : G.lastClick, upTo);
    return;
  }
  for (let fb = from(G.lastClick, beat); fb <= upTo; fb++) {
    const i = ((fb % bar) + bar) % bar,
      at = when(fb);
    if (kit && fb >= 0) {
      kick(i === 0 ? 0.95 : 0.7, at);
      if (bar === 4 ? i === 1 || i === 3 : i === bar - 1) snare(0.3, at);
    } else {
      click(i === 0, !!mic, at);
      quiet(at);
    }
  }
  G.lastClick = Math.max(G.lastClick == null ? -1e9 : G.lastClick, upTo);
  if (kit && beat >= 0) {
    const hUp = Math.floor(reach * 2 + 1e-6);
    for (let hb = from(G.lastHat, beat * 2); hb <= hUp; hb++)
      if (((hb % 2) + 2) % 2 === 1) hat(0.1, when(hb / 2));
    G.lastHat = Math.max(G.lastHat == null ? -1e9 : G.lastHat, hUp);
  }
}
function chime(ok) {
  if (!ctx) return;
  (ok ? [72, 76, 79, 84] : [60, 58]).forEach((m, i) => setTimeout(() => tone(m, 0.5, 0.5), i * 110));
}

// ---------------- Input ----------------
let midiName = '';
const held = {};
const echoOn = (src) => src !== 'mic' && (save.echo === 'on' || (save.echo === 'auto' && src !== 'midi'));
/* Expression: how hard (vel), how long (release), and the sustain pedal. Loudness and pedal only arrive over the cable. */
let pedalDown = false,
  pedalSeen = false;
const pedalHeld = [];
const DYN = ['pp', 'p', 'mp', 'mf', 'f', 'ff'],
  DYNV = [0.3, 0.42, 0.55, 0.66, 0.8, 0.92];
function setPedal(on) {
  if (on === pedalDown) return;
  pedalDown = on;
  pedalSeen = true;
  if (!on) {
    pedalHeld.splice(0).forEach((m) => {
      if (!held[m]) stopTone(m);
    });
  }
  if (game && game.onPedal) game.onPedal(on);
}
/* at: when the key really went down, if the keyboard said so (only believed if it is within the last second) */
function press(m, vel, src, at) {
  const now = performance.now(),
    t = at > 0 && at <= now && now - at < 1000 ? at : now;
  if (echoOn(src)) tone(m, vel);
  held[m] = true;
  if (game && game.rec && !game.paused && !(inLead(game) && game.leadTo - game.beat > 0.3))
    game.rec.push({ m, vel: vel || 0.6, t: performance.now(), off: 0 });
  if (game) {
    game.cur = { src, vel };
    game.onPress(m, t, src);
  }
  shrine && shrine.onPress(m);
  if (cc) cc.hit[m % 12] = now; /* a chord card is open */
}
function release(m) {
  delete held[m];
  if (game && game.rec) {
    for (let i = game.rec.length - 1; i >= 0; i--)
      if (game.rec[i].m === m) {
        if (!game.rec[i].off) game.rec[i].off = performance.now();
        break;
      }
  }
  if (pedalDown) pedalHeld.push(m);
  else stopTone(m);
  if (game && game.onRelease) game.onRelease(m);
}
async function initMidi() {
  if (!navigator.requestMIDIAccess) return;
  try {
    const acc = await navigator.requestMIDIAccess({ sysex: false });
    const hook = () => {
      const names = [];
      acc.inputs.forEach((inp) => {
        if (inp.state === 'disconnected') return;
        names.push(inp.name || 'keyboard');
        inp.onmidimessage = (ev) => {
          const [st, d1, d2] = ev.data,
            c = st & 0xf0;
          if (c === 0x90 && d2 > 0) press(d1, d2 / 127, 'midi', ev.timeStamp);
          else if (c === 0x80 || (c === 0x90 && d2 === 0)) release(d1);
          else if (c === 0xb0 && d1 === 64) setPedal(d2 >= 64);
        };
      });
      const had = midiName;
      midiName = names.join(', ');
      chipIn();
      if (had && !midiName && game && game.cur && game.cur.src === 'midi') pauseGame('keys');
    };
    acc.onstatechange = hook;
    hook();
  } catch (e) {}
}
function chipIn() {
  const c = $('chipIn');
  if (midiName) {
    c.textContent = '🎹 ' + midiName;
    c.classList.add('ok');
  } else if (mic) {
    c.textContent = '🎤 Mic listening';
    c.classList.add('ok');
  } else {
    c.textContent = 'Touch keys';
    c.classList.remove('ok');
  }
}

// ---------------- The timing adjustment for this device's screen and cable ----------------
/* Kept on this device only, not in the save: it belongs to the screen and the cable, not to the player. ms is how
   late (positive) or early his notes land through no fault of his; the last few runs' averages are kept to see
   whether that offset is steady. skip counts runs before the offer may come back after "Not now". */
const LAGKEY = 'koa_keylag_v1';
const keyLag = (() => {
  try {
    const o = JSON.parse(localStorage.getItem(LAGKEY) || 'null');
    if (o && typeof o.ms === 'number' && Array.isArray(o.runs)) return o;
  } catch (e) {}
  return { ms: 0, runs: [], skip: 0 };
})();
const keyLagSave = () => {
  try {
    localStorage.setItem(LAGKEY, JSON.stringify(keyLag));
  } catch (e) {}
};
/* after a run with at least 20 notes from the keyboard, keep its average; once per run */
function keyLagRun(G) {
  if (G._lagRun) return;
  G._lagRun = true;
  const T = G.tm;
  if (!T || !T.mn || T.mn < 20) return;
  const avg = T.ms / T.mn,
    sd = Math.sqrt(Math.max(0, T.mq / T.mn - avg * avg));
  keyLag.runs = keyLag.runs.concat([{ a: Math.round(avg), s: Math.round(sd), n: T.mn }]).slice(-6);
  if (keyLag.skip > 0) keyLag.skip--;
  keyLagSave();
}
/* how much to adjust by, or 0: five runs in a row off in the same direction, on average by 15 ms or more,
   each steady enough that the offset is the device's and not the player's */
function keyLagSuggest() {
  const R = keyLag.runs.slice(-5);
  if (R.length < 5 || keyLag.skip > 0) return 0;
  const m = R.reduce((t, r) => t + r.a, 0) / R.length;
  if (Math.abs(m) < 15) return 0;
  if (!R.every((r) => Math.sign(r.a) === Math.sign(m) && Math.abs(r.a) >= 8 && r.s < 70)) return 0;
  return Math.round(Math.max(-150, Math.min(150, m)));
}
/* the offer on a results screen, or '' */
function lagOffer(G) {
  keyLagRun(G);
  diagRun(G);
  const v = keyLagSuggest();
  if (!v) return '';
  return `<div class="lagOffer">Your notes have landed about ${Math.abs(v)} ms ${v > 0 ? 'late' : 'early'} on average over your last five runs, every run the same way. That is usually this screen and the cable, not your hands.<div class="lagB"><button class="mBtn prim" data-lag="${v}">Adjust the timing</button><button class="mBtn" data-lag="0">Not now</button></div></div>`;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('.lagOffer [data-lag]');
  if (!b) return;
  const v = +b.dataset.lag;
  if (v) {
    keyLag.ms = Math.max(-200, Math.min(200, keyLag.ms + v));
    keyLag.runs = [];
    toast('Timing adjusted by ' + Math.abs(v) + ' ms for this device. Settings can undo it.');
  } else keyLag.skip = 10;
  keyLagSave();
  b.closest('.lagOffer').remove();
});

// ---------------- Microphone input (single notes; for playing without a cable) ----------------
let mic = null;
const micLag = () =>
  typeof save.micLag === 'number'
    ? save.micLag
    : 0.2; /* seconds between a key going down and the mic reporting it; learns as you play */
function yin(b, sr) {
  const W = 1024,
    tMin = Math.floor(sr / 1100),
    tMax = Math.min(Math.floor(sr / 170), b.length - W - 1),
    d = new Float32Array(tMax + 2);
  let run = 0,
    best = -1;
  for (let tau = 1; tau <= tMax + 1; tau++) {
    let s = 0;
    for (let i = 0; i < W; i++) {
      const x = b[i] - b[i + tau];
      s += x * x;
    }
    run += s;
    d[tau] = (s * tau) / (run || 1);
  }
  for (let tau = tMin; tau < tMax; tau++)
    if (d[tau] < 0.15) {
      while (tau + 1 < tMax && d[tau + 1] < d[tau]) tau++;
      best = tau;
      break;
    }
  if (best < 2) return -1;
  const a = d[best - 1],
    c = d[best + 1],
    den = a - 2 * d[best] + c,
    sh = den ? (a - c) / (2 * den) : 0;
  return sr / (best + (Math.abs(sh) < 1 ? sh : 0));
}
/* connect the microphone to the audio engine (again, when the engine is replaced) */
function micWire() {
  const an = ctx.createAnalyser();
  an.fftSize = 2048;
  mic.src = ctx.createMediaStreamSource(mic.stream);
  mic.src.connect(an);
  mic.an = an;
}
async function startMic() {
  if (mic) return true;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return 'unsupported';
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
    if (!ctx) initAudio();
    await ctx.resume();
    mic = {
      stream,
      an: null,
      buf: new Float32Array(2048),
      last: -1,
      stable: 0,
      cur: -1,
      prev: 0,
      armed: false,
      onsetT: 0,
      level: 0,
      note: -1,
      noteT: 0,
    };
    micWire();
    requestAnimationFrame(micLoop);
    return true;
  } catch (e) {
    return e.name || 'error';
  }
}
function stopMic() {
  if (!mic) return;
  try {
    mic.stream.getTracks().forEach((t) => t.stop());
  } catch (e) {}
  mic = null;
}
function micLoop() {
  try {
    micLoop1();
  } catch (e) {
    window.koaLog('microphone', e && e.message);
    try {
      mic.stream.getTracks().forEach((t) => t.stop());
    } catch (x) {}
    mic = null;
    try {
      $('btnMic').textContent = 'Microphone: off';
      $('micNote').textContent =
        'The microphone hit a problem and was switched off. It is in the health log in Backstage.';
      chipIn();
    } catch (x) {}
  }
}
function micLoop1() {
  const k = mic;
  if (!k) return;
  const now = performance.now(),
    b = k.buf;
  if (now < (k.muteUntil || 0)) {
    requestAnimationFrame(micLoop);
    return;
  }
  /* ignore the game's own click */ k.an.getFloatTimeDomainData(b);
  let r = 0;
  for (let i = 0; i < b.length; i++) r += b[i] * b[i];
  r = Math.sqrt(r / b.length);
  k.level = r;
  if (r > 0.012 && r > k.prev * 1.45 && now - k.onsetT > 90) {
    k.armed = true;
    k.onsetT = now;
    k.stable = 0;
    k.last = -1;
  } // a new attack
  if (k.armed && now - k.onsetT > 260) k.armed = false;
  k.prev = k.prev * 0.7 + r * 0.3;
  let m = -1;
  if (r > 0.01) {
    const f = yin(b, ctx.sampleRate);
    if (f > 0) m = Math.round(69 + 12 * Math.log2(f / 440));
  }
  if (m > 0 && m === k.last) k.stable++;
  else k.stable = 0;
  k.last = m;
  if (
    m > 0 &&
    k.stable >= 1 &&
    (k.armed || (m !== k.cur && now - k.onsetT > 160)) &&
    !(m === k.note && now - k.noteT < 220)
  ) {
    k.armed = false;
    k.cur = m;
    k.note = m;
    k.noteT = now;
    press(m, 0.7, 'mic');
    setTimeout(() => release(m), 180);
  }
  if (r < 0.006) k.cur = -1;
  requestAnimationFrame(micLoop);
}
