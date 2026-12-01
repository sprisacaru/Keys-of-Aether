// Journey: loading the pieces, the flat map and the 3D map.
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

// ---------------- Forest path (map) ----------------
let lastBard = null;
function renderMap(walk) {
  const lv = 1 + Math.floor(save.xp / 200);
  $('lv').textContent = lv;
  $('xp').textContent = save.xp;
  $('xpfill').style.width = (save.xp % 200) / 2 + '%';
  $('streak').textContent = 'Day streak ' + save.streak.count;
  dailyDraw();
  mapColour();
  {
    const open = starsOf(bossId()) >= 1 && !!trialBase(),
      tr = rec('trial-r1');
    $('btnTrial').style.display = open ? '' : 'none';
    $('btnTrial').textContent = '👁 Reading trial (optional)' + (tr.stars ? ' ' + '★'.repeat(tr.stars) : '');
  }
  $('stats').innerHTML = Object.entries(save.stats)
    .filter(([k, v]) => v || k !== 'ear')
    .map(([k, v]) => `<span class="stat">${k[0].toUpperCase() + k.slice(1)} <b>${v}</b></span>`)
    .join('');
  $('btnSound').textContent = 'Game piano on my keys: ' + save.echo;
  beatLbl();
  $('btnCloud').textContent = 'Cloud save: ' + (cloud ? 'on' : 'off');
  const o = order(),
    n = o.length,
    STEP = 138,
    Hh = n * STEP + 330,
    W = 390;
  const px = (i) => 195 + 105 * Math.sin(i * 1.25 + 0.4),
    py = (i) => Hh - 190 - i * STEP;
  const pathX = (y) => px((Hh - 190 - y) / STEP);
  const cur = frontier(),
    ci = o.indexOf(cur);
  if (map3D(walk, o, cur, ci)) {
    chipIn();
    show('map');
    window.scrollTo(0, 0);
    return;
  }
  const litY = py(Math.max(ci, 0)) - 40; // everything below this line has woken up
  const R = rng(7);
  let s = '';
  s += `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0820"/><stop offset=".55" stop-color="#10162e"/><stop offset="1" stop-color="#0c2a26"/></linearGradient>
      <radialGradient id="moon"><stop offset="0" stop-color="#fff7d6"/><stop offset=".6" stop-color="#ffe9a0"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient>
      <filter id="gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><filter id="gl2" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="12"/></filter></defs>`;
  s += `<rect width="${W}" height="${Hh}" fill="url(#sky)"/>`;
  for (let i = 0; i < 90; i++) {
    const x = R() * W,
      y = R() * Hh * 0.8,
      r = R() * 1.3 + 0.3;
    s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="#fff" opacity="${(0.25 + R() * 0.6).toFixed(2)}"/>`;
  }
  s += `<circle cx="318" cy="92" r="60" fill="url(#moon)" opacity=".5"/><circle cx="318" cy="92" r="24" fill="#fff3c4"/>`;
  [
    [UI.good, 150],
    [UI.cyan, 210],
    [UI.violetDeep, 270],
  ].forEach(([c, y0], i) => {
    let dd = `M-20 ${y0}`;
    for (let x = 0; x <= W + 20; x += 40)
      dd += ` Q${x + 20} ${y0 - 34 + 26 * Math.sin(x / 70 + i * 2)} ${x + 40} ${y0 + 12 * Math.sin(x / 50 + i)}`;
    s += `<path class="aur" style="animation-delay:-${i * 2.3}s" d="${dd}" fill="none" stroke="${c}" stroke-width="26" stroke-linecap="round" opacity=".3" filter="url(#gl2)"/>`;
  });
  s += `<g class="shoot"><path d="M250 60l34-19" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g><g class="shoot" style="animation-delay:-4.5s"><path d="M150 ${(Hh * 0.4).toFixed(0)}l34-19" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g>`;
  for (let k = 0; k < 4; k++) {
    const y0 = 240 + (k * (Hh - 300)) / 4;
    let d = `M0 ${y0}`;
    for (let x = 0; x <= W; x += 30) d += ` L${x} ${(y0 - 26 - 22 * Math.sin(x / 55 + k * 2)).toFixed(0)}`;
    s += `<path d="${d} L${W} ${y0 + 200} L0 ${y0 + 200}Z" fill="${y0 > litY ? '#123a33' : '#161a30'}" opacity=".55"/>`;
  }
  const bi = o.indexOf(bossId()),
    bx = px(bi),
    by = py(bi),
    bossDown = starsOf(bossId()) >= 1,
    keepX = bx > 195 ? bx - 120 : bx + 120;
  s += `<g transform="translate(${keepX.toFixed(0)},${(by - 86).toFixed(0)})"><path d="M-34 40V-8l8-8v-14h8v10h8v-22l10-12l10 12v22h8v-10h8v14l8 8v48z" fill="${bossDown ? '#2b5d57' : '#1a1030'}" stroke="${bossDown ? UI.good : UI.violet}" stroke-width="1.5"/><rect x="-6" y="14" width="12" height="26" rx="6" fill="${bossDown ? UI.gold : UI.violet}" opacity=".8"/></g>`;
  s +=
    `<g transform="translate(${px(0) > 195 ? 30 : 200},${Hh - 128})">` +
    [
      [0, 0, 34],
      [44, 10, 28],
      [90, 2, 32],
      [132, 8, 26],
    ]
      .map(
        ([x, y, w]) =>
          `<path d="M${x} ${y + 30}v-${w * 0.55}l${w / 2}-${w * 0.45}l${w / 2} ${w * 0.45}v${w * 0.55}z" fill="#1d2a44" stroke="${UI.cyan}" stroke-opacity=".5"/><rect x="${x + w / 2 - 4}" y="${y + 14}" width="8" height="9" fill="${UI.gold}" opacity=".9"/>`,
      )
      .join('') +
    `</g>`;
  s += `<text x="195" y="${Hh - 52}" text-anchor="middle" fill="${UI.quiet}" font-size="12" letter-spacing="3">MIDDLE C VILLAGE</text>`;
  let d = `M${px(-0.6).toFixed(1)} ${py(-0.6).toFixed(1)}`;
  for (let t = -0.5; t <= n - 0.7; t += 0.1) d += ` L${px(t).toFixed(1)} ${py(t).toFixed(1)}`;
  let dl = `M${px(-0.6).toFixed(1)} ${py(-0.6).toFixed(1)}`;
  for (let t = -0.5; t <= Math.max(ci, 0) + 0.001; t += 0.1)
    dl += ` L${px(t).toFixed(1)} ${py(t).toFixed(1)}`;
  s += `<path d="${d}" fill="none" stroke="#2a2840" stroke-width="20" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#3b3760" stroke-width="2" stroke-dasharray="3 9"/>`;
  s += `<path d="${dl}" fill="none" stroke="${UI.cyan}" stroke-opacity=".28" stroke-width="20" stroke-linecap="round"/><path d="${dl}" fill="none" stroke="#bffaff" stroke-width="2" stroke-dasharray="3 9"/>`;
  const trees = [];
  for (let i = 0; i < 80; i++) {
    const y = 150 + R() * (Hh - 300),
      x = 8 + R() * (W - 16),
      sc = 0.7 + R() * 0.8,
      hue = R();
    if (Math.abs(x - pathX(y)) < 50 || (Math.abs(x - 318) < 50 && y < 170)) continue;
    trees.push({ x, y, sc, hue });
  }
  trees
    .sort((a, b) => a.y - b.y)
    .forEach((t, i) => {
      const lit = t.y > litY,
        c1 = lit ? (t.hue < 0.5 ? '#1f8f6a' : '#16a3a3') : '#232238',
        c2 = lit ? (t.hue < 0.5 ? UI.good : UI.cyan) : '#2f2d48';
      s += `<g transform="translate(${t.x.toFixed(0)},${t.y.toFixed(0)}) scale(${t.sc.toFixed(2)})"><g class="tree" style="animation-delay:-${(i % 7) * 0.7}s"><rect x="-2.5" y="-6" width="5" height="12" fill="#2a1f2e"/><path d="M0-56L17-22H-17z" fill="${c1}"/><path d="M0-42L21-6H-21z" fill="${c1}"/><path d="M0-56L17-22H-17z" fill="none" stroke="${c2}" stroke-opacity="${lit ? 0.8 : 0.25}"/></g></g>`;
    });
  for (let i = 0; i < 26; i++) {
    const y = litY + R() * (Hh - litY - 60),
      x = R() * W;
    s += `<circle class="ff" style="animation-delay:-${(R() * 4).toFixed(1)}s" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="2" fill="#ffe98a"/>`;
  }
  o.forEach((id, i) => {
    const l = lessons[id],
      st = starsOf(id),
      open = unlocked(id),
      x = px(i),
      y = py(i),
      r = rec(id);
    const col = !open ? '#3a3658' : l.boss ? UI.violet : l.heroic ? UI.gold : st >= 1 ? UI.good : UI.cyan,
      left = x > 195;
    let tx = left ? x - 34 : x + 34,
      anchor = left ? 'end' : 'start';
    const title = l.title.replace(/^(BOSS|HEROIC|SONG) · /, ''),
      tag = l.boss
        ? 'BOSS · challenge anytime'
        : l.heroic
          ? 'HEROIC · two hands'
          : l.quest
            ? 'SONG QUEST'
            : 'Stop ' + (i + 1);
    const tw = Math.max(title.length * 7.7, tag.length * 7.2),
      fits = left ? tx - tw > 4 : tx + tw < W - 4;
    let ty = y;
    if (!fits) {
      anchor = 'middle';
      tx = Math.max(tw / 2 + 6, Math.min(W - tw / 2 - 6, x));
      ty = y - 54;
    }
    s += `<g class="nodeG" data-id="${id}" opacity="${open ? 1 : 0.5}">`;
    if (id === cur)
      s += `<circle class="ring" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="33" fill="none" stroke="${col}" stroke-width="2"/>`;
    s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="24" fill="${UI.panel}" stroke="${col}" stroke-width="3" ${open ? 'filter="url(#gl)"' : ''}/>`;
    s += `<text x="${x.toFixed(0)}" y="${(y + 6).toFixed(0)}" text-anchor="middle" fill="${col}" font-size="17" font-weight="800">${!open ? '🔒' : l.boss ? '☠' : l.heroic ? '♛' : i + 1}</text>`;
    s += `<text x="${tx.toFixed(0)}" y="${(ty - 12).toFixed(0)}" text-anchor="${anchor}" fill="#b9b3e6" font-size="10" letter-spacing="1.5" paint-order="stroke" stroke="${UI.bg}" stroke-width="3">${tag.toUpperCase()}</text>`;
    s += `<text x="${tx.toFixed(0)}" y="${(ty + 5).toFixed(0)}" text-anchor="${anchor}" fill="${UI.ink}" font-size="14" font-weight="700" paint-order="stroke" stroke="${UI.bg}" stroke-width="3">${title}</text>`;
    s += `<text x="${tx.toFixed(0)}" y="${(ty + 22).toFixed(0)}" text-anchor="${anchor}" fill="${UI.gold}" font-size="13" letter-spacing="2" paint-order="stroke" stroke="${UI.bg}" stroke-width="3">${'★'.repeat(st)}${'☆'.repeat(3 - st)}${r.fast ? ' ⚡' : ''}${r.blind ? ' 👁' : ''}</text></g>`;
  });
  SHRINES.filter((S) => S.after && !S.retired).forEach((S) => {
    const t = o.indexOf(S.after) + 0.5,
      x = px(t),
      y = py(t),
      open = shrineOpen(S),
      done = !!save.shrines[S.id],
      col = !open ? '#3a3658' : done ? UI.good : UI.gold,
      left = x > 195,
      tw = S.short.length * 6.6,
      side = left ? x - 24 - tw > 4 : x + 24 + tw < W - 4;
    const tx = side ? (left ? x - 24 : x + 24) : Math.max(tw / 2 + 6, Math.min(W - tw / 2 - 6, x)),
      anchor = side ? (left ? 'end' : 'start') : 'middle',
      ty = side ? y : y + 34;
    s += `<g class="shG" data-sh="${S.id}" opacity="${open ? 1 : 0.45}"><g class="${open && !done ? 'rune' : ''}"><path d="M${x.toFixed(0)} ${(y - 17).toFixed(0)}l13 17l-13 17l-13-17z" fill="${UI.panel}" stroke="${col}" stroke-width="2.5" ${open ? 'filter="url(#gl)"' : ''}/><text x="${x.toFixed(0)}" y="${(y + 5).toFixed(0)}" text-anchor="middle" fill="${col}" font-size="13" font-weight="800">${done ? '✓' : '✦'}</text></g>
        <text x="${tx.toFixed(0)}" y="${(ty - 3).toFixed(0)}" text-anchor="${anchor}" fill="${col}" font-size="9" letter-spacing="1.5" paint-order="stroke" stroke="${UI.bg}" stroke-width="3">RUNE SHRINE</text><text x="${tx.toFixed(0)}" y="${(ty + 11).toFixed(0)}" text-anchor="${anchor}" fill="${UI.ink}" font-size="12" font-weight="600" paint-order="stroke" stroke="${UI.bg}" stroke-width="3">${S.short}</text></g>`;
  });
  s += `<text x="195" y="34" text-anchor="middle" fill="${UI.dim}" font-size="11" letter-spacing="3">BASS WOODS LIE BEYOND · SILENT</text>`;
  const bxy = [px(ci), py(ci) + 44];
  s += `<g id="bard" style="transform:translate(${(lastBard || bxy)[0].toFixed(0)}px,${(lastBard || bxy)[1].toFixed(0)}px)"><g class="in"><ellipse cx="0" cy="20" rx="12" ry="3.5" fill="#000" opacity=".4"/><path d="M-11 18Q-13-2 0-8Q13-2 11 18Z" fill="${UI.violetDeep}" stroke="#c9b6ff"/><circle cx="0" cy="-13" r="7" fill="#ffd9b0"/><path d="M-8-15Q0-27 8-15Q0-19-8-15Z" fill="${UI.violet}"/><ellipse cx="9" cy="6" rx="5" ry="6.5" fill="${UI.gold}" stroke="#7a5a00"/><rect x="11" y="-8" width="2" height="12" fill="#7a5a00" transform="rotate(25 12 -2)"/></g></g>`;
  $('sceneWrap').innerHTML =
    `<svg id="scene" viewBox="0 0 ${W} ${Hh}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  document.querySelectorAll('#scene .nodeG').forEach((g) => {
    g.onclick = () => {
      if (unlocked(g.dataset.id)) openIntro(g.dataset.id);
    };
  });
  document.querySelectorAll('#scene .shG').forEach((g) => {
    g.onclick = () => {
      const S = SHRINES.find((x) => x.id === g.dataset.sh);
      if (shrineOpen(S)) openShrine(S.id);
    };
  });
  chipIn();
  show('map');
  const svg = $('scene'),
    scale = svg.getBoundingClientRect().width / W,
    target = svg.getBoundingClientRect().top + window.scrollY + bxy[1] * scale - window.innerHeight * 0.6;
  window.scrollTo(0, Math.max(0, target));
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const b = $('bard');
      if (b) b.style.transform = `translate(${bxy[0].toFixed(0)}px,${bxy[1].toFixed(0)}px)`;
    }),
  );
  lastBard = bxy;
}
$('btnSound').onclick = () => {
  save.echo = { auto: 'on', on: 'off', off: 'auto' }[save.echo];
  persist();
  $('btnSound').textContent = 'Game piano on my keys: ' + save.echo;
};
const beatLbl = () => {
  $('btnBeat').textContent = 'Drum beat: ' + (save.beat ? 'on' : 'off');
};
$('btnBeat').onclick = () => {
  save.beat = !save.beat;
  persist();
  beatLbl();
};
$('btnMic').onclick = async () => {
  const b = $('btnMic');
  if (mic) {
    stopMic();
    b.textContent = 'Microphone: off';
    chipIn();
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
  chipIn();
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
  renderMap();
};
$('btnUndoReset').onclick = () => {
  try {
    const s = JSON.parse(localStorage.getItem('koa_save_before_reset'));
    if (!s || !s.stats) return;
    save = Object.assign(blank(), s, { resetAt: Date.now() });
    persist();
    if (cloud) cloudSync();
    $('backupBox').style.display = 'none';
    renderMap();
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
    renderMap();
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
    renderMap();
  };
}
$('btnMenu').onclick = () => show('title');
$('btnToArc').onclick = () => {
  if (ARC.length) renderArcade();
};

// ---------------- 3D neon path (Three.js, synthwave), with the flat map as fallback ----------------
let M3 = null;
function map3D(walk, o, cur, ci) {
  const T = window.THREE;
  if (!T) return false;
  try {
    if (!M3) {
      $('sceneWrap').innerHTML =
        '<div id="m3" style="position:relative;height:calc(100vh - 215px);min-height:360px;overflow:hidden;touch-action:none;border-radius:18px"><div id="m3labels" style="position:absolute;top:0;right:0;bottom:0;left:0;pointer-events:none;overflow:hidden"></div><div style="position:absolute;left:0;right:0;bottom:6px;text-align:center;font-size:11px;color:#c9b6ff;pointer-events:none;text-shadow:0 0 6px #000">drag to ride the grid · tap a stop</div></div>';
      const host = $('m3'),
        renderer = new T.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.domElement.style.cssText =
        'position:absolute;top:0;right:0;bottom:0;left:0;width:100%;height:100%;display:block';
      host.prepend(renderer.domElement);
      renderer.localClippingEnabled = true;
      const mk = (w, h, fn) => {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        fn(c.getContext('2d'), w, h);
        return new T.CanvasTexture(c);
      };
      const glow = mk(64, 64, (x) => {
        const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, 'rgba(255,255,255,1)');
        g.addColorStop(0.3, 'rgba(255,255,255,.5)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        x.fillStyle = g;
        x.fillRect(0, 0, 64, 64);
      });
      const sky = mk(4, 512, (x, w, h) => {
        const g = x.createLinearGradient(0, 0, 0, h);
        [
          [0, '#02000a'],
          [0.26, '#0d0030'],
          [0.4, '#3a0a78'],
          [0.47, '#b0189a'],
          [0.495, '#ff5aa0'],
          [0.505, '#ffb14a'],
          [0.512, '#1a0030'],
          [1, '#05000f'],
        ].forEach(([s, c]) => g.addColorStop(s, c));
        x.fillStyle = g;
        x.fillRect(0, 0, w, h);
      });
      const sun = mk(256, 256, (x) => {
        const g = x.createLinearGradient(0, 20, 0, 236);
        g.addColorStop(0, '#fff27a');
        g.addColorStop(0.45, UI.warn);
        g.addColorStop(1, '#ff2fa8');
        x.fillStyle = g;
        x.beginPath();
        x.arc(128, 128, 112, 0, 2 * Math.PI);
        x.fill();
        x.globalCompositeOperation = 'destination-out';
        for (let i = 0; i < 7; i++) {
          const y = 128 + i * 16,
            hh = 2.5 + i * 1.6;
          x.fillRect(0, y, 256, hh);
        }
      });
      const grid = (col) =>
        mk(128, 128, (x) => {
          x.fillStyle = '#05020f';
          x.fillRect(0, 0, 128, 128);
          x.strokeStyle = col;
          x.lineWidth = 5;
          x.shadowColor = col;
          x.shadowBlur = 10;
          x.strokeRect(0, 0, 128, 128);
        });
      const gLit = grid(UI.cyan),
        gDark = grid('#5e5e5e');
      [gLit, gDark].forEach((t) => {
        t.wrapS = t.wrapT = T.RepeatWrapping;
        t.anisotropy = renderer.capabilities.getMaxAnisotropy();
      });
      const grey = (t) => {
        const c = document.createElement('canvas'),
          im = t.image;
        c.width = im.width;
        c.height = im.height;
        const x = c.getContext('2d');
        x.drawImage(im, 0, 0);
        const d = x.getImageData(0, 0, c.width, c.height),
          p = d.data;
        for (let i = 0; i < p.length; i += 4) {
          const v = Math.round(0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]);
          p[i] = p[i + 1] = p[i + 2] = v;
        }
        x.putImageData(d, 0, 0);
        return new T.CanvasTexture(c);
      };
      M3 = {
        skyG: grey(sky),
        sunG: grey(sun),
        clip: new T.Plane(new T.Vector3(0, 0, 1), 0),
        host,
        renderer,
        glow,
        sky,
        sun,
        gLit,
        gDark,
        cam: new T.PerspectiveCamera(60, 1, 0.1, 700),
        camT: ci,
        bardT: ci,
        running: false,
        drag: null,
        picks: [],
      };
      try {
        if (T.EffectComposer && T.UnrealBloomPass && renderer.capabilities.isWebGL2) {
          const comp = new T.EffectComposer(renderer);
          M3.rpass = new T.RenderPass(new T.Scene(), M3.cam);
          comp.addPass(M3.rpass);
          comp.addPass(new T.UnrealBloomPass(new T.Vector2(256, 256), 0.55, 0.5, 0.42));
          M3.composer = comp;
        }
      } catch (e) {
        M3.composer = null;
      }
      const el = renderer.domElement;
      el.addEventListener('pointerdown', (e) => {
        M3.drag = { y: e.clientY, x: e.clientX, t: M3.camT, moved: 0 };
        M3.auto = null;
        el.setPointerCapture && el.setPointerCapture(e.pointerId);
      });
      el.addEventListener('pointermove', (e) => {
        const d = M3.drag;
        if (!d) return;
        d.moved = Math.max(d.moved, Math.abs(e.clientY - d.y) + Math.abs(e.clientX - d.x));
        M3.camT = Math.max(-0.6, Math.min(M3.n - 0.4, d.t + (e.clientY - d.y) * 0.013));
      });
      el.addEventListener('pointerup', (e) => {
        const d = M3.drag;
        M3.drag = null;
        if (!d || d.moved > 10) return;
        const r = el.getBoundingClientRect(),
          x = e.clientX - r.left,
          y = e.clientY - r.top;
        let best = null,
          bd = 60;
        for (const p of M3.picks) {
          if (!p.vis) continue;
          const dd = Math.hypot(p.sx - x, p.sy - y);
          if (dd < bd) {
            bd = dd;
            best = p;
          }
        }
        if (best && best.open) best.go();
      });
      el.addEventListener(
        'wheel',
        (e) => {
          e.preventDefault();
          M3.auto = null;
          M3.camT = Math.max(-0.6, Math.min(M3.n - 0.4, M3.camT - e.deltaY * 0.003));
        },
        { passive: false },
      );
    }
    const m = M3,
      n = o.length,
      STEP = 13,
      R = rng(11);
    m.n = n;
    m.ring = null;
    const PX = (t) => 6.5 * Math.sin(t * 0.95 + 0.4),
      PZ = (t) => -t * STEP,
      P = (t, y) => new T.Vector3(PX(t), y || 0, PZ(t)),
      pathXatZ = (z) => PX(-z / STEP);
    if (m.scene)
      m.scene.traverse((ob) => {
        if (ob.geometry) ob.geometry.dispose();
        const mt = ob.material;
        if (mt)
          (Array.isArray(mt) ? mt : [mt]).forEach((x) => {
            if (x.map && x.map._own) x.map.dispose();
            x.dispose();
          });
      });
    const sc = new T.Scene(),
      NIGHT = 0x0d0d12,
      prog = starsOf(bossId()) >= 1 ? 1 : Math.max(0, Math.min(1, ci / Math.max(1, n - 1))) * 0.8,
      CL = [m.clip];
    sc.background = new T.Color(0x02000a);
    sc.fog = new T.Fog(NIGHT, 30, 150);
    m.scene = sc;
    m.spin = [];
    m.picks = [];
    if (m.rpass) m.rpass.scene = sc;
    sc.add(new T.HemisphereLight(0xb9a0ff, 0x1a0540, 1));
    const sunL = new T.DirectionalLight(0xff7ad0, 0.8);
    sunL.position.set(0, 20, -60);
    sc.add(sunL);
    const litZ = PZ(Math.max(ci, 0)) - 5,
      isLit = (z) => z > litZ;
    const basic = (c, extra) => new T.MeshBasicMaterial(Object.assign({ color: c }, extra)),
      lam = (c, extra) =>
        new T.MeshPhongMaterial(Object.assign({ color: c, flatShading: true, shininess: 0 }, extra));
    const glowAt = (v, col, size, parent) => {
      const s = new T.Sprite(
        new T.SpriteMaterial({
          map: m.glow,
          color: col,
          blending: T.AdditiveBlending,
          depthWrite: false,
          transparent: true,
          opacity: 0.7,
        }),
      );
      s.position.copy(v);
      s.scale.set(size, size, 1);
      (parent || sc).add(s);
      return s;
    };
    const edged = (geo, fill, line, parent, fogOff) => {
      const g = new T.Group();
      g.add(new T.Mesh(geo, basic(fill, fogOff ? { fog: false } : {})));
      g.add(
        new T.LineSegments(new T.EdgesGeometry(geo), new T.LineBasicMaterial({ color: line, fog: !fogOff })),
      );
      (parent || sc).add(g);
      return g;
    };
    // neon grid floor: woken half glows cyan, silent half is dim violet
    const far = PZ(n) - 110,
      gnd = (z0, z1, tex, y, clip) => {
        const len = Math.abs(z1 - z0),
          t = tex.clone();
        t._own = true;
        t.needsUpdate = true;
        t.repeat.set(300 / 5, len / 5);
        const g = new T.Mesh(
          new T.PlaneGeometry(300, len),
          new T.MeshBasicMaterial(clip ? { map: t, clippingPlanes: CL } : { map: t }),
        );
        g.rotation.x = -Math.PI / 2;
        g.position.set(0, y || 0, (z0 + z1) / 2);
        sc.add(g);
      };
    gnd(60, far, m.gDark);
    gnd(60, far, m.gLit, 0.03, true);
    // path ribbon
    for (const lit of [false, true]) {
      const pos = [],
        col = [],
        cL = new T.Color(0xfff0ff),
        eL = new T.Color(0xc42aa0),
        cD = new T.Color(0x343434),
        y0 = lit ? 0.03 : 0;
      for (let t = -1.4; t <= n - 0.35; t += 0.05) {
        const a = P(t),
          b = P(t + 0.05),
          dx = b.x - a.x,
          dz = b.z - a.z,
          l = Math.hypot(dx, dz),
          nx = (-dz / l) * 1.25,
          nz = (dx / l) * 1.25,
          c = lit ? cL : cD,
          e = lit ? eL : cD;
        pos.push(a.x - nx, 0.06 + y0, a.z - nz, a.x, 0.08 + y0, a.z, a.x + nx, 0.06 + y0, a.z + nz);
        col.push(
          e.r,
          e.g,
          e.b,
          c.r * (lit ? 0.35 : 1),
          c.g * (lit ? 0.1 : 1),
          c.b * (lit ? 0.4 : 1),
          e.r,
          e.g,
          e.b,
        );
      }
      const rows = pos.length / 9,
        idx = [];
      for (let i = 0; i < rows - 1; i++) {
        const a = i * 3;
        idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5);
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
      g.setIndex(idx);
      sc.add(
        new T.Mesh(
          g,
          new T.MeshBasicMaterial(
            lit
              ? { vertexColors: true, side: T.DoubleSide, clippingPlanes: CL }
              : { vertexColors: true, side: T.DoubleSide },
          ),
        ),
      );
    }
    // light pylons along the woken path
    for (let t = -1; t <= ci + 0.01; t += 0.5) {
      const a = P(t),
        k = Math.round(t * 2),
        side = k % 2 ? 1 : -1,
        c = k % 2 ? 0x2ef2ff : 0xff3fd2;
      const post = new T.Mesh(new T.BoxGeometry(0.12, 2.2, 0.12), basic(c));
      post.position.set(a.x + side * 2.2, 1.1, a.z);
      sc.add(post);
      glowAt(new T.Vector3(a.x + side * 2.2, 2.2, a.z), c, 1.6);
    }
    // neon wireframe trees (instanced)
    {
      const N = 380,
        g1 = new T.ConeGeometry(1.2, 2.6, 5),
        g2 = new T.ConeGeometry(0.85, 2.1, 5),
        dark = basic(0x07031a),
        s1 = new T.InstancedMesh(g1, dark, N),
        s2 = new T.InstancedMesh(g2, dark, N),
        w1 = new T.InstancedMesh(g1, basic(0xffffff, { wireframe: true, clippingPlanes: CL }), N),
        w2 = new T.InstancedMesh(g2, basic(0xffffff, { wireframe: true, clippingPlanes: CL }), N),
        q1 = new T.InstancedMesh(g1, basic(0x555555, { wireframe: true }), N),
        q2 = new T.InstancedMesh(g2, basic(0x555555, { wireframe: true }), N),
        d = new T.Object3D(),
        col = new T.Color();
      let k = 0;
      for (let i = 0; i < N * 2 && k < N; i++) {
        const z = 34 + R() * (far + 40 - 34),
          x = (R() - 0.5) * 120,
          s = 0.9 + R() * 1.6;
        if (Math.abs(x - pathXatZ(z)) < 6.5) continue;
        const lit = isLit(z),
          h = R();
        d.rotation.set(0, R() * 6, 0);
        d.scale.set(s, s, s);
        d.position.set(x, 1.3 * s, z);
        d.updateMatrix();
        s1.setMatrixAt(k, d.matrix);
        w1.setMatrixAt(k, d.matrix);
        q1.setMatrixAt(k, d.matrix);
        d.position.y = 2.9 * s;
        d.updateMatrix();
        s2.setMatrixAt(k, d.matrix);
        w2.setMatrixAt(k, d.matrix);
        q2.setMatrixAt(k, d.matrix);
        col.set(h < 0.4 ? 0x2ef2ff : h < 0.75 ? 0xff3fd2 : 0x3dff9a);
        w1.setColorAt(k, col);
        w2.setColorAt(k, col);
        k++;
      }
      s1.count = s2.count = w1.count = w2.count = q1.count = q2.count = k;
      w1.renderOrder = w2.renderOrder = 2;
      sc.add(s1, s2, q1, q2, w1, w2);
    }
    // arcade village behind the start
    for (const [dx, dz, w, hgt] of [
      [-5.5, 9, 2.4, 3],
      [4.5, 11, 2.6, 4.4],
      [-1, 16, 2.2, 5.5],
      [8.5, 6, 2, 2.6],
      [-9, 4, 2, 3.6],
    ]) {
      const a = P(-0.9),
        g = edged(new T.BoxGeometry(w, hgt, w), 0x0a0524, 0x2ef2ff);
      g.position.set(a.x + dx, hgt / 2, a.z + dz);
      for (let r = 0; r < Math.floor(hgt / 1.1); r++) {
        const win = new T.Mesh(new T.PlaneGeometry(w * 0.5, 0.28), basic(r % 2 ? 0xffd24a : 0xff3fd2));
        win.position.set(a.x + dx, 0.8 + r * 1.05, a.z + dz - w / 2 - 0.02);
        win.rotation.y = Math.PI;
        sc.add(win);
      }
    }
    // stops
    o.forEach((id, i) => {
      const l = lessons[id],
        st = starsOf(id),
        open = unlocked(id),
        v = P(i),
        colH = !open ? 0x6a6a6a : l.boss ? 0xff3fd2 : l.heroic ? 0xffd24a : st >= 1 ? 0x3dff9a : 0x2ef2ff,
        r = rec(id);
      const base = edged(new T.CylinderGeometry(1.5, 1.8, 0.5, 8), 0x0d0628, colH);
      base.position.set(v.x, 0.25, v.z);
      const top = new T.Mesh(new T.CylinderGeometry(1.2, 1.2, 0.14, 8), basic(colH));
      top.position.set(v.x, 0.57, v.z);
      sc.add(top);
      if (open) glowAt(new T.Vector3(v.x, 1, v.z), colH, id === cur ? 4.5 : 3);
      if (l.boss) {
        const down = st >= 1,
          c = down ? 0x3dff9a : 0xff3fd2,
          bxp = v.x + (v.x > 0 ? -6.5 : 6.5),
          tw = edged(new T.CylinderGeometry(1.6, 2.2, 9, 6), 0x0a0420, c),
          cap = edged(new T.ConeGeometry(2.3, 3.4, 6), 0x1a0633, c);
        tw.position.set(bxp, 4.5, v.z - 3);
        cap.position.set(bxp, 10.7, v.z - 3);
        glowAt(new T.Vector3(bxp, 6, v.z - 1.2), down ? 0xffd24a : 0xff3fd2, 4);
      }
      if (l.heroic) {
        const cr = new T.Mesh(
          new T.OctahedronGeometry(1),
          basic(open ? 0xffd24a : 0x6a6a6a, { wireframe: !open }),
        );
        cr.position.set(v.x, 2.4, v.z);
        sc.add(cr);
        m.spin.push(cr);
      }
      if (id === cur) {
        const ring = new T.Mesh(new T.TorusGeometry(2.1, 0.09, 6, 28), basic(colH));
        ring.rotation.x = Math.PI / 2;
        ring.position.set(v.x, 0.7, v.z);
        sc.add(ring);
        m.ring = ring;
      }
      const title = l.title.replace(/^(BOSS|HEROIC|SONG) · /, ''),
        tag = l.boss
          ? 'BOSS · challenge anytime'
          : l.heroic
            ? 'HEROIC · two hands'
            : l.quest
              ? 'SONG QUEST'
              : 'Stop ' + (i + 1),
        hex = '#' + colH.toString(16).padStart(6, '0');
      m.picks.push({
        v: new T.Vector3(v.x, l.boss ? 2.6 : 2.2, v.z),
        open,
        go: () => openIntro(id),
        html: `<div style="font-size:9px;letter-spacing:1.5px;color:${hex}">${open ? '' : '🔒 '}${tag.toUpperCase()}</div><div style="font-weight:800;font-size:14px">${title}</div><div style="color:${UI.gold};font-size:13px;letter-spacing:2px">${'★'.repeat(st)}${'☆'.repeat(3 - st)}${r.fast ? ' ⚡' : ''}${r.blind ? ' 👁' : ''}</div>`,
      });
    });
    // rune shrines beside the path
    SHRINES.filter((S) => S.after && !S.retired).forEach((S) => {
      const t = o.indexOf(S.after) + 0.5,
        a = P(t),
        side = PX(t) > 0 ? -1 : 1,
        open = shrineOpen(S),
        done = !!save.shrines[S.id],
        colH = !open ? 0x6a6a6a : done ? 0x3dff9a : 0xffd24a,
        v = new T.Vector3(a.x + side * 4.2, 0, a.z);
      const ped = edged(new T.CylinderGeometry(0.5, 0.8, 1, 5), 0x0d0628, colH);
      ped.position.set(v.x, 0.5, v.z);
      const gem = new T.Mesh(new T.OctahedronGeometry(0.62), basic(colH, { wireframe: !open }));
      gem.position.set(v.x, 1.9, v.z);
      sc.add(gem);
      m.spin.push(gem);
      if (open) glowAt(new T.Vector3(v.x, 1.9, v.z), colH, done ? 2 : 3.2);
      m.picks.push({
        v: new T.Vector3(v.x, 2.9, v.z),
        open,
        small: true,
        go: () => openShrine(S.id),
        html: `<div style="font-size:8.5px;letter-spacing:1.5px;color:#${colH.toString(16).padStart(6, '0')}">${done ? '✓ ' : open ? '✦ ' : '🔒 '}RUNE SHRINE</div><div style="font-weight:700;font-size:11.5px">${S.short}</div>`,
      });
    });
    // the bard
    {
      const g = new T.Group(),
        body = new T.Mesh(new T.ConeGeometry(0.55, 1.4, 7), lam(0x8b5cff)),
        head = new T.Mesh(new T.SphereGeometry(0.3, 8, 6), lam(0xffd9b0)),
        hat = new T.Mesh(new T.ConeGeometry(0.36, 0.55, 7), basic(0xff3fd2)),
        lute = new T.Mesh(new T.SphereGeometry(0.22, 7, 5), basic(0xffd24a));
      body.position.y = 0.7;
      head.position.y = 1.6;
      hat.position.y = 2;
      lute.position.set(0.4, 0.8, 0.25);
      lute.scale.z = 0.5;
      g.add(body, head, hat, lute);
      sc.add(g);
      m.bard = g;
      glowAt(new T.Vector3(0, 1, 0), 0xc9b6ff, 2.4, g);
    }
    // sky dome, striped sun, stars and wireframe mountains follow the camera
    {
      const sky = new T.Group();
      sky.add(
        new T.Mesh(
          new T.SphereGeometry(520, 24, 16),
          new T.MeshBasicMaterial({
            map: m.skyG,
            color: 0x9a9a9a,
            side: T.BackSide,
            fog: false,
            depthWrite: false,
          }),
        ),
      );
      {
        const cs = new T.Mesh(
          new T.SphereGeometry(518, 24, 16),
          new T.MeshBasicMaterial({
            map: m.sky,
            side: T.BackSide,
            fog: false,
            depthWrite: false,
            transparent: true,
            opacity: prog,
          }),
        );
        cs.renderOrder = -1;
        sky.add(cs);
      }
      const pts = [];
      for (let i = 0; i < 420; i++) {
        const a = R() * Math.PI * 2,
          e = 0.22 + R() * 1.2,
          r = 480;
        pts.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r);
      }
      const sg = new T.BufferGeometry();
      sg.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
      sky.add(
        new T.Points(
          sg,
          new T.PointsMaterial({
            color: 0xffffff,
            size: 1.4,
            sizeAttenuation: false,
            fog: false,
            transparent: true,
            opacity: 0.9,
          }),
        ),
      );
      const sunM = new T.Mesh(
        new T.PlaneGeometry(150, 150),
        new T.MeshBasicMaterial({
          map: m.sunG,
          color: 0xb0b0b0,
          transparent: true,
          fog: false,
          depthWrite: false,
        }),
      );
      sunM.position.set(0, 34, -440);
      sky.add(sunM);
      {
        const cs = new T.Mesh(
          new T.PlaneGeometry(150, 150),
          new T.MeshBasicMaterial({
            map: m.sun,
            transparent: true,
            opacity: prog,
            fog: false,
            depthWrite: false,
          }),
        );
        cs.position.set(0, 34, -439);
        cs.renderOrder = 1;
        sky.add(cs);
      }
      for (let i = 0; i < 13; i++) {
        const hgt = 40 + R() * 60,
          w = 40 + R() * 30,
          x = -330 + i * 55 + R() * 16;
        if (Math.abs(x) < 70) continue;
        const mt = edged(
          new T.ConeGeometry(w, hgt, 4),
          0x08080c,
          new T.Color(0x777777).lerp(new T.Color(i % 2 ? 0xff3fd2 : 0x8b5cff), prog).getHex(),
          sky,
          true,
        );
        mt.position.set(x, hgt / 2 - 4, -400);
        mt.rotation.y = R() * 2;
      }
      sc.add(sky);
      m.sky3 = sky;
    }
    // sparks drifting over the woken grid
    {
      const pts = [];
      for (let i = 0; i < 140; i++) {
        const z = 30 + R() * (litZ - 30);
        pts.push(pathXatZ(z) + (R() - 0.5) * 40, 0.5 + R() * 4, z);
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
      m.flies = new T.Points(
        g,
        new T.PointsMaterial({
          map: m.glow,
          color: 0xff9de9,
          size: 0.6,
          transparent: true,
          blending: T.AdditiveBlending,
          depthWrite: false,
        }),
      );
      sc.add(m.flies);
    }
    // labels
    const L = $('m3labels');
    L.innerHTML = '';
    m.picks.forEach((p) => {
      const d = document.createElement('div');
      d.style.cssText =
        'position:absolute;left:0;top:0;text-align:center;white-space:nowrap;color:' +
        UI.ink +
        ';text-shadow:0 0 4px ' +
        UI.bg +
        ',0 0 8px ' +
        UI.bg +
        ',0 1px 2px #000;will-change:transform';
      d.innerHTML = p.html;
      L.appendChild(d);
      p.el = d;
    });
    if (walk && Math.abs(m.bardT - ci) > 0.01) m.auto = { from: m.bardT, to: ci, t0: performance.now() };
    else {
      m.bardT = ci;
      m.camT = ci;
      m.auto = null;
    }
    m.PX = PX;
    m.PZ = PZ;
    if (!m.running) {
      m.running = true;
      requestAnimationFrame(loop3D);
    }
    return true;
  } catch (e) {
    console.warn('3D map unavailable, using flat map', e);
    M3 = null;
    $('sceneWrap').innerHTML = '';
    window.THREE = null;
    return false;
  }
}
function loop3D(now) {
  const m = M3;
  if (!m || !$('map').classList.contains('on')) {
    if (m) m.running = false;
    return;
  }
  const w = m.host.clientWidth,
    h = m.host.clientHeight;
  if (m.w !== w || m.h !== h) {
    m.w = w;
    m.h = h;
    m.renderer.setSize(w, h, false);
    if (m.composer) m.composer.setSize(w, h);
    m.cam.aspect = w / h;
    m.cam.updateProjectionMatrix();
  }
  if (m.auto) {
    const k = Math.min(1, (now - m.auto.t0) / 1900),
      e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    m.bardT = m.auto.from + (m.auto.to - m.auto.from) * e;
    m.camT = m.bardT;
    if (k >= 1) m.auto = null;
  }
  if (m.clip && m.PZ) m.clip.constant = -(m.PZ(Math.max(m.bardT, 0)) - 5);
  const t = m.camT,
    cam = m.cam;
  cam.position.set(m.PX(t - 0.9) * 0.5, 10.5, m.PZ(t) + 17);
  cam.lookAt(m.PX(t + 1.2) * 0.8, 1.6, m.PZ(t + 1.6));
  const moving = !!m.auto;
  m.bard.position.set(
    m.PX(m.bardT) + 1.9,
    Math.abs(Math.sin(now / (moving ? 110 : 420))) * (moving ? 0.45 : 0.12),
    m.PZ(m.bardT) + 1.2,
  );
  m.bard.rotation.y = Math.PI + (moving ? Math.sin(now / 150) * 0.2 : 0);
  m.spin.forEach((g, i) => {
    g.rotation.y = now / 900 + i;
  });
  if (m.ring && m.ring.parent) {
    const s = 1 + 0.12 * Math.sin(now / 300);
    m.ring.scale.set(s, s, 1);
  }
  m.sky3.position.set(cam.position.x * 0.9, 0, cam.position.z);
  m.flies.position.y = Math.sin(now / 900) * 0.3;
  m.flies.material.opacity = 0.55 + 0.4 * Math.sin(now / 400);
  if (m.composer) m.composer.render();
  else m.renderer.render(m.scene, cam);
  const v = new THREE.Vector3();
  for (const p of m.picks) {
    v.copy(p.v).project(cam);
    const dz = cam.position.z - p.v.z,
      lim = p.small ? 40 : 58;
    p.vis = v.z < 1 && dz > 4 && dz < lim;
    if (!p.vis) {
      p.el.style.display = 'none';
      continue;
    }
    p.sx = ((v.x + 1) / 2) * w;
    p.sy = ((1 - v.y) / 2) * h;
    const s = Math.max(0.6, Math.min(1.1, 24 / dz));
    p.el.style.display = 'block';
    p.el.style.opacity = Math.min(1, (dz - 4) / 5) * Math.min(1, (lim - dz) / 12);
    p.el.style.transform = `translate(${p.sx.toFixed(1)}px,${p.sy.toFixed(1)}px) translate(-50%,-100%) scale(${s.toFixed(2)})`;
  }
  requestAnimationFrame(loop3D);
}
