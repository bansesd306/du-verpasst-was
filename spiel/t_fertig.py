# Welche Bilder werden gezeigt, bevor sie ausgepackt sind? Das sieht am Handy aus wie ein kurzes Schwarz oder Aufploppen (Fehler N45, N61).
#   python3 t_fertig.py PORT SEKUNDEN [LABEL …]      z. B. python3 t_fertig.py 8820 70 S4 KUECHE
# Spielt jede Stelle in Echtzeit mit echten Berührungen, schaut in jedem gezeichneten Bild nach neuen <img> und misst, wie lange das Auspacken danach noch dauert.
import sys, random
from playwright.sync_api import sync_playwright
P, SEK = sys.argv[1], int(sys.argv[2]);
STELLEN = sys.argv[3:] or ['PROLOG', 'K1', 'S4', 'KUECHE', 'BALKON', 'TANZ', 'SAMSTAG', 'NP_SCROLL', 'MONTAG']
UA = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Mobile Safari/537.36'
JS = """(()=>{const da=new WeakMap();window.FERTIG=[];const wo=i=>{const w=[];for(let e=i.parentElement;e&&w.length<3;e=e.parentElement){const n=e.id?'#'+e.id:e.dataset.app?'@'+e.dataset.app:e.classList[0]?'.'+e.classList[0]:'';if(n)w.push(n)}return w.reverse().join(' ')};
const sicht=i=>{const r=i.getBoundingClientRect();if(r.width*r.height<innerWidth*innerHeight*.03||r.right<=0||r.bottom<=0||r.left>=innerWidth||r.top>=innerHeight)return false;for(let e=i;e;e=e.parentElement){const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden'||(e!==i&&+s.opacity===0))return false}return true};
const f=()=>{document.querySelectorAll('img').forEach(i=>{const q=i.currentSrc||i.src;if(!q||da.get(i)===q||!sicht(i))return;da.set(i,q);const e={b:q.replace(/^.*img\\//,'').slice(0,40),wo:wo(i),da:i.complete&&i.naturalWidth>0,ms:-1,z:Spiel._debug.aktuell?Spiel._debug.aktuell.nr+1:0,o:+getComputedStyle(i).opacity};const t=performance.now();FERTIG.push(e);i.decode().then(()=>e.ms=Math.round(performance.now()-t)).catch(()=>e.ms=-2)});requestAnimationFrame(f)};requestAnimationFrame(f)})()"""
alle = {}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--no-sandbox', '--mute-audio'])
    for l in STELLEN:
        l, typ = (l.split(':') + ['zuhause'])[:2]
        c = b.new_context(viewport={'width': 832, 'height': 384}, has_touch=True, is_mobile=True, user_agent=UA, device_scale_factor=2); s = c.new_page(); fehler = []; s.on('pageerror', lambda e: fehler.append(str(e)[:150]))
        s.goto(f'http://localhost:{P}/index.html?probe=an&vorspann=aus'); s.wait_for_timeout(1500); s.evaluate("Rahmen.start(false)"); s.wait_for_timeout(600); s.evaluate(JS); s.evaluate(f"Spiel._debug.neustart('{l}',V=>{{V.typ='{typ}'}})"); rnd = random.Random(3)
        for _ in range(int(SEK / .6)):
            s.wait_for_timeout(600)
            k = s.evaluate("[...document.querySelectorAll('#wahl button')].filter(b=>b.getClientRects().length).map(b=>{const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})")
            if k: s.wait_for_timeout(900); s.touchscreen.tap(*rnd.choice(k))
            else: s.touchscreen.tap(250, 300)
        r = s.evaluate("FERTIG"); spaet = [e for e in r if e['ms'] > 45 or not e['da']]
        print(f"{l}: {len(r)} Bilder gezeigt, {len(spaet)} noch nicht fertig, bis Zeile {s.evaluate('Spiel._debug.aktuell?Spiel._debug.aktuell.nr+1:0')} {fehler or ''}", flush=True)
        for e in spaet: alle.setdefault((e['wo'], e['b']), []).append((e['ms'], e['z'], e['o'], e['da']))
        c.close()
    b.close()
for (wo, bild), v in sorted(alle.items(), key=lambda x: -max(a[0] for a in x[1])): print(f'{max(a[0] for a in v):5d} ms  {bild:28s} {wo:44s} Zeile {v[0][1]}  Deckkraft {v[0][2]:g}  {"geladen" if all(a[3] for a in v) else "NICHT DA"}  {len(v)}×')
