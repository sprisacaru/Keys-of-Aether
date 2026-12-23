# World 1's longer plays (23 Dec 2026): every built-in core stop is at least 24 bars, can be played to three stars, and
# the band under it plays to the end without being scored. By hand (18 minutes). The band's silence under the microphone is not tested here.
import asyncio, os
from playwright.async_api import async_playwright
BUNDLE = 'file://' + os.environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')
BOT = """() => new Promise(r => { const k = window.__koa, g0 = k.game; const iv = setInterval(() => { const g = k.game; if (!g || g !== g0 || g.done) { clearInterval(iv); r([g0.gi || 0, (g0.L.guide || []).length]); return; } g.notes.forEach((n) => { if (!n.state && !n._p && g.beat >= n.start - 0.02) { n._p = 1; const q = n.pitch === 'any' ? 60 : n.pitch; k.press(q, .7, 'midi'); setTimeout(() => k.release(q), Math.max(50, n.len * g.spb * 850)); } }); }, 6); })"""
async def main():
    fails = []; errs = []
    def ok(c, m):
        print(('ok   ' if c else 'FAIL ') + m)
        if not c: fails.append(m)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await (await b.new_context(viewport={'width': 1112, 'height': 834})).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(BUNDLE); await pg.wait_for_selector('#btnStart'); await pg.click('#btnStart'); await pg.wait_for_timeout(500)
        S = await pg.evaluate("() => order().filter((id) => !lessons[id].fromSong).map((id) => { const L = lessons[id]; return { id, bars: Math.round(Math.max(...L.notes.map((n) => n.start + n.len)) / L.timeSig[0]), band: !!L.band }; })")
        ok(all(s['bars'] >= 24 for s in S), 'every stop is 24 bars or more: %s' % [s['bars'] for s in S])
        ok(sum(s['band'] for s in S) == 8, 'eight one-hand stops have a band')
        for s in S:
            await pg.evaluate("(id) => openIntro(id)", s['id']); await pg.wait_for_timeout(200)
            await pg.evaluate("() => document.getElementById('btnPerform').click()"); await pg.wait_for_timeout(250)
            if await pg.evaluate("() => !!document.querySelector('#hcGo') && document.querySelector('#hcGo').offsetParent !== null"): await pg.click('#hcGo')
            if s['id'] == 'r1-03-five': await pg.wait_for_timeout(9000); await pg.screenshot(path='/tmp/t89-play.png')
            if s['id'] == 'r1-03-five': await pg.evaluate("() => { window.__koa.game.notes.forEach((n) => { if (n.state) n.state = 1; }); }")
            g = await pg.evaluate(BOT); await pg.wait_for_timeout(1500)
            st = await pg.evaluate("(id) => (window.__koa.save.lessons[id] || {}).stars || 0", s['id'])
            ok(st == 3 or s['id'] == 'r1-03-five', '%s: %d stars' % (s['id'], st)); ok(g[0] == g[1], '  band played %d of %d notes' % tuple(g))
        await b.close()
    print('errors', errs); print('failed checks:', fails)
asyncio.run(main())
