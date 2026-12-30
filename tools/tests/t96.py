# Listen sounds like the piece (30 Dec 2026): loud and soft, the pedal and changes of speed reach the sound; a file read
# by the old reader is named, and bringing it in again keeps its scores and hands; one press serves two hands on one key.
import asyncio, os
from playwright.async_api import async_playwright
BUNDLE = 'file://' + os.environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')
def note(p, l, st, extra=''):
    return f'<note>{extra}<pitch><step>{p[0]}</step><octave>{p[1]}</octave></pitch><duration>{l}</duration><staff>{st}</staff></note>'
def dyn(m): return f'<direction><direction-type><dynamics><{m}/></dynamics></direction-type></direction>'
def bar(i, pre, r, l):
    a = '<attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time><staves>2</staves></attributes>' if i == 0 else ''
    return f'<measure number="{i+1}">{a}{pre}' + ''.join(note(x, 1, 1) for x in r) + '<backup><duration>4</duration></backup>' + note(l, 4, 2) + '</measure>'
R = [['C5','D5','E5','F5'], ['G5','F5','E5','D5'], ['E5','G5','C6','G5'], ['C5','E5','G5','C6']]; L = ['C3','G3','C3','C3']
PRE = ['<sound tempo="240"/>' + dyn('p'), '', '<sound tempo="120"/>' + dyn('ff'), '']
XML = '<score-partwise><work><work-title>Made up</work-title></work><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1">' + ''.join(bar(i, PRE[i % 4], R[i % 4], L[i % 4]) for i in range(4)) + '</part></score-partwise>'
FILE = {'name': 'made-up.musicxml', 'mimeType': 'text/xml', 'buffer': XML.encode()}
async def main():
    fails = []; errs = []
    def ok(c, m):
        print(('ok   ' if c else 'FAIL ') + m)
        if not c: fails.append(m)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        cx = await b.new_context(viewport={'width': 1112, 'height': 834}); pg = await cx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(BUNDLE); await pg.click('#btnArcade'); await pg.wait_for_timeout(1500)
        await pg.set_input_files('#impFile', FILE); await pg.wait_for_selector('#impScr.on'); await pg.click('#impSave'); await pg.wait_for_selector('#arcade.on')
        ok(await pg.locator('#mineOld').count() == 0, 'a file read today needs no second reading')
        r = await pg.evaluate("""async () => { const s = ARC.find((x) => x.mine), got = [], old = tone; tone = (m, v, d, x, at) => { got.push([m, v, d, performance.now() / 1000 + at]); return old(m, v, d, x, at); };
            startArcade(s.id, 3, true); if (game.hold) document.getElementById('hcGo').click(); const N = game.notes.slice(); while (game && !game.done) await new Promise((r) => setTimeout(r, 50)); tone = old;
            return { tm: s.levels[2].tm, tempo: s.levels[2].tempo, n: N.length, got, starts: N.map((n) => n.start) }; }""")
        g = sorted(r['got'], key=lambda x: (x[3], x[0])); print(r['tm'], r['tempo'], len(g))
        rh = [x for x in g if x[0] >= 72]; gaps = [rh[i + 1][3] - rh[i][3] for i in range(len(rh) - 1)]
        ok(len(rh) == 16 and all(abs(x - .25) < .03 for x in gaps[:7]) and all(abs(x - .5) < .03 for x in gaps[8:]), 'the speed changes in the middle, as written: gaps ' + ' '.join(f'{x:.2f}' for x in gaps))
        ok(max(x[1] for x in rh[:8]) < .55 < .8 < min(x[1] for x in rh[8:]), 'soft at the start, loud after')
        ok(max(x[2] for x in rh) > .9, 'with the pedal down a note rings past its written length')
        await pg.wait_for_timeout(900)
        # the same song as an older version of the game stored it, with a hand he corrected, then the file again
        r = await pg.evaluate("""() => { const P = mySongs[0]; delete P.rv; delete P.tm; P.tempo = 240; P.n[0][3] = 1 - P.n[0][3]; window.__h = P.n.map((n) => n[3]).join(''); arcSave().songs[P.id] = { 0: { stars: 4, score: 9 } }; myStore(); myLoad(); renderArcade(); return document.getElementById('mineOld').textContent; }""")
        ok('Made Up' in r or 'Made up' in r, 'a song read by the old version is named')
        await pg.set_input_files('#impFile', FILE); await pg.wait_for_timeout(1200)
        r = await pg.evaluate("() => { const P = mySongs[0]; return { n: mySongs.length, tm: (P.tm || []).length, tempo: P.tempo, hands: P.n.map((n) => n[3]).join('') === window.__h, stars: arcSave().songs[P.id][0].stars, old: !!document.getElementById('mineOld') }; }")
        print(r); ok(r['n'] == 1 and r['tm'] > 0 and r['hands'] and r['stars'] == 4 and not r['old'], 'brought in again: one song, new timing, his hands and stars kept')
        # both hands on one key at one moment
        r = await pg.evaluate("""() => { startArcade('frere', 3, false); if (game.hold) document.getElementById('hcGo').click(); const N = game.notes, a = N.find((n) => N.some((x) => x !== n && x.pitch === n.pitch && x.start === n.start)); if (!a) return null;
            game.beat = a.start; game.last = performance.now(); game.onPress(a.pitch, performance.now(), 'midi'); return N.filter((x) => x.pitch === a.pitch && x.start === a.start).map((x) => x.state); }""")
        ok(r and len(r) == 2 and all(r), f'both hands on one key: one press counts for both {r}')
        await b.close()
    print('errors', errs); print('failed checks:', fails)
if __name__ == "__main__":
    asyncio.run(main())
