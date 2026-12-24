# Zweiter Durchgang ohne Neuladen (24.12.): spielt Weg 1 bis zum Ende, geht übers Menü auf „Spielen“ und spielt Weg 2; derselbe Weg 2 läuft
# außerdem auf einer frischen Seite. An jeder Szene werden Variablen, Chats, Handy, Bühne und Bild verglichen – Unterschied = Rest vom ersten Mal.
#   python3 t_zweimal.py [PORT] WEG1 WEG2 [WEG1 WEG2 …]
import asyncio, sys, json, random, pathlib, time
from playwright.async_api import async_playwright
PORT = sys.argv[1]; PAARE = list(zip(sys.argv[2::2], sys.argv[3::2]))
H = pathlib.Path(__file__).parent; ns = {}; exec(open(H / 't8.py').read().split('async def spiel')[0], ns); SZ, VERBOTEN, stelle = ns['SZ'], ns['VERBOTEN'], ns['stelle']
VOR = """let __s=1; Math.random=()=>{__s=(__s*16807)%2147483647; return __s/2147483647;}; window.__saat=()=>{__s=12345; window.__log=[];};
window.__haken=()=>{const L=Spiel._debug.besuchtL, alt=Set.prototype.add; L.add=function(n){ const st=q=>{const e=document.querySelector(q); return e?e.className.trim()+'|'+(e.getAttribute('style')||'').trim():'–'};
 window.__log.push({n, V:JSON.stringify(Spiel.V), handy:JSON.stringify(Handy.sichern()).replace(/"n":\\d+/g,'"n":0').replace(/"_t":\\d+,?/g,'').replace(/"zaehler":\\d+/,''), offen:Handy.offen+'|'+(Handy.offen?Handy.app:''), buehne:st('#buehne').replace(/--farbe: #\\w+;/,''), schwarz:st('#schwarz'), kamera:st('#kamera'), welt:st('#welt').replace(/--beat: [\\d.]+;/,''), uhr:st('#uhr').replace('auftauchen',''), textbox:st('#textbox'), klausur:st('#klausur'), tunnel:st('#tunnel'), handyKl:st('#handy').replace(/zittert|--h[rgb]: \\d+;| /g,'')}); return alt.call(this,n);}};"""
async def lauf(pg, weg, knopf_da):
    await pg.evaluate("__saat()"); await pg.evaluate("document.querySelector('#z-menue .spielen').click()"); await pg.wait_for_timeout(1500)
    prefs = list(SZ[weg]); rnd = random.Random(7); t = time.time()
    while time.time() - t < 260:
        st = await pg.evaluate("()=>({s:[...document.querySelectorAll('.schirm.an, #zimmer.an .schirm2.an')].map(x=>x.id), b:[...document.querySelectorAll('#wahl button')].map(x=>x.textContent)})")
        if 'z-s-abz' in st['s']: return True
        if st['s']: await pg.evaluate("()=>{const s=document.querySelector('.schirm.an button.da, #zimmer.an .schirm2.an button, .schirm.an button'); if(s) s.click();}")
        elif st['b']:
            o = st['b']; i = stelle(prefs.pop(0), o) if prefs and stelle(prefs[0], o) is not None else None
            if i is None: ok = [k for k, x in enumerate(o) if x not in VERBOTEN]; i = rnd.choice(ok) if ok else 0
            await pg.evaluate(f"document.querySelectorAll('#wahl button')[{i}]?.click()")
        else: await pg.evaluate("Spiel._debug.tippen()")
        await pg.wait_for_timeout(60)
    return False
async def seite(p):
    b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
    c = await b.new_context(viewport={'width': 833, 'height': 385}); await c.add_init_script(VOR); pg = await c.new_page(); pg.errs = []; pg.on('pageerror', lambda e: pg.errs.append(str(e)[:200]))
    await pg.goto(f'http://localhost:{PORT}/index.html'); await pg.wait_for_timeout(500); await pg.mouse.click(416, 190); await pg.wait_for_timeout(500); await pg.evaluate("__haken(); Spiel._debug.setSchnell(true)"); return b, pg
async def main():
    alles = True
    async with async_playwright() as p:
        for w1, w2 in PAARE:
            b, pg = await seite(p); a = await lauf(pg, w1, 0); await pg.wait_for_timeout(1500)
            for _ in range(40):   # Abzeichen → Menü
                if await pg.evaluate("document.querySelector('#zimmer').classList.contains('menue-an')"): break
                await pg.evaluate("()=>{const s=[...document.querySelectorAll('#zimmer.an .schirm2.an button')].filter(x=>x.offsetParent), n=s.find(x=>/ochmal/.test(x.textContent))||s[0]; if(n) n.click(); else document.querySelector('#zimmer').click();}"); await pg.wait_for_timeout(700)
            await pg.wait_for_timeout(1500); e2 = await lauf(pg, w2, 1); l2 = await pg.evaluate("__log"); err = pg.errs + await pg.evaluate("Spiel._debug.fehlerLog"); await b.close()
            b, pg = await seite(p); e1 = await lauf(pg, w2, 0); l1 = await pg.evaluate("__log"); await b.close()
            gut = a and e1 and e2 and not err and [x['n'] for x in l1] == [x['n'] for x in l2]; anders = {}
            for x, y in zip(l1, l2):
                if x['n'] != y['n']: anders['WEG'] = [(x['n'], y['n'])]; break
                for k in x:
                    if x[k] != y[k]: anders.setdefault(k, []).append((x['n'], x[k], y[k]))
            print(f'{w1} → {w2}: {len(l1)} / {len(l2)} Szenen, Enden erreicht {a, e1, e2}, Fehler {err[:3]}', 'GLEICH' if gut and not anders else 'UNTERSCHIEDE ' + str({k: len(v) for k, v in anders.items()}), flush=True); alles &= gut and not anders
            for k, v in anders.items():
                for n, x, y in ([v[0]] if k == 'WEG' and len(v[0]) == 3 else v[:2] if k != 'WEG' else []):
                    i = next((i for i in range(min(len(x), len(y))) if x[i] != y[i]), min(len(x), len(y))); print(f'    {k} ab {n}: frisch …{x[max(0, i - 50):i + 90]!r}\n{" " * 12}zweites Mal …{y[max(0, i - 50):i + 90]!r}', flush=True)
    print('Ergebnis:', 'GRÜN' if alles else 'ROT')
asyncio.run(main())
