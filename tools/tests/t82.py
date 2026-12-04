# The menu glow follows the day (4 Dec 2026): the Warm-up door glows until today's three drills are done, then
# Journey and Arcade glow. And Backstage shows where the XP went: earned, each purchase with its price, left.
import asyncio, os
from playwright.async_api import async_playwright
BUNDLE = 'file://' + os.environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')
async def main():
    fails = []; errs = []
    def ok(c, m):
        print(('ok   ' if c else 'FAIL ') + m)
        if not c: fails.append(m)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox'])
        pg = await (await b.new_context(viewport={'width': 1112, 'height': 834})).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(BUNDLE); await pg.wait_for_selector('#btnStart'); await pg.evaluate("() => localStorage.clear()"); await pg.reload(); await pg.wait_for_selector('#btnStart')
        glow = "() => { show('title'); return ['btnWarm', 'btnStart', 'btnArcade'].filter((id) => document.getElementById(id).classList.contains('first')); }"
        ok(await pg.evaluate(glow) == ['btnWarm'], 'a fresh day: only the Warm-up glows')
        await pg.evaluate("() => { const w = window.__koa.warmSave(); w.days[today()] = 1 | 2 | 8 | 16; }")
        ok(await pg.evaluate(glow) == ['btnWarm'], 'two of three drills done: still the Warm-up')
        await pg.evaluate("() => { const w = window.__koa.warmSave(); w.days[today()] |= 4; }")
        ok(await pg.evaluate(glow) == ['btnStart', 'btnArcade'], 'all three done: Journey and Arcade glow, not the Warm-up')
        await pg.screenshot(path='/tmp/t82-menu.png')
        x = await pg.evaluate("""async () => { const s = window.__koa.save; s.xp = 1500; s.owned = Object.assign(s.owned || {}, { 'my:test-song': 600, 'theme-ember': true }); await openHub('title', 'card');
            const c = document.getElementById('xpCard'); return { t: c ? c.textContent : '', w: wallet(), sp: spent(), tot: totalXp() }; }""")
        ok(x['tot'] - x['sp'] == x['w'] and 'One of your files (your file, unlocked) · 600 XP' in x['t'] and ('%s to spend' % format(x['w'], ',')) in x['t'], 'Backstage lists what the XP bought: %s' % x['t'][:200])
        await b.close()
    print('errors', errs); print('failed checks:', fails)
asyncio.run(main())
