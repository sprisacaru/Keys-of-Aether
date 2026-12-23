# A save made by the live game before the redesign (tools/tests/fixtures/save-live-2026-12-02.json, built by
# make-live-save.py from real play) loads into this version with nothing lost or reset: every star, best score,
# Arcade record, warm-up day, unlock, shop item, theme, piano sound and the imported song, and the screens
# show the same counts. Then a run is played here and the save is checked again.
import asyncio, os, json, re
from playwright.async_api import async_playwright
BUNDLE = 'file://' + os.environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')
FIX = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fixtures', 'save-live-2026-12-02.json')))
SEEN = FIX['seen']; OLD = json.loads(FIX['storage']['koa_save_v1'])
def covers(new, old, path, bad):
    # every number is at least what it was, every flag still set, every word the same, nothing missing
    if isinstance(old, dict):
        if not isinstance(new, dict): bad.append(path + ' is gone'); return
        for k, v in old.items():
            if k in new: covers(new[k], v, path + '.' + k, bad)
            elif v not in (None, False, 0, '', [], {}): bad.append(path + '.' + k + ' is gone')
    elif isinstance(old, bool):
        if old and new is not True: bad.append(path + ' was lost')
    elif isinstance(old, (int, float)):
        # the day streak is the one number that may fall: a run on a later day than the saved one restarts it, as it should
        if (not isinstance(new, (int, float)) or new < old) and path != 'save.streak.count': bad.append('%s went down: %s -> %s' % (path, old, new))
    elif isinstance(old, list):
        if path.endswith('.ghost'): return  # the run raced next time; a better run replaces it
        if new != old: bad.append(path + ' changed')
    elif isinstance(old, str) and isinstance(new, str) and re.fullmatch(r'\d{4}-\d\d-\d\d', old) and re.fullmatch(r'\d{4}-\d\d-\d\d', new) and new >= old: return  # a date moving to today: the test may run on a later day than the saved one
    elif new != old and not (path == 'save.daily.d' or path.startswith('save.week')): bad.append('%s changed: %r -> %r' % (path, old, new))
async def main():
    fails = []; errs = []
    def ok(c, m):
        print(('ok   ' if c else 'FAIL ') + m)
        if not c: fails.append(m)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 1112, 'height': 834}, has_touch=True); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(BUNDLE); await pg.wait_for_selector('#btnStart')
        await pg.evaluate("(st) => { localStorage.clear(); for (const k in st) localStorage.setItem(k, st[k]); }", FIX['storage'])
        await pg.reload(); await pg.wait_for_selector('#btnStart'); await pg.wait_for_timeout(800)
        now = await pg.evaluate("""() => { const k = window.__koa, s = k.save, A = s.arcade; return { wallet: k.wallet(), xp: s.xp, arcadeXp: A.xp, theme: A.theme, sound: s.sound,
            journeyStops: Object.keys(s.lessons).filter(id => s.lessons[id].stars >= 1).length, arcadeStars: Object.values(A.songs).reduce((a, x) => a + Object.values(x).reduce((b, r) => b + (r.stars || 0), 0), 0),
            mySongs: k.mySongs.map(x => x.id), unlocked: k.arcade.filter(x => x.mine).map(x => !k.myLocked(x)) }; }""")
        # All of Me became free on 23 Dec 2026: the 3,000 XP this save paid for it is unspent again, once
        if json.loads(FIX['storage']['koa_save_v1']).get('owned', {}).get('song-allofme'): SEEN['wallet'] += 3000; print('All of Me was bought in this save: 3,000 XP comes back')
        for key in SEEN: ok(now[key] == SEEN[key], 'after loading, %s is %r (the live game had %r)' % (key, now[key], SEEN[key]))
        # the screens show it
        await pg.click('#btnStart'); await pg.wait_for_selector('#map.on'); await pg.wait_for_timeout(600)
        ok((await pg.text_content('#mapProgN')).strip() == str(SEEN['journeyStops']), 'the Journey map counts %s stops done' % SEEN['journeyStops'])
        ok(await pg.evaluate("() => document.querySelectorAll('#sceneWrap .mTown.done').length") == SEEN['journeyStops'], 'and lights that many towns')
        await pg.evaluate("() => window.__koa.renderArcade()"); await pg.wait_for_timeout(500)
        chip = await pg.text_content('#arcXp') if await pg.query_selector('#arcXp') else await pg.evaluate("() => document.querySelector('#arcade .chipX').textContent")
        ok(('%d ★' % SEEN['arcadeStars']) in chip and ('%s XP' % format(SEEN['wallet'], ',')) in chip, 'the Arcade chip shows the same stars and XP: ' + chip.strip())
        ok(await pg.evaluate("() => document.querySelectorAll('#arcList .mine').length") >= 1 and not await pg.query_selector('#arcList .mine [data-unlock]'), 'the imported song is on its card and still unlocked')
        ok(await pg.evaluate("() => { const b = document.querySelector('[data-theme=\"%s\"]'); return !!b && /\\bon\\b|gold/.test(b.className); }" % SEEN['theme']), 'the theme %s is shown as the one in use' % SEEN['theme'])
        await pg.evaluate("() => window.__koa.openHub('map', 'shop')"); await pg.wait_for_timeout(400)
        ok(await pg.evaluate("() => ['ice', 'snd-epiano', 'song-allofme'].every(id => !document.querySelector('[data-buy=\"' + id + '\"]'))"), 'the shop shows the three bought items as owned')
        # nothing in storage went down just by opening the screens
        bad = []; covers(json.loads(await pg.evaluate("() => localStorage.getItem('koa_save_v1')")), OLD, 'save', bad); ok(not bad, 'the stored save still holds everything: ' + '; '.join(bad[:6]))
        ok(await pg.evaluate("() => localStorage.getItem('koa_songs_v1')") == FIX['storage']['koa_songs_v1'], 'the imported song is stored byte for byte as before')
        # play a run in this version and check again
        await pg.evaluate("() => window.__koa.startArcade('saints', 0)")
        if await pg.evaluate("() => document.querySelector('#hcGo') && document.querySelector('#hcGo').offsetParent !== null"): await pg.click('#hcGo')
        await pg.evaluate('''() => new Promise(r => { const k = window.__koa; k.game.spb /= 2; const iv = setInterval(() => { const g = k.game; if (!g) { clearInterval(iv); r(); return; } for (const n of g.notes) if (!n.state && !n._p && g.beat >= n.start - 0.02) { n._p = 1; k.press(n.pitch, .7, 'midi'); setTimeout(() => k.release(n.pitch), 100); } }, 8); })''')
        await pg.wait_for_selector('#arcRes.on', timeout=120000); await pg.wait_for_timeout(500)
        bad = []; covers(json.loads(await pg.evaluate("() => localStorage.getItem('koa_save_v1')")), OLD, 'save', bad); ok(not bad, 'after a run played here, the save still holds everything: ' + '; '.join(bad[:6]))
        await b.close()
    print('failed checks:', fails); print('errors', errs)
asyncio.run(main())
