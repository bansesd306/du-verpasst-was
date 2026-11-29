# Philip 29.11.: Mias Nasenring (Septum) überall entfernen – Ring als unterer Ellipsenbogen (Mitte ex,ey = Höhe der Nasenlöcher,
# Halbachsen ax,ay), Maske etwas dicker als der Ring, dann Inpainting (Telea). Kein Weichzeichner über das Bild, nur die Ringpixel.
# Ringe per Raster-Ausschnitt bestimmt (29.11.). Originale vor der Retusche: bilder_neu/v101_vorring/ (wiederholbar).
# Aufruf: python3 proc/v101_nasenring.py [--zeigen ORDNER]
import cv2, numpy as np, sys, os, shutil
from PIL import Image
R = os.path.dirname(os.path.abspath(__file__)) + '/../'
O = R + 'dist/img/'; B = R + 'bilder_neu/v101_vorring/'
RINGE = {   # Code: [ex, ey, ax, ay, t] (Pixel im 1920er-Bild)
    'MIA_HANDY': [949, 418, 10, 9, 3], 'MIA_HANDY_LEER': [950, 417, 10, 9, 3], 'MIA_LEER': [949, 416, 10, 10, 3], 'MIA_LEER_TASCHE': [949, 416, 10, 10, 3],
    'N35b': [1231, 390, 8, 7, 3], 'N35c': [1234, 481, 12, 8, 3], 'MM03': [1229, 384, 8, 7, 3],
    'MK1': [573, 350, 9, 8, 3], 'MK2': [560, 287, 13, 12, 3], 'MK3': [769, 377, 9, 10, 3], 'MM01': [1212, 393, 10, 11, 3],
    'MM02': [1218, 349, 10, 10, 3], 'MM05': [1168, 373, 11, 13, 3], 'MM06': [1178, 405, 11, 10, 3], 'MM07': [1251, 286, 12, 13, 3],
    'MM08': [1235, 375, 11, 14, 3], 'MM09': [942, 365, 8, 11, 3], 'TIM_FEIER_4': [721, 511, 11, 12, 3], 'N35M2': [937, 410, 8, 8, 2],
}
# Gesichts-Overlays liegen deckungsgleich über ihrem Grundbild (Box aus bilder.js OVERLAYS)
import re, json
ovs = json.loads(re.search(r'const OVERLAYS = (\{.*?\});', open(R + 'bilder.js').read()).group(1))
zeigen = sys.argv[sys.argv.index('--zeigen') + 1] if '--zeigen' in sys.argv else None

def maske(shape, ex, ey, ax, ay, t, s=1.0, dx=0, dy=0):
    m = np.zeros(shape[:2], np.uint8); c = (int(round(ex * s - dx)), int(round(ey * s - dy)))
    A = (max(1, int(round(ax * s))), max(1, int(round(ay * s))))
    cv2.ellipse(m, c, A, 0, 0, 180, 255, max(2, int(round(t * 4.5 * s))))
    cv2.ellipse(m, c, A, 0, -20, 200, 255, max(2, int(round(t * 3.2 * s))))
    return m

def retusche(code, ring, s=1.0, dx=0, dy=0):
    p = O + code + '.webp'
    if not os.path.exists(p): return
    os.makedirs(B, exist_ok=True)
    if not os.path.exists(B + code + '.webp'): shutil.copy(p, B + code + '.webp')
    im = cv2.imread(B + code + '.webp', cv2.IMREAD_UNCHANGED); alpha = im[..., 3] if im.shape[2] == 4 else None
    bgr = im[..., :3].copy(); m = maske(bgr.shape, *ring, s=s, dx=dx, dy=dy)
    if not m.any(): return
    res = cv2.inpaint(bgr, m, max(3, int(ring[4] * 2 * s)), cv2.INPAINT_TELEA)
    out = cv2.cvtColor(res, cv2.COLOR_BGR2RGB) if alpha is None else np.dstack([cv2.cvtColor(res, cv2.COLOR_BGR2RGB), alpha])
    Image.fromarray(out).save(p, 'WEBP', quality=90, method=6)
    print('retuschiert', code)
    if zeigen:
        ys, xs = np.nonzero(m); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max(); pd = max(40, (x1 - x0) * 2)
        a = bgr[max(0, y0 - pd):y1 + pd, max(0, x0 - pd):x1 + pd]; b = res[max(0, y0 - pd):y1 + pd, max(0, x0 - pd):x1 + pd]
        k = 260 / a.shape[1]; cv2.imwrite(f'{zeigen}/{code}.jpg', np.hstack([cv2.resize(a, None, fx=k, fy=k), cv2.resize(b, None, fx=k, fy=k)]))

for code, ring in RINGE.items():
    retusche(code, ring)
    W, H = Image.open(B + code + '.webp').size
    if os.path.exists(O + code + '_h.webp'):   # Handyfoto-Fassung: gleiches Bild, kleiner
        w2, h2 = Image.open(O + code + '_h.webp').size; retusche(code + '_h', ring, s=w2 / W)
    for k, o in ovs.items():
        if o['basis'] == code:
            x, y = o['box'][0] * 1920, o['box'][1] * 1080
            retusche(k, ring, dx=x, dy=y)
