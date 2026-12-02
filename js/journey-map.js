// Journey: loading the pieces, the map (a glowing path over the valley picture), and Settings.
'use strict';
// ---------------- Lessons ----------------
let index = null;
const lessons = {};
async function loadLessons() {
  if (window.KOA_BUNDLE) {
    index = window.KOA_BUNDLE.index;
    Object.assign(lessons, window.KOA_BUNDLE.lessons);
    $('btnTest').style.display = 'none';
    return;
  }
  index = await (await fetch('lessons/index.json')).json();
  await Promise.all(
    index.regions
      .flatMap((r) => r.lessons)
      .map(async (id) => {
        lessons[id] = await (await fetch('lessons/' + id + '.json')).json();
      }),
  );
}
const order = () => index.regions.flatMap((r) => r.lessons);
const rec = (id) => save.lessons[id] || {};
const starsOf = (id) => rec(id).stars || 0;
const bossId = () => order().find((id) => lessons[id].boss);
const unlocked = (id) => {
  const l = lessons[id],
    o = order(),
    i = o.indexOf(id),
    bossDown = starsOf(bossId()) >= 1;
  if (l.boss) return true;
  if (l.heroic) return bossDown;
  return i === 0 || bossDown || starsOf(o[i - 1]) >= 1;
};
const frontier = () => {
  const o = order();
  return (
    o.find((id) => unlocked(id) && starsOf(id) < 1 && !lessons[id].boss) ||
    o.find((id) => starsOf(id) < 1) ||
    o[o.length - 1]
  );
};

// ---------------- The Journey map ----------------
/* Copied from design/screens/journey.html: a glowing path over Stefan's valley picture, with done, current
   and locked stops, the region's progress, the current stop's card and the next stop's card. The path's
   points are the design's, in its 1112 by 834 frame; the stops are spread along it whatever their number. */
const MAP_PTS = [
  [470, 735],
  [535, 705],
  [592, 668],
  [640, 628],
  [688, 588],
  [740, 550],
  [796, 514],
  [846, 474],
  [884, 432],
  [912, 390],
  [936, 348],
  [958, 306],
  [978, 266],
];
function mapPoint(i, n) {
  const t = n > 1 ? (i * (MAP_PTS.length - 1)) / (n - 1) : 0,
    a = Math.floor(t),
    b = Math.min(MAP_PTS.length - 1, a + 1),
    f = t - a;
  return [
    MAP_PTS[a][0] + (MAP_PTS[b][0] - MAP_PTS[a][0]) * f,
    MAP_PTS[a][1] + (MAP_PTS[b][1] - MAP_PTS[a][1]) * f,
  ];
}
const CHECK_SVG =
    '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#04050c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7.5l2.8 2.8L11 4.5"/></svg>',
  LOCK_SVG =
    '<svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#aab2d6" stroke-width="1.4"><rect x="2.5" y="5.5" width="7" height="5" rx="1"/><path d="M4 5.5V4a2 2 0 014 0v1.5"/></svg>',
  stopName = (L) => String(L.title || '').replace(/^(BOSS|HEROIC|SONG) · /, ''),
  xpChip = () => {
    const rk = arcRank();
    return `<span class="xp">${wallet().toLocaleString()} XP</span><span class="sep">·</span>${rk[1]}<span class="sep">·</span>${arcStars()} ★`;
  };
function renderMap() {
  const o = order(),
    n = o.length,
    cur = frontier(),
    ci = o.indexOf(cur),
    L = lessons[cur],
    doneN = o.filter((id) => starsOf(id) >= 1).length,
    all = doneN >= n,
    P = o.map((_, i) => mapPoint(i, n)),
    line = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(0) + ' ' + p[1].toFixed(0)).join(' '),
    lit = line(P.slice(0, ci + 1));
  $('mapXp').innerHTML = xpChip();
  $('mapRegion').textContent = 'Region ' + index.regions[0].id + ' · ' + index.regions[0].name;
  $('mapProgN').textContent = doneN;
  $('mapProgOf').textContent = 'of ' + n + ' stops';
  $('mapProgBar').style.width = Math.round((100 * doneN) / n) + '%';
  $('sceneWrap').innerHTML =
    `<svg id="scene" aria-hidden="true" viewBox="0 0 1112 834" preserveAspectRatio="none"><path d="${line(P)}" fill="none" stroke="rgba(160,170,230,0.35)" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round" vector-effect="non-scaling-stroke"/>` +
    (ci > 0
      ? `<path d="${lit}" fill="none" stroke="#9a6bff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" opacity="0.35" vector-effect="non-scaling-stroke"/><path d="${lit}" fill="none" stroke="#35d7ff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`
      : '') +
    '</svg>' +
    o
      .map((id, i) => {
        const st = starsOf(id),
          open = unlocked(id),
          kind = st >= 1 ? 'done' : id === cur ? 'cur' : open ? 'open' : 'lock',
          size = kind === 'cur' ? 56 : Math.round(46 - (19 * i) / Math.max(1, n - 1));
        return `<button class="mStop nodeG ${kind}" data-id="${id}" ${open ? '' : 'disabled'} aria-label="Stop ${i + 1}: ${hesc(stopName(lessons[id]))}${st ? ', ' + st + ' of 3 stars' : ''}" title="${hesc(stopName(lessons[id]))}${st ? ' ' + '★'.repeat(st) : ''}" style="left:${(P[i][0] / 11.12).toFixed(2)}%;top:${(P[i][1] / 8.34).toFixed(2)}%;width:${size}px;height:${size}px">${kind === 'done' ? CHECK_SVG : kind === 'lock' ? LOCK_SVG : `<span>${i + 1}</span>`}</button>`;
      })
      .join('');
  document.querySelectorAll('#sceneWrap .mStop').forEach((b) => {
    b.onclick = () => {
      if (unlocked(b.dataset.id)) openIntro(b.dataset.id);
    };
  });
  {
    const S = stepState(cur),
      r = rec(cur);
    $('mapCurLab').textContent = all
      ? 'Region complete · stop ' + (ci + 1)
      : 'Current stop · ' + (ci + 1) + (L.boss ? ' · boss' : L.heroic ? ' · heroic' : '');
    $('mapCurT').textContent = stopName(L);
    $('mapCurS').innerHTML =
      (S.has[0] ? `<span class="${S.done[0] ? 'ok' : ''}">Learn${S.done[0] ? ' ✓' : ''}</span>` : '') +
      (S.has[1] ? `<span class="${S.done[1] ? 'ok' : ''}">Feel${S.done[1] ? ' ✓' : ''}</span>` : '') +
      `<span class="${r.stars ? 'ok' : ''}">Play: ${r.stars ? '★'.repeat(r.stars) + '☆'.repeat(3 - r.stars) : 'not yet'}</span>`;
    $('mapGo').onclick = () => openIntro(cur);
    const nx = o.find((id, i) => i > ci && starsOf(id) < 1),
      ni = o.indexOf(nx);
    $('mapNext').style.display = nx ? '' : 'none';
    if (nx) {
      $('mapNextLab').textContent = 'Next · ' + (ni + 1);
      $('mapNextT').textContent = stopName(lessons[nx]);
      $('mapNextS').textContent = unlocked(nx)
        ? 'Open now.'
        : lessons[nx].heroic || (starsOf(bossId()) < 1 && ni > o.indexOf(bossId()))
          ? 'Opens when you pass the boss.'
          : 'Opens when you clear stop ' + ni + '.';
    }
  }
  {
    const open = starsOf(bossId()) >= 1 && !!trialBase(),
      tr = rec('trial-r1');
    $('btnTrial').style.display = open ? '' : 'none';
    $('btnTrial').textContent = 'Reading trial (optional)' + (tr.stars ? ' ' + '★'.repeat(tr.stars) : '');
  }
  mapColour();
  show('map');
  window.scrollTo(0, 0);
}
$('btnMenu').onclick = () => show('title');

// ---------------- Settings ----------------
/* Copied from design/screens/settings.html. Everything that used to sit beside the Journey map lives here:
   the keyboard's state, microphone, drum beat, sheet music, the game's own piano on his keys, cloud save and
   backup, reset, and the connection test. The design's piano volume is not here: the game has no such setting. */
let setFrom = 'title';
const swSet = (id, on) => {
  const b = $(id);
  b.classList.toggle('on', !!on);
  b.setAttribute('aria-checked', on ? 'true' : 'false');
};
function renderSettings() {
  chipIn();
  $('setKb').textContent = midiName ? 'Connected' : mic ? 'Microphone' : 'Not connected';
  $('setKb').className = midiName ? 'ok' : '';
  swSet('btnMic', !!mic);
  swSet('btnBeat', save.beat);
  swSet('setSheet', save.sheet === true);
  $('btnSound').textContent = 'Game piano on my keys: ' + save.echo;
  beatLbl();
  $('btnCloud').textContent = 'Cloud save: ' + (cloud ? 'on' : 'off');
  $('setCloudS').textContent = !cloud
    ? 'Saved on this device only. Cloud save keeps your progress and your songs in your own private save.'
    : (cloudOk === true
        ? 'Backed up ' + cloudAt + ' to your private save.'
        : cloudOk === false
          ? 'Not backed up yet: saved on this device.'
          : 'Cloud save is on.') + (songsNote ? ' ' + songsNote + '.' : '');
  $('btnTest').style.display = window.KOA_BUNDLE ? 'none' : '';
}
function openSettings(from) {
  setFrom = from || 'title';
  renderSettings();
  show('settings');
  window.scrollTo(0, 0);
}
$('setBack').onclick = () => {
  if (setFrom === 'map' && index) renderMap();
  else show('title');
};
$('btnMenuSet').onclick = () => openSettings('title');
$('setSheet').onclick = () => {
  save.sheet = save.sheet !== true;
  persist();
  $('btnSheet').className = 'pBtn' + (save.sheet === true ? ' on' : '');
  renderSettings();
};
$('btnSound').onclick = () => {
  save.echo = { auto: 'on', on: 'off', off: 'auto' }[save.echo];
  persist();
  $('btnSound').textContent = 'Game piano on my keys: ' + save.echo;
};
const beatLbl = () => {
  $('btnBeat').setAttribute('aria-label', 'Drum beat: ' + (save.beat ? 'on' : 'off'));
};
$('btnBeat').onclick = () => {
  save.beat = !save.beat;
  persist();
  beatLbl();
  renderSettings();
};
$('btnMic').onclick = async () => {
  const b = $('btnMic');
  if (mic) {
    stopMic();
    b.textContent = 'Microphone: off';
    renderSettings();
    return;
  }
  b.textContent = 'Microphone: asking…';
  const r = await startMic();
  if (r === true) {
    b.textContent = 'Microphone: on';
    if (save.beat) {
      save.beat = false;
      persist();
      beatLbl();
    }
    $('micNote').textContent =
      'The game now listens for single notes from your piano. Keep the room quiet and the phone close to the keyboard. In Perform you get a soft click for the beat (the drums stay off so the mic can hear you; with headphones on the phone you can switch Drum beat back on). The game learns the mic delay as you play, so the first notes of a Perform run are judged loosely.';
  } else {
    b.textContent = 'Microphone: off';
    $('micNote').textContent = window.KOA_BUNDLE
      ? 'The microphone is blocked inside the Claude app. Open the GitHub link in Safari to use it.'
      : r === 'NotAllowedError'
        ? 'Microphone permission was refused. Allow it for this site in Safari settings, then tap again.'
        : 'Could not start the microphone (' + r + ').';
  }
  renderSettings();
};
$('btnCloud').onclick = () => {
  const b = $('cloudBox');
  b.style.display = b.style.display === 'none' ? 'block' : 'none';
  if (cloud) $('cloudRepo').value = cloud.repo;
  cloudSay(
    cloudNote ||
      (window.KOA_BUNDLE
        ? 'Cloud save only works on the GitHub link, not inside the Claude app.'
        : cloud
          ? 'Connected.'
          : 'Not connected.'),
  );
};
$('btnCloudOn').onclick = async () => {
  const repo = $('cloudRepo')
      .value.trim()
      .replace(/^https?:\/\/github\.com\//, '')
      .replace(/\/$/, ''),
    token = $('cloudTok').value.trim() || (cloud && cloud.token) || '';
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) return cloudSay('Type the repo as yourname/reponame.');
  if (!token) return cloudSay('Paste the access token.');
  cloud = { repo, token };
  cloudSha = null;
  cloudSay('Connecting…');
  if (await cloudSync()) {
    try {
      localStorage.setItem(CKEY, JSON.stringify(cloud));
    } catch (e) {}
    $('cloudTok').value = '';
    cloudSay(cloudNote + ' This device is connected.');
  } else {
    const why = cloudNote;
    cloud = null;
    try {
      cloud = JSON.parse(localStorage.getItem(CKEY));
    } catch (e) {}
    cloudSay(why);
  }
};
$('btnCloudNow').onclick = () => {
  if (cloud) {
    cloudSay('Syncing…');
    cloudSync();
  } else cloudSay('Connect first.');
};
$('btnCloudOff').onclick = () => {
  cloud = null;
  try {
    localStorage.removeItem(CKEY);
  } catch (e) {}
  cloudSay('Disconnected. Progress on this device is kept.');
};
$('btnBackup').onclick = () => {
  const b = $('backupBox');
  b.style.display = b.style.display === 'none' ? 'block' : 'none';
  $('saveText').value = JSON.stringify(save);
  let old = null;
  try {
    old = localStorage.getItem('koa_save_before_reset');
  } catch (e) {}
  $('btnUndoReset').style.display = old ? '' : 'none';
  const snap = syncSnaps().pop(),
    us = $('btnUndoSync');
  us.style.display = snap ? '' : 'none';
  if (snap) {
    const when = new Date(snap.at).toLocaleString([], {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
    });
    us.textContent =
      snap.why === 'undo'
        ? 'Put back the save I just replaced (' + when + ')'
        : 'Bring back the save from before the last cloud sync that changed it (' + when + ')';
  }
};
$('btnUndoSync').onclick = () => {
  if (!syncUndo()) return;
  $('backupBox').style.display = 'none';
  renderSettings();
};
$('btnUndoReset').onclick = () => {
  try {
    const s = JSON.parse(localStorage.getItem('koa_save_before_reset'));
    if (!s || !s.stats) return;
    save = Object.assign(blank(), s, { resetAt: Date.now() });
    persist();
    if (cloud) cloudSync();
    $('backupBox').style.display = 'none';
    renderSettings();
  } catch (e) {}
};
$('btnCopy').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('saveText').value);
    $('btnCopy').textContent = 'Copied';
  } catch (e) {
    $('saveText').select();
  }
};
$('btnRestore').onclick = () => {
  try {
    const s = JSON.parse($('saveText').value);
    if (!s.stats) throw 0;
    save = Object.assign(blank(), s);
    persist();
    renderSettings();
    $('btnRestore').textContent = 'Restored';
  } catch (e) {
    $('btnRestore').textContent = 'Not a valid save';
  }
};
$('btnTest').onclick = () => {
  location.href = 'test.html';
};
{
  let armed = 0;
  $('btnReset').onclick = () => {
    const b = $('btnReset'),
      now = Date.now();
    if (now - armed > 4000) {
      armed = now;
      b.textContent = 'Tap again to erase all progress';
      b.style.borderColor = UI.bad;
      b.style.color = UI.bad;
      setTimeout(() => {
        if (Date.now() - armed >= 4000) {
          b.textContent = 'Reset progress';
          b.style.borderColor = '';
          b.style.color = '';
        }
      }, 4100);
      return;
    }
    armed = 0;
    try {
      localStorage.setItem('koa_save_before_reset', JSON.stringify(save));
    } catch (e) {}
    const keep = { micLag: save.micLag, echo: save.echo, beat: save.beat };
    save = Object.assign(blank(), keep, { resetAt: now });
    persist();
    if (cloud) cloudSync();
    b.textContent = 'Reset progress';
    b.style.borderColor = '';
    b.style.color = '';
    $('micNote').textContent =
      'Progress reset to zero' +
      (cloud ? ', on this device and in your cloud save' : '') +
      '. The old save is kept in Backup save in case you want it back.';
    renderSettings();
  };
}
