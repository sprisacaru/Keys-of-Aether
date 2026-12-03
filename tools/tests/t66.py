# The five-rung ladder: Left hand alone, Hard starting at half speed and climbing, and every Arcade song starting on every rung with the right hands.
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=__import__('os').environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width':1112,'height':834}, has_touch=True); errs=[]; fails=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        def ok(c, m):
            if not c: fails.append(m); print('FAIL', m)
        await pg.goto('file://' + __import__('os').environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')); await pg.click('#btnArcade'); await pg.wait_for_selector('#arcade.on')
        card = await pg.evaluate("() => [...document.querySelector('#arcList .song .lv').querySelectorAll('button')].map(b => b.innerText.split('\\n').slice(0, 2).join(' / '))"); print('rungs on a card:', card); ok([c.split(' / ')[0] for c in card] == ['LEARN', 'EASY', 'MEDIUM', 'LEFT HAND', 'HARD', 'EXPERT'] and '50%' in card[4], 'rung order or Hard speed: ' + str(card))
        # every song, every rung: starts, has the right hands, a sane tempo
        rep = await pg.evaluate('''() => { const k = window.__koa, out = [], bad = []; window.__koaCard = 0; for (const s of k.arcade) { const full = s.levels[2], anyL = full.notes.some(n => n.hand === 'L'), row = [s.id];
            for (const d of [0, 1, 4, 2, 3]) { if (d === 4 && !anyL) { row.push('-'); continue; } k.startArcade(s.id, d); const g = k.game; if (!g) { bad.push(s.id + ' rung ' + d + ' did not start'); continue; } const hs = [...new Set(g.notes.map(n => n.hand))].sort().join(''), tempo = Math.round(60 / g.spb); row.push(g.notes.length + hs + '@' + tempo);
              if (d < 2 && hs !== 'R') bad.push(s.id + ' rung ' + d + ' hands ' + hs); if (d === 4 && hs !== 'L') bad.push(s.id + ' left-hand rung has ' + hs); if (d > 1 && d < 4 && anyL && hs !== 'LR') bad.push(s.id + ' rung ' + d + ' hands ' + hs); if (tempo < 38 || tempo > 200) bad.push(s.id + ' rung ' + d + ' tempo ' + tempo);
              if (g.notes.some(n => n.pitch < 21 || n.pitch > 108)) bad.push(s.id + ' has notes off the piano'); document.getElementById('btnQuit').click(); } out.push(row.join(' ')); } return { out, bad }; }''')
        for r in rep['out']: print('  ', r)
        ok(not rep['bad'], 'songs: ' + str(rep['bad'])); ok(len(rep['out']) == 22, 'expected 22 songs, got %d' % len(rep['out'])); ok(await pg.evaluate("() => [...document.querySelectorAll('#arcList .song')].filter(c => c.textContent.includes('Mutopia Project engraving by')).length") == 4, 'the four shared charts must show their credit')
        BOT = '''async ([id, d, sp]) => { const k = window.__koa; window.__koaCard = 0; k.startArcade(id, d); const g0 = k.game; const t0 = Math.round(60 / g0.spb); g0.spb = g0.spb / sp; const total = g0.notes.length;
          return await new Promise(r => { const iv = setInterval(() => { const g = k.game; if (!g) { clearInterval(iv); r('tempo ' + t0 + ' | ' + total + ' notes | ' + document.getElementById('arHead').textContent + ' | ' + document.getElementById('arBody').innerText.replace(/\\n/g, ' / ').slice(0, 230) + ' | next: ' + (document.getElementById('arNext').style.display === 'none' ? 'none' : document.getElementById('arNext').textContent)); return; }
            for (const n of g.notes) if (!n.state && !n._p && g.beat >= n.start - 0.01) { n._p = 1; k.press(n.pitch, .7, 'midi'); setTimeout(() => k.release(n.pitch), Math.max(15, n.len * .85 * g.spb * 1000)); } }, 2); }); }'''
        r = await pg.evaluate(BOT, ['ode', 4, 4]); print('ode, Left hand ->', r); ok('Left hand' in await pg.evaluate("() => document.getElementById('arSub').textContent") and 'FULL COMBO' in r and 'next: Next: Hard' in r, 'left-hand rung: ' + r)  # the rung's name is in the line under the title now, and the button reads 'Next: Hard at 50%'; await pg.click('#arList')
        seen = []
        for i in range(4):
            r = await pg.evaluate(BOT, ['ode', 2, 4]); seen.append(int(r.split(' ')[1])); print('ode, Hard, go', i + 1, '->', r[:60], '...', r[-70:]); await pg.click('#arList')
        ok(seen == [60, 78, 96, 96], 'Hard should climb 50% -> 65% -> 80% and stay: ' + str(seen)); ok(await pg.evaluate("() => window.__koa.hardStep('ode')") == 2 and '80%' in await pg.evaluate("() => document.querySelector('#arcList .song .lv button[data-d=\"2\"]').innerText"), 'card does not show the new Hard speed')
        ok(await pg.evaluate("() => { const k = window.__koa, a = JSON.parse(JSON.stringify(k.save)), b = JSON.parse(JSON.stringify(k.save)); b.arcade.songs.ode[2].step = 1; delete b.arcade.songs.ode[4]; const m = k.mergeSaves(b, a); return m.arcade.songs.ode[2].step === 2 && !!m.arcade.songs.ode[4] && m.arcade.songs.ode[4].stars > 0; }"), 'left-hand score or Hard speed lost when two devices merge')
        r = await pg.evaluate(BOT, ['chop4', 3, 4]); print('new song, Prelude in E minor, Expert ->', r[:150]); ok('of 600 notes' in r and ('FULL COMBO' in r or 'Legendary' in r), 'new song run: ' + r); await pg.click('#arList')
        r = await pg.evaluate(BOT, ['gym3', 4, 4]); print('new song, Gymnopedie 3, Left hand ->', r[:150]); ok('Left hand' in await pg.evaluate("() => document.getElementById('arSub').textContent"), 'gym3 left hand: ' + r); await pg.click('#arList')
        await pg.evaluate("() => { const k = window.__koa; k.save.sheet = true; window.__koaCard = 0; k.startArcade('path2', 3, true); k.game.spb /= 6; }"); await pg.wait_for_timeout(2500); await pg.evaluate("() => { window.__koa.game.spb = 99; }"); await pg.wait_for_timeout(250); ok(await pg.evaluate("() => window.__koa.engraved"), 'engraving failed on the new song'); await pg.screenshot(path='/tmp/new_path2.png'); await pg.click('#btnQuit'); await pg.wait_for_timeout(200)
        await pg.evaluate("() => window.__koa.renderArcade()"); await pg.screenshot(path='/tmp/arcade_new.png', full_page=True); ok(await pg.evaluate("() => document.documentElement.scrollWidth <= window.innerWidth + 1"), 'Arcade overflows sideways')
        print('health log:', await pg.evaluate("() => localStorage.getItem('koa_errlog')")); print('failed checks:', fails); print('errors', errs); await b.close()
asyncio.run(main())
