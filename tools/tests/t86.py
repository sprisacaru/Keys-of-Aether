# The day streak runs out by itself (23 Dec 2026): it used to keep showing the old count until the next finished
# run. A save last played a week ago shows no streak on the menu and 0 on the Warm-up and Backstage screens; one
# played yesterday still shows; and coming back to a game left open refreshes the menu.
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
        await pg.goto(BUNDLE); await pg.wait_for_selector('#btnStart')
        async def load(ago):
            await pg.evaluate("(n) => { const s = window.__koa.save; s.streak = { last: dayBefore(today(), n), count: 3 }; persist(); }", ago)
            await pg.reload(); await pg.wait_for_selector('#btnStart'); await pg.wait_for_timeout(400)
            return await pg.evaluate("async () => { const m = (document.querySelector('#todayStrip .streak') || {}).textContent || ''; show('warm'); renderWarm(); const w = document.querySelector('.wBigN').textContent; await openHub('title', 'card'); const h = document.querySelector('#hub').textContent.match(/day streak (\\d+)/); show('title'); return [m, w, h && h[1]]; }")
        r = await load(7); ok(r == ['', '0', '0'], 'last played a week ago: no streak anywhere: %s' % r)
        r = await load(1); ok(r == ['3-day streak', '3', '3'], 'played yesterday: the streak still shows: %s' % r)
        await pg.evaluate("() => { window.__koa.save.streak.last = dayBefore(today(), 7); document.dispatchEvent(new Event('visibilitychange')); }")
        ok(await pg.evaluate("() => !document.querySelector('#todayStrip .streak')"), 'returning to a game left open refreshes the menu')
        await b.close()
    print('errors', errs); print('failed checks:', fails)
asyncio.run(main())
