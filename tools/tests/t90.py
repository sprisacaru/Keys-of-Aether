# Save protection in the real page: refused writes, a damaged save, songs brought in during a sync, and the backup screen:
# save a file, wipe a made-up player, restore it in an empty browser, compare. GitHub is simulated; the only song is Ode to Joy.
import asyncio, os, json, base64
from playwright.async_api import async_playwright
BUNDLE = 'file://' + os.environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html'); FX = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fixtures')
A = ['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']
STATS = {'technique': 1, 'reading': 1, 'ear': 0, 'theory': 1, 'rhythm': 1}
SAVE = {'xp': 777, 'stats': STATS, 'lessons': {'r1-01-landmarks': {'stars': 3, 'best': 100}}, 'shrines': {'ln-r1-01': True}, 'owned': {}, 'arcade': {'v': 2, 'xp': 300, 'theme': 'neon', 'songs': {'ode': {'0': {'stars': 4, 'score': 5000}}}}}
async def main():
    fails = []; errs = []
    def ok(c, m):
        print(('ok   ' if c else 'FAIL ') + m)
        if not c: fails.append(m)
    repo = {'files': {}, 'n': 0, 'slow': 0}
    async def gh(route):
        rq = route.request; url = rq.url.split('?')[0]; J = lambda st, o: route.fulfill(status=st, content_type='application/json', body=json.dumps(o))
        if url.endswith('/repos/me/koa-save'): return await J(200, {'private': True})
        name = url.split('/contents/')[-1]
        if rq.method == 'GET' and name == 'songs':
            L = [{'type': 'file', 'name': n[6:], 'sha': f['sha']} for n, f in repo['files'].items() if n.startswith('songs/')]; return await J(200 if L else 404, L)
        if rq.method == 'GET':
            if name.startswith('songs/') and repo['slow']: await asyncio.sleep(repo['slow'])
            f = repo['files'].get(name); return await J(200 if f else 404, f or {})
        b = json.loads(rq.post_data); f = repo['files'].get(name)
        if f and b.get('sha') != f['sha']: return await J(409, {})
        repo['n'] += 1; repo['files'][name] = {'sha': 's%d' % repo['n'], 'content': b['content']}; await J(200, {'content': {'sha': 's%d' % repo['n']}})
    buf = lambda f, nm=None: {'name': nm or f, 'mimeType': 'application/octet-stream', 'buffer': open(os.path.join(FX, f), 'rb').read()}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=A)
        async def device(seed, cloud=False):
            c = await b.new_context(viewport={'width':1112,'height':834}, has_touch=True, accept_downloads=True, permissions=['clipboard-read','clipboard-write']); await c.route('https://api.github.com/**', gh); pg = await c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
            await pg.goto(BUNDLE); await pg.wait_for_selector('#btnStart'); await pg.evaluate("([s,c]) => { localStorage.clear(); for (const k in s) localStorage.setItem(k, s[k]); if (c) localStorage.setItem('koa_cloud_v1', JSON.stringify({repo:'me/koa-save',token:'tok_SECRET'})); }", [seed, cloud]); await pg.reload(); await pg.wait_for_selector('#btnStart'); await pg.wait_for_timeout(500); return pg
        see = "(id) => { const e = document.getElementById(id); return e && getComputedStyle(e).display !== 'none' ? e.innerText : ''; }"
        # 1. a damaged save
        cut = json.dumps(SAVE)[:120]; pg = await device({'koa_save_v1': cut, 'koa_save_good_v1': json.dumps(SAVE)}); await pg.evaluate("() => { window.__koa.save.xp += 1; document.querySelector('#btnMenuSet').click(); document.querySelector('#btnBeat').click(); }")
        r = await pg.evaluate("() => ({ xp: JSON.parse(localStorage.getItem('koa_save_v1')).xp, kept: Object.keys(localStorage).some(k => (localStorage.getItem(k)||'').includes(JSON.stringify(%s).slice(1, -1))) })" % json.dumps(cut)); ok(r['kept'], 'a save that cannot be read is kept somewhere before it is written over'); ok(r['xp'] == 778, 'and the game goes on from the last good copy: ' + str(r['xp']) + ' XP')
        w = await pg.evaluate(see, 'saveWarn'); ok('could not be read' in w, 'he is told: ' + w[:90]); await pg.screenshot(path='/tmp/t90_warn.png')
        # 2. a refused write
        pg = await device({'koa_save_v1': json.dumps(SAVE)}); await pg.evaluate("() => { const s = Storage.prototype.setItem; window.__full = true; Storage.prototype.setItem = function (k, v) { if (window.__full) throw new DOMException('full', 'QuotaExceededError'); return s.call(this, k, v); }; window.__koa.openSettings(); document.querySelector('#btnBeat').click(); }")
        w = await pg.evaluate(see, 'saveWarn'); ok('not being saved' in w, 'a refused write is shown: ' + w[:80]); await pg.click('#setBack'); t = await pg.evaluate(see, 'tsSave'); ok('Not saved' in t, 'the menu does not claim it is saved: ' + t); await pg.evaluate("() => { window.__full = false; }"); await pg.evaluate("() => { const b = document.querySelector('#saveWarn [data-sw=again]'); if (b) b.click(); }"); t = await pg.evaluate(see, 'tsSave'); ok(not await pg.evaluate(see, 'saveWarn') and json.loads(await pg.evaluate("() => localStorage.getItem('koa_save_v1')")).get('beat') is False, 'Try again saves it and the notice goes')
        # 3. a song brought in while the sync is still downloading
        one = await device({}, True); await one.click('#btnArcade'); await one.set_input_files('#impFile', [buf('ode-voice.mxl', 'first.mxl'), buf('ode-voice.mid', 'second.mid')]); await one.wait_for_timeout(1500); ok(len([n for n in repo['files'] if n.startswith('songs/')]) == 2, 'two songs are in the save repo')
        repo['slow'] = 1.2; two = await device({}, True); await two.click('#btnArcade'); await two.wait_for_timeout(500); await two.set_input_files('#impFile', [buf('ode-voice.musicxml', 'mine.musicxml'), buf('ode-voice.mid', 'mine.mid')]); await two.wait_for_timeout(5500); repo['slow'] = 0; await two.wait_for_timeout(800)
        n = await two.evaluate("() => JSON.parse(localStorage.getItem('koa_songs_v1')).length"); f = len([x for x in repo['files'] if x.startswith('songs/')]); ok(n == 4 and f == 4, 'songs brought in during a download are kept and sent: %d on the device, %d in the repo' % (n, f))
        # 4. the backup screen: a file out, a wiped browser, the file in
        await two.evaluate("(s) => { const k = window.__koa; Object.assign(k.save, s); const x = k.mySongs[0]; x.tempo = 71; x.n[0][3] = x.n[0][3] ? 0 : 1; x.m = Date.now(); k.openSettings(); document.querySelector('#btnBeat').click(); }", SAVE); await two.evaluate("() => localStorage.setItem('koa_songs_v1', JSON.stringify(window.__koa.mySongs))")
        try:
            await two.click('#btnBackup'); await two.wait_for_timeout(100); await two.locator('#backupBox').scroll_into_view_if_needed()
            await two.evaluate("() => { Object.defineProperty(navigator, 'canShare', { value: undefined, configurable: true }); }")
            async with two.expect_download() as d: await two.click('#btnFile')
            path = await (await d.value).path(); text = open(path, encoding='utf8').read(); m = await two.evaluate(see, 'bkMsg'); ok('Checked and complete' in m and '4 of your own songs' in m, 'the backup says what it holds: ' + m[:140]); ok('SECRET' not in text and 'koa-save' not in text, 'no token and no repo name in the file'); await two.screenshot(path='/tmp/t90_backup.png', full_page=True)
            await two.click('#btnCopy'); await two.wait_for_timeout(200); ok(json.loads(await two.evaluate("() => navigator.clipboard.readText()"))['sum'] == json.loads(text)['sum'], 'Copy as text gives the same backup')
            new = await device({}); await new.click('#btnMenuSet'); await new.click('#btnBackup'); await new.set_input_files('#bkFileIn', {'name': 'b.json', 'mimeType': 'application/json', 'buffer': text.encode()}); await new.wait_for_timeout(300); await new.locator('#bkFound').scroll_into_view_if_needed(); await new.screenshot(path='/tmp/t90_restore.png')
            f = await new.evaluate(see, 'bkFound'); ok('restore it' in f.lower() and 'Your own songs' in f, 'it shows what is inside before restoring'); ok(await new.evaluate("() => window.__koa.save.xp") == 0, 'and has changed nothing yet'); await new.click('[data-bk=add]'); await new.wait_for_timeout(300)
            CMP = "() => { const srt = (o) => JSON.stringify(o, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().reduce((a, x) => (a[x] = v[x], a), {}) : v); return ['koa_save_v1','koa_songs_v1'].map(k => srt(JSON.parse(localStorage.getItem(k)))); }"
            a1, b1 = await two.evaluate(CMP), await new.evaluate(CMP); ok(a1 == b1, 'progress and songs are identical in the empty browser after the restore'); await new.reload(); await new.click('#btnArcade'); await new.wait_for_timeout(500); c1 = await new.evaluate("() => window.__koa.arcade.filter(x => x.mine).map(x => x.levels[2].tempo)"); ok(len(c1) == 4 and 71 in c1, 'and still there after a reload, with the speed he set: ' + str(c1))
            ok(await new.evaluate("() => localStorage.getItem('koa_cloud_v1')") is None, 'the restored browser has no token')
            await new.evaluate("() => window.__koa.openSettings()"); await new.click('#btnBackup'); await new.fill('#saveText', text[:900]); await new.click('#btnRestore'); m = await new.evaluate(see, 'bkMsg'); ok('Nothing was changed' in m, 'half a backup is refused: ' + m[:80]); await new.fill('#saveText', json.dumps(dict(SAVE, xp=5000))); await new.click('#btnRestore'); await new.click('[data-bk=add]'); ok(await new.evaluate("() => window.__koa.save.xp") == 5000 and await new.evaluate("() => window.__koa.mySongs.length") == 4, 'the older backup text still restores, and the songs stay'); await new.click('#btnUndoRestore'); ok(await new.evaluate("() => window.__koa.save.xp") == 777, 'and that can be undone')
        except Exception as e: ok(False, 'the backup screen: ' + str(e)[:200])
        await b.close()
    print('failed checks:', fails); print('errors', errs)
asyncio.run(main())
