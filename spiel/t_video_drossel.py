# Szene in Echtzeit als Video aufnehmen (Beweis vorher/nachher):
# python3 t_video.py LABEL '{"typ":"zuhause"}' SEKUNDEN ZIELORDNER [BREITE HOEHE] [WAHLINDEX]
# Tippt automatisch weiter (wie ein Spieler, ~1,4 s pro Textbox), wählt Option WAHLINDEX. Ergebnis: ZIELORDNER/f/NNNNN_SEKUNDEN.jpg (jedes gemalte Bild, per CDP-Screencast) + log.txt
import asyncio, sys, json, os, time, glob, shutil
from playwright.async_api import async_playwright
LABEL=sys.argv[1]; V=json.loads(sys.argv[2]); SEK=float(sys.argv[3]); OUT=sys.argv[4]
W=int(sys.argv[5]) if len(sys.argv)>5 else 833; H=int(sys.argv[6]) if len(sys.argv)>6 else 385
WAHL=int(sys.argv[7]) if len(sys.argv)>7 else 0
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--autoplay-policy=no-user-gesture-required'])
        ctx=await b.new_context(viewport={'width':W,'height':H})
        pg=await ctx.new_page(); log=[]
        cdp=await ctx.new_cdp_session(pg); bilder=[]; T0=[None]; await cdp.send('Emulation.setCPUThrottlingRate', {'rate': float(os.environ.get('DROSSEL','1'))})
        async def frame(e):
            import base64
            ts=e['metadata']['timestamp']; T0[0]=T0[0] or ts
            bilder.append((ts-T0[0], e['data']))
            try: await cdp.send('Page.screencastFrameAck', {'sessionId': e['sessionId']})
            except Exception: pass
        cdp.on('Page.screencastFrame', lambda e: asyncio.ensure_future(frame(e)))
        pg.on('pageerror', lambda e: log.append('PAGEERROR '+str(e)))
        await pg.goto('http://localhost:8765/index.html'); await pg.wait_for_timeout(500)
        await pg.mouse.click(W//2,H//2); await pg.wait_for_timeout(300); await pg.evaluate("document.querySelector('#z-menue .spielen').click()"); await pg.wait_for_timeout(1200)
        await cdp.send('Page.startScreencast', {'format':'jpeg','quality':70,'everyNthFrame':1})
        t0=time.time()
        await pg.evaluate(f"Spiel._debug.neustart('{LABEL}', V => Object.assign(V, {json.dumps(V)}))")
        letzt=0
        altT=['',0]; MINSICHT=float(os.environ.get('MINSICHT','0'))   # MINSICHT=2: jede Textbox mind. 2 s lesbar (Demo-Videos)
        while time.time()-t0<SEK:
            st=await pg.evaluate("""()=>({b:[...document.querySelectorAll('#wahl button')].map(x=>x.textContent), w:!!document.querySelector('#weiter.an'), t:(document.querySelector('#textbox.an')||{}).textContent||'', nr:Spiel._debug.aktuell?Spiel._debug.aktuell.nr+1:0, s:!!document.querySelector('.schirm.an')})""")
            el=time.time()-t0
            if st['s']: log.append(f'{el:6.2f} SCHIRM'); break
            if st['b']:
                await pg.wait_for_timeout(1500); k=min(WAHL,len(st['b'])-1)
                log.append(f'{el:6.2f} z{st["nr"]} WAHL {st["b"][k]}')
                await pg.evaluate(f"document.querySelectorAll('#wahl button')[{k}]?.click()")
            if st['t']!=altT[0]: altT[0]=st['t']; altT[1]=el
            elif st['w'] and el-letzt>1.4 and el-altT[1]>=MINSICHT:
                log.append(f'{el:6.2f} z{st["nr"]} TIPP {st["t"][:60]}'); letzt=el
                await pg.evaluate("Spiel._debug.tippen()")
            await pg.wait_for_timeout(100)
        await cdp.send('Page.stopScreencast'); await ctx.close(); await b.close()
        import base64
        os.makedirs(OUT+'/f', exist_ok=True)
        for i,(t,d) in enumerate(bilder): open(f'{OUT}/f/{i:05d}_{t:07.2f}.jpg','wb').write(base64.b64decode(d))
        log.append(f'{len(bilder)} Frames')
        open(OUT+'/log.txt','w').write('\n'.join(log)); print('\n'.join(log[-5:]))
asyncio.run(main())
