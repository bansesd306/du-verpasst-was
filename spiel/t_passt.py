# Passt jeder Text? Sucht beim Schnelllauf nach Texten, die aus dem Bild ragen, von einem Kasten abgeschnitten werden oder auf einem anderen Kasten liegen.
#   [PROBE=an|kürzel,…] [SPRACHE=en] [GROSS=1 = „Schrift: groß“] python3 t_passt.py [--port 8765] [--gr 833x385] A2_flow_handyweg …
import asyncio, sys, pathlib, os
from playwright.async_api import async_playwright
H = pathlib.Path(__file__).parent; args = sys.argv[1:]
def opt(n, d):
    if n in args: i = args.index(n); v = args[i + 1]; del args[i:i + 2]; return v
    return d
PORT = opt('--port', '8765'); GR = [int(x) for x in opt('--gr', '833x385').split('x')]
quelle = open(H / 't8.py').read().split('async def lauf')[0]; EN = os.environ.get('SPRACHE') == 'en'; ns = {}
if EN:   # die Wege sind mit deutschen Antworten beschrieben: englische Knöpfe zurückübersetzen
    import re; paare = lambda n: re.findall(r'^= (.*)\n(.+)', open(H / n, encoding='utf-8').read(), re.M); knopf = lambda t: (re.match(r'^\?\??\s*(.*?)\s*->', t) or [0, t])[1].strip('„“')
    ns['DE'] = {knopf(e): knopf(d) for d, e in paare('englisch_ui.txt') + [p for p in paare('englisch.txt') if p[0].startswith('?')]}
    quelle = quelle.replace("opts=st['b']", "opts=[DE.get(o.strip('“”'),o) for o in st['b']]")
exec(quelle, ns)
REC = r"""()=>{ const F=window.__PF={}; const merk=(art,el,t,d)=>{ const k=art+' | '+(el.closest('[id]')||{}).id+' .'+el.className+' | '+t.slice(0,70); const f=F[k]=F[k]||{n:0,d:0,z:Spiel._debug.aktuell?Spiel._debug.aktuell.nr+1:0}; f.n++; f.d=Math.max(f.d,Math.round(d)); };
  const sicht=el=>{ for(let e=el;e&&e!==document.body;e=e.parentElement){ const c=getComputedStyle(e); if(c.display==='none'||c.visibility==='hidden'||+c.opacity<.6) return false; } return true; };
  setInterval(()=>{ const bu=document.querySelector('#buehne'); if(!bu) return; const B=bu.getBoundingClientRect(), W=document.createTreeWalker(bu,NodeFilter.SHOW_TEXT); let n; const s=B.width/1920||1; const ge=document.querySelector('#handy.an .geraet'); let gerade=false; if(ge){ const o=document.createElement('i'), k=document.createElement('i'); o.style.cssText='position:absolute;left:0;top:0;width:0;height:0'; k.style.cssText='position:absolute;left:0;bottom:0;width:0;height:0'; ge.append(o,k); const a=o.getBoundingClientRect(), z=k.getBoundingClientRect(); gerade=Math.abs(a.left-z.left)<3*s&&z.bottom<=B.bottom+30; o.remove(); k.remove(); }
    while(n=W.nextNode()){ const t=n.textContent.trim(); if(t.length<2) continue; const el=n.parentElement; if(!el||el.closest('.schirm,svg,script,style')) continue; const r=document.createRange(); r.selectNodeContents(n); const q=r.getBoundingClientRect(); if(!q.width||!q.height) continue;
      const raus=Math.max(B.left-q.left,q.right-B.right,B.top-q.top,q.bottom-B.bottom); let roll=false, zu=0, wer=null;
      for(let e=el;e&&e!==bu;e=e.parentElement){ const c=getComputedStyle(e); if(e.classList.contains('geraet')){ const app=el.closest('.app'); if(!app||!gerade){ roll=true; break; } const g=app.getBoundingClientRect(), d=Math.max(g.left-q.left,q.right-g.right); if(d>4*s&&sicht(el)&&getComputedStyle(el).textOverflow!=='ellipsis'&&!(()=>{ for(let x=el;x&&x!==app;x=x.parentElement) if(/auto|scroll/.test(getComputedStyle(x).overflowX)&&x.scrollWidth>x.clientWidth+4) return true; return false; })()) merk('HANDY SEITLICH',el,t,d/s); roll=true; break; } if(/auto|scroll/.test(c.overflowY+c.overflowX)&&!e.closest('.geraet')){ roll=true; break; } if(/hidden|clip/.test(c.overflowX)&&c.textOverflow==='ellipsis'&&e.scrollWidth>e.clientWidth+1&&e.closest('.geraet')){ if(sicht(el)) merk('GEKÜRZT …',el,t,e.scrollWidth-e.clientWidth); } if(/hidden|clip/.test(c.overflow)&&!e.closest('.geraet')){ const k=e.getBoundingClientRect(); const d=Math.max(k.left-q.left,q.right-k.right,q.bottom-k.bottom); if(d>zu){ zu=d; wer=e; } } }
      if(roll) continue; if((raus>4*s||zu>4*s)&&sicht(el)) merk(raus>4*s?'RAUS':'ABGESCHNITTEN',el,t,Math.max(raus,zu)/s); }
    const tb=document.querySelector('#textbox.an'), wa=[...document.querySelectorAll('#wahl button')].filter(sicht); if(tb&&wa.length){ const a=tb.getBoundingClientRect(); for(const w of wa){ const k=w.getBoundingClientRect(); const u=Math.min(a.bottom,k.bottom)-Math.max(a.top,k.top), v=Math.min(a.right,k.right)-Math.max(a.left,k.left); if(u>6*s&&v>6*s&&sicht(tb)) merk('WAHL AUF TEXT',w,w.textContent,u/s); } }
    for(const w of wa) if(w.scrollWidth>w.clientWidth+2) merk('KNOPF ZU SCHMAL',w,w.textContent,w.scrollWidth-w.clientWidth);
  },180); }"""
async def einer(b, weg):
    pg = await b.new_page(viewport={'width': GR[0], 'height': GR[1]}); await pg.goto(f'http://localhost:{PORT}/index.html' + (f"?probe={os.environ['PROBE']}&vorspann=aus" + ('&sprache=en' if EN else '') if os.environ.get('PROBE') else '')); await pg.wait_for_timeout(500); await pg.mouse.click(GR[0] / 2, GR[1] / 2); await pg.wait_for_timeout(300)
    await pg.evaluate("document.querySelector('#z-menue .spielen').click()"); await pg.wait_for_timeout(1200); await pg.evaluate(REC)
    if os.environ.get('GROSS'): await pg.evaluate("setInterval(()=>document.documentElement.classList.add('l-gross'),50)")
    r = await ns['spiel'](pg, weg, ns['SZ'][weg]); print(weg, r.get('pfad'), flush=True); return await pg.evaluate('window.__PF')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required']); ges = {}
        for l in await asyncio.gather(*[einer(b, w) for w in args or ['C2_gluecklich']]):
            for k, f in l.items(): g = ges.setdefault(k, [0, 0, f['z']]); g[0] += f['n']; g[1] = max(g[1], f['d'])
        ges = {k: g for k, g in ges.items() if g[0] >= 4}   # seltener = nur kurz mitten in einer Bewegung
        for k, g in sorted(ges.items(), key=lambda x: -x[1][0]): print(f'{g[0]:4}× bis {g[1]} px  Zeile {g[2]}  {k}')
        print('Funde:', len(ges), '(GEKÜRZT … im Handy ist meist gewollt, wie bei WhatsApp)'); await b.close()
asyncio.run(main())
