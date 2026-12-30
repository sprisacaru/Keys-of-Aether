# Hit effects and theme palettes: every theme is a real palette (two hands that differ in lightness, its own
# landing line, no colour filter over the field), the theme swatches at the top of the Arcade (the chosen one
# ringed, locked ones say what earns them and cannot be picked), the Effects setting (full, light, off; kept on
# this device, not in the save; off when the device asks for reduced motion), and in play: sparks on hits, the
# streak heat on the line, missed notes grey (nothing red), no sparks at all with effects off, and the automatic
# step-down when frames are slow.
import asyncio, os
from playwright.async_api import async_playwright
BUNDLE = 'file://' + os.environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')
BOT = '''([skip]) => new Promise(r => { const k = window.__koa; const iv = setInterval(() => { const g = k.game; if (!g) { clearInterval(iv); r(); return; } g.notes.forEach((n, i) => { if (!n.state && !n._p && g.beat >= n.start - 0.02) { n._p = 1; if (skip && i % skip === skip - 1) return; const p = n.pitch === 'any' ? 60 : n.pitch; k.press(p, .7, 'midi'); setTimeout(() => k.release(p), 100); } }); }, 8); })'''
async def main():
    fails = []; errs = []
    def ok(c, m):
        print(('ok   ' if c else 'FAIL ') + m)
        if not c: fails.append(m)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 1112, 'height': 834}, has_touch=True); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(BUNDLE); await pg.wait_for_selector('#btnStart'); await pg.evaluate("() => localStorage.clear()"); await pg.reload(); await pg.wait_for_selector('#btnStart'); await pg.click('#btnStart'); await pg.wait_for_timeout(500)
        # the palettes
        pal = await pg.evaluate("""() => { const lum = (h) => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
            return THEMES.map(t => ({ id: t.id, ok: /^#[0-9a-f]{6}$/i.test(t.R) && /^#[0-9a-f]{6}$/i.test(t.L) && !!t.kind && !!FX_KIND[t.kind] && !('f' in t), ratio: (Math.max(lum(t.R), lum(t.L)) + 0.05) / (Math.min(lum(t.R), lum(t.L)) + 0.05) })); }""")
        ok([t['id'] for t in pal] == ['neon', 'ember', 'emerald', 'gold', 'ice', 'sunset', 'noir'], 'the seven theme ids are unchanged')
        for t in pal: ok(t['ok'] and t['ratio'] >= 1.35, '%s is a palette whose two hands differ in lightness (%.2f : 1)' % (t['id'], t['ratio']))
        # the swatches, in Settings since 30 Dec 2026
        await pg.evaluate("() => window.__koa.openSettings()"); await pg.wait_for_timeout(300)
        sw = await pg.evaluate("() => [...document.querySelectorAll('#arcThemes .thSw')].map(b => ({ id: b.dataset.theme, on: b.classList.contains('on'), lock: b.classList.contains('lock'), tag: (b.querySelector('.thT') || { textContent: '' }).textContent.trim(), name: (b.querySelector('.thN') || { textContent: '' }).textContent.trim() }))")
        ok([s['name'] for s in sw] == ['Neon', 'Ember', 'Emerald', 'Gold', 'Ice', 'Sunset', 'Noir'], 'every swatch is named under it'); ok(len(sw) == 7 and [s['id'] for s in sw if s['on']] == ['neon'], 'seven swatches beside the XP chip, Neon ringed: %s' % [s['id'] for s in sw if s['on']])
        ok(await pg.evaluate("() => !!document.getElementById('arcThemes').closest('#settings') && !document.querySelector('#arcade #arcThemes')"), 'the swatches are in Settings, not in the Arcade')
        ok([s['tag'] for s in sw if s['lock']] == ['10 ★', '25 ★', 'FC', '400 XP', '600 XP', '800 XP'], 'locked swatches show what earns them: %s' % [s['tag'] for s in sw if s['lock']])
        await pg.click('#arcThemes [data-theme="ember"]'); await pg.wait_for_timeout(200)
        ok(await pg.evaluate("() => window.__koa.save.arcade.theme") == 'neon' and 'earn 10 Arcade stars' in await pg.text_content('#setThemeMsg'), 'a locked swatch says how to earn it and is not picked')
        await pg.evaluate("() => { window.__koa.save.owned = Object.assign(window.__koa.save.owned || {}, { ice: true }); window.__koa.renderArcade(); }"); await pg.wait_for_timeout(200)
        await pg.click('#arcThemes [data-theme="ice"]'); await pg.wait_for_timeout(200)
        st = await pg.evaluate("() => ({ th: window.__koa.save.arcade.theme, at: (window.__koa.save.prefAt || {}).theme, on: document.querySelector('#arcThemes .thSw.on').dataset.theme, stored: JSON.parse(localStorage.getItem('koa_save_v1')).arcade.theme })")
        ok(st['th'] == 'ice' and st['on'] == 'ice' and st['stored'] == 'ice' and st['at'], 'an owned theme is picked, ringed, saved and its time kept for the merge: %s' % st)
        # in play: the palette, no filter, sparks, heat
        await pg.evaluate("() => window.__koa.startArcade('entertainer', 1)")
        if await pg.evaluate("() => document.querySelector('#hcGo') && document.querySelector('#hcGo').offsetParent !== null"): await pg.click('#hcGo')
        await pg.wait_for_timeout(300)
        look = await pg.evaluate("() => ({ filter: getComputedStyle(document.getElementById('cv')).filter, lR: document.getElementById('landLine').style.getPropertyValue('--lR'), R: PAL.R })")
        ok(look['filter'] in ('none', '') and look['lR'] == '#c4f1ff' and look['R'] == '#c4f1ff', 'Ice in play: its own colours and line, no filter over the field: %s' % look)
        bot = asyncio.ensure_future(pg.evaluate(BOT, [0]))
        seen = {'p': 0, 'heat': 0, 'lineB': '', 'c': 0}
        for _ in range(700):
            await pg.wait_for_timeout(60)
            s = await pg.evaluate("() => { const g = window.__koa.game; return g ? { p: (g.fxp || []).length, heat: g.heat || 0, c: g.combo, lineB: document.getElementById('landLine').style.filter } : null; }")
            if not s: break
            seen['p'] = max(seen['p'], s['p']); seen['heat'] = max(seen['heat'], s['heat'])
            seen['c'] = max(seen['c'], s['c'])
            if s['lineB']: seen['lineB'] = s['lineB']
            if s['c'] >= 75 or (s['c'] >= 52 and s['heat'] > 0.95): break
        ok(seen['p'] > 5, 'hits give off sparks (up to %d at once)' % seen['p'])
        ok(seen['heat'] > 0.9 and 'brightness' in seen['lineB'], 'a 50 streak heats the line: heat %.2f at a streak of %d, %s' % (seen['heat'], seen['c'], seen['lineB']))
        ok(await pg.evaluate("() => window.__pmax <= FX_CAP.full"), 'the number of sparks stays under the cap (%s)' % await pg.evaluate('window.__pmax'))
        # a miss cools it and the missed note is grey
        await pg.evaluate("() => { const g = window.__koa.game; if (g) for (const n of g.notes) if (!n.state) { n._p = 1; } }")
        for _ in range(100):
            await pg.wait_for_timeout(50)
            if await pg.evaluate("() => { const g = window.__koa.game; return !g || g.combo === 0; }"): break
        await pg.wait_for_timeout(1150)
        s = await pg.evaluate("() => { const g = window.__koa.game; return g ? { heat: g.heat, missed: g.notes.filter(n => n.state === 3 && n.missT).length } : null; }")
        ok(s and s['missed'] > 0 and s['heat'] < 0.05, 'missing notes cools the line within a second or so: %s' % s)
        ok(await pg.evaluate("() => MISS_COL === '#6f7aa8' && NOTE_COL.bad !== '#ff5d7a'"), 'missed notes and wrong keys are grey-blue, not red')
        # the step-down: slow frames lower the level for the rest of the run
        down = await pg.evaluate("() => { const G = {}; for (let i = 0; i < 90; i++) fxWatch(G, 1 / 25); const a = fxNow(G); for (let i = 0; i < 90; i++) fxWatch(G, 1 / 25); return [a, fxNow(G)]; }")
        ok(down == ['light', 'off'], 'slow frames step the effects down, full to light to off: %s' % down)
        ok(await pg.evaluate("() => { const G = {}; for (let i = 0; i < 300; i++) fxWatch(G, 1 / 60); return fxNow(G); }") == 'full', 'smooth frames leave them alone')
        # the Effects setting
        await pg.evaluate("() => window.__koa.openSettings()"); await pg.wait_for_timeout(300)
        ok(await pg.evaluate("() => document.querySelector('#setFx [aria-pressed=\"true\"]').dataset.fx") == 'full', 'Settings shows Effects: full')
        await pg.click('#setFx [data-fx="off"]'); await pg.wait_for_timeout(200)
        st = await pg.evaluate("() => ({ on: document.querySelector('#setFx [aria-pressed=\"true\"]').dataset.fx, stored: localStorage.getItem('koa_fx_v1'), inSave: /fx/i.test(Object.keys(JSON.parse(localStorage.getItem('koa_save_v1'))).join()) })")
        ok(st == {'on': 'off', 'stored': 'off', 'inSave': False}, 'choosing Off is kept on this device and not in the save: %s' % st)
        await pg.evaluate("() => window.__koa.startArcade('entertainer', 1)")
        if await pg.evaluate("() => document.querySelector('#hcGo') && document.querySelector('#hcGo').offsetParent !== null"): await pg.click('#hcGo')
        bot2 = asyncio.ensure_future(pg.evaluate(BOT, [0])); mx = 0
        for _ in range(60):
            await pg.wait_for_timeout(60); mx = max(mx, await pg.evaluate("() => { const g = window.__koa.game; return g ? (g.fxp || []).length : 0; }"))
        ok(mx == 0, 'with effects off no sparks are drawn (%d)' % mx)
        await pg.evaluate("() => { const g = window.__koa.game; if (g) g.notes.forEach(n => n._p = 1); }")
        await b.close()
        for t in (bot, bot2): t.cancel()
        # a device that asks for reduced motion starts with effects off
        b = await p.chromium.launch(executable_path=os.environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 1112, 'height': 834}, reduced_motion='reduce'); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(BUNDLE); await pg.wait_for_selector('#btnStart'); await pg.evaluate("() => localStorage.clear()"); await pg.reload(); await pg.wait_for_selector('#btnStart')
        ok(await pg.evaluate("() => fxLevel") == 'off', 'reduced motion on the device: effects start off')
        # the hand card before a run reads the theme's colours: a Journey stop with the card shown must start
        await pg.evaluate("() => { window.__koaCard = true; }"); await pg.click('#btnStart'); await pg.wait_for_timeout(600)
        await pg.evaluate("() => window.__koa.openIntro('r1-01-landmarks')"); await pg.wait_for_timeout(300)
        await pg.evaluate("() => document.getElementById('btnPerform').click()"); await pg.wait_for_timeout(500)
        ok(await pg.evaluate("() => document.querySelector('.screen.on').id === 'play' && getComputedStyle(document.getElementById('handCard')).display !== 'none'"), 'a Journey stop with the hand card shown starts, in the theme\'s colours')
        await b.close()
    print('failed checks:', fails); print('errors', errs)
asyncio.run(main())
