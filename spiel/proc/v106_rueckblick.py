# PROBE erinnerung: „altes“ Handyfoto für den Rückblick, Ausschnitt aus N28 (Sofa, hinten an der Tür ein Paar), wärmer und matter
import sys
import numpy as np
from PIL import Image
im = Image.open('dist/img/N28.webp').convert('RGB'); W, H = im.size
a = np.asarray(im.crop((0, 0, round(H * 9 / 16), H))).astype('float32')
g = (a @ np.array([.3, .59, .11], 'float32'))[..., None]
a = (a * .55 + g * .45) * np.array([1.22, 1.02, .78], 'float32') * 1.08 + 6
aus = Image.fromarray(np.clip(a, 0, 255).astype('uint8'))
for ziel in sys.argv[1:] or ['dist/img/N28j.webp', 'bilder_neu/N28j.webp']: aus.save(ziel, quality=88, method=6)
