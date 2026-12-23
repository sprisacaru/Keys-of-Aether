# Pause: by hand, by itself when the app is put away, the sound is cut, the keyboard is unplugged or the page stalls;
# the run-up when it goes on; no note lost to the interruption; and a press judged by when the key went down after a stall.
import asyncio, os
from playwright.async_api import async_playwright
BUNDLE = 'file://' + os.environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')
A = ['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']
# a bot that plays every note on time, from a timer, for as long as the game is not paused
BOT = "() => { window.__log = []; const k = window.__koa; clearInterval(window.__bot); window.__bot = setInterval(() => { const g = k.game; if (!g || g.paused || g.mode === 'listen') return; for (const n of g.notes) if (!n.state && !n._p && g.beat >= n.start - 0.01) { n._p = 1; k.press(n.pitch === 'any' ? 60 : n.pitch, .7, 'midi'); setTimeout(() => k.release(n.pitch), 40); } }, 4); }"
ST = "() => { const g = window.__koa.game; return g ? { beat: g.beat, paused: !!g.paused, why: g.paused && g.paused.why, miss: g.notes.filter(n => n.state === 3).length, hit: g.notes.filter(n => n.state === 1 || n.state === 2).length, strays: g.strays, score: g.arc && g.arc.score, streak: g.arc && g.arc.streak, lead: g.leadTo, box: getComputedStyle(document.getElementById('pauseBox')).display, mid: document.getElementById('hudMid').textContent } : null; }"
HIDE = "(h) => { Object.defineProperty(document, 'hidden', { value: h, configurable: true }); Object.defineProperty(document, 'visibilityState', { value: h ? 'hidden' : 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }"
FREEZE = "(ms) => { const t = performance.now(); while (performance.now() - t < ms); }"
async def main():
    fails = []; errs = []
    def ok(c, m):
        print(('ok   ' if c else 'FAIL ') + m)
        if not c: fails.append(m)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=A)
        async def page(init=''):
            pg = await b.new_page(viewport={'width':1112,'height':834}, has_touch=True); pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
            if init: await pg.add_init_script(init)
            await pg.goto(BUNDLE); await pg.click('#btnArcade'); await pg.wait_for_selector('#arcade.on'); await pg.evaluate("() => { window.__koa.save.handSkip = true; }"); return pg
        async def until(pg, cond, ms=20000): await pg.wait_for_function("() => { const g = window.__koa.game; return " + cond + "; }", timeout=ms)
        # 1. by hand, in a scored Arcade run played to the end
        async def byhand():
            pg = await page(); await pg.evaluate("() => { window.__koa.startArcade('ode', 1); window.__koa.game.end0 = 1; }"); await pg.evaluate(BOT); await until(pg, "g.beat > 9.3"); await pg.click('#btnPause'); s = await pg.evaluate(ST); ok(s['paused'] and s['box'] == 'flex' and s['miss'] == 0, 'the pause button stops the run'); await pg.screenshot(path='/tmp/t91_pause.png')
            await pg.evaluate("() => { const k = window.__koa; [61, 63, 66].forEach(m => { k.press(m, .7, 'midi'); k.release(m); }); }"); await pg.wait_for_timeout(1500); s2 = await pg.evaluate(ST); ok(s2['beat'] == s['beat'] and s2['strays'] == s['strays'] and s2['score'] == s['score'] and s2['streak'] == s['streak'], 'nothing moves while paused, and keys touched meanwhile cost nothing')
            await pg.click('#pzGo'); await pg.wait_for_timeout(400); s3 = await pg.evaluate(ST); ok(not s3['paused'] and s3['beat'] < s['beat'] - 1.5 and 'Ready' in s3['mid'], 'resume starts a run-up before that place: from beat %.1f to %.1f, "%s"' % (s['beat'], s3['beat'], s3['mid'])); await pg.screenshot(path='/tmp/t91_lead.png')
            await pg.evaluate("() => { const k = window.__koa; k.press(61, .7, 'midi'); k.release(61); }"); s4 = await pg.evaluate(ST); ok(s4['strays'] == s['strays'] and s4['streak'] == s['streak'], 'a wrong key in the run-up costs nothing'); await until(pg, "g.beat > g.leadTo + 6"); s5 = await pg.evaluate(ST); ok(s5['miss'] == 0 and s5['hit'] > s['hit'], 'and the run goes on with nothing missed: %d notes landed' % s5['hit'])
            t = await pg.evaluate("() => { const g = window.__koa.game, o = window.__koa.ctxNow(); return g.aud ? Math.abs((g.aud.t + (g.beat - g.aud.b) * g.spb) - (o.currentTime + (performance.now() - g.last) / 1000 * 0)) : null; }"); ok(t is not None and t < 0.08, 'sound and picture run together again: %.0f ms apart' % (1000 * (t or 9)))
            # pause twice in a row, the second time inside the run-up
            await pg.click('#btnPause'); at = (await pg.evaluate(ST))['beat']; await pg.click('#pzGo'); await pg.wait_for_timeout(300); await pg.click('#btnPause'); await pg.click('#pzGo'); await pg.wait_for_timeout(200); s6 = await pg.evaluate(ST); ok(abs(s6['lead'] - at) < 0.2, 'pausing inside the run-up does not lose the place')
            await pg.click('#btnPause'); await pg.click('#pzAgain'); await pg.wait_for_timeout(200); s7 = await pg.evaluate(ST); ok(s7 and not s7['paused'] and s7['beat'] < 0 and s7['hit'] == 0 and s7['box'] == 'none', 'Start again starts from the top'); await pg.click('#btnPause'); await pg.click('#pzQuit'); ok(await pg.evaluate("() => document.getElementById('arcade').classList.contains('on') && getComputedStyle(document.getElementById('pauseBox')).display === 'none'"), 'Leave goes back to the Arcade'); await pg.close()
        # 2. the app put away for a while: hidden, no pictures drawn (the page is frozen), then back
        async def away():
            pg = await page(); await pg.evaluate("() => { window.__koa.startArcade('ode', 1); }"); await pg.evaluate(BOT); await until(pg, "g.beat > 6.2"); await pg.evaluate(HIDE, True); await pg.evaluate(FREEZE, 4000); await pg.wait_for_timeout(200); await pg.evaluate(HIDE, False); await pg.wait_for_timeout(300); s = await pg.evaluate(ST); ok(s and s['paused'] and s['why'] == 'away' and s['miss'] == 0, 'put away for a while mid-run: it waits, no note missed: ' + str(s and (s['paused'], s['miss'])))
            if s and s['paused']:
                await pg.click('#pzGo'); await pg.wait_for_function("() => !window.__koa.game", timeout=60000); await pg.wait_for_selector('#arcRes.on'); r = await pg.evaluate("() => [document.getElementById('arHead').textContent, document.getElementById('arPct').textContent, window.__koa.save.arcade.songs.ode[1].fc]"); ok(r[1] == '100%' and r[2], 'and the run finishes as if nothing had happened: ' + str(r[:2]))
            await pg.close()
        # 3. the page stalls without telling anyone (device asleep): one long gap between two pictures
        async def stall():
            pg = await page(); await pg.evaluate("() => { window.__koa.startArcade('ode', 1); }"); await pg.evaluate(BOT); await until(pg, "g.beat > 6.2"); await pg.evaluate(FREEZE, 1800); await pg.wait_for_timeout(200); s = await pg.evaluate(ST); ok(s['paused'] and s['why'] == 'gap' and s['miss'] == 0, 'a long stall pauses instead of racing on'); await pg.click('#pzQuit')
            # 4. a short stall right on a note: the key went down on time, its message waits in the queue behind the next picture
            for order in ('press first', 'picture first'):
                await pg.evaluate("() => { clearInterval(window.__bot); window.__koa.startArcade('ode', 0); }"); r = await pg.evaluate('''async (o) => { const k = window.__koa, g = k.game; return await new Promise(res => { let d = 0; const f = () => { const n = g.notes[2]; g.notes.forEach(x => { if (x !== n && x.start <= n.start + 2) x.state = x.state || 1; }); const ms = (n.start - g.beat) * g.spb * 1000; if (ms < 70 && !d) /* more than 50 ms ahead at any frame: closer than that the last picture is used, on purpose (G5) */ { d = 1; const t0 = performance.now(), at = t0 + ms, press = () => { const m0 = g.tm ? g.tm.s : 0; k.press(n.pitch, .7, 'midi', at); setTimeout(() => res({ state: n.state, strays: g.strays, off: g.tm ? g.tm.s - m0 : null }), 300); };
                  if (o === 'picture first') requestAnimationFrame(() => requestAnimationFrame(() => {})), requestAnimationFrame(() => setTimeout(press, 0)); else setTimeout(press, 0); while (performance.now() - t0 < 330); return; } requestAnimationFrame(f); }; requestAnimationFrame(f); }); }''', order); ok(r['state'] == 1 and r['strays'] == 0 and abs(r['off'] or 0) < 40, 'a key pressed on time during a 330 ms stall counts as on time (%s): %s' % (order, r)); await pg.click('#btnQuit')
            await pg.close()
        # 5. the sound cut off, and the keyboard unplugged (a made-up MIDI keyboard)
        async def cut():
            pg = await page("window.__inp = { name: 'Test keys', state: 'connected' }; window.__acc = { inputs: new Map([['a', window.__inp]]) }; navigator.requestMIDIAccess = async () => window.__acc;"); await pg.wait_for_timeout(200); await pg.evaluate("() => { window.__koa.startArcade('ode', 1); }"); await pg.evaluate(BOT); await until(pg, "g.beat > 3.2"); await pg.evaluate("() => window.__koa.ctxNow().suspend()"); await pg.wait_for_timeout(300); s = await pg.evaluate(ST); ok(s['paused'] and s['why'] == 'sound', 'the sound cut off by the device pauses the run'); await pg.click('#pzGo'); await pg.wait_for_timeout(700); s = await pg.evaluate(ST); ok(not s['paused'] and await pg.evaluate("() => window.__koa.ctxNow().state") == 'running', 'resume brings the sound back first'); await until(pg, "g.beat > g.leadTo + 2")
            await pg.evaluate("() => { window.__inp.state = 'disconnected'; window.__acc.onstatechange(); }"); await pg.wait_for_timeout(100); s = await pg.evaluate(ST); ok(s['paused'] and s['why'] == 'keys' and s['miss'] == 0, 'unplugging the keyboard pauses the run'); await pg.close()
        # 6. listening, practice, and a recorded Journey take
        async def rest():
            pg = await page(); await pg.evaluate("() => { window.__koa.startArcade('ode', 0, true); }"); await until(pg, "g.beat > 8.3"); await pg.click('#btnPause'); at = (await pg.evaluate(ST))['beat']; await pg.click('#pzGo'); await until(pg, "g.beat > %f + 3" % at); s = await pg.evaluate("() => { const g = window.__koa.game; return g.notes.filter(n => n.start < g.beat - 0.2 && !n.state).length; }"); ok(s == 0, 'Listen goes on after a pause with every note played'); await pg.click('#btnQuit')
            await pg.click('#arcBack'); await pg.click('#btnStart'); await pg.wait_for_selector('#map.on'); await pg.evaluate("() => { window.__koa.openIntro('r1-02-steps'); document.getElementById('btnSlow').click(); }"); await pg.evaluate(BOT); await until(pg, "g.beat > 5.2"); await pg.click('#btnPause'); await pg.wait_for_timeout(1200); await pg.click('#pzGo'); await until(pg, "g.beat > g.leadTo + 5"); r = await pg.evaluate("() => { const g = window.__koa.game, t = g.rec.map(e => e.t).sort((a, b) => a - b); let mx = 0; for (let i = 1; i < t.length; i++) mx = Math.max(mx, t[i] - t[i-1]); const N = g.notes.filter(n => n.state && n.state < 3).map(n => n.start); let g0 = 0; for (let i = 1; i < N.length; i++) g0 = Math.max(g0, (N[i] - N[i-1]) * g.spb * 1000); return { mx, g0, miss: g.notes.filter(n => n.state === 3).length }; }"); ok(r['miss'] == 0 and abs(r['mx'] - r['g0']) < 120, 'the recording of the run has no hole where the pause was: longest gap %d ms, in the music %d ms' % (r['mx'], r['g0'])); await pg.click('#btnQuit'); ok(await pg.evaluate("() => document.getElementById('intro').classList.contains('on')"), 'leaving a Journey run goes back to its stop'); await pg.close()
        for f in (byhand, away, stall, cut, rest):
            if os.environ.get('KOA_ONLY') and os.environ['KOA_ONLY'] != f.__name__: continue
            try: await f()
            except Exception as e: ok(False, f.__name__ + ': ' + str(e)[:220])
        await b.close()
    print('failed checks:', fails); print('errors', errs)
asyncio.run(main())
