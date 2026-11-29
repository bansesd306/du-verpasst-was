#!/usr/bin/env python3
"""Philip 29.11.: Lynns Mund auf dem Balkon wirkte „groß gezogen“ (breites Grinsen mit Zähnen).
Neue Gemini-Bilder mit nur leicht geöffneten Lippen (quellen/uploads/gemini_29-11/<CODE>_mund.jpg) werden zu Mund-Overlays:
  N14/N14s/N14k/N14h -> N14ms/N14ss/N14ks/N14hs (ersetzt die alten aus v95_lynnmund.py)
  LNSn/LNSt          -> LNSns/LNSts (neu: sie redet in der Schwester-Geschichte)
Gleiches Vorgehen wie v95_lynnmund (am Gesicht ausrichten, Haut/Licht angleichen, Maske nur am Mund). Wiederholbar."""
import os, re, json, sys
import cv2, numpy as np
HIER = os.path.dirname(os.path.abspath(__file__)); SPIEL = os.path.dirname(HIER)
sys.path.insert(0, HIER)
import v95_lynnmund as V
from varianten import maske, speichere_overlay, ausrichten
IMG = os.path.join(SPIEL, 'dist', 'img'); Q = os.path.join(SPIEL, '..', 'quellen', 'uploads', 'gemini_29-11')
TOTALE = dict(gesicht=V.GESICHT, mund=V.MUND, haut=((.30, .47), (.57, .73)))
NAH = dict(gesicht=(.36, .18, .64, .70), mund=(.42, .43, .585, .62), haut=((.38, .66), (.38, .62)))
JOBS = [('N14', 'N14ms', TOTALE), ('N14s', 'N14ss', TOTALE), ('N14k', 'N14ks', TOTALE), ('N14h', 'N14hs', TOTALE), ('LNSn', 'LNSns', NAH), ('LNSt', 'LNSts', NAH)]

def farbe(base, var, P):
    h, w = base.shape[:2]; m = np.zeros((h, w), bool); (y0, y1), (x0, x1) = P['haut']
    m[int(y0*h):int(y1*h), int(x0*w):int(x1*w)] = True; M = P['mund']
    m[int(M[1]*h):int(M[3]*h), int(M[0]*w):int(M[2]*w)] = False
    out = var.astype(np.float64)
    for ch in range(3):
        k = np.polyfit(var[..., ch][m].astype(np.float64), base[..., ch][m].astype(np.float64), 1); out[..., ch] = out[..., ch] * k[0] + k[1]
    return np.clip(out, 0, 255).astype(np.uint8)

def main():
    bjp = os.path.join(SPIEL, 'bilder.js'); bj = open(bjp, encoding='utf-8').read()
    ov = json.loads(re.search(r'^const OVERLAYS = (\{.*\});$', bj, re.M).group(1))
    for basis, ziel, P in JOBS:
        b = cv2.imread(os.path.join(IMG, basis + '.webp')); v = cv2.imread(os.path.join(Q, basis + '_mund.jpg'))
        v = cv2.resize(v, (b.shape[1], b.shape[0]), interpolation=cv2.INTER_LANCZOS4)
        v, M0 = ausrichten(b, v)
        V.GESICHT = P['gesicht']; v2, M = V.am_gesicht_ausrichten(b, v)
        v2 = V.licht_angleichen(b, farbe(b, v2, P))
        a = maske(b, v2, box=P['mund'], schwelle=14, wachsen=.006, minfrac=.00008)
        bx = speichere_overlay(v2, a, os.path.join(IMG, ziel + '.webp'))
        if bx: ov[ziel] = {'basis': basis, 'box': bx}
        print(basis, '->', ziel, bx, np.round(M0, 3).tolist())
    bj = re.sub(r'^const OVERLAYS = \{.*\};$', lambda m: 'const OVERLAYS = ' + json.dumps(ov, ensure_ascii=False) + ';', bj, flags=re.M)
    open(bjp, 'w', encoding='utf-8').write(bj)

if __name__ == '__main__': main()
