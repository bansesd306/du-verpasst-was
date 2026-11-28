# ⚑-Protokoll testen, ohne echte Datenbank: eine nachgebaute claude.use('db') verhält sich wie
#   samsung  – jedes Schreiben klappt
#   android  – nur das ERSTE Schreiben klappt, danach scheitert jedes (so sah es in der Claude-Android-App aus)
#   wackel   – die ersten 3 Schreibversuche nach dem Start scheitern, danach klappt es wieder
#   ohne     – keine Datenbank (claude.use liefert null)
# Je Fall: zwei ⚑-Meldungen abgeben, warten, dann prüfen: liegen beide Meldungen als eigene Dokumente in der Datenbank
# (wo möglich), liegen beide auf dem Gerät, kommt „Meldungen kopieren“ mit beiden Sätzen? Danach Seite neu laden (Fall android:
# Datenbank geht wieder) → nicht gespeicherte Meldungen werden nachgereicht.
#   python3 t_protokoll.py [PORT]
import asyncio, sys, json
from playwright.async_api import async_playwright
PORT = sys.argv[1] if len(sys.argv) > 1 else '8765'
FAKE = """
(() => { const modus = %s; const store = window.__store = JSON.parse(localStorage.getItem('__store') || '{}'); let n = 0;
  const sichern = () => localStorage.setItem('__store', JSON.stringify(store));
  const db = { doc: p => ({ path: p, async set(d) { n++; await new Promise(r => setTimeout(r, 60));
      if (modus === 'android' && n > 1) { const e = new Error('Schreiben abgelehnt'); e.code = 'unavailable'; throw e; }
      if (modus === 'wackel' && n <= 3) { const e = new Error('kurz weg'); e.code = 'unavailable'; throw e; }
      store[p] = d; sichern(); } }) };
  window.claude = { use: async name => name === 'db' && modus !== 'ohne' ? db : null };
})();"""
async def fall(b, modus, nachher=None):
    ctx = await b.new_context(viewport={'width': 833, 'height': 385}, permissions=['clipboard-read', 'clipboard-write'])
    await ctx.add_init_script(FAKE % json.dumps(modus))
    pg = await ctx.new_page(); await pg.goto(f'http://localhost:{PORT}/index.html'); await pg.wait_for_timeout(600)
    await pg.mouse.click(400, 190); await pg.wait_for_timeout(300); await pg.evaluate("document.querySelector('#z-menue .spielen').click()"); await pg.wait_for_timeout(1500)
    for i, satz in enumerate(['Test eins: Stumm-Bildschirm', 'Test zwei: Musik doppelt']):
        await pg.evaluate("Spiel._debug.tippen()"); await pg.wait_for_timeout(700)
        await pg.click('#fehlerknopf'); await pg.wait_for_timeout(200)
        await pg.fill('#fehlerbox textarea', satz); await pg.click('#fehlerbox .ok'); await pg.wait_for_timeout(500)
    await pg.wait_for_timeout(16000)
    st = await pg.evaluate("({store: Object.keys(window.__store), lokal: JSON.parse(localStorage.getItem('fomo_meldungen')||'[]').map(m=>[m.satz,m.gespeichert]), schlange: Protokoll.schlange, status: Protokoll.status})")
    await pg.click('#fehlerknopf'); await pg.wait_for_timeout(200); await pg.click('#fehlerbox .mkopie'); await pg.wait_for_timeout(300)
    try: kopie = await pg.evaluate("navigator.clipboard.readText()")
    except Exception as e: kopie = 'FEHLER ' + str(e)
    stand = await pg.evaluate("document.querySelector('#fehlerbox .st2').textContent")
    await pg.screenshot(path=f'/tmp/protokoll_{modus}.png')
    meld = [k for k in st['store'] if k.startswith('meldungen/')]
    ok_db = len(meld) == 2; ok_lokal = len(st['lokal']) >= 2; ok_kopie = 'Test eins' in kopie and 'Test zwei' in kopie
    print(f"{modus:8} | DB-Meldungen {len(meld)} {'✓' if ok_db else '✗'} | Gerät {st['lokal']} {'✓' if ok_lokal else '✗'} | Kopieren {'✓' if ok_kopie else '✗'} | offen {st['schlange']} | {stand}")
    res = {'db': ok_db, 'lokal': ok_lokal, 'kopie': ok_kopie}
    if nachher:   # Seite neu laden, Datenbank klappt jetzt → nachreichen?
        await ctx.add_init_script(FAKE % json.dumps(nachher))
        await pg.reload(); await pg.wait_for_timeout(9000)
        st2 = await pg.evaluate("({store: Object.keys(JSON.parse(localStorage.getItem('__store')||'{}')), lokal: JSON.parse(localStorage.getItem('fomo_meldungen')||'[]').map(m=>[m.satz,m.gespeichert])})")
        meld2 = [k for k in st2['store'] if k.startswith('meldungen/')]
        print(f"  → neu geladen ({nachher}): DB-Meldungen {len(meld2)} {'✓' if len(meld2) >= 2 else '✗'} | Gerät {st2['lokal']}")
        res['nachgereicht'] = len(meld2) >= 2
    await ctx.close(); return res
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--autoplay-policy=no-user-gesture-required'])
        r = {}
        r['samsung'] = await fall(b, 'samsung')
        r['android'] = await fall(b, 'android', nachher='samsung')
        r['wackel'] = await fall(b, 'wackel')
        r['ohne'] = await fall(b, 'ohne')
        await b.close()
    # erwartet: Samsung und Wackeln landen in der Datenbank; Android (Datenbank kaputt) und ohne Datenbank: auf dem Gerät + kopierbar,
    # Android nach dem Neuladen nachgereicht
    ok = r['samsung']['db'] and r['wackel']['db'] and all(x['lokal'] and x['kopie'] for x in r.values()) and r['android'].get('nachgereicht')
    print('ERGEBNIS:', 'GRÜN' if ok else 'ROT', json.dumps(r))
asyncio.run(main())
