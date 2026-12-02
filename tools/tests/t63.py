import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=__import__('os').environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width':1112,'height':834}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('file://' + __import__('os').environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')); await pg.click('#btnStart'); await pg.wait_for_selector('#map.on')
        await pg.evaluate("() => { const k = window.__koa; k.save.xp = 3500; return k.openHub('map', 'shop'); }")
        print('buyable songs:', await pg.evaluate("() => [...document.querySelectorAll('[data-buy^=song-]')].map(b => b.dataset.buy + (b.disabled ? ' (not enough XP)' : '')).join(', ')"))
        th = await pg.evaluate("() => window.__koa.save.arcade && window.__koa.save.arcade.theme"); await pg.click('[data-buy="song-interstellar"]'); await pg.wait_for_timeout(300)
        print('after buying Interstellar: wallet', await pg.evaluate("() => window.__koa.wallet()"), '| owned', await pg.evaluate("() => JSON.stringify(window.__koa.save.owned)"), '| theme unchanged:', th == await pg.evaluate("() => window.__koa.save.arcade && window.__koa.save.arcade.theme"), '| card says:', await pg.evaluate("() => [...document.querySelectorAll('#hubBody .hItem')].find(c => c.textContent.includes('Interstellar')).textContent.slice(-60)"))
        await pg.screenshot(path='/tmp/shop.png', full_page=True); print('errors', errs); await b.close()
asyncio.run(main())
