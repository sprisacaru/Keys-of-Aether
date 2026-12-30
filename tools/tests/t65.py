# Song import, part two: several files at once, and the songs travelling between devices through the private save repo.
# GitHub is simulated here: one fake repo shared by two browser profiles ("Mac" and "iPad"). Also checks a public repo is refused.
import asyncio, os, json, base64
from playwright.async_api import async_playwright
FX = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fixtures')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=__import__('os').environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
        repo = {'private': True, 'files': {}, 'n': 0, 'puts': [], 'dels': []}; fails = []; errs = []
        def ok(c, m):
            if not c: fails.append(m); print('FAIL', m)
        async def gh(route):
            rq = route.request; url = rq.url.split('?')[0]
            if url.endswith('/repos/me/koa-save'): return await route.fulfill(status=200, content_type='application/json', body=json.dumps({'private': repo['private']}))
            name = url.split('/contents/')[-1]
            if rq.method == 'GET' and name == 'songs':
                L = [{'type': 'file', 'name': n[6:], 'sha': f['sha']} for n, f in repo['files'].items() if n.startswith('songs/')]
                return await route.fulfill(status=200 if L else 404, content_type='application/json', body=json.dumps(L))
            if rq.method == 'DELETE':
                repo['files'].pop(name, None); repo['dels'].append(name); return await route.fulfill(status=200, content_type='application/json', body='{}')
            if rq.method == 'GET':
                f = repo['files'].get(name)
                return await route.fulfill(status=200 if f else 404, content_type='application/json', body=json.dumps({'sha': f['sha'], 'content': f['content']} if f else {}))
            body = json.loads(rq.post_data); f = repo['files'].get(name)
            if f and body.get('sha') != f['sha']: return await route.fulfill(status=409, content_type='application/json', body='{}')
            repo['n'] += 1; repo['files'][name] = {'sha': 's%d' % repo['n'], 'content': body['content']}; repo['puts'].append(name); await route.fulfill(status=200, content_type='application/json', body=json.dumps({'content': {'sha': 's%d' % repo['n']}}))
        async def device(name):
            ctx = await b.new_context(viewport={'width':1112,'height':834}, has_touch=True); await ctx.route('https://api.github.com/**', gh); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(name + ': ' + str(e)[:300]))
            await pg.add_init_script("localStorage.setItem('koa_cloud_v1', JSON.stringify({ repo: 'me/koa-save', token: 't' }))"); await pg.goto('file://' + __import__('os').environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')); await pg.click('#btnArcade'); await pg.wait_for_selector('#arcade.on'); await pg.wait_for_timeout(900); return pg
        dec = lambda n: json.loads(base64.b64decode(repo['files'][n]['content'])); sfiles = lambda: sorted(n for n in repo['files'] if n.startswith('songs/') and not n.endswith('_gone.json')); OPEN = "() => { const k = window.__koa; k.save.owned = k.save.owned || {}; k.arcade.filter(x => x.mine).forEach(s => { k.save.owned[k.myKey(s)] = true; }); k.renderArcade(); }"
        mac = await device('mac'); ok(not sfiles(), 'an empty library wrote a songs file')
        # several files at once on the "Mac": two good ones, one the game must refuse, all without a check screen
        cnt = [0]
        def nb(f):
            cnt[0] += 1; return {'name': f.replace('.', '-%d.' % cnt[0]), 'mimeType': 'application/octet-stream', 'buffer': open(os.path.join(FX, f), 'rb').read()}
        buf = lambda f: {'name': f, 'mimeType': 'application/octet-stream', 'buffer': open(os.path.join(FX, f), 'rb').read()}; await mac.set_input_files('#impFile', [buf('ode-voice.mxl'), buf('ode-voice.mid'), {'name': 'scan.pdf', 'mimeType': 'application/pdf', 'buffer': b'%PDF-1.4'}]); await mac.wait_for_timeout(1500)
        st = await mac.evaluate("() => ({ on: document.getElementById('arcade').classList.contains('on'), cards: [...document.querySelectorAll('#arcList .song.mine .t')].map(e => e.textContent), msg: document.getElementById('impMsg').innerText, note: window.__koa.songsNote })"); print('mac, three files picked ->', st)
        ok(st['on'] and sorted(st['cards']) == ['Ode Voice · Sing and play', 'Ode to Joy · Sing and play'] and 'PDF' in st['msg'] and 'Added' in st['msg'], 'several-at-once: ' + str(st)); ok('2 songs backed up in your private save repo' in st['note'], 'not synced: ' + st['note'])
        ok(len(sfiles()) == 2 and 'songs.json' not in repo['files'] and all(dec(n)['id'] == n[6:-5] and dec(n).get('m') for n in sfiles()), 'one file per song expected: ' + str(sorted(repo['files']))); print('repo now holds:', sorted(repo['files']))
        ok(not any('Freu' in base64.b64decode(f['content']).decode() for n, f in repo['files'].items() if n == 'save.json'), 'song words leaked into save.json')
        # the same file twice gets a different version name, not a clash
        await mac.set_input_files('#impFile', [nb('ode-voice.mxl'), nb('ode-voice.musicxml')]); await mac.wait_for_timeout(1500); c = await mac.evaluate("() => [...document.querySelectorAll('#arcList .song.mine .t')].map(e => e.textContent)"); print('picked again ->', c); ok(sorted(c) == ['Ode Voice · Sing and play', 'Ode to Joy · Sing and play', 'Ode to Joy · Sing and play 2', 'Ode to Joy · Sing and play 3'], 'version names clash: ' + str(c))
        # picking a file that is already here refreshes it in place: same id, no duplicate
        ids0 = await mac.evaluate("() => window.__koa.mySongs.map(s => s.id)"); await mac.set_input_files('#impFile', [buf('ode-voice.mxl'), buf('ode-voice.mid')]); await mac.wait_for_timeout(1200); ids1 = await mac.evaluate("() => window.__koa.mySongs.map(s => s.id)"); msg = await mac.evaluate("() => document.getElementById('impMsg').innerText"); print('same files again ->', len(ids1), 'songs |', msg[:90]); ok(ids1 == ids0 and 'refreshed' in msg, 'a file already here was duplicated')
        # the "iPad" opens the Arcade and has them, playable, with words
        ipad = await device('ipad'); c2 = await ipad.evaluate("() => [...document.querySelectorAll('#arcList .song.mine .t')].map(e => e.textContent)"); print('ipad sees ->', c2); ok(c2 == c, 'iPad did not receive the songs')
        await ipad.evaluate(OPEN); ok(await ipad.evaluate("() => { const k = window.__koa, s = k.arcade.filter(x => x.mine && x.sing)[0]; window.__koaCard = 0; k.startArcade(s.id, 2); const g = k.game; return !!g && g.notes.length === 74 && !!g.L.lyr && g.L.guide.length === 60; }"), 'synced song does not play on the iPad'); await ipad.click('#btnQuit'); await ipad.wait_for_timeout(200)
        # remove on the iPad -> gone on the Mac after its next sync, and it does not come back
        await ipad.evaluate("() => document.querySelectorAll('#arcList details').forEach(d => { d.open = true; })"); await ipad.evaluate("(s) => { const e = document.querySelector(s), r = e && e.closest('.srow'); if (r && !r.classList.contains('open')) r.querySelector('.sInfo').click(); }", '#arcList .mine [data-del]'); await ipad.click('#arcList .mine [data-del]'); await ipad.evaluate("() => document.querySelectorAll('#arcList details').forEach(d => { d.open = true; })"); await ipad.evaluate("(s) => { const e = document.querySelector(s), r = e && e.closest('.srow'); if (r && !r.classList.contains('open')) r.querySelector('.sInfo').click(); }", '#arcList .mine [data-del]'); await ipad.click('#arcList .mine [data-del]'); await ipad.wait_for_timeout(900); await mac.evaluate("() => window.__koa.songsSync()"); await mac.wait_for_timeout(300); c3 = await mac.evaluate("() => [...document.querySelectorAll('#arcList .song.mine .t')].map(e => e.textContent)"); print('after removing one on the ipad, mac sees ->', c3); ok(len(c3) == 3 and sorted(c3) == sorted(c2[1:]), 'removal did not travel')
        await ipad.evaluate("() => window.__koa.songsSync()"); ok(len(sfiles()) == 3 and len(dec('songs/_gone.json')) == 1 and len(repo['dels']) == 1, 'removed song came back: ' + str(sorted(repo['files'])))
        # rename and change the speed on the Mac: one file is rewritten, the iPad gets the change, and a second sync sends nothing
        before = len(repo['puts']); await mac.evaluate("() => document.querySelectorAll('#arcList details').forEach(d => { d.open = true; })"); await mac.evaluate("(s) => { const e = document.querySelector(s), r = e && e.closest('.srow'); if (r && !r.classList.contains('open')) r.querySelector('.sInfo').click(); }", '#arcList .mine [data-ren]'); await mac.click('#arcList .mine [data-ren]'); sid = await mac.evaluate("() => document.querySelector('#arcList .mine [data-rensave]').dataset.rensave"); await mac.fill('#renT', 'Ode An Die Freude'); await mac.fill('#renV', 'Fast'); await mac.fill('#renS', '132'); await mac.evaluate("(s) => { const e = document.querySelector(s), r = e && e.closest('.srow'); if (r && !r.classList.contains('open')) r.querySelector('.sInfo').click(); }", '#arcList .mine [data-rensave]'); await mac.click('#arcList .mine [data-rensave]'); await mac.wait_for_timeout(900)
        r1 = await mac.evaluate("([id]) => { const s = window.__koa.arcade.find(x => x.id === id); return [s.title, s.levels[2].tempo]; }", [sid]); await ipad.evaluate("() => window.__koa.songsSync()"); await ipad.wait_for_timeout(300); r2 = await ipad.evaluate("([id]) => { const s = window.__koa.arcade.find(x => x.id === id); return [s.title, s.levels[2].tempo]; }", [sid]); print('rename + speed:', r1, '| ipad:', r2, '| files written:', repo['puts'][before:])
        ok(r1 == ['Ode An Die Freude · Fast', 132] and r2 == r1 and repo['puts'][before:] == ['songs/' + sid + '.json'], 'rename or speed change did not travel as one file'); n0 = len(repo['puts']); await mac.evaluate("() => window.__koa.songsSync()"); await ipad.evaluate("() => window.__koa.songsSync()"); ok(len(repo['puts']) == n0, 'a sync with nothing new still wrote files: ' + str(repo['puts'][n0:]))
        # both devices add at the same moment: nothing is lost
        await asyncio.gather(mac.set_input_files('#impFile', [nb('ode-voice.mid'), nb('ode-voice.mid')]), ipad.set_input_files('#impFile', [nb('ode-voice.musicxml'), nb('ode-voice.musicxml')])); await mac.wait_for_timeout(1800); await mac.evaluate("() => window.__koa.songsSync()"); await ipad.evaluate("() => window.__koa.songsSync()"); await mac.evaluate("() => window.__koa.songsSync()")
        n = [await d.evaluate("() => window.__koa.mySongs.length") for d in (mac, ipad)]; print('after adding on both at once:', n, '| in repo', len(sfiles())); ok(n == [7, 7] and len(sfiles()) == 7, 'simultaneous adds lost a song: ' + str(n))
        # a public repo must never receive songs
        repo['private'] = False; before = len(repo['puts']); await mac.set_input_files('#impFile', [nb('ode-voice.mid'), nb('ode-voice.mxl')]); await mac.wait_for_timeout(1500); note = await mac.evaluate("() => document.querySelector('#mineNote').textContent"); print('repo made public ->', note); ok('public' in note and len(repo['puts']) == before and len(sfiles()) == 7 and await mac.evaluate("() => window.__koa.mySongs.length") == 9, 'songs were pushed to a public repo')
        await mac.screenshot(path='/tmp/imp_sync.png', full_page=True)
        # a library saved by the first version (everything in one songs.json) is read, then re-saved one file per song
        old = [dec(n) for n in sfiles()][:3]; repo['private'] = True; repo['files'] = {'songs.json': {'sha': 'old', 'content': base64.b64encode(json.dumps({'v': 1, 'songs': old, 'gone': []}).encode()).decode()}}
        third = await device('iphone'); await third.wait_for_timeout(600); n3 = await third.evaluate("() => window.__koa.mySongs.length"); print('old one-file library ->', n3, 'songs on a new device | repo:', sorted(repo['files'])); ok(n3 == 3 and len(sfiles()) == 3, 'old songs.json was not carried over')
        print('failed checks:', fails); print('errors', errs); await b.close()
asyncio.run(main())
