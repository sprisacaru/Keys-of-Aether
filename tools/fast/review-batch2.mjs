// The nine P1 findings of the independent save review of batch 2 (docs/SAVE_REVIEW_BATCH2.md), each as a small
// reproduction on made-up data and a simulated GitHub, and one more found while fixing them. All were fixed on
// 29 Dec 2026; this now runs in the automatic checks and fails if one comes back.
// Run: node tools/fast/review-batch2.mjs
import fs from 'fs';
import { load } from './harness.mjs';
const J = JSON.stringify,
  CLOUD = { koa_cloud_v1: J({ repo: 'me/simulated', token: 'made-up' }) },
  save = (xp, o) => J(Object.assign({ xp, stats: { technique: 3, reading: 1, ear: 0, theory: 2, rhythm: 1 }, lessons: { 'r1-01-landmarks': { stars: 3, best: 97 } }, shrines: {}, owned: {}, streak: { last: '2026-12-20', count: 4 }, reps: 7, arcade: { v: 2, xp: 900, theme: 'neon', songs: {} } }, o)),
  song = (id, m, title, o) => Object.assign({ v: 1, id, at: 1, m, t1: 1, title, ver: 'Solo', by: '', slot: '', tempo: 90, timeSig: [4, 4], key: 'C', bars: 2, src: { file: id + '.mid' }, n: [[60, 0, 1, 1], [48, 0, 2, 0], [62, 1, 1, 1], [64, 4, 2, 1]], g: [], l: [], p: [] }, o),
  hands = (x) => x.n.map((a) => a[3]).join(''),
  wait = (ms) => new Promise((r) => setTimeout(r, ms));
/* a private GitHub repo in memory; hook(method, path) may answer in its place */
function hub() {
  const H = { files: {}, k: 0, hook: null };
  H.put = (p, content) => (H.files[p] = { sha: 's' + ++H.k, content });
  H.song = (id) => JSON.parse(Buffer.from(H.files['songs/' + id + '.json'].content, 'base64').toString());
  H.fetch = async (url, o = {}) => {
    const m = o.method || 'GET',
      p = url.split('?')[0].split('/contents/')[1],
      R = (status, body) => ({ status, ok: status < 300, json: async () => body }),
      x = H.hook && H.hook(m, p || '');
    await null;
    if (x) return R(x, {});
    if (p === undefined) return R(200, { private: true });
    if (m === 'GET' && p === 'songs') {
      const L = Object.keys(H.files).filter((f) => f.startsWith('songs/'));
      return L.length ? R(200, L.map((f) => ({ type: 'file', name: f.slice(6), sha: H.files[f].sha }))) : R(404, {});
    }
    if (m === 'GET') return H.files[p] ? R(200, H.files[p]) : R(404, {});
    const b = JSON.parse(o.body);
    if (H.files[p] ? H.files[p].sha !== b.sha : b.sha) return R(409, {});
    return R(200, { content: { sha: H.put(p, b.content).sha } });
  };
  return H;
}
const settle = async (g) => {
    for (let i = 0; i < 4000 && g.run('songsBusy || cloudBusy'); i++) await new Promise((r) => setImmediate(r));
  },
  sync = async (g) => {
    await settle(g);
    await g.run('songsSync()');
    await settle(g);
  },
  /* what the Fix the hands screen does when he presses Save */
  fix = (g, id, h) => g.run(`(() => { const P = mySongs.find((x) => x.id === ${J(id)}); hf = { id: P.id, P, hand: ${J(h)}.split('').map((c) => (c === '1' ? 'R' : 'L')), undo: [], at: 0 }; return hfSave(); })()`),
  el = (g, id) => g.sb.document.getElementById(id),
  reset = (g) => (el(g, 'btnReset').onclick(), el(g, 'btnReset').onclick()),
  lib = (...s) => ({ koa_songs_v1: J(s) });
let open = 0,
  n = 0;
const say = (good, m, d) => {
  n++;
  if (!good) open++;
  console.log((good ? 'fixed ' : 'OPEN  ') + m + '   ' + d);
};
{
  const other = (xp, id) => load({ koa_save_v1: save(xp), ...lib(song(id, 1, id)) }).get('bkMake')().text,
    g = load({ koa_save_v1: save(9000), ...lib(song('my-mine', 5, 'Only here')) });
  for (const t of [other(10, 'my-x'), other(20, 'my-y')]) g.get('bkApply')(g.get('bkRead')(t), 'replace');
  g.get('bkUndo')();
  const left = [...g.mem.values()].some((v) => v.includes('Only here'));
  say(left, '1  a second restore keeps a way back to the state before the first', `after Undo: ${g.get('save').xp} XP, his own song still stored somewhere: ${left}`);
}
{
  const g = load({ koa_save_v1: save(9000) });
  reset(g);
  g.get('save').xp = 50;
  g.get('save').lessons = { a: { stars: 1 } };
  g.get('persist')();
  reset(g);
  let best = 0;
  for (let i = 0; i < 5; i++) {
    el(g, 'btnUndoReset').onclick();
    best = Math.max(best, g.get('save').xp);
    try {
      el(g, 'btnUndoSync').onclick();
    } catch (e) {}
    best = Math.max(best, g.get('save').xp);
  }
  say(best === 9000, '2  after two resets a button still leads back to the big save', `most XP any button brings back: ${best} of 9000`);
}
{
  const b = new Uint8Array(fs.readFileSync(new URL('../tests/fixtures/ode-voice.mid', import.meta.url))),
    F = { name: 'score.mid', buf: b.buffer.slice(b.byteOffset, b.byteOffset + b.length) },
    g = load({ koa_save_v1: save(5) });
  g.sb.scrollTo = () => {};
  g.sb.FileReader = function () {
    this.readAsArrayBuffer = (f) => {
      this.result = f.buf;
      queueMicrotask(() => this.onload());
    };
  };
  g.sb.F = [F];
  await g.run('impMany(F)');
  const s = g.run('mySongs')[0],
    h = '01'.repeat(s.n.length).slice(0, s.n.length);
  fix(g, s.id, h);
  await g.run('impMany(F)');
  const L = JSON.parse(g.mem.get('koa_songs_v1'));
  say(L.some((x) => hands(x) === h), '3  bringing in a file of the same name keeps the corrected hands', `songs: ${L.length}, corrections kept: ${L.some((x) => hands(x) === h)}`);
}
{
  const plays = (copies) => {
      const seed = { koa_save_v1: save(5000, { pad: 'x'.repeat(200000) }), koa_songs_v1: J([song('my-a', 5, 'A')]) + ' '.repeat(4550000) },
        g = load(seed, { full: 5000000, refuse: (k) => !copies && k === 'koa_save_good_v1' });
      let i = 0;
      for (; i < 260; i++) {
        g.get('save').xp++;
        g.get('save').pad += 'y'.repeat(1000);
        if (!g.get('persist')()) break;
      }
      return i;
    },
    a = plays(true),
    b = plays(false);
  say(a >= b, '4  on a nearly full device the safety copies give way to new progress', `saves of +1,000 characters before a refusal: ${a} with the copy, ${b} without`);
}
{
  const g = load({ koa_save_v1: save(5) });
  g.sb.document.body = { appendChild() {} };
  g.sb.File = function () {};
  g.sb.URL = { createObjectURL: () => 'blob:x', revokeObjectURL() {} };
  await el(g, 'btnFile').onclick();
  await wait(10);
  say(!g.mem.has('koa_backup_at'), '5  a backup file that never arrived is not noted as the last backup', `noted: ${g.mem.has('koa_backup_at')}`);
}
{
  const H = hub(),
    g = load({ ...CLOUD, koa_save_v1: save(100), ...lib(song('my-a', 10, 'T')) }, { fetch: H.fetch });
  await g.run('cloudSync()');
  await sync(g);
  H.hook = (m, p) => m === 'PUT' && /^songs/.test(p) && 502;
  fix(g, 'my-a', '0000');
  await sync(g);
  g.run('persist()');
  await g.run('cloudSync()');
  const st = g.run('saveStatus()');
  say(st.k !== 'ok', '6  the menu does not say "Backed up" while a correction is waiting', `menu: "${st.t}", waiting: ${g.run('songsPend()')}`);
}
{
  const H = hub(),
    s = song('my-a', 10, 'T');
  let full = false,
    g = load({ ...CLOUD, ...lib(s) }, { fetch: H.fetch, refuse: (k) => full && k === 'koa_songs_v1' });
  await sync(g);
  full = true;
  fix(g, 'my-a', '0000');
  await sync(g);
  g = load(Object.fromEntries(g.mem), { fetch: H.fetch });
  await sync(g);
  say(hands(H.song('my-a')) === '0000', '7  a correction the device refused but the cloud took is not sent back over', `cloud after reopening: ${hands(H.song('my-a'))} (corrected 0000, old 1011)`);
}
{
  const H = hub(),
    s = song('my-a', 10, 'T'),
    A = load({ ...CLOUD, ...lib(s) }, { fetch: H.fetch }),
    B = load({ ...CLOUD, ...lib(s) }, { fetch: H.fetch });
  await sync(A);
  await sync(B);
  fix(A, 'my-a', '0000');
  await sync(A);
  await wait(5);
  fix(B, 'my-a', '1111');
  for (const g of [B, A, B]) await sync(g);
  const all = [...A.run('mySongs'), ...B.run('mySongs')].map(hands);
  say(all.includes('0000') && all.includes('1111'), '8  one song corrected on two devices: both corrections kept', `on the devices: ${[...new Set(all)].join(', ')} (made: 0000 and 1111)`);
}
{
  const g = load({ koa_save_v1: save(100), ...lib(song('my-a', 10, 'A')) }),
    old = load(Object.fromEntries(g.mem));
  g.get('save').xp = 600;
  g.get('persist')();
  /* the same storage, now seen by the page that was opened earlier */
  old.mem.clear();
  for (const [k, v] of g.mem) old.mem.set(k, v);
  old.get('save').beat = false;
  old.get('persist')();
  const xp = JSON.parse(old.mem.get('koa_save_v1')).xp;
  say(xp === 600, '9  the game open twice: the older page does not wipe the newer progress', `stored XP: ${xp} of 600`);
}
{
  const g = load(lib(song('my-a', 10, 'A'), song('my-b', 10, 'B'))),
    old = load(Object.fromEntries(g.mem));
  /* the other window removes one song and brings in another */
  old.mem.set('koa_songs_gone', J(['my-a']));
  old.mem.set('koa_songs_v1', J([song('my-b', 10, 'B'), song('my-c', 11, 'C')]));
  fix(old, 'my-b', '0000');
  const L = JSON.parse(old.mem.get('koa_songs_v1'));
  say(L.map((x) => x.id).join() === 'my-b,my-c' && hands(L[0]) === '0000', '10 the game open twice: songs brought in or removed in the other window', `stored: ${L.map((x) => x.id)}`);
}
console.log(`${n} findings, ${open} open`);
process.exit(open ? 1 : 0);
