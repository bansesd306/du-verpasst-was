"""PHILIPS HANDY AM RECHNER (26.12.2026). Die alten Tests haben seine Fehler nicht gefunden, weil sie etwas anderes geprüft haben als er sieht:
kleinere Auflösung (dpr 1 oder 2,8 statt 3,75), 60 statt 120 Bilder pro Sekunde, Start schon im Querformat, Klicks per Skript statt Finger, und sie zählten Fehlermeldungen statt Bilder anzusehen.
Dieser Test spielt mit echten Fingertipps (jeder Tipp trifft, was an dieser Stelle wirklich obenauf liegt), filmt durchgehend mit und schreibt zu jedem Bild, wo die Geschichte gerade ist.
Zahlen vom echten Gerät (Test-Link, Sammlung „protokoll“): Fenster 832 × 384, dpr 3,75, 120 Bilder, Android, Chrome 159.

  python3 t_handy.py WEG|frei [--start LABEL '{"typ":"party"}'] [--bis LABEL] [--port 8820] [--aus /tmp/handy/NAME] [--dpr 1] [--mb 0] [--lese .5] [--max 600] [--q probe=an] [--voll] [--netz 8]
WEG = Weg aus t8.py (Reihenfolge der Antworten) oder frei (nimmt die erste erlaubte). --mb 256 = so viel Grafikspeicher wie Chrome am Handy (0 = unbegrenzt). --netz 8 = erster Start mit 8 Mbit/s und leerem Zwischenspeicher.
Danach: python3 t_handy_aus.py ORDNER   (Bögen zum Ansehen, Aufblitzen, schwarze Löcher, Hänger)
"""
import asyncio, base64, json, os, pathlib, random, sys, time
from playwright.async_api import async_playwright
H = pathlib.Path(__file__).parent
UA = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Mobile Safari/537.36'
GPU = ['--override-use-software-gl-for-tests', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization']

LAGE = r"""()=>{
  const $=q=>document.querySelector(q),B=$('#buehne').classList,a=typeof Spiel!=='undefined'?Spiel._debug.aktuell:null,w=[...document.querySelectorAll('#wahl button')].filter(b=>b.offsetParent&&getComputedStyle(b).visibility!=='hidden');
  const pc=Spiel.pc,L=Spiel.labels;let lab='',n=-1;for(const k in L)if(L[k]<=pc&&L[k]>n){n=L[k];lab=k}
  const bild=[...document.querySelectorAll('#welt > *')].pop(),im=bild&&bild.querySelector('img');
  return {t:performance.now(),lab,z:a?(a.nr||0)+1:0,uhr:Spiel.uhrText?Spiel.uhrText():'',bild:im?(im.getAttribute('src')||'').replace(/^.*\/|\.\w+$/g,''):'',name:$('#name').textContent,
    text:$('#textbox').classList.contains('an')?$('#text').textContent:'',weiter:$('#weiter').classList.contains('an'),wahl:w.map(b=>b.textContent),handy:B.contains('handyoffen')?(Handy.app||'?'):'',
    schirm:[...document.querySelectorAll('.schirm.an, #zimmer.an .schirm2.an')].map(x=>x.id),karte:$('#karte').classList.contains('an'),schwarz:$('#schwarz').classList.contains('an'),
    menue:$('#zimmer').classList.contains('an')&&!$('#zimmer').classList.contains('weg'),art:['kraft','gehen','endlos','ganzda','hoch'].filter(k=>B.contains(k)).concat(document.querySelector('.c.selbst,.selbst')?['selbst']:[],document.querySelector('#drankarten.da')?['dran']:[],document.querySelector('#hinlegen.an')?['hinlegen']:[])};
}"""


class Geraet:
    """Ein Fenster wie auf Philips Handy; s = Seite, film() schreibt jedes gezeigte Bild mit Zeit in ORDNER/b"""
    def __init__(self, p, aus, dpr=1, mb=0, quer=True, ua=UA): self.p, self.aus, self.dpr, self.mb, self.quer, self.ua, self.n, self.fehler, self.log = p, pathlib.Path(aus), dpr, mb, quer, ua, 0, [], []; self.t0 = time.time()

    async def auf(self, url, vor='', netz=0):
        arg = ['--no-sandbox', '--autoplay-policy=user-gesture-required', '--mute-audio'] + (GPU + [f'--force-gpu-mem-available-mb={self.mb}'] if self.mb else [])
        self.b = await self.p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=arg)
        w, h = (832, 384) if self.quer else (384, 679)
        self.c = await self.b.new_context(viewport={'width': w, 'height': h}, screen={'width': 832 if self.quer else 384, 'height': 384 if self.quer else 832}, has_touch=True, is_mobile=True, device_scale_factor=self.dpr, user_agent=self.ua)
        await self.c.add_init_script("Object.defineProperty(navigator,'deviceMemory',{get:()=>8});" + vor)
        self.s = await self.c.new_page(); self.s.on('pageerror', lambda e: self.fehler.append((time.time(), 'Skriptfehler: ' + str(e)[:200])))
        self.s.on('console', lambda m: self.fehler.append((time.time(), m.type + ': ' + m.text[:200])) if m.type == 'error' and 'favicon' not in m.text else None)
        self.s.on('response', lambda r: self.fehler.append((time.time(), f'{r.status} {r.url[-60:]}')) if r.status >= 400 else None)
        self.cd = await self.c.new_cdp_session(self.s)
        if netz: await self.cd.send('Network.enable'); await self.cd.send('Network.emulateNetworkConditions', {'offline': False, 'latency': 55, 'downloadThroughput': netz * 125000, 'uploadThroughput': netz * 40000})
        await self.s.goto(url, wait_until='commit' if netz else 'load')

    async def film(self, q=62, jedes=1):
        (self.aus / 'b').mkdir(parents=True, exist_ok=True); self.t0 = time.time()
        async def bild(e):
            t = time.time() - self.t0; self.n += 1; (self.aus / 'b' / f'{int(t * 1000):08d}.jpg').write_bytes(base64.b64decode(e['data']))
            try: await self.cd.send('Page.screencastFrameAck', {'sessionId': e['sessionId']})
            except Exception: pass   # Fenster ist schon zu
        self.cd.on('Page.screencastFrame', lambda e: asyncio.ensure_future(bild(e)))
        await self.cd.send('Page.startScreencast', {'format': 'jpeg', 'quality': q, 'maxWidth': 832, 'maxHeight': 832, 'everyNthFrame': jedes})

    async def finger(self, x, y, weg=None, halten=0.0):
        """Tipp oder Zug mit einem echten Finger (Berührungspunkte wie vom Bildschirm)"""
        send = lambda art, pt: self.cd.send('Input.dispatchTouchEvent', {'type': art, 'touchPoints': [{'x': pt[0], 'y': pt[1], 'radiusX': 9, 'radiusY': 11, 'force': .5}] if pt else []})
        await send('touchStart', (x, y))
        if weg:
            for i in range(1, 11): await send('touchMove', (x + weg[0] * i / 10, y + weg[1] * i / 10)); await asyncio.sleep(.016)
        if halten: await asyncio.sleep(halten)
        else: await asyncio.sleep(.05)
        await send('touchEnd', None)

    async def triff(self, sel, i=0):
        """Mitte eines Knopfs mit dem Finger; meldet, wenn dort etwas anderes obenauf liegt"""
        if sel in ('#probeknopf', '#fehlerknopf', '#sprungknopf') and await self.s.evaluate("document.documentElement.classList.contains('griff-zu')"):   # beim Spielen liegen sie hinter dem Strich am Rand (griff.js)
            r = await self.s.evaluate("(r=>[r.left+r.width/2,r.top+r.height/2])(document.querySelector('#griff').getBoundingClientRect())"); await self.finger(*r); await asyncio.sleep(.6)
        r = await self.s.evaluate("""([q,i])=>{const e=[...document.querySelectorAll(q)].filter(x=>x.getClientRects().length&&getComputedStyle(x).visibility!=='hidden')[i];if(!e)return null;const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,o=document.elementFromPoint(x,y);return {x,y,ok:!!o&&(o===e||e.contains(o)),o:o?(o.id||o.className||o.tagName)+'':'nichts',t:e.textContent.slice(0,40)}}""", [sel, i])
        if not r: return False
        if not r['ok']: self.log.append({'art': 'verdeckt', 't': round(time.time() - self.t0, 2), 'knopf': r['t'] or sel, 'liegt': str(r['o'])[:60]})
        await self.finger(r['x'], r['y']); return r['ok']

    async def lage(self): return await self.s.evaluate(LAGE)
    async def zu(self):
        try: await self.cd.send('Page.stopScreencast')
        except Exception: pass
        await self.b.close()


async def spiele(g, weg, start=None, bis=None, lese=.5, dauer=600, voll=False):
    ns = {}; exec((H / 't8.py').read_text(encoding='utf-8').split('async def spiel')[0], ns); SZ, VERBOTEN, stelle = ns['SZ'], ns['VERBOTEN'], ns['stelle']
    prefs, rnd, s = list(SZ.get(weg, [])), random.Random(7), g.s; L = open(g.aus / 'lage.jsonl', 'w', encoding='utf-8'); alt = None; seit = time.time(); ruhig = time.time(); schluss = 0
    await s.wait_for_function("!!document.querySelector('#zimmer.an')", timeout=60000)
    if start:   # mitten hinein, aber mit echtem Tipp davor (Ton frei)
        await asyncio.sleep(.6); await g.finger(300, 300); await asyncio.sleep(1.1); await g.triff('#z-menue .spielen'); await asyncio.sleep(1.2)
        await s.evaluate("a=>Spiel._debug.neustart(a[0],V=>Object.assign(V,{uhr_zeigen:true},JSON.parse(a[1]||'{}')),true)", start)
    while time.time() - g.t0 < dauer:
        try: st = await g.lage()
        except Exception as e: g.log.append({'art': 'keine Antwort', 't': round(time.time() - g.t0, 2), 'e': str(e)[:120]}); break
        st['f'] = round(time.time() - g.t0, 3); kern = json.dumps([st[k] for k in ('lab', 'z', 'bild', 'name', 'text', 'wahl', 'handy', 'schirm', 'karte', 'schwarz', 'menue', 'art', 'weiter')], ensure_ascii=False)
        if kern != alt: L.write(json.dumps(st, ensure_ascii=False) + '\n'); L.flush(); alt = kern; seit = ruhig = time.time()
        if bis and st['lab'] == bis: break
        wart = time.time() - seit
        if time.time() - ruhig > 45: g.log.append({'art': 'steht seit 45 s', 't': st['f'], 'lab': st['lab'], 'z': st['z']}); ruhig = time.time(); await g.finger(600, 300)
        if 'z-s-abz' in st['schirm']:
            schluss = schluss or time.time()
            if time.time() - schluss > 6: break
        elif st['schirm']:
            if wart > 1.6: await g.triff('.schirm.an button, #zimmer.an .schirm2.an button'); seit = time.time()
        elif st['menue'] and not start:
            if wart > 1.2: (await g.triff('#z-menue .spielen')) if await s.evaluate("document.querySelector('#zimmer').classList.contains('menue-an')") else await g.finger(300, 300); seit = time.time()
        elif 'hinlegen' in st['art']:
            if wart > 2: await g.triff('#hinlegen button'); seit = time.time()
        elif 'dran' in st['art']:   # Zettel legen: meistens richtig, manchmal daneben
            if wart > .5: await g.triff('#drankarten button.tipp, #drankarten button:not(.weg)', 0 if rnd.random() < .75 else 1); seit = time.time()
        elif 'kraft' in st['art']:
            if wart > .9: await g.finger(420, 120, (6, 240)); seit = time.time()
        elif st['wahl'] and 'geht' not in ' '.join(st['art']) and 'gehen' not in st['art']:
            if wart > 1.1 + .3 * len(st['wahl']):
                o = st['wahl']; i = stelle(prefs.pop(0), o) if prefs and stelle(prefs[0], o) is not None else None
                if i is None: ok = [k for k, x in enumerate(o) if x not in VERBOTEN and 'löschen' not in x.lower()]; i = ok[0] if weg == 'frei' and ok else rnd.choice(ok) if ok else 0
                g.log.append({'art': 'wahl', 't': st['f'], 'z': st['z'], 'o': o, 'i': i}); await g.triff('#wahl button', i); seit = time.time()
        elif 'gehen' in st['art']:   # Finger halten = gehen; steht „Umdrehen“ im Weg an der Reihe, den Knopf nehmen
            if prefs and prefs[0].startswith('Umdrehen') and st['wahl'] and wart > .8:
                i = stelle(prefs[0], st['wahl']); prefs.pop(0); await g.triff('#wahl button', i or 0)
            elif prefs and prefs[0] == 'Nach vorne gehen': prefs.pop(0)
            else: await g.finger(420, 250, None, 1.6)
            seit = time.time()
        elif 'endlos' in st['art']: await g.finger(420, 260, (0, -130)); await asyncio.sleep(.5)
        elif 'selbst' in st['art']: await g.finger(300 + rnd.random() * 200, 200 + rnd.random() * 120); await asyncio.sleep(.09)
        elif st['weiter']:
            if wart > .25 + lese * (.25 + .035 * len(st['text'])): await g.finger(560 + rnd.random() * 180, 200 + rnd.random() * 150); seit = time.time()
        elif st['handy'] and wart > 3 and not voll: await g.finger(420, 150); seit = time.time()   # Chat läuft von selbst: ein ungeduldiger Tipp
        await asyncio.sleep(.07)
    L.close(); g.log += [{'art': 'fehler', 't': round(t - g.t0, 2), 'e': e} for t, e in g.fehler]
    (g.aus / 'log.json').write_text(json.dumps({'weg': weg, 'start': start, 'sek': round(time.time() - g.t0), 'bilder': g.n, 'log': g.log, 'flog': await s.evaluate('Spiel._debug.fehlerLog'), 'pfad': await s.evaluate('Spiel.pfad')}, ensure_ascii=False, indent=1), encoding='utf-8')


async def main():
    a = sys.argv[1:]
    def opt(n, d, k=1):
        if n in a: i = a.index(n); v = a[i + 1:i + 1 + k]; del a[i:i + 1 + k]; return v[0] if k == 1 else v
        return d
    netz = 0
    if '--netz' in a: i = a.index('--netz'); netz = float(a[i + 1]); del a[i:i + 2]
    voll = '--voll' in a; a = [x for x in a if x != '--voll']
    start, bis, port, dpr, mb, lese, mx, q = opt('--start', None, 2), opt('--bis', None), opt('--port', '8820'), float(opt('--dpr', '1')), int(opt('--mb', '0')), float(opt('--lese', '.5')), float(opt('--max', '600')), opt('--q', 'probe=an'); aus = opt('--aus', ''); weg = a[0]
    aus = aus or f'/tmp/handy/{weg}' + (f'_{start[0]}' if start else '')
    async with async_playwright() as p:
        g = Geraet(p, aus, dpr, mb); pathlib.Path(aus).mkdir(parents=True, exist_ok=True); await g.auf(f'http://127.0.0.1:{port}/index.html?{q}' + ('' if netz else '&vorspann=aus'), netz=netz); await g.film()
        try: await spiele(g, weg, start, bis, lese, mx, voll)
        finally: await g.zu()
        j = json.loads((g.aus / 'log.json').read_text(encoding='utf-8')); print(aus, j['sek'], 's', j['bilder'], 'Bilder,', ' → '.join(j['pfad'])[:200], '| Auffällig:', [x for x in j['log'] if x['art'] != 'wahl'][:6], j['flog'][:3])
if __name__ == '__main__': asyncio.run(main())
