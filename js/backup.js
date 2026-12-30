// The full backup: one text with everything that is his (progress, imported songs with his corrections, choices),
// checked when it is made and again before it is restored. The cloud-save token is never in it.
'use strict';
const BK_V = 1,
  BK_BEFORE =
    'koa_before_restore_v1' /* [{ at, was }]: everything as it was just before a restore, two at most */,
  BK_AT = 'koa_backup_at',
  /* small settings that belong to this device, kept as the text they are stored as */
  BK_DEVICE = ['koa_keylag_v1', 'koa_sndlag_v1', FXKEY, HF_KEY, ST_KEY],
  /* older copies the game keeps; restored only where this device has none of its own */
  BK_COPIES = ['koa_save_before_reset', SNAPKEY, DMGKEY];
/* a short fingerprint of the contents, to notice a text that was cut off or changed on the way */
function bkSum(str) {
  let a = 0xdeadbeef,
    b = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
const bkCopy = (x) => JSON.parse(JSON.stringify(x));
function bkCounts(s, songs) {
  const A = (s.arcade || {}).songs || {};
  return {
    xp: (s.xp || 0) + ((s.arcade || {}).xp || 0),
    stops: Object.values(s.lessons || {}).filter((r) => r.stars > 0).length,
    lessons: Object.keys(s.shrines || {}).length,
    records: Object.values(A).reduce((t, r) => t + Object.keys(r).length, 0),
    songs: songs.length,
    notes: songs.reduce((t, x) => t + (x.n || []).length, 0),
  };
}
/* { text, counts } of a backup of everything on this device now; throws if it would not be complete */
function bkMake() {
  const data = { save: bkCopy(save), songs: bkCopy(mySongs), gone: myGone.slice(), device: {}, copies: {} };
  BK_DEVICE.forEach((k) => {
    const t = storeRead(k).text;
    if (t !== null) data.device[k] = t;
  });
  BK_COPIES.forEach((k) => {
    const t = storeRead(k).text;
    if (t !== null) data.copies[k] = t;
  });
  const counts = bkCounts(data.save, data.songs),
    text = JSON.stringify({
      app: 'keys-of-aether',
      kind: 'full-backup',
      v: BK_V,
      at: new Date().toISOString(),
      counts,
      sum: bkSum(saveText(data)),
      data,
    });
  if (cloud && cloud.token && text.includes(cloud.token))
    throw new Error('it would have contained your GitHub token');
  const B = bkRead(text);
  if (B.err || saveText(B.data) !== saveText(data)) throw new Error(B.err || 'it did not read back the same');
  return { text, counts };
}
/* What a pasted or chosen text holds: { kind: 'full' | 'save', data, at, counts } or { err }. Also reads the older
   "Backup save" text, which is the save alone. Changes nothing. */
function bkRead(text) {
  let o;
  try {
    o = JSON.parse(
      String(text)
        .replace(/^\uFEFF/, '')
        .trim(),
    );
  } catch (e) {
    return {
      err: String(text).trim()
        ? 'This is not a complete backup: the text is cut short or changed.'
        : 'Choose a file or paste a backup first.',
    };
  }
  if (o && o.stats && !o.kind) {
    const why = saveCheck(o);
    return why
      ? { err: 'This save is damaged: ' + why + '.' }
      : {
          kind: 'save',
          at: '',
          data: { save: o, songs: [], gone: [], device: {}, copies: {} },
          counts: bkCounts(o, []),
        };
  }
  if (!o || o.app !== 'keys-of-aether' || o.kind !== 'full-backup' || !o.data)
    return { err: 'This is not a Keys of Aether backup.' };
  if (o.v > BK_V)
    return { err: 'This backup was made by a newer version of the game. Update the game first.' };
  const D = o.data;
  if (bkSum(saveText(D)) !== o.sum)
    return { err: 'This backup was changed or damaged on the way: its contents do not match its own check.' };
  const why = saveCheck(D.save);
  if (why) return { err: 'The save in this backup is damaged: ' + why + '.' };
  if (!Array.isArray(D.songs) || !Array.isArray(D.gone))
    return { err: 'The song list in this backup is damaged.' };
  const counts = bkCounts(D.save, D.songs);
  if (saveText(counts) !== saveText(o.counts))
    return { err: 'This backup does not hold what it says it holds.' };
  return { kind: 'full', at: o.at, data: D, counts };
}
const BK_KEEP = 14 * 864e5; /* the copies are as big as his library: they go after two weeks */
/* the copies kept before a restore, oldest first (it was a single one before 29 Dec 2026) */
function bkBefores() {
  let L = null;
  try {
    L = JSON.parse(storeRead(BK_BEFORE).text);
  } catch (e) {}
  return (Array.isArray(L) ? L : [L]).filter((o) => o && o.was && o.was[KEY] && Date.now() - o.at < BK_KEEP);
}
/* keep `was` beside the fullest of the copies already there, so restoring twice never writes over the real state */
function bkBeforeKeep(was, L) {
  const size = (o) => Object.values(o.was).join('').length,
    best = L.slice().sort((a, b) => size(b) - size(a))[0],
    ok = stSet(BK_BEFORE, JSON.stringify((best ? [best] : []).concat({ at: Date.now(), was })));
  if (!ok) {
    delete storeBad[BK_BEFORE];
    storeSay();
  }
  return ok;
}
/* nothing here worth keeping: a device that has never been played on */
const bkEmpty = () =>
  !mySongs.length &&
  !bkCounts(save, []).xp &&
  !Object.keys(save.lessons).length &&
  !Object.keys(save.shrines).length;
/* Restore. mode 'add': the best of what is here and what is in the backup, nothing lowered, no song removed.
   mode 'replace': exactly the backup. Everything as it was is kept first; every write is read back; if one fails,
   it is all put back. Returns '' or what went wrong. */
function bkApply(B, mode) {
  const was = {
      [KEY]: JSON.stringify(save),
      [MYKEY]: JSON.stringify(mySongs),
      koa_songs_gone: JSON.stringify(myGone),
    },
    empty = bkEmpty(),
    gone = new Set(myGone),
    full = B.kind === 'full',
    s = bkCopy(B.data.save);
  if (!empty && !bkBeforeKeep(was, bkBefores())) {
    return 'There is no room on this device to keep a copy of what is here now, so nothing was changed. Save a backup file first, then free some space.';
  }
  /* the songs. One he removed on this device since the backup is brought back under a new number, or the next sync
     would remove it again; its scores come along. */
  const songs = mode === 'add' || !full ? mySongs.slice() : [];
  bkCopy(B.data.songs).forEach((x) => {
    if (gone.has(x.id)) {
      if (songs.some((y) => songSame(x, y))) return;
      const id = songId(),
        A = (s.arcade || {}).songs || {};
      if (A[x.id]) A[id] = bkCopy(A[x.id]);
      x.id = id;
    }
    const i = songs.findIndex((y) => y.id === x.id);
    if (i < 0) songs.push(x);
    else if ((x.m || 0) > (songs[i].m || 0)) songs[i] = x;
  });
  /* an older reset must not undo the restore at the next sync */
  const resetAt = Math.max(save.resetAt || 0, s.resetAt || 0),
    mine = bkCopy(save);
  if (resetAt) s.resetAt = mine.resetAt = resetAt;
  const next = mode === 'add' && !empty ? mergeSaves(mine, s) : Object.assign(blank(), s),
    goneNext = [...new Set(myGone.concat(B.data.gone))].filter((id) => !songs.some((x) => x.id === id)),
    want = {
      [MYKEY]: JSON.stringify(songs),
      koa_songs_gone: JSON.stringify(goneNext),
      [KEY]: JSON.stringify(next),
    };
  const wrote = [];
  for (const k in want)
    if (stSet(k, want[k])) wrote.push(k);
    else {
      wrote.forEach((j) => stSet(j, was[j]));
      return 'This device would not store the restored data, so everything was put back as it was.';
    }
  bkTake(want);
  if (full && (empty || mode === 'replace')) bkDevice(B.data.device);
  if (full)
    BK_COPIES.forEach((k) => {
      if (storeRead(k).text === null && typeof B.data.copies[k] === 'string')
        try {
          localStorage.setItem(k, B.data.copies[k]);
        } catch (e) {}
    });
  return '';
}
/* what was just stored becomes the game's own state, and goes to the cloud if that is on */
function bkTake(t) {
  save = JSON.parse(t[KEY]);
  mySongs = JSON.parse(t[MYKEY]);
  myGone = JSON.parse(t.koa_songs_gone);
  storeWarn.note = '';
  storeSay();
  myLoad();
  palUse(arcSave().theme);
  persist();
  if (cloud) songsSync();
}
function bkDevice(D) {
  if (D[FXKEY]) fxSet(D[FXKEY]);
  if (D.koa_sndlag_v1 != null) sndLagSet(+D.koa_sndlag_v1 || 0);
  try {
    const k = JSON.parse(D.koa_keylag_v1 || 'null');
    if (k && typeof k.ms === 'number' && Array.isArray(k.runs)) {
      Object.assign(keyLag, k);
      keyLagSave();
    }
    if (D[HF_KEY]) localStorage.setItem(HF_KEY, D[HF_KEY]);
  } catch (e) {}
}
/* undo a restore (the last one, or the one whose copy was made at `at`): what is here now is kept in its place, so
   this can be undone too */
function bkUndo(at) {
  const L = bkBefores(),
    o = at ? L.find((x) => x.at === at) : L[L.length - 1];
  if (!o) return false;
  const now = {
      [KEY]: JSON.stringify(save),
      [MYKEY]: JSON.stringify(mySongs),
      koa_songs_gone: JSON.stringify(myGone),
    },
    s = JSON.parse(o.was[KEY]);
  if (saveCheck(s)) return false;
  s.resetAt = resetNow(); /* he chose this: it wins over what the cloud picked up from the restore */
  const want = Object.assign({}, o.was, { [KEY]: JSON.stringify(s) });
  if (
    !bkBeforeKeep(
      now,
      L.filter((x) => x !== o),
    )
  )
    return false;
  for (const k in want)
    if (!stSet(k, want[k])) {
      for (const j in now) stSet(j, now[j]);
      return false;
    }
  bkTake(want);
  return true;
}

// ---------------- The Backup part of Settings ----------------
let bkIn = null; /* the backup that has been checked and is waiting for his answer */
const bkWhen = (t) =>
    new Date(t).toLocaleString([], { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }),
  bkLine = (c) =>
    `${c.xp.toLocaleString()} XP · ${c.stops} stop${c.stops === 1 ? '' : 's'} cleared · ${c.lessons} lesson part${c.lessons === 1 ? '' : 's'} · ${c.records} Arcade record${c.records === 1 ? '' : 's'} · ${c.songs} of your own songs (${c.notes.toLocaleString()} notes)`,
  bkSay = (t, good) => {
    $('bkMsg').textContent = t;
    $('bkMsg').className = 'small ' + (good ? 'bkGood' : 'bkBad');
  };
function bkRender() {
  let at = 0;
  try {
    at = +localStorage.getItem(BK_AT) || 0;
  } catch (e) {}
  $('bkHas').textContent =
    'On this device now: ' +
    bkLine(bkCounts(save, mySongs)) +
    '. ' +
    (at ? 'Last backup made here: ' + bkWhen(at) + '.' : 'No backup has been made here yet.');
  let old = null;
  try {
    old = localStorage.getItem('koa_save_before_reset');
  } catch (e) {}
  $('btnUndoReset').style.display = old ? '' : 'none';
  try {
    const s = JSON.parse(old);
    $('btnUndoReset').textContent =
      'Bring back the save from before a reset (' +
      ((s.xp || 0) + ((s.arcade || {}).xp || 0)).toLocaleString() +
      ' XP)';
  } catch (e) {}
  const snap = syncSnaps().pop(),
    us = $('btnUndoSync');
  us.style.display = snap ? '' : 'none';
  if (snap)
    us.textContent =
      snap.why === 'undo'
        ? 'Put back the save I just replaced (' + bkWhen(snap.at) + ')'
        : snap.why === 'reset'
          ? 'Bring back the save from before a reset (' + bkWhen(snap.at) + ')'
          : 'Bring back the save from before the last cloud sync that changed it (' + bkWhen(snap.at) + ')';
  const B = bkBefores(),
    bkName = (o) => {
      let n = '';
      try {
        n = bkCounts(JSON.parse(o.was[KEY]), JSON.parse(o.was[MYKEY]));
        n = ': ' + n.xp.toLocaleString() + ' XP, ' + n.songs + ' song' + (n.songs === 1 ? '' : 's');
      } catch (e) {}
      return ' (' + bkWhen(o.at) + n + ')';
    };
  $('btnUndoRestore').style.display = B.length ? '' : 'none';
  if (B.length) $('btnUndoRestore').textContent = 'Undo the last restore' + bkName(B[B.length - 1]);
  $('btnUndoRestore2').style.display = B.length > 1 ? '' : 'none';
  if (B.length > 1) $('btnUndoRestore2').textContent = 'Go back to before an earlier restore' + bkName(B[0]);
  const D = damaged();
  $('btnDamaged').style.display = D.length ? '' : 'none';
  $('btnDamaged').textContent = 'Copy the unreadable data that was put aside (' + D.length + ')';
}
function bkOpen() {
  $('backupBox').style.display = 'block';
  bkIn = null;
  $('bkFound').innerHTML = '';
  $('bkMsg').textContent = '';
  $('saveText').value = '';
  bkRender();
}
$('btnBackup').onclick = () => {
  if ($('backupBox').style.display === 'none') bkOpen();
  else $('backupBox').style.display = 'none';
};
$('saveWarn').onclick = (e) => {
  const b = e.target.closest('[data-sw]');
  if (!b) return;
  if (b.dataset.sw === 'again') {
    if (storeBad[MYKEY]) myStore();
    persist();
    if (!Object.keys(storeBad).length) toast('Saved on this device again.');
  } else if (b.dataset.sw === 'backup') {
    openSettings('title');
    bkOpen();
    $('backupBox').scrollIntoView({ block: 'center' });
  } else {
    storeWarn.note = '';
    storeSay();
  }
};
function bkTry(use) {
  let B;
  try {
    B = bkMake();
  } catch (e) {
    return bkSay('The backup was not made: ' + e.message + '.');
  }
  use(B);
}
const bkMade = () => {
  try {
    localStorage.setItem(BK_AT, String(Date.now()));
  } catch (e) {}
  bkRender();
};
async function copyText(t) {
  try {
    await navigator.clipboard.writeText(t);
    return true;
  } catch (e) {
    $('saveText').value = t;
    $('saveText').focus();
    $('saveText').select();
    return false;
  }
}
$('btnFile').onclick = () =>
  bkTry(async (B) => {
    const name = 'keys-of-aether-backup-' + new Date().toLocaleDateString('en-CA') + '.json',
      f = new File([B.text], name, { type: 'application/json' }),
      said = 'Checked and complete: ' + bkLine(B.counts) + '. ';
    try {
      if (navigator.canShare && navigator.canShare({ files: [f] }) && navigator.maxTouchPoints > 0) {
        await navigator.share({ files: [f], title: name });
        bkMade();
        return bkSay(said + 'Make sure you can see the file where you put it.', true);
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return bkSay('Not saved: you closed the share window.');
    }
    const a = document.createElement('a'),
      u = URL.createObjectURL(f);
    a.href = u;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 60000);
    /* nothing tells the page whether a download arrived, so he does */
    bkIn = null;
    $('bkFound').innerHTML =
      '<p class="small">Can you see the file where your downloads go? It is only noted as a backup once you say so.</p><div class="rowb"><button class="mBtn prim" data-bk="here">Yes, it is there</button></div>';
    bkSay(said + 'If no file called ' + name + ' appears, use Copy as text and paste it into a note.', true);
  });
$('btnCopy').onclick = () =>
  bkTry(async (B) => {
    const ok = await copyText(B.text);
    if (ok) bkMade();
    bkSay(
      'Checked and complete: ' +
        bkLine(B.counts) +
        (ok
          ? '. Copied: now paste it into a note and check that it is there.'
          : '. This device would not copy it by itself: the text below is selected, so choose Copy.'),
      true,
    );
  });
$('btnPick').onclick = () => {
  $('bkFileIn').value = '';
  $('bkFileIn').click();
};
$('bkFileIn').onchange = async (e) => {
  const f = e.target.files && e.target.files[0];
  if (!f) return;
  try {
    bkLook(new TextDecoder().decode(await readFile(f)));
  } catch (x) {
    bkSay('That file could not be opened.');
  }
};
$('btnRestore').onclick = () => bkLook($('saveText').value);
/* show what is in the backup beside what is here, and only then offer to restore it */
function bkLook(text) {
  const B = bkRead(text),
    el = $('bkFound');
  bkIn = null;
  el.innerHTML = '';
  if (B.err) return bkSay(B.err + ' Nothing was changed.');
  bkIn = B;
  bkSay('');
  const a = bkCounts(save, mySongs),
    b = B.counts,
    row = (t, k) =>
      `<tr><td>${t}</td><td>${a[k].toLocaleString()}</td><td>${b[k].toLocaleString()}</td></tr>`,
    empty = bkEmpty();
  el.innerHTML =
    `<table class="bkT"><tr><th></th><th>Here now</th><th>In the backup${B.at ? ' (' + hesc(bkWhen(B.at)) + ')' : ''}</th></tr>` +
    row('XP earned', 'xp') +
    row('Stops cleared', 'stops') +
    row('Lesson parts', 'lessons') +
    row('Arcade records', 'records') +
    (B.kind === 'full' ? row('Your own songs', 'songs') + row('Notes in them', 'notes') : '') +
    '</table>' +
    (B.kind === 'save'
      ? '<p class="small">This is an older backup: progress only. Your own songs were never in it, and the ones on this device stay.</p>'
      : '') +
    `<div class="rowb"><button class="mBtn prim" data-bk="add">${empty ? 'Restore it' : 'Add it to what is here'}</button>${empty ? '' : '<button class="mBtn" data-bk="replace">Replace what is here</button>'}</div>` +
    (empty
      ? ''
      : '<p class="small">Add keeps the better of the two for every record and removes nothing. Replace makes this device exactly like the backup; with cloud save on, the next sync still brings back anything better from your cloud. Either way, what is here now is kept, and you can undo it below.</p>');
}
$('bkFound').onclick = (e) => {
  const b = e.target.closest('[data-bk]');
  if (b && b.dataset.bk === 'here') {
    bkMade();
    $('bkFound').innerHTML = '';
    return bkSay('Noted as your last backup.', true);
  }
  if (!b || !bkIn) return;
  const err = bkApply(bkIn, b.dataset.bk);
  bkIn = null;
  $('bkFound').innerHTML = '';
  $('saveText').value = '';
  renderSettings();
  bkRender();
  bkSay(err || 'Restored. This device now has ' + bkLine(bkCounts(save, mySongs)) + '.', !err);
};
function bkUndoTap(at) {
  const ok = bkUndo(at);
  renderSettings();
  bkRender();
  bkSay(ok ? 'Put back as it was before.' : 'That did not work, and nothing was changed.', ok);
}
$('btnUndoRestore').onclick = () => bkUndoTap();
$('btnUndoRestore2').onclick = () => bkUndoTap((bkBefores()[0] || {}).at);
$('btnUndoSync').onclick = () => {
  if (!syncUndo()) return;
  $('backupBox').style.display = 'none';
  renderSettings();
};
$('btnUndoReset').onclick = () => {
  let s = null;
  try {
    s = JSON.parse(localStorage.getItem('koa_save_before_reset'));
  } catch (e) {}
  if (!s || saveCheck(s)) return bkSay('That copy could not be read. Nothing was changed.');
  if (!syncSnapKeep(JSON.stringify(save), 'undo'))
    return bkSay('No room to keep a copy of what is here now. Nothing was changed.');
  save = Object.assign(blank(), s, { resetAt: resetNow() });
  persist();
  if (cloud) cloudSync();
  $('backupBox').style.display = 'none';
  renderSettings();
};
$('btnDamaged').onclick = async () => {
  const ok = await copyText(JSON.stringify(damaged()));
  bkSay(
    ok
      ? 'Copied. Paste it into a note: parts of it may still be saved by hand.'
      : 'The text below is selected: choose Copy.',
    true,
  );
};
storeSay();
/* let copies older than two weeks go */
try {
  if (localStorage.getItem(BK_BEFORE) !== null) {
    const L = bkBefores();
    if (!L.length) localStorage.removeItem(BK_BEFORE);
    else if (JSON.stringify(L) !== localStorage.getItem(BK_BEFORE))
      localStorage.setItem(BK_BEFORE, JSON.stringify(L));
  }
} catch (e) {}
