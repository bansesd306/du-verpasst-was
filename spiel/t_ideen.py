"""Jede Vorführung aus dem Probe-Menü auf Philips Handy (26.12.2026): dpr 3,75, 256 MB Grafikspeicher, mit dem Finger auf „Ansehen“ getippt.
Zählt, wie oft der Browser sichtbare Kacheln nicht mehr unterbringt (dann werden Bereiche schwarz), und fotografiert jede Vorführung viermal.

  python3 t_ideen.py [--port 8820] [--mb 256] [--dpr 3.75] [--teil 0/3] [--sek 9] [KÜRZEL …]     → /tmp/ideen/<kürzel>.jpg, Zeile je Idee
  python3 t_ideen.py --bogen [KÜRZEL …]                                                       → /tmp/ideen/bogen_N.jpg (zehn Ideen je Bogen)
"""
import asyncio, io, json, pathlib, sys, time
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
from t_handy import Geraet
a = sys.argv[1:]
def opt(n, d):
    if n in a: i = a.index(n); v = a[i + 1]; del a[i:i + 2]; return v
    return d
PORT, MB, DPR, TEIL, SEK = opt('--port', '8820'), int(opt('--mb', '256')), float(opt('--dpr', '3.75')), opt('--teil', '0/1'), float(opt('--sek', '9')); BOGEN = '--bogen' in a; a = [x for x in a if x != '--bogen']
AUS = pathlib.Path('/tmp/ideen'); AUS.mkdir(exist_ok=True); W, H = 480, 222


async def eins(g, bs, k):
    s = g.s; await s.goto(f'http://127.0.0.1:{PORT}/index.html?probe=an&vorspann=aus'); await s.wait_for_function("document.querySelector('#zimmer').classList.contains('an')", timeout=30000); await asyncio.sleep(.5); await g.finger(300, 300); await asyncio.sleep(1)
    T = []; fertig = asyncio.Event(); an = lambda e: T.extend(e['value']); aus = lambda e: fertig.set(); bs.on('Tracing.dataCollected', an); bs.on('Tracing.tracingComplete', aus)
    await bs.send('Tracing.start', {'transferMode': 'ReportEvents', 'traceConfig': {'includedCategories': ['cc', 'blink.user_timing']}})
    if not await s.evaluate("document.querySelector('.pm-zu')&&document.querySelector('.pm-zu').getClientRects().length>0"): await g.triff('#probeknopf'); await asyncio.sleep(.5)
    da = await s.evaluate("k=>{const b=document.querySelector(`.pm-z[data-k=\"${k}\"] .pm-los`);if(!b)return 0;b.scrollIntoView({block:'center'});return 1}", k); bild = []; lagen = []
    if not da: await bs.send('Tracing.end'); await fertig.wait(); bs.remove_listener('Tracing.dataCollected', an); bs.remove_listener('Tracing.tracingComplete', aus); return print(f'       {k}: keine Vorführung')
    await asyncio.sleep(.3); ok = await g.triff(f'.pm-z[data-k="{k}"] .pm-los'); t0 = time.time(); wann = [SEK * x for x in (.2, .45, .72, 1)]; tipp = t0 + 1.2
    while time.time() - t0 < SEK + 2 and wann:
        try: st = await g.lage()
        except Exception: await asyncio.sleep(.4); continue   # Seite lädt neu (Vorspann)
        if time.time() - t0 >= wann[0]:
            wann.pop(0); await s.evaluate("t=>performance.mark('B'+t)", len(bild)); bild.append(Image.open(io.BytesIO(await s.screenshot(type='jpeg', quality=85))).convert('RGB')); lagen.append(st)
        if time.time() > tipp:
            tipp = time.time() + 1.1
            if 'kraft' in st['art']: await g.finger(420, 120, (6, 200))
            elif 'gehen' in st['art']: await g.finger(420, 200, None, 1)
            elif 'endlos' in st['art']: await g.finger(420, 260, (0, -130))
            elif 'selbst' in st['art']: await g.finger(420, 260); tipp = time.time() + .15
            elif 'dran' in st['art']: await g.triff('#drankarten button.tipp, #drankarten button:not(.weg)')
            elif st['wahl'] and time.time() - t0 > SEK * .5: await g.triff('#wahl button')
            elif st['weiter']: await g.finger(640, 200)
        await asyncio.sleep(.05)
    await bs.send('Tracing.end'); await fertig.wait(); bs.remove_listener('Tracing.dataCollected', an); bs.remove_listener('Tracing.tracingComplete', aus)
    M = [(e['ts'], e['args']) for e in T if e['name'] == 'TileManager::AssignGpuMemoryToTiles' and e.get('args')]; knapp = [t for t, x in M if x.get('had_enough_memory_to_schedule_tiles_needed_now') is False]; t1 = min((t for t, _ in M), default=0)
    titel = await s.evaluate("k=>(Probe.LISTE.find(x=>x.k===k)||{}).t||''", k); fl = await s.evaluate('Spiel._debug.fehlerLog'); o = Image.new('RGB', (W * 4, H + 18), (40, 40, 46))
    for i, x in enumerate(bild): o.paste(x.resize((W - 3, H)), (i * W, 18))
    ImageDraw.Draw(o).text((4, 3), f'{k}: {titel}' + (f'   KNAPP {len(knapp)}x' if knapp else ''), fill=(245, 245, 160)); o.save(AUS / f'{k}.jpg', quality=84); l = lagen[-1] if lagen else {}
    print(('KNAPP  ' if knapp else 'FEHLER ' if fl or g.fehler or not ok else 'ok     ') + f'{k}: {titel}, {len(M)} Zuteilungen' + (f', davon {len(knapp)} zu wenig Speicher, ab Sekunde {(knapp[0] - t1) / 1e6:.1f}' if knapp else '') + f" | zuletzt {l.get('lab')}:{l.get('z')} {l.get('text', '')[:30]!r}" + ('' if ok else ' Knopf verdeckt') + (f' {fl[:2]} {g.fehler[:2]}' if fl or g.fehler else ''), flush=True); g.fehler.clear()


def bogen(ks):
    ks = [k for k in ks if (AUS / f'{k}.jpg').exists()]
    for n in range(0, len(ks), 10):
        im = [Image.open(AUS / f'{k}.jpg') for k in ks[n:n + 10]]; o = Image.new('RGB', (W * 4, sum(i.size[1] for i in im))); y = 0
        for i in im: o.paste(i, (0, y)); y += i.size[1]
        o.save(AUS / f'bogen_{n // 10 + 1:02d}.jpg', quality=80); print(AUS / f'bogen_{n // 10 + 1:02d}.jpg', ' '.join(ks[n:n + 10]))


async def main():
    async with async_playwright() as p:
        g = Geraet(p, '/tmp/ideen/x', DPR, MB); await g.auf(f'http://127.0.0.1:{PORT}/index.html?probe=an&vorspann=aus'); await g.s.wait_for_function("typeof Probe!=='undefined'"); alle = await g.s.evaluate("Probe.LISTE.filter(x=>x.los).map(x=>x.k)"); ks = [k for k in alle if not a or k in a]
        if BOGEN: await g.zu(); return bogen(ks)
        i, n = map(int, TEIL.split('/')); bs = await g.b.new_browser_cdp_session()
        for k in ks[i::n]:
            try: await asyncio.wait_for(eins(g, bs, k), SEK + 40)
            except Exception as e:
                print('ABBRUCH', k, type(e).__name__, str(e)[:160], flush=True); await g.b.close(); await g.auf(f'http://127.0.0.1:{PORT}/index.html?probe=an&vorspann=aus'); bs = await g.b.new_browser_cdp_session()
        await g.zu()
if __name__ == '__main__': asyncio.run(main())
