"""Anfangsscreen mit wenig Grafikspeicher (25.12.2026, N43; Philip: „manche Bereiche schwarz“, „manches verschwindet einfach immer wieder“).
Filmt als Android-Handy (833 × 385, dpr 2,8) vom ersten Bild an, tippt einmal und zählt Bilder, in denen Wand, Tisch oder Fenster fehlen.

  python3 t_startknapp.py 12/18/24 PORT [PORT …]      Speicher in MB; Stand 25.12.: vorher ab 24 MB vollständig, jetzt ab 12 MB
"""
import asyncio,sys,base64,io,time
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
ARG=['--no-sandbox','--mute-audio','--override-use-software-gl-for-tests','--enable-gpu','--ignore-gpu-blocklist','--enable-gpu-rasterization']
async def lauf(p,port,mb):
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=ARG+[f'--force-gpu-mem-available-mb={mb}'])
    c=await b.new_context(user_agent='Mozilla/5.0 (Linux; Android 14; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36',viewport={'width':833,'height':385},has_touch=True,is_mobile=True,device_scale_factor=2.8125); s=await c.new_page(); cd=await c.new_cdp_session(s); F=[]
    async def ack(e):
        F.append((time.time(),e['data']))
        try: await cd.send('Page.screencastFrameAck',{'sessionId':e['sessionId']})
        except Exception: pass
    cd.on('Page.screencastFrame',lambda e:asyncio.ensure_future(ack(e)))
    await cd.send('Page.startScreencast',{'format':'jpeg','quality':70,'maxWidth':833,'maxHeight':385,'everyNthFrame':1})
    await s.goto(f'http://localhost:{port}/index.html?probe=an&vorspann=aus',wait_until='commit'); await s.wait_for_timeout(5500); await s.touchscreen.tap(300,300); await s.wait_for_timeout(4500); await cd.send('Page.stopScreencast'); await b.close()
    return [(t,np.asarray(Image.open(io.BytesIO(base64.b64decode(d))).convert('RGB').resize((833,385))).astype(int)) for t,d in F]
def pruef(x):
    wand=(x[110:200,360:460].max(axis=2)<=6).mean()>.3 or (x[200:290,160:260].max(axis=2)<=6).mean()>.3
    r=x[225:255,275:300]; tisch=(r[...,0]-r[...,1]>25).sum()<=60; rahmen=(x[60:200,525:715].max(axis=2)>60).mean()<=.7
    return wand,tisch,rahmen
async def main():
    async with async_playwright() as p:
        Z=[]
        for port in sys.argv[2:]:
            for mb in sys.argv[1].split('/'):
                F=await lauf(p,port,int(mb)); hell=[i for i,(t,x) in enumerate(F) if x.max()>60 and x.mean()>4]; t0=F[hell[0]][0]; A=[(t-t0,x) for t,x in F if t-t0>.35]
                D=[pruef(x) for _,x in A]; weg=[i for i,d in enumerate(D) if any(d)]; print(port,mb,'MB:',len(D),'Bilder, unvollstaendig',len(weg),'(Wand %d, Tisch %d, Fenster %d)'%tuple(sum(d[k] for d in D) for k in range(3)),'zuletzt bei %.1f s'%A[weg[-1]][0] if weg else '',flush=True)
                if weg: Z.append(A[weg[len(weg)//2]][1])
        if Z:
            w=Image.new('RGB',(3*420,196*((len(Z)+2)//3))); [w.paste(Image.fromarray(x.astype('uint8')).resize((416,192)),(i%3*420,i//3*196)) for i,x in enumerate(Z)]; w.save('/tmp/startknapp.jpg',quality=80)
asyncio.run(main())
