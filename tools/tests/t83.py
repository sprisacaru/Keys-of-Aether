# Listen mode in time (5 Dec 2026): each note's sound is scheduled on the audio clock so it reaches the speaker
# as the note reaches the line (the browser's reported output delay taken off). Before, the sound started one
# frame after the note arrived, plus the output delay. Checks every note of a song's listen run.
import asyncio, os
from playwright.async_api import async_playwright
BUNDLE = 'file://' + os.environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')
async def main():
    fails = []; errs = []
    def ok(c, m):
        print(('ok   ' if c else 'FAIL ') + m)
        if not c: fails.append(m)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await (await b.new_context(viewport={'width': 1112, 'height': 834})).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(BUNDLE); await pg.wait_for_selector('#btnStart'); await pg.evaluate("() => localStorage.clear()"); await pg.reload(); await pg.wait_for_selector('#btnStart'); await pg.click('#btnStart'); await pg.wait_for_timeout(300)
        await pg.evaluate("() => { show('arcade'); window.__koa.renderArcade(); }"); await pg.wait_for_timeout(200)
        await pg.evaluate("() => document.querySelector('[data-listen=\"ode\"]').click()"); await pg.wait_for_timeout(200)
        r = await pg.evaluate("""() => new Promise((res) => { const T = [], H = [], k = window.__koa, G0 = k.game, oldTone = tone;
            tone = (m, v, d, ex, at) => { T.push({ m, s: ctx.currentTime + Math.max(0, at || 0) }); return oldTone(m, v, d, ex, at); };
            const oldHit = G0.hit.bind(G0); G0.hit = (n, m, w) => { H.push({ n, s: ctx.currentTime }); return oldHit(n, m, w); };
            const iv = setInterval(() => { if (!k.game || H.length >= 24) { clearInterval(iv); tone = oldTone; res({ T: T.slice(0, 24), H: H.slice(0, 24).map((h) => ({ m: h.n.pitch, s: h.s })), lag: outLag(), notes: G0.notes.length }); } }, 20); })""")
        lag = r['lag']
        pairs = list(zip(r['T'], r['H']))
        early = [round((h['s'] - lag - t['s']) * 1000, 1) for t, h in pairs if t['m'] == h['m']]
        print('output delay reported %.1f ms; sound ahead of (arrival minus delay), ms:' % (lag * 1000), early[:12])
        ok(len(early) >= 20, 'notes heard in order with their arrivals (%d)' % len(early))
        e2 = sorted(early[1:]); med = e2[len(e2) // 2]
        # the arrival is only seen at the next frame and the audio clock moves in small steps, so a few ms either
        # way is measuring noise: up to a frame and a clock step late, about 25 ms on a slow machine (seen on GitHub,
        # 30 Dec 2026, on code that had passed three times). Before the fix every value sat near minus the output delay
        ok(-5 <= med <= 30 and min(e2) > -12, 'sounds are timed to the arrivals, the output delay taken off (median %.1f ms ahead, lowest %.1f)' % (med, min(e2)))
        await b.close()
    print('errors', errs); print('failed checks:', fails)
asyncio.run(main())
