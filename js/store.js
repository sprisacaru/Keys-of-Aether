// Storage on this device: every write of his progress and songs goes through here, so a refused write is noticed and
// something that could not be read is never written over without a copy.
'use strict';
const DMGKEY =
    'koa_damaged_v1' /* [{ at, key, why, text }]: stored text the game could not read, kept as it was */,
  GOODKEY = 'koa_save_good_v1'; /* the last save that loaded properly, in case the next one does not */
const storeBad = {}, // key -> why its last write failed
  storeHeld = {}; // key -> { text, why }: unreadable and not copied yet, so it must not be written over
const storeLast = {}; // key -> the text this page last read or wrote there: anything else was written by another page
const storeUnread = {}; // key -> true: the browser would not read it when the game opened
const storeWarn = { note: '' }; // what to tell him about a save that had to be recovered
function storeRead(key) {
  try {
    return { text: localStorage.getItem(key) };
  } catch (e) {
    return { text: null, fail: (e && e.message) || 'the browser would not read it' };
  }
}
const damaged = () => {
  try {
    const L = JSON.parse(localStorage.getItem(DMGKEY) || '[]');
    return Array.isArray(L) ? L.filter((x) => x && typeof x.text === 'string') : [];
  } catch (e) {
    return [];
  }
};
/* keep unreadable text exactly as it was found; true once a copy is really stored */
function damageKeep(key, text, why) {
  const L = damaged();
  if (L.some((x) => x.key === key && x.text === text)) return true;
  L.push({ at: Date.now(), key, why, text });
  /* four at most: the oldest goes, but his song library only when nothing else is left to give up */
  while (L.length > 4) {
    const i = L.findIndex((x) => x.key !== 'koa_songs_v1');
    L.splice(i >= 0 && i < L.length - 1 ? i : 0, 1);
  }
  const out = JSON.stringify(L);
  try {
    localStorage.setItem(DMGKEY, out);
    return localStorage.getItem(DMGKEY) === out;
  } catch (e) {
    return false;
  }
}
/* the stored text under key cannot be used: copy it aside, or, if there is no room for a copy, refuse to write over it */
function damageFound(key, text, why) {
  window.koaLog('storage', key + ' could not be read: ' + why);
  if (!damageKeep(key, text, why)) storeHeld[key] = { text, why };
}
/* what another page of the game has stored under key since this one last looked, or null */
function storeForeign(key) {
  const t = storeRead(key).text;
  return t === null || storeLast[key] === undefined || t === storeLast[key] ? null : t;
}
/* No room: give up spare copies, one at a time, before refusing his progress. Only copies that can be made again or
   that a sync made by itself: never one kept for a reset, a restore or an undo. True if something was let go. */
function storeRoom() {
  try {
    if (localStorage.getItem(GOODKEY) !== null) {
      localStorage.removeItem(GOODKEY);
      return true;
    }
    const L = JSON.parse(localStorage.getItem('koa_save_before_sync') || '[]'),
      i = L.findIndex((x) => x && x.why === 'sync');
    if (i < 0) return false;
    L.splice(i, 1);
    localStorage.setItem('koa_save_before_sync', JSON.stringify(L));
    return true;
  } catch (e) {
    return false;
  }
}
/* write, then read it back. False, with a notice on screen, if the device did not keep it. */
function stSet(key, text) {
  const H = storeHeld[key];
  let why = '';
  if (storeUnread[key]) {
    /* it could not be read when the game opened: until it can be, nothing is written over it */
    const R = storeRead(key);
    if (R.fail) why = R.fail;
    else delete storeUnread[key];
  }
  if (H) {
    if (damageKeep(key, H.text, H.why)) delete storeHeld[key];
    else why = 'the old copy could not be read and there is no room to keep it';
  }
  if (!why)
    do {
      why = '';
      try {
        localStorage.setItem(key, text);
        if (localStorage.getItem(key) !== text) why = 'the device did not keep what was written';
      } catch (e) {
        why = (e && e.message) || 'the device refused';
      }
    } while (why && (key === KEY || key === 'koa_songs_v1') && storeRoom());
  if (why) {
    if (storeBad[key] !== why) window.koaLog('storage', key + ' was not stored: ' + why);
    storeBad[key] = why;
  } else {
    delete storeBad[key];
    storeLast[key] = text;
  }
  storeSay();
  return !why;
}
/* the notice: shown on every screen but the play screen until the write works or he closes the recovery note */
function storeSay() {
  const el = $('saveWarn');
  if (!el) return;
  const prog = storeBad[KEY],
    song = storeBad.koa_songs_v1,
    t =
      prog || song
        ? `<b>${prog && song ? 'Your progress and songs are' : prog ? 'Your progress is' : 'Your songs are'} not being saved on this device.</b> Its storage may be full or switched off. Keep the game open, make a backup now, then try again.`
        : storeWarn.note;
  el.innerHTML = t
    ? `<span>${t}</span><div class="swB">${prog || song ? '<button class="mBtn" data-sw="again">Try again</button>' : ''}<button class="mBtn gold" data-sw="backup">Backup</button>${prog || song ? '' : '<button class="mBtn" data-sw="ok">Close</button>'}</div>`
    : '';
  el.style.display = t ? 'flex' : 'none';
}
/* what is wrong with a save, or '' if it can be used. Missing fields are fine (older versions); wrong kinds are not. */
function saveCheck(s) {
  const obj = (x) => !!x && typeof x === 'object' && !Array.isArray(x),
    num = (x) => x === undefined || (typeof x === 'number' && isFinite(x) && x >= 0);
  if (!obj(s)) return 'it is not a save';
  if (!obj(s.stats)) return 'its skill points are missing';
  if (!num(s.xp) || !num(s.reps)) return 'its XP is not a number';
  if (!num(s.resetAt) || (s.resetAt || 0) > Date.now() + 864e5) return 'its reset date is wrong';
  for (const k of ['lessons', 'shrines', 'owned', 'streak'])
    if (s[k] !== undefined && !obj(s[k])) return 'the part called ' + k + ' is damaged';
  for (const k in s.lessons || {}) if (!obj(s.lessons[k])) return 'a Journey stop is damaged';
  if (s.arcade != null) {
    if (!obj(s.arcade) || !num(s.arcade.xp) || (s.arcade.songs !== undefined && !obj(s.arcade.songs)))
      return 'the Arcade records are damaged';
    for (const k in s.arcade.songs || {}) if (!obj(s.arcade.songs[k])) return 'an Arcade record is damaged';
  }
  if (s.warm != null && !obj(s.warm)) return 'the warm-up record is damaged';
  if (s.fav !== undefined && !obj(s.fav)) return 'the list of starred songs is damaged';
  for (const k in s.fav || {}) if (!obj(s.fav[k])) return 'the list of starred songs is damaged';
  return '';
}
/* keep what can still be used of a damaged save: the broken parts are left out, one by one, until the rest is sound */
function saveMend(s) {
  if (!s || typeof s !== 'object' || Array.isArray(s)) return null;
  const o = JSON.parse(JSON.stringify(s)),
    obj = (x) => !!x && typeof x === 'object' && !Array.isArray(x),
    dropBad = (m) => {
      for (const k in m) if (!obj(m[k])) delete m[k];
    };
  if (!obj(o.stats)) o.stats = {};
  for (const k of [
    'xp',
    'reps',
    'resetAt',
    'lessons',
    'shrines',
    'owned',
    'streak',
    'arcade',
    'warm',
    'fav',
  ]) {
    if (saveCheck({ stats: {}, [k]: o[k] }) === '') continue;
    if (k === 'lessons' && obj(o.lessons)) dropBad(o.lessons);
    else if (k === 'fav' && obj(o.fav)) dropBad(o.fav);
    else if (k === 'arcade' && obj(o.arcade) && obj(o.arcade.songs)) {
      dropBad(o.arcade.songs);
      if (saveCheck({ stats: {}, arcade: o.arcade })) o.arcade.xp = 0;
    } else delete o[k];
  }
  return saveCheck(o) ? null : o;
}
