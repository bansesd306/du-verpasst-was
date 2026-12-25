# Kurzfilm zu den zwölf stärksten Ideen: spielt jede Vorführung aus der Probefassung Bild für Bild ab (25 B/s, unabhängig davon, wie langsam der Rechner ist).
# Marken (szenen.py) legen Bild und Ton aneinander: NAME.bmarke = im Bildlauf, NAME.marke = im Echtzeitlauf
# python3 film.py bild NAME…   → NAME/00000.jpg …      python3 film.py ton NAME…   → NAME.webm (Echtzeit, gleiche Handgriffe)
import asyncio,sys,os,json,base64,time
from playwright.async_api import async_playwright
from szenen import SZENEN
HIER=os.path.dirname(os.path.abspath(__file__)); AUS=os.environ.get('AUS','/tmp/w/p/film'); PORT=os.environ.get('PORT','8821'); FPS=25; W,H,DSF=833,385,2
UA='Mozilla/5.0 (Linux; Android 14; SM-S911B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36'
FINGER="""()=>{const d=document.createElement('div');d.id='finger';d.style.cssText='position:fixed;left:0;top:0;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(255,255,255,.42);border:2px solid rgba(255,255,255,.9);box-sizing:border-box;box-shadow:0 2px 14px rgba(0,0,0,.45);z-index:2147483647;pointer-events:none;opacity:0';document.body.appendChild(d);
 window.__finger=(x,y,an)=>{d.style.transform=`translate(${x}px,${y}px) scale(${an?1:1.35})`;d.style.opacity=an?1:0};
 const s=document.createElement('style');s.textContent='#probeknopf,#fehlerknopf,#sprungknopf,#stoppuhr,#knopfreihe .test{display:none!important}'+(window.__css||'');document.head.appendChild(s);
 let n=0;window.__auto=ms=>setInterval(()=>{n=document.querySelector('#weiter.an')?n+100:0;if(n>=ms){n=0;Spiel._debug.tippen()}},100)}"""
TON="""()=>{const C=AudioNode.prototype.connect;AudioNode.prototype.connect=function(z,...a){if(z instanceof AudioDestinationNode){const c=this.context;if(!c.__auf){c.__auf=c.createMediaStreamDestination();window.__strom=c.__auf.stream}C.call(this,c.__auf)}return C.call(this,z,...a)}}"""
async def seite(b,ton):
    c=await b.new_context(viewport={'width':W,'height':H},device_scale_factor=1 if ton else DSF,has_touch=True,is_mobile=True,user_agent=UA); s=await c.new_page(); s.fehler=[]
    s.on('pageerror',lambda e:s.fehler.append(str(e)[:200]+' | '+(e.stack or '')[:500]))
    await s.add_init_script(f"({TON})()" if ton else open(HIER+'/uhr.js').read())
    await s.goto(f'http://localhost:{PORT}/index.html?probe=an&vorspann=aus'); await s.wait_for_timeout(900); await s.touchscreen.tap(416,330); await s.wait_for_timeout(900); await s.evaluate(FINGER)
    return s
class Hand:   # Finger: tippen, ziehen (Zeiten in Filmsekunden)
    def __init__(h,s): h.s=s; h.unten=False
    async def los(h,x,y): h.unten=True; h.cdp=getattr(h,'cdp',None) or await h.s.context.new_cdp_session(h.s); h.x,h.y=x,y; await h.s.evaluate('p=>__finger(p[0],p[1],1)',[x,y]); await h.cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
    async def zu(h,x,y): h.x,h.y=x,y; await h.s.evaluate('p=>__finger(p[0],p[1],1)',[x,y]); await h.cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y}]})
    async def ab(h):
        if not h.unten: return
        h.unten=False; await h.s.evaluate('p=>__finger(p[0],p[1],0)',[h.x,h.y]); await h.cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
def plan(sz):   # Handgriffe → Liste (Zeit, Art, …) in Einzelschritten
    L=[]
    for a in sz['tut']:
        t,art=a[0],a[1]
        if art=='tipp': L+=[(t,'los',a[2],a[3]),(t+.12,'ab')]
        elif art=='klick': L+=[(t,'klick',a[2]),(t+.12,'ab')]     # Mitte eines Elements antippen
        elif art=='zieh':
            (x0,y0),(x1,y1),d=a[2],a[3],a[4]; n=max(2,round(d*FPS)); L.append((t,'los',x0,y0))
            for i in range(1,n+1): p=i/n; p=p*p*(3-2*p); L.append((t+d*i/n,'zu',x0+(x1-x0)*p,y0+(y1-y0)*p))
            L.append((t+d+.08+(a[5] if len(a)>5 else 0),'ab'))
        elif art=='js': L.append((t,'js',a[2]))
    return sorted(L,key=lambda x:x[0])
async def griff(s,h,g):
    if g[1]=='los': await h.los(g[2],g[3])
    elif g[1]=='zu': await h.zu(g[2],g[3])
    elif g[1]=='ab': await h.ab()
    elif g[1]=='js': await s.evaluate(g[2])
    elif g[1]=='klick':
        p=await s.evaluate("q=>{const e=q.split('||').map(w=>[...document.querySelectorAll(w)].find(x=>x.getClientRects().length)).find(x=>x);if(!e)return null;const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]}",g[2])
        if p: await h.los(*p)
        else: print('  nicht gefunden:',g[2],'bei',g[0]); pass
async def bild(b,n):
    sz=SZENEN[n]; s=await seite(b,False); h=Hand(s); Z=f'{AUS}/{n}'; os.makedirs(Z,exist_ok=True); cdp=await s.context.new_cdp_session(s); L=plan(sz); t0=time.time()
    if sz.get('css'): await s.add_style_tag(content=sz['css'])
    await s.evaluate('__uhr.halt()'); await s.evaluate('()=>{'+sz['los']+f";__auto({sz.get('auto',1.3)*1000})"+'}'); t=0.0; dt=float(os.environ.get('DT','0'))/1000 or 1/FPS; ST=sz['stuecke']; bis=ST[-1][1]; k=0; i=0; bm=None; probe=float(os.environ.get('NUR','0'))
    while t<bis-1e-6:
        while i<len(L) and L[i][0]<=t+1e-6: await griff(s,h,L[i]); i+=1
        if sz.get('marke') and bm is None and await s.evaluate('q=>!!document.querySelector(q)',sz['marke']): bm=t; open(f'{AUS}/{n}.bmarke','w').write(str(t))
        d=dt if bm is None and sz.get('marke') or any(a-1.2<=t<=e for a,e in ST) else max(dt,.12); await s.evaluate('d=>__uhr.schritt(d)',d*1000); t=round(t+d,4)
        if not any(a-1e-6<=t<=e+1e-6 for a,e in ST):
            if round(t*10)%4==0: await s.evaluate('__uhr.luft(20)')
            continue
        if not probe or round(t/probe,6)%1<dt/probe-1e-6:
            d=await cdp.send('Page.captureScreenshot',{'format':'jpeg','quality':93}); open(f'{Z}/{round(t*FPS):05d}.jpg','wb').write(base64.b64decode(d['data']))
        k+=1
    print(n,k,'Bilder',round(time.time()-t0),'s',s.fehler,flush=True); await s.context.close()
async def ton(b,n):
    sz=SZENEN[n]; s=await seite(b,True); h=Hand(s); L=plan(sz); os.makedirs(AUS,exist_ok=True)
    await s.evaluate("()=>{const r=new MediaRecorder(__strom,{audioBitsPerSecond:192000}),d=[];r.ondataavailable=e=>d.push(e.data);window.__fertig=()=>new Promise(f=>{r.onstop=async()=>{const u=new Uint8Array(await new Blob(d).arrayBuffer());let x='';for(let i=0;i<u.length;i+=32768)x+=String.fromCharCode(...u.subarray(i,i+32768));f(btoa(x))};r.stop()});r.start()}")
    if sz.get('marke'): await s.evaluate("q=>{const t=performance.now(),i=setInterval(()=>{if(document.querySelector(q)){window.__marke=(performance.now()-t)/1000;clearInterval(i)}},10)}",sz['marke'])
    await s.evaluate('()=>{'+sz['los']+f";__auto({sz.get('auto',1.3)*1000})"+'}'); t0=time.time()
    for g in L:
        w=t0+g[0]-time.time()
        if w>0: await asyncio.sleep(w)
        await griff(s,h,g)
    await asyncio.sleep(max(0,t0+sz['stuecke'][-1][1]-time.time()))
    if sz.get('marke'): m=await s.evaluate("()=>window.__marke"); open(f'{AUS}/{n}.marke','w').write(str(m)); print('  Marke',m)   # wann die Stelle im Echtzeitlauf wirklich begann
    open(f'{AUS}/{n}.webm','wb').write(base64.b64decode(await s.evaluate('__fertig()'))); print(n,'Ton',s.fehler,flush=True); await s.context.close()
async def main():
    art,namen=sys.argv[1],sys.argv[2:] or list(SZENEN)
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required']+([] if art=='ton' else ['--override-use-software-gl-for-tests','--enable-gpu','--ignore-gpu-blocklist']))
        for n in namen: await (ton if art=='ton' else bild)(b,n)
        await b.close()
asyncio.run(main())
