import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=__import__('os').environ.get('KOA_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width':1112,'height':740}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        # imitate Safari before 14.1: no float reading on the analyser
        await pg.add_init_script("delete AnalyserNode.prototype.getFloatTimeDomainData;")
        await pg.goto('file://' + __import__('os').environ.get('KOA_BUNDLE', '/home/claude/koa-bundle/index.html')); await pg.click('#btnStart'); await pg.wait_for_selector('#map.on')
        await pg.click('#btnMic'); await pg.wait_for_timeout(2500); print('mic button:', await pg.inner_text('#btnMic'), '| float method present:', await pg.evaluate("() => 'getFloatTimeDomainData' in AnalyserNode.prototype")); print('errors', errs); await b.close()
asyncio.run(main())
