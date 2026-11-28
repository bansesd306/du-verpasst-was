#!/usr/bin/env python3
"""⚑4 (Philip 28.11.): Hintergrund (und Gesicht) hinter Lynn wird zwischen den Bildern heller/dunkler.

Fassung 2 (28.11. ~23 Uhr, nachdem Philip es im Spiel weiter gesehen hat):
Fassung 1 hat versucht, den CSS-Filter `hell:` nachzurechnen – das stimmte nicht genau genug (im Spiel gemessen:
N14t/s/k Geländer +3…+8, Gesicht +5…+10 Tonwerte). Jetzt ohne Nachrechnen:
  - Totale (gleicher Ausschnitt wie N14): `hell:` wird entfernt, jedes Bild wird direkt (Rohdatei gegen Rohdatei) an N14 angeglichen.
  - Halbnah (gleicher Ausschnitt wie N14c): alle bekommen denselben `hell:`-Wert wie N14c (1.07) und werden direkt an N14c angeglichen.
Angleichen = Tonkurve pro Farbkanal (Quantile), gelernt nur auf Pixeln, die in beiden Bildern dasselbe zeigen
(Hintergrund, Geländer, Lichter, gleich gebliebene Teile von Lynn); 3 Runden. Gilt fürs ganze Bild und für die
Gesichts-Overlays mit dieser Basis. Kein Weichzeichner aufs Bild.
Originale vorher nach bilder_neu/v95_vorfarbe/ (einmalig). Wiederholbar: rechnet immer von den Originalen.
Danach proc/v95_lynnmund.py laufen lassen (Mund-Overlays aus den angeglichenen Bildern). Zurück: --zurueck
"""
import re, sys, os, json, shutil
import numpy as np
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__)); SPIEL = os.path.dirname(HIER)
IMG = os.path.join(SPIEL, 'dist', 'img'); SICH = os.path.join(SPIEL, 'bilder_neu', 'v95_vorfarbe')
BJP = os.path.join(SPIEL, 'bilder.js'); BJ = open(BJP, encoding='utf-8').read()
OV = json.loads(re.search(r'^const OVERLAYS = (\{.*\});$', BJ, re.M).group(1))

GRUPPEN = {   # Hauptbild: (Bilder, hell-Wert danach)
    'N14': ('N14r N14m N14h N14rz N14g N14z N14b N14t N14s N14k N14hh N14gr N14ru N14dw N14zg N14zs N14zb N14lb N14la N14g0 N14g2 N14g3'.split(), None),
    'N14c': ('N14d N14w N14wz LNS LNSt LNSl1 LNSl2 LNSn LNSe'.split(), 1.07),
}
EIGENE_MUENDER = {'N14ms', 'N14hs', 'N14ss', 'N14ks'}   # macht v95_lynnmund.py neu

def datei(c): return re.search(r'\n\s*' + c + r'\s*:\s*\{[^}]*?datei: "img/([^"]+)"', BJ).group(1)

def lies(d):
    q = os.path.join(SICH, d)
    return Image.open(q if os.path.exists(q) else os.path.join(IMG, d))

def klein(im, w=120):   # klein genug, dass Sterne/Bokeh/Wolken-Details sich ausmitteln (Himmel zählt mit)
    im = im.convert('RGB'); return np.asarray(im.resize((w, round(im.height * w / im.width)), Image.BOX), np.float64)

def kurve(a, z):
    """monotone Tonkurve a->z aus gepaarten Werten (Quantile), als Tabelle 0..255"""
    q = np.linspace(.2, 99.8, 120); xa = np.percentile(a, q); xz = np.percentile(z, q)
    xa, i = np.unique(xa, return_index=True); xz = np.maximum.accumulate(xz[i])
    t = np.interp(np.arange(256), xa, xz)
    lo, hi = xa[0], xa[-1]
    if lo >= 1: t[:int(lo)] = np.arange(int(lo)) * (xz[0] / lo)
    if hi < 255: t[int(hi) + 1:] = xz[-1] + (np.arange(int(hi) + 1, 256) - hi) * ((255 - xz[-1]) / max(255 - hi, 1))
    return np.clip(t, 0, 255)

def passe(code, ref):
    A = klein(lies(datei(code))); R = klein(lies(datei(ref)))
    if A.shape != R.shape: A = np.asarray(Image.fromarray(A.astype('uint8')).resize(R.shape[1::-1], Image.BOX), np.float64)
    T = [np.arange(256.0)] * 3; B = A.copy()
    for runde in range(3):
        d = np.abs(B - R).mean(2); m = d < np.percentile(d, 50 if runde else 35)
        T = [kurve(A[..., ch][m], R[..., ch][m]) for ch in range(3)]
        B = np.stack([T[ch][A[..., ch].astype(int)] for ch in range(3)], 2)
    # Rest: Gemini hat den Himmel manchmal anders belichtet als das Geländer -> glattes Korrekturfeld (Normalized
    # Convolution nur über übereinstimmende Pixel). Das ist ein weiches Helligkeitsfeld, das Bild selbst bleibt scharf.
    import cv2
    d = np.abs(B - R).mean(2); m2 = (d < max(np.percentile(d, 75), 10)).astype(np.float32)
    D = (R - B).astype(np.float32); s = A.shape[1] / 14
    num = cv2.GaussianBlur(D * m2[..., None], (0, 0), s); den = cv2.GaussianBlur(m2, (0, 0), s)[..., None]
    feld = num / np.maximum(den, 1e-3)
    C = np.clip(B + feld, 0, 255)
    vorher = np.abs((A - R)[m].mean(0)); nachher = np.abs((C - R)[m].mean(0))
    return (T, feld), vorher, nachher

def anwenden(d, TF, box=None):
    import cv2
    T, feld = TF
    im = lies(d); a = np.asarray(im.convert('RGBA' if im.mode in ('RGBA', 'LA') else 'RGB')).copy()
    h, w = a.shape[:2]
    if box:   # Overlay: Ausschnitt des Korrekturfelds an seiner Stelle im Grundbild
        fh, fw = feld.shape[:2]; X0, Y0, BW, BH = box
        x0, y0, x1, y1 = X0 * fw, Y0 * fh, (X0 + BW) * fw, (Y0 + BH) * fh
        M = np.float32([[(x1 - x0) / w, 0, x0], [0, (y1 - y0) / h, y0]])
        F = cv2.warpAffine(feld, M, (w, h), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)
    else: F = cv2.resize(feld, (w, h), interpolation=cv2.INTER_CUBIC)
    for ch in range(3): a[..., ch] = np.clip(np.round(T[ch][a[..., ch]] + F[..., ch]), 0, 255).astype(np.uint8)
    Image.fromarray(a).save(os.path.join(IMG, d), quality=92, method=6)

def setze_hell(c, h):
    global BJ
    m = re.search(r'(\n\s*' + c + r'\s*:\s*\{)([^}]*)\}', BJ); body = m.group(2)
    body = re.sub(r',\s*hell: [\d.]+', '', body)
    if h: body = body.rstrip() + f', hell: {h} '
    BJ = BJ[:m.start(2)] + body + BJ[m.end(2):]

def main():
    os.makedirs(SICH, exist_ok=True)
    if '--zurueck' in sys.argv:
        for d in os.listdir(SICH):
            if d.endswith('.webp'): shutil.copy2(os.path.join(SICH, d), os.path.join(IMG, d)); print('zurück', d)
        return
    bericht = []
    for ref, (codes, hell) in GRUPPEN.items():
        if hell: setze_hell(ref, hell)
        for c in codes:
            T, v, n = passe(c, ref); f = datei(c)
            ovs = [o + '.webp' for o, x in OV.items() if x['basis'] == c and o not in EIGENE_MUENDER]
            for d in [f] + ovs:
                if not os.path.exists(os.path.join(SICH, d)): shutil.copy2(os.path.join(IMG, d), os.path.join(SICH, d))
                anwenden(d, T, None if d == f else OV[d[:-5]]['box'])
            setze_hell(c, hell)
            z = f'{c:6s} ({f:11s}) an {ref:4s}: mittlere Abweichung R/G/B vorher {np.round(v,1)} -> nachher {np.round(n,1)}' + (f'  + {",".join(ovs)}' if ovs else '')
            print(z); bericht.append(z)
    open(BJP, 'w', encoding='utf-8').write(BJ)
    open(os.path.join(SICH, 'bericht.txt'), 'w').write('\n'.join(bericht) + '\n')

if __name__ == '__main__': main()
