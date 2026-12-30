# The Learn rung and trouble spots. Learn is the first rung on every Arcade song (built-in and his own files), in
# wait mode, with three steps (right hand, left hand, both) that open one after another; stars count keys right on
# the first press; it pays less XP than Easy, is optional (every other rung stays open), is stored as its own rung
# number (5) without renumbering anything, merges by taking the larger, and does not count toward tiers. After a
# timed rung, the results show the bars missed most with "Loop these bars": a loop of just those bars that starts
# slow and speeds up after each clean pass, up to the rung's speed.
import asyncio, os
from playwright.async_api import async_playwright
BUNDLE = 'file://' + os.environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')
# wait mode: press each waiting note; on every `wrong`-th group press a wrong key first
WAITBOT = '''([wrong]) => new Promise(r => { const k = window.__koa; let i = 0, last = null; const iv = setInterval(() => { const g = k.game; if (!g) { clearInterval(iv); r(); return; } const f = g.notes.find(n => !n.state); if (!f || f.start - g.beat > 0.05 || f.start === last) return; last = f.start; i++; if (wrong && i % wrong === 0) { const bad = f.pitch === 'any' ? 1 : (f.pitch + 1 === 128 ? f.pitch - 1 : f.pitch + 1); if (!g.notes.some(n => !n.state && n.start === f.start && n.pitch === bad)) { k.press(bad, .7, 'midi'); k.release(bad); } } for (const n of g.notes.filter(n => !n.state && n.start === f.start)) { k.press(n.pitch === 'any' ? 60 : n.pitch, .7, 'midi'); setTimeout(() => k.release(n.pitch), 60); } last = f.start; }, 12); })'''
BOT = '''([miss, speed]) => new Promise(r => { const k = window.__koa; const g0 = k.game; if (g0 && speed) g0.spb /= speed; const iv = setInterval(() => { const g = k.game; if (!g) { clearInterval(iv); r(); return; } if (g !== g0) { clearInterval(iv); r(); return; } g.notes.forEach((n) => { if (!n.state && !n._p && g.beat >= n.start - 0.02) { n._p = 1; if (miss && miss(n)) return; const p = n.pitch === 'any' ? 60 : n.pitch; k.press(p, .7, 'midi'); setTimeout(() => k.release(p), 80); } }); }, 8); })'''
async def main():
    fails = []; errs = []
    def ok(c, m):
        print(('ok   ' if c else 'FAIL ') + m)
        if not c: fails.append(m)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 1112, 'height': 834}, has_touch=True); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(BUNDLE); await pg.wait_for_selector('#btnStart'); await pg.evaluate("() => localStorage.clear()"); await pg.reload(); await pg.wait_for_selector('#btnStart'); await pg.click('#btnStart'); await pg.wait_for_timeout(500)
        await pg.evaluate("() => window.__koa.renderArcade()"); await pg.wait_for_timeout(300)
        lad = await pg.evaluate("() => { const row = document.querySelector('#arcList .lv'); return { names: [...row.querySelectorAll('.nm')].map(x => x.textContent.trim()), learnD: row.querySelector('button').dataset.d, rows: document.querySelectorAll('#arcList .lv').length, withLearn: [...document.querySelectorAll('#arcList .lv')].filter(r => r.querySelector('[data-d=\"5\"]')).length }; }")
        ok(lad['names'] == ['Learn', 'Easy', 'Medium', 'Left hand', 'Hard', 'Expert'], 'the ladder reads Learn, Easy, Medium, Left hand, Hard, Expert: %s' % lad['names'])
        ok(lad['learnD'] == '5' and lad['rows'] == lad['withLearn'] and lad['rows'] > 5, 'Learn is rung 5 on every song (%d of %d)' % (lad['withLearn'], lad['rows']))
        ok(await pg.evaluate("() => !document.querySelector('#arcList .lv [data-d=\"0\"]').disabled"), 'Easy is open with Learn never played')
        # the step picker
        await pg.evaluate("(s) => { const e = document.querySelector(s), r = e && e.closest('.srow'); if (r && !r.classList.contains('open')) r.querySelector('.sInfo').click(); }", '#arcList .lv [data-song="ode"][data-d="5"]'); await pg.click('#arcList .lv [data-song="ode"][data-d="5"]'); await pg.wait_for_timeout(200)
        st = await pg.evaluate("() => [...document.querySelectorAll('#lpSteps .lpStep')].map(b => [b.dataset.lstep, b.disabled])")
        ok(st == [['r', False], ['l', True], ['b', True]], 'Learn offers right hand first; left and both wait: %s' % st)
        async def learn(step, wrong):
            await pg.click('#lpSteps [data-lstep="%s"]' % step); await pg.wait_for_timeout(300)
            g = await pg.evaluate("() => { const g = window.__koa.game; return g && { mode: g.mode, hands: [...new Set(g.notes.map(n => n.hand || 'R'))].sort(), d: g.L.arcade.d }; }")
            await pg.evaluate(WAITBOT, [wrong]); await pg.wait_for_selector('#arcRes.on', timeout=180000); await pg.wait_for_timeout(300)
            return g
        xp0 = await pg.evaluate("() => window.__koa.save.arcade.xp")
        g = await learn('r', 4)
        ok(g['mode'] == 'wait' and g['hands'] == ['R'] and g['d'] == 5, 'right-hand step: wait mode, right hand only: %s' % g)
        res = await pg.evaluate("() => ({ pct: document.getElementById('arPct').textContent, lab: document.getElementById('arPctL').textContent, stars: document.querySelectorAll('#arStars > :not(span)').length || (document.getElementById('arStars').textContent.match(/★/g) || []).length, rec: window.__koa.save.arcade.songs.ode[5], xp: window.__koa.save.arcade.xp, next: document.getElementById('arNext').textContent })")
        print('   right hand:', res)
        ok(res['lab'] == 'RIGHT ON THE FIRST PRESS' and 60 <= int(res['pct'][:-1]) <= 85, 'one wrong first press in four: about 75%% right first time (%s)' % res['pct'])
        ok(res['rec'].get('r') == 3 and not res['rec'].get('stars'), 'stars from first presses, not timing: 3 for the right hand, the rung itself not yet done: %s' % res['rec'])
        ok(0 < res['xp'] - xp0 <= 25, 'Learn pays a little XP (%d)' % (res['xp'] - xp0))
        ok(res['next'] == 'Next: left hand', 'the next step is offered: %s' % res['next'])
        await pg.evaluate("() => window.__koa.startArcade('ode', 5)"); await pg.wait_for_timeout(200)
        st = await pg.evaluate("() => [...document.querySelectorAll('#lpSteps .lpStep')].map(b => [b.dataset.lstep, b.disabled])")
        ok(st == [['r', False], ['l', False], ['b', True]], 'finishing the right hand opens the left hand; right hand can be picked again: %s' % st)
        g = await learn('l', 0); ok(g['hands'] == ['L'], 'left-hand step: left hand only')
        await pg.evaluate("() => window.__koa.startArcade('ode', 5)"); await pg.wait_for_timeout(200)
        g = await learn('b', 0); ok(g['hands'] == ['L', 'R'], 'both-hands step: both hands')
        rec = await pg.evaluate("() => window.__koa.save.arcade.songs.ode[5]")
        ok(rec.get('l') == 5 and rec.get('b') == 5 and rec.get('stars') == 5 and rec.get('r') == 3, 'all clean: left 5, both 5, and the rung shows 5 stars: %s' % rec)
        ok(await pg.evaluate("() => { const s = window.__koa.save.arcade.songs.ode; return Object.keys(s).join() === '5'; }"), 'only rung 5 was written; no other rung touched')
        await pg.click('#arList'); await pg.wait_for_timeout(300)
        ok(await pg.evaluate("() => document.querySelector('#arcList .lv [data-song=\"ode\"][data-d=\"5\"]').classList.contains('done')"), 'the Learn node on the card lights up')
        tot = await pg.evaluate("() => window.__koa.arcade ? null : null")
        ok('0 ★' in await pg.text_content('#arcRank'), 'Learn stars do not count toward tiers and themes: %s' % (await pg.text_content('#arcRank')).strip())
        # a song with no left hand has one step
        one = await pg.evaluate("() => { const s = window.__koa.arcade.find(x => !x.levels[2].notes.some(n => n.hand === 'L')); return s ? learnSteps(s).map(x => x[0]) : 'none'; }")
        ok(one in (['r'], 'none'), 'a song with one hand has one Learn step: %s' % one)
        # his own file gets Learn too (the public-domain fixture)
        await pg.set_input_files('#impFile', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fixtures', 'ode-voice.musicxml')); await pg.wait_for_selector('#impScr.on'); await pg.click('#impSave'); await pg.wait_for_selector('#arcade.on'); await pg.wait_for_timeout(300)
        ok(await pg.evaluate("() => !!document.querySelector('#arcList .mine .lv [data-d=\"5\"]')"), 'an imported song has the Learn rung too')
        # merge: rung 5 merges field by field
        m = await pg.evaluate("""() => { const M = window.__koa.mergeSaves, B = () => Object.assign(blank(), { xp: 0 });
            const a = Object.assign(B(), { arcade: { xp: 0, v: 2, songs: { ode: { 5: { r: 4, l: 2, stars: 0, score: 0 } } } } }), c = Object.assign(B(), { arcade: { xp: 0, v: 2, songs: { ode: { 5: { r: 3, l: 5, b: 3, stars: 3, score: 0 }, 0: { stars: 2, score: 900 } } } } });
            const x = M(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(c))).arcade.songs.ode, y = M(c, a).arcade.songs.ode; const srt = (o) => JSON.stringify(Object.keys(o).sort().map((k) => [k, o[k]])); return [x, srt(x[5]) === srt(y[5]) && srt(x[0]) === srt(y[0])]; }""")
        ok(m[0]['5'] == {'r': 4, 'l': 5, 'b': 3, 'stars': 3, 'score': 0} and m[0]['0']['stars'] == 2 and m[1], 'two devices\' Learn records merge step by step, either way round: %s' % m[0]['5'])
        # trouble spots: play Easy on Ode, missing every note in bars 3 and 6 and one in bar 9
        await pg.evaluate("() => window.__koa.startArcade('ode', 0)")
        if await pg.evaluate("() => document.querySelector('#hcGo') && document.querySelector('#hcGo').offsetParent !== null"): await pg.click('#hcGo')
        await pg.evaluate("() => { const g = window.__koa.game; window.__bar = g.bar; window.__miss9 = g.notes.find(n => Math.floor(n.start / g.bar) === 8); }")
        await pg.evaluate(BOT.replace('[miss, speed]', '[_m, speed]').replace('miss && miss(n)', '[2, 5].includes(Math.floor(n.start / window.__bar + 1e-6)) || n === window.__miss9'), [0, 0])
        await pg.wait_for_selector('#arcRes.on', timeout=180000); await pg.wait_for_timeout(300)
        tr = await pg.evaluate("() => document.getElementById('arTrouble').textContent")
        ok('bars 3, 6 and 9' in tr and await pg.query_selector('#arLoop'), 'the results name the bars missed most and offer a loop: %s' % tr)
        await pg.click('#arLoop'); await pg.wait_for_timeout(300)
        lp = await pg.evaluate("() => { const g = window.__koa.game, s = window.__koa.arcade.find(x => x.id === 'ode'); return { f: g.L.arcade.loop.f, bars: g.L.arcade.loop.bars, tempo: g.L.tempo, full: arcLv(s, 0).tempo, n: g.notes.length, arc: !!g.arc, span: Math.max(...g.notes.map(n => n.start)) }; }")
        ok(lp['f'] == 0.6 and lp['bars'] == [2, 5, 8] and abs(lp['tempo'] - round(lp['full'] * 0.6)) <= 1 and not lp['arc'] and lp['span'] < 3 * 4, 'the loop plays just those three bars, back to back, at 60%% of the rung speed, not scored: %s' % lp)
        speeds = []
        for i in range(6):
            g = await pg.evaluate("() => { const g = window.__koa.game; return g && g.L.arcade && g.L.arcade.loop ? Math.round(g.L.arcade.loop.f * 100) : null; }")
            if g is None: break
            speeds.append(g)
            await pg.evaluate(BOT, [0, 0]); await pg.wait_for_timeout(400)
        ok(speeds == [60, 70, 80, 90, 100] and await pg.evaluate("() => document.getElementById('arcade').classList.contains('on')"), 'each clean pass speeds it up, to full speed, then back to the Arcade: %s' % speeds)
        await b.close()
    print('failed checks:', fails); print('errors', errs)
asyncio.run(main())
