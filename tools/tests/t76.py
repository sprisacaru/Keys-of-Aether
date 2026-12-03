# Progress: each run on an Arcade rung keeps that day's best accuracy (one number per song, rung and day), days
# older than 60 are dropped, two devices merge day by day, and the song's details show a small chart of the last
# 60 days for each rung played.
import asyncio, os
from playwright.async_api import async_playwright
BUNDLE = 'file://' + os.environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')
BOT = '''([skip]) => new Promise(r => { const k = window.__koa; const iv = setInterval(() => { const g = k.game; if (!g) { clearInterval(iv); r(); return; } g.notes.forEach((n, i) => { if (!n.state && !n._p && g.beat >= n.start - 0.02) { n._p = 1; if (skip && i % skip === 0) return; const p = n.pitch === 'any' ? 60 : n.pitch; k.press(p, .7, 'midi'); setTimeout(() => k.release(p), 80); } }); }, 8); })'''
async def main():
    fails = []; errs = []
    def ok(c, m):
        print(('ok   ' if c else 'FAIL ') + m)
        if not c: fails.append(m)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 1112, 'height': 834}, has_touch=True); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(BUNDLE); await pg.wait_for_selector('#btnStart'); await pg.evaluate("() => localStorage.clear()"); await pg.reload(); await pg.wait_for_selector('#btnStart'); await pg.click('#btnStart'); await pg.wait_for_timeout(500)
        # an old record with days 70 and 10 days ago
        old = await pg.evaluate("""() => { const d = (n) => new Date(Date.now() - n * 864e5).toLocaleDateString('en-CA'); const A = window.__koa.save.arcade = window.__koa.save.arcade || { xp: 0, songs: {}, theme: 'neon', v: 2 };
            A.songs.ode = { 0: { stars: 1, score: 100, days: { [d(70)]: 40, [d(10)]: 55 } } }; return { d70: d(70), d10: d(10), t: d(0) }; }""")
        async def run(skip):
            await pg.evaluate("() => window.__koa.startArcade('ode', 0)")
            if await pg.evaluate("() => document.querySelector('#hcGo') && document.querySelector('#hcGo').offsetParent !== null"): await pg.click('#hcGo')
            await pg.evaluate("() => { window.__koa.game.spb /= 2; }")
            await pg.evaluate(BOT, [skip]); await pg.wait_for_selector('#arcRes.on', timeout=180000); await pg.wait_for_timeout(300)
            return await pg.evaluate("() => ({ days: window.__koa.save.arcade.songs.ode[0].days, pct: document.getElementById('arPct').textContent })")
        r1 = await run(0)
        ok(r1['days'].get(old['t']) == int(r1['pct'][:-1]) == 100, 'a clean run keeps 100%% for today: %s' % r1['days'])
        ok(old['d70'] not in r1['days'] and r1['days'].get(old['d10']) == 55, 'a day older than 60 is dropped; one 10 days ago is kept')
        r2 = await run(5)
        ok(r2['days'][old['t']] == 100 and int(r2['pct'][:-1]) < 100, 'a worse run the same day leaves the best (%s today)' % r2['pct'])
        stored = await pg.evaluate("() => JSON.parse(localStorage.getItem('koa_save_v1')).arcade.songs.ode[0].days")
        ok(stored == r2['days'], 'the days are in the stored save')
        # the chart in the song's details
        await pg.click('#arList'); await pg.wait_for_timeout(300)
        ch = await pg.evaluate("() => { const row = [...document.querySelectorAll('#arcList .song')].find(r => r.querySelector('[data-song=\"ode\"]')); const c = row.querySelector('.prog'); return c && { dots: c.querySelectorAll('circle').length, lines: c.querySelectorAll('polyline').length, key: c.querySelector('.progK').textContent }; }")
        ok(ch and ch['dots'] == 2 and ch['lines'] == 1 and ch['key'] == 'Easy', 'the details show the chart: two days on Easy joined by a line: %s' % ch)
        other = await pg.evaluate("() => { const row = [...document.querySelectorAll('#arcList .song')].find(r => r.querySelector('[data-song=\"saints\"]')); return !!row.querySelector('.prog'); }")
        ok(not other, 'a song never played has no chart')
        await pg.evaluate("() => document.querySelector('#arcList .song details').open = true")
        # merge: day by day, larger wins
        m = await pg.evaluate("""() => { const M = window.__koa.mergeSaves, B = () => Object.assign(blank(), { xp: 0 });
            const a = Object.assign(B(), { arcade: { xp: 0, v: 2, songs: { ode: { 0: { stars: 1, days: { '2026-11-01': 70, '2026-11-02': 40 } } } } } }), c = Object.assign(B(), { arcade: { xp: 0, v: 2, songs: { ode: { 0: { stars: 2, days: { '2026-11-02': 90, '2026-11-03': 60 } } } } } });
            return M(a, c).arcade.songs.ode[0].days; }""")
        ok(m == {'2026-11-01': 70, '2026-11-02': 90, '2026-11-03': 60}, 'two devices merge day by day, keeping the better of each: %s' % m)
        await b.close()
    print('failed checks:', fails); print('errors', errs)
asyncio.run(main())
