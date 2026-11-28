# iPhone-Speicher-Prüfung (Safari stürzte wegen zu viel vorgeladenem Ton/Bild ab: „Ein Problem ist aufgetreten“)
#   python3 t_iphone.py PORT [SEKUNDEN]
# Simuliert ein iPhone (Kennung + Bildschirm), startet das Spiel und misst SEKUNDEN lang, wie viel Ton dekodiert
# (im Speicher entpackt) und wie viele Bilder dekodiert werden. Grenze für GRÜN (eigene Annahme, kein echtes iPhone): Ton ≤ 160 MB, Bild-Dekodierungen ≤ 40. Vorher (Version 7): 322 MB Ton + 264 Bilder (1,7 GB).
import asyncio, sys, json
from playwright.async_api import async_playwright
PORT = sys.argv[1] if len(sys.argv) > 1 else '8765'; SEK = int(sys.argv[2]) if len(sys.argv) > 2 else 25
JS = """(()=>{window.__IP={ton:0,tonN:0,bild:0,bildPx:0};
const od=BaseAudioContext.prototype.decodeAudioData; BaseAudioContext.prototype.decodeAudioData=function(b,ok,f){ const p=od.call(this,b,buf=>{ if(buf){__IP.ton+=buf.length*buf.numberOfChannels*4;__IP.tonN++;} ok&&ok(buf); },f); return p; };
const oi=HTMLImageElement.prototype.decode; HTMLImageElement.prototype.decode=function(){ const im=this; return oi.call(this).then(r=>{__IP.bild++;__IP.bildPx+=im.naturalWidth*im.naturalHeight*4;return r;}); };})();"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--autoplay-policy=no-user-gesture-required'])
        dev = dict(p.devices['iPhone 13']); dev['viewport'] = {'width': 844, 'height': 390}
        ctx = await b.new_context(**dev); await ctx.add_init_script(JS)
        pg = await ctx.new_page(); await pg.goto(f'http://localhost:{PORT}/index.html'); await pg.wait_for_timeout(800)
        await pg.mouse.click(420, 195); await pg.wait_for_timeout(400)
        await pg.evaluate("(document.querySelector('#z-menue .spielen')||{click(){}}).click()")
        await pg.wait_for_timeout(SEK * 1000)
        r = await pg.evaluate("__IP")
        ok = r["ton"] <= 160e6 and r['bild'] <= 40
        print(json.dumps({'ton_MB': round(r['ton'] / 1e6, 1), 'ton_dateien': r['tonN'], 'bilder_dekodiert': r['bild'], 'bild_MB': round(r['bildPx'] / 1e6, 1), 'ergebnis': 'GRÜN' if ok else 'ROT'}, ensure_ascii=False))
        await b.close()
asyncio.run(main())
