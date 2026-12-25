# Echtzeit-Mitschnitt: spielt einen Weg aus t8.py im normalen Tempo (liest wie ein Mensch, tippt weiter) und schreibt Pegel, Töne, Ereignisse
# und jede Sekunde ein kleines Bild mit. Auswertung: t_mitschnitt_aus.py.
#   [PROBE=an|kürzel,…] python3 t_mitschnitt.py WEG [--port 8765] [--aus /tmp/ms] [--start LABEL '{"typ":"party"}'] [--max SEK] [--bilder 1]
import asyncio, sys, json, os, random, time, pathlib
from playwright.async_api import async_playwright
H = pathlib.Path(__file__).parent; args = sys.argv[1:]
def opt(n, d, k=1):
    if n in args: i = args.index(n); v = args[i + 1:i + 1 + k]; del args[i:i + 1 + k]; return v[0] if k == 1 else v
    return d
PORT = opt('--port', '8765'); AUS = opt('--aus', '/tmp/ms'); START = opt('--start', None, 2); MAX = float(opt('--max', '2400')); BILDER = float(opt('--bilder', '1'))
UA_ANDROID = 'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36'   # GERAET=android: Sparmodus an (Ton/Bilder werden dort anders geladen, 24.12.)
GERAET = {'user_agent': UA_ANDROID} if os.environ.get('GERAET') == 'android' else {}
ns = {}; exec(open(H / 't8.py').read().split('async def spiel')[0], ns); SZ, VERBOTEN, stelle = ns['SZ'], ns['VERBOTEN'], ns['stelle']
async def main(weg):
    ziel = pathlib.Path(AUS) / weg; os.makedirs(ziel / 'b', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        c = await b.new_context(viewport={'width': 833, 'height': 385}, device_scale_factor=1, **GERAET); await c.add_init_script((H / 't_mitschnitt.js').read_text(encoding='utf-8'))
        pg = await c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(f'http://localhost:{PORT}/index.html' + (f"?probe={os.environ['PROBE']}&vorspann=aus" if os.environ.get('PROBE') else '')); await pg.wait_for_timeout(600); await pg.mouse.click(416, 190); await pg.wait_for_timeout(300)
        await pg.evaluate("document.querySelector('#z-menue .spielen').click()"); await pg.wait_for_timeout(1500)
        await pg.evaluate("a=>{ if(a) Spiel._debug.neustart(a[0], V=>Object.assign(V, JSON.parse(a[1]))); }", START)
        prefs = list(SZ.get(weg, [])); rnd = random.Random(7); t0 = time.time(); lb = 0; seit = None; nr = 0; schluss = 0
        while time.time() - t0 < MAX:
            st = await pg.evaluate("""()=>({t:Math.round(performance.now()-__M.t0), s:[...document.querySelectorAll('.schirm.an, #zimmer.an .schirm2.an')].map(x=>x.id), b:[...document.querySelectorAll('#wahl button')].map(x=>x.textContent), w:document.querySelector('#weiter').classList.contains('an'), n:(document.querySelector('#textbox').classList.contains('an')?document.querySelector('#text').textContent.length:0)})""")
            if time.time() - lb >= BILDER:
                lb = time.time()
                try: await pg.screenshot(path=str(ziel / 'b' / f"{st['t']:08d}.jpg"), type='jpeg', quality=45)
                except Exception as e: errs.append('bild ' + str(e)[:80])
            if 'z-s-abz' in st['s']:
                if not schluss: schluss = time.time()
                if time.time() - schluss > 9: break
            elif st['s']:
                seit = seit or time.time()
                if time.time() - seit > 2.5: await pg.evaluate("()=>{const s=document.querySelector('.schirm.an button.da, #zimmer.an .schirm2.an button, .schirm.an button'); if(s) s.click();}"); seit = None
            elif st['b']:
                seit = seit or time.time()
                if time.time() - seit > 2:
                    o = st['b']; i = stelle(prefs.pop(0), o) if prefs and stelle(prefs[0], o) is not None else None
                    if i is None: ok = [k for k, x in enumerate(o) if x not in VERBOTEN]; i = rnd.choice(ok) if ok else 0
                    await pg.evaluate(f"document.querySelectorAll('#wahl button')[{i}]?.click()"); seit = None
            elif st['w']:
                seit = seit or time.time()
                if time.time() - seit > .5 + st['n'] * .03: await pg.evaluate("Spiel._debug.tippen()"); seit = None
            else: seit = None
            await pg.wait_for_timeout(120)
        m = await pg.evaluate("__M"); m['errs'] = errs; m['flog'] = await pg.evaluate("Spiel._debug.fehlerLog"); m['pfad'] = await pg.evaluate("Spiel.pfad"); m['min'] = round((time.time() - t0) / 60, 1)
        json.dump(m, open(ziel / 'm.json', 'w'), ensure_ascii=False); print(weg, m['min'], 'min', ' → '.join(m['pfad']), 'Fehler', errs[:3], m['flog'][:3], 'Aussetzer', len(m['aussetzer']), flush=True); await b.close()
asyncio.run(main(args[0]))
