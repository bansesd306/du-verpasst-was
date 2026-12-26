"""Reicht der Grafikspeicher in den Hauptszenen? (26.12.2026) Philips Handy: dpr 3,75, 256 MB für Kacheln, echte Berührungen.
Spielt ab jeder Stelle SEK Sekunden, zählt fehlende Kacheln (dann wird etwas schwarz) und misst den ganzen Grafikspeicher samt Flächen der Tiefe.

  python3 t_kacheln.py [--port 8820] [--mb 256] [--dpr 3.75] [--sek 40] [--aus /tmp/kacheln] LABEL JSON [LABEL JSON …]
"""
import asyncio, collections, io, json, pathlib, sys, time
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
from t_handy import Geraet
a = sys.argv[1:]
def opt(n, d):
    if n in a: i = a.index(n); v = a[i + 1]; del a[i:i + 2]; return v
    return d
PORT, MB, DPR, SEK, AUS = opt('--port', '8820'), int(opt('--mb', '256')), float(opt('--dpr', '3.75')), float(opt('--sek', '40')), pathlib.Path(opt('--aus', '/tmp/kacheln')); AUS.mkdir(exist_ok=True, parents=True)


def mbyte(e):
    """Größe aller Texturen und Flächen im Grafikprozess aus einem Speicherabzug"""
    al = e['args'].get('dumps', {}).get('allocators', {}); s = collections.Counter()
    for k, v in al.items():
        g = v.get('attrs', {}).get('size', {}).get('value')
        if g and k.startswith('gpu/') and k.count('/') == 1: s[k] += int(g, 16) / 1048576
    return s


async def eins(p, lab, V):
    g = Geraet(p, AUS / 'x', DPR, MB); await g.auf(f'http://127.0.0.1:{PORT}/index.html?probe=an&vorspann=aus'); s = g.s; bs = await g.b.new_browser_cdp_session()
    await s.wait_for_function("!!document.querySelector('#zimmer.an')", timeout=40000); await asyncio.sleep(.6); await g.finger(300, 300); await asyncio.sleep(1.1); await g.triff('#z-menue .spielen'); await asyncio.sleep(1.2)
    T = []; fertig = asyncio.Event(); bs.on('Tracing.dataCollected', lambda e: T.extend(e['value'])); bs.on('Tracing.tracingComplete', lambda e: fertig.set())
    await bs.send('Tracing.start', {'transferMode': 'ReportEvents', 'traceConfig': {'includedCategories': ['cc', 'blink.user_timing', 'disabled-by-default-memory-infra']}})
    await s.evaluate("a=>Spiel._debug.neustart(a[0],V=>Object.assign(V,{uhr_zeigen:true},JSON.parse(a[1])),true)", [lab, V]); await s.evaluate("Tiefe._immer && Tiefe._immer(true)"); t0 = time.time(); tipp = t0 + 1; foto = t0 + 1.5; lagen = []; bilder = []
    while time.time() - t0 < SEK:
        st = await s.evaluate("""()=>{const q=x=>document.querySelector(x);return {lab:(Object.entries(Spiel.labels).filter(([k,v])=>v<=Spiel.pc).sort((a,b)=>b[1]-a[1])[0]||[''])[0],art:document.body.className+' '+(q('#buehne')||{}).className}}"""); la = await g.lage()
        if time.time() > foto:
            foto = time.time() + 2.4; n = len(bilder); await s.evaluate("n=>performance.mark('B'+n)", n); lagen.append(la); await bs.send('Tracing.requestMemoryDump', {'deterministic': False, 'levelOfDetail': 'light'}) if n % 3 == 1 else None
            bilder.append(Image.open(io.BytesIO(await s.screenshot(type='jpeg', quality=70))).convert('RGB').resize((416, 192)))
        if time.time() > tipp:
            tipp = time.time() + .9
            if 'kraft' in la['art']: await g.finger(420, 120, (6, 240))
            elif 'gehen' in la['art']: await g.finger(420, 250, None, 1.4)
            elif 'endlos' in la['art']: await g.finger(420, 260, (0, -130))
            elif 'selbst' in la['art']: await g.finger(420, 260); tipp = time.time() + .15
            elif 'dran' in la['art']: await g.triff('#drankarten button.tipp, #drankarten button:not(.weg)')
            elif 'hinlegen' in la['art']: await g.triff('#hinlegen button')
            elif la['wahl']: await g.triff('#wahl button')
            else: await g.finger(640, 150)
        await asyncio.sleep(.05)
    await bs.send('Tracing.end'); await asyncio.wait_for(fertig.wait(), 25)
    M = [(e['ts'], e['args']) for e in T if e['name'] == 'TileManager::AssignGpuMemoryToTiles' and e.get('args')]; knapp = [t for t, x in M if x.get('had_enough_memory_to_schedule_tiles_needed_now') is False]
    marke = sorted((e['ts'], int(e['name'][1:])) for e in T if e['name'][:1] == 'B' and e['name'][1:].isdigit())
    sp = [mbyte(e) for e in T if e.get('ph') == 'v']; sp = [x for x in sp if x]; hoch = max((sum(x.values()) for x in sp), default=0); fl = max((x.get('gpu/shared_images', 0) for x in sp), default=0)
    wo = collections.Counter(); zu = set()
    for t in knapp:
        n = max([k for m, k in marke if m <= t] or [0]); zu.add(n); wo[f"{lagen[n]['lab']}:{lagen[n]['z']} {lagen[n]['bild']}"] += 1
    fehl = await s.evaluate('Spiel._debug.fehlerLog'); breite = await s.evaluate("[...document.querySelectorAll('canvas.tiefe')].map(c=>c.width)")
    print(('KNAPP ' if knapp else 'ok    ') + f'{lab} → {lagen[-1]["lab"]}:{lagen[-1]["z"]}, {len(M)} Zuteilungen' + (f', {len(knapp)} zu wenig: {dict(wo)}' if knapp else '') + f' | Grafikspeicher höchstens {hoch:.0f} MB (Flächen {fl:.0f}) | Tiefe rechnet mit {breite}' + (f' | Fehler {g.fehler[:2]} {fehl[:2]}' if g.fehler or fehl else ''), flush=True)
    sicht = sorted(zu) if zu else list(range(0, len(bilder), max(1, len(bilder) // 8)))[:8]; o = Image.new('RGB', (4 * 418, ((len(sicht) + 3) // 4) * 208), (40, 40, 46)); d = ImageDraw.Draw(o)
    for i, n in enumerate(sicht): o.paste(bilder[n], (i % 4 * 418, i // 4 * 208 + 14)); d.text((i % 4 * 418 + 3, i // 4 * 208 + 1), f"{lagen[n]['lab']}:{lagen[n]['z']} {lagen[n]['bild']}" + (' KNAPP' if n in zu else ''), fill=(255, 240, 150))
    o.save(AUS / f'{lab}.jpg', quality=82); await g.zu()


async def main():
    async with async_playwright() as p:
        for i in range(0, len(a), 2):
            try: await asyncio.wait_for(eins(p, a[i], a[i + 1]), SEK + 70)
            except Exception as e: print('ABBRUCH', a[i], type(e).__name__, str(e)[:200], flush=True)
if __name__ == '__main__': asyncio.run(main())
