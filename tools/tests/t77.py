# Batch 1 of 3 Dec 2026: the theme tints the whole app (accents, the Journey's lit towns, a faint cast over the
# pictures; Neon sets nothing; the gold, green and amber keep their meaning); the Arcade list (rung names once at
# the top, tiers he cannot open yet folded, the All / Playable now / Your files filter); the Journey's floating
# card without the repeated stop name; and the timing adjustment (learned from the keyboard only, offered after
# five steady runs off the same way, applied to judging, undone in Settings, kept on this device, not in the save).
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
        ctx = await b.new_context(viewport={'width': 1112, 'height': 834}, has_touch=True); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(BUNDLE); await pg.wait_for_selector('#btnStart'); await pg.evaluate("() => localStorage.clear()"); await pg.reload(); await pg.wait_for_selector('#btnStart'); await pg.click('#btnStart'); await pg.wait_for_timeout(400)
        acc = "() => ({ a: getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(), ui: UI.accent, ui2: UI.accent2, gold: UI.gold, good: UI.good, themed: document.documentElement.classList.contains('themed') })"
        n = await pg.evaluate(acc)
        ok(n['a'] == '#35d7ff' and n['ui'] == '#35d7ff' and not n['themed'], 'Neon is the stylesheet\'s own colours: %s' % n)
        await pg.evaluate("() => { const s = window.__koa.save; s.owned = Object.assign(s.owned || {}, { sunset: true }); s.arcade.theme = 'sunset'; palUse('sunset'); }")
        t = await pg.evaluate(acc)
        ok(t['a'] == '#ff8fb1' and t['ui'] == '#ff8fb1' and t['ui2'] == '#ff8a3d' and t['themed'], 'Sunset recolours the app accents: %s' % t)
        ok(t['gold'] == n['gold'] and t['good'] == n['good'], 'gold and green keep their meaning')
        btn = await pg.evaluate("() => getComputedStyle(document.querySelector('.bar i') || document.body).backgroundImage")
        ok('255, 143, 177' in btn or btn == 'none', 'stylesheet accents follow the theme: %s' % btn[:90])
        await pg.evaluate("() => { localStorage.setItem('koa_save_v1', JSON.stringify(window.__koa.save)); }"); await pg.reload(); await pg.wait_for_selector('#btnStart')
        ok((await pg.evaluate(acc))['a'] == '#ff8fb1', 'the theme is applied again when the game starts')
        await pg.click('#btnStart'); await pg.wait_for_timeout(300)
        await pg.screenshot(path='/tmp/t77-menu.png')
        await pg.evaluate("() => { palUse('neon'); }")
        ok(not (await pg.evaluate(acc))['themed'], 'back to Neon removes the tint')
        # the Arcade list
        await pg.evaluate("() => window.__koa.renderArcade()"); await pg.wait_for_timeout(300)
        a = await pg.evaluate("""() => ({ head: [...document.querySelectorAll('.srow.open .lv .nm')].map(b => b.textContent), nmShown: [...document.querySelectorAll('.srow .lv .nm')].filter(e => e.offsetParent).length, open: document.querySelectorAll('.srow.open').length, pips: [...document.querySelectorAll('.srow:not(.open) .sSum')].filter(e => e.offsetParent).length, rows: document.querySelectorAll('.srow').length, tall: Math.max(...[...document.querySelectorAll('.srow:not(.open)')].filter(e => e.offsetParent).map(e => e.offsetHeight)), aria: (document.querySelector('.srow .lv button') || {}).ariaLabel || '', folds: document.querySelectorAll('details.tierFold').length, openTiers: [...document.querySelectorAll('#arcList > .tierH')].length, filt: [...document.querySelectorAll('#arcFilt button')].map(b => b.textContent) })""")
        ok(a['head'] == ['Learn', 'Easy', 'Medium', 'Left hand', 'Hard', 'Expert'], 'rung names on the open song: %s' % a['head'])
        ok(a['nmShown'] == 6 and a['open'] == 1 and a['aria'], 'one song is open with its rungs, the rest are one line each: %s' % a); ok(a['pips'] >= 5 and a['tall'] <= 70, 'a closed song is one short line with a dot for each rung: %s tall' % a['tall'])
        t2 = await pg.evaluate("""() => { const r = [...document.querySelectorAll('#arcList .srow:not(.open)')].find(e => e.offsetParent); r.querySelector('.sInfo').click(); return { open: [...document.querySelectorAll('.srow.open')].map(e => e.dataset.row), id: r.dataset.row, lv: !!r.querySelector('.lv').offsetParent, exp: r.querySelector('.sInfo').getAttribute('aria-expanded') }; }""")
        ok(t2['open'] == [t2['id']] and t2['lv'] and t2['exp'] == 'true', 'a tap on a song opens its rungs and closes the other: %s' % t2)
        ok(a['folds'] >= 1 and a['openTiers'] >= 1, 'tiers not yet open are folded (%d folded, %d open)' % (a['folds'], a['openTiers']))
        ok(a['filt'] == ['All songs', 'Playable now'], 'filter without "Your files" when he has none: %s' % a['filt'])
        await pg.screenshot(path='/tmp/t77-arcade.png')
        await pg.click('#arcFilt [data-filt="play"]'); await pg.wait_for_timeout(200)
        pl = await pg.evaluate("() => ({ folds: document.querySelectorAll('details.tierFold').length, rows: document.querySelectorAll('#arcList .srow').length, pressed: document.querySelector('#arcFilt [aria-pressed=true]').dataset.filt })")
        ok(pl['folds'] == 0 and pl['rows'] > 0 and pl['pressed'] == 'play', 'Playable now shows only open tiers: %s' % pl)
        await pg.click('#arcFilt [data-filt="all"]')
        # the Journey's floating card
        await pg.evaluate("() => window.__koa.openJourney ? window.__koa.openJourney() : show('journey')"); await pg.wait_for_timeout(600)
        ok(await pg.evaluate("() => document.querySelectorAll('.tCardT').length") == 0, 'the floating card no longer repeats the stop name')
        # the timing adjustment
        lag = await pg.evaluate("""() => { keyLag.ms = 0; keyLag.runs = []; keyLag.skip = 0;
            const run = (a) => { const G = { tm: { mn: 40, ms: 40 * a, mq: 40 * (a * a + 20 * 20) } }; keyLagRun(G); keyLagRun(G); };
            for (let i = 0; i < 4; i++) run(40); const four = keyLagSuggest(); run(40); const five = keyLagSuggest();
            const once = keyLag.runs.length; const html = lagOffer({ _lagRun: true });
            keyLag.runs = []; [40, 35, -10, 40, 40].forEach(run); const mixed = keyLagSuggest();
            keyLag.runs = []; [5, 6, 7, 5, 6].forEach(run); const small = keyLagSuggest();
            keyLag.runs = []; for (let i = 0; i < 5; i++) { const G = { tm: { mn: 12, ms: 480, mq: 12 * 1700 } }; keyLagRun(G); } const few = keyLag.runs.length;
            return { four, five, once, html: html.includes('Adjust the timing'), mixed, small, few, inSave: JSON.stringify(window.__koa.save).includes('keylag') }; }""")
        ok(lag['four'] == 0 and lag['five'] == 40 and lag['once'] == 5, 'offered after five steady late runs, each run counted once: %s' % lag)
        ok(lag['html'], 'the offer has an Adjust button')
        ok(lag['mixed'] == 0 and lag['small'] == 0 and lag['few'] == 0, 'not offered for mixed directions, tiny offsets, or short runs')
        ok(not lag['inSave'], 'the adjustment is not in the save')
        await pg.evaluate("""() => { keyLag.runs = []; keyLag.skip = 0; for (let i = 0; i < 5; i++) keyLagRun({ tm: { mn: 30, ms: 30 * 50, mq: 30 * (2500 + 400) } }); document.getElementById('arBody').insertAdjacentHTML('beforeend', lagOffer({ _lagRun: true })); }""")
        await pg.evaluate("() => document.querySelector('.lagOffer [data-lag]:not([data-lag=\"0\"])').click()")
        st = await pg.evaluate("() => ({ ms: keyLag.ms, stored: JSON.parse(localStorage.getItem('koa_keylag_v1')).ms, gone: !document.querySelector('.lagOffer') })")
        ok(st['ms'] == 50 and st['stored'] == 50 and st['gone'], 'Adjust sets 50 ms on this device: %s' % st)
        # applied to judging: a key 50 ms late is judged as on time
        await pg.evaluate("() => window.__koa.startArcade('entertainer', 1)")
        if await pg.evaluate("() => document.querySelector('#hcGo') && document.querySelector('#hcGo').offsetParent !== null"): await pg.click('#hcGo')
        await pg.evaluate("""() => new Promise(r => { const k = window.__koa; const iv = setInterval(() => { const g = k.game; if (!g) { clearInterval(iv); r(); return; } let n0 = 0; g.notes.forEach((n) => { if (!n.state && !n._p && g.beat >= n.start + 0.05 / g.spb) { n._p = 1; n0++; const p = n.pitch === 'any' ? 60 : n.pitch; k.press(p, .7, 'midi'); setTimeout(() => k.release(p), 80); } }); if (g.tm && g.tm.mn >= 25) { clearInterval(iv); r(); } }, 4); })""")
        tm = await pg.evaluate("() => { const T = window.__koa.game.tm; return Math.round(T.ms / T.mn); }")
        ok(abs(tm) < 25, 'with the adjustment, keys pressed 50 ms late average near zero: %d ms' % tm)
        await pg.evaluate("() => window.__koa.game && window.__koa.game.stop ? window.__koa.game.stop() : 0")
        await pg.evaluate("() => window.__koa.openSettings()"); await pg.wait_for_timeout(300)
        s1 = await pg.text_content('#setLagS')
        ok('50 ms' in s1 and 'late' in s1, 'Settings says what is adjusted: %s' % s1[:60])
        await pg.click('#btnLag'); await pg.wait_for_timeout(100)
        ok(await pg.evaluate("() => keyLag.ms") == 0 and 'Not adjusted' in await pg.text_content('#setLagS'), 'Reset undoes it')
        await b.close()
    print('errors', errs); print('failed checks:', fails)
asyncio.run(main())
