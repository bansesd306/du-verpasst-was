# V9.3 (Philip 28.11. abends, B03): Weg zum Haus – im zweiten Bild (N11) standen die Autos/Bäume vorn genau gleich wie im ersten,
# obwohl er näher am Haus ist. Jetzt: N11 = Ausschnitt 1,14x aus HAUS_WEIT (Vordergrund rückt näher), N12 bleibt 1,3x. Kein Weichzeichner.
# Wiederholbar: Quelle ist die Sicherung bilder_neu/v92_vorzoom/N11_HAUS_WEIT.webp (= unverändertes HAUS_WEIT).
import cv2
from PIL import Image, ImageFilter
G = '/home/claude/game/'; O = G + 'dist/img/'
h2 = cv2.imread(G + 'bilder_neu/v92_vorzoom/N11_HAUS_WEIT.webp'); H, W = h2.shape[:2]
z = 1.14; cw, ch = int(W / z), int(H / z); x0 = int(W * .52 - cw * .5); y0 = int(H * .04)
im = cv2.resize(h2[y0:y0 + ch, x0:x0 + cw], (W, H), interpolation=cv2.INTER_LANCZOS4)
Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGR2RGB)).filter(ImageFilter.UnsharpMask(1.2, 45, 2)).save(O + 'HAUS_NAEHER.webp', 'WEBP', quality=86, method=6)
print('ok HAUS_NAEHER')
