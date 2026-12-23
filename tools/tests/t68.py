# The preview wall. The live game and the preview are served from one address, as on GitHub Pages
# (/ and /preview/), so they share the browser's storage. This checks the preview starts from the real
# save and songs, and that nothing done in it (playing, removing and adding songs, resetting, trying to
# switch cloud save on, clearing storage) changes one byte of the real ones or reaches GitHub.
import asyncio, os, json, sys, shutil, subprocess, tempfile, threading, functools, time
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); FX = os.path.join(HERE, 'fixtures'); TOOLS = os.path.dirname(HERE)
# KOA_PREVIEW=b3 checks the second preview (its own folder and storage). The other preview's keys then count as real:
# neither may change the other.
SLOT = os.environ.get('KOA_PREVIEW', ''); DIR = '/preview' + (SLOT and '-' + SLOT) + '/'; PV = 'koa_pv' + (SLOT and '_' + SLOT) + ':'; OTHER = 'koa_pv:' if SLOT else 'koa_pv_b3:'
BUNDLE = os.environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def build(site):
    subprocess.check_call([sys.executable, os.path.join(TOOLS, 'preview.py'), os.path.join(site, DIR.strip('/')), 'test build'], stdout=subprocess.DEVNULL)
async def main():
    site = tempfile.mkdtemp(); shutil.copy(BUNDLE, os.path.join(site, 'index.html')); open(os.path.join(site, 'blank.html'), 'w').write('<!doctype html><title>blank</title>'); build(site)
    srv = ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site)); threading.Thread(target=srv.serve_forever, daemon=True).start(); base = 'http://127.0.0.1:%d' % srv.server_address[1]
    fails = []; errs = []; hub = []
    def ok(c, m):
        print(('ok   ' if c else 'FAIL ') + m)
        if not c: fails.append(m)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width':1112,'height':834}, has_touch=True)
        async def gh(route): hub.append(route.request.method + ' ' + route.request.url); await route.fulfill(status=404, content_type='application/json', body='{}')
        await ctx.route('https://api.github.com/**', gh)
        spy = await ctx.new_page(); await spy.goto(base + '/blank.html')
        REAL = "() => JSON.stringify(Object.keys(localStorage).filter(k => k.indexOf('PFX') !== 0).sort().map(k => [k, localStorage.getItem(k)]))".replace('PFX', PV)
        MINE = "() => Object.keys(localStorage).filter(k => k.indexOf('PFX') === 0).sort()".replace('PFX', PV)
        buf = lambda f, n=None: {'name': n or f, 'mimeType': 'application/octet-stream', 'buffer': open(os.path.join(FX, f), 'rb').read()}
        async def game(path):
            pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(path + ': ' + str(e)[:300])); await pg.goto(base + path); await pg.wait_for_selector('#btnStart'); await pg.wait_for_timeout(600); return pg
        async def keep(pg):   # change something through the game so that it writes its save
            await pg.click('#btnStart'); await pg.wait_for_selector('#map.on'); await pg.wait_for_timeout(500); await pg.evaluate("() => { if (!document.getElementById('settings').classList.contains('on')) window.__koa.openSettings('map'); }"); await pg.click('#btnBeat'); await pg.wait_for_timeout(300)

        # 1. the real game: some progress, two songs, cloud save configured
        live = await game('/'); await live.click('#btnArcade'); await live.wait_for_selector('#arcade.on'); await live.set_input_files('#impFile', [buf('ode-voice.mxl'), buf('ode-voice.mid')]); await live.wait_for_timeout(1500)
        await live.evaluate("() => { window.__koa.save.xp = 4321; }"); await live.goto(base + '/'); await live.wait_for_selector('#btnStart'); await live.evaluate("() => { window.__koa.save.xp = 4321; }"); await keep(live)
        await live.close(); await spy.evaluate("() => { localStorage.setItem('koa_cloud_v1', JSON.stringify({ repo: 'me/koa-save', token: 'not-a-real-token' })); localStorage.setItem('koa_songs_sha', JSON.stringify({ REAL_SHA: { sha: 'x', m: 1 } })); localStorage.setItem('OTHERkoa_save_v1', '{\"xp\":77}'); localStorage.setItem('OTHER#build', 'the other preview'); }".replace('OTHER', OTHER))
        real0 = await spy.evaluate(REAL); keys0 = [k for k, v in json.loads(real0)]; print('real keys:', keys0, '| bytes', len(real0))
        ok('koa_save_v1' in keys0 and 'koa_songs_v1' in keys0 and 'koa_cloud_v1' in keys0 and json.loads(dict(json.loads(real0))['koa_save_v1']).get('xp') == 4321, 'the real game has a save, songs and cloud settings to protect'); hub.clear()
        same = lambda s: s == real0

        # 2. the preview opens with his progress and songs, marked, cloud off
        pv = await game(DIR)
        st = await pv.evaluate("() => ({ xp: window.__koa.save.xp, songs: window.__koa.mySongs.length, cloud: !!window.__koa.cloud, mark: (document.getElementById('koaPreviewMark') || {}).textContent || '', strip: document.getElementById('todayStrip').innerText, title: document.title, vis: (() => { const r = document.getElementById('koaPreviewMark').getBoundingClientRect(); return r.width > 300 && r.height > 10 && r.top >= 0; })() })"); print('preview opens ->', st)
        ok(st['xp'] == 4321 and st['songs'] == 2, 'the preview starts from his real progress and songs')
        ok('PREVIEW' in st['mark'] and st['vis'] and 'PREVIEW' in st['title'], 'PREVIEW banner shows on the menu')
        ok(not st['cloud'] and 'Saved on this device only' in st['strip'], 'cloud save is off in the preview')
        await pv.screenshot(path=os.environ.get('KOA_SHOT', '/tmp/preview_menu.png'))
        ok(same(await spy.evaluate(REAL)), 'opening the preview changed nothing real')

        # 3. play around in it
        await pv.evaluate("() => { window.__koa.save.xp = 9999; }"); await keep(pv)
        tag = await pv.evaluate("() => { const d = document.getElementById('koaPreviewMark'), r = d.getBoundingClientRect(); return [d.textContent, r.width < 120, getComputedStyle(d).pointerEvents]; }"); ok(tag == ['PREVIEW', True, 'none'], 'small PREVIEW tag off the menu, and it takes no taps: ' + str(tag))
        ok(json.loads(await spy.evaluate("() => localStorage.getItem('PFXkoa_save_v1') || '{}'".replace('PFX', PV))).get('xp') == 9999, 'the preview keeps its own save'); ok(same(await spy.evaluate(REAL)), 'earning XP in the preview changed nothing real')
        await pv.goto(base + DIR); await pv.wait_for_selector('#btnStart'); await pv.click('#btnArcade'); await pv.wait_for_selector('#arcade.on'); await pv.wait_for_timeout(600)
        ok(await pv.evaluate("() => window.__koa.save.xp") == 9999, 'the preview remembers its own progress after a reload')
        await pv.evaluate("() => document.querySelectorAll('#arcList details').forEach(d => { d.open = true; })"); await pv.click('#arcList .mine [data-del]'); await pv.evaluate("() => document.querySelectorAll('#arcList details').forEach(d => { d.open = true; })"); await pv.click('#arcList .mine [data-del]'); await pv.wait_for_timeout(600)
        ok(await pv.evaluate("() => window.__koa.mySongs.length") == 1, 'a song can be removed in the preview'); ok(same(await spy.evaluate(REAL)), 'removing a song in the preview changed nothing real')
        await pv.set_input_files('#impFile', [buf('ode-voice.musicxml', 'another-1.musicxml'), buf('ode-voice.mid', 'another-2.mid')]); await pv.wait_for_timeout(1500)
        msg = await pv.evaluate("() => document.getElementById('impMsg').innerText"); print('file picked in the preview ->', msg[:90]); ok('Added' in msg and await pv.evaluate("() => window.__koa.mySongs.length") == 3, 'song files can be brought in inside the preview'); ok(same(await spy.evaluate(REAL)), 'bringing in a song file in the preview changed nothing real')

        # 4. try to switch cloud save on, and call GitHub directly
        await pv.goto(base + DIR); await pv.wait_for_selector('#btnStart'); await pv.click('#btnStart'); await pv.wait_for_selector('#map.on'); await pv.evaluate("() => { if (!document.getElementById('settings').classList.contains('on')) window.__koa.openSettings('map'); }"); await pv.click('#btnCloud'); await pv.fill('#cloudRepo', 'me/koa-save'); await pv.fill('#cloudTok', 'not-a-real-token'); await pv.evaluate("() => { if (!document.getElementById('settings').classList.contains('on')) window.__koa.openSettings('map'); }"); await pv.click('#btnCloudOn'); await pv.wait_for_timeout(1200)
        note = await pv.evaluate("() => document.getElementById('cloudNote').textContent"); print('cloud connect in the preview ->', note)
        direct = await pv.evaluate("async () => { const out = []; for (const u of ['https://api.github.com/user', 'https://raw.githubusercontent.com/a/b/main/c']) { try { await fetch(u); out.push('went'); } catch (e) { out.push(String(e.message)); } } try { const x = new XMLHttpRequest(); x.open('GET', 'https://api.github.com/user'); out.push('went'); } catch (e) { out.push(String(e.message)); } return out; }"); print('direct calls ->', direct)
        ok(all('switched off' in d for d in direct) and not hub, 'no request from the preview reaches GitHub: ' + str(hub)); ok(same(await spy.evaluate(REAL)), 'trying to connect cloud save in the preview changed nothing real')
        await pv.evaluate("async () => { try { await window.__koa.cloudSync(); } catch (e) {} try { await window.__koa.songsSync(); } catch (e) {} }"); await pv.wait_for_timeout(500); ok(not hub, 'a forced sync from the preview reaches nothing: ' + str(hub))

        # 5. reset progress, raw storage calls, a value too big to keep
        await pv.goto(base + DIR); await pv.wait_for_selector('#btnStart'); await pv.click('#btnStart'); await pv.wait_for_selector('#map.on'); await pv.evaluate("() => { if (!document.getElementById('settings').classList.contains('on')) window.__koa.openSettings('map'); }"); await pv.click('#btnReset'); await pv.wait_for_timeout(200); await pv.evaluate("() => { if (!document.getElementById('settings').classList.contains('on')) window.__koa.openSettings('map'); }"); await pv.click('#btnReset'); await pv.wait_for_timeout(600)
        ok((await pv.evaluate("() => window.__koa.save.xp")) == 0, 'reset works inside the preview'); ok(same(await spy.evaluate(REAL)), 'resetting progress in the preview changed nothing real')
        raw = await pv.evaluate("() => { localStorage.setItem('koa_save_v1', '{\"xp\":1}'); localStorage.removeItem('koa_songs_v1'); localStorage.removeItem('koa_cloud_v1'); sessionStorage.setItem('koa_save_v1', 'x'); const a = [localStorage.getItem('koa_save_v1'), localStorage.getItem('koa_songs_v1'), localStorage.getItem('koa_cloud_v1'), localStorage.getItem('koa_songs_sha')]; const big = new Array(400001).join('x'); localStorage.setItem('koa_big', big); a.push(localStorage.getItem('koa_big').length); return a; }"); print('raw calls ->', raw)
        ok(raw[:3] == ['{"xp":1}', None, None] and raw[3] in (None, '{}') and raw[4] == 400000, 'raw storage calls are redirected, and the real sync notes are never seen'); ok(same(await spy.evaluate(REAL)), 'raw writes and removals in the preview changed nothing real')
        ok(not any('koa_big' in k for k in await spy.evaluate(MINE)), 'a very large value is not written to the device at all')
        await pv.evaluate("() => localStorage.clear()"); ok(same(await spy.evaluate(REAL)), 'clearing storage in the preview changed nothing real'); ok(await pv.evaluate("() => localStorage.getItem('koa_save_v1')") is None, 'after a clear the preview is empty')
        await pv.close()

        # 6. a new preview build starts again from the real save
        time.sleep(1.1); build(site); pv = await game(DIR); st = await pv.evaluate("() => ({ xp: window.__koa.save.xp, songs: window.__koa.mySongs.length })"); print('new build ->', st)
        ok(st == {'xp': 4321, 'songs': 2}, 'a new preview build starts from the real save again'); await pv.close(); ok(same(await spy.evaluate(REAL)), 'a new preview build changed nothing real')

        # 6b. a browser where the wall cannot be put up, or does not hold: the preview must refuse to start
        for how, script in (('storage calls locked', "Object.defineProperty(Storage.prototype, 'setItem', { value: Storage.prototype.setItem, writable: false, configurable: false });"), ('wall bypassed', "(() => { const real = Storage.prototype.setItem; Object.defineProperty(Storage.prototype, 'setItem', { get() { return real; }, set() {}, configurable: true }); })();")):
            bp = await ctx.new_page(); berr = []; bp.on('pageerror', lambda e: berr.append(str(e)[:200])); await bp.add_init_script(script); await bp.goto(base + DIR); await bp.wait_for_timeout(1500)
            st = await bp.evaluate("() => ({ game: typeof window.__koa, blocked: window.KOA_PREVIEW_BLOCKED || '', text: document.body.innerText.slice(0, 60), start: !!document.getElementById('btnStart') })"); print(how, '->', st, berr[:1])
            ok(st['game'] == 'undefined' and st['blocked'] and not st['start'] and 'preview not started' in st['text'].lower(), 'the preview refuses to start when ' + how); await bp.close()
            ok(same(await spy.evaluate(REAL)), 'and nothing real changed (' + how + ')')
        # 7. the real game afterwards: same progress, same songs, cloud save still set up
        ok(not hub, 'nothing reached GitHub during the whole preview visit: ' + str(hub))
        live = await game('/'); st = await live.evaluate("() => ({ xp: window.__koa.save.xp, songs: window.__koa.mySongs.length, cloud: window.__koa.cloud && window.__koa.cloud.repo, mark: !!document.getElementById('koaPreviewMark'), pv: !!window.KOA_PREVIEW })"); print('real game afterwards ->', st)
        ok(st == {'xp': 4321, 'songs': 2, 'cloud': 'me/koa-save', 'mark': False, 'pv': False}, 'the real game is exactly as it was, with no preview mark')
        await b.close()
    srv.shutdown(); shutil.rmtree(site, ignore_errors=True)
    errs2 = [e for e in errs if 'switched off' not in e]
    print('failed checks:', fails); print('errors', errs2)
    sys.exit(1 if fails or errs2 else 0)
asyncio.run(main())
