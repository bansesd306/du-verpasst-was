# Tonspur zum Ideenfilm aus den Echtzeit-Aufnahmen (film.py ton): gleiche Stücke, gleiche Überblendungen wie im Schnitt
import subprocess,os,sys,numpy as np
from schnitt import ST,UE,ENDE,A
SR=48000; m=np.zeros((int(ENDE*SR)+SR,2),np.float32); roh={}
LAUT={}   # Name: dB, falls ein Stück heraussticht
def lade(n):
    if n not in roh: roh[n]=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{A}/{n}.webm','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2)
    return roh[n]
for n,a,e,b,_ in ST:
    x=lade(n)[int(a*SR):int(e*SR)].copy(); k=int(UE*SR)
    if len(x)<k*2: print('kurz',n,len(x)/SR); continue
    x[:k]*=np.sin(np.linspace(0,np.pi/2,k))[:,None]; x[-k:]*=np.cos(np.linspace(0,np.pi/2,k))[:,None]; x*=10**(LAUT.get(n,0)/20); i=int(b*SR); m[i:i+len(x)]+=x
    r=np.sqrt(np.mean(x**2))+1e-9; print(f'{b:6.1f} {n:11s} {20*np.log10(r):6.1f} dB  Spitze {20*np.log10(np.abs(x).max()+1e-9):5.1f}')
sp=np.abs(m).max(); m*=min(1,.89/sp) if sp else 1
m[:int(ENDE*SR)].tofile(f'{A}/ton.f32'); subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i',f'{A}/ton.f32','-c:a','aac','-b:a','192k',f'{A}/ton.m4a'],check=True); print('ok',round(ENDE,1))
