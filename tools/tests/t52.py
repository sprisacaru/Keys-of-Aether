import asyncio
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=__import__('os').environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width':1400,'height':740}, has_touch=True); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:200])); pg.on('console', lambda m: errs.append('console: ' + m.text[:160]) if 'engraving' in m.text else None)
        await pg.goto('file://' + __import__('os').environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')); await pg.click('#btnStart'); await pg.wait_for_selector('#map.on'); await pg.evaluate("() => { window.__koa.save.sheet = true; }")
        ids = await pg.evaluate("() => window.KOA_ARCADE.songs.map(s => s.id)"); shots = []
        # rhythm audit: how much of each Expert chart the engraver has to approximate
        print(await pg.evaluate('''() => window.KOA_ARCADE.songs.map(s => { const L = s.levels[2], qf = 4 / s.timeSig[1], bar = s.timeSig[0]; let odd = 0, cross = 0; const ok = [4,3,2,1.5,1,.75,.5,.375,.25,.125]; const byHand = {}; for (const n of L.notes) (byHand[n.hand] = byHand[n.hand] || []).push(n);
          for (const h in byHand) { const ns = byHand[h].slice().sort((a, b) => a.start - b.start); const on = [...new Set(ns.map(n => Math.round(n.start * 48)))].map(x => x / 48); for (let i = 0; i < on.length; i++) { const t = on[i], a1 = (Math.floor(t / bar + 1e-6) + 1) * bar, nx = i + 1 < on.length ? on[i + 1] : a1, q = (Math.min(nx, a1) - t) * qf; let r = q; for (const v of ok) while (r >= v - 1e-3) r -= v; if (r > .02 || q < .12) odd++; } for (const n of ns) if (n.start + n.len - (Math.floor(n.start / bar + 1e-6) + 1) * bar >= .2 / qf) cross++; }
          return s.id + ': ' + L.notes.length + ' notes, ' + odd + ' odd rhythms, ' + cross + ' held over a barline'; }).join('\\n')'''))
        for sid in ids:
            await pg.evaluate(f"() => window.__koa.startArcade('{sid}', 3, true)"); await pg.wait_for_timeout(250)
            await pg.evaluate("() => { const g = window.__koa.game; g.beat = g.bar * 2.02; }"); await pg.wait_for_timeout(350)
            f = f'/tmp/S_{sid}.png'; await pg.screenshot(path=f, clip={'x':0,'y':96,'width':1400,'height':178}); shots.append((sid, f)); print(sid, 'engraved', await pg.evaluate("() => window.__koa.engraved")); await pg.click('#btnQuit')
        sheet = Image.new('RGB', (1400, 200 * len(shots)), (5, 3, 12)); d = ImageDraw.Draw(sheet)
        for i, (sid, f) in enumerate(shots): sheet.paste(Image.open(f).convert('RGB'), (0, i * 200 + 20)); d.text((6, i * 200 + 4), sid, fill=(255, 210, 74))
        sheet.save('/tmp/S_all.png'); print('errors', errs); await b.close()
asyncio.run(main())
