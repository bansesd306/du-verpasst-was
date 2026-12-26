"""Spielstand mit echtem Finger (26.12.2026): irgendwo mitten im Spiel weggehen, App neu öffnen, „Weiter“ antippen. Ist man wieder genau dort, und wie sieht der Moment aus?
(t_stand.py vergleicht Zeile für Zeile im Schnelldurchlauf; hier läuft alles in echter Zeit, mit Fingertipps, auch mitten in Bewegungen, Chats und Filmen.)

  python3 t_platz.py [--port 8820] [--teil 0/4] [--art weiter|platz] [--drossel 1] [--sek 0] [LABEL …]     → /tmp/platz/<LABEL>.jpg: vorher | Laden … | danach | nächster Tipp
weiter = der von selbst gesicherte Stand (Seite wird geschlossen und neu geöffnet) · platz = über Verlauf → Speichern → Platz 1, dann Menü → Spielstände → Laden
"""
import asyncio, bisect, io, json, pathlib, random, sys, time
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
import t_handy
from t_handy import Geraet, spiele
a = sys.argv[1:]
def opt(n, d):
    if n in a: i = a.index(n); v = a[i + 1]; del a[i:i + 2]; return v
    return d
PORT, TEIL, ART, DROSSEL, SEK = opt('--port', '8820'), opt('--teil', '0/1'), opt('--art', 'weiter'), float(opt('--drossel', '1')), float(opt('--sek', '0'))
P, Z, W, M = '{"typ":"party","uhr":1300,"weg":"A"}', '{"typ":"zuhause","uhr":1290,"weg":"A"}', '{"typ":"party","uhr":1480,"weg":"C","lynn":"geschaut"}', '{"typ":"zuhause","uhr":4860,"weg":"A","lernstand":4}'
FAELLE = [('PROLOG', '{}', 9), ('S18', Z, 7), ('L1', Z, 11), ('L3', Z, 14), ('L5', Z, 9), ('KAP2_B', '{"typ":"zuhause","uhr":1330,"weg":"B"}', 12), ('AUFBRUCH_GEHEN', P, 17), ('W1', P, 6), ('PARTY_ANKUNFT', P, 10), ('KUECHE', P, 8), ('TANZ', P, 12), ('TANZ_SHOW', P, 9),
    ('BALKON', P, 15), ('GM_START', P, 14), ('NACHT_ZUHAUSE', Z, 12), ('NACHT_PARTY', W, 13), ('SAMSTAG', Z, 11), ('SAMSTAG_1420', W, 14), ('SONNTAG', M, 13), ('SONNTAGNACHT', M, 16), ('MONTAG', M, 15), ('ENDE_TWIST', M, 9), ('AFTERPARTY', W, 10), ('MONOLOG', W, 8)]
LAGE2 = "()=>{const e=document.querySelector('#handy .app.an');return {inhalt:e&&Handy.offen?e.innerText.replace(/\\s+/g,' ').slice(-160):'',musik:Ton.stand?JSON.stringify(Ton.stand()):'',karte:document.querySelector('#karte.an')?document.querySelector('#karte').innerText.replace(/\\s+/g,' '):''}}"


async def menue(g):
    await g.s.wait_for_function("document.querySelector('#zimmer').classList.contains('an')", timeout=30000); await asyncio.sleep(.5); await g.finger(300, 300); await asyncio.sleep(1.1)

async def eins(p, lab, v, sek):
    aus = pathlib.Path(f'/tmp/platz/{lab}'); aus.mkdir(parents=True, exist_ok=True); [f.unlink() for f in (aus / 'b').glob('*.jpg')] if (aus / 'b').exists() else None
    g = Geraet(p, aus, 1); await g.auf(f'http://127.0.0.1:{PORT}/index.html?probe=an&vorspann=aus'); s = g.s; g.t0 = time.time()
    await spiele(g, 'frei', (lab, v), None, .5, 4.5 + (SEK or sek)); bild = lambda: s.screenshot(type='jpeg', quality=80); auf = lambda b: Image.open(io.BytesIO(b)).convert('RGB')
    if ART == 'platz':
        if not await s.evaluate("(e=>!!e&&e.getClientRects().length>0&&+getComputedStyle(e).opacity>.2)(document.querySelector('#verlaufknopf'))"): print(f'       {lab}: hier gibt es gerade keinen Verlauf'); return await g.zu()
        await g.triff('#verlaufknopf'); await asyncio.sleep(.7)
    vor, v2, A = await g.lage(), await s.evaluate(LAGE2), auf(await bild())
    if ART == 'platz':
        ok = await g.triff('#verlauf .v-platz'); await asyncio.sleep(.6)
        if not ok: print(f'       {lab}: Speichern nicht da oder verdeckt'); return await g.zu()
        await g.triff('#platz .pl-k .pl-b'); await asyncio.sleep(.8); C0 = auf(await bild()); await g.triff('#platz .pl-zu'); await asyncio.sleep(.6); offen = await s.evaluate("document.querySelector('#verlauf').classList.contains('an')")
        if offen: await g.triff('#verlauf .zu'); await asyncio.sleep(.4)
    else: C0 = None
    await s.goto('about:blank'); await asyncio.sleep(.3); await s.goto(f'http://127.0.0.1:{PORT}/index.html?probe=an&vorspann=aus'); await menue(g)
    if DROSSEL > 1: await g.cd.send('Emulation.setCPUThrottlingRate', {'rate': DROSSEL})
    knopf = await s.evaluate("[...document.querySelectorAll('#z-menue button')].filter(b=>b.getClientRects().length).map(b=>b.textContent)"); await g.film(); await asyncio.sleep(.2); M0 = auf(await bild())
    if ART == 'platz': await g.triff('#z-platzk'); await asyncio.sleep(1); await g.triff('#platz .pl-k .pl-b'); await asyncio.sleep(.5); M0 = auf(await bild()); await g.triff('#platz .pl-los')
    else: await g.triff('#z-menue button:not(.spielen)' if not await s.evaluate("[...document.querySelectorAll('#z-menue button')].some(b=>/Weiter/.test(b.textContent)&&b.classList.contains('spielen'))") else '#z-menue .spielen')
    t1 = time.time(); fertig = 0
    while time.time() - t1 < 40:
        if await s.evaluate("!Spiel.flug&&!!document.querySelector('#platzschirm')&&!document.querySelector('#platzschirm').classList.contains('an')"): fertig = time.time() - t1; break
        await asyncio.sleep(.05)
    await asyncio.sleep(1.6); nach, n2, B = await g.lage(), await s.evaluate(LAGE2), auf(await bild()); weiter = nach
    for _ in range(4):   # erster Tipp zeigt oft nur den ganzen Text
        await g.finger(640, 200); await asyncio.sleep(1.3); weiter = await g.lage()
        if weiter['z'] != nach['z'] or weiter['wahl'] or weiter['art']: break
    D = auf(await bild()); fl = await s.evaluate('Spiel._debug.fehlerLog'); await g.zu()
    d = [f'{k}: {str(vor[k])[:70]} → {str(nach[k])[:70]}' for k in ('lab', 'z', 'uhr', 'bild', 'name', 'text', 'wahl', 'handy', 'schwarz', 'karte', 'art') if vor[k] != nach[k]] + [f'{k}: {str(v2[k])[-90:]} → {str(n2[k])[-90:]}' for k in v2 if v2[k] != n2[k]]
    F = sorted((aus / 'b').glob('*.jpg')); T = [int(f.stem) / 1000 for f in F]; ende = t1 - g.t0 + fertig; holz = [auf(F[max(0, bisect.bisect_right(T, ende + x) - 1)].read_bytes()) for x in (-.55, -.4, -.25, -.1, .05, .3)] if F else []
    reihe = [A] + ([C0] if C0 else []) + [M0] + holz + [B, D]; w = 416; bg = Image.new('RGB', (w * 5, (192 + 16) * ((len(reihe) + 4) // 5)), (40, 40, 46)); z = ImageDraw.Draw(bg); namen = ['vorher'] + (['gespeichert'] if C0 else []) + ['Menü'] + ['Laden'] * len(holz) + ['danach', 'nach einem Tipp']
    for i, x in enumerate(reihe): bg.paste(x.resize((w - 4, 190)), (i % 5 * w, i // 5 * 208 + 16)); z.text((i % 5 * w + 4, i // 5 * 208 + 2), f'{lab} {namen[i]}', fill=(240, 240, 160))
    bg.save(f'/tmp/platz/{lab}.jpg', quality=80); weg = weiter['z'] == nach['z'] and not weiter['wahl'] and not weiter['art']
    print(f"{'ok    ' if not d and fertig and not weg else 'ANDERS'} {lab}:{vor['z']} geladen in {fertig:.1f} s, danach {weiter['lab']}:{weiter['z']} {weiter['text'][:30]!r}" + (' STEHT' if weg else '') + (f' Menü {knopf}' if not fertig else '') + (' ‖ ' + ' ‖ '.join(d) if d else '') + (f' FEHLER {fl[:2]} {g.fehler[:2]}' if fl or g.fehler else ''), flush=True)


async def main():
    i, n = map(int, TEIL.split('/')); fall = [f for f in FAELLE if not a or f[0] in a][i::n]
    async with async_playwright() as p:
        for f in fall:
            try: await eins(p, *f)
            except Exception as e: print('ABBRUCH', f[0], str(e)[:200], flush=True)
if __name__ == '__main__': asyncio.run(main())
