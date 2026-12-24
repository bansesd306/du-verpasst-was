# Kontaktbogen: python3 bogen.py ORDNER ZIEL [JEDES] [SPALTEN]
import sys,glob,os
from PIL import Image,ImageDraw
O,Z=sys.argv[1:3]; j=int(sys.argv[3]) if len(sys.argv)>3 else 1; s=int(sys.argv[4]) if len(sys.argv)>4 else 5
L=sorted(glob.glob(O+'/*.jpg'))[::j]; w,h=360,166; B=Image.new('RGB',(s*w,-(-len(L)//s)*h))
for i,f in enumerate(L):
    b=Image.open(f); b.draft('RGB',(w*2,h*2)); b=b.resize((w,h)); ImageDraw.Draw(b).text((4,2),f"{int(os.path.basename(f)[:5])/25:.1f}",fill='yellow'); B.paste(b,(i%s*w,i//s*h))
B.save(Z,quality=82)
