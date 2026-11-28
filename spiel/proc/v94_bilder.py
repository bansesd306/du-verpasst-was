# V9.4 (Philip 28.11. abends): Gemini-Bilder N25S (Prüfung: Lynns Stift in seiner Hand, B29) und LIVE2b (Lenas Live:
# Tims Becher halb oben, Zwischenbild LIVE2 → LIVE3, B25). Lanczos + leichtes Nachschärfen, kein Weichzeichner. Wiederholbar.
import cv2, sys, os, numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, os.path.dirname(__file__))
from varianten import ausrichten
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')) + '/'
U = R + 'quellen/uploads/v89/philip_28-11/'; O = R + 'spiel/dist/img/'
def fertig(im, W, H, schaerfe=45):
    im = cv2.resize(im, (W, H), interpolation=cv2.INTER_LANCZOS4)
    p = Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGR2RGB)).filter(ImageFilter.UnsharpMask(1.2, schaerfe, 2))
    return cv2.cvtColor(np.asarray(p), cv2.COLOR_RGB2BGR)
def speichere(code, im, q=86): Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGR2RGB)).save(O + code + '.webp', 'WEBP', quality=q, method=6); print('ok', code)
# N25S: auf N25 ausrichten (gleicher Raum, gleicher Blick)
b = cv2.imread(O + 'N25.webp'); v = fertig(cv2.imread(U + 'N25S.jpg'), b.shape[1], b.shape[0]); v, _ = ausrichten(b, v); speichere('N25S', v)
# LIVE2b: auf LIVE2 ausrichten, dazu die Handy-Fassung wie bei LIVE2/LIVE3 (handylook aus v85_finish)
b = cv2.imread(O + 'LIVE2.webp'); v = fertig(cv2.imread(U + 'LIVE2b.jpg'), b.shape[1], b.shape[0]); v, _ = ausrichten(b, v); speichere('LIVE2b', v)
src = open(R + 'spiel/proc/v85_finish.py', encoding='utf-8').read(); exec(src[src.index('def handylook'):src.index('HANDY = [')], globals())
im = Image.open(O + 'LIVE2b.webp'); im = im.resize((720, 1280), Image.LANCZOS); handylook(im).save(O + 'LIVE2b_h.webp', 'WEBP', quality=80, method=6); print('handy LIVE2b')
