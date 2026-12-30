// Songs: the built-in list and the five rungs, the player's own files (kept on the device), song sync, difficulty and prices.
'use strict';
/* ================= ARCADE: songs, score, stars. No lessons here. ================= */
const ARC = (window.KOA_ARCADE || { songs: [] }).songs,
  DIFF = ['Easy', 'Medium', 'Hard', 'Expert', 'Left hand', 'Learn'],
  /* the order on screen: Learn first (wait mode, optional), and the left hand learns its part alone before the
     hands meet. Rung numbers are what the save stores, so a new rung gets a new number and none is renumbered. */
  RUNGS = [5, 0, 1, 4, 2, 3],
  HSTEP = [0.5, 0.65, 0.8] /* Hard starts at half speed and climbs each time it is passed with three stars */,
  stepOf = (id, d) => Math.min(2, ((arcSave().songs[id] || {})[d] || {}).step || 0),
  hardStep = (id) => stepOf(id, 2),
  DIFFSUB = [
    'right hand · slow',
    'right hand · full speed',
    'both hands · slow',
    'both hands · full speed',
    'left hand alone · slow',
    'wait mode · each note waits for you',
  ],
  peak = (s) => {
    if (s._pk) return s._pk;
    const N = s.levels[2].notes,
      bps = s.levels[2].tempo / 60,
      p90 = (h) => {
        const seen = {},
          w = {};
        N.forEach((n) => {
          if (h && n.hand !== h) return;
          if (seen[n.start]) return;
          seen[n.start] = 1;
          const k = Math.floor(n.start / 4);
          w[k] = (w[k] || 0) + 1;
        });
        const v = Object.keys(w)
          .map((k) => w[k])
          .sort((a, b) => a - b);
        return v.length ? (v[Math.floor((v.length - 1) * 0.9)] / 4) * bps : 0;
      };
    return (s._pk = { r: p90('R'), l: p90('L'), b: p90('') });
  } /* notes a second in the busiest stretches, at full speed */,
  myF = (s, d) => {
    const P = peak(s),
      cl = (x, a, b) => Math.max(a, Math.min(b, x)),
      f0 =
        d === 0
          ? cl(1.5 / (P.r || 1), 0.35, 0.7)
          : d === 4
            ? cl(1.5 / (P.l || 1), 0.35, 0.6)
            : cl(2.2 / (P.b || 1), 0.3, 0.5);
    return d === 4 ? f0 : [f0, (f0 + 0.8) / 2, 0.8][stepOf(s.id, d)];
  } /* your own files: the slow rungs are set by how busy the song is, and climb when passed with three stars */,
  slowT = (t, f) =>
    Math.max(Math.round(t * f), Math.min(t, 42)) /* a piece that is already slow is not slowed to a crawl */,
  pct = (s, f) => Math.round((100 * slowT(s.levels[2].tempo, f)) / s.levels[2].tempo) + '% speed',
  diffSub = (s, d) =>
    d === 2
      ? 'both hands · ' + pct(s, s.mine ? myF(s, 2) : HSTEP[hardStep(s.id)])
      : s.mine && d === 0
        ? 'right hand · ' + pct(s, myF(s, 0))
        : s.mine && d === 4
          ? 'left hand alone · ' + pct(s, myF(s, 4))
          : DIFFSUB[d],
  hasL = (s) => s.levels[2].notes.some((n) => n.hand === 'L'),
  arcLv = (s, d) => {
    const lo = s.levels[0],
      hi = s.levels[2];
    if (d === 5)
      return {
        tempo: slowT(hi.tempo, 0.6),
        key: hi.key,
        notes: hi.notes,
        pedal: [],
      }; /* Learn: the whole score, in wait mode */
    if (s.mine && (d === 0 || d === 2 || d === 4))
      return {
        tempo: slowT(hi.tempo, myF(s, d)),
        key: hi.key,
        notes: d === 0 ? lo.notes : d === 4 ? hi.notes.filter((n) => n.hand === 'L') : hi.notes,
        pedal: d === 2 ? hi.pedal || [] : [],
        tm: hi.tm,
      };
    return d === 0
      ? lo
      : d === 1
        ? Object.assign({}, lo, { tempo: Math.max(lo.tempo, hi.tempo) })
        : d === 2
          ? Object.assign({}, hi, { tempo: slowT(hi.tempo, HSTEP[hardStep(s.id)]) })
          : d === 4
            ? {
                tempo: slowT(hi.tempo, 0.6),
                key: hi.key,
                notes: hi.notes.filter((n) => n.hand === 'L'),
                pedal: [],
              }
            : hi;
  },
  TIERS = [
    { name: 'Opening act', need: 0 },
    { name: 'Headliners', need: 8 },
    { name: 'Encore', need: 20 },
    { name: 'World tour', need: 40, extra: true } /* only shows when one of your own files is that hard */,
  ];
/* songs the player brought in from files they own: kept on this device only, never in the game's files or the cloud save */
const IMP = window.KOA_IMPORT,
  MYKEY = 'koa_songs_v1';
/* a stored list: empty if there is none; if it is there and cannot be read, it is copied aside before anything else */
function listLoad(key) {
  const R = storeRead(key);
  if (R.fail) {
    storeUnread[key] = true;
    storeLast[key] = ''; /* so whatever is there is joined, not written over, once it can be read */
  }
  if (R.text === null) return [];
  storeLast[key] = R.text;
  try {
    const L = JSON.parse(R.text);
    if (Array.isArray(L)) return L;
  } catch (e) {}
  damageFound(key, R.text, 'it is cut short or garbled');
  if (key === MYKEY)
    storeWarn.note +=
      (storeWarn.note ? '<br>' : '') +
      '<b>Your list of imported songs could not be read, so a copy of it was put aside.</b> With cloud save on, open the Arcade and they come back. If not, restore your latest backup.';
  return [];
}
let mySongs = listLoad(MYKEY);
/* one-time tidy-up of files Stefan brought in: clearer names, one wrong speed, and two copies that are better gone. Songs filed before this version have no "m". */
const TIDY = [
  [/viva-la-vida/i, { title: 'Viva la Vida' }],
  [/hes-a-pirate/i, { title: "He's a Pirate", from: 260, tempo: 414 }],
  [/blinding-lights/i, { title: 'Blinding Lights' }],
  [/anthem-of-the-ussr/i, { title: 'National Anthem of the USSR' }],
  [/phantom-of-the-opera/i, { title: 'The Phantom of the Opera' }],
  [/zelda-main-theme/i, { title: 'Zelda Main Theme' }],
  [/all-of-me-john-legend-easy-piano/i, { title: 'All of Me', ver: 'Easy in G', slot: 'song-allofme' }],
  [/four-seasons-complete/i, { gone: 1 }],
  [/all_of_me_-_easy/i, { gone: 1 }],
];
function myTidy() {
  let ch = false;
  const keep = [];
  mySongs.forEach((P) => {
    if (!P || P.t1) {
      if (P) keep.push(P);
      return;
    }
    const f = (P.src && P.src.file) || '',
      hit = TIDY.find((x) => x[0].test(f)),
      old = !P.m;
    P.t1 = 1;
    ch = true;
    if (hit) {
      const T = hit[1];
      if (T.gone && old) {
        if (myGone.indexOf(P.id) < 0) myGone.push(P.id);
        return;
      }
      if (T.title) P.title = T.title;
      if (T.ver) P.ver = T.ver;
      if (T.slot) P.slot = T.slot;
      if (T.tempo && P.tempo === T.from) P.tempo = T.tempo;
      P.m = Date.now();
    }
    keep.push(P);
  });
  if (ch) {
    mySongs = keep;
    goneStore();
    myStore();
  }
}
/* suggested pedalling for a file with no pedal marks: down with the left hand at the start of each bar, up just before the next; and a change in the middle of a bar when the bass moves to a new note there */
function myPedal(s) {
  const bar = s.timeSig[0],
    L = s.levels[2].notes.filter((n) => n.hand === 'L'),
    out = [];
  if (!L.length || bar < 2) return out;
  const byBar = {};
  L.forEach((n) => {
    const b = Math.floor(n.start / bar + 1e-6);
    (byBar[b] = byBar[b] || []).push(n);
  });
  Object.keys(byBar).forEach((k) => {
    const b = +k,
      N = byBar[k],
      a0 = Math.min.apply(
        null,
        N.map((n) => n.start),
      ),
      end = (b + 1) * bar - 0.25,
      half = b * bar + bar / 2,
      low = (t0, t1) => {
        const c = N.filter((n) => n.start >= t0 - 0.01 && n.start < t1);
        return c.length
          ? Math.min.apply(
              null,
              c.map((n) => n.pitch),
            ) % 12
          : -1;
      },
      b1 = low(a0, a0 + 0.5),
      b2 = bar >= 4 && bar % 2 === 0 ? low(half, half + 0.5) : -1;
    if (b2 >= 0 && b1 >= 0 && b2 !== b1 && a0 < half - 0.5) {
      out.push([a0, half - 0.25]);
      out.push([half, end]);
    } else if (end - a0 >= 1) out.push([a0, end]);
  });
  return out.sort((x, y) => x[0] - y[0]);
}
function myLoad() {
  myTidy();
  for (let i = ARC.length - 1; i >= 0; i--) if (ARC[i].mine) ARC.splice(i, 1);
  if (IMP)
    mySongs.forEach((P) => {
      try {
        const u = IMP.unpack(P);
        if (u.levels[2].pedal.length < u.bars / 4) {
          u.pedalFrom = '';
          u.levels[2].pedal = myLevel(u) >= 5 ? [] : myPedal(u);
          /* too few marks to be the real pedalling; and no guess for very fast pieces, which are mostly played dry */ if (
            u.levels[2].pedal.length
          )
            u.pedalFrom = 'bar';
        }
        ARC.push(u);
      } catch (e) {
        window.koaLog('import', e && e.message);
      }
    });
}
/* when a song was last changed: always later than the version it replaces, whatever this device's clock says */
const songStamp = (P) => Math.max(Date.now(), (P.m || 0) + 1, ((songSha[P.id] || {}).m || 0) + 1);
function myStore() {
  /* the game is open twice: songs the other page brought in or changed since are joined, not written over */
  const other = storeForeign(MYKEY);
  if (other !== null)
    try {
      const gone = new Set(myGone.concat(JSON.parse(storeRead('koa_songs_gone').text || '[]')));
      myGone = [...gone]; /* a song removed there is removed here too */
      mySongs = mySongs.filter((x) => !gone.has(x.id));
      JSON.parse(other).forEach((x) => {
        const i = mySongs.findIndex((y) => y.id === x.id);
        if (i < 0 && !gone.has(x.id)) mySongs.push(x);
        else if (i >= 0 && (x.m || 0) > (mySongs[i].m || 0)) mySongs[i] = x;
      });
    } catch (e) {}
  return stSet(MYKEY, JSON.stringify(mySongs));
}
/* with cloud save on, the songs travel between the player's devices in a second file, songs.json, in the same repo: only while that repo is private */
let myGone = listLoad('koa_songs_gone'),
  songsBusy = false,
  songsAgain = false,
  songsNote = '';
const SHAKEY = 'koa_songs_sha';
let songSha = {};
try {
  songSha = JSON.parse(localStorage.getItem(SHAKEY) || '{}') || {};
  if (typeof songSha !== 'object' || Array.isArray(songSha)) songSha = {};
} catch (e) {
  songSha = {};
} /* id -> { sha, m }: the copy in the repo this device last agreed with */
/* songs on this device that the save repo does not have yet, or has in an older version */
const songsPend = () => mySongs.filter((x) => (songSha[x.id] || {}).m !== (x.m || 0)).length;
const songGood = (x) => {
  try {
    return !!(x && x.id && IMP.unpack(x));
  } catch (e) {
    return false;
  }
};
const songSame = (a, b) =>
  a.title === b.title && a.tempo === b.tempo && a.ver === b.ver && saveText(a.n) === saveText(b.n);
/* Bring downloaded songs and removals into the library as it is NOW. It runs in one go, with nothing awaited, so a
   song brought in, renamed or corrected while the download was running is never dropped. A song edited here since the
   last sync, and changed in the cloud too, keeps both, whichever is newer: the other one stays as a second version. Returns false if this device
   would not store the result (then nothing changes). */
function songsJoin(incoming) {
  const keep = mySongs,
    gone = new Set(myGone),
    out = mySongs.filter((x) => !gone.has(x.id));
  let ch = out.length !== mySongs.length;
  for (const x of incoming) {
    if (gone.has(x.id)) continue;
    const i = out.findIndex((y) => y.id === x.id),
      mine = out[i],
      known = songSha[x.id],
      /* both sides changed it since they last agreed. (Older here than the agreed one is not a change: this device
         refused to store it) */
      both =
        mine &&
        known &&
        known.m !== -1 &&
        (mine.m || 0) > known.m &&
        (x.m || 0) !== known.m &&
        !songSame(mine, x),
      second = (y, tag) =>
        out.push(
          Object.assign(JSON.parse(JSON.stringify(y)), {
            id: songId(),
            ver: ((y.ver || 'Version') + tag).slice(0, 30),
            src: Object.assign({}, y.src, { file: '' }),
          }),
        );
    if (!mine) out.push(x);
    else if (JSON.stringify(x) === JSON.stringify(mine)) continue;
    else if ((x.m || 0) < (mine.m || 0)) {
      if (!both) continue;
      second(x, ' · other device');
    } else {
      if (both) second(mine, ' · edited here');
      out[i] = x;
    }
    ch = true;
  }
  if (!ch) return true;
  mySongs = out.sort((a, b) => (a.at || 0) - (b.at || 0));
  if (!myStore()) {
    mySongs = keep;
    return false;
  }
  myLoad();
  return true;
}
const songId = () => 'my-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const goneStore = () => stSet('koa_songs_gone', JSON.stringify(myGone));
const shaStore = () => stSet(SHAKEY, JSON.stringify(songSha));
let songsTimer = 0,
  songsTries = 0;
async function songsSync(again) {
  if (!cloud) {
    songsNote = '';
    return false;
  }
  if (songsBusy) {
    songsAgain = true;
    return false;
  }
  if (!IMP) return false;
  songsBusy = true;
  songsAgain = false;
  clearTimeout(songsTimer);
  const H = { Authorization: 'Bearer ' + cloud.token, Accept: 'application/vnd.github+json' },
    base = 'https://api.github.com/repos/' + cloud.repo,
    redraw = () => {
      if ($('arcade').classList.contains('on')) {
        if (renId) {
          const n = $('mineNote');
          if (n) n.textContent = songsNote;
        } else myDraw();
      }
    },
    api = (path, method, body) =>
      ghFetch(base + '/contents/' + path + (method ? '' : '?t=' + Date.now()), {
        method: method || 'GET',
        headers: H,
        body: body ? JSON.stringify(body) : undefined,
      }),
    getJson = async (path) => {
      const r = await api(path);
      if (r.status === 404) return null;
      if (!r.ok) throw new Error('GitHub answered ' + r.status);
      const j = await r.json();
      if (!j.content) throw new Error('a song file is too large to sync');
      let data = null;
      try {
        data = JSON.parse(b64d(j.content));
      } catch (e) {} /* a damaged file must not stop the other songs */
      return { sha: j.sha, data };
    },
    put = async (path, text, sha) => {
      const w = await api(
        path,
        'PUT',
        Object.assign({ message: 'Keys of Aether songs', content: b64e(text) }, sha ? { sha } : {}),
      );
      if (!w.ok)
        throw new Error(
          w.status === 409 || w.status === 422
            ? 'another device was saving at the same moment'
            : 'GitHub would not save a song (' + w.status + ')',
        );
      return (await w.json()).content.sha;
    },
    addGone = (ids) =>
      (Array.isArray(ids) ? ids : []).forEach((id) => {
        if (typeof id === 'string' && !myGone.includes(id)) myGone.push(id);
      });
  let bad = 0;
  try {
    const chk = await ghFetch(base, { headers: H });
    if (!chk.ok) throw new Error('GitHub answered ' + chk.status);
    if (!(await chk.json()).private) {
      songsNote = 'not synced: your save repo is public, so your songs stay on this device';
      songsBusy = false;
      redraw();
      return false;
    }
    const lr = await api('songs');
    let list = [];
    if (lr.status === 200)
      list = (await lr.json()).filter((f) => f.type === 'file' && /\.json$/.test(f.name));
    else if (lr.status !== 404) throw new Error('GitHub answered ' + lr.status);
    const remote = {},
      incoming = [],
      agreed = {}; /* what this device will have once the downloads are stored */
    list.forEach((f) => {
      remote[f.name.replace(/\.json$/, '')] = f.sha;
    });
    if (!list.length) {
      const old = await getJson('songs.json');
      if (old && old.data) {
        addGone(old.data.gone);
        const have = new Set(mySongs.map((x) => x.id));
        (old.data.songs || []).forEach((x) => {
          if (!have.has((x || {}).id) && songGood(x)) incoming.push(x);
        });
      }
    } /* the first version kept every song in one file */
    /* the removed list: also read again if this device has fewer than it once did (its own list was lost) */
    if (remote._gone && ((songSha._gone || {}).sha !== remote._gone || myGone.length < songSha._gone.n)) {
      const g = await getJson('songs/_gone.json');
      if (g && Array.isArray(g.data)) {
        addGone(g.data);
        agreed._gone = { sha: g.sha, n: g.data.length };
      }
    }
    for (const id of Object.keys(remote)) {
      if (id === '_gone') continue;
      if (myGone.includes(id)) {
        await api('songs/' + id + '.json', 'DELETE', { message: 'Keys of Aether songs', sha: remote[id] });
        delete remote[id];
        continue;
      }
      const known = songSha[id];
      /* the same copy as last time, and this device has it: nothing to fetch. An older one here than the one agreed
         on means the device refused to store the newer: fetch that, never send the old one back over it */
      if (
        known &&
        known.sha === remote[id] &&
        mySongs.some((x) => x.id === id && (x.m || 0) >= (known.m || 0))
      )
        continue;
      const f = await getJson('songs/' + id + '.json');
      if (!f) continue;
      if (!songGood(f.data) || f.data.id !== id) {
        bad++; /* not a song the game can open: never bring it in. If this device has a good copy, that is sent below */
        window.koaLog('songs', 'a song in the save repo could not be read');
        continue;
      }
      incoming.push(f.data);
      agreed[id] = { sha: f.sha, m: f.data.m || 0 };
    }
    if (!songsJoin(incoming)) throw new Error('this device would not store the songs');
    /* only now, with the songs really stored, note what both sides agree on */
    Object.assign(songSha, agreed);
    goneStore();
    shaStore();
    let pushed = 0;
    for (const x of mySongs.slice()) {
      const known = songSha[x.id],
        m = x.m || 0;
      if (myGone.includes(x.id) || !songGood(x)) continue;
      if (remote[x.id] && known && known.sha === remote[x.id] && known.m === m) continue;
      songsNote = 'sending ' + ++pushed + '…';
      redraw();
      const sha = await put('songs/' + x.id + '.json', JSON.stringify(x), remote[x.id]);
      songSha[x.id] = { sha, m }; /* the version that was sent, not one edited while it was on its way */
      shaStore();
    }
    if (myGone.length && (songSha._gone || {}).n !== myGone.length) {
      const L = myGone.slice().sort(),
        sha = await put('songs/_gone.json', JSON.stringify(L), remote._gone);
      songSha._gone = { sha, n: L.length };
    }
    Object.keys(songSha).forEach((id) => {
      if (id !== '_gone' && !mySongs.some((x) => x.id === id)) delete songSha[id];
    });
    shaStore();
    goneStore();
    const left = songsPend(),
      N = mySongs.length - left;
    songsNote =
      N +
      ' song' +
      (N === 1 ? '' : 's') +
      ' backed up in your private save repo' +
      (left ? ' · ' + left + ' waiting' : '') +
      (bad ? ' · ' + bad + ' damaged file' + (bad === 1 ? '' : 's') + ' there left alone' : '');
    songsBusy = false;
    songsTries = 0;
    redraw();
    if (songsAgain) return songsSync();
    return true;
  } catch (e) {
    shaStore();
    songsBusy = false;
    if (/same moment/.test(e.message) && !again) return songsSync(1);
    const left = songsPend();
    songsNote =
      'not synced yet (' +
      (/Failed to fetch|Load failed/.test(e.message) ? 'no connection to GitHub' : e.message) +
      '): ' +
      (left ? left + ' song' + (left === 1 ? '' : 's') + ' waiting, ' : '') +
      'still on this device';
    redraw();
    if (songsAgain || netTrouble(e.message))
      songsTimer = setTimeout(
        () => songsSync(),
        songsAgain ? 1000 : RETRY_S[Math.min(songsTries++, RETRY_S.length - 1)] * 1000,
      );
    return false;
  }
}
/* back online, or back in the game: send whatever is still waiting */
function songsNudge() {
  if (cloud && !songsBusy && songsPend()) songsSync();
}
window.addEventListener('online', () => {
  if (cloud) cloudSync();
  songsNudge();
});
const MYPRICE = [600, 1000, 1500, 2200, 3000];
function myLevel(s) {
  if (s._lv) return s._lv;
  const N = s.levels[2].notes,
    T = s.levels[2].tempo;
  if (!N.length) return (s._lv = 1);
  let black = 0,
    big = 0,
    wide = 0,
    rep = 0,
    tot = 0;
  const by = {};
  N.forEach((n) => {
    if ([1, 3, 6, 8, 10].indexOf(n.pitch % 12) >= 0) black++;
    const k = n.hand + n.start;
    (by[k] = by[k] || []).push(n.pitch);
  });
  const ks = Object.keys(by);
  ks.forEach((k) => {
    const c = by[k];
    if (c.length >= 4) big++;
    if (Math.max.apply(null, c) - Math.min.apply(null, c) > 12) wide++;
  });
  ['R', 'L'].forEach((h) => {
    const q = ks
      .filter((k) => k[0] === h)
      .map((k) => [+k.slice(1), by[k].slice().sort().join()])
      .sort((a, b) => a[0] - b[0]);
    for (let i = 0; i < q.length; i++) {
      tot++;
      for (let j = 1; j <= 4 && i - j >= 0; j++)
        if (q[i - j][1] === q[i][1]) {
          rep++;
          break;
        }
    }
  }); /* a pattern that keeps coming back is easier than its speed suggests */
  black /= N.length;
  const d =
    peak(s).b * (1 - (0.4 * rep) / tot) +
    (black > 0.5 ? 0.8 : black > 0.25 ? 0.4 : 0) +
    (big / ks.length > 0.05 ? 0.4 : 0) +
    (wide / ks.length > 0.02 ? 0.4 : 0) +
    (T >= 150 && T <= 260 ? 0.5 : 0);
  s._d = d;
  return (s._lv = d < 2.3 ? 1 : d < 3.1 ? 2 : d < 3.9 ? 3 : d < 4.8 ? 4 : 5);
}
const lvDots = (s) => {
    const lv = myLevel(s);
    return `<span title="difficulty" style="color:${UI.warn};letter-spacing:1px">${'●●●●●'.slice(0, lv)}<span style="opacity:.3">${'●●●●●'.slice(lv)}</span></span> ${['Gentle', 'Easy', 'Medium', 'Hard', 'Very hard'][lv - 1]}`;
  },
  myFirst = () => {
    const c = ARC.filter((s) => s.mine && myLocked(s) && tierOpen(s));
    c.forEach(myLevel);
    c.sort((a, b) => a._d - b._d);
    return c[0] ? myKey(c[0]) : '';
  };
const myTier = (s) => [0, 0, 1, 2, 3][myLevel(s) - 1],
  /* a built-in song sits where its difficulty puts it, but never in a later tier than it was given by hand, so no
     song he could already play gets locked */
  tierOf = (s) => (s.mine ? myTier(s) : Math.min(s.tier, myTier(s))),
  tierOpen = (s) => arcStars() >= TIERS[tierOf(s)].need,
  /* easiest first */
  byHard = (a, b) => myLevel(a) - myLevel(b) || a._d - b._d || (a.title < b.title ? -1 : 1);
const myKey = (s) =>
    s.slot ||
    'my:' +
      String(s.name || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim(),
  myGroup = (s) => {
    const k = myKey(s);
    return ARC.filter((x) => x.mine && myKey(x) === k);
  },
  myGLevel = (s) => Math.min.apply(null, myGroup(s).map(myLevel));
const myPrice = (s) => {
  const it = s.slot && SHOP.find((x) => x.id === s.slot);
  return it ? it.price : MYPRICE[myGLevel(s) - 1];
};
myLoad();
const myLocked = (s) => !!(s.mine && !(save.owned || {})[myKey(s)]);
