# Tonspur zum Ideenfilm aus den Echtzeit-Aufnahmen (film.py ton): gleiche Stücke, gleiche Überblendungen wie im Schnitt
import subprocess,os,sys,numpy as np
from schnitt import ST,UE,ENDE,A,WAS
SR=48000; m=np.zeros((int(ENDE*SR)+SR,2),np.float32); roh={}
BILD={'band':6.76,'hinein':7.88}
for n in {s[0] for s in ST}:
    if os.path.exists(f'{A}/{n}.bmarke'): BILD[n]=float(open(f'{A}/{n}.bmarke').read())   # wann die Stelle im Bild beginnt; der Echtzeitlauf hat seine eigene Marke (NAME.marke)
LAUT={'kraft':12,'freitag':7,'selbst':3,'hinlegen':-2,'suche':9,'saal':6}   # Name: dB, falls ein Stück heraussticht
def lade(n):
    if n not in roh: roh[n]=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{A}/{n}.webm','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2)
    return roh[n]
for n,a,e,b,_ in ST:
    v=float(open(f'{A}/{n}.marke').read())-BILD[n] if n in BILD else 0; x=lade(n)[max(0,int((a+v)*SR)):int((e+v)*SR)].copy(); k=int(UE*SR)
    if len(x)<k*2: print('kurz',n,len(x)/SR); continue
    x[:k]*=np.sin(np.linspace(0,np.pi/2,k))[:,None]; x[-k:]*=np.cos(np.linspace(0,np.pi/2,k))[:,None]; x*=10**(LAUT.get(n,0)/20); i=int(b*SR); m[i:i+len(x)]+=x
    r=np.sqrt(np.mean(x**2))+1e-9; print(f'{b:6.1f} {n:11s} {20*np.log10(r):6.1f} dB  Spitze {20*np.log10(np.abs(x).max()+1e-9):5.1f}')
# Die Musik im Menü läuft über ein eigenes Audio-Element und fehlt in der Aufnahme: hier dazugeben
M=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','/home/user/probe/spiel/dist/ton/muffled_party_start.mp3','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2)
def menue(von,bis,ab,db,ein=.8,aus=.6):
    x=M[int(ab*SR):int((ab+bis-von)*SR)].copy(); k,l=int(ein*SR),int(aus*SR); x[:k]*=np.linspace(0,1,k)[:,None]; x[-l:]*=np.linspace(1,0,l)[:,None]; m[int(von*SR):int(von*SR)+len(x)]+=x*10**(db/20)
S={}
for n,a,e,b,i in ST: S.setdefault(n,[]).append((b,b+e-a))
if WAS=='zwoelf': menue(S['bescheid'][1][0],S['bescheid'][1][1],4,-3); menue(S['band'][0][1]-1.2,S['zugleich'][0][1],8,-3); menue(S['freitag'][-1][1]-.6,ENDE,12,-3,1.2,1.5)
if WAS=='neu': menue(*S['chatlog'][0],20,-9)   # der Verlauf ist im Spiel still
sp=np.abs(m).max(); m*=min(1,.89/sp) if sp else 1
m[:int(ENDE*SR)].tofile(f'{A}/ton.f32'); subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i',f'{A}/ton.f32','-c:a','aac','-b:a','192k',f'{A}/ton.m4a'],check=True); print('ok',round(ENDE,1))
