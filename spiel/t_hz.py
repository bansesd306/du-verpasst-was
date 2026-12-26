"""120 Bilder pro Sekunde (26.12.2026, P01): Philips Handy zeigt 120 statt 60 Bilder. Was je Bild einen festen Schritt macht, läuft dort doppelt so schnell.
Der Test ersetzt requestAnimationFrame durch einen Takt mit 60 und einen mit 120 Bildern und misst, wie weit Feuerwerk, Regen, Konfetti und Staub pro Sekunde kommen.

  python3 t_hz.py [PORT] [staub]        Faktor soll überall nahe 1 sein (bis 1,2), vorher rund 2
"""
import asyncio, json, sys
from playwright.async_api import async_playwright
PORT = sys.argv[1] if len(sys.argv) > 1 else '8820'
NUR = sys.argv[2].split(',') if len(sys.argv) > 2 else ['feuerwerk', 'regen', 'konfetti', 'staub']
UA='Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Mobile Safari/537.36'
VOR='''(()=>{const HZ=%d;let q=[],id=0;const pn=performance.now.bind(performance);let naechst=pn();
window.requestAnimationFrame=f=>{q.push([++id,f]);return id};window.cancelAnimationFrame=i=>{q=q.filter(x=>x[0]!==i)};
const ch=new MessageChannel();let n=0;window.__bps=()=>n;ch.port1.onmessage=()=>{const t=pn();if(t>=naechst){naechst=Math.max(naechst+1000/HZ,t-40);n++;const w=q;q=[];w.forEach(([,f])=>{try{f(t)}catch(e){console.error(e)}})}ch.port2.postMessage(0)};ch.port2.postMessage(0);
// Mitschreiben: Weg der Teilchen
window.__weg={regen:[0,0],konfetti:[0,0],staub:[0,0],feuer:0};
const P=CanvasRenderingContext2D.prototype,mt=P.moveTo,tr=P.translate,fr=P.fillRect,ar=P.arc;
const letzte={};const spur=(art,i,y)=>{const k=art+i;const v=letzte[k];letzte[k]=y;if(v!==undefined&&Math.abs(y-v)<60)window.__weg[art][0]+=Math.abs(y-v),window.__weg[art][1]=1};
let z={},ca=P.clearRect;P.clearRect=function(...a){if(this.canvas.id==='partikel')z={r:0,k:0,s:0};return ca.apply(this,a)};
P.moveTo=function(x,y){if(this.canvas.id==='partikel')spur('regen',z.r++,y);return mt.call(this,x,y)};
P.translate=function(x,y){if(this.canvas.id==='partikel')spur('konfetti',z.k++,y);return tr.call(this,x,y)};
P.fillRect=function(x,y,w,h){if(this.canvas.id==='partikel'&&w===1.6)spur('staub',z.s++,y);if(this.canvas.width===508&&w===2&&h===6)window.__weg.feuer++;return fr.call(this,x,y,w,h)};
})()'''
async def lauf(p,hz):
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox','--mute-audio'])
    c=await b.new_context(viewport={'width':832,'height':384},has_touch=True,is_mobile=True,device_scale_factor=1,user_agent=UA); await c.add_init_script(VOR%hz); s=await c.new_page(); s.on('pageerror',lambda e:print('FEHLER',e))
    await s.goto(f'http://127.0.0.1:{PORT}/index.html?probe=an&vorspann=aus'); await s.wait_for_timeout(2500); erg={}
    async def miss(name,art,sek=6):
        await s.evaluate("a=>{window.__weg[a]=a==='feuer'?0:[0,0]}",art); n0=await s.evaluate("[__bps(),performance.now()]"); await s.wait_for_timeout(int(sek*1000)); n1=await s.evaluate("[__bps(),performance.now()]"); w=await s.evaluate("a=>__weg[a]",art); d=(n1[1]-n0[1])/1000
        erg[name]=(round((n1[0]-n0[0])/d),round((w if art=='feuer' else w[0])/d))
    if 'feuerwerk' in NUR: await miss('feuerwerk','feuer',5)
    for name,label,art in (('regen','W1','regen'),('konfetti','TANZ','konfetti'),('staub','MONTAG','staub')):
        if name not in NUR: continue
        await s.evaluate("k=>{Spiel._debug.setSchnell(false);Spiel._debug.neustart(k,V=>{V.uhr=1318;V.uhr_zeigen=true;V.typ='party';V.punkte=3},true)}",label)
        for _ in range(120):
            await s.wait_for_timeout(250); await s.evaluate("()=>{if(document.querySelector('#weiter.an'))Spiel._debug.tippen()}")
            if await s.evaluate("a=>__weg[a][1]",art): break
        else: print(f'{name} bei {hz} Hz: in 30 s nicht zu sehen, Messung gilt nicht')
        await miss(name,art,4)
    await b.close(); return erg
async def main():
    async with async_playwright() as p:
        a,b=await asyncio.gather(lauf(p,60),lauf(p,120))
        for k in a: print(k,'60 Hz:',a[k],' 120 Hz:',b[k],' Faktor %.2f'%(b[k][1]/max(1,a[k][1])))
asyncio.run(main())
