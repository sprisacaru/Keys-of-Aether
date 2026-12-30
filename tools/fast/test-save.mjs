// Save protection, in Node with made-up data: damaged saves, refused writes, backup and restore, and song sync against
// a simulated GitHub, including things that change while a download is running. Run: node tools/fast/test-save.mjs
import { load } from './harness.mjs';
const fails = [];
let n = 0;
const ok = (c, m) => {
  n++;
  if (!c) {
    fails.push(m);
    console.log('FAIL', m);
  }
};
const J = JSON.stringify,
  STATS = { technique: 3, reading: 1, ear: 0, theory: 2, rhythm: 1 },
  SAVE = {
    xp: 1234,
    stats: STATS,
    lessons: { 'r1-01-landmarks': { stars: 3, best: 97, fast: true }, 'r1-02-steps': { stars: 2, best: 81 } },
    shrines: { 'ln-r1-01': true, 'feel-r1-01-landmarks': true },
    owned: { ice: true, 'my:tune one': 600 },
    streak: { last: '2026-12-20', count: 4 },
    reps: 7,
    sound: 'epiano',
    prefAt: { sound: 5 },
    echo: 'off',
    beat: false,
    arcade: { v: 2, xp: 900, theme: 'ice', songs: { ode: { 0: { stars: 5, score: 9100, fc: true, ghost: [1, 2, 3], days: { '2026-12-20': 99 } } }, 'my-a': { 3: { stars: 2, score: 400 } } } },
    warm: { start: '2026-12-01', days: { '2026-12-02': 7 }, bpm: { R: 72, L: 66 }, stage: { 0: 2 }, prog: 0, bonus: {} },
    somethingNew: { from: 'a later version' },
  },
  song = (id, m, title, o) =>
    Object.assign(
      { v: 1, id, at: m, m, t1: 1, title, ver: 'Solo', by: '', slot: '', tempo: 90, timeSig: [4, 4], key: 'C', bars: 2, src: { file: id + '.mid' }, n: [[60, 0, 1, 1], [48, 0, 2, 0], [62, 1, 1, 1], [64, 4, 2, 1]], g: [], l: [], p: [] },
      o,
    ),
  norm = (g, x) => g.get('saveText')(typeof x === 'string' ? JSON.parse(x) : x);

/* the made-up songs must be ones the game can open, or the rest proves nothing */
{
  const g = load({ koa_songs_v1: J([song('my-a', 5, 'Tune One')]) });
  ok(g.get('ARC').some((x) => x.id === 'my-a'), 'the made-up song opens in the Arcade');
}

/* ---- loading ---- */
{
  let g = load();
  ok(g.get('save').xp === 0 && !g.mem.has('koa_damaged_v1') && !g.get('storeWarn').note, 'a new player starts at zero with no warning');
  g = load({ koa_save_v1: J(SAVE) });
  ok(g.get('save').xp === 1234 && g.mem.get('koa_save_good_v1') === J(SAVE), 'a sound save loads, and a good copy is kept');
  /* cut short: from the good copy, the unreadable text kept to the letter */
  const cut = J(Object.assign({}, SAVE, { xp: 1300 })).slice(0, 300);
  g = load({ koa_save_v1: cut, koa_save_good_v1: J(SAVE) });
  g.get('persist')();
  ok(g.get('save').xp === 1234 && JSON.parse(g.mem.get('koa_save_v1')).xp === 1234, 'a save cut short goes on from the last good copy');
  ok(g.get('damaged')()[0].text === cut && /could not be read/.test(g.get('storeWarn').note), 'the unreadable text is kept exactly, and he is told');
  g = load({ koa_save_v1: cut });
  g.get('persist')();
  ok(g.get('damaged')()[0].text === cut && /No earlier copy/.test(g.get('storeWarn').note), 'with no good copy the text is still kept, and he is told');
  /* no room for the copy: the original must stay where it is */
  g = load({ koa_save_v1: cut }, { refuse: (k) => k === 'koa_damaged_v1' });
  ok(g.get('persist')() === false && g.mem.get('koa_save_v1') === cut, 'with no room for a copy, the unreadable save is not written over');
  ok(g.get('saveStatus')().k === 'bad', 'and the status says it is not saved');
  /* missing, though the game was played here before */
  g = load({ koa_save_good_v1: J(SAVE) });
  ok(g.get('save').xp === 1234 && g.get('storeWarn').note, 'a save that has vanished is not taken for a new player');
  /* one broken part: the rest is kept, and the part comes from the good copy */
  g = load({ koa_save_v1: J(Object.assign({}, SAVE, { xp: 2000, lessons: null, arcade: { xp: 'x', songs: [] } })), koa_save_good_v1: J(SAVE) });
  ok(g.get('save').xp === 2000 && g.get('save').lessons['r1-01-landmarks'].stars === 3 && g.get('save').arcade.xp === 900, 'a save with broken parts keeps the rest and takes those parts from the good copy');
  g = load({ koa_save_v1: J(Object.assign({}, SAVE, { resetAt: Date.now() + 9e8 })) });
  ok(!(g.get('save').resetAt > Date.now()) && g.get('save').xp === 1234, 'a reset date in the future is not believed: it would win over the cloud for ever');
  /* a smaller save without a reset does not replace the good copy */
  g = load({ koa_save_v1: J(Object.assign({}, SAVE, { xp: 3 })), koa_save_good_v1: J(SAVE) });
  ok(JSON.parse(g.mem.get('koa_save_good_v1')).xp === 1234, 'a save that shrank by itself does not push out the good copy');
  /* the songs */
  g = load({ koa_songs_v1: '[{"id":"my-a","n":[[60,' });
  g.get('mySongs').push(song('my-b', 9, 'Tune Two'));
  g.get('myStore')();
  ok(g.get('damaged')()[0].text === '[{"id":"my-a","n":[[60,' && g.get('damaged')()[0].key === 'koa_songs_v1', 'an unreadable song list is copied aside before it is written over');
  /* the browser refuses to read at first, then can: what was there is joined, not replaced */
  let locked = true;
  g = load({ koa_save_v1: J(SAVE) });
  g.run('saveUnread = true; save = blank(); save.xp = 50;');
  g.get('persist')();
  ok(JSON.parse(g.mem.get('koa_save_v1')).xp === 1234, 'a save that could not be read at the start is joined, not replaced');
}

/* ---- refused writes ---- */
{
  let full = false;
  const g = load({ koa_save_v1: J(SAVE) }, { refuse: () => full });
  ok(g.get('saveStatus')().k === 'local', 'status: on this device only');
  full = true;
  g.get('save').xp = 1300;
  ok(g.get('persist')() === false && g.get('saveStatus')().k === 'bad', 'a refused write is noticed, and nothing says "saved"');
  full = false;
  ok(g.get('persist')() === true && g.get('saveStatus')().k === 'local' && JSON.parse(g.mem.get('koa_save_v1')).xp === 1300, 'when there is room again it saves, and the warning goes');
  g.get('save').xp = NaN;
  ok(g.get('persist')() === false && JSON.parse(g.mem.get('koa_save_v1')).xp === 1300, 'a save the game itself broke is not written over a sound one');
}

/* ---- the full backup ---- */
{
  const seed = {
      koa_save_v1: J(SAVE),
      koa_songs_v1: J([song('my-a', 5, 'Tune One', { tempo: 77, n: [[60, 0, 1, 0], [48, 0, 2, 0], [62, 1, 1, 1], [64, 4, 2, 1]] }), song('my-b', 8, 'Tune Two')]),
      koa_songs_gone: J(['my-old']),
      koa_keylag_v1: J({ ms: 22, runs: [], skip: 0 }),
      koa_sndlag_v1: '40',
      koa_fx_v1: 'light',
      koa_cloud_v1: J({ repo: 'me/private', token: 'github_pat_SECRET123' }),
      koa_songs_sha: J({ 'my-a': { sha: 's1', m: 5 } }),
      koa_save_before_reset: J(Object.assign({}, SAVE, { xp: 10 })),
    },
    a = load(seed),
    B = a.get('bkMake')();
  ok(!/SECRET123|me\/private/.test(B.text), 'the backup holds neither the token nor the name of the save repo');
  ok(B.counts.songs === 2 && B.counts.notes === 8 && B.counts.stops === 2 && B.counts.records === 2, 'the backup counts what it holds: ' + J(B.counts));
  /* delete everything, restore into an empty browser, compare */
  const b = load(),
    R = b.get('bkRead')(B.text);
  ok(!R.err && b.get('bkApply')(R, 'add') === '', 'it restores into an empty browser');
  for (const k of ['koa_save_v1', 'koa_songs_v1', 'koa_songs_gone', 'koa_keylag_v1', 'koa_save_before_reset'])
    ok(norm(b, b.mem.get(k)) === norm(b, k === 'koa_save_v1' ? J(a.get('save')) : seed[k]), 'the same after the round trip: ' + k);
  ok(b.mem.get('koa_sndlag_v1') === '40' && b.mem.get('koa_fx_v1') === 'light', 'the device settings come back');
  ok(norm(b, b.get('bkMake')().counts) === norm(b, B.counts), 'a backup of the restored device counts the same');
  const c = load(Object.fromEntries(b.mem));
  ok(norm(c, c.get('save')) === norm(a, a.get('save')) && c.get('mySongs')[0].tempo === 77 && c.get('mySongs')[0].n[0][3] === 0, 'and it is all there after closing and opening the game, with the speed and the hands he corrected');
  /* damaged on the way */
  for (const [t, m] of [
    [B.text.slice(0, -40), 'cut short'],
    [B.text.replace('"tempo":77', '"tempo":78'), 'one number changed'],
    ['hello', 'not a backup'],
    ['', 'nothing'],
    ['{"stats":{},"xp":"lots"}', 'an old save with a broken number'],
    [J({ app: 'keys-of-aether', kind: 'full-backup', v: 99, data: {} }), 'from a newer version'],
  ])
    ok(b.get('bkRead')(t).err, 'refused: ' + m);
  /* the older backup text: progress only, songs here stay */
  const d = load({ koa_songs_v1: J([song('my-z', 3, 'Here Already')]), koa_save_v1: J({ xp: 5, stats: STATS, lessons: {} }) }),
    O = d.get('bkRead')(J(SAVE));
  ok(O.kind === 'save' && d.get('bkApply')(O, 'replace') === '' && d.get('save').xp === 1234 && d.get('mySongs').length === 1, 'an older backup still restores, and leaves his songs alone');
  /* add: the better of both, and undo */
  const e = load({ koa_save_v1: J({ xp: 9999, stats: STATS, lessons: { 'r1-02-steps': { stars: 3, best: 99 } } }), koa_songs_v1: J([song('my-c', 9, 'Tune Three'), song('my-a', 50, 'Tune One, edited later')]) });
  e.get('bkApply')(e.get('bkRead')(B.text), 'add');
  ok(e.get('save').xp === 9999 && e.get('save').lessons['r1-02-steps'].stars === 3 && e.get('save').lessons['r1-01-landmarks'].stars === 3, 'adding a backup lowers nothing');
  ok(e.get('mySongs').length === 3 && e.get('mySongs').find((x) => x.id === 'my-a').m === 50, 'adding keeps every song, and the newer version of one that is on both sides');
  ok(e.get('bkUndo')() && e.get('save').lessons['r1-01-landmarks'] === undefined && e.get('mySongs').length === 2, 'the restore can be undone');
  /* a song removed since the backup comes back in a way the next sync will not remove, with its scores */
  const f = load({ koa_save_v1: J(SAVE), koa_songs_gone: J(['my-a']) });
  f.get('bkApply')(f.get('bkRead')(B.text), 'add');
  const back = f.get('mySongs').find((x) => x.title === 'Tune One');
  ok(back && !f.get('myGone').includes(back.id) && f.get('save').arcade.songs[back.id][3].score === 400, 'a song removed since then comes back to stay, with its scores');
  f.get('bkApply')(f.get('bkRead')(B.text), 'add');
  ok(f.get('mySongs').length === 2, 'restoring the same backup twice makes no doubles');
  /* a device that is full: nothing half done */
  const h = load({ koa_save_v1: J({ xp: 1, stats: STATS, lessons: {} }) }, { refuse: (k) => k === 'koa_songs_v1' }),
    h0 = h.mem.get('koa_save_v1');
  ok(/put back/.test(h.get('bkApply')(h.get('bkRead')(B.text), 'replace')) && h.mem.get('koa_save_v1') === h0 && h.get('save').xp === 1, 'a restore the device refuses halfway is put back completely');
  const q = load({ koa_save_v1: J({ xp: 1, stats: STATS, lessons: {} }) }, { refuse: (k) => k === 'koa_before_restore_v1' });
  ok(/no room/.test(q.get('bkApply')(q.get('bkRead')(B.text), 'replace')) && q.get('save').xp === 1, 'with no room for the safety copy, a restore changes nothing');
}

/* ---- sync, against one simulated repo ---- */
const enc = (o) => Buffer.from(typeof o === 'string' ? o : J(o)).toString('base64');
function hub() {
  const H = { files: {}, k: 0, puts: [], hook: null, private: true };
  H.put = (p, o) => (H.files[p] = { sha: 's' + ++H.k, content: enc(o) });
  H.dec = (p) => JSON.parse(Buffer.from(H.files[p].content, 'base64').toString());
  H.fetch = async (url, o = {}) => {
    const m = o.method || 'GET',
      p = url.split('?')[0].split('/contents/')[1],
      R = (status, body) => ({ status, ok: status < 300, json: async () => body });
    if (H.hook) await H.hook(m, p);
    await null;
    if (H.down) throw new Error('Failed to fetch');
    if (p === undefined) return R(200, { private: H.private });
    if (m === 'GET' && p === 'songs') {
      const L = Object.keys(H.files).filter((f) => f.startsWith('songs/'));
      return L.length ? R(200, L.map((f) => ({ type: 'file', name: f.slice(6), sha: H.files[f].sha }))) : R(404, {});
    }
    if (m === 'GET') return H.files[p] ? R(200, H.files[p]) : R(404, {});
    if (m === 'DELETE') return delete H.files[p], R(200, {});
    const b = JSON.parse(o.body);
    if (H.files[p] && H.files[p].sha !== b.sha) return R(409, {});
    H.puts.push(p);
    H.files[p] = { sha: 's' + ++H.k, content: b.content };
    return R(200, { content: { sha: H.files[p].sha } });
  };
  return H;
}
const CL = { koa_cloud_v1: J({ repo: 'me/s', token: 't' }) },
  dev = (H, seed) => load(Object.assign({}, CL, seed), { fetch: H.fetch });
{
  /* S1: a song brought in while another is downloading */
  const H = hub();
  H.put('songs/my-a.json', song('my-a', 5, 'From The Other Device'));
  const g = dev(H);
  H.hook = async (m, p) => {
    if (m === 'GET' && p === 'songs/my-a.json' && !H.done) {
      H.done = 1;
      g.get('mySongs').push(song('my-new', 9, 'Brought In Just Now'));
      g.get('myStore')();
      g.get('songsSync')();
    }
  };
  await g.get('songsSync')();
  ok(g.get('mySongs').map((x) => x.id).sort().join() === 'my-a,my-new' && JSON.parse(g.mem.get('koa_songs_v1')).length === 2, 'a song brought in during a download is kept on the device');
  ok(H.files['songs/my-new.json'] && g.get('songsPend')() === 0, 'and it reaches the save repo');
}
{
  /* an edit while that very song is being sent */
  const H = hub(),
    g = dev(H, { koa_songs_v1: J([song('my-a', 5, 'Tune')]) });
  H.hook = async (m) => {
    if (m === 'PUT' && !H.done) {
      H.done = 1;
      const x = g.get('mySongs')[0];
      x.tempo = 111;
      x.m = 6;
    }
  };
  await g.get('songsSync')();
  ok(g.get('songsPend')() === 1, 'a song edited while it was being sent still counts as waiting');
  await g.get('songsSync')();
  ok(H.dec('songs/my-a.json').tempo === 111 && g.get('songsPend')() === 0, 'and the edit goes with the next sync');
}
{
  /* removed while others download; the same song edited on both devices */
  const H = hub();
  H.put('songs/my-b.json', song('my-b', 5, 'B'));
  const g = dev(H, { koa_songs_v1: J([song('my-a', 5, 'A')]) });
  H.hook = async (m, p) => {
    if (p === 'songs/my-b.json' && m === 'GET' && !H.done) {
      H.done = 1;
      g.run("mySongs = mySongs.filter((x) => x.id !== 'my-a'); myGone.push('my-a');");
    }
  };
  await g.get('songsSync')();
  ok(g.get('mySongs').map((x) => x.id).join() === 'my-b' && !H.files['songs/my-a.json'], 'a song removed during a sync stays removed');
  H.hook = null;
  const o = dev(H);
  await o.get('songsSync')();
  o.run("mySongs[0].n[0][3] = 0; mySongs[0].m = 20;");
  g.run("mySongs[0].tempo = 140; mySongs[0].m = 30;");
  await g.get('songsSync')();
  await o.get('songsSync')();
  ok(o.get('mySongs').length === 2 && o.get('mySongs').some((x) => x.tempo === 140) && o.get('mySongs').some((x) => x.n[0][3] === 0 && /edited here/.test(x.ver)), 'the same song corrected on two devices: both versions are kept');
}
{
  /* cut off halfway: nothing lost, and the next sync finishes the job */
  const H = hub(),
    g = dev(H, { koa_songs_v1: J([song('my-a', 5, 'A'), song('my-b', 6, 'B'), song('my-c', 7, 'C')]) });
  H.hook = async (m) => {
    if (m === 'PUT' && H.puts.length === 1) H.down = true;
  };
  ok((await g.get('songsSync')()) === false && g.get('songsPend')() === 2 && /2 songs waiting/.test(g.get('songsNote')), 'a sync cut off halfway says how many songs are waiting: ' + g.get('songsNote'));
  H.down = false;
  H.hook = null;
  const g2 = load(Object.fromEntries(g.mem), { fetch: H.fetch });
  await g2.get('songsSync')();
  ok(Object.keys(H.files).length === 3 && g2.get('songsPend')() === 0 && H.puts.length === 3, 'after closing and opening the game, the rest is sent, once each');
}
{
  /* a damaged song file in the repo; a device that cannot store */
  const H = hub();
  H.put('songs/my-x.json', '{"id":"my-x","n":[[');
  H.put('songs/my-y.json', song('my-y', 5, 'Y'));
  let g = dev(H, { koa_songs_v1: J([song('my-a', 5, 'A')]) });
  await g.get('songsSync')();
  ok(g.get('mySongs').length === 2 && H.files['songs/my-a.json'] && /damaged/.test(g.get('songsNote')), 'one damaged song file does not stop the others');
  const H2 = hub();
  H2.put('songs/my-a.json', song('my-a', 9, 'Newer'));
  g = load(Object.assign({}, CL, { koa_songs_v1: J([song('my-a', 5, 'Older')]), koa_songs_sha: J({ 'my-a': { sha: 'old', m: 5 } }) }), { fetch: H2.fetch, refuse: (k) => k === 'koa_songs_v1' });
  await g.get('songsSync')();
  await g.get('songsSync')();
  ok(H2.dec('songs/my-a.json').title === 'Newer', 'a device that cannot store the newer version does not send its older one back');
}
{
  /* the save itself */
  const H = hub();
  let g = dev(H, { koa_save_v1: J(SAVE) });
  ok(g.get('saveStatus')().k === 'wait', 'status: on its way');
  await g.get('cloudSync')();
  ok(g.get('saveStatus')().k === 'ok' && H.dec('save.json').xp === 1234, 'status: backed up, only once it is there');
  g.get('save').xp = 1500;
  g.get('persist')();
  ok(g.get('saveStatus')().k === 'wait', 'a change since then is not called backed up');
  H.down = true;
  await g.get('cloudSync')();
  ok(g.get('saveStatus')().k === 'fail', 'status: the backup failed');
  H.down = false;
  H.hook = async (m) => {
    if (m === 'PUT' && !H.once) {
      H.once = 1;
      g.get('save').xp = 1600;
      g.get('persist')();
      g.get('cloudSync')();
    }
  };
  await g.get('cloudSync')();
  ok(H.dec('save.json').xp === 1500 && g.get('saveStatus')().k === 'wait', 'progress made while a sync was running is still waiting, and says so');
  H.hook = null;
  await g.get('cloudSync')();
  ok(H.dec('save.json').xp === 1600 && g.get('saveStatus')().k === 'ok', 'and goes with the next one');
  /* a damaged or lost save on the device never reaches the cloud */
  for (const [t, m] of [['{"xp":9', 'cut short'], [J({ stats: {}, xp: 0, lessons: {} }), 'empty'], [undefined, 'gone']]) {
    g = dev(H, t === undefined ? {} : { koa_save_v1: t });
    g.get('persist')();
    await g.get('cloudSync')();
    ok(H.dec('save.json').xp === 1600 && H.dec('save.json').lessons['r1-01-landmarks'].stars === 3 && g.get('save').xp === 1600, 'a save that is ' + m + ' on the device: the cloud keeps its own, and the device gets it back');
  }
  /* a damaged save in the cloud is left alone */
  for (const bad of ['{"xp":', '{}', J({ stats: {}, xp: null, lessons: [] })]) {
    const B = hub();
    B.put('save.json', bad);
    g = dev(B, { koa_save_v1: J(SAVE) });
    ok((await g.get('cloudSync')()) === false && !B.puts.length && /damaged/.test(g.get('cloudNote')) && g.get('save').xp === 1234, 'a cloud save that cannot be read is not written over: ' + bad.slice(0, 12));
  }
}

/* the smaller findings of the save review, fixed on 30 Dec 2026 */
{
  let shut = true;
  const g = load({ koa_songs_v1: J([song('my-a', 5, 'Tune One'), song('my-b', 6, 'Tune Two')]) }, { unread: (k) => shut && k === 'koa_songs_v1' });
  g.get('mySongs').push(song('my-c', 7, 'Tune Three'));
  ok(g.get('myStore')() === false && JSON.parse(g.mem.get('koa_songs_v1')).length === 2, 'a song list that will not read is not written over');
  shut = false;
  ok(g.get('myStore')() && JSON.parse(g.mem.get('koa_songs_v1')).map((x) => x.id).sort().join() === 'my-a,my-b,my-c', 'and once it reads again, both lists are joined');
}
{
  const g = load({ koa_save_v1: J(SAVE) });
  g.get('save').xp = 2000;
  g.get('persist')();
  ok(JSON.parse(g.mem.get('koa_save_good_v1')).xp === 1234, 'the good copy is not rewritten at every note');
  g.run('goodAt = 0');
  g.get('persist')();
  ok(JSON.parse(g.mem.get('koa_save_good_v1')).xp === 2000, 'but is refreshed during a long evening');
  g.get('save').xp = 5;
  g.run('goodAt = 0');
  g.get('persist')();
  ok(JSON.parse(g.mem.get('koa_save_good_v1')).xp === 2000, 'and never by a save that holds less');
  const far = Date.now() + 3600e3;
  g.get('save').prefAt = { sound: far };
  g.get('prefSet')('sound');
  g.get('save').resetAt = far;
  ok(g.get('save').prefAt.sound > far && g.get('resetNow')() > far, 'a choice or an undo is later than the one it replaces, whatever the clock says');
}
{
  const g = load({ koa_save_v1: J(SAVE) }),
    keep = g.get('damageKeep');
  keep('koa_songs_v1', 'his songs', 'x');
  for (let i = 0; i < 6; i++) keep('koa_save_v1', 'save ' + i, 'x');
  const L = g.get('damaged')();
  ok(L.length === 4 && L[0].text === 'his songs' && L[3].text === 'save 5', 'damaged texts: his song library is the last to be given up');
}
{
  /* two notes: he moves the first here while a correction of the second arrives from the other device */
  const g = load({ koa_save_v1: J(SAVE), koa_songs_v1: J([song('my-a', 5, 'Tune One')]) }),
    P = g.get('mySongs')[0],
    N = JSON.parse(J(P));
g.sb.hf0 = { id: 'my-a', P, hand: P.n.map((a, i) => ((i === 0 ? !a[3] : a[3]) ? 'R' : 'L')) };
  g.run('hf = globalThis.hf0');
  N.n[1][3] = 1 - N.n[1][3];
  N.m = 9;
  g.get('mySongs')[0] = N;
  g.get('hfSave')();
  const h = JSON.parse(g.mem.get('koa_songs_v1'))[0].n.map((a) => a[3]);
  ok(h.join() === '0,1,1,1', 'Fix the hands writes only the notes he moved: ' + h);
}
/* ---- starred songs ---- */
{
  const g = load({ koa_save_v1: J(Object.assign({}, SAVE, { fav: { clair: { on: true, at: 5 } } })) });
  ok(g.get('isFav')('clair'), 'a starred song is still starred after loading');
  g.get('favSet')('moon', true);
  g.get('favSet')('clair', false);
  const f = JSON.parse(g.mem.get('koa_save_v1')).fav;
  ok(f.moon.on && !f.clair.on && f.clair.at > 5, 'starring and unstarring are written at once');
  const h = load({ koa_save_v1: J(Object.assign({}, SAVE, { fav: 'x' })) });
  ok(h.get('save').xp === SAVE.xp && !h.get('save').fav, 'a damaged star list costs only the stars');
}
console.log(`${n} save checks, ${fails.length} failed`);
console.log('failed checks:', fails);
process.exit(fails.length ? 1 : 0);
