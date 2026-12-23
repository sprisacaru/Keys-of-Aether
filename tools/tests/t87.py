# Sound that comes back, and lights that wait for it (23 Dec 2026). One audio engine for the whole visit (every
# door used to build another, and an iPad allows only a few); a dead engine is replaced from a tap, on the notice
# or anywhere; lesson demos light each key as its note is heard, not when it is sent; Settings has a sound delay.
import asyncio, os
from playwright.async_api import async_playwright
BUNDLE = 'file://' + os.environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')
KILL = "() => { const c = window.__koa.ctxNow(); c.suspend(); c.resume = () => Promise.reject(new Error('dead')); }"
async def main():
    fails = []; errs = []
    def ok(c, m):
        print(('ok   ' if c else 'FAIL ') + m)
        if not c: fails.append(m)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        cx = await b.new_context(viewport={'width': 1112, 'height': 834}); pg = await cx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.add_init_script("{ const A = window.AudioContext; window.__made = 0; window.AudioContext = class extends A { constructor(...a) { super(...a); window.__made++; } }; }")
        await pg.goto(BUNDLE); await pg.wait_for_selector('#btnStart')
        for door in ['#btnStart', '#btnArcade', '#btnWarm', '#btnStart']:
            await pg.click(door); await pg.wait_for_timeout(400); await pg.evaluate("() => show('title')")
        ok(await pg.evaluate("() => window.__made") == 1, 'four doors, one audio engine')
        run = "() => { const c = window.__koa.ctxNow(); return c.state; }"
        chip = "() => getComputedStyle(document.getElementById('audChip')).display !== 'none'"
        # dead engine: the notice shows, and tapping it brings sound back
        await pg.evaluate(KILL); await pg.wait_for_timeout(1800)
        ok(await pg.evaluate(chip), 'a dead engine shows the notice')
        await pg.click('#audChip'); await pg.wait_for_timeout(1900)
        ok(await pg.evaluate(run) == 'running' and not await pg.evaluate(chip) and await pg.evaluate("() => window.__made") == 2, 'one tap on the notice starts a new engine and the notice goes')
        # and tapping anywhere twice does it too
        await pg.evaluate(KILL); await pg.wait_for_timeout(100)
        await pg.mouse.click(900, 60); await pg.wait_for_timeout(600); await pg.mouse.click(900, 60); await pg.wait_for_timeout(300)
        ok(await pg.evaluate(run) == 'running', 'so do two taps anywhere')
        ok(await pg.evaluate("() => (localStorage.getItem('koa_errlog') || '').includes('audio engine was stuck')"), 'each restart is written to the health log')
        # lesson 5, Hear the shape, with a 150 ms speaker
        r = await pg.evaluate("""async () => { sndLagSet(150); openShrine('ln-r1-05'); shrine.step = 1; renderShrine();
            const S = [], F = [], c = window.__koa.ctxNow(), old = tone; tone = (m, v, d, x, at) => { S.push(performance.now() + (at || 0) * 1000); old(m, v, d, x, at); };
            const lag = outLag() * 1000, sh = shrine; sh.flash = new Proxy({}, { set(t, k, v) { t[k] = v; F.push(performance.now()); return true; } });
            [...document.querySelectorAll('#shDemo button')].find((b) => b.textContent.includes('shape')).click();
            await new Promise((r) => setTimeout(r, 3300)); tone = old; sndLagSet(0);
            return { lag, d: F.map((f, i) => Math.round(f - S[i] - lag)), g: S.slice(1).map((s, i) => Math.round(s - S[i])) }; }""")
        print(r)
        ok(len(r['d']) == 9 and all(-12 <= d <= 25 for d in r['d']) and r['lag'] >= 150, 'lesson 5: all nine keys light as their note is heard, 150 ms speaker included')
        ok(all(abs(g - 280) <= 15 for g in r['g']), 'and the notes are evenly spaced')
        # leaving the page stops the demo
        n = await pg.evaluate("""async () => { let n = 0; const old = tone; [...document.querySelectorAll('#shDemo button')].find((b) => b.textContent.includes('shape')).click(); await new Promise((r) => setTimeout(r, 300)); tone = (...a) => { n++; old(...a); }; shrine.step = 2; renderShrine(); await new Promise((r) => setTimeout(r, 900)); tone = old; show('title'); shrine = null; return n; }""")
        ok(n == 0, 'turning the page stops the demo')
        # the setting
        await pg.evaluate("() => window.__koa.openSettings()"); await pg.click('[data-snd="10"]'); await pg.click('[data-snd="10"]')
        ok('+20 ms' in await pg.text_content('#setSndS') and await pg.evaluate("() => localStorage.getItem('koa_sndlag_v1')") == '20', 'Settings: + twice is 20 ms, kept on the device')
        await pg.click('[data-snd="test"]'); await pg.wait_for_function("() => document.getElementById('sndDot').classList.contains('on')", timeout=3000)
        ok(not await pg.evaluate("() => JSON.stringify(window.__koa.save).includes('sndlag')"), 'Test flashes the dot; nothing goes in the save')
        await pg.screenshot(path='/tmp/t87.png')
        await b.close()
    print('errors', errs); print('failed checks:', fails)
asyncio.run(main())
