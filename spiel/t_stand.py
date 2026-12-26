# Spielstände prüfen (Probe spielstand): Ein Browser spielt einen Weg, ein zweiter lädt unterwegs immer wieder den Stand von genau dieser Stelle.
# Danach muss beides gleich aussehen: Text, Name, Bild, Gesicht, Uhr, Weg, Variablen, Verlauf, Handy (offen, App, Chat, Inhalt), Musik, Schleifen, Klassen an Bühne und Kamera.
#   python3 t_stand.py [--port 8820] [--alle 20] [--ab 0] [--sek 165] [--skript andere_dist_port] WEG …
# --alle N = jede N-te Textzeile, --ab = erst ab dieser Zeile, --skript PORT = der ladende Browser nimmt eine andere Fassung (Update-Test).
# Mit WARTEN statt Text (Antwort steht da) wird auch gespeichert: Dann muss dieselbe Zeile und danach dieselbe Antwort kommen.
import asyncio, os, sys, json, random, time, pathlib
from playwright.async_api import async_playwright
a = sys.argv[1:]
def opt(n, d):
    if n in a: i = a.index(n); v = a[i + 1]; del a[i:i + 2]; return v
    return d
PORT = opt('--port', '8820'); ALLE = int(opt('--alle', '20')); AB = int(opt('--ab', '0')); SEK = float(opt('--sek', '165')); PORT2 = opt('--skript', PORT); ZEIG = opt('--bilder', ''); WEGE = a or ['A1_flow_zuhause']
H = pathlib.Path(__file__).parent; sys.argv = ['x']; ns = {}; exec(open(H / 't_rueckfall.py').read().split('async def lauf')[0].replace('Path(__file__)', f'Path({os.path.abspath(__file__)!r})'), ns); SZ, VERBOTEN, stelle, IMMER = ns['SZ'], ns['VERBOTEN'], ns['stelle'], ns['IMMER']
FP = r'''()=>{const d=Spiel._debug.stelle,$=s=>document.querySelector(s),kl=(e,weg)=>e?[...e.classList].filter(c=>!weg.test(c)).sort().join(' '):'';const V=Object.assign({},d.V);
 const t=$('#text'),n=$('#name'),h=document.getElementById('handy');const bilder=[...document.querySelectorAll('#welt .ebene.an img')].map(x=>x.getAttribute('src')).filter(Boolean).slice(-1)[0]||'';
 const sc=Handy.offen?[...h.querySelectorAll('.app')].filter(e=>getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none'&&+getComputedStyle(e).opacity>.5).map(e=>e.innerText.replace(/\s+/g,' ').replace(/ ?Tippen zum Schreiben/,'')).join('|'):'';
 const da=!!document.querySelector('#textbox.an');return {text:t&&da?t.textContent:'',name:da&&n&&n.classList.contains('an')?n.textContent:'',kasten:!!document.querySelector('#textbox.an'),bild:d.bild,src:bilder,uhr:$('#uhr')?$('#uhr').textContent:'',V,pfad:d.pfad.join('>'),plus:d.pfadPlus,vl:d.vl,blick:d.blick,abz:d.abzNeu.map(x=>x.name||x).join(),
  party:d.partyAn,schwarz:$('#schwarz').classList.contains('an'),handy:Handy.offen?Handy.app+' '+(Handy.chat_||''):'zu',inhalt:sc,zahl:Handy.zahl(),stumm:h.classList.contains('handy-stumm'),
  buehne:kl($('#buehne'),/^(ruck|wackelt|spult|gehen|laeuft|ganzda|breit|sogt|hat-.*)$/),kamera:kl($('#kamera'),/^(ruck|wackeln|zittern|lachwackeln|kurz)$/),kt:$('#kamera').style.transform,lider:kl($('#lider'),/^schnell$/),filter:$('#welt').style.filter,
  ov:[...document.querySelectorAll('.ov.an,#karte.an,#zettel.an,#grossuhr.an,#titel.an,#klausur.an,#karteikarten.an,#lernplan.an,#handylicht.an,#analoguhr.an,#anrufmini.an,#banner.an,#schema.an')].map(x=>x.id).filter(x=>!/^(lichtshow|weiss|strobo|blitz)$/.test(x)).sort().join(' '),ton:(t=>{if(!t.musik)t.stufe='';return t})(Ton.stand())}}'''
def gleich(x, y, weg=()):
    aus = []
    for k in x:
        if k in weg: continue
        if k == 'V':
            for v in sorted((set(x['V']) | set(y['V'])) - {'buch', 'buchDa', 'dran'}):   # buch, dran: im Schnelldurchlauf (erster Browser) nicht dabei
                if json.dumps(x['V'].get(v), sort_keys=True) != json.dumps(y['V'].get(v), sort_keys=True): 
                    u, w = json.dumps(x['V'].get(v)), json.dumps(y['V'].get(v)); i = next((i for i in range(min(len(u), len(w))) if u[i] != w[i]), min(len(u), len(w))); aus.append(f'V.{v} (…{i}): {u[max(0, i - 40):i + 50]} → {w[max(0, i - 40):i + 50]}')
        elif json.dumps(x[k], sort_keys=True) != json.dumps(y[k], sort_keys=True):
            u, w = (json.dumps(q, ensure_ascii=False) for q in (x[k], y[k]))
            if k == 'inhalt':
                i = next((i for i in range(min(len(u), len(w))) if u[i] != w[i]), min(len(u), len(w))); u, w = u[max(0, i - 25):i + 60], w[max(0, i - 25):i + 60]
            aus.append(f'{k}: {u[:110]} → {w[:110]}')
    return aus
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--no-sandbox', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
        gut = schlecht = 0; zeiten = []; groesse = 0
        for weg in WEGE:
            t0 = time.time(); seiten = []
            for port in (PORT, PORT2):
                c = await b.new_context(viewport={'width': 833, 'height': 385}); s = await c.new_page(); s.f = []; s.on('pageerror', lambda e, s=s: s.f.append(str(e)[:200]))
                await s.goto(f'http://localhost:{port}/index.html?vorspann=aus&probe=an'); await s.wait_for_timeout(700); await s.mouse.click(416, 300); await s.wait_for_timeout(500); seiten.append(s)
            A, B = seiten; prefs = list(SZ[weg]); rnd = random.Random(7); immer = IMMER.get(weg, ()); zeile = 0; alt = None; fertig = ''; versatz = rnd.randrange(ALLE)
            await A.evaluate("Spiel._debug.setSchnell(true)"); await A.evaluate("Spiel._debug.neustart()"); steht = 0
            async def pruefe(art):
                nonlocal gut, schlecht, groesse
                await A.wait_for_timeout(900); x = await A.evaluate(FP); p_ = await A.evaluate("JSON.stringify(Spiel.platzJetzt())")
                if p_ == 'null': return
                if not json.loads(p_)['z']: return   # noch kein Satz seit dem Kapitelanfang: Dann beginnt es wieder am Anfang, das prüft t_weiter.py
                if art == 'text' and not x['text']: return   # Tipp mitten im Chat: gespeichert wird der letzte Satz davor, das ist so gewollt
                groesse = max(groesse, len(p_)); st = await A.evaluate("({nr:Spiel._debug.aktuell.nr+1,b:[...document.querySelectorAll('#wahl button')].map(x=>x.textContent)})")
                t1 = time.time(); await B.evaluate("p=>{window.__t=performance.now();Platz.laden(p)}", json.loads(p_))
                try: await B.wait_for_function("()=>!Spiel.flug&&!document.querySelector('#platzschirm.an')&&document.querySelector('#platzschirm')", timeout=26000)
                except Exception: print(f'  {weg} Zeile {st["nr"]}: lädt nicht zu Ende'); schlecht += 1; return
                dt = await B.evaluate("performance.now()-window.__t"); zeiten.append(dt)
                try: await B.wait_for_function("()=>Spiel._debug.tippt||document.querySelector('#wahl button')", timeout=12000)
                except Exception: pass
                await B.evaluate("Spiel._debug.tippt||document.querySelector('#wahl button')||Spiel._debug.tippen()"); await B.wait_for_timeout(700)
                if st['b'] and not await B.evaluate("!!document.querySelector('#wahl button')"):
                    await B.evaluate("Spiel._debug.setSchnell(true)")
                    for _ in range(60):
                        if await B.evaluate("!!document.querySelector('#wahl button')||(Spiel._debug.tippen(),false)"): break
                        await B.wait_for_timeout(100)
                    await B.wait_for_timeout(500); await B.evaluate("Spiel._debug.setSchnell(false)")
                y = await B.evaluate(FP); d = gleich(x, y); yb = await B.evaluate("[...document.querySelectorAll('#wahl button')].map(x=>x.textContent)")
                if yb != st['b']: d.append(f'Antworten: {st["b"]} → {yb}')
                fl = await B.evaluate("Spiel._debug.fehlerLog.splice(0).filter(x=>/Spielstand/.test(x))")
                if ZEIG:
                    os.makedirs(ZEIG, exist_ok=True); await A.screenshot(path=f'{ZEIG}/{weg}_{st["nr"]}_a.png'); await B.screenshot(path=f'{ZEIG}/{weg}_{st["nr"]}_b.png')
                if d or fl: schlecht += 1; print(f'  {weg} Zeile {st["nr"]} „{x["text"][:40]}“ {dt/1000:.1f} s: ' + ' ‖ '.join(fl + d), flush=True)
                else: gut += 1
            while time.time() - t0 < SEK:
                st = await A.evaluate("()=>({s:[...document.querySelectorAll('.schirm.an, #zimmer.an .schirm2.an')].map(x=>x.id), b:[...document.querySelectorAll('#wahl button')].map(x=>x.textContent), t:Spiel._debug.tippt, nr:Spiel._debug.aktuell?Spiel._debug.aktuell.nr:-1})")
                if 'z-s-abz' in st['s']: fertig = 'Ende'; break
                if st['s']: await A.evaluate("()=>{const s=document.querySelector('.schirm.an button, #zimmer.an .schirm2.an button'); if(s) s.click();}"); await A.wait_for_timeout(300)
                elif st['b']:
                    zeile += 1
                    if zeile >= AB and zeile % ALLE == versatz: await pruefe('wahl')
                    o = st['b']; zl = st['nr'] + 1; i = next((o.index(q if isinstance(q, str) else q[0]) for q in immer if (q if isinstance(q, str) else q[0]) in o and (isinstance(q, str) or q[1] <= zl <= q[2])), None)
                    if i is None: i = stelle(prefs.pop(0), o) if prefs and stelle(prefs[0], o) is not None else None
                    if i is None: ok = [k for k, q in enumerate(o) if q not in VERBOTEN]; i = rnd.choice(ok) if ok else 0
                    await A.evaluate(f"(()=>{{const b=document.querySelectorAll('#wahl button')[{i}]; if(b) b.click()}})()"); await A.wait_for_timeout(60)
                elif st['t']:
                    zeile += 1
                    if zeile >= AB and zeile % ALLE == versatz: await pruefe('text')
                    await A.evaluate("Spiel._debug.tippen()")
                else: await A.evaluate("Spiel._debug.tippen()")
                if zeile % ALLE == (versatz - 1) % ALLE: await A.evaluate(f"Spiel._debug.setSchnell({'false' if steht < 30 else 'true'})")
                elif zeile % ALLE == versatz: await A.evaluate("Spiel._debug.setSchnell(true)")
                await A.wait_for_timeout(15); steht = steht + 1 if st['nr'] == alt else 0; alt = st['nr']
                if steht > 40 and steht % 12 == 0: await A.evaluate("Selbst.tipp()")   # selbst tippen
                if steht > 1500: fertig = f'hängt bei {alt + 1}'; break
            print(weg, 'bis', fertig or f'Zeile {zeile} (Zeit um)', f'{time.time() - t0:.0f} s', 'Fehler:', [s.f for s in seiten], flush=True)
            for s in seiten: await s.context.close()
        print(f'{gut} gleich, {schlecht} anders. Ladezeit {min(zeiten or [0])/1000:.1f} bis {max(zeiten or [0])/1000:.1f} s, größter Stand {groesse // 1000} KB'); await b.close()
asyncio.run(main())
