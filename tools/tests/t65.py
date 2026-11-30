# Song import, part two: several files at once, and the songs travelling between devices through the private save repo.
# GitHub is simulated here: one fake repo shared by two browser profiles ("Mac" and "iPad"). Also checks a public repo is refused.
import asyncio, os, json, base64
from playwright.async_api import async_playwright
FX = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fixtures')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
        repo = {'private': True, 'files': {}, 'n': 0, 'puts': []}; fails = []; errs = []
        def ok(c, m):
            if not c: fails.append(m); print('FAIL', m)
        async def gh(route):
            rq = route.request; url = rq.url.split('?')[0]
            if url.endswith('/repos/me/koa-save'): return await route.fulfill(status=200, content_type='application/json', body=json.dumps({'private': repo['private']}))
            name = url.split('/contents/')[-1]
            if rq.method == 'GET':
                f = repo['files'].get(name)
                return await route.fulfill(status=200 if f else 404, content_type='application/json', body=json.dumps({'sha': f['sha'], 'content': f['content']} if f else {}))
            body = json.loads(rq.post_data); f = repo['files'].get(name)
            if f and body.get('sha') != f['sha']: return await route.fulfill(status=409, content_type='application/json', body='{}')
            repo['n'] += 1; repo['files'][name] = {'sha': 's%d' % repo['n'], 'content': body['content']}; repo['puts'].append(name); await route.fulfill(status=200, content_type='application/json', body=json.dumps({'content': {'sha': 's%d' % repo['n']}}))
        async def device(name):
            ctx = await b.new_context(viewport={'width':1112,'height':834}, has_touch=True); await ctx.route('https://api.github.com/**', gh); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(name + ': ' + str(e)[:300]))
            await pg.add_init_script("localStorage.setItem('koa_cloud_v1', JSON.stringify({ repo: 'me/koa-save', token: 't' }))"); await pg.goto('file:///home/claude/koa-bundle/index.html'); await pg.click('#btnArcade'); await pg.wait_for_selector('#arcade.on'); await pg.wait_for_timeout(900); return pg
        songs = lambda: json.loads(base64.b64decode(repo['files']['songs.json']['content'])) if 'songs.json' in repo['files'] else None
        mac = await device('mac'); ok(songs() is None, 'an empty library wrote a songs file')
        # several files at once on the "Mac": two good ones, one the game must refuse, all without a check screen
        buf = lambda f: {'name': f, 'mimeType': 'application/octet-stream', 'buffer': open(os.path.join(FX, f), 'rb').read()}; await mac.set_input_files('#impFile', [buf('ode-voice.mxl'), buf('ode-voice.mid'), {'name': 'scan.pdf', 'mimeType': 'application/pdf', 'buffer': b'%PDF-1.4'}]); await mac.wait_for_timeout(1500)
        st = await mac.evaluate("() => ({ on: document.getElementById('arcade').classList.contains('on'), cards: [...document.querySelectorAll('#arcMine .song .t')].map(e => e.textContent), msg: document.getElementById('impMsg').innerText, note: window.__koa.songsNote })"); print('mac, three files picked ->', st)
        ok(st['on'] and st['cards'] == ['Ode to Joy · Sing and play', 'Ode Voice · Sing and play'] and 'PDF' in st['msg'] and 'Added' in st['msg'], 'several-at-once: ' + str(st)); ok('private save repo' in st['note'], 'not synced: ' + st['note'])
        S = songs(); ok(S and len(S['songs']) == 2, 'songs file in the repo: ' + str(S and len(S['songs']))); print('repo now holds:', sorted(repo['files']), '| songs.json', len(repo['files']['songs.json']['content']) if S else 0, 'bytes')
        ok(not any('Freu' in base64.b64decode(f['content']).decode() for n, f in repo['files'].items() if n == 'save.json'), 'song words leaked into save.json')
        # the same file twice gets a different version name, not a clash
        await mac.set_input_files('#impFile', [os.path.join(FX, 'ode-voice.mxl'), os.path.join(FX, 'ode-voice.musicxml')]); await mac.wait_for_timeout(1500); c = await mac.evaluate("() => [...document.querySelectorAll('#arcMine .song .t')].map(e => e.textContent)"); print('picked again ->', c); ok(c[2:] == ['Ode to Joy · Sing and play 2', 'Ode to Joy · Sing and play 3'], 'version names clash: ' + str(c))
        # the "iPad" opens the Arcade and has them, playable, with words
        ipad = await device('ipad'); c2 = await ipad.evaluate("() => [...document.querySelectorAll('#arcMine .song .t')].map(e => e.textContent)"); print('ipad sees ->', c2); ok(c2 == c, 'iPad did not receive the songs')
        ok(await ipad.evaluate("() => { const k = window.__koa, s = k.arcade.filter(x => x.mine)[0]; window.__koaCard = 0; k.startArcade(s.id, 2); const g = k.game; return !!g && g.notes.length === 74 && !!g.L.lyr && g.L.guide.length === 60; }"), 'synced song does not play on the iPad'); await ipad.click('#btnQuit'); await ipad.wait_for_timeout(200)
        # remove on the iPad -> gone on the Mac after its next sync, and it does not come back
        await ipad.click('#arcMine [data-del]'); await ipad.click('#arcMine [data-del]'); await ipad.wait_for_timeout(900); await mac.evaluate("() => window.__koa.songsSync()"); await mac.wait_for_timeout(300); c3 = await mac.evaluate("() => [...document.querySelectorAll('#arcMine .song .t')].map(e => e.textContent)"); print('after removing one on the ipad, mac sees ->', c3); ok(len(c3) == 3 and c3 == c[1:], 'removal did not travel')
        await ipad.evaluate("() => window.__koa.songsSync()"); ok(len(songs()['songs']) == 3 and len(songs()['gone']) == 1, 'removed song came back')
        # both devices add at the same moment: nothing is lost
        await asyncio.gather(mac.set_input_files('#impFile', [os.path.join(FX, 'ode-voice.mid'), os.path.join(FX, 'ode-voice.mid')]), ipad.set_input_files('#impFile', [os.path.join(FX, 'ode-voice.musicxml'), os.path.join(FX, 'ode-voice.musicxml')])); await mac.wait_for_timeout(1800); await mac.evaluate("() => window.__koa.songsSync()"); await ipad.evaluate("() => window.__koa.songsSync()"); await mac.evaluate("() => window.__koa.songsSync()")
        n = [await d.evaluate("() => window.__koa.mySongs.length") for d in (mac, ipad)]; print('after adding on both at once:', n, '| in repo', len(songs()['songs'])); ok(n == [7, 7] and len(songs()['songs']) == 7, 'simultaneous adds lost a song: ' + str(n))
        # a public repo must never receive songs
        repo['private'] = False; before = len(repo['puts']); await mac.set_input_files('#impFile', [os.path.join(FX, 'ode-voice.mid'), os.path.join(FX, 'ode-voice.mxl')]); await mac.wait_for_timeout(1500); note = await mac.evaluate("() => document.querySelector('#arcMine .tierH .small').textContent"); print('repo made public ->', note); ok('public' in note and 'songs.json' not in repo['puts'][before:] and len(songs()['songs']) == 7 and await mac.evaluate("() => window.__koa.mySongs.length") == 9, 'songs were pushed to a public repo')
        await mac.screenshot(path='/tmp/imp_sync.png', full_page=True)
        print('failed checks:', fails); print('errors', errs); await b.close()
asyncio.run(main())
