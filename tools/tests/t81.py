# World 1's final boss (3 Dec 2026): two stops made from his All of Me file (right hand, then both hands), filled
# on the device from eight bars of the file; no notes for them in the repo. Ode to Joy is now the mini-boss.
# The stand-in for his file is a public-domain built-in chart (When the Saints) packed as his file for the
# All of Me slot: none of his files is used.
import asyncio, os, json
from playwright.async_api import async_playwright
BUNDLE = 'file://' + os.environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')
BOT = """() => new Promise(r => { const k = window.__koa; const iv = setInterval(() => { const g = k.game; if (!g) { clearInterval(iv); r(); return; } g.notes.forEach((n) => { if (!n.state && !n._p && g.beat >= n.start - 0.02) { n._p = 1; const q = n.pitch; k.press(q, .7, 'midi'); setTimeout(() => k.release(q), 80); } }); }, 6); })"""
async def main():
    fails = []; errs = []
    def ok(c, m):
        print(('ok   ' if c else 'FAIL ') + m)
        if not c: fails.append(m)
    for f in ['r1-14-aom-rh', 'r1-15-final-aom']:
        ok(json.load(open('lessons/%s.json' % f))['notes'] == [], f + ': no notes in the repo')
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 1112, 'height': 834}, has_touch=True); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(BUNDLE); await pg.wait_for_selector('#btnStart'); await pg.evaluate("() => localStorage.clear()"); await pg.reload(); await pg.wait_for_selector('#btnStart'); await pg.click('#btnStart'); await pg.wait_for_timeout(600)
        await pg.evaluate("() => renderMap()"); await pg.wait_for_timeout(300)
        o = await pg.evaluate("() => order()")
        ok(o[-2:] == ['r1-14-aom-rh', 'r1-15-final-aom'] and len(o) == 15, 'World 1 ends with the two All of Me stops')
        ok(await pg.text_content('#mapRegLab') == 'World 1 of 7', 'the map says World 1 of 7')
        nf = await pg.evaluate("() => ({ open: unlocked('r1-14-aom-rh'), intro: lessons['r1-14-aom-rh'].intro })")
        ok(not nf['open'] and 'Bring in your All of Me file' in nf['intro'], 'without his file the stops are shut and say why')
        ok(await pg.evaluate("() => stopTag(lessons['r1-07-boss-ode']) === ' · mini-boss' && stopTag(lessons['r1-15-final-aom']) === ' · final boss'"), 'Ode to Joy is the mini-boss; All of Me the final boss')
        await pg.evaluate("""() => { const s = ARC.find((x) => x.id === 'saints'), N = s.levels[2].notes.filter((n) => typeof n.pitch === 'number');
            const P = { id: 'my-aom-test', slot: 'song-allofme', title: 'Stand-in', ver: '', timeSig: s.timeSig, key: 'G', tempo: s.levels[2].tempo, bars: Math.ceil(Math.max(...N.map((n) => n.start + n.len)) / s.timeSig[0]), src: { file: 'x.mid', fmt: 'MIDI' }, at: 1, m: 1, sing: false,
              n: N.map((n) => [n.pitch, n.start + 4 * s.timeSig[0], n.len, n.hand === 'R' ? 1 : 0, 60, -1]), g: [], ly: [], pd: [] };
            localStorage.setItem('koa_songs_v1', JSON.stringify([P])); }""")
        await pg.reload(); await pg.wait_for_selector("#btnStart"); await pg.click("#btnStart"); await pg.wait_for_timeout(600)
        st = await pg.evaluate("""() => { const A = lessons['r1-14-aom-rh'], B = lessons['r1-15-final-aom'], bar = A.timeSig[0];
            return { an: A.notes.length, ah: [...new Set(A.notes.map((n) => n.hand))], bh: [...new Set(B.notes.map((n) => n.hand))], end: Math.max(...B.notes.map((n) => n.start + n.len)) / bar, first: Math.min(...B.notes.map((n) => n.start)), intro: A.intro, th: A.theory.map((t) => t.q), key: A.key }; }""")
        ok(st['an'] > 5 and st['ah'] == ['R'] and sorted(st['bh']) == ['L', 'R'], 'right hand stop has only the right hand; the final boss both: %s' % {k: st[k] for k in ['an', 'ah', 'bh']})
        ok(st['end'] <= 16 and st['first'] < 1, 'sixteen bars, starting at the first bar with notes (empty bars before it skipped): ends at bar %.2f' % st['end'])
        ok('Bars 5 to 20' in st['intro'] and st['key'] == 'G', 'the notes say which bars of his file: %s' % st['intro'])
        ok(st['th'][:2] == ['Key of G', 'Where your right hand sits'], 'Learn notes worked out from the file: %s' % st['th'])
        ok(await pg.evaluate("() => !unlocked('r1-14-aom-rh') && !unlocked('r1-15-final-aom')"), 'with the file, still shut until he gets there')
        # clear the core stops (not the optional heroic or Für Elise ones) and the right-hand stop
        await pg.evaluate("""() => { const s = window.__koa.save; order().forEach((id) => { const L = lessons[id]; if (!L.heroic && !(L.advanced && !L.fromSong) && !L.final) s.lessons[id] = { stars: 2, best: 90 }; }); renderMap(); }""")
        ok(await pg.evaluate("() => frontier()") == 'r1-15-final-aom', 'the current stop skips the optional ones and leads to the final boss')
        ok(await pg.evaluate("() => unlocked('r1-15-final-aom')"), 'the final boss opens when every core stop is cleared (Für Elise and heroic are optional)')
        await pg.evaluate("() => openIntro('r1-15-final-aom')"); await pg.wait_for_timeout(300)
        it = await pg.evaluate("() => ({ n: document.getElementById('inStopN').textContent, t: document.getElementById('inTitle').textContent, th: document.getElementById('inTheory').textContent })")
        ok('final boss' in it['n'] and it['t'] == 'All of Me' and 'Key of G' in it['th'], 'the stop page: %s' % {k: it[k][:60] for k in it})
        await pg.screenshot(path='/tmp/t81-stop.png')
        await pg.evaluate("() => { document.getElementById('btnPerform').click(); }"); await pg.wait_for_timeout(300)
        if await pg.evaluate("() => document.querySelector('#hcGo') && document.querySelector('#hcGo').offsetParent !== null"): await pg.click('#hcGo')
        ok(await pg.evaluate("() => !!(window.__koa.game && window.__koa.game.stakes)"), 'the final boss has three lives, like every boss')
        await pg.evaluate(BOT); await pg.wait_for_timeout(1500)
        res = await pg.evaluate("() => ({ head: document.getElementById('resHead').textContent, body: document.getElementById('resBody').textContent, stars: (window.__koa.save.lessons['r1-15-final-aom'] || {}).stars })")
        ok(res['head'] == 'World 1 clear!' and 'World 2 is next' in res['body'] and res['stars'] >= 1, 'beating it clears World 1: %s' % res['head'])
        await pg.screenshot(path='/tmp/t81-clear.png')
        await pg.evaluate("() => renderMap()"); await pg.wait_for_timeout(300)
        ok(await pg.text_content('#mapCurLab') == 'World 1 clear · World 2 is next', 'the map says so')
        await pg.screenshot(path='/tmp/t81-map.png')
        await b.close()
    print('errors', errs); print('failed checks:', fails)
asyncio.run(main())
