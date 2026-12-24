# Uhrzeiten in allen Chats (24.12.): spielt Wege schnell durch und prüft, ob in jedem Chat Tag und Uhrzeit nur vorwärts laufen.
#   python3 t_chats.py [--port 8765] [WEG …]      ohne Weg: alle aus t8.py (K=3 parallel)
import asyncio, sys, os, pathlib
from playwright.async_api import async_playwright
H = pathlib.Path(__file__).parent; args = sys.argv[1:]; PORT = '8765'
if '--port' in args: i = args.index('--port'); PORT = args[i + 1]; del args[i:i + 2]
ns = {}; exec(open(H / 't8.py', encoding='utf-8').read().split('async def lauf')[0], ns); SZ, spiel = ns['SZ'], ns['spiel']
rot = []
def pruefe(weg, h):
    n = 0
    for chat, ms in h['chats'].items():
        alt = None
        for m in ms:
            z = (m.get('zeit') or '').split(':')
            if len(z) != 2 or m.get('tagIdx') in (None, -30): continue   # -30 = altes Datum im Klartext
            t = (m['tagIdx'], int(z[0]) * 60 + int(z[1])); n += 1
            if alt and t < alt[0]: rot.append(f"{weg} · {chat}: {alt[1].get('zeit')} „{(alt[1].get('text') or alt[1].get('typ') or '')[:30]}“ → {m.get('zeit')} „{(m.get('text') or m.get('typ') or '')[:30]}“")
            alt = (t, m)
    return n
async def eins(b, weg, sem):
    async with sem:
        pg = await b.new_page(viewport={'width': 1280, 'height': 720}); await pg.goto(f'http://localhost:{PORT}/index.html'); await pg.wait_for_timeout(500); await pg.mouse.click(640, 360); await pg.wait_for_timeout(300)
        await pg.evaluate("document.querySelector('#z-menue .spielen').click()"); await pg.wait_for_timeout(1200)
        r = await spiel(pg, weg, SZ[weg]); n = pruefe(weg, await pg.evaluate("JSON.parse(JSON.stringify(Handy.sichern()))")); print(weg, '·', r.get('pfad'), '·', n, 'Nachrichten', flush=True); await pg.close()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required']); sem = asyncio.Semaphore(int(os.environ.get('K', '3')))
        await asyncio.gather(*[eins(b, w, sem) for w in (args or list(SZ))]); await b.close()
    for r in rot: print('ROT', r)
    print('Ergebnis:', 'ROT' if rot else 'GRÜN')
asyncio.run(main())
