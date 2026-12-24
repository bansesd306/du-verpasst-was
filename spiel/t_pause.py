# App-Wechsel und Drehen (24.12.): springt in Szenen, spielt in Echtzeit und verdeckt das Spiel alle paar Sekunden (andere App / Hochformat).
# Solange man es nicht sieht, darf sich nichts ändern: Skriptstelle, Text, Bild, Chat, Eingabefeld, Film, Ton-Uhr.
#   python3 t_pause.py [PORT] [SEKUNDEN JE SZENE] [SZENE …]        GERAET=android wie t_rueckfall.py
import asyncio, sys, os, json, random, time
from playwright.async_api import async_playwright
PORT = sys.argv[1] if len(sys.argv) > 1 else '8765'; SEK = float(sys.argv[2]) if len(sys.argv) > 2 else 45
SZENEN = sys.argv[3:] or ['AUFBRUCH_GEHEN', 'TANZ_SHOW', 'L4_PAUL:Zuhause A', 'S4_LIVE_SENDEN:Zuhause A', 'ANRUF_RAN:Zuhause B', 'SO4_STORYS', 'HUB_HANDY', 'GM_START:Lynn glücklich', 'MO_MORGEN']
UA = {'user_agent': 'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36'} if os.environ.get('GERAET') == 'android' else {}
VOR = """let __hid=false; Object.defineProperty(document,'hidden',{get:()=>__hid}); window.__verdecke=v=>{__hid=v; document.dispatchEvent(new Event('visibilitychange'));};
const AC=window.AudioContext; window.AudioContext=class extends AC{constructor(...a){super(...a); window.__ctx=this;}};"""
STAND = """()=>({pc:Spiel.pc, text:(document.querySelector('#text')||{}).textContent, handy:document.querySelectorAll('.c-msgs > *').length, eingabe:(document.querySelector('.c-eingabe .txt')||{}).textContent,
 app:Handy.offen?Handy.app:'', bild:([...document.querySelectorAll('#welt .ebene.an img')].pop()||{src:''}).src.split('/').pop(), film:[...document.querySelectorAll('#welt .ebene.an video:not([autoplay])')].map(v=>+v.currentTime.toFixed(1)).pop()||0, ton:window.__ctx?+__ctx.currentTime.toFixed(1):0, ende:document.querySelectorAll('#zimmer .da, #zimmer .aus, #zimmer .weg').length, z:(Spiel._debug.aktuell||{}).nr+1})"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        rot = 0
        for sz in SZENEN:
            sz, _, typ = sz.partition(':'); c = await b.new_context(viewport={'width': 833, 'height': 385}, **UA); await c.add_init_script(VOR); pg = await c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            await pg.goto(f'http://localhost:{PORT}/index.html'); await pg.wait_for_timeout(500); await pg.mouse.click(416, 190); await pg.wait_for_timeout(300)
            await pg.evaluate("document.querySelector('#z-menue .spielen').click()"); await pg.wait_for_timeout(1300)
            await pg.evaluate(f"Sprung.springen({json.dumps(sz)}, {json.dumps(typ or 'Party')})"); r = random.Random(5); t0 = time.time(); n = 0; schlecht = []; zeilen = []
            while time.time() - t0 < SEK:
                for _ in range(r.randint(3, 9)):
                    await pg.evaluate("()=>{const w=document.querySelectorAll('#wahl button:not(.grau)'); if(w.length) w[0].click(); else Spiel._debug.tippen();}"); await pg.wait_for_timeout(r.choice([250, 400, 700]))
                art = r.choice(['app', 'hochkant']); n += 1
                if art == 'app': await pg.evaluate("__verdecke(true)")
                else: await pg.set_viewport_size({'width': 385, 'height': 833})
                await pg.wait_for_timeout(700); a = await pg.evaluate(STAND); await pg.wait_for_timeout(2600); e = await pg.evaluate(STAND); zeilen.append(a['z'])
                if a != e: schlecht.append((art, a['z'], {k: (str(a[k])[-60:], str(e[k])[-60:]) for k in a if a[k] != e[k]}))
                if art == 'app': await pg.evaluate("__verdecke(false)")
                else: await pg.set_viewport_size({'width': 833, 'height': 385})
            await pg.wait_for_timeout(800); rot += len(schlecht) + len(errs); print(sz, f'{n}× verdeckt, Zeilen {min(zeilen)}–{max(zeilen)}, Ton {await pg.evaluate("window.__ctx && __ctx.state")}, Fehler {errs[:3]}', 'OK' if not schlecht and not errs else 'ROT', flush=True)
            for s in schlecht[:8]: print('   ', s, flush=True)
            await c.close()
        print('Ergebnis:', 'GRÜN' if not rot else 'ROT')
asyncio.run(main())
