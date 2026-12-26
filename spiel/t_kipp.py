"""„Hochkant“ in der App (26.12.): Die App ist auf quer gesperrt, darum dreht das Spiel nur das Bild. Alle Gesten müssen dann um 90° gedreht mit einem echten Finger gehen.
  python3 t_kipp.py [--port 8820] [--nur kraft,endlos,blick,antwort,weg] [--dpr 1]
Bilder: /tmp/kipp/*.png"""
import asyncio, pathlib, sys
from t_handy import Geraet
from playwright.async_api import async_playwright
a = sys.argv[1:]
def opt(n, d):
    if n in a: i = a.index(n); v = a[i + 1]; del a[i:i + 2]; return v
    return d
PORT, NUR, Q, DPR = opt('--port', '8820'), opt('--nur', ''), opt('--q', 'probe=an'), float(opt('--dpr', '1'))
AUS = pathlib.Path('/tmp/kipp'); AUS.mkdir(exist_ok=True); gut = []
def pruefe(n, ok, mehr=''): gut.append((n, bool(ok))); print(('ok     ' if ok else 'FALSCH ') + n + (f'  ({mehr})' if mehr != '' else ''), flush=True)
hat = lambda k: f"document.querySelector('#buehne').classList.contains('{k}')"
async def bis(s, js, sek=12):
    try: await s.wait_for_function(js, timeout=sek * 1000); return True
    except Exception: return False
async def auf(p, label, v='{}'):
    g = Geraet(p, '/tmp/kipp', dpr=DPR); await g.auf(f'http://127.0.0.1:{PORT}/index.html?{Q}&vorspann=aus'); s = g.s
    await s.wait_for_function("document.querySelector('#zimmer').classList.contains('an')", timeout=30000); await asyncio.sleep(.6); await g.finger(300, 300); await asyncio.sleep(1.1); await g.triff('#z-menue .spielen'); await asyncio.sleep(1.2)
    await s.evaluate("a=>Spiel._debug.neustart(a[0],V=>Object.assign(V,{uhr_zeigen:true},JSON.parse(a[1])),true)", [label, v]); return g
async def kippe(g, name, sek=16):
    """wartet auf die Einladung neben dem Handy und tippt sie an, wie Philip es tun würde"""
    s = g.s; da = False; ende = asyncio.get_event_loop().time() + sek
    while not da and asyncio.get_event_loop().time() < ende:
        da = await bis(s, "document.querySelector('#hochkantknopf.an')", .8)
        if not da and (await g.lage())['weiter'] and not await s.evaluate(hat('handyoffen')): await g.finger(600, 150)
    if da:
        r = await s.evaluate("(()=>{const r=document.querySelector('#hochkantknopf').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()"); await asyncio.sleep(.35); await g.finger(*r)
    ok = da and await bis(s, 'Hochkant.gekippt!==0', 3); pruefe(f'{name}: „Hochkant“ antippen dreht das Bild', ok, '' if da else 'Einladung kam nicht'); await asyncio.sleep(.8); await s.screenshot(path=str(AUS / f'{name}_1.png')); return ok, await s.evaluate('Hochkant.gekippt')
runter = lambda k, w: (w, 0) if k < 0 else (-w, 0)   # nach unten auf dem gedrehten Bild

async def kraft(p):
    g = await auf(p, 'PROBE_KRAFT'); s = g.s; ok, k = await kippe(g, 'kraft')
    if ok and await bis(s, hat('kraft'), 15):
        await asyncio.sleep(.8); await s.screenshot(path=str(AUS / 'kraft_2.png')); await g.finger(150 if k < 0 else 680, 192, runter(k, 330)); pruefe('Runterziehen gedreht: ein Zug genügt', await bis(s, '!' + hat('kraft'), 3.2)); await asyncio.sleep(1.5); await s.screenshot(path=str(AUS / 'kraft_3.png'))
        for zug in range(4):   # er holt das Handy in dieser Szene noch zweimal heraus: jedes Mal gedreht herunterziehen
            if await bis(s, 'Hochkant.gekippt===0', 6): break
            if await bis(s, hat('kraft'), 8): await asyncio.sleep(.6); await g.finger(150 if k < 0 else 680, 192, runter(k, 330))
        pruefe('Danach steht das Bild wieder quer', await bis(s, 'Hochkant.gekippt===0', 3), f'nach {zug + 1} Zügen'); await s.screenshot(path=str(AUS / 'kraft_4.png'))
    elif ok: pruefe('Runterziehen: Szene erreicht', False)
    await g.zu()

async def endlos(p):
    g = await auf(p, 'PROBE_ENDLOS', '{"uhr":1518,"typ":"party"}'); s = g.s; ok, k = await kippe(g, 'endlos')
    if ok and await bis(s, hat('endlos'), 15):
        await asyncio.sleep(.6); n = [await s.evaluate('Endlos.zahl')]
        for _ in range(2): await g.finger(520 if k < 0 else 300, 192, runter(k, -200)); await asyncio.sleep(.8); n.append(await s.evaluate('Endlos.zahl'))
        await g.finger(420, 192); await asyncio.sleep(.8); n.append(await s.evaluate('Endlos.zahl')); pruefe('Feed gedreht: zwei Wische und ein Tipp', n[-1] == n[0] + 3, n); await s.screenshot(path=str(AUS / 'endlos_2.png'))
    elif ok: pruefe('Feed: Szene erreicht', False)
    await g.zu()

CHAT = "(()=>{const e=[...document.querySelectorAll('#handy .c-msgs')].find(x=>x.offsetParent);return e?[Math.round(e.scrollTop),e.scrollHeight,e.clientHeight]:0})()"
async def blick(p):   # selbst aufs Handy schauen, Chat blättern, Liste, weglegen
    g = await auf(p, 'SAMSTAG', '{"typ":"party"}'); s = g.s
    for _ in range(30):
        if await s.evaluate("(()=>{const e=document.querySelector('#handyknopf');return !!e.offsetParent&&getComputedStyle(e).opacity>.3&&!document.querySelector('#buehne').classList.contains('handyoffen')})()"): break
        await g.finger(600, 200); await asyncio.sleep(.6)
    for _ in range(4):
        await g.triff('#handyknopf')
        if await bis(s, hat('handyoffen'), 2): break
    ok, k = await kippe(g, 'blick', 6)
    if ok:
        await s.evaluate('Handy.liste()'); await asyncio.sleep(.7); L = "(()=>{const e=[...document.querySelectorAll('#handy .l-liste,#handy .app.an .scroll,#handy .app.an *')].find(x=>x.offsetParent&&x.scrollHeight>x.clientHeight+40&&/auto|scroll/.test(getComputedStyle(x).overflowY));return e?[Math.round(e.scrollTop),e.scrollHeight,e.clientHeight,e.className]:0})()"; v = await s.evaluate(L)
        await g.finger(520 if k < 0 else 300, 192, runter(k, -200)); await asyncio.sleep(.9); n = await s.evaluate(L); (pruefe('Chatliste gedreht blättern', n[0] > v[0] + 20, f'{v} → {n}') if v else print('       Chatliste zu kurz'))
        i = await s.evaluate("(()=>{const l=[...document.querySelectorAll('#handy .app.an .l-zeile')];return l.findIndex(x=>/Geburtstag/.test(x.textContent))})()"); await s.evaluate("i=>{const e=[...document.querySelectorAll('#handy .app.an .l-zeile')][i];e.scrollIntoView({block:'center'});e.id='tk-zeile'}", max(0, i)); await asyncio.sleep(.4)
        r = await s.evaluate("(()=>{const h=HTMLElement.prototype,e=document.querySelector('#tk-zeile'),q=e.getClientRects()[0];return [q.left+q.width/2,q.top+q.height/2]})()"); await g.finger(*r); await asyncio.sleep(1.2); pruefe('Chat gedreht antippen', await s.evaluate('Handy.app') == 'chat', await s.evaluate('Handy.app')); await s.screenshot(path=str(AUS / 'blick_2.png'))
        v = await s.evaluate(CHAT); await g.finger(300 if k < 0 else 520, 192, runter(k, 200)); await asyncio.sleep(.9); n = await s.evaluate(CHAT); (pruefe('Chat gedreht hochblättern', n[0] < v[0] - 20, f'{v} → {n}') if v and v[1] > v[2] + 60 else print('       Chat zu kurz', v)); await s.screenshot(path=str(AUS / 'blick_3.png'))
        await g.triff('#hochweg') if False else None; r = await s.evaluate("(()=>{const q=document.querySelector('#hochweg').getClientRects()[0];return [q.left+q.width/2,q.top+q.height/2]})()"); await g.finger(*r); await asyncio.sleep(1.4); pruefe('Gedreht weglegen (Balken unten)', not await s.evaluate(hat('handyoffen')) and await s.evaluate('Hochkant.gekippt') == 0, r); await s.screenshot(path=str(AUS / 'blick_4.png'))
    await g.zu()

async def antwort(p):   # Szene mit Antworten, während das Handy offen ist
    g = await auf(p, 'S4', '{"typ":"zuhause","uhr":1330,"weg":"B"}'); s = g.s; ok, k = await kippe(g, 'antwort', 40); t = 0
    if ok:
        for t in range(60):
            if await s.evaluate("document.querySelectorAll('#wahl button').length>0&&Hochkant.gekippt!==0"): break
            await g.finger(420, 192); await asyncio.sleep(.7)
            if await s.evaluate('Hochkant.gekippt===0'): break
        await asyncio.sleep(.9); await s.screenshot(path=str(AUS / 'antwort_2.png')); da = await s.evaluate("Hochkant.gekippt!==0&&document.querySelectorAll('#wahl button').length")
        if da: r = await s.evaluate("(()=>{const q=document.querySelector('#wahl button').getClientRects()[0];return [q.left+q.width/2,q.top+q.height/2,q.width,q.height]})()"); await g.finger(r[0], r[1]); pruefe('Antwort gedreht antippen', await bis(s, "document.querySelectorAll('#wahl button').length===0", 3), r)
        else: print('       im gedrehten Bild kam keine Antwort', t)
    await g.zu()

async def main():
    alle = dict(kraft=kraft, endlos=endlos, blick=blick, antwort=antwort); w = [n for n in alle if not NUR or n in NUR.split(',')]
    async with async_playwright() as p:
        async def eins(n):
            try: await alle[n](p)
            except Exception as e: pruefe(f'{n} bis zum Ende gelaufen', False, repr(e)[:260])
        for i in range(0, len(w), 2): await asyncio.gather(*[eins(n) for n in w[i:i + 2]])
    f = [n for n, ok in gut if not ok]; print(f'\n{len(gut) - len(f)} von {len(gut)} gut' + (', falsch: ' + ' · '.join(f) if f else '')); sys.exit(1 if f else 0)
if __name__ == '__main__': asyncio.run(main())
