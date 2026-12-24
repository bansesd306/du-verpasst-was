#!/usr/bin/env python3
# Gelesenes vorspulen (Probe): alles gilt als bekannt, dann das ganze Spiel mit ▶▶ und zufälligen Entscheidungen.
#   python3 t_spulen.py [--port 8820] [SAAT …]      prüft: hält bei jeder Entscheidung, läuft danach weiter, kommt ans Ende, keine Fehler, Ton danach wieder normal
import asyncio, random, sys, time
from playwright.async_api import async_playwright
a = sys.argv[1:]; PORT = 8820
if '--port' in a: i = a.index('--port'); PORT = int(a[i + 1]); del a[i:i + 2]
async def eins(b, saat):
    rnd = random.Random(saat); c = await b.new_context(viewport={'width': 833, 'height': 385}); g = await c.new_page(); err = []; g.on('pageerror', lambda e: err.append(str(e)))
    await g.goto(f'http://localhost:{PORT}/index.html?probe=an'); await g.wait_for_timeout(500); await g.mouse.click(380, 110); await g.wait_for_timeout(300)
    await g.evaluate("Ton.init(); Spiel._debug.spulKennen('PROLOG', 'ENDE'); Spiel._debug.neustart('PROLOG', null, true)")
    t0 = time.time(); n = 0; druck = 0; still = 0; alt = None; fern = 0
    while time.time() - t0 < 170:
        z = await g.evaluate("({an: Spiel._debug.spul.an, w: [...document.querySelectorAll('#wahl button')].map(b => b.textContent), knopf: document.querySelector('#spulknopf').classList.contains('da'), nr: Spiel._debug.zeile, ende: document.querySelector('#zimmer').classList.contains('an'), pfad: document.querySelector('#text').textContent})")
        if z['ende']: break
        if z['w']:
            if z['an']: err.append('spult trotz Entscheidung')
            ok = [i for i, x in enumerate(z['w']) if 'Gute Nacht sagen' not in x and 'heiraten' not in x] or [len(z['w']) - 1]; i = rnd.choice(ok)
            if 'Gute Nacht sagen.' in z['w']: i = z['w'].index('Lynn, willst du mich heiraten?') if 'Lynn, willst du mich heiraten?' in z['w'] else 1
            await g.evaluate(f"(b => b && b.click())(document.querySelectorAll('#wahl button')[{i}])"); n += 1
        elif not z['an'] and z['knopf']: await g.evaluate("document.querySelector('#spulknopf').click()"); druck += 1
        elif not z['an'] and still > 15: await g.evaluate('Spiel._debug.tippen()')
        if fern % 80 == 0: print(f'  {saat}: {time.time() - t0:.0f} s', z['an'], z['knopf'], n, z['pfad'][:40], flush=True)
        fern += 1; s = (z['pfad'], z['an'], n); still = still + 1 if s == alt else 0; alt = s
        if still > 450: err.append(f'hängt bei „{z["pfad"][:50]}“ an={z["an"]}'); break
        await g.wait_for_timeout(100)
    d = await g.evaluate("[document.querySelector('#buehne').classList.contains('spult'), Spiel._debug.fehlerLog.slice(0, 3)]")
    print(f'Saat {saat}: {time.time() - t0:.0f} s, {n} Entscheidungen, {druck}-mal gedrückt, Ende {"erreicht" if z["ende"] else "NICHT erreicht"}, spult danach noch: {d[0]}, Fehler {err + d[1]}', flush=True); await c.close()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        await asyncio.gather(*[eins(b, int(s)) for s in (a or ['1', '2'])]); await b.close()
asyncio.run(main())
