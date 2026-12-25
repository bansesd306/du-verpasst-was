# Wann kommt auf jedem Weg eine Entscheidung? Aufruf: t_takt.py TEIL/ANZAHL PORT (z. B. 0/3, 1/3, 2/3 nebeneinander, je rund 9 min).
# Zeit = geschätzte Spielzeit der Engine (vz, eine Sekunde Lesen je Zeile nach dem Tippen). Ergebnis: /tmp/takt_<teil>.json, je Wahl [Antwort, Sekunden, Textzahl, Uhr, Szene, alle Antworten]
import asyncio,sys,json,random,os
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'t8.py'),encoding='utf-8').read().split('async def spiel(')[0]; ns={}; exec(src,ns); SZ=ns['SZ']; VERB=ns['VERBOTEN']
from playwright.async_api import async_playwright
i,n=map(int,sys.argv[1].split('/')); port=sys.argv[2]
async def spiel(pg,prefs):
    prefs=list(prefs); rnd=random.Random(7); L=[]
    await pg.evaluate("Spiel._debug.setSchnell(true)"); await pg.evaluate("Spiel._debug.neustart()"); await pg.evaluate("Spiel._debug.nullTexte()"); v0=await pg.evaluate("Spiel._debug.vz")
    for t in range(6000):
        st=await pg.evaluate("""()=>{const s=[...document.querySelectorAll('.schirm.an, #zimmer.an .schirm2.an')].map(x=>x.id);const b=[...document.querySelectorAll('#wahl button')].map(x=>x.textContent);return {s,b,v:Spiel._debug.vz,t:Spiel._debug.textZahl,u:Spiel.V.uhr,p:Spiel.pfad[Spiel.pfad.length-1]}}""")
        if 'z-s-abz' in st['s']: L.append(['ENDE',st['v']-v0,st['t'],st['u'],st['p'],[]]); return L
        if st['s']:
            await pg.evaluate("()=>{const s=document.querySelector('.schirm.an button, #zimmer.an .schirm2.an button'); if(s) s.click();}"); await pg.wait_for_timeout(300)
        elif st['b']:
            o=st['b']; k=None
            if prefs and prefs[0] in o: k=o.index(prefs.pop(0))
            if k is None:
                ok=[q for q,x in enumerate(o) if x not in VERB]; k=rnd.choice(ok) if ok else 0
            L.append([o[k],round(st['v']-v0,1),st['t'],st['u'],st['p'],o]); await pg.evaluate(f"document.querySelectorAll('#wahl button')[{k}].click()"); await pg.wait_for_timeout(60)
        else: await pg.evaluate("Spiel._debug.tippen()")
        await pg.wait_for_timeout(15)
    L.append(['TIMEOUT',0,0,0,'',[]]); return L
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--no-sandbox','--mute-audio']); R={}
        for w in list(SZ)[i::n]:
            pg=await b.new_page(viewport={'width':833,'height':385}); await pg.goto(f'http://localhost:{port}/index.html?vorspann=aus&probe=aus'); await pg.wait_for_timeout(900)
            R[w]=await spiel(pg,SZ[w]); await pg.close(); json.dump(R,open(f'/tmp/takt_{i}.json','w'),ensure_ascii=False); print(w,len(R[w]),round(R[w][-1][1]/60,1),flush=True)
        await b.close()
asyncio.run(main())
