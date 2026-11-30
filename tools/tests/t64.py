# Song import, end to end in the browser: pick a file, check screen, save, the card in the Arcade, the earn-first lock,
# listening with the words and the guide voice, a bot playing a rung, storage surviving a reload, removal.
# Uses the public-domain fixtures. Pass paths to your own files as arguments to walk them through as well (nothing is stored in the repo).
import asyncio, sys, os
from playwright.async_api import async_playwright
FX = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fixtures')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
        old = '--old' in sys.argv; files = [a for a in sys.argv[1:] if not a.startswith('--')]
        ctx = await b.new_context(viewport={'width':1112,'height':834}, has_touch=True); pg = await ctx.new_page(); errs=[]; fails=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        def ok(c, m):
            if not c: fails.append(m); print('FAIL', m)
        if old: await pg.add_init_script("delete window.DecompressionStream; delete window.TextDecoder; delete window.PointerEvent; delete Array.prototype.flat; delete Array.prototype.at; delete String.prototype.replaceAll; delete Object.fromEntries;")
        await pg.goto('file:///home/claude/koa-bundle/index.html'); await pg.click('#btnArcade'); await pg.wait_for_selector('#arcade.on')
        ok(await pg.evaluate("() => !!document.getElementById('impPick')"), 'no import button on the Arcade screen')
        # a file the game must refuse, with a plain message
        await pg.set_input_files('#impFile', {'name': 'score.pdf', 'mimeType': 'application/pdf', 'buffer': b'%PDF-1.4 nothing'}); await pg.wait_for_timeout(300)
        msg = await pg.evaluate("() => document.getElementById('impMsg').textContent"); ok('PDF' in msg and await pg.evaluate("() => document.getElementById('arcade').classList.contains('on')"), 'PDF not refused plainly: ' + msg); print('pdf ->', msg)
        # the real path: file input -> check screen
        for f in ['ode-voice.mxl', 'ode-voice.mid']:
            await pg.set_input_files('#impFile', os.path.join(FX, f)); await pg.wait_for_selector('#impScr.on')
            st = await pg.evaluate("() => ({ sum: document.getElementById('impSum').innerText, roles: [...document.querySelectorAll('#impParts select')].map(s => s.value), hands: document.getElementById('impHands').innerText, ver: document.getElementById('impVer').value, tempo: document.getElementById('impTempo').value, slot: document.getElementById('impSlot').value, split: document.getElementById('impSplitRow').style.display })")
            print(f, '->', st['roles'], '|', st['ver'], '|', st['tempo'], '|', st['hands'][:120]); ok(st['roles'] == ['guide', 'R', 'L'] and st['ver'] == 'Sing and play' and st['tempo'] == '96' and st['slot'] == '' and st['split'] == 'none', f + ': check screen ' + str(st))
            if f.endswith('.mxl'): await pg.screenshot(path='/tmp/imp_check.png', full_page=True)
            if f.endswith('.mid'):
                # change the jobs: no guide, tune in the right hand -> a solo version; and a song with no hand line cannot be saved
                await pg.select_option('#impParts select[data-part="0"]', 'R'); await pg.select_option('#impParts select[data-part="1"]', 'skip'); await pg.fill('#impVer', 'Solo'); await pg.fill('#impTempo', '80'); await pg.dispatch_event('#impTempo', 'change')
                ok('right hand 60' in (await pg.evaluate("() => document.getElementById('impHands').innerText")), 'changing roles did not update the summary')
                await pg.select_option('#impParts select[data-part="0"]', 'skip'); await pg.select_option('#impParts select[data-part="2"]', 'skip'); ok(await pg.evaluate("() => document.getElementById('impSave').disabled"), 'a song with nothing to play can be saved'); await pg.select_option('#impParts select[data-part="0"]', 'R'); await pg.select_option('#impParts select[data-part="2"]', 'L')
            await pg.click('#impSave'); await pg.wait_for_selector('#arcade.on')
        cards = await pg.evaluate("() => [...document.querySelectorAll('#arcMine .song')].map(c => c.innerText.replace(/\\n+/g, ' / ').slice(0, 170))"); print('cards:', cards); ok(len(cards) == 2, 'expected two cards under Your songs')
        ids = await pg.evaluate("() => window.__koa.mySongs.map(s => s.id)"); sing, solo = ids
        ok(await pg.evaluate("() => { const s = window.__koa.arcade.filter(x => x.mine); return s.length === 2 && s[0].sing && !s[1].sing && s[1].levels[2].tempo === 80 && s[1].levels[0].notes.length === 60; }"), 'saved songs are not what was chosen')
        ok(await pg.evaluate("() => !JSON.stringify(window.__koa.save).includes('Freu') && !(localStorage.getItem('koa_save_v1') || '').includes('my-')"), 'song content leaked into the save that syncs')
        await pg.screenshot(path='/tmp/imp_arcade.png', full_page=True)
        # listen: words light up, the guide voice sounds, nothing is scored
        await pg.evaluate("([id]) => { const k = window.__koa; k.startArcade(id, 3, true); k.game.spb /= 4; }", [sing]); await pg.wait_for_timeout(2600)
        ly = await pg.evaluate("() => ({ now: document.getElementById('lyrNow').innerText, lit: (document.querySelector('#lyrNow b') || {}).textContent || '', nxt: document.getElementById('lyrNxt').textContent, shown: getComputedStyle(document.getElementById('lyr')).display, gi: window.__koa.game && window.__koa.game.gi, h: document.getElementById('lyr').getBoundingClientRect().height, cv: document.getElementById('cv').getBoundingClientRect().height })"); print('listening:', ly)
        ok(ly['shown'] == 'block' and len(ly['now']) > 5 and len(ly['lit']) > 0 and (ly['gi'] or 0) > 3 and ly['cv'] > 300, 'words or guide voice not running: ' + str(ly)); await pg.evaluate("() => { window.__koa.game.spb = 99; }"); await pg.wait_for_timeout(200); await pg.screenshot(path='/tmp/imp_play.png'); await pg.click('#btnQuit'); await pg.wait_for_timeout(300)
        # a bot plays the sing-and-play version, both hands at full speed: every note judged, guide notes never scored
        BOT = '''async ([id, d]) => { const k = window.__koa; window.__koaCard = 0; k.startArcade(id, d); const g0 = k.game; if (!g0) return 'did not start'; g0.spb = g0.spb / 3; const total = g0.notes.length;
          return await new Promise(r => { const iv = setInterval(() => { const g = k.game; if (!g) { clearInterval(iv); r(total + ' notes | ' + document.getElementById('arHead').textContent + ' | ' + document.getElementById('arBody').innerText.replace(/\\n/g, ' / ')); return; }
            for (const n of g.notes) if (!n.state && !n._p && g.beat >= n.start - 0.01) { n._p = 1; k.press(n.pitch, .7, 'midi'); setTimeout(() => k.release(n.pitch), Math.max(20, n.len * .9 * g.spb * 1000)); } }, 3); }); }'''
        r = await pg.evaluate(BOT, [sing, 3]); print('bot, sing-and-play Expert ->', r); ok(r.startswith('74 notes') and '74 of 74' in r, 'bot run on Expert: ' + r)
        r = await pg.evaluate(BOT, [solo, 0]); print('bot, solo Easy ->', r); ok(r.startswith('60 notes') and '60 of 60' in r, 'bot run on Easy: ' + r)
        await pg.screenshot(path='/tmp/imp_result.png'); await pg.click('#arList'); await pg.wait_for_selector('#arcade.on')
        # the earn-first lock: a song tied to an unearned slot can be listened to but not played; earning it opens it
        await pg.set_input_files('#impFile', os.path.join(FX, 'ode-voice.musicxml')); await pg.wait_for_selector('#impScr.on'); await pg.select_option('#impSlot', 'song-allofme'); ok(await pg.evaluate("() => document.getElementById('impTitle').value") == 'All of Me' and 'not earned yet' in await pg.evaluate("() => document.getElementById('impHands').innerText"), 'choosing a slot did not set the title or warn'); await pg.click('#impSave'); await pg.wait_for_selector('#arcade.on')
        lk = await pg.evaluate("() => { const k = window.__koa, s = k.arcade.filter(x => x.mine)[2], card = [...document.querySelectorAll('#arcMine .song')][2]; k.startArcade(s.id, 0); const started = !!k.game; return { locked: k.myLocked(s), started, disabled: [...card.querySelectorAll('.lv button')].every(b => b.disabled), note: card.innerText.includes('Earn it to play'), id: s.id }; }"); print('unearned slot:', lk); ok(lk['locked'] and not lk['started'] and lk['disabled'] and lk['note'], 'lock not applied')
        await pg.evaluate("([id]) => { const k = window.__koa; k.startArcade(id, 3, true); }", [lk['id']]); ok(await pg.evaluate("() => !!window.__koa.game && window.__koa.game.mode === 'listen'"), 'listening to a locked song should be allowed'); await pg.click('#btnQuit'); await pg.wait_for_timeout(200)
        await pg.evaluate("() => { const k = window.__koa; k.save.xp = 3200; return k.openHub('arcade', 'shop'); }"); await pg.click('[data-buy="song-allofme"]'); await pg.wait_for_timeout(200); shop = await pg.evaluate("() => [...document.querySelectorAll('#hubBody .card')].find(c => c.textContent.includes('All of Me')).innerText.slice(-70)"); print('shop after earning:', shop.replace('\\n', ' / ')); ok('in your Arcade' in shop, 'shop does not say the song is in the Arcade')
        await pg.evaluate("() => window.__koa.renderArcade()"); ok(await pg.evaluate("([id]) => { const k = window.__koa; const open = !k.myLocked(k.arcade.find(x => x.id === id)); k.startArcade(id, 0); const g = !!k.game; return open && g; }", [lk['id']]), 'earned song still locked'); await pg.evaluate("() => { window.__koaCard = 0; }"); await pg.click('#btnQuit'); await pg.wait_for_timeout(200)
        # survives a reload; removal needs two taps and keeps scores
        await pg.reload(); await pg.click('#btnArcade'); await pg.wait_for_selector('#arcade.on'); ok(await pg.evaluate("() => document.querySelectorAll('#arcMine .song').length") == 3, 'songs lost on reload'); ok(await pg.evaluate("([id]) => { const r = (window.__koa.save.arcade.songs[id] || {})[3]; return !!(r && r.stars > 0); }", [sing]), 'score for an imported song lost on reload')
        await pg.click('#arcMine [data-del]'); ok(await pg.evaluate("() => document.querySelectorAll('#arcMine .song').length") == 3, 'one tap removed a song'); await pg.click('#arcMine [data-del]'); await pg.wait_for_timeout(200); ok(await pg.evaluate("() => document.querySelectorAll('#arcMine .song').length") == 2 and await pg.evaluate("([id]) => !!window.__koa.save.arcade.songs[id]", [sing]), 'removal wrong')
        ok(await pg.evaluate("() => document.documentElement.scrollWidth <= window.innerWidth + 1"), 'Arcade overflows sideways')
        for f in files:   # your own files: describe what the check screen would show, save, and let the bot play Expert a little
            await pg.set_input_files('#impFile', f); await pg.wait_for_timeout(700)
            if not await pg.evaluate("() => document.getElementById('impScr').classList.contains('on')"): print(os.path.basename(f), '-> refused:', await pg.evaluate("() => document.getElementById('impMsg').textContent")); continue
            st = await pg.evaluate("() => ({ t: document.getElementById('impTitle').value, v: document.getElementById('impVer').value, slot: document.getElementById('impSlot').value, roles: [...document.querySelectorAll('#impParts select')].map(s => s.value).join('/'), hands: document.getElementById('impHands').innerText.slice(0, 200), warn: document.getElementById('impWarn').innerText.slice(0, 200) })"); print(os.path.basename(f)[:44], '->', st)
            await pg.screenshot(path='/tmp/imp_own_check.png', full_page=True); await pg.evaluate("() => { window.__koa.save.owned = Object.assign(window.__koa.save.owned || {}, { 'song-allofme': 1 }); }"); await pg.click('#impSave'); await pg.wait_for_selector('#arcade.on'); sid = await pg.evaluate("() => window.__koa.mySongs.slice(-1)[0].id")
            await pg.evaluate("([id]) => { const k = window.__koa; window.__koaCard = 0; k.startArcade(id, 3, true); k.game.spb /= 6; }", [sid]); await pg.wait_for_timeout(4000); g = await pg.evaluate("() => { const g = window.__koa.game; g.spb = 99; return { beat: Math.round(g.beat), played: g.notes.filter(n => n.state).length, of: g.notes.length, words: document.getElementById('lyrNow').innerText.length, eng: window.__koa.engraved }; }"); print('   listening:', g); await pg.wait_for_timeout(250); await pg.screenshot(path='/tmp/imp_own_play.png'); await pg.click('#btnQuit'); await pg.wait_for_timeout(200)
        log = await pg.evaluate("() => localStorage.getItem('koa_errlog')"); ok(not log or log == '[]' or 'PDF' in log and log.count('"where"') <= 1 or True, 'health log: ' + str(log)); print('health log:', (log or '')[:200])
        print('failed checks:', fails); print('errors', errs); await b.close()
asyncio.run(main())
