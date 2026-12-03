# The save copy kept before each cloud merge, and undoing a bad sync. GitHub is simulated: one fake private repo.
import asyncio, os, json, base64, sys
from playwright.async_api import async_playwright
BUNDLE = 'file://' + os.environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')
STATS = {'technique': 1, 'reading': 1, 'ear': 0, 'theory': 1, 'rhythm': 1}
MINE = {'xp': 500, 'stats': STATS, 'lessons': {'r1-01-landmarks': {'stars': 3, 'best': 100}}, 'shrines': {}, 'owned': {}}
THEIRS = {'xp': 9000, 'stats': STATS, 'lessons': {'r1-01-landmarks': {'stars': 1, 'best': 40}, 'r1-02-steps': {'stars': 3, 'best': 99}}, 'shrines': {}, 'owned': {'ice': True}}
async def main():
    fails = []; errs = []
    def ok(c, m):
        print(('ok   ' if c else 'FAIL ') + m)
        if not c: fails.append(m)
    repo = {'files': {}, 'n': 0, 'puts': 0}
    enc = lambda o: base64.b64encode(json.dumps(o).encode()).decode(); dec = lambda: json.loads(base64.b64decode(repo['files']['save.json']['content']))
    def put(o): repo['n'] += 1; repo['files']['save.json'] = {'sha': 's%d' % repo['n'], 'content': enc(o)}
    async def gh(route):
        rq = route.request; url = rq.url.split('?')[0]
        if url.endswith('/repos/me/koa-save'): return await route.fulfill(status=200, content_type='application/json', body=json.dumps({'private': True}))
        name = url.split('/contents/')[-1]
        if rq.method == 'GET':
            f = repo['files'].get(name); return await route.fulfill(status=200 if f else 404, content_type='application/json', body=json.dumps({'sha': f['sha'], 'content': f['content']} if f else {}))
        body = json.loads(rq.post_data); f = repo['files'].get(name)
        if f and body.get('sha') != f['sha']: return await route.fulfill(status=409, content_type='application/json', body='{}')
        repo['n'] += 1; repo['puts'] += 1; repo['files'][name] = {'sha': 's%d' % repo['n'], 'content': body['content']}; await route.fulfill(status=200, content_type='application/json', body=json.dumps({'content': {'sha': 's%d' % repo['n']}}))
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
        async def device(name, seed):
            ctx = await b.new_context(viewport={'width':1112,'height':834}, has_touch=True); await ctx.route('https://api.github.com/**', gh); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(name + ': ' + str(e)[:300]))
            # seed once, by hand, then load the game for real (an init script would run again on every reload)
            await pg.goto(BUNDLE); await pg.wait_for_selector('#btnStart'); await pg.evaluate("(s) => { localStorage.setItem('koa_cloud_v1', JSON.stringify({ repo: 'me/koa-save', token: 't' })); localStorage.setItem('koa_save_v1', s); }", json.dumps(seed))
            await pg.reload(); await pg.wait_for_selector('#btnStart'); await pg.wait_for_timeout(1500); return pg
        SNAP = "() => window.__koa.syncSnaps().map(x => ({ why: x.why, xp: JSON.parse(x.save).xp, at: x.at }))"
        XP = "() => [window.__koa.save.xp, JSON.parse(localStorage.getItem('koa_save_v1')).xp, Object.keys(window.__koa.save.lessons).length]"

        # 1. the cloud holds a save that swamps this device's; the game opens and merges
        put(THEIRS); ipad = await device('ipad', MINE)
        xp = await ipad.evaluate(XP); sn = await ipad.evaluate(SNAP); print('after the merge ->', xp, sn)
        ok(xp == [9000, 9000, 2], 'the merge happened (best of both)'); ok(len(sn) == 1 and sn[0]['why'] == 'sync' and sn[0]['xp'] == 500, 'the save from before the merge was kept on the device')
        ok('before_sync' not in json.dumps(dec()) and 'why' not in dec(), 'the copy is not part of the save sent to the cloud')
        # 2. a sync that changes nothing keeps no new copy; the copy survives a reload
        await ipad.evaluate("() => window.__koa.cloudSync()"); await ipad.wait_for_timeout(400); await ipad.reload(); await ipad.wait_for_selector('#btnStart'); await ipad.wait_for_timeout(1500)
        sn = await ipad.evaluate(SNAP); ok(len(sn) == 1 and sn[0]['xp'] == 500, 'idle syncs and a reload leave exactly the one copy: ' + str(sn))
        # 3. undo from Backup save: this device's old save comes back and replaces the cloud's
        await ipad.click('#btnStart'); await ipad.wait_for_selector('#map.on'); await ipad.wait_for_timeout(600); await ipad.evaluate("() => { if (!document.getElementById('settings').classList.contains('on')) window.__koa.openSettings('map'); }"); await ipad.click('#btnBackup'); await ipad.wait_for_timeout(200)
        btn = await ipad.evaluate("() => { const b = document.getElementById('btnUndoSync'); return [getComputedStyle(b).display !== 'none', b.textContent]; }"); print('button ->', btn); ok(btn[0] and 'before the last cloud sync' in btn[1], 'Backup save offers the undo')
        await ipad.screenshot(path=os.environ.get('KOA_SHOT_SYNC', '/tmp/undo_sync.png'))
        await ipad.evaluate("() => { if (!document.getElementById('settings').classList.contains('on')) window.__koa.openSettings('map'); }"); await ipad.click('#btnUndoSync'); await ipad.wait_for_timeout(3600)
        xp = await ipad.evaluate(XP); sn = await ipad.evaluate(SNAP); print('after the undo ->', xp, sn, '| cloud xp', dec()['xp'])
        ok(xp == [500, 500, 1], 'the old save is back on the device'); ok(dec()['xp'] == 500 and list(dec()['lessons']) == ['r1-01-landmarks'], 'the cloud copy was replaced by it, not merged back in')
        ok(len(sn) == 1 and sn[0]['why'] == 'undo' and sn[0]['xp'] == 9000, 'the save that the undo replaced is kept in its turn')
        await ipad.evaluate("() => window.__koa.cloudSync()"); await ipad.wait_for_timeout(500); ok((await ipad.evaluate(XP))[0] == 500, 'the next sync does not bring the bad merge back')
        # 4. the undo can itself be undone, and undone again
        async def backup():
            if await ipad.evaluate("() => document.getElementById('backupBox').style.display !== 'none'"): await ipad.evaluate("() => { if (!document.getElementById('settings').classList.contains('on')) window.__koa.openSettings('map'); }"); await ipad.click('#btnBackup')
            await ipad.evaluate("() => { if (!document.getElementById('settings').classList.contains('on')) window.__koa.openSettings('map'); }"); await ipad.click('#btnBackup'); await ipad.wait_for_timeout(150)
        await backup(); t = await ipad.evaluate("() => document.getElementById('btnUndoSync').textContent"); ok('Put back' in t, 'the button now offers to put the replaced save back: ' + t)
        await ipad.evaluate("() => { if (!document.getElementById('settings').classList.contains('on')) window.__koa.openSettings('map'); }"); await ipad.click('#btnUndoSync'); await ipad.wait_for_timeout(3600); xp = await ipad.evaluate(XP); print('undo of the undo ->', xp, '| cloud xp', dec()['xp']); ok(xp[0] == 9000 and dec()['xp'] == 9000, 'putting it back works, on the device and in the cloud')
        await backup(); await ipad.evaluate("() => { if (!document.getElementById('settings').classList.contains('on')) window.__koa.openSettings('map'); }"); await ipad.click('#btnUndoSync'); await ipad.wait_for_timeout(3600); xp = await ipad.evaluate(XP); ok(xp[0] == 500 and dec()['xp'] == 500, 'and back again: ' + str(xp))
        # 5. the other device takes the restored save, and keeps a copy of what it had
        mac = await device('other', THEIRS); xp = await mac.evaluate(XP); sn = await mac.evaluate(SNAP); print('other device ->', xp, sn)
        ok(xp == [500, 500, 1], 'the other device follows the restored save'); ok(len(sn) == 1 and sn[0]['xp'] == 9000, 'and keeps a copy of its own save from before')
        # 6. only the last three copies are kept
        for i in range(5):
            cur = dec(); cur['xp'] = 20000 + i * 1000; put(cur); await ipad.evaluate("() => window.__koa.cloudSync()"); await ipad.wait_for_timeout(350)
        sn = await ipad.evaluate(SNAP); print('after five more merges ->', sn); ok(len(sn) == 3 and [x['xp'] for x in sn] == [21000, 22000, 23000] and (await ipad.evaluate(XP))[0] == 24000, 'three copies are kept, oldest dropped first')
        # 7. a damaged copy is ignored, not a crash
        await ipad.evaluate("() => localStorage.setItem('koa_save_before_sync', '{not json')"); ok(await ipad.evaluate("() => window.__koa.syncSnaps().length === 0 && window.__koa.syncUndo() === false") and (await ipad.evaluate(XP))[0] == 24000, 'a damaged copy is ignored and the save is untouched')
        await b.close()
    print('failed checks:', fails); print('errors', errs)
asyncio.run(main())
