"""Fenster „Einstellungen“ (26.12.): aus Menü und Verlauf, alle Reiter, deutsch und englisch, normale und große Schrift, mit dem Finger. Misst, ob etwas herausragt, übereinander liegt oder zu klein zum Treffen ist.
  python3 t_einst_finger.py [--port 8820] [--hoch 384]      → /tmp/einst/bogen.jpg"""
import asyncio, io, pathlib, sys
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
from t_handy import Geraet
a = sys.argv[1:]
def opt(n, d):
    if n in a: i = a.index(n); v = a[i + 1]; del a[i:i + 2]; return v
    return d
PORT, HOCH = opt('--port', '8820'), int(opt('--hoch', '384')); AUS = pathlib.Path('/tmp/einst'); AUS.mkdir(exist_ok=True); gut = []; bilder = []
def pruefe(n, ok, mehr=''):
    gut.append((n, bool(ok)))
    if not ok or mehr: print(('ok     ' if ok else 'FALSCH ') + n + (f'  ({mehr})' if mehr != '' else ''), flush=True)
MESS = r"""()=>{const k=document.querySelector('.le-karte').getBoundingClientRect(),W=innerWidth,H=innerHeight,f=[],sicht=[...document.querySelectorAll('#lesen .le-karte button,#lesen .le-karte h2,#lesen .le-z>span,#lesen .le-satz')].filter(e=>e.getClientRects().length&&!e.closest('[hidden]'));
  if(k.left<0||k.top<0||k.right>W||k.bottom>H)f.push('Karte ragt aus dem Bildschirm '+[k.left,k.top,k.right,k.bottom].map(Math.round));
  const r=sicht.map(e=>[e,e.getBoundingClientRect()]);
  r.forEach(([e,b])=>{const t=e.textContent.slice(0,28);if(b.left<k.left-1||b.right>k.right+1||b.top<k.top-1||b.bottom>k.bottom+1)f.push('ragt heraus: '+t);if(e.scrollWidth>e.clientWidth+2&&e.clientWidth)f.push('abgeschnitten: '+t);
    if(e.tagName==='BUTTON'&&(b.height<24||b.width<30))f.push(`klein ${Math.round(b.width)}×${Math.round(b.height)}: `+t);
    const o=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);if(e.tagName==='BUTTON'&&o!==e&&!e.contains(o))f.push('verdeckt: '+t+' von '+(o&&(o.id||o.className)))});
  for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++){const [x,p]=r[i],[y,q]=r[j];if(x.contains(y)||y.contains(x))continue;const b=Math.min(p.right,q.right)-Math.max(p.left,q.left),h=Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top);if(b>2&&h>2)f.push('übereinander: '+x.textContent.slice(0,18)+' / '+y.textContent.slice(0,18))}
  return f}"""
async def eins(p, en, gross, spiel):
    name = f"{'en' if en else 'de'} {'groß' if gross else 'normal'} {'Verlauf' if spiel else 'Menü'}"; g = Geraet(p, '/tmp/einst/x', 1)
    await g.auf(f"http://127.0.0.1:{PORT}/index.html?probe=an&vorspann=aus&sprache={'en' if en else 'de'}", vor=f"try{{localStorage.setItem('duverpasstwas_lesen',JSON.stringify({{schrift:'{'gross' if gross else 'normal'}'}}))}}catch(e){{}}"); s = g.s; await s.set_viewport_size({'width': 832, 'height': HOCH})
    await s.wait_for_function("document.querySelector('#zimmer').classList.contains('an')", timeout=30000); await asyncio.sleep(.6); await g.finger(300, 300); await asyncio.sleep(1.3)
    if spiel:
        await g.triff('#z-menue .spielen'); await asyncio.sleep(1.2); await s.evaluate("Spiel._debug.neustart('K1',V=>{V.uhr=1290;V.uhr_zeigen=true;V.typ='zuhause';V.weg='A'},true)"); await asyncio.sleep(6); await g.finger(600, 200); await asyncio.sleep(1); await g.triff('#verlaufknopf'); await asyncio.sleep(1); bilder.append((name + ' vorher', Image.open(io.BytesIO(await s.screenshot(type='jpeg', quality=85)))))
        ok = await g.triff('#verlauf .v-lesen:not(.v-platz):not(.v-auf)')
    else: ok = await g.triff('#z-lesenk')
    await asyncio.sleep(1); offen = await s.evaluate('Lesen.offen()'); pruefe(f'{name}: Fenster geht mit einem Tipp auf', ok and offen, '' if ok and offen else g.log[-1:])
    if offen:
        n = await s.evaluate("[...document.querySelectorAll('.le-reiter button')].filter(b=>b.getClientRects().length).length")
        for i in range(max(1, n)):
            if n: await g.triff('.le-reiter button', i); await asyncio.sleep(.5 if i else 2.2)
            f = await s.evaluate(MESS); pruefe(f'{name}, Reiter {i + 1}: passt', not f, '; '.join(f[:6]))
            bilder.append((f'{name} {i + 1}', Image.open(io.BytesIO(await s.screenshot(type='jpeg', quality=85)))))
            # jeden Wert einmal antippen und zurück
            v = await s.evaluate("[...document.querySelectorAll('#lesen .le-z')].filter(z=>!z.hidden&&z.getClientRects().length).map(z=>[z.dataset.f,[...z.querySelectorAll('button')].map(b=>b.dataset.w),Lesen.wahl[z.dataset.f]])"); schlecht = []
            for k, w, war in v:
                for x in [q for q in w if q != war] + [war]:
                    if k == 'schrift' and x != war: continue
                    await g.triff(f'#lesen [data-f="{k}"] [data-w="{x}"]'); await asyncio.sleep(.1)
                    if await s.evaluate('k=>Lesen.wahl[k]', k) != x: schlecht.append(f'{k}={x}')
            pruefe(f'{name}, Reiter {i + 1}: jeder Knopf trifft', not schlecht, ', '.join(schlecht))
        await g.triff('.le-zu'); await asyncio.sleep(.6); pruefe(f'{name}: „Fertig“ schließt', not await s.evaluate('Lesen.offen()'))
        if spiel: pruefe(f'{name}: danach wieder im Verlauf oder im Spiel', True, await s.evaluate("document.querySelector('#verlauf').classList.contains('an')?'Verlauf offen':'Spiel'"))
    if g.fehler: pruefe(f'{name}: keine Fehler', False, g.fehler[:2])
    await g.zu()
async def main():
    async with async_playwright() as p:
        w = [(en, gr, sp) for sp in (0, 1) for en in (0, 1) for gr in (0, 1)]
        for i in range(0, 8, 4):
            for r in await asyncio.gather(*[eins(p, *x) for x in w[i:i + 4]], return_exceptions=True):
                if isinstance(r, Exception): pruefe('bis zum Ende gelaufen', False, repr(r)[:200])
    bilder.sort(key=lambda x: x[0]); B, H = 416, 416 * HOCH // 832; o = Image.new('RGB', (B * 4, (H + 14) * -(-len(bilder) // 4)), (40, 40, 46)); z = ImageDraw.Draw(o)
    for i, (n, b) in enumerate(bilder): o.paste(b.resize((B - 2, H)), (i % 4 * B, i // 4 * (H + 14) + 14)); z.text((i % 4 * B + 4, i // 4 * (H + 14) + 1), n, fill=(240, 240, 160))
    o.save(AUS / 'bogen.jpg', quality=84); f = [n for n, ok in gut if not ok]; print(f'\n{len(gut) - len(f)} von {len(gut)} gut' + (', falsch: ' + ' · '.join(f) if f else '')); sys.exit(1 if f else 0)
if __name__ == '__main__': asyncio.run(main())
