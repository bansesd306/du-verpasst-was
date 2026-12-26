"""Zurück-Taste am Handy (26.12.): schließt sie überall genau das, was oben liegt, und fliegt man nirgends aus Versehen aus dem Spiel?
  python3 t_zurueck_finger.py [--port 8820] [--nur menue,englisch,staende,wand,probe,verlauf,handy,fahne,raus]
Getippt wird mit einem echten Finger, zurück geht es über den Verlauf des Browsers, wie es die Taste tut."""
import asyncio, sys
from t_handy import Geraet
from playwright.async_api import async_playwright
a = sys.argv[1:]
def opt(n, d):
    if n in a: i = a.index(n); v = a[i + 1]; del a[i:i + 2]; return v
    return d
PORT, NUR, Q = opt('--port', '8820'), opt('--nur', ''), opt('--q', 'probe=an')
gut = []
def pruefe(n, ok, mehr=''): gut.append((n, bool(ok))); print(('ok     ' if ok else 'FALSCH ') + n + (f'  ({mehr})' if mehr != '' else ''), flush=True)
OBEN = """()=>{const $=q=>document.querySelector(q),an=q=>!!$(q)&&$(q).classList.contains('an'),z=$('#zimmer');
  return [an('#platz')&&'platz',an('#lesen')&&'lesen',an('#einst')&&'einst',an('#aufhoeren')&&'aufhoeren',an('#probemenue')&&'probemenue',an('#fehlerbox')&&'fehlerbox',an('#album')&&($('#album').classList.contains('gross')?'album-gross':'album'),an('#verlauf')&&'verlauf',
    $('#buehne').classList.contains('handyoffen')&&'handy-'+Handy.app,z.classList.contains('an')&&([...document.querySelectorAll('#zimmer .schirm2.an')].map(x=>x.id).join('+')||'menue'),an('#zurueckhinweis')&&'hinweis'].filter(Boolean).join(' ')||'spiel'}"""

async def auf(p, label=None, v='{}', danach=1.0, q=''):
    g = Geraet(p, '/tmp/zurueck'); await g.auf(f'http://127.0.0.1:{PORT}/index.html?{Q}&vorspann=aus{q}'); s = g.s
    await s.wait_for_function("document.querySelector('#zimmer').classList.contains('an')", timeout=30000); await asyncio.sleep(.6); await g.finger(300, 300); await asyncio.sleep(1.1)
    if label: await g.triff('#z-menue .spielen'); await asyncio.sleep(1.2); await s.evaluate("a=>Spiel._debug.neustart(a[0],V=>Object.assign(V,{uhr_zeigen:true},JSON.parse(a[1])),true)", [label, v]); await asyncio.sleep(danach)
    return g
async def oben(s):
    try: return await s.evaluate(OBEN) if 'index.html' in s.url else 'RAUS'
    except Exception: return 'RAUS'
async def taste(g, warte=.9):
    try: await g.s.go_back(wait_until='commit', timeout=2500)
    except Exception: pass
    await asyncio.sleep(warte); return await oben(g.s)
async def knopf(s, text, id_, ort='#zimmer'):
    return await s.evaluate("([t,i,o])=>{const b=[...document.querySelectorAll(o+' button')].find(b=>b.offsetParent&&b.textContent.trim().startsWith(t));if(b)b.id=i;return !!b}", [text, id_, ort])

async def unterseite(p, q, namen, wo):
    g = await auf(p, q=q); s = g.s; m0 = await oben(s)
    for t in namen:
        if not await knopf(s, t, 'tz-knopf'): continue
        await g.triff('#tz-knopf'); await asyncio.sleep(1.4); da = await oben(s); await s.evaluate("(()=>{const e=document.querySelector('#tz-knopf');if(e)e.removeAttribute('id')})()")
        nach = await taste(g, 1.2); pruefe(f'{wo}: {t} auf, zurück', da != m0 and nach == m0, f'{m0} → {da} → {nach}')
        if nach == 'RAUS': await g.zu(); return
    await g.zu()
async def menue(p): await unterseite(p, '', ['Abzeichen', 'Lesen', 'Einstellungen', 'Hinter', 'Noch mal'], 'Menü')
async def englisch(p): await unterseite(p, '&sprache=en', ['Badges', 'Achievements', 'Reading', 'Settings', 'Behind'], 'Englisch')

async def staende(p):
    g = await auf(p, 'SAMSTAG', '{}', 6); s = g.s
    for _ in range(6): await g.finger(600, 200); await asyncio.sleep(.5)
    await g.triff('#verlaufknopf'); await asyncio.sleep(.8); await g.triff('.v-platz'); await asyncio.sleep(.8); await g.triff('#platz .pl-k .pl-b'); await asyncio.sleep(.6); d = await oben(s); n = await taste(g); pruefe('Verlauf, Speichern, zurück: nur das Fenster geht zu', 'platz' in d and n in ('verlauf', 'spiel'), f'{d} → {n}')
    if n == 'verlauf': n = await taste(g); pruefe('noch mal zurück: Verlauf zu', n == 'spiel', n)
    await s.reload(); await s.wait_for_function("document.querySelector('#zimmer').classList.contains('an')", timeout=30000); await asyncio.sleep(.6); await g.finger(300, 300); await asyncio.sleep(1.3)
    await g.triff('#z-platzk'); await asyncio.sleep(.8); await g.triff('#platz .pl-k:not(.leer) .pl-b'); await asyncio.sleep(.5); d = await s.evaluate("!!document.querySelector('#platz .pl-los')"); n = await taste(g, .6); e = await s.evaluate("!!document.querySelector('#platz .pl-los')") if n != 'RAUS' else None
    pruefe('Menü, Spielstände, Kachel offen: zurück klappt die Kachel zu', d and 'platz' in n and e is False, f'{d} {n} {e}'); n = await taste(g); pruefe('noch mal zurück: wieder im Menü', n == 'menue', n); await g.zu()

async def wand(p):
    g = await auf(p); s = g.s; await s.evaluate('Album.oeffnen(Album.vor())'); await asyncio.sleep(2.2); await g.finger(600, 60); await asyncio.sleep(.6)
    await s.evaluate("(()=>{const e=[...document.querySelectorAll('.fw-foto.da')].find(e=>{const r=e.getBoundingClientRect();return r.left>200&&r.right<650&&r.top>40&&r.bottom<340});if(e)e.id='t-foto'})()")
    if 'gross' not in await oben(s): await g.triff('#t-foto'); await asyncio.sleep(.8)
    d = await oben(s); n = await taste(g); pruefe('Fotowand: großes Foto, zurück zur Wand', 'album-gross' in d and 'album' in n and 'gross' not in n, f'{d} → {n}'); n = await taste(g); pruefe('Fotowand: zurück ins Menü', n == 'menue', n); await g.zu()

async def probe(p):
    g = await auf(p); s = g.s; await g.triff('#probeknopf'); await asyncio.sleep(.7); d = await oben(s); n = await taste(g); pruefe('Probe-Menü im Menü: zurück schließt es', 'probemenue' in d and n == 'menue', f'{d} → {n}'); await g.zu()
    g = await auf(p, 'SAMSTAG', '{}', 5); s = g.s; await g.triff('#probeknopf'); await asyncio.sleep(.7); d = await oben(s); n = await taste(g); pruefe('Probe-Menü im Spiel: zurück schließt es', 'probemenue' in d and n == 'spiel', f'{d} → {n}'); await g.zu()

async def verlauf(p):
    g = await auf(p, 'SAMSTAG', '{}', 6); s = g.s
    for _ in range(5): await g.finger(600, 200); await asyncio.sleep(.5)
    for sel, name in ((None, 'Verlauf'), ('.v-lesen:not(.v-platz):not(.v-auf)', 'Verlauf, Lesen und Hören / Einstellungen')):
        await g.triff('#verlaufknopf'); await asyncio.sleep(.8)
        if sel: await g.triff(sel); await asyncio.sleep(.8)
        d = await oben(s); n = await taste(g); pruefe(f'{name}: zurück', d != n and n != 'RAUS' and 'hinweis' not in n, f'{d} → {n}')
        if n == 'verlauf': n = await taste(g); pruefe(f'{name}: noch mal zurück', n == 'spiel', n)
    await g.zu()

async def handy(p):
    g = await auf(p, 'AUFBRUCH', '{"typ":"party"}', 2.5); s = g.s
    for _ in range(14):
        if await s.evaluate("(()=>{const e=document.querySelector('#handyknopf');return e.offsetParent&&getComputedStyle(e).opacity>.3})()"): break
        await g.finger(600, 200); await asyncio.sleep(.7)
    for _ in range(4):
        await g.triff('#handyknopf'); await asyncio.sleep(1.3)
        if 'handy' in await oben(s): break
    weg = [await oben(s)]; await s.evaluate('Handy.liste()'); await asyncio.sleep(.6); await g.triff('#handy .app.an .l-zeile'); await asyncio.sleep(1); weg.append(await oben(s))
    for _ in range(3): weg.append(await taste(g, 1.2))
    pruefe('Handy: Chat, Liste, weg, Hinweis', weg[1] == 'handy-chat' and weg[2] in ('handy-liste', 'handy-home') and weg[3] == 'spiel' and 'hinweis' in weg[4], ' → '.join(weg))
    if weg[4] != 'RAUS': n = await taste(g, 1.5); pruefe('zweites Zurück beendet das Spiel', n == 'RAUS', n)
    await g.zu()

async def fahne(p):
    g = await auf(p, 'SAMSTAG', '{}', 5); s = g.s
    if not await s.evaluate("!!document.querySelector('#fehlerknopf')&&getComputedStyle(document.querySelector('#fehlerknopf')).display!=='none'"): print('       kein Fahnenknopf #fehlerknopf:', await s.evaluate("[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>b.id||b.className||b.textContent)")); return await g.zu()
    await g.triff('#fehlerknopf'); await asyncio.sleep(.8); d = await oben(s); n = await taste(g); pruefe('Fahne: zurück schließt das Meldefenster', d != 'spiel' and n == 'spiel', f'{d} → {n}'); await g.zu()

async def raus(p):
    g = await auf(p); n = await taste(g, 1.2); pruefe('Hauptmenü: ein Zurück geht raus', n == 'RAUS', n); await g.zu()

async def main():
    alle = dict(menue=menue, englisch=englisch, staende=staende, wand=wand, probe=probe, verlauf=verlauf, handy=handy, fahne=fahne, raus=raus); w = [n for n in alle if not NUR or n in NUR.split(',')]
    async with async_playwright() as p:
        async def eins(n):
            try: await alle[n](p)
            except Exception as e: pruefe(f'{n} bis zum Ende gelaufen', False, repr(e)[:220])
        for i in range(0, len(w), 2): await asyncio.gather(*[eins(n) for n in w[i:i + 2]])
    f = [n for n, ok in gut if not ok]; print(f'\n{len(gut) - len(f)} von {len(gut)} gut' + (', falsch: ' + ' · '.join(f) if f else '')); sys.exit(1 if f else 0)
if __name__ == '__main__': asyncio.run(main())
