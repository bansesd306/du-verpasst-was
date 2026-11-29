# V10.1 (Philip 29.11. 14:19): Gemini-Pakete J (HAUS_ruhig, TREPPE_ruhig), K (N34ZB mit Partyfenster wie N34ZA), L (LDh/LDw mit Kinn auf der Hand wie LD1).
# Quelle quellen/uploads/gemini_29-11/. Lanczos + leichtes Nachschärfen, ausgerichtet, Farbe angeglichen, kein Weichzeichner. Wiederholbar
# (ersetzte Originale vorher nach bilder_neu/v101_vorher/).
import cv2, sys, os, re, json, shutil, numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, os.path.dirname(__file__))
from varianten import ausrichten, maske, speichere_overlay
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')) + '/'
U = R + 'quellen/uploads/gemini_29-11/'; O = R + 'spiel/dist/img/'; SICH = R + 'spiel/bilder_neu/v101_vorher/'
os.makedirs(SICH, exist_ok=True)
def fertig(im, W, H, schaerfe=45):
    im = cv2.resize(im, (W, H), interpolation=cv2.INTER_LANCZOS4)
    p = Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGR2RGB)).filter(ImageFilter.UnsharpMask(1.2, schaerfe, 2))
    return cv2.cvtColor(np.asarray(p), cv2.COLOR_RGB2BGR)
def basis(code):
    q = SICH + code + '.webp'
    return cv2.imread(q if os.path.exists(q) else O + code + '.webp')
def farbe(b, v, m=None):
    bl = cv2.cvtColor(b, cv2.COLOR_BGR2LAB).astype(np.float32); vl = cv2.cvtColor(v, cv2.COLOR_BGR2LAB).astype(np.float32)
    m = np.ones(b.shape[:2], bool) if m is None else m
    for k in range(3):
        vl[..., k] = (vl[..., k] - vl[..., k][m].mean()) / (vl[..., k][m].std() + 1e-6) * bl[..., k][m].std() + bl[..., k][m].mean()
    return cv2.cvtColor(np.clip(vl, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
def speichere(code, im):
    if os.path.exists(O + code + '.webp') and not os.path.exists(SICH + code + '.webp'): shutil.copy2(O + code + '.webp', SICH + code + '.webp')
    Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGR2RGB)).save(O + code + '.webp', 'WEBP', quality=86, method=6); print('ok', code)
# Vollbilder: (Code, Quelle, ausrichten an, Farbe angleichen?)
# HAUS/TREPPE ruhig: Licht soll sich ändern -> nur Farbe aus Bereichen ohne Partylicht (untere Hälfte) angleichen
for code, quelle, ref in [('HAUS_ruhig', 'HAUS_ruhig', 'HAUS'), ('TREPPE_ruhig', 'TREPPE_ruhig', 'TREPPE'), ('N34ZB', 'N34ZB', 'N34ZB')]:
    b = basis(ref); v = fertig(cv2.imread(U + quelle + '.jpg'), b.shape[1], b.shape[0]); v, M = ausrichten(b, v)
    h = b.shape[0]; m = np.zeros(b.shape[:2], bool); m[h // 2:] = True
    v = farbe(b, v, m); print(code, 'Verschiebung', np.round(M, 3).tolist()); speichere(code, v)
# Restaurant-Overlays: Gesicht auf LD1, Maske nur im Gesicht/Hand-Bereich
bjp = R + 'spiel/bilder.js'; bj = open(bjp, encoding='utf-8').read()
ov = json.loads(re.search(r'^const OVERLAYS = (\{.*\});$', bj, re.M).group(1))
b = cv2.imread(O + 'LD1.webp')
for ziel, quelle in [('LDh', 'LDh_neu'), ('LDw', 'LDw_neu')]:
    if os.path.exists(O + ziel + '.webp') and not os.path.exists(SICH + ziel + '.webp'): shutil.copy2(O + ziel + '.webp', SICH + ziel + '.webp')
    v = fertig(cv2.imread(U + quelle + '.jpg'), b.shape[1], b.shape[0]); v, M = ausrichten(b, v)
    h, w = b.shape[:2]; fm = np.zeros((h, w), bool); fm[int(.03*h):int(.45*h), int(.40*w):int(.62*w)] = True
    v = farbe(b, v, fm)
    a = maske(b, v, box=(.38, .02, .64, .48), schwelle=16, wachsen=.008, minfrac=.0001)
    bx = speichere_overlay(v, a, O + ziel + '.webp'); ov[ziel] = {'basis': 'LD1', 'box': bx}; print(ziel, bx)
bj = re.sub(r'^const OVERLAYS = \{.*\};$', lambda m: 'const OVERLAYS = ' + json.dumps(ov, ensure_ascii=False) + ';', bj, flags=re.M)
open(bjp, 'w', encoding='utf-8').write(bj)
