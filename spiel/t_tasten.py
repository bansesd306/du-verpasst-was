# Tastatur am Laptop: Knopf mit der Maus anklicken, dann Leertaste/Enter. Es darf nur der Text weitergehen, der Knopf darf nicht noch einmal auslösen.
#   python3 t_tasten.py [PORT]
import asyncio, sys
from playwright.async_api import async_playwright
PORT = sys.argv[1] if len(sys.argv) > 1 else '8765'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required']); g = await b.new_page(viewport={'width': 1280, 'height': 720}); errs = []; g.on('pageerror', lambda e: errs.append(str(e)))
        await g.goto(f'http://localhost:{PORT}/index.html'); await g.wait_for_timeout(500); await g.mouse.click(640, 360); await g.wait_for_timeout(300)
        await g.evaluate("document.querySelector('#z-menue .spielen').click()"); await g.wait_for_timeout(1200)
        await g.evaluate("Spiel._debug.neustart('L1', V=>{V.weg='A';V.typ='zuhause'})"); await g.wait_for_timeout(5000)
        S = """()=>({z:Spiel._debug.aktuell?Spiel._debug.aktuell.nr+1:0, voll:!!document.fullscreenElement, handy:!!document.querySelector('#handy.an'), pause:Spiel._debug.pausiert?Spiel._debug.pausiert():null, pos:document.querySelector('#rueck.an,#rueckblick.an,.rueck.an')?1:0, verlauf:[...document.querySelectorAll('#verlauf.an,.verlauf.an')].length, aktiv:(document.activeElement||{}).id||(document.activeElement||{}).tagName, wahl:document.querySelectorAll('#wahl button').length, blick:document.querySelector('#buehne').className})"""
        knoepfe = await g.evaluate("[...document.querySelectorAll('button')].filter(b=>{const r=b.getBoundingClientRect(),c=getComputedStyle(b);return r.width&&c.visibility!=='hidden'&&+c.opacity>.2&&r.left>=0&&r.right<=innerWidth&&r.top>=0}).map(b=>({id:b.id||b.className||b.title,x:b.getBoundingClientRect().left+b.getBoundingClientRect().width/2,y:b.getBoundingClientRect().top+b.getBoundingClientRect().height/2}))")
        print('Knöpfe:', [k['id'] for k in knoepfe]); print('Start', await g.evaluate(S))
        for k in knoepfe:
            if k['id'] in ('wegknopf',) or 'sprung' in k['id'].lower() or 'fehler' in k['id'].lower(): continue
            print('==', k['id']); await g.mouse.click(k['x'], k['y']); await g.wait_for_timeout(1300); print('  Klick ', await g.evaluate(S))
            for t in ('Space', 'Enter'): await g.keyboard.press(t); await g.wait_for_timeout(1300); print('  ' + t, await g.evaluate(S))
            
        print('Fehler', errs); await b.close()
asyncio.run(main())
