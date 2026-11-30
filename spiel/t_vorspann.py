# Vorspann testen (Hinweis → Laden → Fertig → Homescreen) + Bildschirmfotos. Server: cd dist && python3 -m http.server 8765
import asyncio, sys
from playwright.async_api import async_playwright
PORT = sys.argv[1] if len(sys.argv) > 1 else '8765'; AUS = sys.argv[2] if len(sys.argv) > 2 else '/tmp/vorspann'
import os; os.makedirs(AUS, exist_ok=True)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 844, 'height': 390}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); fehler = []
        pg.on('pageerror', lambda e: fehler.append(str(e)))
        await pg.goto(f'http://localhost:{PORT}/index.html?vorspann=an'); await pg.wait_for_timeout(1800)
        await pg.screenshot(path=f'{AUS}/1_hinweis.png')
        spielt = lambda: pg.evaluate("[...document.querySelectorAll('audio')].some(a=>!a.paused)")
        print('Musik vor Tipp:', await spielt(), '| Zimmer sichtbar:', await pg.evaluate("document.getElementById('zimmer').classList.contains('an')"))
        await pg.tap('.vs-ok'); await pg.wait_for_timeout(350)
        await pg.screenshot(path=f'{AUS}/2_laden.png')
        print('Musik beim Laden:', await spielt())
        await pg.wait_for_function("document.getElementById('vorspann').classList.contains('bereit')", timeout=120000)
        await pg.screenshot(path=f'{AUS}/3_fertig.png')
        print('Zimmer vor Los:', await pg.evaluate("document.getElementById('zimmer').classList.contains('an')"))
        await pg.tap('.vs-los'); await pg.wait_for_timeout(2500)
        await pg.screenshot(path=f'{AUS}/4_homescreen.png')
        print('Zimmer nach Los:', await pg.evaluate("document.getElementById('zimmer').classList.contains('an')"), '| Fehler:', fehler)
        await b.close()
asyncio.run(main())
