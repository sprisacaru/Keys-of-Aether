# The road to All of Me (3 Dec 2026): six steps worked out from the save (no new saved field), shown in
# Backstage and as a chip on the menu that opens it. A stand-in for his file is a bare record with only a title:
# no notes (his files never enter the repo).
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
        ctx = await b.new_context(viewport={'width': 1112, 'height': 834}, has_touch=True); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(BUNDLE); await pg.wait_for_selector('#btnStart'); await pg.evaluate("() => localStorage.clear()"); await pg.reload(); await pg.wait_for_selector('#btnStart'); await pg.click('#btnStart'); await pg.wait_for_timeout(400)
        at = "() => roadAom().at"
        ok(await pg.evaluate(at) == 0, 'a new player is on step 1')
        chip = await pg.text_content('#tsRoad')
        ok('step 1 of 6' in chip, 'the menu chip says where he is: %s' % chip)
        await pg.evaluate("() => { const s = window.__koa.save; order().forEach(id => { s.lessons[id] = Object.assign(s.lessons[id] || {}, { stars: 1 }); }); }")
        ok(await pg.evaluate(at) == 1, 'region 1 cleared: step 2, the four chords')
        await pg.evaluate("() => { const s = window.__koa.save; s.warm = s.warm || {}; s.warm.stage = { 0: WSTAGE.length }; }")
        ok(await pg.evaluate(at) == 2, 'chord drill climbed: step 3, one piece by heart')
        await pg.evaluate("() => { heartPut('ode').best.h = 5; }")
        ok(await pg.evaluate(at) == 3, 'Ode to Joy by heart: step 4, his file')
        await pg.evaluate("() => { ARC.push({ id: 'my:test-aom', mine: true, title: 'All of Me', slot: 'song-allofme', levels: [] }); }")
        ok(await pg.evaluate(at) == 4, 'file brought in: step 5, the rungs')
        await pg.evaluate("() => { arcSave().songs['my:test-aom'] = { 0: { stars: 2, score: 1 }, 1: { stars: 1, score: 1 }, 4: { stars: 1, score: 1 }, 2: { stars: 3, score: 1 }, 3: { stars: 1, score: 1 } }; }")
        ok(await pg.evaluate(at) == 5, 'every rung has a star: step 6')
        await pg.evaluate("() => { arcSave().songs['my:test-aom'][3].stars = 5; }")
        ok(await pg.evaluate(at) == 5, 'stars do not finish the road: it ends without the game')
        await pg.evaluate("() => { const r = heartPut('my:test-aom'); r.best.h = 5; r.best.k = 6; renderToday(); }")
        ok(await pg.evaluate(at) == 6 and 'by heart, and kept' in await pg.text_content('#todayStrip'), 'All of Me from memory, and still there later: the road is done')
        await pg.evaluate("() => { delete save.heart['my:test-aom']; arcSave().songs['my:test-aom'][3].stars = 1; show('title'); renderToday(); }"); await pg.wait_for_timeout(300); await pg.screenshot(path='/tmp/t79-menu.png')
        await pg.click('#tsRoad'); await pg.wait_for_timeout(500)
        card = await pg.evaluate("() => { const c = document.getElementById('roadAom'); return c && c.offsetParent ? c.textContent : ''; }")
        ok('step 6 of 6' in card and 'Expert 1' in card, 'the chip opens Backstage with the road: %s' % card[:80])
        await pg.screenshot(path='/tmp/t79-road.png')
        ok('roadAom' not in await pg.evaluate("() => JSON.stringify(window.__koa.save)"), 'nothing about the road is stored')
        await b.close()
    print('errors', errs); print('failed checks:', fails)
asyncio.run(main())
