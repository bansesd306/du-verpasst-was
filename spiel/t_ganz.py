# Ein ganzes Spielerleben in EINEM Browser-Profil: Weg 1, Weg 2, Weg 3 … bis alle drei Enden da sind, dazwischen wird neu geladen.
# Danach: kommt „Nächster Freitag“, wird das Menü still, stimmen Fotos an der Wand, Fotowand und Zurück-Taste?
#   python3 t_ganz.py [--port 8765] [--aus ORDNER] [WEG …]      (Server auf spiel/dist)
import asyncio, os, sys
from playwright.async_api import async_playwright
a = sys.argv[1:]
def opt(n, d):
    if n in a: i = a.index(n); v = a[i + 1]; del a[i:i + 2]; return v
    return d
PORT = opt('--port', '8765'); AUS = opt('--aus', '/tmp/ganz'); os.makedirs(AUS, exist_ok=True); WEGE = a or ['A1_flow_zuhause', 'S4_spaet_umdrehen', 'C2_gluecklich']
sys.argv = ['x']; ns = {}; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 't_rueckfall.py')).read().split('async def lauf')[0].replace('Path(__file__)', f'Path({os.path.abspath(__file__)!r})'), ns); SZ = ns['SZ']
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        c = await b.new_context(viewport={'width': 833, 'height': 385}); s = await c.new_page(); f = []; s.on('pageerror', lambda e: f.append(str(e)))
        stand = "(()=>{const S=JSON.parse(localStorage.duverpasstwas_v1||'{}'); return {enden:S.enden, laeufe:S.laeufe, bilder:Object.keys(S.bilder||{}).length, wand:S.wand, still:!!S.still}})()"
        async def auf():
            await s.goto(f'http://localhost:{PORT}/index.html?vorspann=aus&probe=an'); await s.wait_for_timeout(900); await s.mouse.click(416, 300); await s.wait_for_timeout(3000)
        for n, w in enumerate(WEGE):
            await auf(); await s.screenshot(path=f'{AUS}/menue{n}.png')
            r = await ns['spiel'](s, SZ[w], ns['IMMER'].get(w, ())); await s.wait_for_timeout(500); print(w, 'ok' if r['ok'] else r['pfad'], await s.evaluate(stand), await s.evaluate("Spiel._debug.fehlerLog.slice(0,3)"), f, flush=True)
        await auf(); await s.wait_for_timeout(2500); await s.screenshot(path=f'{AUS}/menue{len(WEGE)}.png')
        print('Menü:', await s.evaluate("[...document.querySelectorAll('.zi-wand figure')].map(x=>x.className+' '+x.textContent.trim())"), await s.evaluate("(document.querySelector('#zimmer .nk')||{}).textContent"), f); await b.close()
asyncio.run(main())
