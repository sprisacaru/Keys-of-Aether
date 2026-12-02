# Makes tools/tests/fixtures/save-live-2026-12-02.json: a save built by playing the live game (main as it was
# on 2 Dec 2026, before the redesign), so t72 can check that a newer version loads it with nothing lost.
# Run against a bundle of that version: KOA_LIVE=<bundle of main> KOA_CHROME=... python3 tools/tests/make-live-save.py
# It plays Journey stops and Arcade rungs with a bot, does warm-up drills, brings in the public-domain Ode to Joy
# fixture as an imported song and unlocks it with XP, buys shop items and picks a theme and a piano sound.
# Some things cannot be played in a test (earlier warm-up days, a long streak); those few are written directly
# and listed under "written" in the file.
import asyncio, os, json
from playwright.async_api import async_playwright
LIVE = 'file://' + os.environ['KOA_LIVE']
HERE = os.path.dirname(os.path.abspath(__file__)); FX = os.path.join(HERE, 'fixtures')
PLAY = '''([until, speed]) => new Promise(r => { const k = window.__koa; if (k.game && speed) k.game.spb /= speed; const iv = setInterval(() => { const g = k.game; if (!g) { clearInterval(iv); r(); return; } for (const n of g.notes) if (!n.state && !n._p && g.beat >= n.start - 0.02) { n._p = 1; const p = n.pitch === 'any' ? 60 : n.pitch; k.press(p, .7, 'midi'); setTimeout(() => k.release(p), Math.max(90, (n.dur || 0.5) * g.spb * 0.8)); } if (until && g.beat > until) { clearInterval(iv); setTimeout(r, 60); } }, 8); })'''
async def main():
    errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 1112, 'height': 834}, has_touch=True); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(LIVE); await pg.wait_for_selector('#btnStart'); await pg.click('#btnStart'); await pg.wait_for_timeout(800)
        async def journey(id, tier=None):
            await pg.evaluate("([id, t]) => { const k = window.__koa; k.openIntro(id); k.startGame('perform', t); }", [id, tier])
            if await pg.evaluate("() => !!document.querySelector('#hcGo') && document.querySelector('#hcGo').offsetParent !== null"): await pg.click('#hcGo')
            await pg.evaluate(PLAY, [0, 0]); await pg.wait_for_selector('#results.on', timeout=120000); await pg.wait_for_timeout(600)
        async def arcade(id, d, speed=2):
            await pg.evaluate("([id, d]) => window.__koa.startArcade(id, d)", [id, d])
            if await pg.evaluate("() => document.querySelector('#hcGo') && document.querySelector('#hcGo').offsetParent !== null"): await pg.click('#hcGo')
            await pg.evaluate(PLAY, [0, speed]); await pg.wait_for_selector('#arcRes.on', timeout=180000); await pg.wait_for_timeout(600)
        for id in ['r1-01-landmarks', 'r1-02-steps']: await journey(id)
        await journey('r1-03-five', 'slow')
        await journey('r1-07-boss-ode')
        for id, d in [('saints', 0), ('saints', 1), ('ode', 0), ('ode', 2), ('frere', 0)]: await arcade(id, d)
        BOT = '''async ([kind, arg]) => { const k = window.__koa; k.startWarm(kind, arg); const g0 = k.game; if (!g0) return; g0.spb /= 2; await new Promise(r => { const iv = setInterval(() => { const g = k.game; if (!g || g !== g0) { clearInterval(iv); r(); return; } for (const n of g.notes) if (!n.state && !n._p && g.beat >= n.start - 0.02) { n._p = 1; k.press(n.pitch, .7, 'midi'); setTimeout(() => k.release(n.pitch), 120); } }, 8); }); }'''
        await pg.evaluate(BOT, ['five', 'R']); await pg.wait_for_timeout(800)
        await pg.evaluate("() => { const k = window.__koa; k.startWarm('improv'); k.game.spb /= 40; }"); await pg.wait_for_timeout(9000)
        # the public-domain Ode to Joy fixture, brought in as his own file
        await pg.evaluate("() => window.__koa.renderArcade()"); await pg.set_input_files('#impFile', os.path.join(FX, 'ode-voice.musicxml')); await pg.wait_for_selector('#impScr.on'); await pg.click('#impSave'); await pg.wait_for_selector('#arcade.on')
        # written directly: XP for the shop and the unlock, two earlier warm-up days and a longer streak
        written = ['xp +6000', 'warm-up days 2026-11-28 and 2026-11-29', 'streak count 5']
        await pg.evaluate("() => { const k = window.__koa, s = k.save, w = k.warmSave(); s.xp += 6000; w.days['2026-11-28'] = 7; w.days['2026-11-29'] = 3; s.streak.count = 5; }")
        await pg.evaluate("() => window.__koa.renderArcade()"); await pg.wait_for_timeout(300)
        await pg.click('#arcList .mine [data-unlock]'); await pg.wait_for_timeout(300)
        await pg.evaluate("() => window.__koa.openHub('map', 'shop')"); await pg.wait_for_timeout(400)
        for it in ['ice', 'snd-epiano', 'song-allofme']:
            await pg.click(f'[data-buy="{it}"]'); await pg.wait_for_timeout(300)
        await pg.click('[data-use="snd-epiano"]'); await pg.wait_for_timeout(200)
        await pg.evaluate("() => window.__koa.renderArcade()"); await pg.wait_for_timeout(300)
        gold = await pg.evaluate("() => { const b = document.querySelector('[data-theme=\"gold\"]'); return !!b && !b.disabled; }")
        await pg.click('[data-theme="gold"]' if gold else '[data-theme="ice"]'); await pg.wait_for_timeout(300)
        dump = await pg.evaluate("() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^koa_/.test(k) && k !== 'koa_cloud_v1' && k !== 'koa_errlog') o[k] = localStorage.getItem(k); } return o; }")
        seen = await pg.evaluate("""() => { const k = window.__koa, s = k.save, A = s.arcade; return { wallet: k.wallet(), xp: s.xp, arcadeXp: A.xp, theme: A.theme, sound: s.sound,
            journeyStops: Object.keys(s.lessons).filter(id => s.lessons[id].stars >= 1).length, arcadeStars: Object.values(A.songs).reduce((a, x) => a + Object.values(x).reduce((b, r) => b + (r.stars || 0), 0), 0),
            mySongs: k.mySongs.map(x => x.id), unlocked: k.arcade.filter(x => x.mine).map(x => !k.myLocked(x)) }; }""")
        await b.close()
    out = {'made': 'by tools/tests/make-live-save.py, playing main as it was on 2 Dec 2026 (commit 891f079)', 'written': written, 'seen': seen, 'storage': dump}
    open(os.path.join(FX, 'save-live-2026-12-02.json'), 'w').write(json.dumps(out, indent=1, sort_keys=True))
    print(json.dumps(seen)); print('errors', errs)
asyncio.run(main())
