# Zwischenstand prüfen (24.12.): Weg schnell spielen, an jedem Kapitelanfang (HALTEPUNKTE in engine.js) die Seite neu laden, „Weiter: …“ antippen,
# Variablen, Chats, Meldungen und Weg vergleichen und bis zum Abzeichen-Bildschirm weiterspielen.
#   python3 t_weiter.py WEG [PORT] [NUR_LABEL]
import asyncio, sys, json, random, pathlib, time
from playwright.async_api import async_playwright
WEG = sys.argv[1] if len(sys.argv) > 1 else 'B1_bleiben_senden'; PORT = sys.argv[2] if len(sys.argv) > 2 else '8765'; NUR = sys.argv[3] if len(sys.argv) > 3 else ''
H = pathlib.Path(__file__).parent; ns = {}; exec(open(H / 't8.py').read().split('async def spiel')[0], ns); SZ, VERBOTEN, stelle = ns['SZ'], ns['VERBOTEN'], ns['stelle']
async def start(pg, knopf):
    await pg.goto(f'http://localhost:{PORT}/index.html'); await pg.wait_for_timeout(500); await pg.mouse.click(416, 190); await pg.wait_for_timeout(500)
    sicht = await pg.evaluate("()=>{const w=document.querySelector('#z-menue .weiter'); return getComputedStyle(w).display!=='none' ? w.querySelector('.mt').textContent : ''}")
    await pg.evaluate(f"document.querySelector('#z-menue .{knopf}').click()"); return sicht
async def spiele(pg, prefs, fertig, nur='', sek=240):
    rnd = random.Random(7); t = time.time()
    while time.time() - t < sek:
        st = await pg.evaluate("()=>({s:[...document.querySelectorAll('.schirm.an, #zimmer.an .schirm2.an')].map(x=>x.id), b:[...document.querySelectorAll('#wahl button')].map(x=>x.textContent), stand:(JSON.parse(localStorage.getItem('duverpasstwas_v1')||'{}').stand||{}).label||''})")
        if st['stand'] and st['stand'] not in fertig and (not nur or st['stand'] == nur): return st['stand']
        if 'z-s-abz' in st['s']: return 'ende'
        if st['s']: await pg.evaluate("()=>{const s=document.querySelector('.schirm.an button.da, #zimmer.an .schirm2.an button, .schirm.an button'); if(s) s.click();}")
        elif st['b']:
            o = st['b']; i = stelle(prefs.pop(0), o) if prefs and stelle(prefs[0], o) is not None else None
            if i is None: ok = [k for k, x in enumerate(o) if x not in VERBOTEN]; i = rnd.choice(ok) if ok else 0
            await pg.evaluate(f"document.querySelectorAll('#wahl button')[{i}]?.click()")
        else: await pg.evaluate("Spiel._debug.tippen()")
        await pg.wait_for_timeout(60)
    return 'zeit'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        c = await b.new_context(viewport={'width': 833, 'height': 385}); pg = await c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await c.add_init_script("setTimeout(()=>{try{Spiel._debug.setSchnell(true)}catch(e){}},400)")
        print('erster Start, Knopf:', repr(await start(pg, 'spielen'))); prefs = list(SZ[WEG]); gut = True
        fertig = set(); r = ''
        while r != 'ende':
            r = await spiele(pg, prefs, fertig, NUR)
            if r in ('ende', 'zeit'): break
            l = r; fertig.add(l)
            alt = json.loads(await pg.evaluate("()=>JSON.stringify(JSON.parse(localStorage.getItem('duverpasstwas_v1')).stand)"))
            knopf = await start(pg, 'weiter')
            await pg.wait_for_function("()=>!document.querySelector('#zimmer.an')", timeout=8000)
            s2 = json.loads(await pg.evaluate("()=>JSON.stringify(JSON.parse(localStorage.getItem('duverpasstwas_v1')).stand)"))
            unt = [k for k in ('label', 'V', 'pfad', 'verlauf', 'abzNeu', 'handy', 'blick') if json.dumps(alt[k], sort_keys=True) != json.dumps(s2[k], sort_keys=True)]
            gut &= not unt; print(l, repr(knopf), 'Stand gleich' if not unt else f'UNTERSCHIED {unt}', f"{len(alt['handy']['chats'])} Chats, {len(json.dumps(alt))//1000} KB", flush=True)
        st = await pg.evaluate("()=>JSON.parse(localStorage.getItem('duverpasstwas_v1'))")
        print('Schluss:', r, 'Enden', st['enden'], 'Stand gelöscht:', 'stand' not in st, 'Fehler:', errs, await pg.evaluate("Spiel._debug.fehlerLog"), '→', 'BESTANDEN' if gut and r == 'ende' and 'stand' not in st and not errs else 'NICHT BESTANDEN'); await b.close()
asyncio.run(main())
