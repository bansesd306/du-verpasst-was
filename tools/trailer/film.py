# Trailer: 1920x1080, 25 B/s, aus den Spielbildern. Musik „Dance Until Dark“ (M1_party), Schlag 0,48413 s, Drop bei 8,345 s der Datei.
import sys,os,subprocess,numpy as np,cv2
from PIL import Image
cv2.setNumThreads(1)
HOCH=os.environ.get('HOCH')=='1'   # Hochformat für Status und Story
FPS=25; W,H=(720,1280) if HOCH else (1920,1080); TD='hoch/' if HOCH else ''; I='/home/user/probe/spiel/dist/img/'; V='/home/user/probe/spiel/dist/vid/'
S=60/123.94; D=12.6   # D = Zeitpunkt des Drops im Film
B=lambda n:D+n*S
bilder={}
def bild(c):
    if c not in bilder:
        i=Image.open(I+c+'.webp').convert('RGB'); s=max(W*1.0/i.width,H*1.0/i.height)
        bilder[c]=np.asarray(i.resize((round(i.width*s),round(i.height*s)),Image.LANCZOS))
    return bilder[c]
def cut(a,z,cx=.5,cy=.5):   # Ausschnitt mit Zoom z um den Punkt (cx,cy), teilpixelgenau
    h,w=a.shape[:2]; ww,hh=W/z,H/z; x=(w-ww)*cx; y=(h-hh)*cy
    return cv2.warpAffine(a,np.float32([[1/z,0,x],[0,1/z,y]]),(W,H),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
def png(n):
    a=np.asarray(Image.open(n).convert('RGBA')); m=np.nonzero(a[...,3].max(1))[0]; k=np.nonzero(a[...,3].max(0))[0]
    if not len(m): return None
    y0,y1,x0,x1=m[0],m[-1]+1,k[0],k[-1]+1; return a[y0:y1,x0:x1,:3].astype(np.uint16),a[y0:y1,x0:x1,3:].astype(np.uint16),x0,y0
TX={k:png(TD+k+'.png') for k in('t1','t2','t3','t4','t5','t6','t7','t8','t9','ende','h1','h2','h3','h4','h5')}
def drauf(f,k,al,dx=0,dy=0):
    if al<=0: return
    c,a,x,y=TX[k]; x+=dx; y+=dy; hy=min(H-y,c.shape[0]); s=0
    if y<0: s=-y; y=0
    if hy<=s: return
    c,a=c[s:hy],a[s:hy]; z=f[y:y+hy-s,x:x+c.shape[1]]; aa=(a*int(al*256))>>8
    z[:]=((z*(255-aa)+c*aa)//255).astype(np.uint8)
glatt=lambda x:(lambda x:x*x*(3-2*x))(min(1,max(0,x)))
def ein(t,a,e,r=.5,o=.4): return glatt((t-a)/r)*glatt((e-t)/o)
cap=cv2.VideoCapture(V+'N34v.mp4'); loop=[]
while True:
    ok,f=cap.read()
    if not ok: break
    loop.append(cv2.cvtColor(f,cv2.COLOR_BGR2RGB))
vfps=cap.get(cv2.CAP_PROP_FPS) or 24
def balkon(t):
    n=len(loop); p=t*vfps; i=int(p)%n; a=loop[i]
    if HOCH: a=cv2.resize(a,(round(a.shape[1]*H/a.shape[0]),H),interpolation=cv2.INTER_CUBIC); x=int((a.shape[1]-W)*.34); return np.ascontiguousarray(a[:,x:x+W])
    return cv2.resize(a,(W,H),interpolation=cv2.INTER_CUBIC) if a.shape[1]!=W else a
dunkel=lambda f,v:cv2.convertScaleAbs(f,alpha=v)
P=[('N35w',4,.5,.4),('N32d',2,.5,.55),('N32c',2,.55,.3),('MIA_GRINST',2,.5,.3),('FEUER',2,.5,.5),('TV0',2,.5,.3),('N32e',2,.5,.4),('N32b',2,.45,.4),('BALKON_GRUPPE',2,.5,.4),('N19',4,.5,.3)]
if HOCH: P=[('N35w',4,.66,.4),('N32d',2,.5,.55),('JONAS_TISCH',2,.5,.3),('MIA_GRINST',2,.52,.3),('FEUER',2,.8,.5),('TV0',2,.56,.3),('N32e',2,.52,.4),('N32b',2,.74,.4),('LENA_SELFIE',2,.5,.4),('N19',4,.75,.3)]
ZX=.24 if HOCH else .35
# Szenen: (Beginn, Ende, Funktion(t relativ, Anteil), Blende am Anfang)
def ken(c,z0,z1,cx=.5,cy=.5,hell=1): return lambda t,p:(lambda f:f if hell==1 else dunkel(f,hell))(cut(bild(c),z0+(z1-z0)*p,cx,cy))
schwarz=lambda t,p:np.zeros((H,W,3),np.uint8)
E0=B(24)
SZ=[(0,3.6,schwarz,0),(3.6,7.9,ken('N09',1.02,1.1,ZX,.55),1.0),(7.9,D,ken('K12',1.03,1.3 if HOCH else 1.42,.84 if HOCH else .86,.4),.9)]
n=0
for c,s,cx,cy in P:
    def f(t,p,c=c,cx=cx,cy=cy,s=s):
        ph=(t/S)%1; puls=.018*np.exp(-ph*5); return cut(bild(c),1.03+.05*p+puls,cx,cy)
    SZ.append((B(n),B(n+s),f,0.0 if n==0 else .16)); n+=s
SZ+=[(E0,E0+7.4,ken('N02D',1.02,1.07,.45,.6),0),(E0+7.4,E0+14.6,schwarz,.5),(E0+14.6,E0+20.4,lambda t,p:balkon(t),1.6),(E0+20.4,E0+27,lambda t,p:dunkel(cut(bild('K12'),1.12+.03*p,.8 if HOCH else .5,.4),.34),1.2)]
ENDE=SZ[-1][1]
def szene(i,t): a,e,f,_=SZ[i]; return f(t-a,min(1,(t-a)/(e-a)))
def rahmen(t):
    i=max(k for k,s in enumerate(SZ) if t>=s[0]-1e-6); a,e,_,bl=SZ[i]; f=np.ascontiguousarray(szene(i,t)).copy()
    if bl and t<a+bl: x=glatt((t-a)/bl); f=cv2.addWeighted(np.ascontiguousarray(szene(i-1,t)),1-x,f,x,0)
    drauf(f,'t1',ein(t,.7,3.5,.6,.5)); drauf(f,'t2',ein(t,4.6,7.7)); drauf(f,'t3',ein(t,8.7,D-.05,.5,.12)); drauf(f,'t4',ein(t,D,B(4),.05,.15))
    if E0<=t<E0+7.7:
        u=t-E0; fertig=[1.5,2.6,3.5,4.2,4.8]; k=sum(u>=x for x in fertig); weg=1-glatt((u-7.0)/.6)
        if u>1.35: rein=1-(1-min(1,(u-1.35)/.6))**3; dy=int((1-rein)*H*1.02); w=max([0]+[1-(u-x)/.35 for x in fertig[:k] if u-x<.35]); dx=int(5*w*np.sin(u*95)); drauf(f,f'h{max(1,k)}',weg,dx+(0 if HOCH else 260),dy)
        drauf(f,'t5',ein(t,E0+.35,E0+7.0,.4,.6))
    drauf(f,'t6',ein(t,E0+8.1,E0+10.4,.6,.35)); drauf(f,'t7',ein(t,E0+10.9,E0+12.7,.12,.35)); drauf(f,'t8',ein(t,E0+12.8,E0+14.9,.5,.7))
    drauf(f,'t9',ein(t,E0+16,E0+20.2,.7,.6)); drauf(f,'ende',ein(t,E0+21,ENDE+9,.8,.1))
    if t>ENDE-1: f=dunkel(f,max(0,ENDE-t))
    return f
if __name__=='__main__':
    if sys.argv[1]=='bogen':
        zs=[float(x) for x in sys.argv[2].split(',')]; k=8 if HOCH else 4; bw,bh=(180,320) if HOCH else (480,270); r=-(-len(zs)//k); b=np.zeros((r*bh,k*bw,3),np.uint8)
        for i,t in enumerate(zs): b[i//k*bh:(i//k+1)*bh,i%k*bw:(i%k+1)*bw]=cv2.resize(rahmen(t),(bw,bh),interpolation=cv2.INTER_AREA)
        Image.fromarray(b).save('/tmp/w/p/bogen.jpg',quality=85); print('Ende',ENDE,'E0',E0)
    else:
        a,e=int(sys.argv[2]),int(sys.argv[3]); o=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p','-threads','2',sys.argv[1]],stdin=subprocess.PIPE)
        for i in range(a,min(e,int(ENDE*FPS))): o.stdin.write(rahmen(i/FPS).tobytes())
        o.stdin.close(); o.wait()
