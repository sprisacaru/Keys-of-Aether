# Diagnostics (3 Dec 2026): each finished run adds a line (frame rate, slow frames, timing) kept on the device,
# not in the save; with cloud save on and the save repo private, a report goes to diag/<device>.json in that repo
# (problems list, runs, keyboard name, screen), at most every six hours unless a new problem was logged; never to
# a public repo; nothing from his song files in it. Against a simulated GitHub.
import asyncio, os, json, base64
from playwright.async_api import async_playwright
BUNDLE = 'file://' + os.environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')
async def main():
    fails = []; errs = []
    def ok(c, m):
        print(('ok   ' if c else 'FAIL ') + m)
        if not c: fails.append(m)
    repo = {'private': True, 'files': {}, 'puts': [], 'n': 0}
    async def gh(route):
        rq = route.request; url = rq.url.split('?')[0]
        if url.endswith('/repos/me/koa-save'): return await route.fulfill(status=200, content_type='application/json', body=json.dumps({'private': repo['private']}))
        name = url.split('/contents/')[-1]
        if rq.method == 'GET':
            if name == 'songs': return await route.fulfill(status=404, content_type='application/json', body='[]')
            f = repo['files'].get(name)
            return await route.fulfill(status=200 if f else 404, content_type='application/json', body=json.dumps({'sha': f['sha'], 'content': f['content']} if f else {}))
        body = json.loads(rq.post_data or '{}'); f = repo['files'].get(name)
        if f and body.get('sha') != f['sha']: return await route.fulfill(status=409, content_type='application/json', body='{}')
        repo['n'] += 1; repo['files'][name] = {'sha': 's%d' % repo['n'], 'content': body['content']}; repo['puts'].append(name)
        await route.fulfill(status=200, content_type='application/json', body=json.dumps({'content': {'sha': 's%d' % repo['n']}}))
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 1112, 'height': 834}, has_touch=True); await ctx.route('https://api.github.com/**', gh)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(BUNDLE); await pg.wait_for_selector('#btnStart'); await pg.evaluate("() => localStorage.clear()")
        await pg.evaluate("() => localStorage.setItem('koa_cloud_v1', JSON.stringify({ repo: 'me/koa-save', token: 't' }))"); await pg.reload(); await pg.wait_for_selector('#btnStart'); await pg.click('#btnStart'); await pg.wait_for_timeout(1500)
        # a run, played by a bot through the Arcade
        await pg.evaluate("() => window.__koa.startArcade('ode', 1)")
        if await pg.evaluate("() => document.querySelector('#hcGo') && document.querySelector('#hcGo').offsetParent !== null"): await pg.click('#hcGo')
        await pg.evaluate("""() => new Promise(r => { const k = window.__koa; const iv = setInterval(() => { const g = k.game; if (!g) { clearInterval(iv); r(); return; } g.notes.forEach((n) => { if (!n.state && !n._p && g.beat >= n.start - 0.02) { n._p = 1; const q = n.pitch === 'any' ? 60 : n.pitch; k.press(q, .7, 'midi'); setTimeout(() => k.release(q), 90); } }); }, 8); })""")
        await pg.wait_for_timeout(800)
        d = await pg.evaluate("() => ({ runs: JSON.parse(localStorage.getItem('koa_diag_v1')).runs, inSave: JSON.stringify(window.__koa.save).includes('fps') })")
        r = d['runs'][-1] if d['runs'] else {}
        ok(len(d['runs']) == 1 and r.get('mode') == 'arcade' and r.get('fps', 0) > 10 and r.get('notes', 0) > 10 and r.get('keyNotes') == r.get('notes'), 'a finished run adds one line: %s' % r)
        ok(not d['inSave'], 'diagnostics are not in the save')
        await pg.evaluate("() => { koaLog('test', 'a problem for the report'); diag.sentAt = 0; diag.sentErr = 0; }")
        ok(await pg.evaluate("() => diagSync()"), 'a report is sent when cloud save is on and the repo is private')
        names = [k for k in repo['files'] if k.startswith('diag/')]
        ok(len(names) == 1 and names[0].endswith('.json'), 'one file per device under diag/: %s' % names)
        rep = json.loads(base64.b64decode(repo['files'][names[0]]['content']).decode('utf-8')) if names else {}
        ok(set(['device', 'browser', 'screen', 'keyboard', 'effects', 'problems', 'runs', 'timingAdjustMs']) <= set(rep), 'the report has the expected parts: %s' % sorted(rep))
        ok(any('a problem for the report' in x.get('m', '') for x in rep.get('problems', [])) and len(rep.get('runs', [])) == 1, 'the problems list and the runs are in it')
        txt = json.dumps(rep)
        ok('token' not in txt and 'Bearer' not in txt and 'koa-save' not in txt, 'no token or repo name in the report')
        n0 = len(repo['puts'])
        ok(not await pg.evaluate("() => diagSync()") and len(repo['puts']) == n0, 'not sent again within six hours with nothing new')
        await pg.evaluate("() => koaLog('test', 'another problem')")
        ok(await pg.evaluate("() => diagSync()"), 'sent again at once when a new problem was logged')
        repo['private'] = False
        await pg.evaluate("() => { koaLog('test', 'third'); }"); n1 = len(repo['puts'])
        ok(not await pg.evaluate("() => diagSync()") and len(repo['puts']) == n1, 'never sent to a public repo')
        await b.close()
    print('errors', errs); print('failed checks:', fails)
asyncio.run(main())
