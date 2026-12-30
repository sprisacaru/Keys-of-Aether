// Saving: the save on this device, merging two saves, cloud save.
'use strict';
// ---------------- Save ----------------
const KEY = 'koa_save_v1';
const blank = () => ({
  xp: 0,
  stats: { technique: 0, reading: 0, ear: 0, theory: 0, rhythm: 0 },
  lessons: {},
  shrines: {},
  streak: { last: '', count: 0 },
  echo: 'auto',
  beat: true,
  reps: 0,
  owned: {},
  sound: 'grand',
  daily: null,
});
let save = blank();
/* Read the save. Only "nothing stored, and nothing kept from before" means a new player. Anything else that cannot be
   read is copied aside first; then the game goes on from what can be used of it and from the last good copy. */
let saveUnread = false; /* the browser would not even read the storage: try again before writing */
function saveLoad() {
  const R = storeRead(KEY),
    G = storeRead(GOODKEY);
  let s = null,
    why = '',
    good = null;
  try {
    const g = JSON.parse(G.text);
    if (g && !saveCheck(g)) good = g;
  } catch (e) {}
  if (R.text !== null && R.text !== undefined) storeLast[KEY] = R.text;
  if (R.fail) {
    saveUnread = true;
    why = R.fail;
  } else if (R.text === null) {
    if (!good) return;
    why = 'it was missing';
  } else {
    try {
      s = JSON.parse(R.text);
      why = saveCheck(s);
    } catch (e) {
      why = 'it is cut short or garbled';
    }
    if (!why) {
      save = Object.assign(blank(), s);
      /* never replace the good copy with a save that holds less, unless he reset or restored on purpose */
      if (!good || (s.resetAt || 0) !== (good.resetAt || 0) || (s.xp || 0) >= (good.xp || 0))
        if (R.text !== G.text)
          try {
            localStorage.setItem(GOODKEY, R.text);
          } catch (e) {}
      return;
    }
    damageFound(KEY, R.text, why);
    s = saveMend(s);
  }
  if (s && good) save = mergeSaves(s, good);
  else if (s || good) save = Object.assign(blank(), s || good);
  storeWarn.note =
    '<b>Your saved progress could not be read' +
    (R.text === null ? '' : ', so a copy of it was put aside') +
    '.</b> ' +
    (s || good
      ? 'The game went on from the last good copy: ' + save.xp.toLocaleString() + ' Journey XP.'
      : 'No earlier copy was found on this device.') +
    ' If cloud save is on, the next sync brings back anything that is missing. If not, restore your latest backup.';
}
/* the date of a reset or an undo: always later than the last one, whatever this device's clock says */
const resetNow = () => Math.max(Date.now(), (save.resetAt || 0) + 1);
/* The good copy used to be refreshed only when the game opened, so a long evening was not in it. Now also every ten
   minutes of saving, by the same rule: never by a save that holds less, or by one from after a reset. */
let goodAt = Date.now();
function goodKeep(text) {
  if (Date.now() - goodAt < 6e5) return;
  goodAt = Date.now();
  try {
    const g = JSON.parse(storeRead(GOODKEY).text);
    if (g && !saveCheck(g) && ((g.resetAt || 0) !== (save.resetAt || 0) || (g.xp || 0) > (save.xp || 0)))
      return;
  } catch (e) {}
  try {
    localStorage.setItem(GOODKEY, text);
  } catch (e) {}
}
let saveRev = 0,
  cloudRev = 0; /* counts changes, and which of them the cloud has */
function saveWrite() {
  if (saveUnread) {
    /* the storage could not be read at the start: if it can be now, join what was in it before writing */
    const R = storeRead(KEY);
    if (R.fail) {
      storeBad[KEY] = R.fail;
      storeSay();
      return false;
    }
    saveUnread = false;
    if (R.text !== null) {
      let s = null;
      try {
        s = JSON.parse(R.text);
      } catch (e) {}
      const why = s ? saveCheck(s) : 'it is cut short or garbled';
      if (why) damageFound(KEY, R.text, why);
      else save = mergeSaves(save, s);
    }
  }
  /* the game is open twice (two tabs, two windows): join what the other one stored, never write over it */
  const other = storeForeign(KEY);
  if (other !== null)
    try {
      const s = JSON.parse(other);
      if (!saveCheck(s)) save = mergeSaves(save, s);
    } catch (e) {}
  const why = saveCheck(JSON.parse(JSON.stringify(save)));
  if (why) {
    /* a mistake in the game itself: keep the sound copy on the device rather than write a broken one over it */
    window.koaLog('storage', 'the game refused to store a broken save: ' + why);
    storeBad[KEY] = why;
    storeSay();
    return false;
  }
  const text = JSON.stringify(save),
    kept = stSet(KEY, text);
  if (kept) goodKeep(text);
  return kept;
}
const persist = () => {
  saveRev++;
  const ok = saveWrite();
  /* even when this device refuses, the cloud copy may still work */
  if (cloud) {
    clearTimeout(cloudTimer);
    cloudTimer = setTimeout(() => cloudSync(), 2500);
  }
  return ok;
};
// ---------------- Cloud save: a save.json file in the player's own private GitHub repo ----------------
const CKEY = 'koa_cloud_v1';
let cloud = null,
  cloudSha = null,
  cloudTimer = 0,
  cloudBusy = false,
  cloudAgain = false,
  cloudTries = 0,
  cloudNote = '';
try {
  const c = JSON.parse(localStorage.getItem(CKEY));
  if (c && c.repo && c.token) cloud = c;
} catch (e) {}
const b64e = (s) => btoa(unescape(encodeURIComponent(s))),
  b64d = (s) => decodeURIComponent(escape(atob(s.replace(/\s/g, ''))));
const shared = (s) => {
  const o = Object.assign({}, s);
  delete o.micLag;
  delete o.echo;
  delete o.beat;
  return o;
}; /* device settings stay on the device */
function arcMig(S) {
  if (S && !S.v) {
    for (const id in S.songs || {}) {
      const r = S.songs[id];
      if (r[2]) {
        r[3] = r[2];
        delete r[2];
      }
    }
    S.v = 2;
  }
  return S;
} /* v2: Easy, Medium, Hard, Expert; the old Hard (both hands, full speed) is now Expert */
/* One record, a Journey stop or an Arcade rung: a number takes the larger of the two, a flag is kept if either
   side has it, and anything else is kept from whichever side has it. So no star, best score or badge is ever
   lowered, and a field this version does not know about is carried along, not dropped. */
function mergeRec(x, y) {
  x = x || {};
  y = y || {};
  const o = Object.assign({}, y, x);
  for (const k in o) {
    const p = x[k],
      q = y[k];
    if (typeof p === 'number' || typeof q === 'number') o[k] = Math.max(+p || 0, +q || 0);
    else if (typeof p === 'boolean' || typeof q === 'boolean') o[k] = !!(p || q);
  }
  return o;
}
/* the same answer whichever device does the merge: when two values tie on everything else, this picks one */
const mergePick = (p, q) =>
  JSON.stringify(p === undefined ? null : p) >= JSON.stringify(q === undefined ? null : q) ? p : q;
function mergeArc(x, y) {
  x = x && arcMig(JSON.parse(JSON.stringify(x)));
  y = y && arcMig(JSON.parse(JSON.stringify(y)));
  if (!x || !y) return x || y;
  const o = Object.assign({}, y, x, { xp: Math.max(x.xp || 0, y.xp || 0), songs: {}, v: 2 });
  for (const id of new Set(Object.keys(x.songs || {}).concat(Object.keys(y.songs || {})))) {
    const X = (x.songs || {})[id] || {},
      Y = (y.songs || {})[id] || {};
    o.songs[id] = {};
    /* every rung either side has, not a fixed list, so a rung added later is never dropped */
    for (const d of new Set(Object.keys(X).concat(Object.keys(Y)))) {
      const p = X[d],
        q = Y[d];
      if (!p || !q) {
        if (p || q) o.songs[id][d] = p || q;
        continue;
      }
      const m = mergeRec(p, q),
        sp = p.score || 0,
        sq = q.score || 0;
      /* the run to race next time is the one with the higher score */
      m.ghost = sp > sq ? p.ghost : sq > sp ? q.ghost : mergePick(p.ghost, q.ghost);
      if (m.ghost === undefined) delete m.ghost;
      if (p.days || q.days) m.days = mergeDays(p.days, q.days);
      o.songs[id][d] = m;
    }
  }
  return o;
}
/* best accuracy per day on one rung ({ 'YYYY-MM-DD': percent }): each day takes the larger, and only the newest
   DAYS_KEEP days are kept (by date, so every device keeps the same ones) */
const DAYS_KEEP = 60;
function mergeDays(a, b) {
  const o = Object.assign({}, b || {}, a || {});
  for (const k in o) o[k] = Math.max(+(a || {})[k] || 0, +(b || {})[k] || 0);
  const keys = Object.keys(o).sort().slice(-DAYS_KEEP),
    out = {};
  keys.forEach((k) => (out[k] = o[k])); /* in date order, so both devices store the same text */
  return out;
}
function mergeWarm(a, b) {
  if (!a || !b) return JSON.parse(JSON.stringify(a || b || null));
  const o = Object.assign({}, b, a, {
    start: [a.start, b.start].filter(Boolean).sort()[0],
    days: Object.assign({}, a.days),
    bpm: {},
    stage: {},
    /* the set of chords chosen last; before the time was kept, the higher number */
    prog:
      (a.progAt || 0) === (b.progAt || 0)
        ? Math.max(a.prog || 0, b.prog || 0)
        : ((a.progAt || 0) > (b.progAt || 0) ? a : b).prog || 0,
    bonus: Object.assign({}, b.bonus, a.bonus),
  });
  if (a.song || b.song)
    o.song =
      ((a.progAt || 0) === (b.progAt || 0)
        ? [a.song || '', b.song || ''].sort()[1]
        : ((a.progAt || 0) > (b.progAt || 0) ? a : b).song) || '';
  if (a.progAt || b.progAt) o.progAt = Math.max(a.progAt || 0, b.progAt || 0);
  /* chords whose card he has read */
  if (a.seen || b.seen) {
    o.seen = {};
    Object.keys(Object.assign({}, a.seen, b.seen))
      .sort()
      .forEach((k) => (o.seen[k] = 1));
  }
  for (const d in b.days || {}) o.days[d] = (o.days[d] || 0) | b.days[d];
  for (const k of new Set(Object.keys(a.bpm || {}).concat(Object.keys(b.bpm || {}))))
    o.bpm[k] = Math.max((a.bpm || {})[k] || 0, (b.bpm || {})[k] || 0);
  for (const k in Object.assign({}, a.stage, b.stage))
    o.stage[k] = Math.max((a.stage || {})[k] || 0, (b.stage || {})[k] || 0);
  return o;
}
/* Choices (piano sound, highway theme, sheet music, skipping the hand card): the one made last wins, on every
   device. prefAt holds when each was last chosen. A save from before prefAt has none, and then a real choice
   beats the starting value, so a new device picks up the choice instead of overwriting it. */
const PREFS = { sound: 'grand', theme: 'neon', sheet: false, handSkip: false };
const prefGet = (s, k) => (k === 'theme' ? (s.arcade || {}).theme : s[k]);
function prefSet(k) {
  save.prefAt = save.prefAt || {};
  save.prefAt[k] = Math.max(Date.now(), (save.prefAt[k] || 0) + 1);
}
function mergePrefs(out, a, b) {
  const at = {};
  for (const k in PREFS) {
    const ta = (a.prefAt || {})[k] || 0,
      tb = (b.prefAt || {})[k] || 0,
      va = prefGet(a, k),
      vb = prefGet(b, k),
      real = (v) => v !== undefined && v !== null && v !== PREFS[k];
    let v;
    if (ta !== tb) v = ta > tb ? va : vb;
    else if (real(va) !== real(vb)) v = real(va) ? va : vb;
    else if ((va === undefined) !== (vb === undefined)) v = va === undefined ? vb : va;
    else v = mergePick(va, vb);
    if (Math.max(ta, tb)) at[k] = Math.max(ta, tb);
    if (k === 'theme') {
      if (out.arcade && v !== undefined) out.arcade.theme = v;
    } else if (v === undefined) delete out[k];
    else out[k] = v;
  }
  if (Object.keys(at).length) out.prefAt = at;
  else delete out.prefAt;
}
/* starred songs: { song id: { on, at } }. For each song the last tap wins, whichever device it was on */
function mergeFav(a, b) {
  if (!a && !b) return undefined;
  const o = {};
  for (const id of Object.keys(Object.assign({}, a, b)).sort()) {
    const p = (a || {})[id],
      q = (b || {})[id];
    if (!p || !q) o[id] = p || q;
    else o[id] = (p.at || 0) === (q.at || 0) ? mergePick(p, q) : (p.at || 0) > (q.at || 0) ? p : q;
  }
  return o;
}
const isFav = (id) => !!((save.fav || {})[id] || {}).on;
function favSet(id, on) {
  save.fav = save.fav || {};
  save.fav[id] = { on: !!on, at: Math.max(Date.now(), ((save.fav[id] || {}).at || 0) + 1) };
  return persist();
}
function mergeSaves(a, b) {
  /* never lose progress: take the best of both, unless one side was deliberately reset later */
  if ((a.resetAt || 0) !== (b.resetAt || 0)) {
    const w = (a.resetAt || 0) > (b.resetAt || 0) ? a : b;
    return Object.assign(blank(), w, { micLag: a.micLag, echo: a.echo, beat: a.beat });
  }
  const out = Object.assign(blank(), b, a);
  out.xp = Math.max(a.xp || 0, b.xp || 0);
  out.reps = Math.max(a.reps || 0, b.reps || 0);
  out.arcade = mergeArc(a.arcade, b.arcade);
  out.stats = Object.assign({}, a.stats);
  for (const k in b.stats || {}) out.stats[k] = Math.max(out.stats[k] || 0, b.stats[k] || 0);
  out.lessons = {};
  for (const id in Object.assign({}, a.lessons, b.lessons))
    out.lessons[id] = mergeRec((a.lessons || {})[id], (b.lessons || {})[id]);
  out.warm = mergeWarm(a.warm, b.warm);
  if (!out.warm) delete out.warm;
  out.shrines = Object.assign({}, b.shrines, a.shrines);
  out.owned = {};
  for (const k in Object.assign({}, a.owned, b.owned)) {
    const p = (a.owned || {})[k],
      q = (b.owned || {})[k];
    /* a song unlocked with XP records its price: if both devices paid, it counts once, at the higher price */
    out.owned[k] = typeof p === 'number' && typeof q === 'number' ? Math.max(p, q) : p || q;
  }
  out.week = !a.week
    ? b.week
    : !b.week || a.week.k > b.week.k
      ? a.week
      : b.week.k > a.week.k
        ? b.week
        : { k: a.week.k, x0: Math.min(a.week.x0, b.week.x0) };
  {
    const da = a.daily,
      db = b.daily;
    out.daily = !da ? db || null : !db || da.d > db.d ? da : db.d > da.d ? db : mergeRec(da, db);
  }
  const sa = a.streak || {},
    sb = b.streak || {};
  out.streak =
    (sb.last || '') > (sa.last || '') ||
    ((sb.last || '') === (sa.last || '') && (sb.count || 0) > (sa.count || 0))
      ? sb
      : (sa.last || '') === (sb.last || '') && (sa.count || 0) === (sb.count || 0)
        ? mergePick(sa, sb)
        : sa;
  out.fav = mergeFav(a.fav, b.fav);
  if (!out.fav) delete out.fav;
  mergePrefs(out, a, b);
  return out;
}
/* a request that never answers must not block saving for the rest of the visit */
const ghFetch = (url, opts) =>
  fetch(
    url,
    Object.assign(
      typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? { signal: AbortSignal.timeout(45000) } : {},
      opts,
    ),
  );
/* worth trying again by itself: no connection, no answer, GitHub in trouble. Not: a bad token or a full device. */
const netTrouble = (m) =>
  /Failed to fetch|Load failed|NetworkError|network|abort|timed? ?out|answered (5|429)|same moment/i.test(
    m || '',
  );
const RETRY_S = [30, 120, 600]; /* guesses: seconds before each further try */
const cloudApi = (method, body) =>
  ghFetch(
    'https://api.github.com/repos/' +
      cloud.repo +
      '/contents/save.json' +
      (method === 'GET' ? '?t=' + Date.now() : ''),
    {
      method,
      headers: { Authorization: 'Bearer ' + cloud.token, Accept: 'application/vnd.github+json' },
      body: body ? JSON.stringify(body) : undefined,
    },
  );
let cloudOk = null,
  cloudAt = '';
const cloudSay = (t) => {
  cloudNote = t;
  if (/^Synced at /.test(t)) {
    cloudOk = true;
    cloudAt = t.slice(10).split('.')[0];
  } else if (/^Not synced/.test(t)) cloudOk = false;
  try {
    renderToday();
  } catch (e) {}
  const el = $('cloudNote');
  if (el) el.textContent = t;
  const b = $('btnCloud');
  if (b) b.textContent = 'Cloud save: ' + (cloud ? 'on' : 'off');
};
/* Where his progress stands, in one place, so no screen can claim more than is true. k: 'bad' (this device is not
   keeping it), 'local' (kept here, no cloud save), 'wait' (kept here, on its way), 'fail' (kept here, the backup did
   not work), 'ok' (kept here and in his private save). */
function saveStatus() {
  if (storeBad[KEY])
    return {
      k: 'bad',
      t:
        cloud && cloudOk === true && cloudRev === saveRev
          ? 'Not saved on this device · in your cloud save since ' + cloudAt
          : 'Not saved: this device refused',
    };
  if (!cloud) return { k: 'local', t: 'Saved on this device only' };
  if (cloudOk === false) return { k: 'fail', t: 'Saved on this device · backup failed, will try again' };
  if (cloudOk === true && cloudRev === saveRev) {
    const n = songsPend();
    return n
      ? {
          k: 'wait',
          t: 'Progress backed up ' + cloudAt + ' · ' + n + ' song' + (n === 1 ? '' : 's') + ' waiting',
        }
      : { k: 'ok', t: 'Backed up ' + cloudAt };
  }
  return {
    k: 'wait',
    t: cloudOk === null ? 'Cloud save on · checking…' : 'Saved on this device · backing up…',
  };
}
/* A copy of this device's save from just before each cloud merge that changed it (the last three), so a bad
   sync can be undone from "Backup save" without digging through the save repo's history. It stays on the
   device: it is not part of the save, so it is never merged or sent anywhere. */
const SNAPKEY = 'koa_save_before_sync';
const syncSnaps = () => {
  try {
    const L = JSON.parse(localStorage.getItem(SNAPKEY) || '[]');
    return Array.isArray(L) ? L.filter((x) => x && typeof x.save === 'string') : [];
  } catch (e) {
    return [];
  }
};
function syncSnapStore(L) {
  let keep = L.slice(-3);
  for (;;) {
    try {
      localStorage.setItem(SNAPKEY, JSON.stringify(keep));
      return keep.length > 0 || !L.length;
    } catch (e) {
      if (!keep.length) return false;
      keep = keep.slice(1); /* storage is full: give up the oldest copy first */
    }
  }
}
function syncSnapKeep(json, why) {
  const L = syncSnaps();
  L.push({ at: Date.now(), why, save: json });
  return syncSnapStore(L);
}
/* Undo: bring the newest copy back and make it the truth everywhere, the way undoing a reset does (a newer
   resetAt wins a merge outright). The save it replaces is kept as a copy in its turn, so nothing is lost. */
function syncUndo() {
  const L = syncSnaps(),
    last = L.pop();
  if (!last) return false;
  let s = null;
  try {
    s = JSON.parse(last.save);
  } catch (e) {}
  if (!s || !s.stats) return false;
  if (saveCheck(s)) return false;
  L.push({ at: Date.now(), why: 'undo', save: JSON.stringify(save) });
  if (!syncSnapStore(L)) return false;
  save = Object.assign(blank(), s, { resetAt: resetNow() });
  persist();
  return true;
}
/* the save as text with its fields in a fixed order, so two saves that hold the same things compare equal
   whatever order a merge happened to put the fields in */
const saveText = (o) =>
  JSON.stringify(o, function (k, v) {
    return v && typeof v === 'object' && !Array.isArray(v)
      ? Object.keys(v)
          .sort()
          .reduce((a, x) => ((a[x] = v[x]), a), {})
      : v;
  });
/* ---------------- Diagnostics: how the game runs on each device ----------------
   Kept on the device (koa_diag_v1, not part of the save, never merged) and, with cloud save on and the save repo
   private, copied to diag/<device>.json in that repo, so problems on the iPad can be read without asking him to
   copy anything: the problems list, frame rate and timing per run, the keyboard's name, the screen. No notes,
   no song names from his files, no token. Sent at most every six hours, or sooner when a new problem was logged. */
const DIAGKEY = 'koa_diag_v1';
const diag = (() => {
  let o = null;
  try {
    o = JSON.parse(localStorage.getItem(DIAGKEY) || 'null');
  } catch (e) {}
  if (!o || typeof o.id !== 'string') o = { id: '', runs: [], sentAt: 0, sentErr: 0 };
  if (!o.id) o.id = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  if (!Array.isArray(o.runs)) o.runs = [];
  return o;
})();
const diagSave = () => {
  try {
    localStorage.setItem(DIAGKEY, JSON.stringify(diag));
  } catch (e) {}
};
/* one line per finished run: where, how long, frame rate, slow frames, effects level reached, timing */
function diagRun(G) {
  if (!G || G._diag) return;
  G._diag = true;
  const w = G.fxw || {},
    T = G.tm || {},
    n = T.n || 0,
    a = n ? T.s / n : 0;
  diag.runs = diag.runs
    .concat([
      {
        at: new Date().toISOString().slice(0, 16),
        mode: G.arc ? 'arcade' : G.L && G.L.warm ? 'warmup' : 'journey',
        sec: Math.round(w.tt || 0),
        fps: w.tt ? Math.round(w.tn / w.tt) : 0,
        slowPct: w.tn ? Math.round((100 * w.ts) / w.tn) : 0,
        fx: fxNow(G),
        notes: n,
        keyNotes: T.mn || 0,
        avgMs: Math.round(a),
        spreadMs: n ? Math.round(Math.sqrt(Math.max(0, T.q / n - a * a))) : 0,
        lagMs: keyLag.ms,
      },
    ])
    .slice(-30);
  diagSave();
}
function diagReport() {
  let errs = [];
  try {
    errs = JSON.parse(localStorage.getItem('koa_errlog') || '[]');
  } catch (e) {}
  return {
    device: diag.id,
    at: new Date().toISOString(),
    browser: navigator.userAgent,
    screen: [screen.width, screen.height, window.devicePixelRatio || 1],
    window: [innerWidth, innerHeight],
    keyboard: typeof midiName === 'string' ? midiName : '',
    effects: fxLevel,
    timingAdjustMs: keyLag.ms,
    timingRuns: keyLag.runs,
    problems: errs,
    runs: diag.runs,
  };
}
async function diagSync() {
  if (!cloud) return false;
  let errN = 0;
  try {
    errN = JSON.parse(localStorage.getItem('koa_errlog') || '[]').length;
  } catch (e) {}
  if (Date.now() - diag.sentAt < 6 * 3600e3 && errN === diag.sentErr) return false;
  const base = 'https://api.github.com/repos/' + cloud.repo,
    H = { Authorization: 'Bearer ' + cloud.token, Accept: 'application/vnd.github+json' },
    url = base + '/contents/diag/' + diag.id + '.json';
  try {
    const chk = await ghFetch(base, { headers: H });
    if (!chk.ok || !(await chk.json()).private) return false; /* never to a public repo */
    const g = await ghFetch(url + '?t=' + Date.now(), { headers: H });
    const sha = g.status === 200 ? (await g.json()).sha : null;
    const w = await ghFetch(url, {
      method: 'PUT',
      headers: H,
      body: JSON.stringify(
        Object.assign(
          { message: 'Keys of Aether diagnostics', content: b64e(JSON.stringify(diagReport(), null, 1)) },
          sha ? { sha } : {},
        ),
      ),
    });
    if (!w.ok) return false;
    diag.sentAt = Date.now();
    diag.sentErr = errN;
    diagSave();
    return true;
  } catch (e) {
    return false;
  }
}
async function cloudSync(tries) {
  if (!cloud) return false;
  if (cloudBusy) {
    cloudAgain = true; /* something changed while a sync was under way: go again when it ends */
    return false;
  }
  cloudBusy = true;
  cloudAgain = false;
  clearTimeout(cloudTimer);
  const done = () => {
    cloudBusy = false;
    if (cloudAgain) cloudTimer = setTimeout(() => cloudSync(), 300);
  };
  try {
    const r = await cloudApi('GET');
    let remote = null;
    if (r.status === 200) {
      const j = await r.json();
      cloudSha = j.sha;
      try {
        remote = JSON.parse(b64d(j.content));
      } catch (e) {}
      /* a cloud copy that cannot be read is not an empty one: leave it exactly as it is */
      const bad = remote ? saveCheck(remote) : 'it could not be read';
      if (bad)
        throw new Error(
          'the save in your cloud looks damaged (' +
            bad +
            ') and was left alone. Its history on GitHub has the earlier versions',
        );
    } else if (r.status === 404) {
      const chk = await ghFetch('https://api.github.com/repos/' + cloud.repo, {
        headers: { Authorization: 'Bearer ' + cloud.token },
      });
      if (!chk.ok)
        throw new Error(
          chk.status === 401 ? 'GitHub rejected the token' : 'Cannot see that repo with this token',
        );
      cloudSha = null;
    } else
      throw new Error(
        r.status === 401
          ? 'GitHub rejected the token'
          : r.status === 403
            ? 'The token is not allowed to read that repo'
            : 'GitHub answered ' + r.status,
      );
    if (saveUnread) saveWrite(); /* one more try at reading this device's own save before joining it */
    const before = saveText(shared(save)),
      beforeAll = JSON.stringify(save);
    if (remote && remote.stats) {
      save = mergeSaves(save, remote);
      /* the theme may have been changed on the other device */
      if (typeof palUse === 'function') palUse(arcSave().theme);
    }
    const rev = saveRev,
      mine = saveText(shared(save)),
      pulled = mine !== before;
    if (pulled) {
      /* keep a copy only if the merge brought something in: merging a save with itself shows what a merge
         merely tidies (missing fields filled in), and that alone is not worth a copy */
      let tidy = '';
      try {
        tidy = saveText(shared(mergeSaves(JSON.parse(beforeAll), JSON.parse(beforeAll))));
      } catch (e) {}
      if (tidy !== mine) syncSnapKeep(beforeAll, 'sync');
      saveWrite();
    }
    {
      const why = saveCheck(JSON.parse(mine));
      if (why)
        throw new Error(
          'the save on this device looks damaged (' + why + '), so your cloud copy was left alone',
        );
    }
    if (!remote || saveText(shared(remote)) !== mine) {
      const w = await cloudApi(
        'PUT',
        Object.assign(
          { message: 'Keys of Aether save', content: b64e(mine) },
          cloudSha ? { sha: cloudSha } : {},
        ),
      );
      if ((w.status === 409 || w.status === 422) && !tries) {
        cloudBusy = false; /* another device wrote in between: read again and merge */
        return cloudSync(1);
      }
      if (!w.ok)
        throw new Error(
          w.status === 403 || w.status === 404
            ? 'The token cannot write to that repo (it needs Contents: Read and write)'
            : 'GitHub would not save (' + w.status + ')',
        );
      cloudSha = (await w.json()).content.sha;
    }
    cloudRev = rev;
    cloudTries = 0;
    cloudSay(
      'Synced at ' +
        new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) +
        (pulled ? '. Pulled newer progress from your other device.' : '.'),
    );
    done();
    if (pulled && $('map').classList.contains('on')) renderMap();
    diagSync();
    return true;
  } catch (e) {
    cloudSay(
      'Not synced: ' +
        (/Failed to fetch|Load failed/.test(e.message) ? 'no connection to GitHub' : e.message) +
        '. ' +
        (storeBad[KEY]
          ? 'And this device is not keeping your progress either: make a backup now.'
          : 'Your progress is still saved on this device.'),
    );
    done();
    if (cloud && !cloudAgain && netTrouble(e.message)) {
      clearTimeout(cloudTimer);
      cloudTimer = setTimeout(() => cloudSync(), RETRY_S[Math.min(cloudTries++, RETRY_S.length - 1)] * 1000);
    }
    return false;
  }
}
saveLoad(); /* last, because it uses the merge rules above */
