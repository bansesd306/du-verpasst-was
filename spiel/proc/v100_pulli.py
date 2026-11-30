"""V10.0: Lynns Pulli auf dem Balkon einheitlich (Philip 30.11.). Wiederholbar:
N14k/N14s/N14t (+ Mund-Overlays N14ks/N14ss) waren im Pulli ~7 % dunkler/kühler als N14.
Pro Kanal wird der Pulli-Mittelwert (feste Region) an N14 angeglichen, nur auf pulli-farbenen Pixeln (weich maskiert).
Originale: bilder_neu/v100_vorpulli/ (Wiederholung rechnet immer vom Original)."""
import os, shutil, numpy as np
from PIL import Image, ImageFilter
D = os.path.join(os.path.dirname(__file__), '..'); IMG = D + '/dist/img'; BAK = D + '/bilder_neu/v100_vorpulli'
os.makedirs(BAK, exist_ok=True)
def region(a):
    h, w, _ = a.shape; return a[int(.72*h):int(.90*h), int(.66*w):int(.80*w)].reshape(-1, 3).mean(0)
def orig(n):
    b = f'{BAK}/{n}.webp'
    if not os.path.exists(b): shutil.copy(f'{IMG}/{n}.webp', b)
    return Image.open(b).convert('RGB')
ref = region(np.asarray(Image.open(f'{IMG}/N14.webp').convert('RGB')).astype(float))
for n, ov in (('N14k', 'N14ks'), ('N14s', 'N14ss'), ('N14t', None)):
    im = orig(n); a = np.asarray(im).astype(float); gain = ref / region(a)
    print(n, 'Gain', gain.round(3))
    def anwenden(img, g):
        x = np.asarray(img).astype(float); h, w, _ = x.shape
        pul = np.clip((x[..., 2] - x[..., 1] - 8) / 10, 0, 1)            # pulli-farben (B > G), Haut/Haare/Lichter kaum
        yy = np.clip((np.arange(h) / h - .45) / .08, 0, 1)[:, None]      # nur unterhalb von Gesicht/Hals
        m = Image.fromarray((pul * yy * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(6)); m = np.asarray(m).astype(float)[..., None] / 255
        return Image.fromarray(np.clip(x * (1 + (g - 1) * m), 0, 255).astype('uint8'))
    anwenden(im, gain).save(f'{IMG}/{n}.webp', quality=88, method=6)
    if ov:   # Overlay (Mund) liegt im Gesicht – nur Gesamthelligkeit des Mund-Bereichs bleibt, kein Pulli drin; unverändert lassen
        orig(ov)
print('fertig')
