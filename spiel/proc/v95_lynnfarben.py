#!/usr/bin/env python3
"""⚑4 (Philip 28.11.): Hintergrundfarben hinter Lynn springen leicht zwischen den Bildern.

Gleicht jedes Lynn-Bild per Programm an ein Hauptbild derselben Einstellung an:
  - Totale (gleicher Ausschnitt wie N14)        -> Hauptbild N14
  - Halbnah (gleicher Ausschnitt wie LNN2/N14c)  -> Hauptbild N14c
Es wird gemessen, wie das Bild im Spiel WIRKT (inkl. Filter `hell:` aus bilder.js),
dann pro Farbkanal Verstärkung + Versatz auf den Pixeln geschätzt, die zum Hintergrund
gehören (Lynn selbst wird über die Abweichung ausgeschlossen, 3 Runden).
Die Korrektur wird auf die Rohdatei gerechnet (der `hell:`-Filter bleibt), und gleich
auf die Gesichts-Overlays mit dieser Basis. Kein Weichzeichner.

Originale vorher nach bilder_neu/v95_vorfarbe/ (einmalig). Wiederholbar: rechnet immer
von den gesicherten Originalen aus. Zurück: --zurueck
"""
import re, sys, os, json, shutil
import numpy as np
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__)); SPIEL = os.path.dirname(HIER)
IMG = os.path.join(SPIEL, 'dist', 'img'); SICH = os.path.join(SPIEL, 'bilder_neu', 'v95_vorfarbe')
BJ = open(os.path.join(SPIEL, 'bilder.js'), encoding='utf-8').read()
OV = json.loads(re.search(r'^const OVERLAYS = (\{.*\});$', BJ, re.M).group(1))

GRUPPEN = {
    'N14': 'N14r N14m N14h N14rz N14g N14z N14b N14t N14s N14k N14hh N14gr N14ru N14dw N14zg N14zs N14zb N14lb N14la'.split(),
    'N14c': 'N14d N14w N14wz LNS LNSt LNSl1 LNSl2 LNSn LNSe'.split(),
}
SCHWELLE = 2.5 / 255   # nur korrigieren, wenn ein Kanal im Mittel um mehr als 2,5 Tonwerte abweicht

def eintrag(c):
    b = re.search(r'\n\s*' + c + r'\s*:\s*\{([^}]*)\}', BJ).group(1)
    f = re.search(r'datei: "img/([^"]+)"', b).group(1); h = re.search(r'hell: ([\d.]+)', b)
    return f, (float(h.group(1)) if h else None)

def filtermatrix(h):
    """CSS saturate(.94) contrast(1.03) brightness(h) als affine Abbildung x -> M x + t."""
    if not h: return np.eye(3), np.zeros(3)
    L = np.array([.2126, .7152, .0722]); S = .94
    Ms = S * np.eye(3) + (1 - S) * np.outer(np.ones(3), L)   # Chrome-Matrix für saturate (Näherung)
    M = h * 1.03 * Ms; t = h * (.5 - .5 * 1.03) * np.ones(3)
    return M, t

def lies(datei):
    q = os.path.join(SICH, datei)
    return Image.open(q if os.path.exists(q) else os.path.join(IMG, datei)).convert('RGB')

def klein(im, w=240):
    h = round(im.height * w / im.width); return np.asarray(im.resize((w, h), Image.BOX), np.float64) / 255

def passe(code, ref):
    f, h = eintrag(code); fr, hr = eintrag(ref)
    M, t = filtermatrix(h); Mr, tr = filtermatrix(hr)
    A = klein(lies(f)); R = klein(lies(fr))
    if A.shape != R.shape: A = np.asarray(Image.fromarray((A * 255).astype('uint8')).resize(R.shape[1::-1], Image.BOX), np.float64) / 255
    Ae = A @ M.T + t; Re = R @ Mr.T + tr          # wie es im Spiel wirkt
    # Ziel in Roh-Koordinaten dieses Bildes: M x' + t = Re  ->  x' = M^-1 (Re - t)
    Z = (Re - t) @ np.linalg.inv(M).T
    a = A.reshape(-1, 3); z = Z.reshape(-1, 3); maske = np.ones(len(a), bool)
    for _ in range(3):
        k = []
        for ch in range(3):
            X = np.stack([a[maske, ch], np.ones(maske.sum())], 1)
            k.append(np.linalg.lstsq(X, z[maske, ch], rcond=None)[0])
        k = np.array(k); fit = a * k[:, 0] + k[:, 1]
        r = np.abs(fit - z).mean(1); maske = r < max(np.percentile(r, 45), 1e-4)
    vorher = np.abs((Ae - Re).reshape(-1, 3)[maske].mean(0)); nachher_e = (fit @ M.T + t)
    nachher = np.abs((nachher_e - Re.reshape(-1, 3))[maske].mean(0))
    return k, vorher, nachher, maske.mean()

def anwenden(datei, k):
    a = np.asarray(lies(datei), np.float64) / 255
    a = np.clip(a * k[:, 0] + k[:, 1], 0, 1)
    Image.fromarray((a * 255 + .5).astype('uint8')).save(os.path.join(IMG, datei), quality=92, method=6)

def main():
    os.makedirs(SICH, exist_ok=True)
    if '--zurueck' in sys.argv:
        for d in os.listdir(SICH): shutil.copy2(os.path.join(SICH, d), os.path.join(IMG, d)); print('zurück', d)
        return
    bericht = []
    for ref, codes in GRUPPEN.items():
        for c in codes:
            k, v, n, anteil = passe(c, ref); f, _ = eintrag(c)
            tun = v.max() > SCHWELLE
            ovs = [o + '.webp' for o, x in OV.items() if x['basis'] == c]
            zeile = f'{c:6s} ({f:11s}) gegen {ref:4s}: Abweichung Hintergrund R/G/B vorher {np.round(v*255,1)} -> nachher {np.round(n*255,1)}  ' \
                    f'Hintergrund-Anteil {anteil:.0%}  ' + ('KORRIGIERT' + (' + ' + ','.join(ovs) if ovs else '') if tun else 'passt schon')
            zeile += f'  k={np.round(k,3).tolist()}'; print(zeile); bericht.append(zeile)
            if not tun: continue
            for d in [f] + ovs:
                if not os.path.exists(os.path.join(SICH, d)): shutil.copy2(os.path.join(IMG, d), os.path.join(SICH, d))
                anwenden(d, k)
    open(os.path.join(SICH, 'bericht.txt'), 'w').write('\n'.join(bericht) + '\n')

if __name__ == '__main__': main()
