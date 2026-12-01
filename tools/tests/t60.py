import asyncio, sys
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
OLD = '--old' in sys.argv
VPS = {'ipad-land': (1112, 834), 'ipad-port': (834, 1112), 'phone': (390, 844)}
async def run(name, w, h, p):
    b = await p.chromium.launch(executable_path=__import__('os').environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
    pg = await b.new_page(viewport={'width': w, 'height': h}, has_touch=True); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200])); pg.on('console', lambda m: errs.append('console: ' + m.text[:160]) if m.type == 'error' or 'engraving' in m.text else None)
    if OLD: await pg.add_init_script('''(() => { /* imitate Safari on iOS 12: remove what it does not have */ try { delete AnalyserNode.prototype.getFloatTimeDomainData; } catch (e) {} try { delete CanvasRenderingContext2D.prototype.roundRect; } catch (e) {} for (const [o, k] of [[String.prototype, 'replaceAll'], [String.prototype, 'matchAll'], [String.prototype, 'at'], [Array.prototype, 'at'], [Element.prototype, 'replaceChildren'], [Object, 'fromEntries'], [Promise, 'allSettled'], [Promise, 'any']]) { try { delete o[k]; } catch (e) {} } for (const k of ['PointerEvent', 'ResizeObserver', 'IntersectionObserver', 'structuredClone', 'queueMicrotask', 'AudioWorkletNode', 'BigInt64Array', 'OffscreenCanvas']) { try { delete window[k]; window[k] = undefined; } catch (e) {} } const gc = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, o) { return t === 'webgl2' ? null : gc.call(this, t, o); }; try { Object.defineProperty(navigator, 'clipboard', { value: undefined }); } catch (e) {} })()''')
    await pg.add_init_script('window.__koaCard = true'); await pg.goto('file://' + __import__('os').environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')); shots = []; notes = []
    async def snap(label):
        await pg.wait_for_timeout(350); f = f'/tmp/q_{name}_{len(shots)}.png'; await pg.screenshot(path=f); shots.append((label, f))
        ov = await pg.evaluate("() => { const s = document.querySelector('.screen.on'); return [document.documentElement.scrollWidth - window.innerWidth, s ? s.id : '?', [...(s ? s.querySelectorAll('button') : [])].filter(b => { const r = b.getBoundingClientRect(); return r.width > 0 && (r.right > window.innerWidth + 2 || r.left < -2); }).map(b => (b.id || b.textContent.trim().slice(0, 14))).slice(0, 4)]; }")
        if ov[0] > 2 or ov[2]: notes.append(f'{label}: overflow {ov[0]}px, off-screen buttons {ov[2]}')
    PLAY = '''(until) => new Promise(r => { const k = window.__koa; const iv = setInterval(() => { const g = k.game; if (!g) { clearInterval(iv); r(); return; } for (const n of g.notes) if (!n.state && !n._p && g.beat >= n.start - 0.02) { n._p = 1; const p = n.pitch === 'any' ? 60 : n.pitch; k.press(p, .7, 'midi'); setTimeout(() => k.release(p), 110); } if (until && g.beat > until) { clearInterval(iv); setTimeout(r, 60); } }, 8); })'''
    await snap('title'); await pg.click('#btnStart'); await pg.wait_for_selector('#map.on'); await pg.wait_for_timeout(1500); await snap('map')
    await pg.evaluate("() => window.__koa.openIntro('r1-01-landmarks')"); await snap('stop: learn'); await pg.click('#btnLearn'); await snap('lesson page')
    await pg.evaluate("() => { const k = window.__koa; k.save.shrines['ln-r1-01'] = true; k.openIntro('r1-01-landmarks'); }"); await snap('stop: feel'); await pg.click('#feelPA'); await pg.click('#feelNext'); await snap('stop: play')
    await pg.evaluate("() => document.getElementById('btnPerform').click()"); await snap('hand card'); await pg.click('#hcGo'); await pg.evaluate(PLAY, 9); await snap('journey play'); await pg.evaluate(PLAY, 0); await pg.wait_for_selector('#results.on', timeout=60000); await pg.wait_for_timeout(1200); await snap('journey results')
    await pg.wait_for_timeout(1500); st = await pg.evaluate("() => [...document.querySelectorAll('#resStars .starPop')].map(e => getComputedStyle(e).opacity)"); 
    if not st or any(float(x) < .99 for x in st): notes.append(f'BEHAVIOUR: result stars not visible {st}')
    hb = await pg.evaluate("() => getComputedStyle(document.getElementById('btnHear')).display"); 
    if hb == 'none': notes.append('BEHAVIOUR: no Hear it back button after a played run')
    await pg.evaluate("() => { window.__koa.openIntro('r1-07-boss-ode'); document.getElementById('btnPerform').click(); document.getElementById('hcGo').click(); }"); await pg.evaluate(PLAY, 6); await snap('boss play'); await pg.click('#btnQuit')
    await pg.evaluate("() => { const k = window.__koa; k.openIntro('r1-01-landmarks'); k.startTrial && 0; }"); await pg.evaluate("() => window.__koa.openHub('map', 'card')"); await snap('backstage: card')
    for t in ['shop', 'cards', 'gloss']: await pg.click(f'#hubTabs button[data-tab="{t}"]'); await snap('backstage: ' + t)
    await pg.evaluate("() => window.__koa.renderArcade()"); await snap('arcade list'); await pg.evaluate("() => window.__koa.startArcade('clair', 3)"); await pg.click('#hcGo'); await pg.evaluate(PLAY, 14); await snap('arcade play'); await pg.click('#btnSheet'); await pg.wait_for_timeout(300); await snap('arcade, sheet off'); await pg.click('#btnSheet'); await pg.click('#btnQuit')
    await pg.evaluate("() => window.__koa.startArcade('saints', 0)"); await pg.click('#hcGo'); await pg.evaluate(PLAY, 0); await pg.wait_for_selector('#arcRes.on', timeout=90000); await pg.wait_for_timeout(1500); await snap('arcade results')
    await pg.wait_for_timeout(1800); st = await pg.evaluate("() => [...document.querySelectorAll('#arStars .starPop')].map(e => getComputedStyle(e).opacity)")
    if not st or any(float(x) < .99 for x in st): notes.append(f'BEHAVIOUR: arcade stars not visible {st}')
    log = await pg.evaluate("() => localStorage.getItem('koa_errlog')"); 
    if log and log != '[]': notes.append('HEALTH LOG: ' + log[:300])
    tw = 360; th = int(tw * h / w); cols = 4 if w > h else 6; rows = (len(shots) + cols - 1) // cols; sheet = Image.new('RGB', (cols * (tw + 8), rows * (th + 26)), (12, 10, 24)); d = ImageDraw.Draw(sheet)
    for i, (lab, f) in enumerate(shots): x = (i % cols) * (tw + 8); y = (i // cols) * (th + 26); sheet.paste(Image.open(f).convert('RGB').resize((tw, th)), (x, y + 20)); d.text((x + 4, y + 4), lab, fill=(255, 210, 74))
    sheet.save(f'/tmp/Q_{name}.png'); print(name, len(shots), 'screens | layout notes:', notes or 'none', '| errors:', errs or 'none'); await b.close()
async def main():
    async with async_playwright() as p:
        for n in [a for a in sys.argv[1:] if a in VPS]: await run(n, *VPS[n], p)
asyncio.run(main())
