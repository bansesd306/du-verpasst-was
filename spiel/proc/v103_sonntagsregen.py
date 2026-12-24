# Vorschlag 24.12.2026 (NICHT eingebaut): SO1a/SO1b (Sonntag, 9:00 und 12:40) mit Regenwetter, passend zum Regen, den man dort hört.
# Rechnet aus den vorhandenen Bildern: Scheiben grau und dunstig, Regen draußen, Tropfen am Glas, Sonnenflecken auf dem Boden weg, Zimmer kühler.
#   python3 proc/v103_sonntagsregen.py   → bilder_neu/v103_regen/SO1a.webp, SO1b.webp, vergleich.jpg
import pathlib
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
H = pathlib.Path(__file__).resolve().parent.parent; ZIEL = H / 'bilder_neu' / 'v103_regen'; ZIEL.mkdir(exist_ok=True)
SCHEIBEN = [(759, 118, 918, 507), (967, 118, 1124, 507)]   # links, oben, rechts, unten
LUM = np.array([.299, .587, .114], np.float32)
def weich(m, r): return np.asarray(Image.fromarray(m).filter(ImageFilter.GaussianBlur(r)))
def regenbild(code, zimmer, draussen):
    im = Image.open(H / 'dist' / 'img' / f'{code}.webp').convert('RGB'); a = np.asarray(im).astype(np.float32); h, b = a.shape[:2]; l = a @ LUM
    glas = np.zeros((h, b), np.uint8)
    for x0, y0, x1, y1 in SCHEIBEN: glas[y0:y1, x0:x1] = 255
    # Haare und Pflanze stehen vor der Scheibe: dort (dunkler als der helle Hintergrund) kein Glas
    vorn = np.zeros((h, b), np.uint8); vorn[418:507, 759:812] = np.where(l[418:507, 759:812] < 95, 255, 0); vorn[465:507, 975:1080] = np.where(l[465:507, 975:1080] < 150 * (l[200:300, 980:1100].mean() / 235), 255, 0)
    vorn = np.asarray(Image.fromarray(vorn).filter(ImageFilter.MaxFilter(3)))
    m = weich(np.where(vorn > 0, 0, glas).astype(np.uint8), .8).astype(np.float32)[..., None] / 255
    # draußen: fast ohne Farbe, dunkler, Dunst
    g = l[..., None] * np.array([.95, .99, 1.05], np.float32); aussen = (.26 * a + .74 * g) * draussen; aussen = aussen * .84 + .16 * np.array([138, 146, 154], np.float32)
    # Regen: feine schräge Striche hinter dem Glas
    rng = np.random.default_rng(4); s = Image.new('L', (b, h), 0); d = ImageDraw.Draw(s)
    for _ in range(520):
        x, y, lang = rng.integers(740, 1140), rng.integers(100, 505), rng.integers(9, 26); d.line((x, y, x - lang * .16, y + lang), fill=int(rng.integers(26, 74)), width=1)
    aussen += np.asarray(s.filter(ImageFilter.GaussianBlur(.6))).astype(np.float32)[..., None] * .36
    # Tropfen am Glas: oben dunkel, unten hell (das Bild dahinter steht darin auf dem Kopf), ein paar Laufspuren
    hell, dunkel = Image.new('L', (b, h), 0), Image.new('L', (b, h), 0); dh, dd = ImageDraw.Draw(hell), ImageDraw.Draw(dunkel)
    for _ in range(330):
        x0, y0, x1, y1 = SCHEIBEN[rng.integers(0, 2)]; x, y, r = rng.uniform(x0 + 3, x1 - 3), rng.uniform(y0 + 3, y1 - 3), rng.choice([.8, 1.1, 1.5, 2.1, 2.7], p=[.34, .3, .2, .11, .05])
        dd.ellipse((x - r, y - r * 1.2, x + r, y + r * .5), fill=105); dh.ellipse((x - r * .7, y + r * .1, x + r * .7, y + r * 1.15), fill=150)
    for _ in range(11):
        x0, y0, x1, y1 = SCHEIBEN[rng.integers(0, 2)]; x, y, lang = rng.uniform(x0 + 8, x1 - 8), rng.uniform(y0, y1 - 110), rng.uniform(40, 130); pkt = [(x + np.sin(t * .7) * 1.6, y + lang * t / 12) for t in range(13)]
        dh.line(pkt, fill=52, width=1); dd.line([(p[0] + 1.4, p[1]) for p in pkt], fill=46, width=1); ex, ey = pkt[-1]; dd.ellipse((ex - 2, ey - 3, ex + 2, ey + 1), fill=110); dh.ellipse((ex - 1.5, ey, ex + 1.5, ey + 3), fill=160)
    aussen += np.asarray(hell.filter(ImageFilter.GaussianBlur(.5))).astype(np.float32)[..., None] * .33 - np.asarray(dunkel.filter(ImageFilter.GaussianBlur(.5))).astype(np.float32)[..., None] * .33
    # Zimmer: Sonnenflecken auf dem Boden auf die Helligkeit des Schattens daneben holen, dann insgesamt dunkler und kühler
    lg = np.asarray(Image.fromarray(np.clip(l, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(9))).astype(np.float32)
    zone = np.zeros((h, b), np.uint8); zone[800:1072, 690:1200] = 255; zone = weich(zone, 26).astype(np.float32) / 255; ziel = np.percentile(l[860:1040, 960:1140], 55)
    senke = np.where(lg > ziel, (ziel / np.maximum(lg, 1)) ** .8, 1); a = a * (1 + zone * (senke - 1))[..., None]
    g = (a @ LUM)[..., None]; innen = (.8 * a + .2 * g) * zimmer * np.array([.94, .99, 1.07], np.float32)
    aus = innen * (1 - m) + aussen * m; aus = Image.fromarray(np.clip(aus, 0, 255).astype(np.uint8)); aus.save(ZIEL / f'{code}.webp', quality=88); return im, aus
if __name__ == '__main__':
    paare = [regenbild('SO1a', .8, .74), regenbild('SO1b', .8, .82)]
    v = Image.new('RGB', (1920, 1072)); [v.paste(x.resize((960, 536)), (j * 960, i * 536)) for i, p in enumerate(paare) for j, x in enumerate(p)]; v.save(ZIEL / 'vergleich.jpg', quality=88)
