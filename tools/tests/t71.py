# The save merge, checked with many random saves: merging a with b gives the same as b with a, merging a save
# with itself changes nothing, and a merge never lowers stars, best scores, unlocks, warm-up days or XP.
# Also: a newer reset wins outright, and this device's own settings (mic delay, echo, beat) stay its own.
# Run: KOA_BUNDLE=... KOA_CHROME=... python3 tools/tests/t71.py [number of random pairs, default 400]
import asyncio, os, sys, json
from playwright.async_api import async_playwright
BUNDLE = 'file://' + os.environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')
N = int(sys.argv[1]) if len(sys.argv) > 1 else 400
GEN = r'''
(() => {
  let s = 12345;
  const R = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648),
    I = (n) => Math.floor(R() * n), P = (p) => R() < p, pick = (a) => a[I(a.length)],
    day = () => '2026-' + String(10 + I(3)).padStart(2, '0') + '-' + String(1 + I(28)).padStart(2, '0'),
    LES = ['r1-01-landmarks', 'r1-02-steps', 'r1-03-five', 'r1-07-boss-ode', 'trial-r1'],
    SONGS = ['ode', 'clair', 'saints', 'my-abc123'], THEMES = ['neon', 'ember', 'emerald', 'gold', 'ice'],
    SH = ['ln-r1-01', 'feel-r1-01-landmarks', 'heard-r1-01-landmarks', 'colour-r1', 'shrine-2'],
    OWN = ['ice', 'sunset', 'epiano', 'song-allofme', 'my:my-abc123'];
  window.__rndSave = (seed) => {
    s = seed;
    const o = { xp: I(5000), reps: I(40), stats: {}, lessons: {}, shrines: {}, owned: {}, streak: { last: day(), count: I(9) } };
    for (const k of ['technique', 'reading', 'ear', 'theory', 'rhythm']) if (P(0.8)) o.stats[k] = I(60);
    for (const id of LES) if (P(0.6)) {
      const r = { stars: I(4), best: I(101) };
      for (const t of ['fast', 'blind', 'slow', 'take']) if (P(0.25)) r[t] = true;
      o.lessons[id] = r;
    }
    for (const k of SH) if (P(0.4)) o.shrines[k] = true;
    for (const k of OWN) if (P(0.3)) o.owned[k] = k.startsWith('my:') ? pick([600, 1000, 1500]) : true;
    if (P(0.7)) {
      o.arcade = { xp: I(4000), theme: pick(THEMES), songs: {}, v: 2 };
      for (const id of SONGS) if (P(0.7)) {
        o.arcade.songs[id] = {};
        for (const d of [0, 1, 2, 3, 4, 5]) if (P(0.5)) {
          const sc = I(3) * 1000;
          o.arcade.songs[id][d] = { step: I(3), stars: I(6), score: sc, fc: P(0.2), ghost: sc ? [I(9), I(9)] : null };
          if (P(0.4)) { const ds = {}; for (let j = 0; j < 1 + I(5); j++) ds[day()] = I(101); o.arcade.songs[id][d].days = ds; }
        }
      }
    }
    if (P(0.6)) {
      o.warm = { start: day(), days: {}, bpm: { R: 60 + I(40), L: 60 + I(40) }, stage: {}, prog: I(4), bonus: {} };
      for (let i = 0; i < 6; i++) if (P(0.6)) o.warm.days[day()] = 1 + I(7);
      for (const k of ['a', 'b']) if (P(0.5)) o.warm.stage[k] = I(5);
      if (P(0.3)) o.warm.bonus['2026-W' + (40 + I(5))] = 1;
    }
    if (P(0.6)) {
      o.heart = {};
      for (const id of SONGS) if (P(0.5)) {
        const r = (o.heart[id] = { p: {}, x: {}, days: {}, runs: {}, best: {} }), T = () => 1000 + I(9) * 100;
        for (const k of ['a1', 'a2', 'b']) if (P(0.6)) r.p[k] = { lv: I(8), t: T(), b: I(5) };
        for (const k of ['seen:a1:0', 'join:a1-a2', 'start', 'dist']) if (P(0.5)) r.x[k] = T();
        for (let i = 0; i < 4; i++) if (P(0.5)) r.days[day()] = T();
        for (let i = 0; i < 4; i++) if (P(0.5)) r.runs[T()] = { ok: I(2), pc: 50 + I(50) };
        for (const k of ['h', 'k', 'kl']) if (P(0.4)) r.best[k] = T();
      }
    }
    if (P(0.5)) o.week = { k: '2026-W' + (40 + I(3)), x0: I(4000) };
    if (P(0.5)) o.daily = { d: day(), r: I(2), a: I(2), f: I(2), c: I(2) };
    if (P(0.5)) o.sound = pick(['grand', 'epiano', 'synth']);
    if (P(0.5)) o.sheet = P(0.5);
    if (P(0.3)) o.handSkip = P(0.5);
    if (P(0.5)) o.prefAt = { theme: 1 + I(3) * 1000, sound: 1 + I(3) * 1000, sheet: 1 + I(3) * 1000, handSkip: 1 + I(3) * 1000 };
    if (P(0.15)) o.resetAt = 1 + I(3);
    o.micLag = I(200); o.echo = pick(['auto', 'on', 'off']); o.beat = P(0.5);
    return o;
  };
  const DEV = ['micLag', 'echo', 'beat'],
    canon = (v) => Array.isArray(v) ? v.map(canon) : v && typeof v === 'object'
      ? Object.keys(v).sort().reduce((o, k) => ((o[k] = canon(v[k])), o), {}) : v,
    norm = (x) => { const o = JSON.parse(JSON.stringify(Object.assign(blank(), x))); DEV.forEach((k) => delete o[k]); if (o.arcade) arcMig(o.arcade); return JSON.stringify(canon(o)); },
    M = (a, b) => window.__koa.mergeSaves(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)));
  window.__check = (seedA, seedB) => {
    const a = __rndSave(seedA), b = __rndSave(seedB), ab = M(a, b), ba = M(b, a), aa = M(a, a), bad = [];
    if (norm(ab) !== norm(ba)) {
      const x = JSON.parse(norm(ab)), y = JSON.parse(norm(ba));
      bad.push('order matters: ' + Object.keys(Object.assign({}, x, y)).filter((k) => JSON.stringify(x[k]) !== JSON.stringify(y[k])).join(','));
    }
    if (norm(aa) !== norm(a)) {
      const x = JSON.parse(norm(aa)), y = JSON.parse(norm(a));
      bad.push('self-merge changed: ' + Object.keys(Object.assign({}, x, y)).filter((k) => JSON.stringify(x[k]) !== JSON.stringify(y[k])).join(','));
    }
    for (const k of DEV) if (ab[k] !== a[k]) bad.push('device setting ' + k + ' not kept');
    const ra = a.resetAt || 0, rb = b.resetAt || 0;
    if (ra !== rb) {
      if ((ab.resetAt || 0) !== Math.max(ra, rb)) bad.push('newer reset did not win');
      return bad;
    }
    const lo = (m, k, x, y) => { if ((x || 0) > (m || 0) || (y || 0) > (m || 0)) bad.push('lowered ' + k); };
    lo(ab.xp, 'xp', a.xp, b.xp); lo(ab.reps, 'reps', a.reps, b.reps);
    for (const k in Object.assign({}, a.stats, b.stats)) lo(ab.stats[k], 'stats.' + k, a.stats[k], b.stats[k]);
    for (const id in Object.assign({}, a.lessons, b.lessons)) {
      const m = ab.lessons[id] || {}, x = a.lessons[id] || {}, y = b.lessons[id] || {};
      lo(m.stars, 'stars ' + id, x.stars, y.stars); lo(m.best, 'best ' + id, x.best, y.best);
      for (const t of ['fast', 'blind', 'slow', 'take']) if ((x[t] || y[t]) && !m[t]) bad.push('lost ' + t + ' on ' + id);
    }
    for (const k in Object.assign({}, a.shrines, b.shrines)) if (!ab.shrines[k]) bad.push('lost shrine ' + k);
    for (const k in Object.assign({}, a.owned, b.owned)) if (!ab.owned[k]) bad.push('lost unlock ' + k);
    const A = a.arcade || { songs: {} }, B = b.arcade || { songs: {} }, C = ab.arcade || { songs: {} };
    lo(C.xp, 'arcade xp', A.xp, B.xp);
    for (const id in Object.assign({}, A.songs, B.songs)) for (const d of [0, 1, 2, 3, 4, 5]) {
      const x = (A.songs[id] || {})[d], y = (B.songs[id] || {})[d], m = (C.songs[id] || {})[d] || {};
      if (!x && !y) continue;
      for (const f of ['stars', 'score', 'step']) lo(m[f], 'arcade ' + id + ' rung ' + d + ' ' + f, (x || {})[f], (y || {})[f]);
      if (((x || {}).fc || (y || {}).fc) && !m.fc) bad.push('lost full combo');
      for (const r of [x, y]) if (r && r.days) for (const k in r.days) if (((m.days || {})[k] || 0) < r.days[k]) bad.push('lowered a day of progress');
    }
    const WA = a.warm, WB = b.warm, WC = ab.warm;
    if (WA || WB) {
      for (const W of [WA, WB]) if (W) for (const d in W.days) if (((WC.days[d] || 0) & W.days[d]) !== W.days[d]) bad.push('lost warm-up day ' + d);
      for (const k of ['R', 'L']) lo(WC.bpm[k], 'warm-up speed ' + k, (WA || { bpm: {} }).bpm[k], (WB || { bpm: {} }).bpm[k]);
      for (const W of [WA, WB]) if (W) for (const k in W.bonus) if (!WC.bonus[k]) bad.push('lost warm-up bonus');
    }
    return bad;
  };
})()
'''
async def main():
    errs = []; fails = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox'])
        pg = await b.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto(BUNDLE); await pg.wait_for_selector('#btnStart'); await pg.evaluate(GEN)
        res = await pg.evaluate("(n) => { const out = []; for (let i = 0; i < n; i++) out.push(__check(1000 + i * 7, 5000 + i * 13)); return out; }", N)
        for r in res:
            for m in r: fails[m] = fails.get(m, 0) + 1
        # a few cases spelled out
        CASES = '''() => { const M = window.__koa.mergeSaves, B = () => Object.assign(blank(), { xp: 0 }), out = [];
          const ember = Object.assign(B(), { arcade: { xp: 900, theme: 'ember', songs: {}, v: 2 }, sound: 'epiano' });
          let m = M(B(), JSON.parse(JSON.stringify(ember)));
          out.push(['a new device takes the theme and piano sound chosen on the other', (m.arcade || {}).theme === 'ember' && m.sound === 'epiano']);
          const mine = Object.assign(B(), { arcade: { xp: 0, theme: 'neon', songs: {}, v: 2 }, prefAt: { theme: 200 } }), theirs = Object.assign(B(), { arcade: { xp: 0, theme: 'ember', songs: {}, v: 2 }, prefAt: { theme: 100 } });
          out.push(['the choice made last wins, on both devices', M(mine, theirs).arcade.theme === 'neon' && M(theirs, mine).arcade.theme === 'neon']);
          const t1 = Object.assign(B(), { lessons: { x: { stars: 2, best: 80, take: true } } }), t2 = Object.assign(B(), { lessons: { x: { stars: 3, best: 70 } } });
          m = M(t2, t1).lessons.x; out.push(['a stop keeps every badge and the best of each number', m.take === true && m.stars === 3 && m.best === 80]);
          const r5 = Object.assign(B(), { arcade: { xp: 0, theme: 'neon', v: 2, songs: { s: { 5: { stars: 2, score: 10 } } } } });
          out.push(['an Arcade rung this version does not list is kept', M(B(), r5).arcade.songs.s[5].stars === 2 && M(r5, Object.assign(B(), { arcade: { xp: 0, songs: { s: { 0: { stars: 1 } } }, v: 2 } })).arcade.songs.s[5].stars === 2]);
          const noSound = Object.assign(B(), { xp: 1 }); delete noSound.sound; m = M(B(), noSound);
          out.push(['a choice neither side made keeps its starting value', m.sound === 'grand' && M(noSound, B()).sound === 'grand']);
          const many = (n0) => { const o = {}; for (let i = 0; i < 40; i++) o['2026-' + String(9 + Math.floor((n0 + i) / 28)).padStart(2, '0') + '-' + String(1 + ((n0 + i) % 28)).padStart(2, '0')] = 50 + (i % 7); return o; };
          const d1 = Object.assign(B(), { arcade: { xp: 0, v: 2, songs: { s: { 0: { stars: 1, days: many(0) } } } } }), d2 = Object.assign(B(), { arcade: { xp: 0, v: 2, songs: { s: { 0: { stars: 1, days: many(30) } } } } });
          const dm = M(d1, d2).arcade.songs.s[0].days, dk = Object.keys(dm).sort();
          out.push(['progress keeps the newest 60 days, the same on both devices', dk.length === 60 && dk[59] === Object.keys(many(30)).sort()[39] && JSON.stringify(dm) === JSON.stringify(M(d2, d1).arcade.songs.s[0].days)]);
          return out; }'''
        for m, good in await pg.evaluate(CASES):
            print(('ok   ' if good else 'FAIL ') + m)
            if not good: fails[m] = 1
        await b.close()
    print(N, 'random pairs merged both ways and with themselves')
    for m, c in sorted(fails.items(), key=lambda x: -x[1])[:25]: print('FAIL', m, '(%d pairs)' % c)
    print('failed checks:', sorted(fails)[:10]); print('errors', errs)
asyncio.run(main())
