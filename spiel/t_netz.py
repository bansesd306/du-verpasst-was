# Was lädt das Spiel insgesamt? Dateien, MB, keine Musik doppelt (groß und klein). Aufruf: python3 t_netz.py [PORT]
import asyncio, sys
from playwright.async_api import async_playwright
PORT = sys.argv[1] if len(sys.argv) > 1 else '8765'
async def eins(b,q):
    g=await b.new_page(viewport={'width':1280,'height':720}); await g.add_init_script('performance.setResourceTimingBufferSize(5000)')
    await g.goto('http://localhost:' + PORT + '/index.html?vorspann=an&probe=' + q); await g.wait_for_timeout(1500); await g.mouse.click(640,300)
    n0=-1
    for i in range(20):
        await g.wait_for_timeout(1500); n=await g.evaluate("performance.getEntriesByType('resource').length")
        if n==n0 and i>3: break
        n0=n
    e=await g.evaluate("performance.getEntriesByType('resource').filter(x=>/\\/(img|ton|vid)\\//.test(x.name)).map(x=>[x.name.split('/').slice(-2).join('/'),x.encodedBodySize])")
    d={}; [d.__setitem__(n,max(s,d.get(n,0))) for n,s in e]; t=[n for n in d if n.startswith('ton/')]
    print(q,len(d),'Dateien',round(sum(d.values())/1e6,1),'MB; Ton',round(sum(d[n] for n in t)/1e6,1),'MB; doppelt groß+klein:',[n for n in t if 'ton/l_'+n[4:] in d]); await g.close()
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox']); await eins(b,'an'); await eins(b,'aus'); await b.close()
asyncio.run(m())
