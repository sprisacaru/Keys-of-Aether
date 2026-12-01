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
try {
  const s = JSON.parse(localStorage.getItem(KEY));
  if (s && s.stats) save = Object.assign(blank(), s);
} catch (e) {}
const persist = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch (e) {}
  if (cloud) {
    clearTimeout(cloudTimer);
    cloudTimer = setTimeout(() => cloudSync(), 2500);
  }
};
// ---------------- Cloud save: a save.json file in the player's own private GitHub repo ----------------
const CKEY = 'koa_cloud_v1';
let cloud = null,
  cloudSha = null,
  cloudTimer = 0,
  cloudBusy = false,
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
function mergeArc(x, y) {
  arcMig(x);
  arcMig(y);
  if (!x || !y) return x || y;
  const o = { xp: Math.max(x.xp || 0, y.xp || 0), theme: x.theme || y.theme || 'neon', songs: {}, v: 2 };
  for (const id of new Set(Object.keys(x.songs || {}).concat(Object.keys(y.songs || {})))) {
    o.songs[id] = {};
    for (const d of [0, 1, 2, 3, 4]) {
      const p = (x.songs[id] || {})[d],
        q = (y.songs[id] || {})[d];
      if (p || q)
        o.songs[id][d] = {
          step: Math.max((p || {}).step || 0, (q || {}).step || 0),
          stars: Math.max((p || {}).stars || 0, (q || {}).stars || 0),
          score: Math.max((p || {}).score || 0, (q || {}).score || 0),
          fc: !!((p || {}).fc || (q || {}).fc),
          ghost: ((p || {}).score || 0) >= ((q || {}).score || 0) ? (p || {}).ghost : (q || {}).ghost,
        };
    }
  }
  return o;
}
function mergeWarm(a, b) {
  if (!a || !b) return a || b || null;
  const o = {
    start: a.start < b.start ? a.start : b.start,
    days: Object.assign({}, a.days),
    bpm: {},
    stage: {},
    prog: a.prog || b.prog || 0,
    bonus: Object.assign({}, b.bonus, a.bonus),
  };
  for (const d in b.days || {}) o.days[d] = (o.days[d] || 0) | b.days[d];
  for (const k of ['R', 'L']) o.bpm[k] = Math.max((a.bpm || {})[k] || 0, (b.bpm || {})[k] || 0);
  for (const k in Object.assign({}, a.stage, b.stage))
    o.stage[k] = Math.max((a.stage || {})[k] || 0, (b.stage || {})[k] || 0);
  return o;
}
function mergeSaves(a, b) {
  /* never lose progress: take the best of both, unless one side was deliberately reset later */
  if ((a.resetAt || 0) !== (b.resetAt || 0)) {
    const w = (a.resetAt || 0) > (b.resetAt || 0) ? a : b;
    return Object.assign(blank(), w, { micLag: a.micLag, echo: a.echo, beat: a.beat });
  }
  const out = Object.assign(blank(), a);
  out.xp = Math.max(a.xp || 0, b.xp || 0);
  out.reps = Math.max(a.reps || 0, b.reps || 0);
  out.arcade = mergeArc(a.arcade, b.arcade);
  out.stats = Object.assign({}, a.stats);
  for (const k in b.stats || {}) out.stats[k] = Math.max(out.stats[k] || 0, b.stats[k] || 0);
  out.lessons = Object.assign({}, a.lessons);
  for (const id in b.lessons || {}) {
    const x = out.lessons[id] || {},
      y = b.lessons[id],
      m = { stars: Math.max(x.stars || 0, y.stars || 0), best: Math.max(x.best || 0, y.best || 0) };
    if (x.fast || y.fast) m.fast = true;
    if (x.blind || y.blind) m.blind = true;
    if (x.slow || y.slow) m.slow = true;
    out.lessons[id] = m;
  }
  out.warm = mergeWarm(a.warm, b.warm);
  out.shrines = Object.assign({}, b.shrines, a.shrines);
  out.owned = Object.assign({}, b.owned, a.owned);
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
    out.daily = !da
      ? db || null
      : !db || da.d > db.d
        ? da
        : db.d > da.d
          ? db
          : { d: da.d, r: da.r || db.r, a: da.a || db.a, f: da.f || db.f, c: da.c || db.c };
  }
  const sa = a.streak || {},
    sb = b.streak || {};
  out.streak =
    (sb.last || '') > (sa.last || '') ||
    ((sb.last || '') === (sa.last || '') && (sb.count || 0) > (sa.count || 0))
      ? sb
      : sa;
  return out;
}
const cloudApi = (method, body) =>
  fetch(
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
  L.push({ at: Date.now(), why: 'undo', save: JSON.stringify(save) });
  if (!syncSnapStore(L)) return false;
  save = Object.assign(blank(), s, { resetAt: Date.now() });
  persist();
  return true;
}
async function cloudSync(tries) {
  if (!cloud || cloudBusy) return false;
  cloudBusy = true;
  try {
    const r = await cloudApi('GET');
    let remote = null;
    if (r.status === 200) {
      const j = await r.json();
      cloudSha = j.sha;
      remote = JSON.parse(b64d(j.content));
    } else if (r.status === 404) {
      const chk = await fetch('https://api.github.com/repos/' + cloud.repo, {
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
    const before = JSON.stringify(shared(save)),
      beforeAll = JSON.stringify(save);
    if (remote && remote.stats) save = mergeSaves(save, remote);
    const mine = JSON.stringify(shared(save)),
      pulled = mine !== before;
    if (pulled) {
      /* keep a copy only if the merge brought something in: merging a save with itself shows what a merge
         merely tidies (missing fields filled in), and that alone is not worth a copy */
      let tidy = '';
      try {
        tidy = JSON.stringify(shared(mergeSaves(JSON.parse(beforeAll), JSON.parse(beforeAll))));
      } catch (e) {}
      if (tidy !== mine) syncSnapKeep(beforeAll, 'sync');
      try {
        localStorage.setItem(KEY, JSON.stringify(save));
      } catch (e) {}
    }
    if (!remote || JSON.stringify(shared(remote)) !== mine) {
      const w = await cloudApi(
        'PUT',
        Object.assign(
          { message: 'Keys of Aether save', content: b64e(mine) },
          cloudSha ? { sha: cloudSha } : {},
        ),
      );
      if ((w.status === 409 || w.status === 422) && !tries) {
        cloudBusy = false;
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
    cloudSay(
      'Synced at ' +
        new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) +
        (pulled ? '. Pulled newer progress from your other device.' : '.'),
    );
    cloudBusy = false;
    if (pulled && $('map').classList.contains('on')) renderMap();
    return true;
  } catch (e) {
    cloudSay(
      'Not synced: ' +
        (e.message === 'Failed to fetch' ? 'no connection to GitHub' : e.message) +
        '. Your progress is still saved on this device.',
    );
    cloudBusy = false;
    return false;
  }
}
