"""Jede Geste im Spiel mit einem echten Finger (26.12., P05): Chrome bricht einen Zug ab, sobald er ihn für Scrollen hält. Maus und selbst gebaute PointerEvents zeigen das nie.

  python3 t_finger.py [--port 8820] [--nur kraft,endlos,…] [--q probe=an]
"""
import asyncio, sys
from t_handy import Geraet
from playwright.async_api import async_playwright
a = sys.argv[1:]
def opt(n, d):
    if n in a: i = a.index(n); v = a[i + 1]; del a[i:i + 2]; return v
    return d
PORT, NUR, Q = opt('--port', '8820'), opt('--nur', ''), opt('--q', 'probe=an')
gut = []
def pruefe(n, ok, mehr=''): gut.append((n, bool(ok))); print(('ok     ' if ok else 'FALSCH ') + n + (f'  ({mehr})' if mehr != '' else ''), flush=True)

async def auf(p, label=None, v='{}', danach=1.0):
    g = Geraet(p, '/tmp/finger'); await g.auf(f'http://127.0.0.1:{PORT}/index.html?{Q}&vorspann=aus'); s = g.s
    await s.wait_for_function("document.querySelector('#zimmer').classList.contains('an')", timeout=30000); await asyncio.sleep(.6); await g.finger(300, 300); await asyncio.sleep(1.1)
    if label: await g.triff('#z-menue .spielen'); await asyncio.sleep(1.2); await s.evaluate("a=>Spiel._debug.neustart(a[0],V=>Object.assign(V,{uhr_zeigen:true},JSON.parse(a[1])),true)", [label, v]); await asyncio.sleep(danach)
    return g
async def bis(s, js, sek=12):
    try: await s.wait_for_function(js, timeout=sek * 1000); return True
    except Exception: return False
hat = lambda k: f"document.querySelector('#buehne').classList.contains('{k}')"

async def kraft(p):
    for ort, x in (('auf dem Handy', 420), ('daneben', 690)):
        g = await auf(p, 'PROBE_KRAFT'); s = g.s
        if not await bis(s, hat('kraft'), 15): pruefe('Runterziehen: Szene erreicht', False); await g.zu(); continue
        await asyncio.sleep(.7); await g.finger(x, 110, (5, 230)); pruefe(f'Runterziehen {ort}: ein Zug genügt', await bis(s, '!' + hat('kraft'), 3.2)); await g.zu()

async def endlos(p):
    g = await auf(p, 'PROBE_ENDLOS'); s = g.s
    if not await bis(s, hat('endlos'), 15): pruefe('Feed: Szene erreicht', False); return await g.zu()
    await asyncio.sleep(.6); n0 = await s.evaluate('Endlos.zahl'); await g.finger(420, 280, (0, -150)); await asyncio.sleep(.7); n1 = await s.evaluate('Endlos.zahl'); pruefe('Feed: Wisch auf dem Handy', n1 == n0 + 1, f'{n0} → {n1}')
    await g.finger(690, 290, (0, -150)); await asyncio.sleep(.7); n2 = await s.evaluate('Endlos.zahl'); pruefe('Feed: Wisch mit dem Daumen rechts daneben', n2 == n1 + 1, f'{n1} → {n2}')
    await g.finger(420, 260); await asyncio.sleep(.7); n3 = await s.evaluate('Endlos.zahl'); pruefe('Feed: Tipp', n3 == n2 + 1, f'{n2} → {n3}'); await g.zu()

async def blick(p):   # selbst aufs Handy schauen
    g = await auf(p, 'AUFBRUCH', '{"typ":"party"}', 2.5); s = g.s
    if not await bis(s, "document.querySelector('#handyknopf').offsetParent&&getComputedStyle(document.querySelector('#handyknopf')).opacity>.3", 15): pruefe('Blick: Handyknopf da', False); return await g.zu()
    for _ in range(4):
        await g.triff('#handyknopf'); 
        if await bis(s, hat('handyoffen'), 2): break
    pruefe('Blick: Handy geht auf', await s.evaluate(hat('handyoffen'))); await asyncio.sleep(1)
    r = "(document.querySelector('.sp-notifs')||{}).scrollTop||0"; k = await s.evaluate("(()=>{const e=document.querySelector('.sp-notifs');return e?[e.scrollHeight,e.clientHeight]:0})()"); v = await s.evaluate(r); await g.finger(420, 300, (0, -140)); await asyncio.sleep(.5); n = await s.evaluate(r)
    if k and k[0] > k[1] + 40: pruefe('Blick: Sperrbildschirm mit dem Finger blättern', n > v + 20, f'{v} → {n}, Inhalt {k}')
    else: print('       Sperrbildschirm hat hier nichts zum Blättern', k)
    await s.screenshot(path='/tmp/finger/blick1.png'); await g.finger(420, 330 if not await s.evaluate("document.querySelector('.nk')") else (await s.evaluate("(()=>{const r=document.querySelector('.nk').getBoundingClientRect();return r.top+r.height/2})()"))); await asyncio.sleep(1.2)
    app = await s.evaluate("(document.querySelector('#handy .app.an')||{dataset:{}}).dataset.app"); pruefe('Blick: Tipp auf eine Meldung öffnet den Chat oder die Liste', app in ('chat', 'liste', 'home'), app)
    if app == 'home': await s.evaluate('Handy.liste()'); await asyncio.sleep(.5)
    if app != 'chat': await g.triff('#handy .app.an .l-zeile'); await asyncio.sleep(1)
    c = "(()=>{const e=[...document.querySelectorAll('.c-msgs')].find(x=>x.offsetParent);return e?[Math.round(e.scrollTop),e.scrollHeight,e.clientHeight]:0})()"; v = await s.evaluate(c); await g.finger(420, 180, (0, 150)); await asyncio.sleep(.8); n = await s.evaluate(c)
    if v and v[1] > v[2] + 60: pruefe('Blick: Chat mit dem Finger hochblättern', n[0] < v[0] - 20, f'{v} → {n}')
    else: print('       Chat zu kurz zum Blättern', v)
    await s.screenshot(path='/tmp/finger/blick2.png'); await g.finger(690, 200); await asyncio.sleep(1.2); pruefe('Blick: Tipp daneben legt es weg', not await s.evaluate(hat('handyoffen'))); await g.zu()

async def wand(p):
    g = await auf(p); s = g.s; await s.evaluate('Album.oeffnen(Album.vor())'); await asyncio.sleep(2.2)
    o = "new DOMMatrix(getComputedStyle(document.querySelector('#album .fw-reihe')).transform).e"; v = await s.evaluate(o); await g.finger(560, 180, (-260, 0)); await asyncio.sleep(1.2); n = await s.evaluate(o); pruefe('Fotowand ziehen', n < v - 120, f'{v:.0f} → {n:.0f}')
    await s.evaluate("[...document.querySelectorAll('.fw-foto.da')].find(e=>{const r=e.getBoundingClientRect();return r.left>200&&r.right<650&&r.top>40&&r.bottom<340}).id='t-foto'"); await g.triff('#t-foto'); await asyncio.sleep(.8); pruefe('Fotowand: Foto antippen', await s.evaluate("document.querySelector('#album').classList.contains('gross')")); await s.screenshot(path='/tmp/finger/wand.png'); await g.zu()

async def verlauf(p):
    g = await auf(p, 'PROLOG', '{}', 9); s = g.s
    for _ in range(9): await g.finger(600, 200); await asyncio.sleep(.55)
    await g.triff('#verlaufknopf'); await asyncio.sleep(.7); o = "(()=>{const e=document.querySelector('#verlauf');return [e.classList.contains('an'),Math.round(e.scrollTop),e.scrollHeight,e.clientHeight]})()"; v = await s.evaluate(o); pruefe('Verlauf geht auf', v[0]); await g.finger(500, 130, (0, 170)); await asyncio.sleep(.8); n = await s.evaluate(o)
    if v[2] > v[3] + 60: pruefe('Verlauf mit dem Finger blättern', abs(n[1] - v[1]) > 20, f'{v} → {n}')
    else: print('       Verlauf zu kurz', v)
    await g.zu()

async def listen(p):
    g = await auf(p); s = g.s
    await g.triff('#probeknopf'); await asyncio.sleep(.7); o = "Math.round(document.querySelector('#probemenue').scrollTop)"; await g.finger(560, 300, (0, -220)); await asyncio.sleep(.8); n = await s.evaluate(o); pruefe('Probe-Menü mit dem Finger blättern', n > 40, n); await s.screenshot(path='/tmp/finger/probemenue.png')
    await s.evaluate("document.querySelector('#probemenue').classList.remove('an')"); await asyncio.sleep(.4)
    t = await s.evaluate("[...document.querySelectorAll('#z-menue button')].filter(b=>b.offsetParent).map(b=>b.textContent.trim().slice(0,30))"); print('       Menüpunkte:', t)
    i = next((k for k, x in enumerate(t) if x.startswith('Abzeichen')), None)
    if i is not None:
        await s.evaluate("i=>[...document.querySelectorAll('#z-menue button')].filter(b=>b.offsetParent)[i].id='t-abz'", i); await g.triff('#t-abz'); await asyncio.sleep(1.4); o = "Math.round(document.querySelector('#z-raster,#raster').scrollTop)"; r = await s.evaluate("(()=>{const e=document.querySelector('#z-raster,#raster'),b=e.getBoundingClientRect();return [e.scrollHeight,e.clientHeight,b.left+b.width/2,b.top+b.height*.7]})()"); await g.finger(r[2], r[3], (0, -120)); await asyncio.sleep(.8); n = await s.evaluate(o); pruefe('Abzeichen mit dem Finger blättern', n > 20 or r[0] <= r[1] + 20, f'{n}, Inhalt {r[:2]}'); await s.screenshot(path='/tmp/finger/abzeichen.png')
    await g.zu()

async def dran(p):
    g = await auf(p, 'PROBE_DRAN'); s = g.s; da = False
    for _ in range(60):
        if await s.evaluate("!!document.querySelector('#drankarten.da')"): da = True; break
        await g.finger(600, 150); await asyncio.sleep(.5)
    pruefe('Schemazettel: Karten erscheinen', da)
    if da:
        for _ in range(40):
            if not await s.evaluate("!!document.querySelector('#drankarten.da')"): break
            n = await s.evaluate("document.querySelectorAll('#drankarten button:not(.weg)').length")
            if not n: break
            await g.triff('#drankarten button.tipp, #drankarten button:not(.weg)', _ % n); await asyncio.sleep(.5)
        pruefe('Schemazettel: mit dem Finger lösbar', await bis(s, "!document.querySelector('#drankarten.da')", 6)); await s.screenshot(path='/tmp/finger/dran.png')
    for x in g.log: print('       ', x)
    await g.zu()

async def hinlegen(p):
    g = await auf(p, 'PROBE_HINLEGEN'); s = g.s
    for _ in range(40):
        if await s.evaluate("!!document.querySelector('#hinlegen.an')"): break
        await g.finger(600, 150); await asyncio.sleep(.4)
    da = await s.evaluate("!!document.querySelector('#hinlegen.an')")
    if not da: print('       Hinlegen kommt ohne Lagesensor nicht vor'); return await g.zu()
    await asyncio.sleep(1); await g.finger(420, 330, None, 6.5); await asyncio.sleep(1.2); pruefe('Hinlegen: Finger halten zählt', await s.evaluate("/Sekunden/.test(document.querySelector('#hinlegen').textContent)"), (await s.evaluate("document.querySelector('#hinlegen').textContent"))[:60]); await s.screenshot(path='/tmp/finger/hinlegen.png'); await g.zu()

async def main():
    alle = dict(kraft=kraft, endlos=endlos, blick=blick, wand=wand, verlauf=verlauf, listen=listen, dran=dran, hinlegen=hinlegen); w = [n for n in alle if not NUR or n in NUR.split(',')]
    import pathlib; pathlib.Path('/tmp/finger').mkdir(exist_ok=True)
    async with async_playwright() as p:
        async def eins(n):
            try: await alle[n](p)
            except Exception as e: pruefe(f'{n} bis zum Ende gelaufen', False, repr(e)[:200])
        for i in range(0, len(w), 2): await asyncio.gather(*[eins(n) for n in w[i:i + 2]])
    f = [n for n, ok in gut if not ok]; print(f'\n{len(gut) - len(f)} von {len(gut)} gut' + (', falsch: ' + ' · '.join(f) if f else '')); sys.exit(1 if f else 0)
if __name__ == '__main__': asyncio.run(main())
