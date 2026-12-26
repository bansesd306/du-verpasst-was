"""Probe-App bei schlechtem Netz und beim Wechsel der Fassung (26.12.). Ergänzt t_app.py um die Fälle, die im Zug oder kurz nach dem Hochladen vorkommen.

  python3 t_app_netz.py ALT NEU [--port 8841] [--nur wechsel,halb,…]     ALT, NEU = zwei mit app_bauen.py gebaute Ordner (ALT gern der Klon der veröffentlichten App)

wechsel   Kaltstart mit alter App auf dem Gerät: sofort die neue Seite, jedes Bild gibt es, genau eine Seite geladen, danach auch ohne Netz spielbar
alterdienst  GitHub liefert noch die alte sw.js zur neuen Seite
altseite  fassung.json ist neu, die Seite noch alt (halb fertig hochgeladen): keine Schleife
haengt    Server antwortet gar nicht · halb_steht: Seite bricht mittendrin ab und nichts kommt mehr · halb_weg: Verbindung reißt mitten in der Seite ab
langsam   60 KB/s · bildweg: jedes dritte Bild kommt nicht an · erst_offline: Netz weg kurz nach dem ersten Start
"""
import argparse, hashlib, http.server, json, mimetypes, os, sys, tempfile, threading, time
from playwright.sync_api import sync_playwright
A = argparse.ArgumentParser(); A.add_argument('alt'); A.add_argument('neu'); A.add_argument('--port', type=int, default=8841); A.add_argument('--nur', default=''); A = A.parse_args()
mimetypes.add_type('image/webp', '.webp'); mimetypes.add_type('application/manifest+json', '.webmanifest'); mimetypes.add_type('font/woff2', '.woff2')
Z = {'ort': A.alt, 'art': 'normal', 'sw': None, 'seite': None}; LOG = []; ZAEHL = [0]


class H(http.server.BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def log_message(s, *a): pass
    def do_GET(s):
        u = s.path.split('?')[0]
        if not u.startswith('/dvw-probe/'): return s.aus(404, b'', 'text/plain', {})
        n = u[len('/dvw-probe/'):] or 'index.html'; ort = Z['ort']; art = Z['art']
        if n == 'sw.js' and Z['sw']: ort = Z['sw']
        if n == 'index.html' and Z['seite']: ort = Z['seite']
        p = os.path.join(ort, n); LOG.append((round(time.time(), 2), n, s.path.split('?')[1] if '?' in s.path else '')); seite = n in ('index.html', 'fassung.json')
        if art == 'haengt' and seite: time.sleep(25); return
        if art == 'bildweg' and n.startswith('img/'):
            ZAEHL[0] += 1
            if ZAEHL[0] % 3 == 0: s.close_connection = True; s.connection.close(); return
        if not os.path.isfile(p): return s.aus(404, b'', 'text/plain', {})
        b = open(p, 'rb').read(); e = '"' + hashlib.md5(b).hexdigest() + '"'
        if s.headers.get('If-None-Match') == e: s.send_response(304); s.send_header('ETag', e); s.send_header('Cache-Control', 'max-age=600'); s.end_headers(); return
        s.aus(200, b, mimetypes.guess_type(p)[0] or 'application/octet-stream', {'ETag': e, 'Cache-Control': 'max-age=600'}, art if n == 'index.html' or art == 'langsam' else '')
    def aus(s, c, b, t, h, art=''):
        try:
            s.send_response(c); s.send_header('Content-Type', t); s.send_header('Content-Length', str(len(b)))
            for k, v in h.items(): s.send_header(k, v)
            s.end_headers()
            if art in ('halb_steht', 'halb_weg'):
                s.wfile.write(b[:len(b) // 2]); s.wfile.flush()
                if art == 'halb_steht': time.sleep(25)
                s.close_connection = True; s.connection.close(); return
            if art == 'langsam':
                for i in range(0, len(b), 6000): s.wfile.write(b[i:i + 6000]); time.sleep(.1)
                return
            s.wfile.write(b)
        except Exception: pass


class S(http.server.ThreadingHTTPServer):
    daemon_threads = True; request_queue_size = 128
    def handle_error(s, *a): pass
srv = S(('127.0.0.1', A.port), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
L = f'http://localhost:{A.port}/dvw-probe/'; UA = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Mobile Safari/537.36'
APP = '''Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false});const mm=window.matchMedia;window.matchMedia=q=>/display-mode: *fullscreen/.test(q)?{matches:true,addEventListener(){},removeEventListener(){}}:mm.call(window,q);'''
num = lambda o: json.load(open(os.path.join(o, 'fassung.json')))['nummer']; NA, NN = num(A.alt), num(A.neu)
STEHT = "(()=>{const z=document.querySelector('#zimmer');return !!z&&!!document.querySelector('#appfassung')&&z.classList.contains('an')&&getComputedStyle(document.querySelector('#vorspann')).display==='none'})()"
gut = []
def pruefe(n, ok, mehr=''): gut.append((n, bool(ok))); print(('ok     ' if ok else 'FALSCH ') + n + (f'  ({mehr})' if mehr != '' else ''), flush=True)
def nummer(s):
    try: return s.evaluate("(document.querySelector('#appfassung')||{dataset:{}}).dataset.n||''")
    except Exception: return ''
def warte(s, was, sek):
    t = time.time()
    while time.time() - t < sek:
        try:
            if s.evaluate(was): return time.time() - t
        except Exception: pass
        time.sleep(.1)
    return None
# alle Bilder, die gerade im Zimmer hängen, wirklich da?
BILDER = "[...document.querySelectorAll('#zimmer img')].filter(i=>i.src&&i.complete&&!i.naturalWidth).map(i=>i.src.split('/').pop())"
def kalt(c):   # App ganz neu starten, wie vom Symbol
    for x in c.pages[1:]: x.close()
    s = c.new_page(); s.set_default_navigation_timeout(40000); s.fehler = []; s.lad = []; s.on('pageerror', lambda e: s.fehler.append(str(e)[:160])); s.on('request', lambda r: s.lad.append(time.time()) if r.is_navigation_request() else None); return s
def oeffne(s):
    try: s.goto(L, wait_until='commit', timeout=40000)
    except Exception as e: return str(e)[:120]
def lager(s): return s.evaluate("caches.open('dvw-offline').then(c=>c.keys()).then(k=>k.length)")

def fall(name, los):
    if A.nur and name not in A.nur.split(','): return
    print(f'\n== {name}', flush=True); Z.update(ort=A.alt, art='normal', sw=None, seite=None); LOG.clear()
    with sync_playwright() as p:
        c = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/opt/pw-browsers/chromium', args=['--no-sandbox', '--mute-audio'], viewport={'width': 832, 'height': 384}, has_touch=True, is_mobile=True, user_agent=UA)
        c.add_init_script(APP)
        try: los(c)
        except Exception as e: pruefe(f'{name} bis zum Ende gelaufen', False, repr(e)[:300])
        c.close()

def altda(c, sek=7):   # alte Fassung installiert und schon einmal benutzt
    s = kalt(c); oeffne(s); warte(s, STEHT, 20); s.wait_for_timeout(sek * 1000); assert nummer(s) == NA, nummer(s); return s

def wechsel(c):
    s = altda(c, 12); print('       alt im Speicher:', lager(s), 'Dateien')
    Z['ort'] = A.neu; LOG.clear(); s = kalt(c); t = time.time(); oeffne(s); warte(s, STEHT, 20); d = time.time() - t
    pruefe('Kaltstart zeigt gleich die neue Fassung', nummer(s) == NN, f'{d:.1f} s'); s.wait_for_timeout(8000)
    pruefe('nur einmal geladen', len(s.lad) == 1, len(s.lad)); pruefe('kein Bild fehlt', not s.evaluate(BILDER), s.evaluate(BILDER)); pruefe('keine Fehler', not s.fehler, s.fehler[:3])
    n = {}
    for _, d, q in LOG: n[d] = n.get(d, 0) + 1
    print('       vom Netz geholt:', len(LOG), 'Anfragen,', sum(1 for d in n if d.startswith('img/')), 'Bilder; mehrfach:', {d: k for d, k in n.items() if k > 2}); print('       im Speicher jetzt:', lager(s))
    c.set_offline(True); s = kalt(c); t = time.time(); oeffne(s); ok = warte(s, STEHT, 20); pruefe('gleich danach ohne Netz: startet', ok is not None and nummer(s) == NN, f'{time.time() - t:.1f} s'); s.wait_for_timeout(1500); pruefe('ohne Netz fehlt im Zimmer kein Bild', not s.evaluate(BILDER), s.evaluate(BILDER)); c.set_offline(False)

def alterdienst(c):
    altda(c); Z['ort'] = A.neu; Z['sw'] = A.alt; s = kalt(c); oeffne(s); warte(s, STEHT, 20); s.wait_for_timeout(7000); pruefe('neue Seite trotz alter sw.js', nummer(s) == NN); pruefe('kein Bild fehlt', not s.evaluate(BILDER), s.evaluate(BILDER)); pruefe('nur einmal geladen', len(s.lad) == 1, len(s.lad))
    Z['sw'] = None; s = kalt(c); oeffne(s); warte(s, STEHT, 20); s.wait_for_timeout(5000); pruefe('nächster Start wieder normal', nummer(s) == NN and not s.fehler and len(s.lad) == 1, s.fehler[:2])

def altseite(c):
    altda(c); Z['ort'] = A.neu; Z['seite'] = A.alt; Z['sw'] = A.alt; s = kalt(c); oeffne(s); warte(s, STEHT, 20); s.wait_for_timeout(25000); pruefe('keine Endlosschleife', len(s.lad) <= 4, f'{len(s.lad)} mal geladen, Fassung {nummer(s)}'); pruefe('Menü steht', s.evaluate(STEHT))
    Z['seite'] = Z['sw'] = None; s = kalt(c); oeffne(s); warte(s, STEHT, 20); s.wait_for_timeout(5000); pruefe('ist die Seite dann neu, kommt sie auch', nummer(s) == NN, f'{len(s.lad)} mal geladen')

def netz(art, grenze):
    def los(c):
        altda(c); Z['ort'] = A.neu; Z['art'] = art; s = kalt(c); t = time.time(); f = oeffne(s); ok = warte(s, STEHT, 45); d = time.time() - t
        pruefe(f'{art}: Menü kommt', ok is not None, f'{d:.1f} s, Fassung {nummer(s) or "keine"} {f or ""}'); pruefe(f'{art}: nach höchstens {grenze} s', ok is not None and d <= grenze, f'{d:.1f} s'); pruefe(f'{art}: keine Fehler im Spiel', not s.fehler, s.fehler[:3])
        s.wait_for_timeout(1000); s.screenshot(path=f'/tmp/app/netz_{art}.png', timeout=5000) if ok is not None else None
        Z['art'] = 'normal'; LOG.clear(); s = kalt(c); t = time.time(); f = oeffne(s); da = time.time() - t; ok = warte(s, STEHT, 20); d = time.time() - t; s.wait_for_timeout(5000)
        pruefe(f'{art}: beim nächsten Start mit gutem Netz ist alles da', nummer(s) == NN and not s.fehler, f'Seite nach {da:.1f} s, Menü nach {d:.1f} s, Fassung {nummer(s) or "keine"} {f or ""} {s.fehler[:2]} {LOG[:4]}')
    return los

def bildweg(c):
    Z['ort'] = A.neu; Z['art'] = 'bildweg'; s = kalt(c); oeffne(s); warte(s, STEHT, 30); s.wait_for_timeout(8000); fe = s.evaluate(BILDER); pruefe('Bilder, die nicht ankamen, werden noch einmal geholt', not fe, f'{len(fe)} fehlen: {fe[:6]}'); s.screenshot(path='/tmp/app/netz_bildweg.png'); pruefe('keine Fehler', not s.fehler, s.fehler[:3])

def erst_offline(c):
    Z['ort'] = A.neu; s = kalt(c); oeffne(s); warte(s, STEHT, 20); s.wait_for_timeout(4000); c.set_offline(True); n = lager(s); s = kalt(c); f = oeffne(s); ok = warte(s, STEHT, 15); pruefe('zweiter Start ohne Netz', ok is not None, f'{n} Dateien im Speicher {f or ""}'); c.set_offline(False)

fall('wechsel', wechsel); fall('alterdienst', alterdienst); fall('altseite', altseite)
fall('haengt', netz('haengt', 7)); fall('halb_steht', netz('halb_steht', 9)); fall('halb_weg', netz('halb_weg', 9)); fall('langsam', netz('langsam', 9)); fall('bildweg', bildweg); fall('erst_offline', erst_offline)
schlecht = [n for n, ok in gut if not ok]; print(f'\n{len(gut) - len(schlecht)} von {len(gut)} gut' + (', falsch: ' + ' · '.join(schlecht) if schlecht else '')); srv.shutdown(); sys.exit(1 if schlecht else 0)
