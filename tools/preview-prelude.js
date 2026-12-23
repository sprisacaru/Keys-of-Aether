// Preview wall. tools/preview.py puts this at the very top of the preview bundle, before any game code.
// The preview lives on the same site as the live game, so the browser would hand it the same storage.
// This file makes sure the preview can read the real save and songs but can never change them:
//   - every write and removal goes to its own keys (prefix below), never to the real ones;
//   - a read falls through to the real key only until the preview has written its own copy;
//   - the cloud-save settings and sync state are never read, so cloud save is off, and every
//     request to GitHub is refused here as well, whatever the game tries;
//   - very large values (a big song library) are kept in memory for the visit only, so the preview
//     cannot fill the device's storage and make the live game's own saving fail;
//   - a new preview build starts again from the real save.
// The game code itself is unchanged. tools/tests/t68.py checks all of this.
(function () {
  'use strict';
  var BUILD = '__KOA_PREVIEW_BUILD__',
    LABEL = '__KOA_PREVIEW_LABEL__';
  var P = '__KOA_PREVIEW_PREFIX__',
    TOMB = '\u0000koa_pv_removed',
    BIG = 300000;
  var NEVER = { koa_cloud_v1: 1, koa_songs_sha: 1 };
  // spare copies of a save that is itself only a copy: kept for the visit, so that two previews on one
  // address do not take the room the live game needs
  var VISIT = { koa_save_good_v1: 1, koa_before_restore_v1: 1, koa_save_before_sync: 1 };
  // If the wall cannot be put up, or does not hold when tried, nothing after this script may run:
  // the rest of the page is turned into inert text, so the game never starts against the real save.
  function refuse(why) {
    window.KOA_PREVIEW_BLOCKED = why;
    try {
      if (document.body) document.body.innerHTML = ''; // the page's markup comes before this script: take it away
    } catch (e) {}
    try {
      document.write(
        '<div style="position:fixed;left:0;top:0;right:0;bottom:0;background:#12082a;color:#fff;font:16px/1.5 system-ui,sans-serif">' +
          '<div style="max-width:520px;margin:18vh auto;padding:0 20px;text-align:center">' +
          '<h1 style="color:#ffd23f;font-size:22px">Preview not started</h1>' +
          '<p>This browser would not let the preview be walled off from your real save, so it did not start. ' +
          'Nothing was changed. Your game is safe at its usual address.</p>' +
          '<p style="opacity:.6;font-size:12px">' +
          String(why).replace(/[<&]/g, ' ') +
          '</p></div></div><plaintext style="display:none">',
      );
    } catch (e) {}
    throw new Error('Preview refused to start: ' + why);
  }
  var SP = Storage.prototype,
    rGet = SP.getItem,
    rSet = SP.setItem,
    rDel = SP.removeItem,
    rKey = SP.key;
  var ls = window.localStorage,
    mem = {},
    cleared = false;
  function mine() {
    var out = [],
      i,
      k;
    for (i = 0; i < ls.length; i++) {
      k = rKey.call(ls, i);
      if (k && k.indexOf(P) === 0) out.push(k);
    }
    return out;
  }
  function wipe() {
    mine().forEach(function (k) {
      rDel.call(ls, k);
    });
    mem = {};
  }
  try {
    if (rGet.call(ls, P + '#build') !== BUILD) {
      wipe();
      rSet.call(ls, P + '#build', BUILD);
    }
  } catch (e) {}
  try {
    cleared = rGet.call(ls, P + '#cleared') === '1';
  } catch (e) {}
  var pGet = function (k) {
    k = String(k);
    if (this !== ls) return rGet.call(this, P + k);
    if (Object.prototype.hasOwnProperty.call(mem, k)) return mem[k];
    var v = rGet.call(ls, P + k);
    if (v !== null) return v === TOMB ? null : v;
    if (cleared || NEVER[k]) return null;
    return rGet.call(ls, k);
  };
  var pSet = function (k, v) {
    k = String(k);
    v = String(v);
    if (this !== ls) return rSet.call(this, P + k, v);
    if (v.length > BIG || VISIT[k]) {
      mem[k] = v;
      try {
        rDel.call(ls, P + k);
      } catch (e) {}
      return;
    }
    delete mem[k];
    try {
      rSet.call(ls, P + k, v);
    } catch (e) {
      mem[k] = v;
    }
  };
  var pDel = function (k) {
    k = String(k);
    if (this !== ls) return rDel.call(this, P + k);
    delete mem[k];
    try {
      rSet.call(ls, P + k, TOMB);
    } catch (e) {
      mem[k] = null;
    }
  };
  var pClear = function () {
    if (this !== ls) return;
    wipe();
    cleared = true;
    try {
      rSet.call(ls, P + '#build', BUILD);
      rSet.call(ls, P + '#cleared', '1');
    } catch (e) {}
  };

  try {
    SP.getItem = pGet;
    SP.setItem = pSet;
    SP.removeItem = pDel;
    SP.clear = pClear;
  } catch (e) {
    refuse('storage calls are locked: ' + (e && e.message));
  }

  // Try the wall before trusting it: a write through the page's own storage call must land under the
  // preview's prefix and nowhere else.
  (function () {
    var C = 'koa_wall_check',
      v = String(Date.now()),
      bad = '';
    try {
      window.localStorage.setItem(C, v);
      if (rGet.call(ls, C) !== null) bad = 'a write reached the real storage';
      else if (rGet.call(ls, P + C) !== v) bad = 'a write did not reach the preview storage';
      else if (window.localStorage.getItem(C) !== v) bad = 'a read did not come from the preview storage';
      else {
        window.localStorage.removeItem(C);
        if (window.localStorage.getItem(C) !== null) bad = 'a removal did not take';
      }
    } catch (e) {
      bad = 'storage check failed: ' + (e && e.message);
    }
    try {
      rDel.call(ls, C);
      rDel.call(ls, P + C);
    } catch (e) {}
    if (bad) refuse(bad);
  })();

  // No cloud save from the preview, whatever the game asks for.
  function isGitHub(u) {
    return /(^|\/\/|\.)github(usercontent)?\.com(\/|:|$)/i.test(String(u && u.url ? u.url : u));
  }
  var rFetch = window.fetch;
  if (rFetch)
    window.fetch = function (u) {
      if (isGitHub(u)) return Promise.reject(new Error('Cloud save is switched off in the preview'));
      return rFetch.apply(this, arguments);
    };
  var rOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (m, u) {
    if (isGitHub(u)) throw new Error('Cloud save is switched off in the preview');
    return rOpen.apply(this, arguments);
  };

  window.KOA_PREVIEW = { build: BUILD, label: LABEL, prefix: P };

  // The mark: a banner on the menu, a small tag everywhere else. It never takes a tap.
  function mark() {
    var d = document.createElement('div');
    d.id = 'koaPreviewMark';
    d.style.cssText =
      'position:fixed;z-index:99999;pointer-events:none;font:700 12px/1.3 system-ui,sans-serif;color:#1a1033;background:#ffd23f;text-align:center;box-shadow:0 2px 10px rgba(0,0,0,.5)';
    document.body.appendChild(d);
    function show() {
      var t = document.getElementById('title'),
        menu = !!(t && /\bon\b/.test(t.className));
      if (d.getAttribute('data-menu') === String(menu)) return;
      d.setAttribute('data-menu', String(menu));
      if (menu) {
        d.style.left = '0';
        d.style.right = '0';
        d.style.top = '0';
        d.style.bottom = 'auto';
        d.style.padding = '8px 12px';
        d.style.borderRadius = '0';
        d.style.fontSize = '14px';
        d.style.opacity = '1';
        d.textContent =
          'PREVIEW · ' +
          LABEL +
          ' · a copy of your progress. Nothing here changes your real save or songs. Cloud save is off.';
      } else {
        d.style.left = 'auto';
        d.style.right = '4px';
        d.style.top = 'auto';
        d.style.bottom = '4px';
        d.style.padding = '2px 7px';
        d.style.borderRadius = '8px';
        d.style.fontSize = '10px';
        d.style.opacity = '.8';
        d.textContent = 'PREVIEW';
      }
    }
    show();
    setInterval(show, 400);
  }
  if (document.body) mark();
  else document.addEventListener('DOMContentLoaded', mark);
})();
