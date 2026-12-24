# Verdeckte Bewegungen finden: Regeln mit „animation“, die auf ein Element passen, deren Bewegung aber von einer stärkeren Regel überschrieben wird
# (24.12.: „hzittern“, das Zittern des Handys beim Vibrieren, war seit V8.9 nie zu sehen). Spielt Wege aus t8.py im Schnelllauf und sammelt.
#   python3 t_anim.py [--port 8765] A2_flow_handyweg C2_gluecklich …      → je Regel: wie oft passend / wie oft wirklich zu sehen
import asyncio, sys, pathlib, collections
from playwright.async_api import async_playwright
H = pathlib.Path(__file__).parent; args = sys.argv[1:]; PORT = '8765'
if '--port' in args: i = args.index('--port'); PORT = args[i + 1]; del args[i:i + 2]
ns = {}; exec(open(H / 't8.py').read().split('async def lauf')[0], ns)
REC = r"""()=>{
  const R=[]; const sammle=(rs)=>{ for(const r of rs){ if(r.cssRules&&r.media){ if(matchMedia(r.media.mediaText).matches) sammle(r.cssRules); continue; } if(!r.selectorText) continue;
    const n=(r.style.animationName||'').split(',').map(x=>x.trim()).filter(x=>x&&x!=='none'&&x!=='initial'); if(!n.length||/::/.test(r.selectorText)) continue; r.selectorText.split(/,(?![^(]*\))/).forEach(s=>R.push({s:s.trim(),n,passt:0,sicht:0,statt:{}})); } };
  for(const s of document.styleSheets) try{ sammle(s.cssRules); }catch(e){}
  window.__AN=R;
  const pruef=el=>{ if(!(el instanceof Element)) return; let cn=null; for(const r of R){ let m=false; try{ m=el.matches(r.s); }catch(e){} if(!m) continue; r.passt++; if(cn===null) cn=getComputedStyle(el).animationName; if(r.n.every(x=>cn.split(', ').includes(x))) r.sicht++; else r.statt[cn]=(r.statt[cn]||0)+1; } };
  new MutationObserver(ms=>{ const e=new Set(); for(const m of ms){ if(m.type==='attributes'){ e.add(m.target); if(m.target.children&&m.target.children.length<12) for(const k of m.target.children) e.add(k); } else for(const n of m.addedNodes){ if(n instanceof Element){ e.add(n); n.querySelectorAll('*').forEach(x=>e.add(x)); } } } if(e.size<400) e.forEach(pruef); }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
}"""
async def einer(b, weg):
    pg = await b.new_page(viewport={'width': 833, 'height': 385}); await pg.goto(f'http://localhost:{PORT}/index.html'); await pg.wait_for_timeout(500); await pg.mouse.click(416, 190); await pg.wait_for_timeout(300)
    await pg.evaluate("document.querySelector('#z-menue .spielen').click()"); await pg.wait_for_timeout(1200); await pg.evaluate(REC)
    r = await ns['spiel'](pg, weg, ns['SZ'][weg]); print(weg, r.get('pfad'), flush=True); return await pg.evaluate('window.__AN')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        alle = await asyncio.gather(*[einer(b, w) for w in args or ['C2_gluecklich']]); ges = {}
        for l in alle:
            for r in l:
                g = ges.setdefault(r['s'] + ' → ' + ','.join(r['n']), [0, 0, collections.Counter()]); g[0] += r['passt']; g[1] += r['sicht']; g[2].update(r['statt'])
        print('\nVERDECKT (passt, aber nie zu sehen):'); [print('  ', k, g[0], dict(g[2])) for k, g in ges.items() if g[0] and not g[1]]
        print('TEILWEISE:'); [print('  ', k, f'{g[1]}/{g[0]}', dict(g[2].most_common(3))) for k, g in ges.items() if 0 < g[1] < g[0]]
        print('NIE GEBRAUCHT auf diesen Wegen:', [k for k, g in ges.items() if not g[0]]); await b.close()
asyncio.run(main())
