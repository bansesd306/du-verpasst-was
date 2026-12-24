# Durchlauf in WebKit (WebKitGTK, dieselbe Engine wie Safari und jedes iPhone) oder Firefox: python3 t_webkit.py [--motor wk|ff] [--port 8820] [--aus ORDNER] [WEG …]
# Spielt die Wege schnell bis zum Endbildschirm, sammelt JavaScript-Fehler und macht alle paar Sekunden ein Bild. Einrichten: siehe wk.py
import sys,time,random,pathlib,os
H=pathlib.Path(__file__).parent; sys.path.insert(0,str(H)); from wk import WK
a=sys.argv[1:]
def opt(n,d):
    if n in a: i=a.index(n); v=a[i+1]; del a[i:i+2]; return v
    return d
PORT=opt('--port','8820'); AUS=opt('--aus','/tmp/webkit'); WD=int(opt('--wd','4444')); PROBE=opt('--probe','an'); BILD=float(opt('--bild','4')); MOTOR=opt('--motor','wk')
if MOTOR=='ff': from ff import FF as WK
ns={}; exec(open(H/'t8.py').read().split('async def spiel')[0],ns); SZ,VERBOTEN,stelle=ns['SZ'],ns['VERBOTEN'],ns['stelle']
ST="return {s:[...document.querySelectorAll('.schirm.an, #zimmer.an .schirm2.an')].map(x=>x.id), b:[...document.querySelectorAll('#wahl button')].map(x=>x.textContent), nr:Spiel._debug.aktuell?Spiel._debug.aktuell.nr:-1, f:window.__f}"
os.makedirs(AUS,exist_ok=True)
for n in a or ['A1_flow_bettweg','C2_gluecklich']:
    if n not in SZ: print('kenne ich nicht:',n,'möglich:',', '.join(SZ)); continue
    k=WK(WD); t0=tb=time.time(); nb=0; erg='TIMEOUT'
    try:
        k.geh(f'http://localhost:{PORT}/index.html?probe={PROBE}&vorspann=aus'); time.sleep(1.2)
        k.js("window.__f=[];addEventListener('error',e=>__f.push(e.message+' '+(e.filename||'')+':'+e.lineno));addEventListener('unhandledrejection',e=>__f.push('Promise: '+(e.reason&&(e.reason.message+' '+(e.reason.stack||'').slice(0,300))||e.reason)))")
        k.tipp(420,330); time.sleep(.6); k.js("document.querySelector('#z-menue .spielen').click()"); time.sleep(1.5)
        k.js("Spiel._debug.setSchnell(true);Spiel._debug.neustart();Spiel._debug.nullTexte()"); prefs=list(SZ[n]); rnd=random.Random(7); alt=None; stand=0
        while time.time()-t0<420:
            st=k.js(ST)
            if 'z-s-abz' in st['s']: erg='ok'; break
            if st['s']: k.js("const s=document.querySelector('.schirm.an button, #zimmer.an .schirm2.an button'); if(s) s.click()"); time.sleep(.3)
            elif st['b']:
                o=st['b']; i=stelle(prefs.pop(0),o) if prefs and stelle(prefs[0],o) is not None else None
                if i is None: ok=[j for j,x in enumerate(o) if x not in VERBOTEN]; i=rnd.choice(ok) if ok else 0
                k.js("const b=document.querySelectorAll('#wahl button')[arguments[0]]; if(b) b.click()",i); time.sleep(.06)
            else: k.js("Spiel._debug.tippen()")
            time.sleep(.02); stand=stand+1 if st['nr']==alt else 0; alt=st['nr']
            if stand>400: erg=f'HÄNGT bei Zeile {alt+1}'; break
            if time.time()-tb>BILD: tb=time.time(); k.bild(f'{AUS}/{n}_{nb:03d}.png'); nb+=1
        print(n,erg,round(time.time()-t0),'s,',('' if MOTOR=='ff' else 'WebKit ')+str(k.v),'· Fehler:',k.js('return __f'),'· Protokoll:',k.js('return Spiel._debug.fehlerLog.slice(0,5)'),'·',k.js("return Spiel.pfad.join(' → ')")[:160],flush=True)
    except Exception as e: print(n,'ABBRUCH',type(e).__name__,str(e)[:400])
    finally: k.zu()
