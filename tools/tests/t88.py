# Lesson pictures (23 Dec 2026): on a page with something to picture, the right side shows it in place of a still
# keyboard. Every picture a lesson names exists and draws in every view; its notes light as they are heard; the
# keyboard stays wherever a page asks for keys; staff notes light with their demo. Lesson 5 has no bare page.
import asyncio, os
from playwright.async_api import async_playwright
BUNDLE = 'file://' + os.environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')
async def main():
    fails = []; errs = []
    def ok(c, m):
        print(('ok   ' if c else 'FAIL ') + m)
        if not c: fails.append(m)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await (await b.new_context(viewport={'width': 1112, 'height': 760})).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(BUNDLE); await pg.wait_for_selector('#btnStart'); await pg.click('#btnStart'); await pg.wait_for_timeout(500)
        r = await pg.evaluate("""() => { const bad = [], kb = [], shown = (id) => getComputedStyle(document.getElementById(id)).display !== 'none'; let n = 0;
            for (const S of SHRINES) { openShrine(S.id); S.pages.forEach((p, i) => { shrine.step = i; renderShrine();
              if (!!p.pic !== shown('shPic')) bad.push(S.id + ' ' + (i + 1) + ' picture');
              if ((p.do || p.hl || !p.pic) && !shown('skb')) kb.push(S.id + ' ' + (i + 1));
              if (p.pic) { const V = [...document.querySelectorAll('#shDemo .picV')]; (V.length ? V : [null]).forEach((v) => { if (v) v.click(); n++; const g = document.querySelector('#shPic svg'), B = g.getBBox(); if (/NaN|undefined/.test(g.outerHTML) || B.x < 0 || B.y < 0 || B.x + B.width > PW || B.y + B.height > PH) bad.push(p.pic + ' ' + (v ? v.textContent : '') + ' ' + [B.x, B.y, B.width, B.height].map(Math.round)); }); } }); }
            openShrine('ln-r1-05'); shrine.quiz = true; renderShrine(); const q = shown('skb') && !shown('shPic');
            const bare = SHRINES.find((s) => s.id === 'ln-r1-05').pages.filter((p) => !p.pic && !p.staff).length; return { bad, kb, n, q, bare }; }""")
        ok(not r['bad'] and r['n'] >= 8, 'every picture draws inside its frame, %d views: %s' % (r['n'], r['bad'])); ok(not r['kb'] and r['q'], 'the keyboard stays where keys are needed, and in the check: %s' % r['kb']); ok(r['bare'] == 0, 'lesson 5 has no page without a picture or a staff')
        lit = """async ([step, label, n]) => { openShrine('ln-r1-05'); shrine.step = step; renderShrine(); const S = new Set(); [...document.querySelectorAll('#shDemo button')].find((b) => b.textContent.includes(label)).click();
            const t = performance.now(); while (performance.now() - t < 5000 && S.size < n) { document.querySelectorAll('.pN.lit').forEach((e) => S.add(e.dataset.i)); await new Promise(requestAnimationFrame); } return [...S].join(''); }"""
        a = await pg.evaluate(lit, [0, 'Hear the tune', 5]); s = await pg.evaluate(lit, [1, 'Hear the shape', 9])
        ok(a == '01234' and s == '012345678', 'notes light in order, on the picture and on the staff: %s %s' % (a, s))
        await b.close()
    print('errors', errs); print('failed checks:', fails)
asyncio.run(main())
