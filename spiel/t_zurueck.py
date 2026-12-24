"""Zurück-Taste (PROBE zurueck) in jeder Lage: Menü, Unterseite, Szene, Handy, Verlauf. Braucht Server auf PORT (1. Angabe)."""
import asyncio, sys
from playwright.async_api import async_playwright
U='http://localhost:'+(sys.argv[1] if len(sys.argv)>1 else '8765')+'/index.html?probe=an'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox','--mute-audio','--override-use-software-gl-for-tests','--enable-gpu','--ignore-gpu-blocklist'])
        c=await b.new_context(viewport={'width':833,'height':385},has_touch=True,is_mobile=True,device_scale_factor=1); g=await c.new_page(); err=[]; g.on('pageerror',lambda e:err.append(str(e)))
        async def frisch(): await g.goto('data:text/html,vorher'); await g.goto(U); await g.wait_for_timeout(1500)
        async def zurueck():
            await g.evaluate("setTimeout(()=>history.back(),10)"); await g.wait_for_timeout(700)
            return 'raus' if g.url.startswith('data') else await g.evaluate("JSON.stringify([history.length,!!(history.state&&history.state.dvw),(document.querySelector('#zurueckhinweis.an')||{}).textContent||'',Handy.offen,Handy.app])")
        await frisch(); await g.mouse.click(400,200); await g.wait_for_timeout(1500); print('Menü:', await zurueck())
        await frisch(); await g.mouse.click(400,200); await g.wait_for_timeout(1500)
        await g.evaluate("Rahmen.hinterZeigen&&Rahmen.hinterZeigen()"); await g.wait_for_timeout(900); await g.mouse.click(420,30); await g.wait_for_timeout(300)
        print('Unterseite offen:', await g.evaluate("Rahmen.zurueck(true)"), '→', await zurueck(), await g.evaluate("Rahmen.zurueck(true)")); print('Menü danach:', await zurueck())
        await frisch(); await g.evaluate("Spiel._debug.neustart('S2',null,true)" if False else "Spiel._debug.neustart(Object.keys(Spiel.labels).find(l=>l==='PROLOG')||'PROLOG',null,true)"); await g.wait_for_timeout(3000); await g.touchscreen.tap(400,330); await g.wait_for_timeout(400)
        print('Szene, 1. Zurück:', await zurueck()); print('gleich noch mal:', await zurueck())
        await frisch(); await g.evaluate("Spiel._debug.neustart('L4B_FENSTER',null,true)"); await g.wait_for_timeout(6000); await g.touchscreen.tap(400,330); await g.wait_for_timeout(500)
        k=await g.evaluate("(()=>{const r=document.querySelector('#handyknopf').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,getComputedStyle(document.querySelector('#handyknopf')).visibility]})()"); print(k)
        await g.touchscreen.tap(k[0],k[1]); await g.wait_for_timeout(900); print('Handy:', await g.evaluate("[Handy.offen,Handy.app]"))
        await g.evaluate("Handy.liste()"); await g.wait_for_timeout(500); await g.evaluate("Handy.lesen(document.querySelector('.l-zeile').dataset.n)"); await g.wait_for_timeout(600)
        for i in range(4): print('  Zurück', i+1, await zurueck())
        await g.wait_for_timeout(4200); print('Puffer wieder da:', await g.evaluate("!!(history.state&&history.state.dvw)")) if not g.url.startswith('data') else None
        if g.url.startswith('data'): await frisch(); await g.evaluate("Spiel._debug.neustart('L4B_FENSTER',null,true)"); await g.wait_for_timeout(5000); await g.touchscreen.tap(400,330); await g.wait_for_timeout(300)
        await g.evaluate("document.querySelector('#verlaufknopf').click()"); await g.wait_for_timeout(400); print('Verlauf:', await zurueck(), await g.evaluate("document.querySelector('#verlauf').classList.contains('an')"))
        print('Warten nach Hinweis:', await zurueck()); await g.wait_for_timeout(4200); print('  Puffer:', await g.evaluate("[!!(history.state&&history.state.dvw), !!document.querySelector('#zurueckhinweis.an')]"))
        print('Fehler', err); await b.close()
asyncio.run(main())
