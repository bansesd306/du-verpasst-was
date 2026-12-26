"""Zügig tippen, genau dort, wo gleich die Antworten stehen (26.12., P06): Wird eine Antwort genommen, bevor man sie lesen konnte?

  python3 t_hastig.py [--port 8820] [--takt .45] [--dauer 30] [LABEL '{"typ":"zuhause"}' X Y] …     ohne Szenen: die drei Stellen vom 26.12.
FALSCH = eine Antwort wurde früher als 500 ms nach ihrem Erscheinen genommen
"""
import asyncio, json, sys, time
import t_finger
from playwright.async_api import async_playwright
a = sys.argv[1:]
def opt(n, d):
    if n in a: i = a.index(n); v = a[i + 1]; del a[i:i + 2]; return v
    return d
t_finger.PORT, TAKT, DAUER = opt('--port', '8820'), float(opt('--takt', '.45')), float(opt('--dauer', '30'))
SZ = [(a[i], a[i + 1], float(a[i + 2]), float(a[i + 3])) for i in range(0, len(a), 4)] or [('L1', '{"typ":"zuhause"}', 416, 265), ('L1', '{"typ":"zuhause"}', 416, 236), ('PROLOG_MIT', '{}', 416, 270)]
JS = """()=>{window.WN=[];let ab=0;new MutationObserver(()=>{const b=document.querySelectorAll('#wahl button');if(b.length&&!ab)ab=performance.now();if(!b.length)ab=0}).observe(document.querySelector('#wahl'),{childList:true});
  addEventListener('click',e=>{const b=e.target.closest('#wahl button');if(!b||!ab)return;const x={t:b.textContent,nach:Math.round(performance.now()-ab)};setTimeout(()=>{x.genommen=!b.isConnected;WN.push(x)},60)},true)}"""
async def eins(p, lab, v, x, y):
    g = await t_finger.auf(p, lab, v); s = g.s; await s.evaluate(JS); t = time.time()
    while time.time() - t < DAUER: await g.finger(x, y); await asyncio.sleep(max(0, TAKT - .06))
    w = await s.evaluate('WN'); await g.zu(); f = [q for q in w if q['genommen'] and q['nach'] < 500]
    print(('FALSCH ' if f else 'ok     ') + f'{lab} ({x:.0f}, {y:.0f}): ' + (', '.join(f"{q['t']} nach {q['nach']} ms{'' if q['genommen'] else ' (übergangen)'}" for q in w) or 'keine Antwort getroffen'), flush=True); return not f
async def main():
    async with async_playwright() as p: r = await asyncio.gather(*[eins(p, *z) for z in SZ])
    sys.exit(0 if all(r) else 1)
if __name__ == '__main__': asyncio.run(main())
