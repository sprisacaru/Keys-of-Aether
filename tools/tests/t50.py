import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width':1112,'height':740}, has_touch=True); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('file:///home/claude/koa-bundle/index.html'); await pg.click('#btnArcade'); await pg.wait_for_selector('#arcade.on')
        for look in ['stage', 'clean', 'noir', 'neon', 'ember']:
            await pg.evaluate(f"() => {{ window.__koa.save.look = '{look}'; window.__koa.startArcade('elise', 3); }}")
            await pg.evaluate('''() => new Promise(r => { const k = window.__koa; const iv = setInterval(() => { const g = k.game; for (const n of g.notes) if (!n.state && !n._p && g.beat >= n.start - 0.02) { n._p = 1; k.press(n.pitch, .7, 'midi'); setTimeout(() => k.release(n.pitch), 120); } if (g.beat > 21.9) { clearInterval(iv); setTimeout(r, 60); } }, 8); })''')
            await pg.screenshot(path=f'/tmp/look-{look}.png'); await pg.click('#btnQuit')
        await pg.evaluate("() => window.__koa.startArcade('ode', 0)"); t0 = await pg.inner_text('#btnLook'); await pg.click('#btnLook'); print('button:', t0, '->', await pg.inner_text('#btnLook'))
        print('errors', errs); await b.close()
asyncio.run(main())
