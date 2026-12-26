"""„Nächster Satz: von selbst“ ohne einen einzigen Tipp auf den Text, dazu Musik und Geräusche aus (26.12.).
Meldet: Stellen, an denen es stehen bleibt, Sätze, die zu kurz zum Lesen stehen, und jeden Ton, der trotz „aus“ zu hören ist. Antworten werden angetippt (die erste erlaubte).
  python3 t_vonselbst.py [--port 8820] [--sek 70] [--toene] [LABEL JSON …]     --toene: nur Musik aus, Geräusche an (dann zählt nur Musik)"""
import asyncio, json, sys, time
from playwright.async_api import async_playwright
from t_handy import Geraet
a = sys.argv[1:]; TOENE = '--toene' in a; a = [x for x in a if x != '--toene']
def opt(n, d):
    if n in a: i = a.index(n); v = a[i + 1]; del a[i:i + 2]; return v
    return d
PORT, SEK = opt('--port', '8820'), float(opt('--sek', '70')); Q = opt('--q', 'probe=an')
ORTE = list(zip(a[::2], a[1::2])) or [('PROLOG', '{}'), ('PARTY_ANKUNFT', '{"uhr":1301,"typ":"party"}'), ('TANZ', '{"uhr":1310,"typ":"party"}'), ('SAMSTAG', '{"typ":"party"}'), ('SONNTAGNACHT', '{"uhr":4240,"typ":"party"}'), ('L3', '{"uhr":1290,"typ":"zuhause","weg":"A"}')]
VOR = r"""try{localStorage.setItem('duverpasstwas_lesen',JSON.stringify({weiter:'selbst',musik:'aus',geraeusche:'%s'}))}catch(e){}
(()=>{window.AN=[];const alt=AudioNode.prototype.connect;AudioNode.prototype.connect=function(z,...r){try{if(z instanceof AudioDestinationNode){const c=this.context,m=c.createAnalyser();m.fftSize=2048;alt.call(this,m);AN.push(m)}}catch(e){}return alt.call(this,z,...r)};
window.PEGEL=()=>{let m=0;for(const n of AN){const d=new Float32Array(2048);n.getFloatTimeDomainData(d);for(const x of d)if(Math.abs(x)>m)m=Math.abs(x)}return m};
window.MED=[];const p=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){MED.push([performance.now(),this.tagName,(this.currentSrc||this.src||'').split('/').pop(),this.muted,this.volume]);return p.call(this)}})();""" % ('normal' if TOENE else 'aus')

async def eins(p, lab, v):
    g = Geraet(p, '/tmp/vonselbst'); aus = []; await g.auf(f'http://127.0.0.1:{PORT}/index.html?{Q}&vorspann=aus', vor=VOR); s = g.s
    await s.wait_for_function("document.querySelector('#zimmer').classList.contains('an')", timeout=30000); await asyncio.sleep(.6); await g.finger(300, 300); await asyncio.sleep(1.1); await g.triff('#z-menue .spielen'); await asyncio.sleep(1)
    await s.evaluate("a=>{const T=Ton,q=T.spiele;window.RUF=[];try{T.spiele=function(n){RUF.push([performance.now(),n]);return q.apply(this,arguments)}}catch(e){}Spiel._debug.neustart(a[0],V=>Object.assign(V,{uhr_zeigen:true},JSON.parse(a[1])),true)}", [lab, v])
    t0 = time.time(); alt = None; seit = t0; zeilen = 0; kurz = []; steht = []; laut = []; voll = None; gemeldet = False; letzte = ''
    while time.time() - t0 < SEK:
        st = await g.lage(); jetzt = time.time(); k = (st['lab'], st['z'], st['bild'], st['handy'], st['karte'], st['schwarz'], str(st['wahl']), str(st['art']), st['uhr'], len(st['text']) if not st['weiter'] else -1); w = await s.evaluate('PEGEL()')
        if w > .0006 and (not laut or jetzt - laut[-1][0] > 3): laut.append((jetzt, f"{st['lab']}:{st['z']} Pegel {w:.4f} {await s.evaluate('RUF.slice(-2).map(x=>x[1]).join()')}"))
        if st['text'] and st['weiter'] and voll is None: voll = (st['z'], st['text'], jetzt)
        if voll and (st['z'], st['text']) != voll[:2]:
            d, n = jetzt - voll[2], len(voll[1]); zeilen += 1
            if n > 3 and d < .7 + n * .034: kurz.append(f'{st["lab"]}:{voll[0]} {d:.1f} s für {n} Zeichen „{voll[1][:40]}“')
            voll = None
        if k != alt: alt = k; seit = jetzt; gemeldet = False
        if jetzt - seit > (7 if st['weiter'] else 11) and not st['wahl'] and not gemeldet: gemeldet = True; steht.append(f"{st['lab']}:{st['z']} {'Karte' if st['karte'] else 'schwarz' if st['schwarz'] else 'Bild ' + st['bild']}, Handy {st['handy'] or 'zu'}, {st['art']}, Text {st['text'][:30]!r}"); await g.finger(640, 120)   # weiter, damit auch der Rest geprüft wird
        if st['wahl'] and jetzt - seit > 1.6 and 'gehen' not in st['art']: await g.triff('#wahl button'); seit = jetzt
        elif 'kraft' in st['art'] and jetzt - seit > 1.5: await g.finger(420, 110, (5, 230)); await asyncio.sleep(1)
        elif 'endlos' in st['art']: await g.finger(420, 280, (0, -150)); await asyncio.sleep(.6)
        elif 'gehen' in st['art']: await g.finger(420, 250, None, 1.6)
        elif 'selbst' in st['art']: await g.finger(420, 260); await asyncio.sleep(.08)
        elif 'dran' in st['art'] and jetzt - seit > 1: await g.triff('#drankarten button.tipp, #drankarten button:not(.weg)'); seit = jetzt
        elif 'hinlegen' in st['art'] and jetzt - seit > 2: await g.triff('#hinlegen button'); seit = jetzt
        if st['schirm']: letzte = ' (Endbildschirm)'; break
        await asyncio.sleep(.09)
    med = [m for m in await s.evaluate('MED') if not m[3] and m[4] > 0]; e = (await g.lage()); pf = 'ok    ' if not (steht or kurz or laut or med or g.fehler) else 'SCHAU '
    print(f"{pf}{lab} → {e['lab']}:{e['z']}{letzte} {zeilen} Sätze von selbst" + ''.join('\n       steht: ' + x for x in steht) + ''.join('\n       kurz: ' + x for x in kurz[:8]) + ''.join('\n       Ton: ' + x[1] for x in laut[:8]) + (f'\n       Medien: {med[:4]}' if med else '') + (f'\n       Fehler: {g.fehler[:2]}' if g.fehler else ''), flush=True); await g.zu(); return not (steht or kurz or laut or med or g.fehler)
async def main():
    async with async_playwright() as p:
        r = []
        for i in range(0, len(ORTE), 6): r += await asyncio.gather(*[eins(p, *o) for o in ORTE[i:i + 6]], return_exceptions=True)
    for x in r:
        if isinstance(x, Exception): print('ABBRUCH', repr(x)[:300])
    sys.exit(0 if all(x is True for x in r) else 1)
if __name__ == '__main__': asyncio.run(main())
