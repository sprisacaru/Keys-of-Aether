# The play screen's two hard rules, checked mechanically.
# 1. Every falling note sits exactly over its key: same centre, never wider than the key, and no lane lines
#    (no long vertical strokes in the field). Sampled on several songs and rungs while a bot plays.
# 2. The real piano is the input: no wording about a mouse or a computer keyboard anywhere in the game's text.
import asyncio, os, re, sys, glob
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BAD = re.compile(r"\b(click (here|the button|to (start|play|continue|open|browse|begin|select))|click on (the|a|this|your) (button|link|icon|card|song|key)|double[- ]click|right[- ]click|mouse|cursor(?!\s*:)|press (the )?space|space ?bar|press (the )?(esc|enter|return)\b|\besc(ape)? (key|to)|keyboard shortcut|hot ?key|arrow keys?|computer keyboard|qwerty|type (the|a) (letter|key))", re.I)  # "click" alone is the metronome's sound and is fine
async def main():
    fails = []; errs = []
    def ok(c, m):
        print(('ok   ' if c else 'FAIL ') + m)
        if not c: fails.append(m)
    # wording: every hand-written file that can put text on screen
    hits = []
    for f in ['index.html'] + sorted(glob.glob(os.path.join(ROOT, 'js', '*.js'))) + sorted(glob.glob(os.path.join(ROOT, 'learn', '*.js'))) + [os.path.join(ROOT, 'import', 'koa-import.js')]:
        p = f if os.path.isabs(f) else os.path.join(ROOT, f)
        for i, line in enumerate(open(p, encoding='utf-8').read().split('\n')):
            if p.endswith('index.html') and ('<script' in line[:10] or line.lstrip().startswith(('window.', 'document.', 'if (', 'for (', 'var '))): continue
            for m in BAD.finditer(line): hits.append('%s:%d  %s' % (os.path.relpath(p, ROOT), i + 1, line[max(0, m.start() - 40):m.end() + 30].strip()))
    for h in hits[:12]: print('   ', h)
    ok(not hits, 'no wording about a mouse or a computer keyboard (%d found)' % len(hits))
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
        for vp in ({'width':1112,'height':834}, {'width':390,'height':844}):
            pg = await b.new_page(viewport=vp, has_touch=True); pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
            await pg.add_init_script('window.__koaProbe = true'); await pg.goto('file://' + os.environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')); await pg.click('#btnArcade'); await pg.wait_for_selector('#arcade.on')
            for song, rung in (('moon', 3), ('clair', 3), ('ode', 0), ('elise', 4), ('entertainer', 3)):
                r = await pg.evaluate('''([s, d]) => new Promise(res => { const k = window.__koa; window.__koaCard = 0; k.startArcade(s, d); const out = { n: 0, worst: 0, wide: 0, frames: 0, kinds: {} }; const t0 = performance.now(); const iv = setInterval(() => { const g = k.game; if (!g || performance.now() - t0 > 6000) { clearInterval(iv); const sheet = !!(g && g._probe); if (g) document.getElementById('btnQuit').click(); res(Object.assign(out, { probe: sheet })); return; }
                    for (const n of g.notes) if (!n.state && !n._p && g.beat >= n.start - 0.02) { n._p = 1; k.press(n.pitch, .7, 'midi'); setTimeout(() => k.release(n.pitch), 120); }
                    const P = g._probe; if (!P) return; out.frames++; for (const q of P.notes) { if (q.p === 'any') continue; const black = [1, 3, 6, 8, 10].includes(q.p % 12), kw = black ? P.bw : P.ww; out.n++; out.worst = Math.max(out.worst, Math.abs(q.x - P.keyX(q.p))); if (q.w > kw + 0.01) out.wide++; out.kinds[black ? 'black' : 'white'] = 1; } }, 30); })''', [song, rung])
                print(vp['width'], song, rung, r)
                ok(r['probe'] and r['n'] > 20 and r['worst'] < 0.01 and r['wide'] == 0, '%s rung %d at %dpx: %d note positions, all centred on their keys and no wider than them' % (song, rung, vp['width'], r['n']))
            # the tilted keyboard: its drawn shape matches the maths the touch mapping uses, its top edge is level with the landing line, and a touch on any key plays that key
            await pg.evaluate("() => { window.__koaCard = 0; window.__koa.startArcade('moon', 4); }"); await pg.wait_for_timeout(300)
            # the field shakes for a third of a second after a run ends (juice); measure the still layout, not the shake
            await pg.evaluate("() => document.getElementById('cv').classList.remove('shake')"); await pg.wait_for_timeout(50)
            geo = await pg.evaluate("""() => { const k = window.__koa, lay = k.layout(), wrap = document.getElementById('kbWrap').getBoundingClientRect(), tilt = document.getElementById('kbTilt').getBoundingClientRect(), cv = document.getElementById('cv').getBoundingClientRect(), bl = k.kbScreen(lay, 0, lay.KH), br = k.kbScreen(lay, lay.W, lay.KH); return { topGap: Math.abs(wrap.top - cv.bottom), tiltTop: Math.abs(tilt.top - wrap.top), left: Math.abs(tilt.left - (wrap.left + bl.x)), right: Math.abs(tilt.right - (wrap.left + br.x)), bottom: Math.abs(tilt.bottom - (wrap.top + bl.y)), topW: Math.abs(wrap.width - lay.W) }; }""")
            ok(max(geo.values()) < 1.0, 'tilted keyboard at %dpx: top edge on the landing line, and its shape agrees with the touch maths to within a pixel %s' % (vp['width'], {k: round(v, 2) for k, v in geo.items()}))
            await pg.click('#btnQuit'); await pg.evaluate("() => { window.__koaCard = 0; window.__koa.startArcade('moon', 4); }"); await pg.wait_for_timeout(200)
            taps = await pg.evaluate("""async () => { const k = window.__koa, g = k.game, lay = k.layout(), el = document.getElementById('kbWrap'), r = el.getBoundingClientRect(); let wrong = 0, n = 0; const seen = []; const orig = g.onPress; g.onPress = (m) => { seen.push(m); };
                for (let m = g.lo; m <= g.hi; m++) { const black = [1, 3, 6, 8, 10].includes(m % 12); for (const fy of black ? [0.1, 0.5] : [0.75, 0.95]) { const local = { x: lay.keyX(m), y: black ? lay.KH * 0.6 * fy : lay.seenY * fy }, s = k.kbScreen(lay, local.x, local.y); if (s.y >= lay.kbH - 1 || s.x < 1 || s.x > lay.W - 1) continue; seen.length = 0; const o = { clientX: r.left + s.x, clientY: r.top + s.y, pointerId: 7, bubbles: true }; el.dispatchEvent(new PointerEvent('pointerdown', o)); el.dispatchEvent(new PointerEvent('pointerup', o)); n++; if (seen[0] !== m) wrong++; } }
                g.onPress = orig; return [n, wrong]; }""")
            ok(taps[0] > 40 and taps[1] == 0, 'touching the tilted keys at %dpx: %d touches, %d landed on the wrong key' % (vp['width'], taps[0], taps[1])); await pg.click('#btnQuit')
            # no lane lines: scan the field for long vertical runs of one bright colour that are not notes (an empty field, before the first note arrives)
            await pg.evaluate("() => { window.__koaCard = 0; window.__koa.startArcade('ode', 0); }"); await pg.wait_for_timeout(250)
            lanes = await pg.evaluate('''() => { const c = document.getElementById('cv'), x = c.getContext('2d'), g = window.__koa.game, P = g._probe, d = c.width / c.clientWidth, h = Math.min(c.height, Math.floor(P.hitY * d)) - 24, img = x.getImageData(0, 0, c.width, h).data; let cols = 0; for (let px = 0; px < c.width; px += 2) { let run = 0, best = 0; for (let py = 0; py < h; py += 2) { const a = img[(py * c.width + px) * 4 + 3]; if (a > 12) { run++; best = Math.max(best, run); } else run = 0; } if (best * 2 > h * 0.6) cols++; } return cols; }''')
            ok(lanes == 0, 'no lane lines in an empty field at %dpx (%d long vertical strokes)' % (vp['width'], lanes)); await pg.close()
        await b.close()
    print('failed checks:', fails); print('errors', errs)
asyncio.run(main())
