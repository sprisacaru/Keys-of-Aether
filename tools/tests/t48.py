import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=__import__('os').environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width':1112,'height':740}, has_touch=True); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('file://' + __import__('os').environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')); await pg.click('#btnArcade'); await pg.wait_for_selector('#arcade.on')
        await pg.evaluate("() => window.__koa.startArcade('ode', 3)")
        await pg.evaluate('''() => new Promise(r => { const k = window.__koa; const iv = setInterval(() => { const g = k.game; for (const n of g.notes) if (!n.state && !n._p && g.beat >= n.start - 0.02) { n._p = 1; k.press(n.pitch, .7, 'midi'); setTimeout(() => k.release(n.pitch), 120); } if (g.combo === 25 || g.beat > 40) { clearInterval(iv); setTimeout(r, 120); } }, 8); })''')
        await pg.screenshot(path='/tmp/J1.png'); print('samples decoded:', await pg.evaluate("() => window.__koa.samples"), '| shake class:', await pg.eval_on_selector('#cv', 'e => e.className'))
        await pg.click('#btnQuit'); await pg.evaluate("() => { const k = window.__koa; k.save.shrines['ln-r1-01'] = true; return k.openHub('arcade', 'cards'); }"); await pg.screenshot(path='/tmp/J2.png', full_page=True)
        print('people:', await pg.evaluate("() => (document.getElementById('hubBody').textContent.match(/People · \\d+ of \\d+/)||[''])[0]")); await pg.click('#hubTabs button[data-tab=\"card\"]'); print('week:', await pg.evaluate("() => (document.getElementById('hubBody').textContent.match(/This week · [^·]*/)||[''])[0]"))
        print('errors', errs); await b.close()
asyncio.run(main())
