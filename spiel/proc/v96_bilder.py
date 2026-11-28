# V9.6 (Philip 28.11. ~22:30): Gemini-Pakete D (Lynn geht rein), E (Lampe aus), F (Mia mit Handy).
# Quelle: quellen/uploads/v89/philip_28-11b/1..9.jpg (Reihenfolge wie geschickt). Lanczos + leichtes Nachschärfen,
# auf das Original ausgerichtet, kein Weichzeichner. Ersetzte Originale vorher nach bilder_neu/v96_vorher/. Wiederholbar.
import cv2, sys, os, shutil, numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, os.path.dirname(__file__))
from varianten import ausrichten
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')) + '/'
U = R + 'quellen/uploads/v89/philip_28-11b/'; O = R + 'spiel/dist/img/'; SICH = R + 'spiel/bilder_neu/v96_vorher/'
os.makedirs(SICH, exist_ok=True)
def fertig(im, W, H, schaerfe=45):
    im = cv2.resize(im, (W, H), interpolation=cv2.INTER_LANCZOS4)
    p = Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGR2RGB)).filter(ImageFilter.UnsharpMask(1.2, schaerfe, 2))
    return cv2.cvtColor(np.asarray(p), cv2.COLOR_RGB2BGR)
def basis(code):
    q = SICH + code + '.webp'
    return cv2.imread(q if os.path.exists(q) else O + code + '.webp')
def speichere(code, im, q=86):
    if os.path.exists(O + code + '.webp') and not os.path.exists(SICH + code + '.webp'): shutil.copy2(O + code + '.webp', SICH + code + '.webp')
    Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGR2RGB)).save(O + code + '.webp', 'WEBP', quality=q, method=6); print('ok', code)
# (neuer Code, Upload-Nr., ausrichten an)
JOBS = [
    ('SO1b', 1, 'SO1b'), ('SO1c', 2, 'SO1c'),                      # E: Lampe aus
    ('N35be', 3, 'N35be'), ('MIA_HAND', 5, 'MIA_HAND'), ('N35d', 6, 'N35d'), ('MIA_GENh', 7, 'MIA_GEN'),   # F: Mia mit Handy
    ('N14g0', 4, 'N14dw'), ('N14g2', 8, 'N14g'), ('N14g3', 9, 'N14g'),   # D: Lynn geht rein
]
nur = sys.argv[1:]
for code, nr, ref in JOBS:
    if nur and code not in nur: continue
    b = basis(ref); v = fertig(cv2.imread(U + f'{nr}.jpg'), b.shape[1], b.shape[0]); v, M = ausrichten(b, v)
    print(code, 'Verschiebung', np.round(M, 3).tolist()); speichere(code, v)
