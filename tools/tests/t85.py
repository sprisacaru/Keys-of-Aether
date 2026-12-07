# Rhythm on the audio clock (6 Dec 2026). The Learn pages' pulse, the click and count-in, the drum beat and the
# Feel playback are all scheduled ahead on the audio clock, so they are evenly spaced and land with what is drawn.
# The Learn pulse no longer ticks on its own while he reads: it plays a few bars when asked. Lesson 4 shows the
# time signature (4/4 and 3/4) with its beats lighting in time.
import asyncio, os
from playwright.async_api import async_playwright
BUNDLE = 'file://' + os.environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')
REC = """() => { window.__T = []; const wrap = (name) => { const f = window[name] || eval(name); const g = (...a) => { const at = a[name === 'tone' ? 4 : name === 'click' ? 2 : 1]; window.__T.push({ k: name, s: ctx.currentTime + Math.max(0, at || 0), strong: !!a[0] }); return f(...a); }; eval(name + ' = g'); }; ['click', 'kick'].forEach(wrap); }"""
def gaps(ts):
    return [round((b - a) * 1000, 1) for a, b in zip(ts, ts[1:])]
async def main():
    fails = []; errs = []
    def ok(c, m):
        print(('ok   ' if c else 'FAIL ') + m)
        if not c: fails.append(m)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await (await b.new_context(viewport={'width': 1112, 'height': 834})).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(BUNDLE); await pg.wait_for_selector('#btnStart'); await pg.evaluate("() => localStorage.clear()"); await pg.reload(); await pg.wait_for_selector('#btnStart'); await pg.click('#btnStart'); await pg.wait_for_timeout(400)
        await pg.evaluate("() => initAudio()")
        await pg.evaluate(REC)
        # Learn page 2 (the pulse): silent until asked
        await pg.evaluate("() => { openShrine('ln-r1-04'); shrine.step = 1; renderShrine(); }"); await pg.wait_for_timeout(1500)
        ok(await pg.evaluate("() => window.__T.length") == 0, 'the pulse page does not tick on its own while he reads')
        await pg.evaluate("() => [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Hear the pulse')).click()")
        await pg.wait_for_timeout(int(60000 / 84 * 16) + 800)
        ts = await pg.evaluate("() => window.__T.filter((t) => t.k === 'click').map((t) => t.s)")
        g = gaps(ts)
        print('pulse gaps ms:', g[:8])
        ok(len(ts) == 16, 'it plays four bars of four, then stops (%d clicks)' % len(ts))
        ok(g and max(abs(x - 60000 / 84) for x in g) < 3, 'the clicks are evenly spaced on the audio clock (within 3 ms of %.1f)' % (60000 / 84))
        # the time signature page
        await pg.evaluate("() => { window.__T = []; shrine.step = 3; renderShrine(); }"); await pg.wait_for_timeout(200)
        v = await pg.evaluate("() => ({ tsig: shrine.tsig, tall: document.getElementById('sv').classList.contains('tall'), btns: [...document.querySelectorAll('button')].map((b) => b.textContent).filter((t) => t.startsWith('▶ Hear')) })")
        ok(v['tsig'] and v['tall'] and v['btns'] == ['▶ Hear 4/4', '▶ Hear 3/4'], 'page 4 shows the time signature picture with Hear 4/4 and Hear 3/4: %s' % v)
        await pg.evaluate("() => [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Hear 3/4')).click()"); await pg.wait_for_timeout(int(60000 / 84 * 12) + 800)
        n3 = await pg.evaluate("() => window.__T.filter((t) => t.k === 'click').length")
        ok(n3 == 12, '3/4 plays four bars of three (%d clicks)' % n3)
        # the check question "grouped in 3 or in 4?": it plays, with a strong beat every three
        await pg.evaluate("() => { window.__T = []; shrine.step = 1; renderShrine(); shrine.quiz = true; shrine.q = shrine.S.quiz.findIndex((q) => /grouped in 3/.test(q.q)); renderShrine(); }"); await pg.wait_for_timeout(200)
        await pg.evaluate("() => [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Hear the beat')).click()"); await pg.wait_for_timeout(int(60000 / 84 * 12) + 800)
        q = await pg.evaluate("() => ({ s: window.__T.filter((t) => t.k === 'click').map((t) => t.strong ? 1 : 0), shown: document.getElementById('sv').style.display })")
        ok(q['s'] == [1, 0, 0] * 4 and q['shown'] == 'block', 'the check\'s "3 or 4" plays four bars with a strong ONE every three, circles showing: %s' % q)
        await pg.evaluate("() => { shrine = null; show('title'); }")
        # the count-in and click in a game: evenly spaced, no burst at the start
        await pg.evaluate("() => { window.__T = []; window.__koa.startArcade('ode', 3); }"); await pg.wait_for_timeout(200)
        if await pg.evaluate("() => document.querySelector('#hcGo') && document.querySelector('#hcGo').offsetParent !== null"): await pg.click('#hcGo')
        await pg.wait_for_timeout(4500)
        r = await pg.evaluate("() => ({ ts: window.__T.filter((t) => t.k === 'click' || t.k === 'kick').map((t) => t.s), spb: window.__koa.game ? window.__koa.game.spb : 0 })")
        g = gaps(r['ts'])
        print('beat gaps ms:', g[:10], 'beat %.1f ms' % (r['spb'] * 1000))
        ok(len(r['ts']) >= 4 and min(g) > r['spb'] * 1000 * 0.5, 'no burst of clicks at the start')
        med = sorted(g)[len(g) // 2]
        ok(max(abs(x - med) for x in g) < 4, 'the count-in and the beat are evenly spaced on the audio clock (each within 4 ms of %.1f)' % med)
        await pg.evaluate("() => document.getElementById('btnQuit').click()")
        await b.close()
    print('errors', errs); print('failed checks:', fails)
asyncio.run(main())
