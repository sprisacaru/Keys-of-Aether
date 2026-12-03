# Two versions of the game syncing through one save repo: "ipad" runs the live game (main, before this change),
# "mac" runs this version. GitHub is simulated. Several rounds each way, with real play on both, songs brought
# in on one and renamed on the other, then both on this version. Nothing may be lost.
# By hand only (needs a bundle of main):
#   KOA_LIVE=<bundle of main> KOA_BUNDLE=<bundle of this version> KOA_CHROME=... python3 tools/tests/t73.py
import asyncio, os, json, base64
from playwright.async_api import async_playwright
LIVE = 'file://' + os.environ['KOA_LIVE']; NEW = 'file://' + os.environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')
FX = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fixtures')
BOT = '''([speed]) => new Promise(r => { const k = window.__koa; if (k.game && speed) k.game.spb /= speed; const iv = setInterval(() => { const g = k.game; if (!g) { clearInterval(iv); r(); return; } for (const n of g.notes) if (!n.state && !n._p && g.beat >= n.start - 0.02) { n._p = 1; const p = n.pitch === 'any' ? 60 : n.pitch; k.press(p, .7, 'midi'); setTimeout(() => k.release(p), 100); } }, 8); })'''
STATE = '''() => { const k = window.__koa, s = k.save, A = s.arcade || { songs: {} }; return { xp: s.xp, arcXp: A.xp || 0, theme: A.theme, sound: s.sound, owned: Object.keys(s.owned || {}).sort(),
  lessons: Object.fromEntries(Object.entries(s.lessons).map(([id, r]) => [id, r.stars])), rungs: Object.fromEntries(Object.entries(A.songs).flatMap(([id, x]) => Object.entries(x).map(([d, r]) => [id + '/' + d, r.stars]))),
  warmDays: Object.keys((s.warm || {}).days || {}).length, songs: k.mySongs.map(x => x.title + (x.ver ? ' · ' + x.ver : '')).sort() }; }'''
async def main():
    fails = []; errs = []
    def ok(c, m):
        print(('ok   ' if c else 'FAIL ') + m)
        if not c: fails.append(m)
    repo = {'files': {}, 'n': 0}
    async def gh(route):
        rq = route.request; url = rq.url.split('?')[0]
        if url.endswith('/repos/me/koa-save'): return await route.fulfill(status=200, content_type='application/json', body=json.dumps({'private': True}))
        name = url.split('/contents/')[-1]
        if rq.method == 'GET' and name == 'songs':
            L = [{'type': 'file', 'name': n[6:], 'sha': f['sha']} for n, f in repo['files'].items() if n.startswith('songs/')]
            return await route.fulfill(status=200 if L else 404, content_type='application/json', body=json.dumps(L))
        if rq.method == 'DELETE':
            repo['files'].pop(name, None); return await route.fulfill(status=200, content_type='application/json', body='{}')
        if rq.method == 'GET':
            f = repo['files'].get(name)
            return await route.fulfill(status=200 if f else 404, content_type='application/json', body=json.dumps({'sha': f['sha'], 'content': f['content']} if f else {}))
        body = json.loads(rq.post_data); f = repo['files'].get(name)
        if f and body.get('sha') != f['sha']: return await route.fulfill(status=409, content_type='application/json', body='{}')
        repo['n'] += 1; repo['files'][name] = {'sha': 's%d' % repo['n'], 'content': body['content']}; await route.fulfill(status=200, content_type='application/json', body=json.dumps({'content': {'sha': 's%d' % repo['n']}}))
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        async def device(name, url):
            ctx = await b.new_context(viewport={'width': 1112, 'height': 834}, has_touch=True); await ctx.route('https://api.github.com/**', gh)
            pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(name + ': ' + str(e)[:200]))
            await pg.goto(url); await pg.wait_for_selector('#btnStart'); await pg.evaluate("() => localStorage.setItem('koa_cloud_v1', JSON.stringify({ repo: 'me/koa-save', token: 't' }))")
            await pg.reload(); await pg.wait_for_selector('#btnStart'); await pg.click('#btnStart'); await pg.wait_for_selector('#map.on'); await pg.wait_for_timeout(1500); return pg
        async def sync(pg):
            for _ in range(2): await pg.evaluate("async () => { await window.__koa.cloudSync(); await window.__koa.songsSync(); }"); await pg.wait_for_timeout(300)
        async def arcade(pg, id, d):
            await pg.evaluate("([id, d]) => window.__koa.startArcade(id, d)", [id, d])
            if await pg.evaluate("() => document.querySelector('#hcGo') && document.querySelector('#hcGo').offsetParent !== null"): await pg.click('#hcGo')
            await pg.evaluate(BOT, [2]); await pg.wait_for_selector('#arcRes.on', timeout=180000); await pg.wait_for_timeout(400)
        async def journey(pg, id):
            await pg.evaluate("(id) => { const k = window.__koa; k.openIntro(id); k.startGame('perform', null); }", id)
            if await pg.evaluate("() => document.querySelector('#hcGo') && document.querySelector('#hcGo').offsetParent !== null"): await pg.click('#hcGo')
            await pg.evaluate(BOT, [0]); await pg.wait_for_selector('#results.on', timeout=180000); await pg.wait_for_timeout(400)
        async def warm(pg):
            await pg.evaluate("async () => { const k = window.__koa; k.startWarm('improv'); k.game.spb /= 40; }"); await pg.wait_for_timeout(9000)
        ipad = await device('ipad (live)', LIVE); mac = await device('mac (this version)', NEW)
        want = {'lessons': {}, 'rungs': {}}
        # round 1: the iPad plays, syncs; the Mac comes back to the app and syncs
        await journey(ipad, 'r1-01-landmarks'); await arcade(ipad, 'saints', 0); await sync(ipad); await sync(mac)
        s1 = await mac.evaluate(STATE); ok(s1['lessons'].get('r1-01-landmarks') == 3 and s1['rungs'].get('saints/0', 0) >= 1, 'round 1: the Mac got the iPad\'s stop and rung')
        # round 2: the Mac plays and brings in a song; the iPad syncs
        await arcade(mac, 'ode', 0); await journey(mac, 'r1-07-boss-ode')
        await mac.evaluate("() => window.__koa.renderArcade()"); await mac.set_input_files('#impFile', os.path.join(FX, 'ode-voice.musicxml')); await mac.wait_for_selector('#impScr.on'); await mac.click('#impSave'); await mac.wait_for_selector('#arcade.on')
        await sync(mac); await sync(ipad)
        s2 = await ipad.evaluate(STATE); ok(s2['lessons'].get('r1-07-boss-ode') == 3 and s2['rungs'].get('ode/0', 0) >= 1 and len(s2['songs']) == 1, 'round 2: the live iPad got the Mac\'s boss, rung and song: ' + json.dumps(s2['songs']))
        # round 3: both play before either syncs; the iPad buys a theme and uses it, the Mac picks a piano sound
        await ipad.evaluate("() => { window.__koa.save.xp += 3000; }"); await ipad.evaluate("() => window.__koa.openHub('map', 'shop')"); await ipad.wait_for_timeout(300); await ipad.click('[data-buy="ice"]'); await ipad.wait_for_timeout(300)
        await arcade(ipad, 'frere', 0); await warm(mac); await arcade(mac, 'saints', 1)
        await mac.evaluate("() => window.__koa.openHub('map', 'shop')"); await mac.wait_for_timeout(300)
        await mac.evaluate("() => { window.__koa.save.xp += 3000; }"); await mac.click('[data-buy="snd-epiano"]'); await mac.wait_for_timeout(300)
        xi = await ipad.evaluate(STATE); xm = await mac.evaluate(STATE)
        await sync(ipad); await sync(mac); await sync(ipad)
        # round 4: the live iPad renames the song; the Mac syncs
        await ipad.evaluate("() => window.__koa.renderArcade()"); await ipad.wait_for_timeout(300)
        ren = await ipad.evaluate("() => { const b = document.querySelector('#arcList .mine [data-ren], #arcMine [data-ren]'); if (!b) return false; b.click(); return true; }")
        if ren:
            await ipad.wait_for_timeout(300); await ipad.fill('#renT', 'Ode, renamed on the iPad'); await ipad.click('[data-rensave]'); await ipad.wait_for_timeout(300)
        await sync(ipad); await sync(mac); await sync(ipad)
        fi = await ipad.evaluate(STATE); fm = await mac.evaluate(STATE)
        print('iPad (live) at the end:', json.dumps(fi)); print('Mac (this version) at the end:', json.dumps(fm))
        for k in ['lessons', 'rungs', 'owned', 'songs', 'warmDays']: ok(fi[k] == fm[k], 'both devices agree on ' + k)
        # the live version keeps its own theme and piano sound whatever the other device chose (that is how it
        # merges); progress is not affected, and it is checked again once both run this version
        print('choices while mixed: iPad (live) theme %s sound %s; Mac theme %s sound %s' % (fi['theme'], fi['sound'], fm['theme'], fm['sound']))
        for src, st in (('iPad before round 3', xi), ('Mac before round 3', xm)):
            for k in ('lessons', 'rungs'):
                lost = [x for x, v in st[k].items() if fm[k].get(x, 0) < v]; ok(not lost, 'nothing from the %s lost in %s: %s' % (src, k, lost))
            ok(all(o in fm['owned'] for o in st['owned']), 'every unlock from the %s kept' % src)
        ok('ice' in fm['owned'] and 'snd-epiano' in fm['owned'], 'both shop purchases kept')
        ok(fm['sound'] == 'epiano', 'the piano sound chosen on the Mac is kept (%s)' % fm['sound'])
        ok(ren and len(fm['songs']) == 1 and fm['songs'][0].startswith('Ode, renamed on the iPad'), 'the rename on the live iPad reached the Mac: %s' % fm['songs'])
        print('XP: iPad had %d, Mac had %d before syncing round 3; after: %d. (XP takes the larger of the two, so XP earned on both devices between syncs is not added up.)' % (xi['xp'], xm['xp'], fm['xp']))
        ok(fm['xp'] >= max(xi['xp'], xm['xp']) and fm['arcXp'] >= max(xi['arcXp'], xm['arcXp']), 'XP never went below what either device had')
        # then the iPad is updated to this version too, and both keep syncing
        await ipad.goto(NEW); await ipad.wait_for_selector('#btnStart'); await ipad.click('#btnStart'); await ipad.wait_for_selector('#map.on'); await ipad.wait_for_timeout(1500)
        await arcade(ipad, 'ode', 1); await sync(ipad); await sync(mac); await sync(ipad)
        gi = await ipad.evaluate(STATE); gm = await mac.evaluate(STATE)
        ok(gi['rungs'] == gm['rungs'] and gi['lessons'] == gm['lessons'] and gi['songs'] == gm['songs'] and gm['rungs'].get('ode/1', 0) >= 1, 'both on this version: still in step')
        lost = [x for x, v in fm['rungs'].items() if gm['rungs'].get(x, 0) < v]; ok(not lost, 'nothing lost moving the iPad to this version: %s' % lost)
        ok(gi['theme'] == gm['theme'] and gi['sound'] == gm['sound'], 'theme and sound agree on both: %s %s' % (gm['theme'], gm['sound']))
        await b.close()
    print('failed checks:', fails); print('errors', errs)
asyncio.run(main())
