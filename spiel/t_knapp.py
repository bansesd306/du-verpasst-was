"""Wenig Grafikspeicher (25.12.2026, Philip: „manche Bereiche einfach schwarz beim Ranzoomen, manches verschwindet“).
Am Handy hat der Browser für alle Ebenen zusammen nur wenig Grafikspeicher. Wird er knapp, bleiben Kacheln leer: schwarze Rechtecke, Dinge verschwinden.
Dieser Test filmt Szenen mit künstlich knappem Speicher (Chrome-Schalter) bei echter Auflösung (Samsung quer, dpr 2,8) und vergleicht mit reichlich Speicher.

  python3 t_knapp.py [--port 8820] [--mb 24] [--q probe=an] [--sek 9] [--aus ORDNER] NAME …
NAME = menue (Start, Menü, „Spielen“), Kürzel einer Idee oder @LABEL. Gemeldet wird der größte Anteil leerer (ganz schwarzer) Kacheln 16 × 16 in einem Bild."""
import asyncio, base64, io, pathlib, sys, time
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
a = sys.argv[1:]
def opt(n, d):
    if n in a: i = a.index(n); v = a[i + 1]; del a[i:i + 2]; return v
    return d
PORT, MB, Q, SEK, AUS = opt('--port', '8820'), opt('--mb', '24'), opt('--q', 'probe=an'), float(opt('--sek', '9')), opt('--aus', '')
# Mit Android-Kennung, sonst läuft das Spiel ohne Sparmodus und misst etwas anderes als am Handy
UA = 'Mozilla/5.0 (Linux; Android 14; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36'
ARG = ['--no-sandbox', '--mute-audio', '--override-use-software-gl-for-tests', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization']

def leer(b):
    x = np.asarray(b)[:384, :832].max(axis=2); return float((x.reshape(24, 16, 52, 16).max(axis=(1, 3)) <= 4).mean())

async def film(p, name, mb):
    b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=ARG + [f'--force-gpu-mem-available-mb={mb}'])
    c = await b.new_context(viewport={'width': 833, 'height': 385}, has_touch=True, is_mobile=True, device_scale_factor=2.8125, user_agent=UA); s = await c.new_page(); fehler = []; s.on('pageerror', lambda e: fehler.append(str(e)[:120]))
    await s.goto(f'http://localhost:{PORT}/index.html?{Q}&vorspann=aus'); await s.wait_for_timeout(2000); cd = await c.new_cdp_session(s); F = []
    async def ack(e):
        F.append((time.time(), e['data']))
        try: await cd.send('Page.screencastFrameAck', {'sessionId': e['sessionId']})
        except Exception: pass   # Browser ist schon zu
    cd.on('Page.screencastFrame', lambda e: asyncio.ensure_future(ack(e))); await cd.send('Page.startScreencast', {'format': 'jpeg', 'quality': 60, 'maxWidth': 833, 'maxHeight': 385, 'everyNthFrame': 2})
    if name == 'menue':
        await s.touchscreen.tap(300, 300); await s.wait_for_timeout(int(SEK * 400)); await s.evaluate("document.querySelector('#zimmer [data-t=\"Spielen\"]').click()"); await s.wait_for_timeout(int(SEK * 600))
    else:
        if name[0] == '@': await s.evaluate("k=>{Spiel._debug.setSchnell(false);Spiel._debug.neustart(k,V=>{V.uhr=1318;V.uhr_zeigen=true},true)}", name[1:])
        else: await s.evaluate("k=>document.querySelector(`.pm-z[data-k=\"${k}\"] .pm-los`).click()", name)
        t0 = time.time()
        while time.time() - t0 < SEK:
            await s.wait_for_timeout(700); await s.evaluate("()=>{if(document.querySelector('#weiter.an'))Spiel._debug.tippen()}")
    await cd.send('Page.stopScreencast'); await b.close()
    B = [Image.open(io.BytesIO(base64.b64decode(d))).convert('RGB') for _, d in F]; B = [x if x.size == (833, 385) else x.resize((833, 385)) for x in B]
    return B, fehler

async def main():
    async with async_playwright() as p:
        for n in a:
            try: (k, fe), (v, _) = await film(p, n, MB), await film(p, n, 4096)
            except Exception as e: print(f'{n}: {str(e)[:120]}', flush=True); continue
            lk, lv = [leer(x) for x in k], [leer(x) for x in v]; mk, mv = max(lk or [0]), max(lv or [0])
            # Schwarzblenden gibt es in beiden: verglichen wird, wie viele Bilder teilweise leer sind
            tk, tv = [sum(.04 < x < .97 for x in l) / max(1, len(l)) for l in (lk, lv)]
            print(f'{n}: {len(k)} Bilder, teilweise leer {tk:.0%} (reichlich Speicher: {tv:.0%}), größter Anteil {mk:.0%} / {mv:.0%}' + ('  <<<' if tk > tv + .08 else '') + (f' FEHLER {fe}' if fe else ''), flush=True)
            if AUS:
                pathlib.Path(AUS).mkdir(parents=True, exist_ok=True); z = max(1, len(k) // 9); w = Image.new('RGB', (1500, 693))
                for i, x in enumerate(k[::z][:9]): w.paste(x.resize((500, 231)), (i % 3 * 500, i // 3 * 231))
                w.save(pathlib.Path(AUS) / f'{n.strip("@")}.jpg', quality=80)
asyncio.run(main())
