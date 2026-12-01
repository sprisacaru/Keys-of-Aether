import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=__import__('os').environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width':1112,'height':740}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('file://' + __import__('os').environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')); await pg.click('#btnStart'); await pg.wait_for_selector('#map.on')
        print(await pg.evaluate('''() => { const k = window.__koa, out = []; for (const id of Object.keys(k.lessons)) { const L = k.lessons[id], spb = 60 / L.tempo, A = k.feelPhrase(L, false), B = k.feelPhrase(L, true);
          const gap = P => { let g = 0, c = 0; for (let i = 0; i + 1 < P.length; i++) { const d = P[i + 1].at - P[i].at; if (d > .01 && P[i].x) { g += (d - P[i].dur) / d; c++; } } return c ? Math.round(100 * g / c) : 0; };
          const vr = P => Math.min(...P.map(e => e.vel)).toFixed(2) + '-' + Math.max(...P.map(e => e.vel)).toFixed(2);
          out.push(id.slice(3, 14).padEnd(12) + ' typed: silence between notes ' + gap(A) + '%, loudness ' + vr(A) + ' | sung: ' + gap(B) + '%, loudness ' + vr(B) + ', ends ' + (B[B.length - 1].at - A[A.length - 1].at).toFixed(2) + 's later'); } return out.join('\\n'); }'''))
        await pg.evaluate("() => { const k = window.__koa; k.save.shrines['ln-r1-02'] = true; k.openIntro('r1-02-steps'); }"); await pg.click('#feelA'); await pg.wait_for_timeout(1500); await pg.click('#feelA'); await pg.click('#feelB'); await pg.wait_for_timeout(1500); await pg.click('#feelB'); bad = await pg.evaluate('''() => { const k = window.__koa, out = []; for (const id of Object.keys(k.lessons)) { const L = k.lessons[id], A = k.feelPhrase(L, false), B = k.feelPhrase(L, true), vr = P => Math.max(...P.map(e => e.vel)) - Math.min(...P.map(e => e.vel)), short = P => P.filter(e => e.x).reduce((s, e) => s + e.dur, 0) / Math.max(1, P.filter(e => e.x).length); if (vr(A) > .01 || vr(B) < .4 || short(B) < short(A) * 1.8 || B[B.length - 1].at - A[A.length - 1].at < .3) out.push(id); } return out; }'''); print('BEHAVIOUR: stops where the two Feel players are too alike:', bad or 'none'); print('errors', errs); await b.close()
asyncio.run(main())
