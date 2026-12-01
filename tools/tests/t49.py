import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=__import__('os').environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width':1112,'height':740}, has_touch=True); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('console: ' + m.text[:200]) if 'engraving' in m.text else None)
        await pg.goto('file://' + __import__('os').environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')); await pg.click('#btnStart'); await pg.wait_for_selector('#map.on'); await pg.evaluate("() => { window.__koa.save.sheet = true; }")
        ADV = '''(until) => new Promise(r => { const k = window.__koa; const iv = setInterval(() => { const g = k.game; if (!g) { clearInterval(iv); r('ended'); return; } for (const n of g.notes) if (!n.state && !n._p && g.beat >= n.start - 0.02) { n._p = 1; if (n.start % 3 < 2.5) { const p = n.pitch === 'any' ? 60 : n.pitch; k.press(p, .7, 'midi'); setTimeout(() => k.release(p), 90); } } if (g.beat > until) { clearInterval(iv); r('ok ' + k.engraved); } }, 8); })'''
        import json
        async def shot(name, start, until):
            await pg.evaluate(start); print(name, await pg.evaluate(ADV, until)); await pg.screenshot(path=f'/tmp/V_{name}.png', clip={'x':0,'y':40,'width':1112,'height':260}); await pg.click('#btnQuit')
        await shot('heroic', "() => { window.__koa.openIntro('r1-08-heroic-ode'); document.getElementById('btnPerform').click(); }", 6)
        await shot('elise', "() => window.__koa.startArcade('elise', 3)", 14)
        await shot('clair', "() => window.__koa.startArcade('clair', 3)", 20)
        await shot('entertainer', "() => window.__koa.startArcade('entertainer', 3)", 12)
        # every song and stop: does engraving survive the whole piece without falling back?
        res = await pg.evaluate('''async () => { const k = window.__koa, out = []; const ids = (window.KOA_ARCADE.songs).map(s => ['a', s.id]).concat(Object.keys(k.lessons).map(id => ['j', id]));
          for (const [t, id] of ids) { if (t === 'a') k.startArcade(id, 3, true); else { k.openIntro(id); document.getElementById('btnListen').click(); } await new Promise(r => setTimeout(r, 150)); const g = k.game; let bad = ''; try { const nb = Math.ceil(g.end / g.bar); for (let b = 0; b <= nb; b++) k.scBar(g, b); } catch (e) { bad = ' FAIL ' + e.message; } out.push(id + (k.engraved ? '' : ' (fallback)') + bad); document.getElementById('btnQuit').click(); await new Promise(r => setTimeout(r, 60)); } return out.join(' | '); }''')
        print(res); print('errors', errs); await b.close()
asyncio.run(main())
