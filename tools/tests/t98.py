# Chords named as a song plays (corner of the play screen, Studio, the Warm-up's drill of a song's chords), and what
# moves behind the game: the sky's colour follows the chord, the Effects setting is obeyed, and it stays cheap.
import asyncio, os
from playwright.async_api import async_playwright
async def main():
    errs = []; fails = []
    def ok(c, m):
        print(('ok   ' if c else 'FAIL ') + m)
        if not c: fails.append(m)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 1112, 'height': 834}); pg.set_default_timeout(10000); pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('file://' + os.environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')); await pg.wait_for_selector('#btnStart')
        go = "([id, d, l]) => { initAudio(); __koa.startArcade(id, d, l); const q = document.getElementById('hcGo'); if (q.offsetParent) q.click(); }"
        now = "() => ({ n: cnName.textContent, w: cnWhat.textContent, x: cnNext.textContent, on: document.getElementById('chordNow').offsetParent !== null })"
        # the chord changes with the music, and the colour with the chord
        await pg.evaluate(go, ['prel', 3, True]); seen = []
        for bar in range(6):
            await pg.evaluate("(b) => { __koa.game.beat = b; }", bar * 4 + 0.5); await pg.wait_for_timeout(700); r = await pg.evaluate(now); seen.append(r['n']); 
            if bar == 0: c0 = await pg.evaluate("() => AIR.rgb.map(Math.round)"); ok(r['on'] and r['w'] == 'C major · home' and r['x'] == 'then Dm', 'bar 1: ' + str(r))
            if bar == 1: c1 = await pg.evaluate("() => AIR.rgb.map(Math.round)")
        ok(seen == ['C', 'Dm', 'G', 'C', 'Am', 'D'], 'Bach, bars 1 to 6: ' + str(seen)); ok(sum(abs(x - y) for x, y in zip(c0, c1)) > 60, 'the sky changes colour with the chord: %s, %s' % (c0, c1))
        # a tap pauses and explains; closing leaves the pause as it was
        await pg.click('#chordNow'); r = await pg.evaluate("() => ({ p: !!__koa.game.paused, name: ccName.textContent, tabs: document.querySelectorAll('#ccTabs button').length, go: getComputedStyle(ccGo).display })"); ok(r['p'] and r['name'] == 'D major' and 3 <= r['tabs'] <= 6 and r['go'] == 'none', 'a tap pauses and opens the card: ' + str(r))
        t = await pg.inner_text('#ccText'); ok('F♯' in t and 'surprise' in t, 'D in C major: F sharp, and a surprise'); await pg.click('#ccClose'); ok(await pg.evaluate("() => !!__koa.game.paused && getComputedStyle(document.getElementById('pauseBox')).display !== 'none'"), 'still paused after the card'); await pg.click('#pzQuit')
        # every rung of every built-in song that can be placed is named; a run with one hand uses the whole song
        r = await pg.evaluate("() => { const out = []; for (const s of ARC) for (const d of [0, 1, 2, 3, 4, 5]) { const lv = arcLv(s, d), c = runChords({ arcade: { id: s.id }, notes: lv.notes, key: lv.key || s.key }); if (!c) out.push(s.id + d); } return out; }"); ok(set(r) <= {'king0', 'king1'}, 'rungs without chords: ' + str(r))
        await pg.evaluate(go, ['chop7', 4, False]); await pg.wait_for_timeout(300); r = await pg.evaluate(now); ok(r['on'] and r['n'] == 'E', 'left hand alone still names the chord: ' + str(r)); await pg.click('#btnQuit')
        # Studio: the chords in the chosen bars, the card, and on to the drill
        await pg.evaluate("() => show('title')"); await pg.click('#btnStudio'); await pg.click('[data-sud=chop7]'); await pg.evaluate("() => sudChange({ a: 11, n: 4 })"); r = await pg.evaluate("() => [...document.querySelectorAll('#sudChords button')].map(x => x.textContent)"); ok(r[:1] == ['A'] and 'F♯' in r and 'Bm' in r, 'chords in bars 12 to 15: ' + str(r))
        ok(await pg.evaluate("() => sudGo.getBoundingClientRect().bottom <= innerHeight"), 'Practise is on the screen without scrolling')
        await pg.click('#sudGo'); await pg.wait_for_timeout(200)
        if await pg.evaluate("() => hcGo.offsetParent !== null"): await pg.click('#hcGo')
        names = []
        for beat in (0.5, 3.5, 6.5, 12.5): await pg.evaluate("(b) => { __koa.game.beat = b; }", beat); await pg.wait_for_timeout(120); names.append((await pg.evaluate(now))['n'])
        ok(names[0] == names[3] == 'A' and names[1] == 'F♯' and names[2] == 'Bm', 'Studio names the bars it loops, and starts over with them: ' + str(names)); await pg.click('#btnQuit')
        await pg.click('#sudChords [data-chord="Bm"]'); await pg.click('#ccGo'); r = await pg.evaluate("() => ({ on: document.getElementById('warm').classList.contains('on'), sel: warmSong.value, t: document.querySelector('.wrow:nth-child(2) .wBody').innerText })"); ok(r['on'] and r['sel'] == 'chop7' and 'From Prelude in A major' in r['t'], 'Studio leads to the drill: ' + str(r)[:200])
        await pg.click('[data-warm=chords]')
        if await pg.evaluate("() => !!__koa.card"): await pg.click('#ccGo')
        r = await pg.evaluate("() => ({ k: __koa.game.L.key, t: __koa.game.L.title, f: __koa.game.notes.every(n => n.finger > 0) })"); ok(r['k'] == 'A' and r['f'], 'the drill in the song\'s key, with fingers: ' + str(r)); await pg.click('#btnQuit')
        await pg.reload(); await pg.click('#btnWarm'); ok(await pg.evaluate("() => warmSong.value") == 'chop7', 'the choice is kept'); await pg.click('.wSets [data-prog="1"]'); ok(await pg.evaluate("() => warmSong.value === '' && document.querySelector('.wSets [aria-pressed=true]').textContent") == 'The big four', 'and changed back')
        # the moving pictures: drawn, never brighter than a note, cheap, and gone with Effects off
        await pg.evaluate("() => show('title')"); await pg.evaluate(go, ['prel', 3, True]); await pg.evaluate("() => { __koa.game.beat = 20; }"); await pg.wait_for_timeout(2500)
        r = await pg.evaluate("() => { const e = document.getElementById('playAir'), d = AIR.x.getImageData(0, 0, e.width, e.height).data; let m = 0, on = 0; for (let i = 3; i < d.length; i += 4) { m = Math.max(m, d[i]); if (d[i] > 8) on++; } const G = __koa.game, lay = layout(), t = performance.now(); for (let k = 1; k <= 60; k++) airPlay(G, t + k * 110, lay); AIR.x.getImageData(0, 0, 1, 1); return { max: m * getComputedStyle(e).opacity, share: on / (d.length / 4), ms: (performance.now() - t) / 60 }; }"); print('sky:', r); ok(r['share'] > 0.15 and r['max'] < 215, 'the sky is drawn and stays below a note\'s brightness'); ok(r['ms'] < 6, 'one picture of it takes %.1f ms here' % r['ms'])
        await pg.click('#btnQuit'); await pg.evaluate("() => { fxSet('off'); }"); await pg.evaluate(go, ['prel', 3, True]); await pg.wait_for_timeout(300); ok(await pg.evaluate("() => getComputedStyle(document.getElementById('playAir')).display") == 'none', 'Effects off: a still picture'); await pg.click('#btnQuit')
        print('errors', errs); print('failed checks:', fails); await b.close()
asyncio.run(main())
