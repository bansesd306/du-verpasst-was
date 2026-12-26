# Einstellungen prüfen (Probe einstellungen): Wirkt jeder Schalter wirklich, bleibt er nach dem Neuladen, und ist ohne den Probe-Punkt alles wie vorher?
#   python3 t_einst.py [PORT] [app]     (gegen den laufenden Server auf dist/, mit „app“ gegen den Ordner aus app_bauen.py: dort heißen die Einträge im Speicher anders)
import sys, json
from playwright.sync_api import sync_playwright
APP = 'app' in sys.argv; Z = [x for x in sys.argv[1:] if x.isdigit()]; PORT = Z[0] if Z else '8820'; schlecht = []
UA = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Mobile Safari/537.36'
VOR = r'''(()=>{window.VIB=[];Navigator.prototype.vibrate=function(m){VIB.push(m);return true};window.LAUT={};
 const alt=AudioNode.prototype.connect;AudioNode.prototype.connect=function(z,...r){try{if(z instanceof AudioDestinationNode&&!window.MESS){window.MESS=1;const c=this.context,a=c.createAnalyser();a.fftSize=2048;alt.call(this,a);window.PEGEL=()=>{const d=new Float32Array(2048);a.getFloatTimeDomainData(d);return Math.sqrt(d.reduce((x,y)=>x+y*y,0)/2048)}}}catch(e){}return alt.call(this,z,...r)}})()'''
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--no-sandbox', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
    c = b.new_context(viewport={'width': 832, 'height': 384}, has_touch=True, is_mobile=True, user_agent=UA); c.add_init_script(VOR)
    if APP: c.add_init_script("(()=>{const m=window.matchMedia;window.matchMedia=q=>/display-mode: fullscreen/.test(q)?{matches:true,media:q,addEventListener(){},addListener(){},removeEventListener(){}}:m.call(window,q)})()")
    s = c.new_page(); f = []; s.on('pageerror', lambda e: f.append(str(e)[:200]))
    def ok(name, gut, mehr=''):
        print(('ok   ' if gut else 'FALSCH ') + name + (f'  ({mehr})' if mehr != '' else ''), flush=True)
        if not gut: schlecht.append(name)
    def auf(probe='an'): s.goto(f'http://localhost:{PORT}/index.html?vorspann=aus&probe={probe}'); s.wait_for_timeout(900); s.mouse.click(300, 370); s.wait_for_timeout(300)
    def stell(k, w):
        s.evaluate("Lesen.oeffnen()"); s.wait_for_timeout(120); r = s.evaluate(f"(()=>{{const z=document.querySelector('#lesen [data-f={k}]');return z.hidden?[...document.querySelectorAll('.le-reiter button')].findIndex(b=>(b.click(),!z.hidden)):-1}})()")
        s.tap(f'#lesen [data-f="{k}"] [data-w="{w}"]'); s.wait_for_timeout(150); s.tap('#lesen .le-zu'); s.wait_for_timeout(150)
    def pegel(ms=1500):
        return s.evaluate("ms=>new Promise(r=>{let m=0,n=0;const t=performance.now();(function los(){m+=PEGEL();n++;performance.now()-t>ms?r(m/n):setTimeout(los,40)})()})", ms)
    auf()
    # Musik und Geräusche: Pegel am Ausgang messen
    s.evaluate("Ton.musik('party')"); s.wait_for_timeout(2000); n = pegel(5000); stell('musik', 'leise'); s.wait_for_timeout(1200); l = pegel(5000); stell('musik', 'aus'); s.wait_for_timeout(700); a = pegel()
    ok('Musik leise und aus', n > .004 and .2 * n < l < .65 * n and a < .02 * n, f'normal {n:.4f}, leise {l:.4f}, aus {a:.5f}'); s.evaluate("Ton.stille()"); s.wait_for_timeout(2500)
    def ton(): s.evaluate("Ton.spiele('johlen')"); s.wait_for_timeout(250); w = pegel(900); s.wait_for_timeout(3500); return w
    ton(); n = ton(); stell('geraeusche', 'leise'); s.wait_for_timeout(1500); l = ton(); stell('geraeusche', 'aus'); s.wait_for_timeout(1500); a = ton()
    ok('Geräusche leise und aus', n > .002 and .2 * n < l < .65 * n and a < .02 * n, f'normal {n:.4f}, leise {l:.4f}, aus {a:.5f}')
    s.evaluate("Ton.musik('party')"); stell('musik', 'normal'); s.wait_for_timeout(4000); ok('Musik spielt auch, wenn Geräusche aus sind', pegel() > .004); s.evaluate("Ton.stille()")
    # Vibration
    s.evaluate("VIB.length=0;navigator.vibrate(30)"); x = s.evaluate("VIB.length"); stell('vibration', 'aus'); s.evaluate("VIB.length=0;navigator.vibrate(30)"); y = s.evaluate("VIB.length"); ok('Vibration aus', x == 1 and y == 0, f'{x} / {y}')
    # nach dem Neuladen noch da
    auf(); w = s.evaluate("JSON.parse(localStorage.getItem('duverpasstwas_lesen'))"); s.evaluate("VIB.length=0;navigator.vibrate(30)"); ok('Bleibt nach dem Neuladen', w['geraeusche'] == 'aus' and w['vibration'] == 'aus' and s.evaluate("VIB.length") == 0)
    s.evaluate("Ton.spiele('johlen')"); s.wait_for_timeout(250); ok('Geräusche aus auch nach dem Neuladen', pegel(900) < .0005)
    # Bild wackelt nicht
    s.evaluate("document.querySelector('#kamera').classList.add('wackeln')"); x = s.evaluate("getComputedStyle(document.querySelector('#kamera')).animationName"); stell('wackeln', 'aus'); y = s.evaluate("getComputedStyle(document.querySelector('#kamera')).animationName"); s.evaluate("document.querySelector('#kamera').classList.remove('wackeln')"); ok('Bild wackelt nicht', x != 'none' and y == 'none', f'{x} / {y}')
    # von selbst weiter: ohne einen einzigen Tipp bis zur ersten Entscheidung
    def lauf(sek, ab='K1'):
        s.evaluate(f"Spiel._debug.neustart('{ab}',V=>Object.assign(V,{{uhr:1290,uhr_zeigen:true,typ:'zuhause',weg:'A'}}),true)"); s.wait_for_timeout(300); nr = set(); t = 0; wahl = False
        while t < sek and not wahl: s.wait_for_timeout(250); t += .25; nr.add(s.evaluate("Spiel._debug.aktuell?Spiel._debug.aktuell.nr:-1")); wahl = s.evaluate("!!document.querySelector('#wahl button')")
        return len(nr), wahl, t
    n0 = lauf(20); stell('weiter', 'selbst'); n1 = lauf(20); ok('Von selbst weiter', n1[0] > 2 * n0[0], f'antippen: {n0[0]} Zeilen in 20 s, von selbst: {n1[0]} Zeilen'); n1 = lauf(30, 'L3'); ok('… bis zur Entscheidung', n1[1], f'Antworten nach {n1[2]:.0f} s')
    s.wait_for_timeout(4000); ok('Die Entscheidung bleibt beim Spieler', s.evaluate("!!document.querySelector('#wahl button')"))
    # Fortschritt löschen: erst fragen, dann ist alles weg, Einstellungen bleiben
    s.evaluate("Platz.auto()"); s.wait_for_timeout(200); vorher = s.evaluate("Object.keys(localStorage).filter(k=>/duverpasstwas_(v1$|halt_|platz_)/.test(k))"); auf(); s.wait_for_timeout(1800); WEITER = "getComputedStyle(document.querySelector('#z-menue .weiter')).display!=='none'"; da = s.evaluate(WEITER); s.evaluate("Lesen.oeffnen()"); s.wait_for_timeout(200)
    s.tap('.le-leeren'); s.wait_for_timeout(200); n = s.evaluate("Object.keys(localStorage).filter(k=>/platz_|halt_/.test(k)).length"); s.tap('.le-leeren'); s.wait_for_timeout(1800); rest = s.evaluate("Object.keys(localStorage).filter(k=>/duverpasstwas_(halt_|platz_)/.test(k))")
    ok('Fortschritt löschen fragt erst und löscht dann', bool(vorher) and n > 0 and not rest, f'vorher {vorher}, danach {rest}'); ok('Einstellungen bleiben dabei', s.evaluate("JSON.parse(localStorage.getItem('duverpasstwas_lesen')).weiter") == 'selbst')
    s.mouse.click(300, 370); s.wait_for_timeout(2200); ok('„Weiter“ stand im Menü und ist danach weg', da and not s.evaluate(WEITER), f'vorher {da}')
    # ohne den Probe-Punkt gilt nichts davon
    auf('lesen'); s.evaluate("VIB.length=0;navigator.vibrate(30)"); ok('Ohne den Punkt „einstellungen“ gelten nur die alten Fragen', s.evaluate("VIB.length") == 1 and not s.evaluate("Lesen.selbst()") and s.evaluate("Lesen.titel()") == 'Lesen und Hören' and not s.evaluate("document.documentElement.classList.contains('l-still')"))
    s.evaluate("Lesen.oeffnen()"); s.wait_for_timeout(200); ok('… und das alte Fenster', s.evaluate("[...document.querySelectorAll('#lesen .le-z')].filter(z=>z.offsetParent).length") == 4 and not s.evaluate("!!document.querySelector('.le-reiter').offsetParent"))
    print('Fehler:', f); print('alles ok' if not schlecht and not f else f'{len(schlecht)} falsch'); b.close()
