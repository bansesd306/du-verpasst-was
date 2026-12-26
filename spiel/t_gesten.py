# Gesten mit echten Fingern (26.12., N47): Berührungen wie vom Bildschirm (CDP Input.dispatchTouchEvent). page.mouse und selbst gebaute PointerEvents finden den Fehler nicht,
# dass Chrome ein Ziehen für Scrollen hält und den Finger abbricht (pointercancel).   python3 t_gesten.py [PORT]
import asyncio, sys
from playwright.async_api import async_playwright
PORT = sys.argv[1] if len(sys.argv) > 1 else '8820'; UA = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Mobile Safari/537.36'
gut = []
def ok(n, x, mehr=''): gut.append(bool(x)); print(('ok     ' if x else 'FALSCH ') + n + (f'  ({mehr})' if mehr != '' else ''), flush=True)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--no-sandbox', '--mute-audio'])
        c = await b.new_context(viewport={'width': 832, 'height': 384}, has_touch=True, is_mobile=True, user_agent=UA)
        await c.add_init_script("window.AB=[];addEventListener('pointercancel',e=>AB.push(e.target.id||e.target.className),true)")
        s = await c.new_page(); cd = await c.new_cdp_session(s); f = []; s.on('pageerror', lambda e: f.append(str(e)))
        async def finger(x, y, dx=0, dy=0, n=10, halten=.05):
            pt = lambda a, b: [{'x': a, 'y': b, 'radiusX': 9, 'radiusY': 11, 'force': .5}]
            await cd.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': pt(x, y)})
            for i in range(1, n + 1) if dx or dy else []: await cd.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': pt(x + dx * i / n, y + dy * i / n)}); await asyncio.sleep(.016)
            await asyncio.sleep(halten); await cd.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
        async def szene(label, v='{}', warte=1500):
            await s.goto(f'http://localhost:{PORT}/index.html?vorspann=aus&probe=an'); await s.wait_for_timeout(900); await finger(400, 300); await s.wait_for_timeout(900)
            await s.evaluate(f"Spiel._debug.neustart({label!r},V=>Object.assign(V,{v}),true)"); await s.wait_for_timeout(warte); await s.evaluate("AB.length=0")
        an = "document.querySelector('#buehne').classList.contains('%s')"
        async def bis(js, sek=30, tippen=True):
            for _ in range(int(sek * 5)):
                if await s.evaluate(js): return True
                if tippen: await s.evaluate("Spiel._debug.tippen()")
                await s.wait_for_timeout(200)
            return False
        # Handy runterziehen: ein Zug über gut die halbe Höhe reicht
        await szene('PROBE_KRAFT'); ok('Kraft: Szene da', await bis(an % 'kraft')); await s.wait_for_timeout(500); await s.evaluate('AB.length=0'); await finger(420, 60, 6, 290); await s.wait_for_timeout(900)
        ok('Kraft: ein Zug legt das Handy weg', not await s.evaluate(an % 'kraft'), await s.evaluate('AB.join()'))
        await szene('PROBE_KRAFT'); await bis(an % 'kraft'); await s.wait_for_timeout(400)
        for _ in range(3): await finger(420, 200, 0, 60); await s.wait_for_timeout(600)
        r = 'kraft'
        for _ in range(30):
            if not await s.evaluate(an % 'kraft'): r = ''; break
            await s.wait_for_timeout(100)
        ok('Kraft: spätestens der dritte kurze Versuch reicht', not r)
        # Feed im Endlos-Teil: neben dem Handy wischen zählt auch
        await szene('PROBE_ENDLOS', "{uhr:1500,uhr_zeigen:true}"); da = await bis(an % 'endlos'); ok('Endlos: Szene da', da); await s.wait_for_timeout(700); n0 = await s.evaluate('Endlos.zahl'); await s.evaluate('AB.length=0')
        await finger(420, 280, 0, -160); await s.wait_for_timeout(700); await finger(760, 280, 0, -160); await s.wait_for_timeout(700); ok('Endlos: zwei Wische, zwei Beiträge', await s.evaluate('Endlos.zahl') == n0 + 2, f"{await s.evaluate('Endlos.zahl')} {await s.evaluate('AB.join()')}")
        # Gehen: Finger halten, dabei leicht verrutschen
        await szene('W0', "{uhr:1330,uhr_zeigen:true,abmarsch:1325,weg:'A'}"); da = await bis(an % 'gehen'); ok('Gehen: Szene da', da); z0 = await s.evaluate('Spiel._debug.aktuell.nr'); await s.evaluate('AB.length=0')
        for _ in range(6): await finger(420, 250, 14, 30, 60, 1.2)
        ok('Gehen: Finger verrutscht, es geht trotzdem weiter', await s.evaluate('Spiel._debug.aktuell.nr') != z0, await s.evaluate('AB.join()'))
        # Sperrbildschirm beim Blick aufs Handy: Meldungen durchwischen
        await szene('K1', '{}', 4000); await s.evaluate("for(let i=0;i<14;i++)Handy.benachrichtigung('WhatsApp','Gruppe','Nachricht '+i)"); await s.wait_for_timeout(400); await s.evaluate("document.querySelector('#handyknopf').click()"); await s.wait_for_timeout(1200)
        r = await s.evaluate("(()=>{const n=document.querySelector('.sp-notifs');n.scrollTop=0;const q=n.getBoundingClientRect();return{app:Handy.app,x:q.left+q.width/2,y:q.top+q.height*.7,mehr:n.scrollHeight-n.clientHeight}})()"); await s.evaluate('AB.length=0'); await finger(r['x'], r['y'], 0, -110); await s.wait_for_timeout(400)
        ok('Sperrbildschirm: Meldungen lassen sich schieben', r['mehr'] < 5 or await s.evaluate("document.querySelector('.sp-notifs').scrollTop") > 20, f"{r['app']}, {await s.evaluate('document.querySelector(`.sp-notifs`).scrollTop')} von {r['mehr']}, {await s.evaluate('AB.join()')}")
        # Handy im Chat runterziehen (dort liegt ein Scrollbereich, anders als im Feed)
        await szene('PROBE_SELBST', '{}', 2500); await s.evaluate("(async()=>{Spiel._debug.neustart('AUFHOEREN')})()"); await szene('K1', '{}', 2500)
        await s.evaluate("(async()=>{window.G=0;await Handy.chat('gruppe');Kraft.los(false,3).then(()=>{window.G=1})})()"); await bis(an % 'kraft', 6, False); await s.wait_for_timeout(300); await s.evaluate('AB.length=0'); await finger(420, 60, 6, 290); await s.wait_for_timeout(1500)
        ok('Kraft im Chat: ein Zug reicht', await s.evaluate('window.G'), await s.evaluate('AB.join()'))
        # Schnelles Weitertippen trifft keine Antwort, die gerade erst erscheint; ein ruhiger Tipp danach schon
        await szene('L1', "{uhr:1260,uhr_zeigen:true,weg:'A'}", 1200); await s.evaluate("window.K=[];document.addEventListener('click',e=>{const b=e.target.closest('#wahl button');if(b)K.push(b.isConnected)},false)")
        await s.evaluate("window.TT=setInterval(()=>{if(document.querySelector('#wahl button'))clearInterval(TT);else Spiel._debug.tippen()},150)"); await s.wait_for_function("()=>document.querySelector('#wahl button')", polling='raf', timeout=40000); q = await s.evaluate("(()=>{const b=document.querySelector('#wahl button').getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/2,document.querySelectorAll('#wahl button').length]})()")
        await finger(q[0], q[1]); await s.wait_for_timeout(60); noch = await s.evaluate("document.querySelectorAll('#wahl button').length"); ok('Antwort: Tipp gleich nach dem Erscheinen zählt nicht', noch == q[2])
        await s.wait_for_timeout(1500); await finger(q[0], q[1]); await s.wait_for_timeout(300); ok('Antwort: ruhiger Tipp zählt', await s.evaluate("document.querySelectorAll('#wahl button:not(.geht)').length") == 0 or await s.evaluate("[...document.querySelectorAll('#wahl button')].map(b=>b.textContent).join()") != '')
        # Fotowand: Foto antippen, es bleibt groß; zweiter Tipp macht es klein
        await s.goto(f'http://localhost:{PORT}/index.html?vorspann=aus&probe=an'); await s.wait_for_timeout(900); await s.evaluate("(()=>{const S=JSON.parse(localStorage.duverpasstwas_v1||'{}');S.bilder={};Object.keys(BILDER).forEach(k=>S.bilder[k]=1);localStorage.duverpasstwas_v1=JSON.stringify(S)})()"); await s.reload(); await s.wait_for_timeout(1200)
        await s.evaluate("Rahmen.albumVor()"); await s.wait_for_timeout(1800); q = await s.evaluate("(()=>{const a=document.querySelector('#album.an');if(!a)return null;const f=[...a.querySelectorAll('.fw-foto')].map(x=>x.getBoundingClientRect()).find(r=>r.left>250&&r.top>60&&r.right<600);return f?[f.left+f.width/2,f.top+f.height/2]:null})()"); ok('Fotowand offen', q)
        if q:
            await finger(q[0], q[1]); await s.wait_for_timeout(900); ok('Foto bleibt groß', await s.evaluate("document.querySelector('#album').classList.contains('gross')"))
            await finger(416, 200); await s.wait_for_timeout(900); ok('zweiter Tipp macht es klein', not await s.evaluate("document.querySelector('#album').classList.contains('gross')"))
        ok('keine Fehler', not f, f[:2] or ''); await b.close(); print(f'{sum(gut)} von {len(gut)} in Ordnung'); sys.exit(0 if all(gut) else 1)
asyncio.run(main())
