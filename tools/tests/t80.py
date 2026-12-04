# Fix the hands (3 Dec 2026). A file that does not say which hand plays what gets its hands guessed by following
# each hand ("auto"); and any of his files can be corrected on a piano-roll screen: tap or drag to move notes to
# the other hand, hear the bars, undo, guess again, save into his copy (synced like a rename).
# The stand-in for his file is Beethoven's Moonlight Sonata (public domain, a built-in chart), packed as if it had
# been imported with every note split at middle C, so the written hands are known and the guess can be scored.
import asyncio, os, json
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
        await pg.goto(BUNDLE); await pg.wait_for_selector('#btnStart'); await pg.evaluate("() => localStorage.clear()")
        truth = await pg.evaluate("""() => { const s = ARC.find((x) => x.id === 'moon'), N = s.levels[2].notes.filter((n) => typeof n.pitch === 'number');
            const P = { id: 'my-test-moon', title: 'Moonlight test', ver: '', timeSig: s.timeSig, key: s.key, tempo: s.levels[2].tempo, bars: Math.ceil(Math.max(...N.map((n) => n.start + n.len)) / s.timeSig[0]), src: { file: 'x.mid', fmt: 'MIDI' }, at: 1, m: 1, sing: false,
              n: N.map((n) => [n.pitch, n.start, n.len, n.pitch >= 60 ? 1 : 0, 60, -1]), g: [], ly: [], pd: [] };
            localStorage.setItem('koa_songs_v1', JSON.stringify([P])); return N.map((n) => n.hand); }""")
        await pg.reload(); await pg.wait_for_selector('#btnStart'); await pg.click('#btnStart'); await pg.wait_for_timeout(300)
        await pg.evaluate("() => { show('arcade'); window.__koa.renderArcade(); }"); await pg.wait_for_timeout(300)
        ok(await pg.evaluate("() => !!document.querySelector('[data-hands=\"my-test-moon\"]')"), 'his file\'s card has a "Fix the hands" button')
        await pg.evaluate("() => document.querySelector('[data-hands=\"my-test-moon\"]').click()"); await pg.wait_for_timeout(300)
        ok(await pg.evaluate("() => document.getElementById('handScr').classList.contains('on')"), 'the button opens the screen')
        page = await pg.text_content('#hfPage'); ok(page.startswith('Bars 1 to 4 of'), 'four bars at a time: %s' % page)
        await pg.screenshot(path='/tmp/t80-hands.png')
        score = "(t) => { const h = window.__koa.hf.hand; return h.filter((x, i) => x === t[i]).length / h.length; }"
        before = await pg.evaluate(score, truth)
        # tap the first note on the page
        pos = await pg.evaluate("""() => { const g = hfGeom(), r = g.cv.getBoundingClientRect(), i = g.idx[0], a = window.__koa.hf.P.n[i];
            return { i, x: r.left + g.x(a[1]) + 4, y: r.top + g.y(a[0]) + g.rowH / 2, h: window.__koa.hf.hand[i] }; }""")
        await pg.mouse.click(pos['x'], pos['y']); await pg.wait_for_timeout(100)
        st = await pg.evaluate("(i) => ({ h: window.__koa.hf.hand[i], n: hfChanged(), count: document.getElementById('hfCount').textContent })", pos['i'])
        ok(st['h'] != pos['h'] and st['n'] == 1 and '1 moved' in st['count'], 'a tap moves the note to the other hand: %s' % st)
        await pg.click('#hfUndo'); await pg.wait_for_timeout(100)
        ok(await pg.evaluate("(i) => window.__koa.hf.hand[i]", pos['i']) == pos['h'], 'Undo puts it back')
        # drag across the notes of the first beat column
        await pg.click('#hfNext'); await pg.wait_for_timeout(100)
        ok((await pg.text_content('#hfPage')).startswith('Bars 5 to 8'), 'the next page')
        await pg.click('#hfPrev')
        # drag down through the notes at the first beat: every note touched goes to one hand, one undo step
        dr = await pg.evaluate("""() => { const g = hfGeom(), r = g.cv.getBoundingClientRect(), hf = window.__koa.hf;
            const col = g.idx.filter((i) => hf.P.n[i][1] < 0.01).sort((a, b) => hf.P.n[b][0] - hf.P.n[a][0]);
            return { col, x: r.left + g.x(0) + 4, ys: col.map((i) => r.top + g.y(hf.P.n[i][0]) + g.rowH / 2), first: hf.hand[col[0]] }; }""")
        await pg.mouse.move(dr['x'], dr['ys'][0]); await pg.mouse.down()
        for y in dr['ys'][1:]: await pg.mouse.move(dr['x'], y, steps=4)
        await pg.mouse.up(); await pg.wait_for_timeout(100)
        hs = await pg.evaluate("(c) => c.map((i) => window.__koa.hf.hand[i])", dr['col'])
        to = 'L' if dr['first'] == 'R' else 'R'
        ok(len(dr['col']) >= 2 and all(h == to for h in hs), 'a drag moves every note it crosses to the same hand: %s' % hs)
        await pg.click('#hfUndo'); await pg.wait_for_timeout(100)
        ok(await pg.evaluate("() => hfChanged()") == 0, 'one Undo takes back the whole drag')
        # guess again: two taps, and it agrees better with the written hands than the middle-C split did
        await pg.click('#hfGuess'); ok('Sure' in await pg.text_content('#hfGuess'), 'guessing again asks first')
        await pg.click('#hfGuess'); await pg.wait_for_timeout(300)
        after = await pg.evaluate(score, truth)
        ok(after > before + 0.05, 'the guess puts more notes in the written hand: %.1f%% before, %.1f%% after' % (100 * before, 100 * after))
        moved = await pg.evaluate("() => hfChanged()")
        await pg.click('#hfHear'); await pg.wait_for_timeout(700)
        ok(await pg.text_content('#hfHear') == 'Stop', 'Hear these bars plays, with a Stop button')
        await pg.screenshot(path='/tmp/t80-play.png')
        await pg.click('#hfHear')
        # leaving without saving asks first
        await pg.click('#hfBack'); await pg.wait_for_timeout(100)
        ok(await pg.evaluate("() => document.getElementById('handScr').classList.contains('on')"), 'leaving with unsaved moves warns first')
        await pg.click('#hfSave'); await pg.wait_for_timeout(200)
        sv = await pg.evaluate("""(t) => { const P = JSON.parse(localStorage.getItem('koa_songs_v1'))[0], s = ARC.find((x) => x.id === 'my-test-moon');
            return { m: P.m, right: P.n.filter((a, i) => (a[3] ? 'R' : 'L') === t[i]).length / P.n.length, hands: s.hands, changed: hfChanged() }; }""", truth)
        ok(sv['m'] > 1 and abs(sv['right'] - after) < 1e-9 and sv['changed'] == 0, 'Save keeps the hands in his copy and marks it changed for syncing: %s' % sv)
        ok(sv['hands']['r'] == sum(1 for x in await pg.evaluate("() => window.__koa.hf.hand") if x == 'R'), 'the Arcade uses the saved hands')
        await pg.click('#hfBack'); await pg.wait_for_timeout(200)
        ok(await pg.evaluate("() => document.getElementById('arcade').classList.contains('on')"), 'back to the Arcade after saving')
        # phone width: two bars a page
        await pg.set_viewport_size({'width': 390, 'height': 844}); await pg.evaluate("() => window.__koa.openHands('my-test-moon')"); await pg.wait_for_timeout(200)
        ok((await pg.text_content('#hfPage')).startswith('Bars 1 to 2'), 'a phone shows two bars a page')
        await pg.screenshot(path='/tmp/t80-phone.png')
        # the importer's guess for a one-line file is "follow each hand"
        roles = await pg.evaluate("() => KOA_IMPORT.guess([{ notes: [], n: 10, name: 'Piano', mean: 60 }])")
        ok(roles == ['auto'], 'a file with one line is guessed as "follow each hand": %s' % roles)
        await b.close()
    print('errors', errs); print('failed checks:', fails)
asyncio.run(main())
