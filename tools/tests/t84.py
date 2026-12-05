# Wait mode glides (5 Dec 2026): a note played a little before it reaches the line used to make the music jump
# straight to it in one frame. Now it glides there in about a tenth of a second, then waits as before.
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
        await pg.evaluate("() => window.__koa.startArcade('ode', 5)"); await pg.wait_for_timeout(300)
        await pg.click('#lpSteps [data-lstep="r"]'); await pg.wait_for_timeout(300)
        ok(await pg.evaluate("() => window.__koa.game && window.__koa.game.mode") == 'wait', 'the Learn rung plays in wait mode')
        r = await pg.evaluate("""() => new Promise((res) => { const k = window.__koa, G = k.game, out = [];
            const n = G.notes.filter((x) => !x.state).sort((a, b) => a.start - b.start)[1];
            const go = () => { const ns = G.notes.filter((x) => !x.state).sort((a, b) => a.start - b.start); const t = ns[0];
              if (t !== n) { if (G.beat >= t.start - 1e-6) { k.press(t.pitch, .7, 'midi'); setTimeout(() => k.release(t.pitch), 50); } return requestAnimationFrame(go); }
              if (G.beat < n.start - 0.45) return requestAnimationFrame(go);
              const b0 = G.beat; k.press(n.pitch, .7, 'midi'); setTimeout(() => k.release(n.pitch), 50);
              const t0 = performance.now(); let prev = G.beat;
              const watch = () => { const now = performance.now(); out.push({ t: now - t0, b: G.beat, d: G.beat - prev }); prev = G.beat;
                if (now - t0 < 400) requestAnimationFrame(watch); else res({ b0, start: n.start, out, spb: G.spb }); };
              requestAnimationFrame(watch); };
            go(); })""")
        gap = r['start'] - r['b0']
        steps = [x['d'] for x in r['out']]
        reach = next((x['t'] for x in r['out'] if x['b'] >= r['start'] - 0.003), None)
        print('gap %.2f beats; first steps' % gap, [round(s, 3) for s in steps[:8]], 'reached at', reach)
        ok(gap > 0.3, 'the note was played early (%.2f beats before its arrival)' % gap)
        ok(max(steps) < gap * 0.6, 'no jump: the largest single step is %.0f%% of the gap' % (100 * max(steps) / gap))
        ok(reach is not None and reach < 250, 'it reaches the note within a quarter second (%s ms)' % (round(reach) if reach else None))
        await b.close()
    print('errors', errs); print('failed checks:', fails)
asyncio.run(main())
