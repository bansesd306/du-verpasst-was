"""Kante zwischen Bild und gefülltem Rand (25.12.2026, Probe „breit“): Hört ein Licht, ein Schleier oder ein Effekt genau an der Bildkante auf,
sieht man dort eine senkrechte Linie. Der Test spielt die Vorführung jeder Idee im Format von Philips Handy (833 × 385) und misst den Sprung an beiden Kanten
gegen die Stellen daneben.

  python3 t_kante.py [--port 8820] [--q probe=an] [--sek 9] [--aus ORDNER] [--teil 1/2] [KÜRZEL oder @LABEL …]      ohne Namen: alle Ideen mit Vorführung"""
import io, pathlib, sys, time
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
a = sys.argv[1:]
def opt(n, d):
    if n in a: i = a.index(n); v = a[i + 1]; del a[i:i + 2]; return v
    return d
PORT, Q, SEK, AUS, TEIL = opt('--port', '8820'), opt('--q', 'probe=an'), float(opt('--sek', '9')), pathlib.Path(opt('--aus', '/tmp/kante')), opt('--teil', '1/1')
AUS.mkdir(parents=True, exist_ok=True)

def kante(b, rx):
    x = np.asarray(b, dtype=np.float32)[4:-4]; k = np.ones(13) / 13; x = np.apply_along_axis(lambda z: np.convolve(z, k, 'valid'), 0, x)[::6]   # senkrecht glätten: nur lange Linien zählen
    f = lambda p: np.convolve(np.abs(x[:, p + 2] - x[:, p - 2]).mean(axis=1), np.ones(8) / 8, 'valid'); r = []   # je 48 Zeilen: eine Kante muss nicht über die ganze Höhe gehen
    for p in (round(rx), round(b.width - rx)):
        hier = np.max([f(p + i) for i in (-1, 0, 1)], axis=0); daneben = np.max([f(p + i) for i in (-16, -12, -9, 9, 12, 16)], axis=0); i = int(np.argmax(hier - daneben)); r.append((float(hier[i] - daneben[i]), float(hier[i]), float(daneben[i])))
    return max(r)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--no-sandbox', '--mute-audio', '--override-use-software-gl-for-tests', '--enable-gpu', '--ignore-gpu-blocklist'])
    def seite():
        s = b.new_page(viewport={'width': 833, 'height': 385}, has_touch=True, is_mobile=True); s.goto(f'http://localhost:{PORT}/index.html?{Q}&vorspann=aus'); s.wait_for_timeout(1800)
        s.add_style_tag(content='#probeknopf,#sprungknopf,#fehlerknopf,#stoppuhr,#vollbild,.vollknopf{display:none!important}'); return s
    s = seite(); L = a or s.evaluate("[...document.querySelectorAll('.pm-z[data-k]')].filter(z=>z.querySelector('.pm-los')).map(z=>z.dataset.k)"); s.close(); i, n = map(int, TEIL.split('/')); L = L[i - 1::n]
    for k in L:
        s = seite(); F = []; s.on('pageerror', lambda e: F.append(str(e)[:120])); schlimm = (-99,)
        try:
            if k[0] == '@': s.evaluate("k=>{Spiel._debug.setSchnell(false);Spiel._debug.neustart(k,V=>{V.uhr=1318;V.uhr_zeigen=true},true)}", k[1:])
            else: s.evaluate("k=>document.querySelector(`.pm-z[data-k=\"${k}\"] .pm-los`).click()", k)
            t0 = time.time()
            while time.time() - t0 < SEK:
                s.wait_for_timeout(450); bild = Image.open(io.BytesIO(s.screenshot(type='jpeg', quality=92))).convert('RGB'); rx = s.evaluate("Breit.rx*document.getElementById('buehne').getBoundingClientRect().width/1920"); w = kante(bild, rx)
                if w > schlimm[:3]: schlimm = (*w, bild)
                s.evaluate("()=>{if(document.querySelector('#weiter.an'))Spiel._debug.tippen()}")
            schlimm[3].save(AUS / f'{k.strip("@")}.jpg', quality=88); print(f'{schlimm[0]:6.1f}  {k}: Sprung {schlimm[1]:.1f}, daneben {schlimm[2]:.1f}' + ('  <<<' if schlimm[0] > 4 else '') + (f' FEHLER {F}' if F else ''), flush=True)
        except Exception as e: print(f'{k}: {str(e)[:120]}', flush=True)
        s.close()
    b.close()
