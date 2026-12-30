# Studio (part of a song, round and round, speed and hands changed while playing) and the Arcade's order, stars and Listen.
# KOA_SHOTS=folder also saves pictures of each screen at iPad, Mac and phone sizes.
import asyncio, os
from playwright.async_api import async_playwright
BUNDLE = 'file://' + os.environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')
SHOTS = os.environ.get('KOA_SHOTS')
A = ['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']
# plays every note as it comes, except the rounds named
BOT = """(skip) => { const k = window.__koa; clearInterval(window.__bot); window.__bot = setInterval(() => { const g = k.game; if (!g || g.paused || g.L.studio == null) return;
  for (const n of g.notes) if (!n.state && !n._p && g.beat >= n.start - 0.01 && !(g.leadTo != null && g.beat < g.leadTo)) { n._p = 1; if (skip.includes(n.lapN)) continue; k.press(n.pitch, .7, 'midi'); setTimeout(() => k.release(n.pitch), 30); } }, 4); }"""
REC = "() => JSON.stringify([window.__koa.save.arcade, window.__koa.save.lessons, window.__koa.save.xp])"
async def main():
    fails = []; errs = []
    def ok(c, m):
        print(('ok   ' if c else 'FAIL ') + m)
        if not c: fails.append(m)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=A)
        pg = await b.new_page(viewport={'width': 1112, 'height': 834}, has_touch=True); pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        pg.set_default_timeout(8000)
        on = lambda i: pg.evaluate("(i) => document.getElementById(i).classList.contains('on')", i)
        txt = lambda i: pg.evaluate("(i) => document.getElementById(i).textContent", i)
        g = lambda: pg.evaluate("() => { const g = window.__koa.game; return g && { mode: g.mode, spb: g.spb, beat: g.beat, n: g.notes.length, hands: [...new Set(g.notes.map(x => x.hand))].join(''), S: g.L.studio, d: g.L.arcade && g.L.arcade.d, tempo: g.L.tempo, paused: !!g.paused, title: g.L.title, fing: g.notes.every(x => x.finger), guide: (g.L.guide || []).length, end: g.end, bar: g.bar, first: g.notes[0].start }; }")
        await pg.goto(BUNDLE)
        try:
            await pg.click('#btnArcade'); await pg.wait_for_selector('#arcade.on')
            r = await pg.evaluate("""() => { const k = window.__koa, tiers = [...document.querySelectorAll('#arcList .tierSongs')].map(t => [...t.querySelectorAll('[data-fav]')].map(x => x.dataset.fav)); return { n: tiers.flat().length, bad: tiers.filter(t => t.some((id, i) => i && k.myLevel(k.arcade.find(s => s.id === id)) < k.myLevel(k.arcade.find(s => s.id === t[i - 1])))).length, moved: k.arcade.filter(s => !s.mine && k.tierOf(s) > s.tier).map(s => s.id) }; }""")
            ok(r['n'] == 22 and r['bad'] == 0, 'every tier runs from easy to hard: %d songs' % r['n']); ok(r['moved'] == [], 'no built-in song moved to a later tier, so nothing he could play got locked')
            unfold = "() => document.querySelectorAll('.tierFold').forEach(d => d.open = true)"
            await pg.evaluate(unfold); await pg.click('[data-fav="noct"]'); await pg.evaluate(unfold); await pg.click('[data-fav="elise"]'); f = await pg.evaluate("() => [document.querySelector('#arcList .tierH h2').textContent, [...document.querySelector('#arcList .tierSongs').querySelectorAll('[data-fav]')].map(x => x.dataset.fav), document.querySelectorAll('[data-fav=elise]').length]")
            ok(f == ['Starred', ['elise', 'noct'], 1], 'starred songs sit at the top, easiest first, and only there: ' + str(f))
            await pg.reload(); await pg.click('#btnArcade'); await pg.wait_for_selector('#arcade.on'); ok(await pg.evaluate("() => document.querySelector('[data-fav=elise]').getAttribute('aria-pressed')") == 'true', 'and are still starred next time')
            if SHOTS: await pg.wait_for_timeout(900); await pg.screenshot(path=SHOTS + '/arcade.png')
            await pg.click('[data-fav="noct"]')
            await pg.evaluate(unfold); await pg.click('[data-listen="clair"]'); s = await g(); full = await pg.evaluate("() => { const k = window.__koa, s = k.arcade.find(x => x.id === 'clair'), l = k.arcLv(s, 3); return [l.notes.length, l.tempo]; }")
            ok(s['mode'] == 'listen' and s['n'] == full[0] and s['tempo'] == full[1] and s['hands'] in ('RL', 'LR'), 'Listen plays the whole of Clair de Lune, both hands, at its own speed: %d notes' % s['n'])
            await pg.wait_for_timeout(4500); ok(await pg.evaluate("() => window.__koa.game.lastClick === -99 && window.__koa.game.beat > 0"), 'with no click or drums over it'); await pg.click('#btnQuit'); await pg.click('#arcBack')

            await pg.click('#btnStudio'); await pg.wait_for_selector('#studio.on'); n = await pg.evaluate("() => [document.querySelectorAll('[data-sud]').length, document.querySelector('#sudList h2').textContent, document.querySelector('[data-sud]').dataset.sud, window.__koa.arcade.length]"); ok(n == [22, 'Starred', 'elise', 22], 'Studio lists every song, starred first, none locked: ' + str(n))
            if SHOTS: await pg.wait_for_timeout(700); await pg.screenshot(path=SHOTS + '/studio-list.png')
            r0 = await pg.evaluate(REC)
            await pg.click('[data-sud="elise"]'); await pg.click('[data-len="2"]'); await pg.click('#sudHands [data-hand="R"]'); ok(await txt('sudWhat') == 'Bars 1 to 2 of ' + (await txt('sudWhat')).split(' ')[-1], 'two bars chosen')
            box = await pg.evaluate("() => { const r = document.getElementById('sudCv').getBoundingClientRect(); return [r.left, r.top, r.width, r.height, +document.getElementById('sudWhat').textContent.split(' ').pop()]; }"); x = lambda bar: box[0] + box[2] * (bar + .5) / box[4]
            await pg.mouse.click(x(8), box[1] + 60); ok((await txt('sudWhat')).startswith('Bars 9 to 10 '), 'a tap on the picture moves them: ' + await txt('sudWhat'))
            await pg.mouse.move(x(4), box[1] + 60); await pg.mouse.down(); await pg.mouse.move(x(6), box[1] + 60); await pg.mouse.up(); ok((await txt('sudWhat')).startswith('Bars 5 to 7 '), 'a drag chooses the bars it crosses: ' + await txt('sudWhat'))
            await pg.click('[data-step="b-"]'); await pg.click('[data-step="a+"]'); ok((await txt('sudWhat')).startswith('Bar 6 '), 'the steppers fine-tune: ' + await txt('sudWhat')); await pg.click('[data-len="2"]')
            await pg.evaluate("() => { const r = document.getElementById('sudSpeed'); r.value = 50; r.dispatchEvent(new Event('input')); }"); parts = await txt('sudParts')
            if SHOTS: await pg.wait_for_timeout(500); await pg.screenshot(path=SHOTS + '/studio-set.png')
            await pg.click('#sudHear'); s = await g(); ok(s['mode'] == 'listen' and s['hands'] in ('RL', 'LR') and not await pg.evaluate("() => getComputedStyle(document.getElementById('studioPanel')).display === 'flex'"), 'Listen to these bars plays both hands once'); await pg.wait_for_function("() => document.getElementById('studio').classList.contains('on')", timeout=40000); ok(True, 'and comes back by itself')
            await pg.click('#sudGo'); await pg.evaluate("() => { sudShown = true; sudPanel(); }"); s = await g(); base = await pg.evaluate("() => { const k = window.__koa; return k.arcLv(k.arcade.find(x => x.id === 'elise'), 3).tempo; }")
            ok(s['hands'] == 'R' and s['S']['lap'] == 2 * s['bar'] and s['S']['laps'] > 10 and abs(60 / s['spb'] - base / 2) < .01 and s['fing'], 'right hand, two bars, half speed, going round %d times, with finger numbers' % s['S']['laps'])
            await pg.evaluate(BOT, [1]); await pg.evaluate("() => { const r = document.getElementById('spSpeed'); r.value = 120; r.dispatchEvent(new Event('input')); }"); s = await g(); ok(abs(60 / s['spb'] - base * 1.2) < .01 and s['beat'] < 1, 'the slider beside him changes the speed at once')
            await pg.wait_for_function("() => window.__koa.game.L.studio.done >= 0", timeout=40000); a = await txt('spLast'); hb = await txt('hudBar'); await pg.wait_for_function("() => window.__koa.game.L.studio.done >= 1", timeout=40000); c = await txt('spLast'); ok('every note' in a and ': 0 of' in c, 'each time round is told: %s / %s' % (a, c)); ok(hb in ('Bar 6', 'Bar 7'), 'the bar shown is the song\'s own: ' + hb)
            if SHOTS: await pg.screenshot(path=SHOTS + '/studio-play.png')
            await pg.click('#btnPause'); s0 = await g(); await pg.click('#spSlow'); await pg.click('#spSlow'); s = await g(); ok(s['paused'] and await txt('spSpeedN') == '110%', 'paused, the speed still changes')
            if SHOTS: await pg.wait_for_timeout(300); await pg.screenshot(path=SHOTS + '/studio-paused.png')
            await pg.click('#pzGo'); await pg.wait_for_function("(b) => !window.__koa.game.paused && window.__koa.game.beat > b", arg=s0['beat'], timeout=20000); s = await g(); ok(abs(60 / s['spb'] - base * 1.1) < .01, 'and holds when he resumes')
            await pg.click('#spNext'); s = await g(); ok(await txt('spBars') == 'Bars 8 to 9' and s['beat'] < 0, 'the next two bars are one press away: ' + await txt('spBars')); await pg.click('#spHands [data-hand="B"]'); s = await g(); ok(s['hands'] in ('RL', 'LR'), 'both hands, without leaving')
            await pg.click('#btnPause'); await pg.click('#spHands [data-hand="L"]'); s = await g(); ok(s['paused'] and s['hands'] == 'L', 'changing hands while paused stays paused'); await pg.click('#pzQuit'); ok(await on('studio') and (await txt('sudWhat')).startswith('Bars 8 to 9'), 'leaving goes back to the set-up')
            await pg.click('[data-len="1"]'); await pg.check('#sudAlong'); await pg.check('#sudRest'); await pg.click('#sudGo'); await pg.evaluate("() => { sudShown = true; sudPanel(); }"); s = await g(); ok(s['guide'] > 0 and s['S']['lap'] == 2 * s['bar'], 'the other hand can play along, and a bar can rest between rounds')
            await pg.evaluate("() => { const g = window.__koa.game; g.notes = g.notes.filter(n => n.lapN < 1); g.end = g.L.studio.lap; g.beat = g.end + 1; }"); await pg.wait_for_timeout(1500); s = await g(); ok(s and s['beat'] < s['end'] / 2 and s['n'] > 1, 'when the rounds run out it goes straight on'); await pg.click('#btnQuit')
            ok(r0 == await pg.evaluate(REC), 'no star, score or XP changed'); await pg.reload(); await pg.click('#btnStudio'); await pg.click('[data-sud="elise"]'); ok((await txt('sudWhat')).startswith('Bar 8 ') and await txt('sudSpeedN') == '110%', 'the last set-up is remembered: ' + await txt('sudWhat') + ', ' + await txt('sudSpeedN'))
            # the controls are folded away until asked for, and there while paused; bars can be added while playing
            await pg.evaluate("() => { if (__koa.game) document.getElementById('btnQuit').click(); __koa.sudOpen('elise'); sudChange({ a: 2, n: 2, h: 'R' }); sudShown = false; }"); await pg.evaluate("() => document.getElementById('sudGo').click()"); await pg.wait_for_timeout(150)
            vis = "() => getComputedStyle(document.getElementById('studioPanel')).display !== 'none'"
            ok(not await pg.evaluate(vis) and await pg.evaluate("() => { const r = spOpen.getBoundingClientRect(); return r.width >= 40 && r.height >= 40 && r.right <= innerWidth; }"), 'the controls start folded into one button'); await pg.click('#btnPause'); ok(await pg.evaluate(vis), 'they are there while paused'); await pg.click('#pzGo'); await pg.wait_for_timeout(100); ok(not await pg.evaluate(vis), 'and fold away again on Resume')
            await pg.click('#spOpen'); ok(await pg.evaluate(vis) and await txt('spLen') == '2 bars', 'the button opens them'); await pg.click('#spMore'); s = await g(); ok(await txt('spBars') == 'Bars 3 to 5' and await txt('spLen') == '3 bars' and s['S']['span'] == 3 * s['bar'] and await pg.evaluate(vis), 'one more bar, without leaving: ' + await txt('spBars')); await pg.click('#spLess'); await pg.click('#spLess'); ok(await txt('spBars') == 'Bar 3' and await pg.evaluate("() => spLess.disabled"), 'and fewer, down to one'); await pg.click('#spOpen'); ok(not await pg.evaluate(vis), 'the button folds them away')
            # two hands, step by step
            await pg.evaluate("() => { if (__koa.game) document.getElementById('btnQuit').click(); }"); await pg.evaluate("() => { __koa.sudOpen('prel'); sudChange({ a: 0, n: 1, f: 120, g: null }); }")
            hint = await txt('sudGdHint'); await pg.click('#sudGuide'); await pg.evaluate("() => { sudShown = true; sudPanel(); }"); await pg.evaluate(BOT, []); s = await g()
            q = await pg.evaluate("() => ({ i: sud.gd.i, n: sud.gd.steps.length, f: sud.gd.f, T: sud.gd.T, step: spStep.textContent, hands: getComputedStyle(spHands).display, mid: '', rest: __koa.game.L.studio.lap })")
            ok(q['i'] == 0 and q['n'] == 4 and str(q['n']) + ' steps' in hint and q['step'] == 'Right hand alone' and q['hands'] == 'none' and s['hands'] == 'R' and q['f'] == 110 and q['rest'] == 8, 'step by step begins with the right hand of bar 1, a little under his speed: %s | %s' % (q, hint))
            seen = []
            for _ in range(80):
                await pg.wait_for_timeout(500); z = await pg.evaluate("() => sud.gd ? [sud.gd.i, sud.gd.f, !!sud.gd.done, [...new Set(__koa.game.notes.map(n => n.hand || 'R'))].sort().join(''), spBars.textContent] : null")
                if z and (not seen or seen[-1] != z): seen.append(z)
                if z and z[2]: break
            order = [x[0] for x in seen]; ok(order == sorted(order) and set(order) == set(range(4)) and seen[-1][2], 'clean rounds walk through every step to the end: ' + str(seen))
            both = [x for x in seen if x[0] == 3]; ok(sorted(set(x[1] for x in both)) == [100, 110, 120] and both[0][3] == 'LR', 'both hands start slower and climb to his speed: ' + str(both))
            ok('done all 4 steps' in await pg.evaluate("() => { document.getElementById('btnQuit').click(); return sudGdHint.textContent; }"), 'the set-up says it is done'); ok(await pg.evaluate("() => JSON.stringify(__koa.save).indexOf('\"g\"') < 0 && JSON.parse(localStorage.getItem('koa_studio_v1')).prel.g.i === 4"), 'kept on the device, not in the save')
            # misses slow it down; the arrows skip; Practise leaves the mode
            await pg.evaluate("() => sudChange({ n: 2, f: 100, g: { a: 0, n: 2, i: 3 } })"); await pg.click('#sudGuide'); await pg.evaluate(BOT, list(range(60))); await pg.wait_for_function("() => sud.gd.f < 80", timeout=40000); ok(await pg.evaluate("() => sud.gd.i === 3 && sud.gd.f === 75"), 'a round of misses slows it by a step, and stays on the step')
            await pg.click('#spNext'); ok(await pg.evaluate("() => sud.gd.i === 4 && spStep.textContent === 'Right hand alone' && spBars.textContent === 'Bar 2'"), 'the arrow goes to the next step'); await pg.evaluate("() => sudStep(99)"); ok(await pg.evaluate("() => sud.gd.i === 8 && spBars.textContent === 'Bars 1 to 2' && spStep.textContent === 'Bars 1 and 2 joined' && spNext.disabled"), 'the last step joins the two bars'); await pg.evaluate("() => sudStep(4)"); await pg.click('#btnPause'); await pg.click('#pzAgain'); ok(await pg.evaluate("() => sud.gd.i === 4 && __koa.game.L.studio.guide"), 'Start again repeats the step')
            await pg.evaluate("() => document.getElementById('btnQuit').click()"); await pg.click('#sudGo'); await pg.evaluate("() => { sudShown = true; sudPanel(); }"); ok(await pg.evaluate("() => !sud.gd && !__koa.game.L.studio.guide && getComputedStyle(spHands).display !== 'none' && spBars.textContent === 'Bars 1 to 2'"), 'Practise is the plain loop again')
            bad = await pg.evaluate("() => { const k = window.__koa, out = []; for (const s of k.arcade) { document.getElementById('sudBack').click(); k.sudOpen(s.id); document.querySelector('#sudLen button:last-child').click(); const h = document.querySelector('#sudHands [data-hand=B]'); if (!h.disabled) h.click(); document.getElementById('sudGo').click(); const g = k.game; if (!g || g.notes.filter(n => n.lapN === 0).length !== k.arcLv(s, 3).notes.length) out.push(s.id); document.getElementById('btnQuit').click(); } return out; }"); ok(bad == [], 'every song opens and plays whole in Studio ' + str(bad))
            for nm, w, h in (('mac', 1440, 900), ('phone', 390, 844), ('phone-side', 844, 390), ('ipad-tall', 834, 1112)):
                await pg.set_viewport_size({'width': w, 'height': h}); await pg.evaluate("() => { window.__koa.sudOpen('elise'); }"); await pg.wait_for_timeout(200); o = await pg.evaluate("() => document.documentElement.scrollWidth - innerWidth")
                if SHOTS: await pg.screenshot(path=SHOTS + '/set-' + nm + '.png', full_page=False)
                await pg.click('#sudGo'); await pg.evaluate("() => { sudShown = true; sudPanel(); }"); await pg.wait_for_timeout(200); q = await pg.evaluate("() => { const r = document.getElementById('studioPanel').getBoundingClientRect(), t = document.getElementById('hudSong').getBoundingClientRect(), k = document.getElementById('kbWrap').getBoundingClientRect(); return [r.left >= 0 && r.right <= innerWidth && r.bottom < k.top, r.top >= t.bottom - 1]; }")
                if SHOTS: await pg.wait_for_timeout(2500); await pg.screenshot(path=SHOTS + '/play-' + nm + '.png')
                await pg.click('#btnPause'); await pg.wait_for_timeout(100); z = await pg.evaluate("() => { const a = document.getElementById('studioPanel').getBoundingClientRect(), b = document.querySelector('.pzBox').getBoundingClientRect(); return a.right <= b.left || a.bottom <= b.top || b.bottom <= a.top || b.right <= a.left; }")
                if SHOTS: await pg.screenshot(path=SHOTS + '/pause-' + nm + '.png')
                await pg.evaluate("() => document.getElementById('btnQuit').click()"); await pg.click('#sudBack'); await pg.click('#sudBack'); await pg.wait_for_timeout(150); m = await pg.evaluate("() => { const d = document.getElementById('btnStudio').getBoundingClientRect(), f = document.getElementById('menuFoot').getBoundingClientRect(), s = document.getElementById('todayStrip').getBoundingClientRect(); return [document.documentElement.scrollWidth <= innerWidth, d.height >= 44, Math.max(d.bottom, s.bottom) <= f.top]; }")
                if SHOTS: await pg.screenshot(path=SHOTS + '/menu-' + nm + '.png')
                ok(o <= 0 and all(q) and z and all(m), '%s: set-up, panel, pause and menu all fit %s %s %s %s' % (nm, o, q, z, m)); await pg.evaluate("() => window.__koa.sudOpen('elise')")
        except Exception as e: ok(False, str(e)[:400]); await pg.screenshot(path='/tmp/t97_err.png')
        await b.close()
    print('failed checks:', fails); print('errors', errs)
asyncio.run(main())
