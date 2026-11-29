# V10.0 (Philip 29.11. 4:37): Gemini-Paket C (⚑8) – Lynn am Boden: Becher runter (N34S1b), dann halb zu ihm drehen (N34S1c).
# Quelle: quellen/uploads/gemini_29-11/. Lanczos + leichtes Nachschärfen, auf N34S1 ausgerichtet, kein Weichzeichner. Wiederholbar.
import cv2, sys, os, numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, os.path.dirname(__file__))
from varianten import ausrichten
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')) + '/'
U = R + 'quellen/uploads/gemini_29-11/'; O = R + 'spiel/dist/img/'
def fertig(im, W, H, schaerfe=45):
    im = cv2.resize(im, (W, H), interpolation=cv2.INTER_LANCZOS4)
    p = Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGR2RGB)).filter(ImageFilter.UnsharpMask(1.2, schaerfe, 2))
    return cv2.cvtColor(np.asarray(p), cv2.COLOR_RGB2BGR)
def farbe_angleichen(b, v):
    # Mittelwert/Streuung je Kanal im Lab-Raum auf das Original bringen (Gemini verschiebt Farben leicht)
    bl = cv2.cvtColor(b, cv2.COLOR_BGR2LAB).astype(np.float32); vl = cv2.cvtColor(v, cv2.COLOR_BGR2LAB).astype(np.float32)
    for k in range(3):
        vl[..., k] = (vl[..., k] - vl[..., k].mean()) / (vl[..., k].std() + 1e-6) * bl[..., k].std() + bl[..., k].mean()
    return cv2.cvtColor(np.clip(vl, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
for code, ref in [('N34S1b', 'N34S1'), ('N34S1c', 'N34S1')]:
    b = cv2.imread(O + ref + '.webp'); v = fertig(cv2.imread(U + code + '.jpg'), b.shape[1], b.shape[0])
    v, M = ausrichten(b, v); v = farbe_angleichen(b, v)
    print(code, 'Verschiebung', np.round(M, 3).tolist(), 'Restabweichung', round(float(np.abs(v.astype(int) - b).mean()), 2))
    Image.fromarray(cv2.cvtColor(v, cv2.COLOR_BGR2RGB)).save(O + code + '.webp', 'WEBP', quality=86, method=6)
