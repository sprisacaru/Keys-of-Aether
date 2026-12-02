import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=__import__('os').environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width':1112,'height':740}, has_touch=True); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('console: ' + m.text[:160]) if 'engraving' in m.text else None)
        await pg.add_init_script('window.__koaCard = true'); await pg.goto('file://' + __import__('os').environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')); await pg.click('#btnArcade'); await pg.wait_for_selector('#arcade.on')
        await pg.evaluate("() => window.__koa.startArcade('elise', 0)"); await pg.wait_for_timeout(500); await pg.screenshot(path='/tmp/Z_card.png')
        b0 = await pg.evaluate("() => window.__koa.game.beat"); await pg.wait_for_timeout(700); print('held while card is up:', b0 == await pg.evaluate("() => window.__koa.game.beat"), '|', (await pg.inner_text('#hcText'))[:150].replace('\n',' / '), '|', await pg.inner_text('#hcBlack'))
        await pg.click('#hcGo'); await pg.wait_for_timeout(400); print('running after OK:', await pg.evaluate("() => window.__koa.game.beat") > b0); await pg.click('#btnQuit')
        PLAY = '''(until) => new Promise(r => { const k = window.__koa; const iv = setInterval(() => { const g = k.game; for (const n of g.notes) if (!n.state && !n._p && g.beat >= n.start - 0.02) { n._p = 1; k.press(n.pitch, .7, 'midi'); setTimeout(() => k.release(n.pitch), 120); } if (g.beat > until) { clearInterval(iv); setTimeout(r, 60); } }, 8); })'''
        print('sheet music by default:', await pg.inner_text('#btnSheet')); await pg.evaluate("() => { window.__koa.save.sheet = true; window.__koa.startArcade('elise', 3); }"); await pg.click('#hcGo'); await pg.evaluate(PLAY, 21.9); await pg.screenshot(path='/tmp/Z_on.png'); print('engraved', await pg.evaluate("() => window.__koa.engraved"))
        await pg.click('#btnSheet'); await pg.evaluate(PLAY, 30); await pg.screenshot(path='/tmp/Z_off.png'); print('sheet label:', await pg.inner_text('#btnSheet')); await pg.click('#btnSheet'); await pg.click('#btnQuit')
        await pg.evaluate("() => { document.getElementById('arcBack').click(); document.getElementById('btnStart').click(); }"); await pg.wait_for_selector('#map.on'); await pg.evaluate("() => { window.__koa.openIntro('r1-08-heroic-ode'); document.getElementById('btnPerform').click(); }"); await pg.wait_for_timeout(400); await pg.screenshot(path='/tmp/Z_jcard.png'); await pg.click('#hcGo'); await pg.evaluate(PLAY, 7); await pg.screenshot(path='/tmp/Z_journey.png')
        print('errors', errs); await b.close()
asyncio.run(main())
