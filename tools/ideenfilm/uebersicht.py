# python3 uebersicht.py ZIEL NAME…  (AUS = Ordner mit den Bildern)
import sys,glob,os
from PIL import Image,ImageDraw
A=os.environ.get('AUS','/tmp/w/p/film'); w,h,s=225,104,8; R=[]
for n in sys.argv[2:]:
    L=sorted(glob.glob(f'{A}/{n}/*.jpg')); j=int(os.environ.get('JEDES','1')); L=L[::j]; B=Image.new('RGB',(s*w,-(-len(L)//s)*h+4),'red')
    for i,f in enumerate(L):
        b=Image.open(f); b.draft('RGB',(w*2,h*2)); b=b.resize((w,h)); ImageDraw.Draw(b).text((3,2),f"{int(os.path.basename(f)[:5])/25:.1f}",fill='yellow'); B.paste(b,(i%s*w,i//s*h+4))
    R.append(B)
Z=Image.new('RGB',(s*w,sum(r.height for r in R))); y=0
for r in R: Z.paste(r,(0,y)); y+=r.height
Z.save(sys.argv[1],quality=84); print(Z.size)
