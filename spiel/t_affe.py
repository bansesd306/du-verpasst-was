# Affentest (24.12.): tippt wild durcheinander – Doppeltipps, Zurück, Verlauf auf/zu, Handy drehen, App-Wechsel, Tippen aufs Handy-Display,
# Vollbild, Tasten – und meldet JS-Fehler und Hänger. Startet an zufälligen Szenen.
#   python3 t_affe.py [PORT] [SEKUNDEN] [SAMEN …]        GERAET=android wie t_rueckfall.py; PROBE=an (oder kürzel,…): mit diesen Ideen, springt dann auch in die neuen Szenen und wischt
import asyncio, sys, os, random, time, json
from playwright.async_api import async_playwright
PORT = sys.argv[1] if len(sys.argv) > 1 else '8765'; SEK = float(sys.argv[2]) if len(sys.argv) > 2 else 60; SAMEN = [int(x) for x in sys.argv[3:]] or [1, 2, 3]
UA = {'user_agent': 'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36'} if os.environ.get('GERAET') == 'android' else {}
VERDECKT = "let __hid=false; Object.defineProperty(document,'hidden',{get:()=>__hid}); window.__verdecke=v=>{__hid=v; document.dispatchEvent(new Event('visibilitychange'));};"
NEU = [z[3:].strip() for z in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'story.txt')) if z.startswith(('== EPILOG_', '== PROBE_', '== ERGEBNIS', '== FREITAG_NEU')) and not z.startswith('== PROBE_LEER')]
async def affe(p, same):
    b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
    c = await b.new_context(viewport={'width': 833, 'height': 385}, **UA); await c.add_init_script(VERDECKT); pg = await c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.goto(f'http://localhost:{PORT}/index.html' + (f"?probe={os.environ['PROBE']}&vorspann=aus" if os.environ.get('PROBE') else '')); await pg.wait_for_timeout(500); await pg.mouse.click(416, 190); await pg.wait_for_timeout(300)
    await pg.evaluate("document.querySelector('#z-menue .spielen').click()"); await pg.wait_for_timeout(1300)
    r = random.Random(same); szenen = await pg.evaluate("Sprung.kapitel.flatMap(k=>k.abs.flatMap(a=>a.szenen)).filter(x=>x!=='PROBE_LEER')"); t0 = time.time(); taten = {}; letzte = []; pc = -1; seit = time.time(); haenger = []; sprung = 0; sz = 'Anfang'
    while time.time() - t0 < SEK:
        if time.time() - sprung > 27:
            sz = r.choice(szenen); neu = r.choice(NEU) if os.environ.get('PROBE') and r.random() < .4 else None
            if neu: sz = neu; await pg.evaluate(f"Spiel._debug.setSchnell({'true' if r.random() < .3 else 'false'}); Spiel._debug.neustart({json.dumps(neu)}, null, true)")
            else: await pg.evaluate(f"Spiel._debug.setSchnell({'true' if r.random() < .7 else 'false'}); Sprung.springen({json.dumps(sz)}, {json.dumps(r.choice(['Zuhause A', 'Zuhause B', 'Party', 'Lynn glücklich', 'Afterparty']))})"); sprung = seit = time.time(); pc = -1
        t = r.choices(['tipp', 'tipp3', 'knopf', 'zurueck', 'verlauf', 'drehen', 'verdeckt', 'handy', 'taste', 'irgendwo', 'wisch'], [30, 12, 22, 5, 4, 2, 2, 10, 5, 8, 6 if os.environ.get('PROBE') else 0])[0]; taten[t] = taten.get(t, 0) + 1; letzte = (letzte + [t])[-12:]
        try:
            if t == 'tipp': await pg.mouse.click(300, 330)
            elif t == 'tipp3': [await pg.mouse.click(300 + i, 330) for i in range(3)]
            elif t == 'knopf': await pg.evaluate(f"()=>{{const b=document.querySelectorAll('#wahl button, .schirm.an button, #zimmer.an .schirm2.an button'); if(b.length) b[{r.randrange(9)}%b.length].click();}}")
            elif t == 'zurueck': await pg.evaluate("document.querySelector('#zurueckknopf').click()")
            elif t == 'verlauf': await pg.evaluate("document.querySelector('#verlaufknopf').click()"); await pg.wait_for_timeout(150); await pg.evaluate("document.querySelector('#verlauf .zu')?.click()")
            elif t == 'drehen': await pg.set_viewport_size({'width': 385, 'height': 833}); await pg.wait_for_timeout(300); await pg.set_viewport_size({'width': 833, 'height': 385})
            elif t == 'verdeckt': await pg.evaluate("__verdecke(true)"); await pg.wait_for_timeout(300); await pg.evaluate("__verdecke(false)")
            elif t == 'handy': await pg.mouse.click(416 + r.randint(-70, 70), r.randint(40, 340))
            elif t == 'wisch': y = r.choice([1, 1, -1]); await pg.mouse.move(416, 190 - 90 * y); await pg.mouse.down(); await pg.mouse.move(416 + r.randint(-20, 20), 190 + 150 * y, steps=6); await pg.mouse.up()
            elif t == 'taste': await pg.keyboard.press(r.choice(['Space', 'Enter', 'ArrowRight', 'Escape', '1', '2']))
            else: await pg.mouse.click(r.randint(80, 750), r.randint(5, 380))
        except Exception as e: errs.append('Playwright ' + str(e)[:120])
        await pg.wait_for_timeout(r.choice([20, 60, 120, 250]))
        n = await pg.evaluate("Spiel.pc")
        if n != pc: pc = n; seit = time.time()
        elif time.time() - seit > 22:   # die erste Karte (Vorspann-Musik) steht allein schon 12 s, Mias Montage 17 s
            z = await pg.evaluate("()=>({z:(Spiel._debug.aktuell||{}).nr+1, menue:Rahmen.sichtbar, w:document.querySelectorAll('#wahl button').length, r:document.querySelector('#verlauf').classList.contains('an')})")
            if not z['menue']: haenger.append((sz, z, letzte)); 
            sprung = 0; seit = time.time()
    fl = await pg.evaluate("Spiel._debug.fehlerLog"); print(f'Samen {same}: {sum(taten.values())} Taten, Fehler {errs[:4]} {fl[:4]}, Hänger {haenger[:4]} →', 'OK' if not errs and not fl and not haenger else 'AUFFÄLLIG', flush=True); await b.close()
async def main():
    async with async_playwright() as p:
        for s in SAMEN: await affe(p, s)
asyncio.run(main())
