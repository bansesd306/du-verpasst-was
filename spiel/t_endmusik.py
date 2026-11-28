import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--autoplay-policy=no-user-gesture-required'])
        pg=await (await b.new_context(viewport={'width':833,'height':385})).new_page()
        await pg.goto('http://localhost:'+__import__('os').environ.get('PORT','8765')+'/index.html'); await pg.wait_for_timeout(500)
        await pg.mouse.click(400,200); await pg.wait_for_timeout(300); await pg.evaluate("document.querySelector('#z-menue .spielen').click()"); await pg.wait_for_timeout(1500)
        await pg.evaluate("Spiel._debug.neustart('ENDE')")
        for i in range(600):
            s=await pg.evaluate("()=>({abz:[...document.querySelectorAll('.schirm.an, #zimmer.an .schirm2.an')].some(x=>x.id==='z-s-abz'), schirm:[...document.querySelectorAll('.schirm.an button, #zimmer.an .schirm2.an button')].map(x=>x.id||x.textContent).slice(0,3), b:document.querySelectorAll('#wahl button').length})")
            if s['abz']: break
            if s['schirm']: await pg.evaluate("()=>{const s=document.querySelector('.schirm.an button, #zimmer.an .schirm2.an button'); if(s) s.click();}")
            elif s['b']: await pg.evaluate("document.querySelector('#wahl button').click()")
            else: await pg.evaluate("Spiel._debug.tippen()")
            await pg.wait_for_timeout(120)
        await pg.evaluate("Ton.outro()"); await pg.wait_for_timeout(3000)
        print('Abzeichen:', s, 'Outro läuft:', await pg.evaluate("Ton.outroLaeuft"))
        await pg.evaluate("document.querySelector('#z-k-nochmal').click()"); await pg.wait_for_timeout(4500)
        print('nach Nochmal: Menü', await pg.evaluate("[...document.querySelectorAll('.schirm.an, #zimmer.an .schirm2.an, #zimmer.an')].map(x=>x.id)"), 'Outro läuft:', await pg.evaluate("Ton.outroLaeuft"))
        await b.close()
asyncio.run(main())
