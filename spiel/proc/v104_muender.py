#!/usr/bin/env python3
"""PROBE mund (24.12.): Mund leicht offen beim Reden, auch in den Bildern, die bisher keinen Sprech-Mund hatten.

Der offene Mund kommt aus einem vorhandenen Bild derselben Figur (Grundbild + Sprech-Overlay), wird über Merkmale im Gesicht
auf das Zielbild gelegt, an dessen Licht angepasst und als kleines Overlay mit weichem Rand gespeichert. Keine neue KI-Erzeugung.

  python3 proc/v104_muender.py [ZIEL…]        schreibt dist/img/<Ziel>p.webp und gibt die Einträge für probe.js aus
  python3 proc/v104_muender.py --bogen X.jpg  Vergleichsbogen vorher/nachher
  … --augen                                   dasselbe für geschlossene Augen (Blinzeln), schreibt <Ziel>pz.webp
"""
import json, os, re, sys
import cv2
import numpy as np
from PIL import Image, ImageDraw

HIER = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(HIER, 'dist', 'img')
JS = open(os.path.join(HIER, 'bilder.js'), encoding='utf-8').read()
_a = JS.index('const OVERLAYS = ') + len('const OVERLAYS = ')
OVERLAYS, _ = json.JSONDecoder().raw_decode(JS[_a:])

# Ziel: (Figur, Quelle = Grundbild-Code, Quell-Overlay, wie weit der Rand über den Mund hinausgeht)
ZIELE = {
    'N14d':  ('Lynn', 'N14c', 'LNN2s', 0),
    'LNSl1': ('Lynn', 'LNSn', 'LNSns', .62),   # bittere Witze: kein Grinsen, nur leicht offen
    'LNS':   ('Lynn', 'N14c', 'LNN2s', 0),
    'LNSe':  ('Lynn', 'LNSn', 'LNSns', 0),
    'N14la': ('Lynn', 'N14s', 'N14ss', 0),
    'N14ru': ('Lynn', 'N14h', 'N14hs', 0),
    'N14zb': ('Lynn', 'N14h', 'N14hs', 0),
    'N14w':  ('Lynn', 'N14c', 'LNN2s', -.1),   # Gesicht gedreht: Rand darf nicht über die Wange hinaus
    'N34Ll': ('Lynn', 'N14c', 'LNN2s', 0),
    'N19n':  ('Lynn', 'N14c', 'LNN2s', 0),
    'N19sk': ('Lynn', 'N14c', 'LNN2s', 0),
    'LP7':   ('Lynn', 'LP7', 'LP5', .25),        # umgekehrt: der Mund steht offen, auch wenn er redet. Neues Grundbild LP7b mit Mund zu, LP7p macht ihn auf
    'LP9':   ('Lynn', 'LP5', 'LP7', 0),        # Hörsaal: gleiche Kamera, Mund aus dem ganzen Bild LP7
    'N38':   ('Lynn', 'LP3', 'LP2', 0),
    'MIA_SM':   ('Mia', 'N35n', 'N35ns', 0),
    'MIA_SM2':  ('Mia', 'N35b', 'N35bs', 0),
    'MIA_GENh': ('Mia', 'N35s', 'N35ss', 0),
}


# Quelle ist ein ganzes Bild: nur hier darf sich etwas unterscheiden (sonst zählen auch Augenbrauen und Hände mit)
KASTEN = {'LP7': (.283, .43, .352, .56), 'LP2': (.283, .43, .352, .56), 'LP5': (.23, .425, .4, .62)}
OFFEN = {'LP7'}   # Bilder, in denen der Mund schon offen ist


# von Hand geprüfte Lage, wo die Merkmale zu wenige sind: Maß, Drehung in Grad, Verschiebung x, y
FEST = {'N14w': (.95, 0, -18, 21), 'N38': (.96, 0, -44, -26)}
FEIN = {'N38'}   # Lage von Hand nur als Start, danach automatisch fein ausrichten


# Augen zu (Schalter „blinzeln“): Quelle = Grundbild + Augen-zu-Overlay oder ein ganzes Bild mit geschlossenen Augen
AUGEN = {
    'N35f':  ('Mia', 'N35c', 'N35cz'), 'N35s': ('Mia', 'N35c', 'N35cz'), 'N35d': ('Mia', 'N35c', 'N35cz'), 'N35be': ('Mia', 'N35c', 'N35cz'),
    'MIA_SM': ('Mia', 'N35c', 'N35cz'), 'MIA_SM2': ('Mia', 'N35c', 'N35cz'),
    'N34Ll': ('Lynn', 'N14c', 'LNN2z'), 'N14e': ('Lynn', 'LNSn', 'LNSnzz'), 'N14w': ('Lynn', 'N14c', 'LNN2z'),
    'N14la': ('Lynn', 'N14', 'N14zo'), 'N14zb': ('Lynn', 'N14', 'N14zo'), 'N19sk': ('Lynn', 'N19n', 'N19nz'),
}


def datei(code):
    m = re.search(r'\b%s: *\{[^}]*?datei: *"([^"]+)"' % re.escape(code), JS)
    return os.path.join(HIER, 'dist', m.group(1)) if m else os.path.join(IMG, code + '.webp')


def lade(pfad):
    return cv2.cvtColor(np.asarray(Image.open(pfad).convert('RGB')), cv2.COLOR_RGB2BGR)


def quelle(code, ov):
    zu = lade(datei(code)); h, w = zu.shape[:2]
    if ov not in OVERLAYS:   # ganzes Bild
        auf = lade(datei(ov)); auf = cv2.resize(auf, (w, h)) if auf.shape != zu.shape else auf
        if ov in KASTEN:
            a, b, c, e = KASTEN[ov]; k = np.zeros((h, w, 1), np.uint8); k[int(b * h):int(e * h), int(a * w):int(c * w)] = 1; auf = np.where(k > 0, auf, zu)
        d = cv2.GaussianBlur(np.abs(auf.astype(np.float32) - zu).max(2), (0, 0), 3); ys, xs = np.nonzero(d > max(14, d.max() * .3)); return zu, auf, (xs.min(), ys.min(), xs.max(), ys.max())
    x = OVERLAYS[ov]['box']
    v = Image.open(os.path.join(IMG, ov + '.webp')).convert('RGBA').resize((round(x[2] * w), round(x[3] * h)))
    p = Image.fromarray(cv2.cvtColor(zu, cv2.COLOR_BGR2RGB)); p.paste(v, (round(x[0] * w), round(x[1] * h)), v)
    auf = cv2.cvtColor(np.asarray(p), cv2.COLOR_RGB2BGR)
    # Mund = wo sich offen und zu deutlich unterscheiden
    d = cv2.GaussianBlur(np.abs(auf.astype(np.float32) - zu).max(2), (0, 0), 3); d[:round(x[1] * h)] = 0
    ys, xs = np.nonzero(d > max(10, d.max() * .15))
    return zu, auf, (xs.min(), ys.min(), xs.max(), ys.max())


SIFT = cv2.SIFT_create(4000)
CL = cv2.createCLAHE(3, (8, 8))


def grau(a): return CL.apply(cv2.cvtColor(a, cv2.COLOR_BGR2GRAY))


def lege_auf(zu, mund, ziel, augen=False):
    """Ähnlichkeitsabbildung Quelle -> Ziel über Merkmale im Gesicht"""
    b = mund[2] - mund[0]; cx, cy = (mund[0] + mund[2]) / 2, (mund[1] + mund[3]) / 2
    m = np.zeros(zu.shape[:2], np.uint8); cv2.ellipse(m, (int(cx), int(cy - b * (-.15 if augen else .75))), (int(b * (.95 if augen else 1.55)), int(b * (.95 if augen else 1.75))), 0, 0, 360, 255, -1)
    k1, d1 = SIFT.detectAndCompute(grau(zu), m); k2, d2 = SIFT.detectAndCompute(grau(ziel), None)
    g = [a for a, c in cv2.BFMatcher().knnMatch(d1, d2, k=2) if a.distance < .78 * c.distance]
    if len(g) < 4: return None, len(g)
    M, inl = cv2.estimateAffinePartial2D(np.float32([k1[a.queryIdx].pt for a in g]), np.float32([k2[a.trainIdx].pt for a in g]), ransacReprojThreshold=4)
    return M, int(inl.sum()) if inl is not None else 0


def baue(z, augen=False):
    fig, qc, ov, plus = AUGEN[z] + (0,) if augen else ZIELE[z]
    t = lade(datei(z)); H, W = t.shape[:2]; zu, auf, mund = quelle(qc, ov); M, n = lege_auf(zu, mund, t, augen)
    if z in FEST and not augen: a, w_, x_, y_ = FEST[z]; w_ = np.radians(w_); M = np.float64([[a * np.cos(w_), -a * np.sin(w_), x_], [a * np.sin(w_), a * np.cos(w_), y_]])
    if M is None or not .15 < np.hypot(M[0, 0], M[1, 0]) < 3: return None
    s = float(np.hypot(M[0, 0], M[1, 0])); c = M @ np.float64([(mund[0] + mund[2]) / 2, (mund[1] + mund[3]) / 2, 1]); r = (mund[2] - mund[0]) * s
    x0, x1, y0, y1 = int(c[0] - r * 1.15), int(c[0] + r * 1.15), int(c[1] - r * (.5 if augen else 1.05)), int(c[1] + r * (.55 if augen else .8))
    if z in OFFEN: x0, x1, y1 = x0 - int(r * .6), x1 + int(r * .3), y1 + int(r * .3)   # hier gehört das Kinn mit dazu
    x0, y0, x1, y1 = max(0, x0), max(0, y0), min(W, x1), min(H, y1)
    g = lambda a: cv2.GaussianBlur(cv2.cvtColor(a, cv2.COLOR_BGR2GRAY), (0, 0), max(1, 2 * min(1, s))).astype(np.float32)
    Mi = cv2.invertAffineTransform(M).astype(np.float32); Mr = Mi.copy(); Mr[:, 2] = Mi @ np.float32([x0, y0, 1]); Me = Mr.copy(); cc = -1
    try:
        cc, Me = cv2.findTransformECC(g(t)[y0:y1, x0:x1], g(zu), Me, cv2.MOTION_AFFINE, (3, 80, 1e-5), None, 5)
        print(z, 'Verschiebung', np.round(Me - Mr, 3).tolist(), file=sys.stderr) if z in FEIN else None
        if cc < .9 or (z in FEST and z not in FEIN and not augen): Me = Mr
    except cv2.error: Me = Mr
    warp = lambda a: cv2.warpAffine(a, Me, (x1 - x0, y1 - y0), flags=(cv2.INTER_AREA if s < .6 else cv2.INTER_CUBIC) | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    if s < .6:   # kleines Gesicht: Quelle erst weichzeichnen, sonst flimmert die Verkleinerung
        k = .5 / s; zu, auf = cv2.GaussianBlur(zu, (0, 0), k), cv2.GaussianBlur(auf, (0, 0), k)
    A, O = warp(zu), warp(auf); T = t[y0:y1, x0:x1].astype(np.float32)
    d = cv2.GaussianBlur(np.abs(O - A).max(2), (0, 0), max(1, 3 * s)); ys, xs = np.nonzero(d > max(8, d.max() * .15))
    mx, my, rx, ry = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2, (xs.max() - xs.min()) / 2 * (1.04 + plus), (ys.max() - ys.min()) / 2 * (.98 + plus * .5)
    m = np.zeros(T.shape[:2], np.float32); cv2.ellipse(m, (int(mx), int(my)), (int(rx), int(ry)), 0, 0, 360, 1, -1); m = cv2.GaussianBlur(m, (0, 0), max(2, r * .06 * (1 + plus)))
    if augen: m = cv2.GaussianBlur(cv2.dilate((d > max(8, d.max() * .12)).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (max(3, int(r * .07)),) * 2)).astype(np.float32), (0, 0), max(1.5, r * .018))   # nur die Augen selbst, nicht die Nase dazwischen
    licht = lambda a: cv2.GaussianBlur(a, (0, 0), max(5, r * .22))   # grobes Licht vom Ziel, Zeichnung von der Quelle
    f = np.clip((licht(T) + 6) / (licht(A) + 6), .5, 2); neu = np.clip(O * f, 0, 255)
    if plus < 0:   # nichts über den Gesichtsrand malen: neben der Wange ist das Zielbild dunkel
        haut = cv2.erode((cv2.GaussianBlur(T.max(2), (0, 0), 2) > 78).astype(np.uint8), np.ones((3, 3), np.uint8)); m *= cv2.GaussianBlur(haut.astype(np.float32), (0, 0), 2)
    ys, xs = np.nonzero(m > .004); a0, b0, a1, b1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    rgba = np.dstack([neu[b0:b1, a0:a1, ::-1], m[b0:b1, a0:a1] * 255]).round().astype(np.uint8)
    box = [round((x0 + a0) / W, 4), round((y0 + b0) / H, 4), round((a1 - a0) / W, 4), round((b1 - b0) / H, 4)]
    aus = t.copy(); aus[y0:y1, x0:x1] = np.clip(T * (1 - m[..., None]) + neu * m[..., None], 0, 255)
    print(f'{z:10s} {fig:5s} aus {ov:10s} Treffer {n:3d}  Maß {s:.2f}  Passung {cc:.3f}  {rgba.shape[1]}x{rgba.shape[0]}', file=sys.stderr)
    return fig, rgba, box, t, aus, (int(c[0]), int(c[1]), int(r * 1.5))


if __name__ == '__main__':
    arg = sys.argv[1:]; bogen = arg[arg.index('--bogen') + 1] if '--bogen' in arg else None
    augen = '--augen' in arg; alle = AUGEN if augen else ZIELE; wahl = [a for a in arg if a in alle] or list(alle); erg = {z: baue(z, augen) for z in wahl}; ov, var = {}, {}
    if bogen:
        o = Image.new('RGB', (8 * 240, 4 * 225))
        for i, z in enumerate(wahl):
            if not erg[z]: continue
            _, _, _, t, aus, (cx, cy, k) = erg[z]
            for r, im in enumerate((t, aus)):
                b = Image.fromarray(im[max(0, cy - int(k * 1.1)):cy + int(k * .775), max(0, cx - k):cx + k, ::-1]).resize((240, 225), Image.LANCZOS)
                P = ((i % 8) * 240, (i // 8) * 450 + r * 225); o.paste(b, P); ImageDraw.Draw(o).text((P[0] + 4, P[1] + 4), z + (' neu' if r else ''), fill=(255, 255, 0))
        o.save(bogen, quality=92)
    else:
        for z in wahl:
            if not erg[z]: print('ausgelassen', z, file=sys.stderr); continue
            fig, rgba, box = erg[z][:3]; k = z + ('pz' if augen else 'p')
            if z in OFFEN:
                t, aus = erg[z][3:5]; H, W = t.shape[:2]; x, y = round(box[0] * W), round(box[1] * H); Image.fromarray(aus[..., ::-1]).save(os.path.join(IMG, z + 'b.webp'), quality=90, method=6)
                rgba[..., :3] = t[y:y + rgba.shape[0], x:x + rgba.shape[1], ::-1]
            Image.fromarray(rgba, 'RGBA').save(os.path.join(IMG, k + '.webp'), quality=90, method=6)
            ov[k] = {'basis': z, 'box': box}; var[z] = {fig: k}
        print('const MUND_OV =', json.dumps(ov) + ';'); print('const MUND =', json.dumps(var) + ';')
