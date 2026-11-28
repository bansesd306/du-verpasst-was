#!/usr/bin/env python3
"""⚑5/⚑7 (Philip 28.11.): Lynn bewegt in der Totale beim Reden den Mund nicht.

Baut Mund-Overlays („spricht“) für die Lynn-Totalen aus vorhandenen Bildern mit
offenem Mund, die denselben Kopf zeigen:
  N14  <- Mund aus N14m   (gleiche Pose, Mund offen)
  N14s <- Mund aus N14t   (gleiche Kopfneigung, redet)
  N14k <- Mund aus N14t
Ausrichten nur am Gesicht (ECC, affin), Maske nur im Mundbereich, weicher Rand der
Maske (kein Weichzeichner aufs Bild). Schreibt dist/img/<CODE>.webp, proc/overlays.json
und die OVERLAYS-Zeile in bilder.js. Wiederholbar.
Läuft nach proc/v95_lynnfarben.py (nimmt die farblich angeglichenen Bilder).
"""
import os, re, json, sys
import cv2, numpy as np
HIER = os.path.dirname(os.path.abspath(__file__)); SPIEL = os.path.dirname(HIER)
sys.path.insert(0, HIER)
from varianten import maske, speichere_overlay
IMG = os.path.join(SPIEL, 'dist', 'img')

# N14h <- N14r verworfen (anders beleuchtet, Fleck um Mund/Nase); stattdessen N14h <- N14m (gleicher Kopf)
JOBS = [('N14', 'N14m', 'N14ms'), ('N14h', 'N14m', 'N14hs'), ('N14s', 'N14t', 'N14ss'), ('N14k', 'N14t', 'N14ks')]
GESICHT = (.55, .15, .76, .48)          # Bereich fürs Ausrichten
MUND = (.595, .335, .705, .445)         # nur hier darf sich etwas ändern

def lies(code): return cv2.imread(os.path.join(IMG, code + '.webp'), cv2.IMREAD_COLOR)

def am_gesicht_ausrichten(base, var):
    h, w = base.shape[:2]; x0, y0, x1, y1 = int(GESICHT[0]*w), int(GESICHT[1]*h), int(GESICHT[2]*w), int(GESICHT[3]*h)
    a = cv2.cvtColor(base[y0:y1, x0:x1], cv2.COLOR_BGR2GRAY).astype(np.float32)
    b = cv2.cvtColor(var[y0:y1, x0:x1], cv2.COLOR_BGR2GRAY).astype(np.float32)
    M = np.eye(2, 3, dtype=np.float32)
    try: _, M = cv2.findTransformECC(a, b, M, cv2.MOTION_AFFINE, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 300, 1e-6), None, 5)
    except cv2.error as e: print('ECC fehlgeschlagen', e)
    # Ausschnitt-Koordinaten -> Bildkoordinaten
    T = np.array([[1, 0, x0], [0, 1, y0], [0, 0, 1]], np.float64); M3 = np.vstack([M, [0, 0, 1]]).astype(np.float64)
    G = (T @ M3 @ np.linalg.inv(T))[:2].astype(np.float32)
    return cv2.warpAffine(var, G, (w, h), flags=cv2.INTER_LANCZOS4 + cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE), M

def farbe_angleichen(base, var):
    """Haut um den Mund herum (Gesicht ohne Mund) pro Kanal an das Grundbild angleichen, damit kein Fleck entsteht."""
    h, w = base.shape[:2]; m = np.zeros((h, w), bool)
    m[int(.30*h):int(.47*h), int(.57*w):int(.73*w)] = True
    m[int(MUND[1]*h):int(MUND[3]*h), int(MUND[0]*w):int(MUND[2]*w)] = False
    out = var.astype(np.float64)
    for ch in range(3):
        x = var[..., ch][m].astype(np.float64); y = base[..., ch][m].astype(np.float64)
        k = np.polyfit(x, y, 1); out[..., ch] = out[..., ch] * k[0] + k[1]
    return np.clip(out, 0, 255).astype(np.uint8)

def licht_angleichen(base, var, sigma=14):
    """Örtliche Helligkeit/Farbe der Haut ans Grundbild (Licht von der Seite), Lippen/Zähne bleiben aus var.
    Nur ein glattes Korrekturfeld aus der Haut, das Bild selbst wird nicht weichgezeichnet."""
    b = base.astype(np.float32); v = var.astype(np.float32); d = b - v
    haut = (np.abs(d).max(2) < 18).astype(np.float32)          # wo sich nur das Licht unterscheidet
    num = cv2.GaussianBlur(d * haut[..., None], (0, 0), sigma); den = cv2.GaussianBlur(haut, (0, 0), sigma)[..., None]
    feld = num / np.maximum(den, 1e-3) * np.clip(den * 4, 0, 1)
    return np.clip(v + feld, 0, 255).astype(np.uint8)

def main():
    # Quelle der Wahrheit ist die OVERLAYS-Zeile in bilder.js (overlays.json war veraltet)
    bjp = os.path.join(SPIEL, 'bilder.js'); bj = open(bjp, encoding='utf-8').read()
    ov = json.loads(re.search(r'^const OVERLAYS = (\{.*\});$', bj, re.M).group(1)); ovp = os.path.join(HIER, 'overlays.json')
    for basis, quelle, ziel in JOBS:
        b = lies(basis); v = lies(quelle)
        if v.shape != b.shape: v = cv2.resize(v, (b.shape[1], b.shape[0]), interpolation=cv2.INTER_LANCZOS4)
        v2, M = am_gesicht_ausrichten(b, v); v2 = licht_angleichen(b, farbe_angleichen(b, v2))
        a = maske(b, v2, box=MUND, schwelle=14, wachsen=.006, minfrac=.00008)
        bx = speichere_overlay(v2, a, os.path.join(IMG, ziel + '.webp'))
        if bx: ov[ziel] = {'basis': basis, 'box': bx}
        print(basis, '<-', quelle, '=', ziel, bx, 'Verschiebung', np.round(M[:, 2], 1).tolist())
    json.dump(ov, open(ovp, 'w'))
    bj = re.sub(r'^const OVERLAYS = \{.*\};$', lambda m: 'const OVERLAYS = ' + json.dumps(ov, ensure_ascii=False) + ';', bj, flags=re.M)
    open(bjp, 'w', encoding='utf-8').write(bj)

if __name__ == '__main__': main()
