# Verschluckte Fehler finden: alles, was in try/catch oder .catch() landet und deshalb nie gemeldet wird. Spielt Wege aus t8.py im Schnelllauf,
# der Debugger hält bei jeder Ausnahme kurz an, schreibt Ort und Meldung mit und macht sofort weiter.
#   python3 t_verschluckt.py [--port 8765] [GERAET=android] A2_flow_handyweg C2_gluecklich …
import asyncio, sys, os, pathlib, collections
from playwright.async_api import async_playwright
H = pathlib.Path(__file__).parent; args = sys.argv[1:]; PORT = '8765'
if '--port' in args: i = args.index('--port'); PORT = args[i + 1]; del args[i:i + 2]
UA = {'user_agent': 'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36'} if os.environ.get('GERAET') == 'android' else {}
ns = {}; exec(open(H / 't8.py').read().split('async def lauf')[0], ns); Z = collections.Counter()
async def einer(b, weg):
    c = await b.new_context(viewport={'width': 833, 'height': 385}, **UA); pg = await c.new_page(); cd = await c.new_cdp_session(pg)
    def halt(e):
        if e['reason'] in ('exception', 'promiseRejection'):
            f = e['callFrames'][0] if e['callFrames'] else {}; l = f.get('location', {}); d = e.get('data', {})
            Z[(str(d.get('description', d.get('value', '')))[:110].split('\n')[0], f.get('functionName', ''), ' < '.join(x['functionName'] or '·' for x in e['callFrames'][1:4]), l.get('lineNumber', 0) + 1, 'gefangen' if not d.get('uncaught') else 'OFFEN')] += 1
        asyncio.ensure_future(cd.send('Debugger.resume'))
    cd.on('Debugger.paused', halt); await cd.send('Debugger.enable'); await cd.send('Debugger.setPauseOnExceptions', {'state': 'all'})
    await pg.goto(f'http://localhost:{PORT}/index.html'); await pg.wait_for_timeout(600); await pg.mouse.click(416, 190); await pg.wait_for_timeout(300)
    await pg.evaluate("document.querySelector('#z-menue .spielen').click()"); await pg.wait_for_timeout(1200)
    r = await ns['spiel'](pg, weg, ns['SZ'][weg]); print(weg, r.get('pfad'), flush=True)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        await asyncio.gather(*[einer(b, w) for w in args or ['C2_gluecklich']])
        for (d, f, k, z, u), n in Z.most_common(40): print(f'{n}× {u} Zeile {z} {f}() < {k}: {d}')
        print('Ausnahmen gesamt:', sum(Z.values())); await b.close()
asyncio.run(main())
