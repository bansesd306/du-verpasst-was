"""APP (26.12.): Probe-App wie auf Philips Handy. Server mit /du-verpasst-was/ und /dvw-probe/ auf einer Adresse, Umschalter /_/v1 /_/v2 /_/haengt /_/normal (t_app_server.py).

  python3 t_app.py PORT start|update|offline|seite
start: ein Tipp, gleich der Anfangsscreen, kein Vollbild-Aufruf, Spielstand der Abgabe unberührt · update: Kaltstart, aus dem Hintergrund, mitten in der Szene, geändertes Bild · offline: ohne Netz, hängendes Netz · seite: installierbar?"""
import hashlib, json, sys, tempfile, time, urllib.request
from playwright.sync_api import sync_playwright
PORT, WAS = sys.argv[1], sys.argv[2]; B = f'http://localhost:{PORT}'; UA = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Mobile Safari/537.36'
VOR = '''Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false});window.VB=0;const rf=Element.prototype.requestFullscreen;Element.prototype.requestFullscreen=function(...a){window.VB++;return rf.apply(this,a)};'''
APP = '''const mm=window.matchMedia;window.matchMedia=q=>/display-mode: *fullscreen/.test(q)&&location.pathname.startsWith('/dvw-probe/')?{matches:true,addEventListener(){},removeEventListener(){}}:mm.call(window,q);'''
def schalte(w): urllib.request.urlopen(f'{B}/_/{w}').read()
gut = []
def pruefe(n, ok, mehr=''): gut.append(ok); print(('ok   ' if ok else 'FALSCH ') + n + (f'  ({mehr})' if mehr != '' else ''), flush=True)
nummer = lambda s: s.evaluate("document.querySelector('#appfassung').dataset.n")
steht = "(()=>{const z=document.querySelector('#zimmer');return z.classList.contains('an')&&getComputedStyle(document.querySelector('#vorspann')).display==='none'})()"
def im_hintergrund(s):   # wie Android: App weg, später wieder da
    s.evaluate("()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))}"); s.wait_for_timeout(400)
    s.evaluate("()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))}")
with sync_playwright() as p:
    c = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/opt/pw-browsers/chromium', args=['--no-sandbox', '--mute-audio'], viewport={'width': 833, 'height': 385}, has_touch=True, is_mobile=True, user_agent=UA)
    c.add_init_script(VOR + ('' if WAS == 'seite' else APP)); s = c.new_page(); fehler = []; s.set_default_navigation_timeout(25000); LAD = []; s.on('request', lambda r: LAD.append(time.time()) if r.is_navigation_request() and 'dvw-probe' in r.url else None); s.on('pageerror', lambda e: fehler.append(str(e)[:160])); schalte('normal'); schalte('v1'); L = B + '/dvw-probe/'
    if WAS == 'start':
        s.goto(B + '/du-verpasst-was/'); s.wait_for_timeout(1500); s.evaluate("localStorage.setItem('duverpasstwas_test','abgabe')"); s.evaluate("(()=>{for(const k of ['fomo_meldungen'])localStorage.setItem(k,'[]')})()")
        roh = "JSON.stringify(Object.keys(localStorage).filter(k=>!k.startsWith('probe:')).sort().map(k=>[k,Storage.prototype.__lookupGetter__?localStorage[k]:'']))"; vorher = s.evaluate(roh)
        t = time.time(); s.goto(L); s.wait_for_function(steht, timeout=15000); pruefe('ein Tipp, gleich der Anfangsscreen', True, f'{time.time() - t:.1f} s bis zum Bild')
        s.wait_for_timeout(800); s.touchscreen.tap(300, 300); s.wait_for_timeout(1500); s.evaluate("document.querySelector('#zimmer [data-t=\"Spielen\"]').click()"); s.wait_for_timeout(9000); s.touchscreen.tap(300, 200); s.wait_for_timeout(3000)
        pruefe('Spiel läuft', s.evaluate("!document.querySelector('#zimmer').classList.contains('an')||document.querySelector('#zimmer').classList.contains('weg')"))
        pruefe('kein zweites Vollbild angefordert, Knopf weg', s.evaluate("VB===0&&getComputedStyle(document.querySelector('#vollbildknopf')).display==='none'"))
        eigene = s.evaluate("Object.keys(localStorage).filter(k=>k.startsWith('probe:'))"); pruefe('eigener Speicher', len(eigene) > 0, ', '.join(eigene)); pruefe('Speicher der Abgabe unverändert', s.evaluate(roh) == vorher, vorher[:120])
    if WAS == 'update':
        bild = "fetch('img/B05.webp').then(r=>r.arrayBuffer()).then(b=>b.byteLength)"
        s.goto(L); s.wait_for_function(steht); s.wait_for_timeout(5000); n1, b1 = nummer(s), s.evaluate(bild); print('     vorher', n1, b1)
        schalte('v2'); s.goto('about:blank'); LAD.clear(); s.goto(L); s.wait_for_function(steht); b2 = s.evaluate(bild); s.wait_for_timeout(5000); n2 = nummer(s); pruefe('ohne zweites Laden', len(LAD) == 1, len(LAD)); pruefe('Kaltstart holt die neue Fassung', n1 != n2, n2); pruefe('auch das geänderte Bild', b1 != b2, b2)
        schalte('v1'); LAD.clear(); im_hintergrund(s); s.wait_for_timeout(6000); pruefe('aus dem Hintergrund, im Menü: lädt genau einmal neu, auch das Bild', nummer(s) == n1 and s.evaluate(bild) == b1 and len(LAD) == 1, len(LAD))
        s.touchscreen.tap(300, 300); s.wait_for_timeout(1200); s.evaluate("document.querySelector('#zimmer [data-t=\"Spielen\"]').click()"); s.wait_for_timeout(9500); s.evaluate("window.MERK=1"); schalte('v2'); im_hintergrund(s); s.wait_for_timeout(1500)
        pruefe('mitten in der Szene: kein Neuladen, nur ein Hinweis', s.evaluate("window.MERK===1&&document.querySelector('#appneu').classList.contains('an')"))
        s.evaluate("Rahmen.start(false)"); LAD.clear(); s.wait_for_timeout(6000); pruefe('zurück im Menü: neue Fassung, auch das Bild', s.evaluate("window.MERK!==1") and nummer(s) == n2 and s.evaluate(bild) == b2 and len(LAD) == 1, len(LAD))
        pruefe('Merkzettel aufgeräumt', not s.evaluate("caches.open('dvw-offline').then(c=>c.match('~neu')).then(x=>!!x)"))
    if WAS == 'offline':
        s.goto(L); s.wait_for_function(steht); s.wait_for_timeout(9000); n1 = nummer(s)
        c.set_offline(True); s.goto('about:blank'); t = time.time(); s.goto(L); s.wait_for_function(steht); pruefe('ohne Netz: startet', time.time() - t < 3, f'{time.time() - t:.1f} s'); c.set_offline(False)
        schalte('kaputt'); s.goto('about:blank'); s.goto(L); s.wait_for_function(steht); s.wait_for_timeout(1500); pruefe('GitHub gestört (503): gespeicherte Fassung', nummer(s) == n1); schalte('normal')
        schalte('haengt'); s.goto('about:blank'); t = time.time(); s.goto(L, timeout=20000); s.wait_for_function(steht); d = time.time() - t; pruefe('hängendes Netz: gespeicherte Fassung', 3 < d < 7, f'{d:.1f} s'); schalte('normal')
    if WAS == 'seite':
        s.set_viewport_size({'width': 385, 'height': 833}); s.goto(L); s.wait_for_timeout(2500); d = c.new_cdp_session(s); f = d.send('Page.getInstallabilityErrors')['installabilityErrors']; pruefe('Chrome hält sie für installierbar', not f, json.dumps(f)[:300])
        m = d.send('Page.getAppManifest'); pruefe('Manifest ohne Fehler', not m['errors'], json.loads(m['data'])['short_name']); s.screenshot(path='/tmp/app/seite1.png'); s.evaluate("dispatchEvent(Object.assign(new Event('beforeinstallprompt'),{prompt(){window.GEFRAGT=1},userChoice:Promise.resolve({outcome:'accepted'})}))"); s.wait_for_timeout(200); s.screenshot(path='/tmp/app/seite2.png')
        s.touchscreen.tap(*[s.locator('.ap-los').bounding_box()[k] + 20 for k in ('x', 'y')]); s.wait_for_timeout(300); pruefe('Knopf fragt nach dem Installieren, ohne Vollbild', s.evaluate('window.GEFRAGT===1&&VB===0')); s.evaluate("dispatchEvent(new Event('appinstalled'))"); s.wait_for_timeout(200); s.screenshot(path='/tmp/app/seite3.png')
    pruefe('keine Fehler im Spiel', not fehler, fehler[:3] or ''); c.close(); schalte('v1')
sys.exit(0 if all(gut) else 1)
