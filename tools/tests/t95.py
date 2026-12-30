# Suggested fingers in the Arcade, and notes that stay on time when the picture stutters (29 Dec 2026).
# A built-in song and an imported file (public domain, tools/tests/fixtures) get a finger on every note, on every
# rung; nothing of it is stored; a stutter of 200 ms does not make a note late; a key struck during one counts.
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
        cx = await b.new_context(viewport={'width': 1112, 'height': 834}); pg = await cx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.add_init_script("window.__koaCard = true"); await pg.goto(BUNDLE); await pg.click('#btnArcade'); await pg.wait_for_timeout(1500)
        await pg.set_input_files('#impFile', os.path.join(FX, 'ode-voice.musicxml')); await pg.wait_for_selector('#impScr.on'); await pg.click('#impSave'); await pg.wait_for_selector('#arcade.on')
        r = await pg.evaluate("""() => { const mine = ARC.find((s) => s.mine), S = arcSave(); S.xp = 1e6; for (const x of ARC.slice(0, 20)) S.songs[x.id] = { 0: { stars: 5 }, 1: { stars: 5 }, 2: { stars: 5 }, 3: { stars: 5 } };
            (S.unlock = S.unlock || {}); const out = {};
            for (const s of [ARC.find((x) => x.id === 'entertainer'), mine]) for (const d of [0, 1, 4, 2, 3]) { const lv = arcLv(fingerSong(s), d); out[(s.mine ? 'file' : 'built-in') + ' ' + d] = [lv.notes.length, lv.notes.filter((n) => !n.finger).length]; }
            return { out, store: JSON.stringify(mySongs), pack: JSON.stringify(mySongs[0].n[0]).split(',').length }; }""")
        print(r['out'])
        ok(all(v[0] > 0 and v[1] == 0 for v in r['out'].values()), 'every note has a finger: built-in and his own file, all five rungs')
        ok('finger' not in r['store'] and r['pack'] == 6, 'nothing about fingers is stored with his song')
        await pg.evaluate("() => startArcade('entertainer', 0, false)"); await pg.wait_for_timeout(500)
        t = await pg.inner_text('#hcText'); ok('with finger' in t or 'with the thumb' in t, 'the card says which finger starts'); ok('suggestion' in t, 'and calls the numbers a suggestion')
        await pg.screenshot(path='/tmp/t95-card.png'); await pg.click('#hcGo'); await pg.wait_for_timeout(2600); await pg.screenshot(path='/tmp/t95.png')
        ok(await pg.evaluate("() => game.notes.every((n) => n.finger)"), 'the run itself carries them')
        await pg.click('#btnQuit')
        # listen, with a stutter of about 200 ms every half second: no note may be sent after its moment
        r = await pg.evaluate("""async () => { const L = [], old = tone; tone = (m, v, d, x, at) => { L.push(at); return old(m, v, d, x, at); }; startArcade('entertainer', 3, true); if (game.hold) document.getElementById('hcGo').click();
            const end = performance.now() + 9000; while (performance.now() < end) { await new Promise((r) => setTimeout(r, 300)); const t = performance.now(); while (performance.now() - t < 200); } tone = old; return { n: L.length, late: L.filter((x) => x < 0).map((x) => Math.round(-x * 1000)) }; }""")
        print(r); ok(r['n'] > 40 and len(r['late']) <= 1, 'the picture freezes for 200 ms again and again: the notes still sound on time'); await pg.click('#btnQuit')
        # a key repeated quickly, each press 60 ms late: every press belongs to its own note
        r = await pg.evaluate("""() => { const N = [0, 0.25, 0.5, 0.75].map((s) => ({ pitch: 60, start: s, state: 0 })), got = []; for (const n of N) { const [x] = noteFor(N, (p) => p === 60, n.start + 0.12, 0.5); x.state = 1; got.push(N.indexOf(x)); } return got; }""")
        ok(r == [0, 1, 2, 3], 'a key repeated quickly and a little late: each press counts for its own note')
        d = await pg.evaluate("() => { const k = window.__koa; k.startArcade('ode', 0, false); const q = document.getElementById('hcGo'); if (q.offsetParent) q.click(); const G = k.game, n = G.notes[0], out = []; for (const ms of [0, 12, -9]) { const x = G.notes[out.length]; G.leadTo = null; G.beat = x.start; G.last = performance.now(); const b = G.tm ? G.tm.s : 0; G.onPress(x.pitch, G.last + ms, 'touch'); out.push(Math.round((G.tm ? G.tm.s : 0) - b)); } document.getElementById('btnQuit').click(); return out; }"); ok(d == [0, 12, -9], 'a press is judged by its own time, between two pictures too: ' + str(d))
        await b.close()
    print('errors', errs); print('failed checks:', fails)
asyncio.run(main())
