# Tonspur zum Trailer, alles aus dist/ton. Zeiten wie in film.py
import subprocess,numpy as np
SR=48000; T='/home/user/probe/spiel/dist/ton/'; D=12.6; S=60/123.94; E0=D+24*S; ENDE=E0+27
def l(f,af='anull'): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',T+f+'.mp3','-af',af,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).copy()
m=np.zeros((int(ENDE*SR)+SR,2),np.float32); db=lambda v:10**(v/20)
def dazu(x,t,v,ein=.005,aus=.02,ab=0,bis=None):
    x=x[int(ab*SR):None if bis is None else int(bis*SR)].copy(); n=len(x); e=np.ones(n,np.float32); a=min(n,int(ein*SR)); b=min(n,int(aus*SR)); e[:a]*=np.sin(np.linspace(0,np.pi/2,a)); e[n-b:]*=np.cos(np.linspace(0,np.pi/2,b))
    i=int(t*SR); n=min(n,len(m)-i); m[i:i+n]+=(x*e[:,None]*db(v))[:n]
uhr=l('uhr'); dazu(np.concatenate([uhr[int(.04*SR):int(8.042*SR)]]*2),.4,-3,.3,1.0,0,7.6)
dazu(l('PR3_stift'),3.9,-9,.2,.4,0,4.2)
# Party hinter dem Fenster: derselbe Song, dumpf, wird beim Heranfahren etwas offener; auf dem letzten Halbschlag kurz weg, dann der Drop
M='M1_party'; ab=8.375-(D-4.6); d1=l(M,'lowpass=f=230,lowpass=f=230'); d2=l(M,'lowpass=f=520,lowpass=f=520')
k=int(D*SR)-int(4.6*SR); w=np.clip((np.arange(k)/SR-3.6)/3.6,0,1)[:,None]; a=int(ab*SR); f=(d1[a:a+k]*np.sqrt(1-w)*db(-3)+d2[a:a+k]*np.sqrt(w)*db(-3)).astype(np.float32)
f*=np.interp(np.arange(k)/SR,[0,2.5,k/SR-.24,k/SR-.2,k/SR],[0,.7,1,0,0])[:,None].astype(np.float32); dazu(f,4.6,0)
dazu(l('whoosh_kurz'),D-.62,-4)
dazu(l(M),D,0,.002,.004,8.375,8.375+24*S)
dazu(l('johlen'),D,-10,.02,1.5,0,4.2); dazu(l('crowd_cheers'),D+6*S,-15,.05,.8,0,2.2); dazu(l('gelaechter'),D+14*S,-16,.1,.6,0,2.6)
# Zuhause: Party weit weg, das Handy vibriert auf der Decke
dazu(l('muffled_party_start','lowpass=f=260'),E0+.02,-17,.6,1.2,0,7.6)
bz=l('bzzz'); [dazu(bz,E0+t,v) for t,v in((1.45,-4),(2.55,-4),(3.45,-3),(4.15,-3),(4.75,-2),(10.85,1))]
dazu(l('Outro'),E0+12.6,-1,1.4,2.0,65,65+ENDE-E0-12.6)
m=m[:int(ENDE*SR)]; p=np.abs(m).max(); print('Spitze vor dem Begrenzen',round(20*np.log10(p),1))
m.astype('<f4').tofile('ton.f32')
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','ton.f32','-af','volume=2.6dB,alimiter=limit=0.84:attack=3:release=80:level=0','-c:a','pcm_s16le','ton.wav'])
