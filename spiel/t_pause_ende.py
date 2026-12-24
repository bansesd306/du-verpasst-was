# Endbildschirme (24.12.): verdeckt/dreht das Spiel 26-mal, solange die Sätze am Ende von selbst kommen; nichts darf sich dabei ändern.   python3 t_pause_ende.py [PORT]
import asyncio, json, sys
from playwright.async_api import async_playwright
VOR = """let __hid=false; Object.defineProperty(document,'hidden',{get:()=>__hid}); window.__verdecke=v=>{__hid=v; document.dispatchEvent(new Event('visibilitychange'));};"""
ST="()=>{const s=document.querySelector('.schirm.an, #zimmer.an .schirm2.an, .schirm2.an'); return JSON.stringify({id:s&&s.id,da:document.querySelectorAll('.da').length,t:s?s.innerText.replace(/\\s+/g,' ').slice(0,200):''})}"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        c=await b.new_context(viewport={'width':833,'height':385}); await c.add_init_script(VOR); pg=await c.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(f'http://localhost:{sys.argv[1] if len(sys.argv) > 1 else 8765}/index.html'); await pg.wait_for_timeout(500); await pg.mouse.click(416,190); await pg.wait_for_timeout(300); await pg.evaluate("document.querySelector('#z-menue .spielen').click()"); await pg.wait_for_timeout(1500)
        await pg.evaluate("Spiel._debug.neustart('ENDE', V=>{V.typ='afterparty'; V.lynn='gm'})"); gleich=0; n=0; vorher=''
        for i in range(26):
            await pg.wait_for_timeout(1700); await pg.evaluate("__verdecke(true)" if i%2 else "0") 
            if i%2==0: await pg.set_viewport_size({'width':385,'height':833})
            await pg.wait_for_timeout(600); a=await pg.evaluate(ST); await pg.wait_for_timeout(2500); e=await pg.evaluate(ST); n+=1; gleich+=a==e
            if a!=e: print('ANDERS',a,e)
            if i%2: await pg.evaluate("__verdecke(false)")
            else: await pg.set_viewport_size({'width':833,'height':385})
            if e!=vorher: print(i,e[:170]); vorher=e
            if i%5==4: await pg.evaluate("()=>{const s=document.querySelector('.schirm.an button.da, #zimmer.an .schirm2.an button.da'); if(s) s.click();}")
        print(gleich,'von',n,'unverändert',errs)
asyncio.run(main())
