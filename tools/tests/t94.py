# Practising is never locked: Learn, Loop and Listen on every song, whatever the XP and stars (built-in songs in closed
# tiers, his own files not yet unlocked). Playing a locked rung for a score still is. All of Me is open from the start,
# and what was once spent on it is back in the purse, once.
import asyncio, os
from playwright.async_api import async_playwright
BUNDLE = 'file://' + os.environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')
FX = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fixtures')
async def main():
    fails = []; errs = []
    def ok(c, m):
        print(('ok   ' if c else 'FAIL ') + m)
        if not c: fails.append(m)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 1112, 'height': 834}); pg.set_default_timeout(8000); pg.on('pageerror', lambda e: errs.append(str(e)[:200])); E = pg.evaluate
        await pg.add_init_script('window.__koaCard = 0'); await pg.goto(BUNDLE); await pg.click('#btnArcade'); await pg.wait_for_selector('#arcade.on'); await pg.wait_for_timeout(400)
        buf = lambda f, n: {'name': n, 'mimeType': 'application/octet-stream', 'buffer': open(os.path.join(FX, f), 'rb').read()}
        await pg.set_input_files('#impFile', [buf('ode-voice.mid', 'one.mid'), buf('ode-voice.musicxml', 'two.musicxml')]); await pg.wait_for_timeout(1200)
        ok(await E("() => mySongs.length") == 2 and await E("() => ARC.filter((s) => s.mine).every(myLocked)") and await E("() => totalXp()") == 0, 'a new player with two locked files and no XP')
        await E("() => document.querySelectorAll('#arcList details').forEach((d) => (d.open = true))")
        st = await E("""() => { const by = {}; document.querySelectorAll('#arcList .song').forEach((c) => { const id = (c.querySelector('[data-listen]') || {dataset: {}}).dataset.listen; by[id] = { learn: !(c.querySelector('[data-d="5"]') || { disabled: true }).disabled, loop: !!c.querySelector('[data-loopsong]:not(:disabled)'), listen: !!c.querySelector('[data-listen]:not(:disabled)'), shut: !!c.querySelector('.lv button[data-d="3"]:disabled') }; }); return { n: Object.keys(by).length, all: ARC.length, bad: Object.entries(by).filter(([k, v]) => !v.learn || !v.loop || !v.listen).map((x) => x[0]), shut: Object.values(by).filter((v) => v.shut).length }; }""")
        ok(st['n'] == st['all'] and not st['bad'], 'Learn, Loop and Listen are on every card (%d of %d), missing on %s' % (st['n'], st['all'], st['bad']))
        ok(st['shut'] > 2, 'while playing for a score is still locked on %d of them' % st['shut'])
        far = await E("() => ARC.filter((s) => !s.mine && !tierOpen(s)).slice(-1)[0].id"); mine = await E("() => ARC.find((s) => s.mine).id")
        for id, nm in ((far, 'a built-in song in a closed tier'), (mine, 'his own file, not unlocked')):
            await E("() => renderArcade()"); ok(await E("(id) => document.querySelector(`#arcList [data-song=\"${id}\"][data-d=\"3\"]`).disabled", id), nm + ': Expert cannot be pressed')
            await E("(id) => startArcade(id, 5)", id); await pg.click('#lpSteps .lpStep:not([disabled])'); await pg.wait_for_timeout(300); ok(await E("() => !!game && game.mode === 'wait'"), nm + ': Learn starts'); await pg.click('#btnQuit'); await pg.wait_for_timeout(200)
            await E("(id) => startArcade(id, 3, true)", id); await pg.wait_for_timeout(200); ok(await E("() => !!game && game.mode === 'listen'"), nm + ': Listen starts'); await pg.click('#btnQuit'); await pg.wait_for_timeout(200)
            await E("(id) => loopPick(id)", id); await pg.click('[data-lp="a+"]'); await pg.click('[data-lp="b-"]'); await pg.click('#loopGo'); await pg.wait_for_timeout(300)
            ok(await E("() => !!game && !!game.L.arcade.loop && game.L.arcade.loop.bars[0] === 1 && game.notes.length > 0"), nm + ': Loop starts on the bars he chose'); x0 = await E("() => JSON.stringify(save.arcade.songs || {})")
            await pg.click('#btnQuit'); await pg.wait_for_timeout(200); ok(x0 == await E("() => JSON.stringify(save.arcade.songs || {})"), nm + ': and keeps no score')
        # his All of Me: tied to its slot, never locked, whatever it would have cost
        await E("(id) => { const s = mySongs.find((x) => x.id === id); s.slot = 'song-allofme'; s.title = 'All of Me'; myStore(); myLoad(); renderArcade(); }", mine)
        ok(await E("(id) => { const s = ARC.find((x) => x.id === id); return !myLocked(s) && tierOpen(s); }", mine), 'All of Me is open with no XP and no stars')
        await E("(id) => startArcade(id, 0)", mine); ok(await E("() => !!game"), 'and its Easy rung starts'); await pg.click('#btnQuit'); await pg.wait_for_timeout(200)
        # an old save that paid 3,000 for it
        r = await E("""() => { save.xp = 5000; save.owned = { 'song-allofme': true, ice: true }; persist(); const a = wallet(), t = totalXp(), ice = SHOP.find((x) => x.id === 'ice').price;
          save = mergeSaves(save, JSON.parse(JSON.stringify(save))); save = mergeSaves(JSON.parse(JSON.stringify(save)), save); const b = wallet(); const B = bkMake(); bkApply(bkRead(B.text), 'add'); bkApply(bkRead(B.text), 'replace'); return { a, b, c: wallet(), want: t - ice, own: save.owned['song-allofme'] }; }""")
        ok(r['a'] == r['b'] == r['c'] == r['want'] and r['own'], 'the 3,000 XP is back once, and stays once after merges and restores: %s' % r)
        await E("() => openHub('arcade', 'card')"); ok('All of Me' in await pg.text_content('#hubBody') and '3,000' in await pg.text_content('#hubBody'), 'Backstage says what came back')
        await b.close()
    print('errors', errs); print('failed checks:', fails)
asyncio.run(main())
