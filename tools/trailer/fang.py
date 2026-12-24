# Handy, Banner und Nachricht aus dem laufenden Spiel holen (durchsichtig), Texte in der Spielschrift rendern
import asyncio
from playwright.async_api import async_playwright
NUR="""*{animation:none!important;transition:none!important} html,body,#rahmen,#buehne{background:transparent!important} #buehne>*:not(#%s),body>*:not(#rahmen){visibility:hidden!important;opacity:0!important} #%s,#%s *{visibility:visible}"""
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox'])
        g=await b.new_page(viewport={'width':1920,'height':1080}); await g.goto('http://localhost:8821/index.html?probe=an'); await g.wait_for_timeout(600); await g.mouse.click(900,300); await g.wait_for_timeout(1000)
        await g.evaluate("Spiel._debug.neustart('PROBE_LIVE',null,true)"); await g.wait_for_timeout(1500)
        await g.evaluate("""()=>{ Handy.sperr(); document.querySelectorAll('#handy .sp-liste > *, #handy .sperrliste > *').forEach(x=>x.remove()); }""")
        print(await g.evaluate("[...document.querySelectorAll('#handy [data-app=sperr] *')].slice(0,14).map(x=>x.className)"))
        await g.add_style_tag(content=NUR%(('handy',)*3))
        N=[('WhatsApp','Lena','kommst du noch? 🥺 ist auch okay wenn nicht ❤️','22:10'),('WhatsApp','Lenas Geburtstag 🎂','Mia: 🎥 Video','22:14'),('Instagram','x.mia.x','x.mia.x hat eine Story gepostet','22:16'),('WhatsApp','Lenas Geburtstag 🎂','Tim: 😂😂😂','22:19'),('WhatsApp','Jonas','wo bleibst du??','22:20')]
        await g.wait_for_timeout(200); await g.screenshot(path='h0.png',omit_background=True)
        for i,n in enumerate(N,1):
            await g.evaluate("n=>{Handy.benachrichtigung(...n)}",list(n)); await g.wait_for_timeout(300); await g.screenshot(path=f'h{i}.png',omit_background=True)
        await b.close()
asyncio.run(m())
