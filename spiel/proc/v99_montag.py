#!/usr/bin/env python3
"""Gemini-Prüfung Montag (Philip 29.11.):
  uhr  – Wanduhr im Prüfungsraum zeigt die richtige Zeit (N25 8:58, N25S 10:40, N25L 11:50) statt immer 10:10
  blatt – Nahaufnahme N25B dunkler/kühler an den Raum angleichen (kein Weichzeichner)
Wiederholbar: Originale liegen in bilder_neu/v99_vorher/ und werden immer von dort genommen."""
import sys, os, shutil, math
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageEnhance

HIER = os.path.dirname(os.path.abspath(__file__)); SPIEL = os.path.dirname(HIER)
IMG = os.path.join(SPIEL, 'dist', 'img'); VOR = os.path.join(SPIEL, 'bilder_neu', 'v99_vorher')
os.makedirs(VOR, exist_ok=True)

def original(code):
    q = os.path.join(VOR, code + '.webp')
    if code == 'N25Sa' and not os.path.exists(q): shutil.copy(os.path.join(VOR, 'N25S.webp'), q)
    if not os.path.exists(q): shutil.copy(os.path.join(IMG, code + '.webp'), q)
    return Image.open(q).convert('RGB')

def speichern(im, code):
    im.save(os.path.join(IMG, code + '.webp'), quality=92, method=6)

# Mittelpunkt der Uhr (Pixel im 1920er Bild) und Ziel-Uhrzeit
UHREN = {'N25': ((1257.5, 186.0), (8, 58)), 'N25S': ((1256.5, 185.0), (10, 40)), 'N25L': ((1256.5, 184.0), (11, 50)),
         'N25Sa': ((1256.5, 185.0), (9, 4))}   # Philip 29.11. nachts: er schreibt schon bei „Lynn könnte …“ (Anfang der Prüfung)
# alte Zeiger (10:10 + Sekundenzeiger auf 12): Winkel ab 12 Uhr im Uhrzeigersinn, Länge in px
ALT = [(303, 23), (308, 23), (50, 37), (54, 37), (58, 37), (0, 37)]

def punkt(c, grad, laenge, f=1):
    w = math.radians(grad)
    return (c[0] * f + math.sin(w) * laenge * f, c[1] * f - math.cos(w) * laenge * f)

def uhr(code):
    im = original(code); c, (h, m) = UHREN[code]
    a = np.array(im)
    maske = np.zeros(a.shape[:2], np.uint8)
    for grad, l in ALT:
        p = punkt(c, grad, l + 1)
        cv2.line(maske, (round(c[0]), round(c[1])), (round(p[0]), round(p[1])), 255, 6)
    cv2.circle(maske, (round(c[0]), round(c[1])), 4, 255, -1)
    a = cv2.inpaint(a, maske, 3, cv2.INPAINT_TELEA)
    # Zeigerfarbe aus dem Original (dunkelstes Stück am alten Minutenzeiger)
    o = np.array(im).astype(int); x, y = round(c[0]), round(c[1])
    feld = o[y - 30:y + 30, x - 30:x + 30].reshape(-1, 3); hell = feld.sum(1)
    farbe = tuple(int(v) for v in feld[hell <= np.percentile(hell, 1.5)].mean(0))
    # 8-fach überabgetastet zeichnen, dann zurück (weiche Kanten wie im Bild)
    F = 8; x0, y0 = round(c[0]) - 45, round(c[1]) - 45
    st = Image.fromarray(a).crop((x0, y0, x0 + 90, y0 + 90)).resize((90 * F, 90 * F), Image.BICUBIC)
    d = ImageDraw.Draw(st); cc = (c[0] - x0, c[1] - y0)
    stunde = (h % 12) * 30 + m * .5; minute = m * 6
    for grad, l, b in [(stunde, 20, 3.0), (minute, 34, 2.2), (205, 32, 1.0)]:
        d.line([punkt(cc, grad, 0, F), punkt(cc, grad, l, F)], fill=farbe, width=round(b * F))
    d.ellipse([cc[0] * F - 2.2 * F, cc[1] * F - 2.2 * F, cc[0] * F + 2.2 * F, cc[1] * F + 2.2 * F], fill=farbe)
    klein = st.resize((90, 90), Image.LANCZOS)
    erg = Image.fromarray(a); erg.paste(klein, (x0, y0))
    # nur innerhalb des Zifferblatts übernehmen (rund), Rest bleibt Original
    rund = Image.new('L', im.size, 0); ImageDraw.Draw(rund).ellipse([c[0] - 39, c[1] - 39, c[0] + 39, c[1] + 39], fill=255)
    speichern(Image.composite(erg, im, rund), code)
    print(code, f'{h}:{m:02d}', 'Farbe', farbe)

def blatt():
    im = original('N25B'); a = np.asarray(im).astype(np.float32) / 255
    raum = np.asarray(original('N25')).astype(np.float32) / 255
    # Helligkeit und Farbstich Richtung Raum: Mittelwerte je Kanal halb angleichen, Lichter etwas runter
    # Philip 29.11.: neues leeres Blatt von Gemini, eher hell – Farbton ganz auf den Raum (blauer), etwas heller als der Raum
    rm = raum.mean((0, 1)); ziel = rm / rm.mean() * a.mean() * .72
    a = a * (ziel / a.mean((0, 1)))
    a = np.clip(a, 0, 1) ** 1.08 * .97
    speichern(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)), 'N25B')
    print('N25B', 'vorher', np.asarray(original('N25B')).mean((0, 1)).round(1), 'Raum', (raum.mean((0, 1)) * 255).round(1), 'nachher', (np.clip(a, 0, 1).mean((0, 1)) * 255).round(1))

if __name__ == '__main__':
    was = sys.argv[1:] or ['uhr', 'blatt']
    if 'uhr' in was: [uhr(k) for k in UHREN]
    if 'blatt' in was: blatt()
