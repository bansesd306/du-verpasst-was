#!/usr/bin/env python3
"""⚑4, dritter Anlauf (Philip 28.11. 23 Uhr): „der Hintergrund ist immer noch unterschiedlich hell und dunkel,
weil da verschiedene Teile heller und dunkler sind“ – Gemini hat in jedem Lynn-Bild Himmel, Wolken und Lichter
der Stadt etwas anders gemalt. Angleichen der Helligkeit reicht dafür nicht.

Lösung: alle Totalen bekommen GENAU denselben Hintergrund. Als Hintergrund dient der leere Balkon N15
(gleicher Blick, ohne Lynn), ausgerichtet auf N14 und in der Helligkeit an N14 angeglichen. Aus jedem Lynn-Bild
wird nur Lynn selbst genommen (Maske = Unterschied zum leeren Balkon, Löcher gefüllt, weicher Rand von 2–3 px)
und auf diesen Hintergrund gesetzt. Kein Weichzeichner aufs Bild.

Reihenfolge: v96_bilder.py → v95_lynnfarben.py → v97_lynnhintergrund.py → v95_lynnmund.py
Originale von N14/N15 (die v95 nicht anfasst) vorher nach bilder_neu/v97_vorher/. Masken zur Kontrolle nach
bilder_neu/v97_masken/. Wiederholbar.
"""
import os, sys, shutil, re
import cv2, numpy as np
HIER = os.path.dirname(os.path.abspath(__file__)); SPIEL = os.path.dirname(HIER)
sys.path.insert(0, HIER)
from varianten import ausrichten
IMG = os.path.join(SPIEL, 'dist', 'img'); SICH = os.path.join(SPIEL, 'bilder_neu', 'v97_vorher'); MASK = os.path.join(SPIEL, 'bilder_neu', 'v97_masken')
BJ = open(os.path.join(SPIEL, 'bilder.js'), encoding='utf-8').read()
CODES = 'N14 N14r N14m N14h N14rz N14g N14z N14b N14t N14s N14k N14hh N14gr N14ru N14dw N14zg N14zs N14zb N14lb N14la N14g0 N14g2 N14g3'.split()

def datei(c): return re.search(r'\n\s*' + c + r'\s*:\s*\{[^}]*?datei: "img/([^"]+)"', BJ).group(1)
def lies(d, sichern=False):
    q = os.path.join(SICH, d)
    if sichern and not os.path.exists(q): shutil.copy2(os.path.join(IMG, d), q)
    return cv2.imread(q if sichern else os.path.join(IMG, d))
def schreibe(d, im):
    from PIL import Image
    Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGR2RGB)).save(os.path.join(IMG, d), 'WEBP', quality=90, method=6)

def tonkurve(a, z):
    q = np.linspace(.2, 99.8, 120); xa = np.percentile(a, q); xz = np.percentile(z, q)
    xa, i = np.unique(xa, return_index=True); xz = np.maximum.accumulate(xz[i])
    return np.clip(np.interp(np.arange(256), xa, xz), 0, 255)

def lynn_maske(P, plate):
    a = cv2.GaussianBlur(P, (0, 0), 1.5).astype(np.int16); b = cv2.GaussianBlur(plate, (0, 0), 1.5).astype(np.int16)
    d = np.abs(a - b).max(2)
    m = (d > 18).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25)))
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    # nur Lynn: größte Fläche + was direkt daran hängt (Hände, Becher); lose Flecken (z. B. Gemini-Geisterbild,
    # anders gemalte Lichter) bleiben Hintergrund
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    keep = np.zeros_like(m)
    if n > 1:
        g = 1 + int(np.argmax(st[1:, 4])); keep[lab == g] = 1
        nah = cv2.dilate(keep, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41)))
        for i in range(1, n):
            if i != g and st[i, 4] > m.size * .0005 and nah[lab == i].any(): keep[lab == i] = 1
    # Löcher füllen (z. B. Pullover-Stellen, die zufällig wie der Hintergrund aussehen) – aber nicht das Geländer vor ihr:
    # nur Löcher, die NICHT dem leeren Balkon gleichen, werden gefüllt
    ff = keep.copy(); h, w = ff.shape; z = np.zeros((h + 2, w + 2), np.uint8); cv2.floodFill(ff, z, (0, 0), 1)
    loecher = (ff == 0) & (d > 10); keep[loecher] = 1
    keep = cv2.dilate(keep, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    return np.clip(cv2.GaussianBlur(keep.astype(np.float32), (0, 0), 2.5) * 1.2, 0, 1)

def main():
    os.makedirs(SICH, exist_ok=True); os.makedirs(MASK, exist_ok=True)
    n14 = lies('N14.webp', sichern=True); n15 = lies('N15.webp', sichern=True)
    plate, _ = ausrichten(n14, n15)
    # Helligkeit des leeren Balkons an N14 angleichen (nur wo beide Hintergrund zeigen)
    d = np.abs(plate.astype(int) - n14.astype(int)).max(2); bg = d < 14
    for ch in range(3): plate[..., ch] = tonkurve(plate[..., ch][bg], n14[..., ch][bg])[plate[..., ch]].astype(np.uint8)
    schreibe('N15.webp', plate); print('N15 = gemeinsamer Hintergrund')
    for c in CODES:
        f = datei(c); P = n14 if c == 'N14' else lies(f)
        if P.shape != plate.shape: P = cv2.resize(P, (plate.shape[1], plate.shape[0]), interpolation=cv2.INTER_LANCZOS4)
        P2, M = ausrichten(plate, P)
        al = lynn_maske(P2, plate)[..., None]
        out = (P2 * al + plate * (1 - al)).round().astype(np.uint8)
        schreibe(f, out); cv2.imwrite(os.path.join(MASK, c + '.png'), (al[..., 0] * 255).astype(np.uint8))
        print(f'{c:6s} Lynn-Anteil {al.mean():.1%}  Verschiebung {np.round(M[:, 2], 1).tolist()}')

if __name__ == '__main__': main()
