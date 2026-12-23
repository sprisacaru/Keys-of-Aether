# By heart, played start to finish by a bot in the real page: the ideas, less and less help, hearing then playing, the
# joins, starting anywhere, a distraction, getting lost, the performance with nothing on the screen, the report, and
# coming back days later (the saved dates are moved back; the clock is not touched).
# KOA_ONLY=learn|drills|perform runs one part (each under a minute or two); without it, all three.
import asyncio, os
from playwright.async_api import async_playwright
BUNDLE = 'file://' + os.environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')
SETUP = r'''() => {
  window.__koaProbe = true;
  /* plays whatever the run asks for; wrong: how many wrong keys first */
  window.__bot = (wrong = 0) => new Promise((done) => {
    const G = game; let w = wrong; G.spb = 0.05;
    const t = setInterval(() => {
      if (game !== G || G.done) { clearInterval(t); done(); return; }
      if (!G.hr || G.hr.hear || G.paused) return;
      if (w > 0 && G.hr.i === 2) { w--; press(85, .5, 'touch'); release(85); return; }
      const e = G.hr.ev[G.hr.i]; if (e) e.filter((n) => !n.state).forEach((n) => { press(n.pitch, .6, 'touch'); release(n.pitch); });
    }, 45);
  });
  /* a whole performance at three times the speed, in real time. o.skip: beats left out, o.stop: [beat, seconds] */
  window.__perf = (o = {}) => new Promise((done) => {
    const N = hv.st.notes.filter((n) => !(o.skip && n.start >= o.skip[0] && n.start < o.skip[1])), T = performance.now() + 200; let i = 0;
    const t = setInterval(() => {
      const ms = (n) => T + n.start * 500 / 3 + (o.stop && n.start >= o.stop[0] ? o.stop[1] * 1000 : 0);
      while (i < N.length && ms(N[i]) <= performance.now()) { press(N[i].pitch, .6, 'touch'); release(N[i].pitch); i++; }
      if (i >= N.length) { clearInterval(t); done(); }
    }, 10);
  });
  /* everything about the piece happened n days earlier */
  window.__ago = (n) => {
    const r = save.heart.ode, mv = (t) => t - n * 864e5, o = {};
    for (const d in r.days) o[dayOf(mv(r.days[d]))] = mv(r.days[d]); r.days = o;
    const q = {}; for (const t in r.runs) q[mv(+t)] = r.runs[t]; r.runs = q;
    for (const k in r.best) r.best[k] = mv(r.best[k]);
    persist();
  };
}'''
ONLY = os.environ.get('KOA_ONLY', '')
async def main():
    fails = []; errs = []
    def ok(c, m):
        print(('ok   ' if c else 'FAIL ') + m)
        if not c: fails.append(m)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 1112, 'height': 834}, has_touch=True); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        E = pg.evaluate
        await pg.goto(BUNDLE); await pg.wait_for_selector('#btnHeart'); await pg.wait_for_timeout(500); await E(SETUP); await pg.click('#btnHeart')
        LEARNED = "() => { const r = heartPut('ode'), t = Date.now(); hv.st.parts.forEach((p, i) => { r.p[p.id] = { lv: p.ladder.length, b: 4, t }; (p.ideas || []).forEach((x, k) => (r.x['seen:' + p.id + ':' + k] = t)); if (i) r.x['join:' + hv.st.parts[i - 1].id + '-' + p.id] = t; }); heartTouch('ode'); hv.help = null; renderHeart(''); }"
        if ONLY in ('', 'learn'): await learn(pg, E, ok)
        if ONLY != 'learn': await E(LEARNED)
        if ONLY in ('', 'drills'): await follow(pg, E, ok, ['start', 'dist', 'lost'], 'Hands together')
        if ONLY in ('', 'perform'): await perform(pg, E, ok)
        await b.close()
    print('errors', errs); print('failed checks:', fails + errs)
async def learn(pg, E, ok):
        ok(await pg.is_visible('#hpGo') and await E("() => hv.next.k") == 'idea', 'the door opens on one clear next step: an idea')
        await pg.click('#hpGo'); await pg.click('[data-hans="0"]')
        ok('question' in await pg.text_content('.hA'), 'a wrong answer gets an explanation, not a buzzer')
        await pg.click('#hpGot'); await pg.wait_for_selector('#play.on'); await pg.wait_for_timeout(900)
        s = await E("() => ({ n: game._probe.notes.length, lit: Object.keys(game._probe.next) })")
        ok(s['n'] > 0 and s['lit'] == ['64'], 'Full: falling notes, and the first key lit (%s)' % s)
        await pg.click('#hpHud [data-hhelp="1"]'); await pg.wait_for_timeout(200); s = await E("() => ({ n: game._probe.notes.length, lit: Object.keys(game._probe.next) })")
        ok(s['n'] == 0 and s['lit'] == ['64'], 'Keys: no falling notes, the key still lit (%s)' % s)
        await pg.click('#hpHud [data-hhelp="3"]'); await pg.wait_for_timeout(200); s = await E("() => ({ n: game._probe.notes.length, lit: Object.keys(game._probe.next) })")
        ok(s['n'] == 0 and not s['lit'], 'None: nothing (%s)' % s)
        await E("() => { save.sheet = true; }"); await pg.wait_for_timeout(200)
        ok(await E("() => layout().staffH") == 0, 'with sheet music switched on, it is still hidden while he plays from memory'); await E("() => { save.sheet = false; }")
        await E("() => { press(70,.5,'touch'); release(70); press(70,.5,'touch'); release(70); }"); await pg.wait_for_timeout(200)
        ok(await E("() => Object.keys(game._probe.next).join()") == '64' and 'next' in await pg.text_content('#hpMsg'), 'two wrong keys: the next one lights up, and he carries on from there')
        await pg.evaluate("() => __bot()"); await pg.wait_for_selector('#heart.on')
        ok(await E("() => save.heart.ode.p.a1.lv") == 1, 'asking for all the help once counts as that step')
        await follow(pg, E, ok, ['step', 'idea', 'join'], None)
async def follow(pg, E, ok, need, state):
        # follow the recommendation; the learning part stops at the exercises, the drills part at the performance
        kinds = []; heard = 0; lost = None
        for i in range(60):
            k = await E("() => hv.next.k"); kinds.append(k)
            if k == 'perf' or (not state and k == 'start'): break
            await pg.click('#hpGo')
            if k == 'idea': await pg.click('#hpGot')
            if k == 'dist':
                for q in range(3): await pg.click('[data-hquiz="0"]'); await pg.click('#hpQuizNext')
                await pg.click('#hpQuizGo')
            await pg.wait_for_selector('#play.on'); await pg.wait_for_timeout(60)
            if await E("() => !!(game && game.hr && game.hr.hear)"):
                heard += 1
                if heard == 1: ok('Listen' in await pg.text_content('#hpMsg'), 'the game plays the phrase first'); await E("() => { press(64,.5,'touch'); release(64); }"); ok(await E("() => game.hr.i") == 0, 'and a key pressed while it plays does not count')
                else: await E("() => { heartSnd.stop(); game.hr.hear = false; }")
            await pg.evaluate("() => __bot()"); await pg.wait_for_selector('#heart.on')
            if k == 'lost': lost = await pg.text_content('.hNote')
        print('the way there:', ' '.join(kinds))
        ok(kinds[-1] == ('perf' if state else 'start') and all(x in kinds for x in need), 'the recommendations lead through: ' + ', '.join(need))
        if state: ok(lost and 'back in after' in lost, 'getting lost: %s' % lost)
        ok(await E("() => heartLevel('ode').now") == 1 and await pg.text_content('.hSt.now') == 'Hands together', 'every phrase played with both hands: Hands together')
async def perform(pg, E, ok):
        # a performance with a stop in it
        async def perf(o='{}'):
            await E("() => { hv.view = 'stage'; renderHeart(); }"); await pg.click('#hpBegin'); await pg.wait_for_timeout(150)
            bare = await E("() => ({ top: getComputedStyle(document.getElementById('playTop')).display, lit: Object.keys((game._probe||{}).next || {}).length, line: getComputedStyle(document.getElementById('landLine')).display })")
            await pg.evaluate("(o) => __perf(o)", __import__('json').loads(o)); await pg.wait_for_selector('#heart.on', timeout=8000); return bare
        s = await perf('{"stop": [34, 5.5]}')
        ok(s == {'top': 'none', 'lit': 0, 'line': 'none'}, 'the performance shows no panel, no lit key, no line (%s)' % s)
        ok('stopped in bar 9' in await pg.text_content('.hH') and await E("() => heartLevel('ode').now") == 1, 'a long stop: said where, and not By heart: %s' % await pg.text_content('.hH'))
        await perf(); ok(await pg.text_content('.hH') == 'By heart' and await E("() => heartLevel('ode').now") == 2, 'the whole piece in one go: By heart')
        await pg.screenshot(path='/tmp/t93-report.png'); await pg.click('#hpNextGo')
        ok('leave it alone until tomorrow' in await pg.text_content('.hH'), 'and then: %s' % await pg.text_content('.hH'))
        await pg.click('#hpBack'); ok('By heart' in await pg.text_content('#doorH'), 'the menu door says where he is')
        await E("() => __ago(8)"); await pg.reload(); await pg.wait_for_selector('#btnHeart'); await pg.wait_for_timeout(500); await E(SETUP)
        ok('Ready to test' in await pg.text_content('#doorH'), 'eight days on, the door says it is ready to test'); await pg.click('#btnHeart')
        ok('cold' in await pg.text_content('.hH'), 'the next step is a cold performance'); await perf()
        ok(await pg.text_content('.hH') == 'Kept' and await E("() => heartLevel('ode').now") == 3, 'eight days away and cold: Kept'); await pg.click('#hpNextGo')
        await E("() => __ago(25)"); await perf('{"skip": [32, 48]}')
        ok(await E("() => heartLevel('ode').now") == 1 and await E("() => heartLevel('ode').best") == 3 and await E("() => save.heart.ode.p.b.lv") == 7, 'later the detour is gone: back to Hands together, Kept stays on the record, and the detour gets a visit')
        await pg.click('#hpNextGo'); ok('stays on the record' in await pg.text_content('#hpBody') and 'detour' in await pg.text_content('#hpBody .rLab'), 'said kindly, with that phrase as the next step')
        # interruptions
        await E("() => { hv.view = 'stage'; renderHeart(); }"); await pg.click('#hpBegin'); n = await E("() => Object.keys(save.heart.ode.runs).length"); await E("() => { press(64,.5,'touch'); release(64); pauseGame('away'); }"); await pg.wait_for_timeout(200)
        ok('not judged' in await pg.text_content('.hNote') and await E("() => Object.keys(save.heart.ode.runs).length") == n, 'put away in the middle of a performance: nothing is recorded')
        await pg.click('[data-hseg="a2"]'); await pg.click('#hpPart'); await pg.wait_for_timeout(300); await pg.click('#btnPause'); await pg.click('#pzAgain'); await pg.wait_for_timeout(300)
        ok(await E("() => !!(game && game.hr && game.hr.i === 0)"), 'Pause, then Start again, starts the same phrase again'); await pg.click('#btnQuit'); ok(await pg.is_visible('#heart'), 'leaving a run comes back to By heart')
        ok(await E("() => ![...document.getElementById('play').classList].some((c) => ['heart','bare','nokeys'].includes(c))"), 'and leaves the play screen as it was')
        ok(await E("() => saveCheck(JSON.parse(localStorage.getItem('koa_save_v1')))") == '', 'the stored save is sound')
asyncio.run(main())
