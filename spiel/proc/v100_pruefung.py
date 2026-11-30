# Philip 29.11. nachts: Prokrastinier-/Lern-Weg – nach „Noch zehn Minuten“ (N25L, Raum fast leer) darf nicht wieder
# der volle Raum (N25S) kommen. N25LS = leerer Raum N25L + Schreibtisch mit Hand und Stift aus N25S (weich eingesetzt).
import numpy as np
from PIL import Image, ImageFilter
D = 'dist/img/'
L = Image.open(D + 'N25L.webp').convert('RGB'); W, H = L.size
S = Image.open(D + 'N25S.webp').convert('RGB')
sc, dx, dy = 1.005, 8, -3
S2 = S.resize((round(S.width * sc), round(S.height * sc)), Image.LANCZOS)
S3 = Image.new('RGB', (W, H)); S3.paste(S2, (-dx, -dy))
m = Image.new('L', (W, H), 0)
from PIL import ImageDraw
ImageDraw.Draw(m).rectangle((730, 850, 1320, H), fill=255)
m = m.filter(ImageFilter.GaussianBlur(22))
out = Image.composite(S3, L, m)
out.save(D + 'N25LS.webp', quality=88)
out.resize((960, 540)).save('/tmp/claude-0/sp/N25LS.jpg', quality=90)
