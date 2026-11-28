# Kontaktbogen aus t_video-Frames: python3 t_frames.py ORDNER VON_SEK BIS_SEK AUS.jpg [SPALTEN] [MAXBILDER]
import sys, glob, os
from PIL import Image, ImageDraw
d, a, z, aus = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
sp = int(sys.argv[5]) if len(sys.argv) > 5 else 6; mx = int(sys.argv[6]) if len(sys.argv) > 6 else 48
fs = sorted(f for f in glob.glob(d + '/f/*.jpg') if a <= float(os.path.basename(f)[6:-4]) <= z)
if len(fs) > mx: fs = [fs[int(i * len(fs) / mx)] for i in range(mx)]
im0 = Image.open(fs[0]); w, h = im0.size; s = 300 / w; tw, th = int(w * s), int(h * s)
zl = (len(fs) + sp - 1) // sp; B = Image.new('RGB', (sp * tw, zl * (th + 16)), 'white'); D = ImageDraw.Draw(B)
for i, f in enumerate(fs):
    x, y = (i % sp) * tw, (i // sp) * (th + 16); B.paste(Image.open(f).resize((tw, th)), (x, y + 16)); D.text((x + 3, y + 2), os.path.basename(f)[:-4], fill='black')
B.save(aus, quality=80); print(len(fs), 'Bilder ->', aus)
