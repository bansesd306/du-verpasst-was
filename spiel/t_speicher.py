# Speicher- und Lastmessung (30.11., Abstürze iPhone/Mac-Safari, Ruckeln Tablet)
#   python3 t_speicher.py GERAET [MODUS]
#   GERAET: iphone | ipad | mac | tablet      MODUS: tanz (Mia-Szene in Echtzeit, CPU gedrosselt) | lauf (ganzer Partyweg schnell, Bildvorrat zählen)
# Misst: dekodierte Bilder, die das Spiel festhält (nach GC), DOM-Bilder, Ton im Speicher, Bildrate (lange Frames) und RSS von Renderer+GPU.
import asyncio, sys, json, os, subprocess
from playwright.async_api import async_playwright
GER = sys.argv[1] if len(sys.argv) > 1 else 'iphone'; MOD = sys.argv[2] if len(sys.argv) > 2 else 'tanz'
DROSSEL = float(os.environ.get('DROSSEL', '4'))
UA = {
 'iphone': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
 'ipad':   'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
 'mac':    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
 'tablet': 'Mozilla/5.0 (Linux; Android 10; MRX-W09) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}[GER]
VP = {'iphone': (844, 390, 3, True), 'ipad': (1180, 820, 2, True), 'mac': (1440, 900, 2, False), 'tablet': (1280, 800, 1.5, True)}[GER]
PLATT = {'iphone': ('iPhone', 5), 'ipad': ('MacIntel', 5), 'mac': ('MacIntel', 0), 'tablet': ('Linux armv8l', 5)}[GER]
JS = """(()=>{Object.defineProperty(navigator,'platform',{get:()=>'%s'});Object.defineProperty(navigator,'maxTouchPoints',{get:()=>%d});
window.__M={bilder:[],ton:[],frames:[],lang:0,maxBild:0,maxTon:0};
const OI=window.Image; window.Image=function(w,h){const im=new OI(w,h); __M.bilder.push(new WeakRef(im)); return im;}; window.Image.prototype=OI.prototype;
const od=BaseAudioContext.prototype.decodeAudioData; BaseAudioContext.prototype.decodeAudioData=function(b,ok,f){ return od.call(this,b,buf=>{ if(buf) __M.ton.push(new WeakRef(buf)); ok&&ok(buf); },f); };
let last=0; (function fr(t){ if(last){const d=t-last; __M.frames.push(d);} last=t; requestAnimationFrame(fr);})(0);
window.__stand=()=>{let b=0,n=0; for(const w of __M.bilder){const im=w.deref(); if(im&&im.complete&&im.naturalWidth){b+=im.naturalWidth*im.naturalHeight*4;n++;}}
 let t=0,tn=0; for(const w of __M.ton){const x=w.deref(); if(x){t+=x.length*x.numberOfChannels*4;tn++;}}
 const dom=[...document.querySelectorAll('img')].filter(i=>i.complete&&i.naturalWidth&&i.isConnected);
 const fs=__M.frames.splice(0); const lang=fs.filter(d=>d>50).length; const mittel=fs.length?fs.reduce((a,c)=>a+c,0)/fs.length:0;
 return {vorrat_bilder:n, vorrat_MB:Math.round(b/1e6), ton_dateien:tn, ton_MB:Math.round(t/1e6), dom_bilder:dom.length, dom_MB:Math.round(dom.reduce((a,i)=>a+i.naturalWidth*i.naturalHeight*4,0)/1e6), videos:document.querySelectorAll('video').length, fps:mittel?Math.round(1000/mittel):0, lange_frames:lang, frames:fs.length};};
})();""" % PLATT
def rss():
    out = subprocess.run("ps -eo rss,args | grep -E 'chrom' | grep -E 'type=(renderer|gpu-process)' | grep -v grep", shell=True, capture_output=True, text=True).stdout
    r = g = 0
    for l in out.splitlines():
        kb = int(l.split()[0]);
        if 'type=renderer' in l: r += kb
        else: g += kb
    return {'renderer_MB': r // 1024, 'gpu_MB': g // 1024}
async def gc(cdp):
    await cdp.send('HeapProfiler.collectGarbage'); await asyncio.sleep(.3); await cdp.send('HeapProfiler.collectGarbage')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--autoplay-policy=no-user-gesture-required', '--enable-gpu-rasterization', '--ignore-gpu-blocklist'])
        ctx = await b.new_context(user_agent=UA, viewport={'width': VP[0], 'height': VP[1]}, device_scale_factor=VP[2], has_touch=VP[3], is_mobile=GER == 'iphone')
        await ctx.add_init_script(JS)
        pg = await ctx.new_page(); cdp = await ctx.new_cdp_session(pg)
        await cdp.send('HeapProfiler.enable')
        LAY = {'n': 0, 'px': 0, 'maxpx': 0, 'maxn': 0}
        def lt(ev):
            ls = [l for l in (ev.get('layers') or []) if l.get('drawsContent')]
            LAY['n'] = len(ls); LAY['px'] = sum(l['width'] * l['height'] for l in ls)
            LAY['maxpx'] = max(LAY['maxpx'], LAY['px']); LAY['maxn'] = max(LAY['maxn'], LAY['n'])
        cdp.on('LayerTree.layerTreeDidChange', lt)
        if os.environ.get('LAYER'): await cdp.send('LayerTree.enable')
        await pg.goto(f'http://localhost:{os.environ.get("PORT", "8765")}/index.html' + os.environ.get('Q', '')); await pg.wait_for_timeout(800)
        if os.environ.get('CSS'): await pg.add_style_tag(content=os.environ['CSS'])
        if os.environ.get('JSX'): await pg.evaluate(os.environ['JSX'])
        await pg.mouse.click(VP[0] // 2, VP[1] // 2); await pg.wait_for_timeout(400)
        await pg.evaluate("(document.querySelector('#z-menue .spielen')||{click(){}}).click()"); await pg.wait_for_timeout(1500)
        if MOD == 'start':
            for s in range(6):
                await pg.wait_for_timeout(10000); await gc(cdp); r = await pg.evaluate('__stand()'); r.update(rss()); print(f'{(s+1)*10}s', json.dumps(r), flush=True)
        elif MOD == 'tanz':
            await pg.wait_for_timeout(20000)   # Vorladen läuft (wie im echten Spiel schon längst passiert)
            await pg.evaluate("Spiel._debug.neustart('TANZ', V => Object.assign(V, {uhr:'22:15', ankunft:'21:40', uhr_zeigen:true, besucht:1, kueche:true, typ:'party'}))")
            await pg.evaluate('__stand()')
            await cdp.send('Emulation.setCPUThrottlingRate', {'rate': DROSSEL})
            spitze = {}; t = 0
            while t < int(os.environ.get('MAXT', '260')):
                await pg.wait_for_timeout(1000); t += 1
                st = await pg.evaluate("({b:[...document.querySelectorAll('#wahl button')].map(x=>x.textContent), akt:JSON.stringify(Spiel._debug.aktuell||'').slice(0,60), pfad:Spiel.pfad.join('>')})")
                if st['b']:
                    k = [i for i, x in enumerate(st['b']) if 'Mittanzen' in x]
                    if not k: break
                    await pg.evaluate(f"document.querySelectorAll('#wahl button')[{k[0]}].click()")
                else: await pg.evaluate("Spiel._debug.tippen()")
                if t % 10 == 0:
                    r = await pg.evaluate('__stand()'); r.update(rss()); hu = await cdp.send('Runtime.getHeapUsage'); r['js_MB'] = round(hu['usedSize'] / 1e6); r['dom_knoten'] = await pg.evaluate('document.getElementsByTagName("*").length'); r['t'] = t; r['ebenen_max'] = LAY['maxn']; r['ebenen_MB_max'] = round(LAY['maxpx'] * 4 * VP[2] ** 2 / 1e6); LAY['maxpx'] = LAY['maxn'] = 0; r['wo'] = st['akt'][:40]; print(json.dumps(r, ensure_ascii=False), flush=True)
                    for k2 in ('vorrat_MB', 'renderer_MB', 'gpu_MB', 'lange_frames', 'ebenen_MB_max', 'ebenen_max'): spitze[k2] = max(spitze.get(k2, 0), r[k2])
            await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 1})
            await gc(cdp); r = await pg.evaluate('__stand()'); r.update(rss()); print('ENDE', json.dumps(r)); print('TON', json.dumps(await pg.evaluate('Ton.speicher ? Ton.speicher() : null'), ensure_ascii=False)); print('LEBEND', await pg.evaluate("__M.ton.map(w=>w.deref()).filter(x=>x&&x.length*x.numberOfChannels*4>8e6).map(x=>x.duration.toFixed(1)+'s/'+x.numberOfChannels+'k').join(' ')")); print('SPITZE', json.dumps(spitze))
        await b.close()
asyncio.run(main())
