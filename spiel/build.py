import pathlib
import rahmen_build
import ohne_notizen
H = pathlib.Path(__file__).parent
import os
D = H / os.environ.get('DIST', 'dist')   # DIST=anderer Ordner: daneben bauen, solange ein Test noch auf dist läuft
if not D.exists():   # neuer Ordner: Bilder, Ton, Videos und Schriften aus dist nur verlinken
    D.mkdir(parents=True)
    for o in ('img', 'ton', 'vid', 'fonts', 'app'): (D / o).symlink_to((H / 'dist' / o).resolve())
SEITE = 'https://bansesd306.github.io/du-verpasst-was/'   # öffentliche Adresse (Vorschaubild beim Teilen braucht sie vollständig)
NOTIZEN = os.environ.get('NOTIZEN') != 'aus'   # NOTIZEN=aus: ohne interne Kommentare bauen (für die öffentliche Fassung, siehe ohne_notizen.py)
# PROBE_FEST=regen,name: nur diese Vorschläge sind fest an, ohne Schalter („linkbild“ = Vorschau beim Teilen). Die öffentliche Fassung ohne Angabe: alles aus, nichts Unentschiedenes kommt mit.
import json, re
PROBE_FEST = os.environ.get('PROBE_FEST', '' if os.environ.get('ABGABE') == '1' else None)
# PROBE_FEST=empfohlen: alles mit `rat: 1` außer den neuen Szenen, wie der Knopf „Alle empfohlenen nehmen“. PROBE_FEST=alles: jeder Punkt.
if PROBE_FEST in ('empfohlen', 'alles'):
    punkte = re.findall(r"\{ k: '(\w+)',(.*?)art: '(\w+)'", (pathlib.Path(__file__).parent / 'probe.js').read_text(encoding='utf-8'))
    PROBE_FEST = ','.join(k for k, davor, art in punkte if PROBE_FEST == 'alles' or 'rat: 1' in davor and art != 'Inhalt'); print(PROBE_FEST.count(',') + 1, 'Punkte fest an')
# Jeder Punkt der Probe-Liste sagt mit los, womit man ihn ansieht (Name in VOR in probe_menue.js), oder ausdrücklich null. Fehlt das, gäbe es im Menü still keinen Knopf „Ansehen“
VOR = (H / 'probe_menue.js').read_text(encoding='utf-8')
for zeile in re.findall(r"^\s*\{ k: '.*$", (H / 'probe.js').read_text(encoding='utf-8'), re.M):
    los = re.search(r", los: (null|'(\w+)')", zeile); assert los and (los[1] == 'null' or re.search(rf"\b{los[2]}(:|\()", VOR)), 'probe.js: kein los oder keine Vorführung: ' + zeile[:60]
def r(n, *ersetzen):
    t = (H / n).read_text(encoding='utf-8')
    for alt, neu in ersetzen: assert t.count(alt) == 1, (n, alt); t = t.replace(alt, neu)   # vor dem Entfernen der Notizen: Platzhalter sind selbst Kommentare
    return t if NOTIZEN else ohne_notizen.datei(n, t)

OEFF = os.environ.get('ABGABE') == '1'
def probe_js():
    if PROBE_FEST is None: return r('probe.js')
    fest = [k for k in PROBE_FEST.split(',') if k]
    unbekannt = set(fest) - set(re.findall(r"\{ k: '(\w+)'", (H / 'probe.js').read_text(encoding='utf-8'))); assert not unbekannt, f'Kürzel gibt es nicht: {unbekannt}'
    t = r('probe.js', ('const FEST = null;', f'const FEST = {json.dumps(fest)};'))
    if OEFF: t = re.sub(r"(\n    \{ k: '\w+'), .*\},(?=\n)", r'\1 },', t)   # öffentlich: nur die Kürzel, nicht meine Begründungen an Philip
    return t
def geschichte():   # öffentlich: ohne die Vorführszenen fürs Probe-Menü (stehen am Ende, Zeilennummern bleiben)
    t = r('story.txt')
    return t[:t.index('\n== PROBE_') + 1] if OEFF else t

# PROBE offline: alle Dateien, die das Spiel nachlädt (ohne Seite, Testversion und den Offline-Teil selbst)
QUELLEN = ''.join(p.read_text(encoding='utf-8') for p in H.iterdir() if p.suffix in ('.js', '.css', '.html') and not p.name.startswith('t_')) + (H / 'build.py').read_text(encoding='utf-8')
TOT = {'B15b', 'LNA3', 'LNA4', 'LNL', 'LNN', 'LNLz', 'LNz', 'W0n'}   # alte Bilder, die nichts mehr aufruft (24.12. im Browser gegen BILDER und OVERLAYS geprüft): bleiben im Ordner, werden aber nicht mitgeladen
def spieldateien():
    # Töne und Videos nur, wenn das Spiel sie nennt; gibt es eine kleinere Fassung l_<Name> (PROBE leicht), nur die
    def noetig(f): return f.parent.name not in ('ton', 'vid') or f.name.startswith('l_') or f'{f.parent.name}/{f.name}' in QUELLEN and not f.with_name('l_' + f.name).exists()
    return sorted(f for o in ('img', 'ton', 'vid', 'fonts', 'app') for f in (D / o).rglob('*') if f.is_file() and f.stem not in TOT and noetig(f))
# PROBE englisch: Paare aus englisch.txt (Zeile in story.txt) und englisch_ui.txt (alles andere). Ohne den Punkt kommt nichts davon ins Spiel
def paare(n):
    z = (H / n).read_text(encoding='utf-8').splitlines(); return {a[2:]: b for a, b in zip(z, z[1:]) if a.startswith('= ')}
def sprache_js():
    if PROBE_FEST is not None and 'englisch' not in PROBE_FEST.split(','): return r('sprache.js')
    p, u, zeilen = paare('englisch.txt'), paare('englisch_ui.txt'), geschichte().split('\n'); da = {z.strip() for z in (H / 'story.txt').read_text(encoding='utf-8').split('\n')}
    for w in [a for a in p if a not in da][:20]: print('ACHTUNG: englisch.txt, die deutsche Zeile gibt es nicht mehr:', w[:90])
    kurz = lambda d: json.dumps(d, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    # +1: im gebauten Skript steht vor der ersten Zeile ein Umbruch
    return r('sprache.js', ('/*EN_ZEILEN*/{}', kurz({i + 1: p[z.strip()] for i, z in enumerate(zeilen) if z.strip() in p})), ('/*EN_UI*/{}', kurz(u)))
rahmen_html = rahmen_build.html(r('rahmen.html'))
buehne = f'''<div id="rahmen"><div id="buehne">
  <div id="kamera"><div id="welt"></div><div id="fenster" class="ov"></div><div id="handylicht" class="ov"><div class="g"></div><div class="raum"></div></div><div id="autolicht" class="ov"><i></i></div><canvas id="partikel" class="ov"></canvas></div>
  <div id="traumrand" class="ov"></div><div id="traumglow" class="ov"></div>
  <div id="licht" class="ov"><div class="l l1"></div><div class="l l2"></div><div class="l l3"></div></div>
  <div id="blitz" class="ov"></div><div id="weiss" class="ov"></div><div id="strobo" class="ov"></div><div id="lichtshow" class="ov"><i></i><i></i><i></i><i></i></div><div id="vignette" class="ov"></div><div id="koernung" class="ov"></div><div id="rufe" class="ov"></div>
  <div id="zettel"></div><div id="klausur"><img class="kl-s s0" src="img/kl0.webp" alt=""><img class="kl-s s1" src="img/kl1.webp" alt=""><img class="kl-s s2" src="img/kl2.webp" alt=""><img class="kl-s s3" src="img/kl3.webp" alt=""><img class="kl-s s4" src="img/kl4.webp" alt=""></div><div id="karteikarten"></div><div id="lernplan"><h3>Sonntag</h3><ul><li>Schuldrecht AT</li><li>BGB AT</li><li>Deliktsrecht</li><li>Bereicherungsrecht</li><li>Fälle 1–5</li></ul></div><div id="schema"><h3>§ 823 I BGB</h3><ol><li>Rechtsgut verletzt</li><li>Handlung</li><li>Kausalität</li><li>Rechtswidrigkeit</li><li>Verschulden</li></ol><div class="th">tippen</div></div><div id="tasche"><b>23</b></div>
  <div id="schwarz" class="ov an"></div><div id="grossuhr"></div><div id="analoguhr"><svg viewBox="0 0 400 400"><circle cx="200" cy="200" r="190" fill="rgba(255,255,255,.03)" stroke="#e8e8e8" stroke-width="5"/><line x1="200" y1="22" x2="200" y2="48" transform="rotate(0 200 200)" stroke="#ddd" stroke-width="6" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(6 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(12 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(18 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(24 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="22" x2="200" y2="48" transform="rotate(30 200 200)" stroke="#ddd" stroke-width="6" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(36 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(42 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(48 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(54 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="22" x2="200" y2="48" transform="rotate(60 200 200)" stroke="#ddd" stroke-width="6" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(66 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(72 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(78 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(84 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="22" x2="200" y2="48" transform="rotate(90 200 200)" stroke="#ddd" stroke-width="6" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(96 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(102 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(108 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(114 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="22" x2="200" y2="48" transform="rotate(120 200 200)" stroke="#ddd" stroke-width="6" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(126 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(132 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(138 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(144 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="22" x2="200" y2="48" transform="rotate(150 200 200)" stroke="#ddd" stroke-width="6" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(156 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(162 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(168 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(174 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="22" x2="200" y2="48" transform="rotate(180 200 200)" stroke="#ddd" stroke-width="6" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(186 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(192 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(198 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(204 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="22" x2="200" y2="48" transform="rotate(210 200 200)" stroke="#ddd" stroke-width="6" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(216 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(222 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(228 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(234 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="22" x2="200" y2="48" transform="rotate(240 200 200)" stroke="#ddd" stroke-width="6" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(246 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(252 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(258 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(264 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="22" x2="200" y2="48" transform="rotate(270 200 200)" stroke="#ddd" stroke-width="6" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(276 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(282 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(288 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(294 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="22" x2="200" y2="48" transform="rotate(300 200 200)" stroke="#ddd" stroke-width="6" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(306 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(312 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(318 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(324 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="22" x2="200" y2="48" transform="rotate(330 200 200)" stroke="#ddd" stroke-width="6" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(336 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(342 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(348 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><line x1="200" y1="30" x2="200" y2="48" transform="rotate(354 200 200)" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><g class="zg zh"><line x1="200" y1="200" x2="200" y2="105" stroke="#fff" stroke-width="12" stroke-linecap="round"/></g><g class="zg zm"><line x1="200" y1="215" x2="200" y2="52" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g><circle cx="200" cy="200" r="10" fill="#fff"/></svg><div class="ad"></div></div>
  <div id="banner"></div><div id="anrufmini"></div>
  <div id="sogrand" class="ov"></div>
  <div id="handy"></div>
  <div id="tunnel" class="ov"></div>
  <div id="lider" class="ov"><div id="lider-o"></div><div id="lider-u"></div></div>
  <div id="titel"><span></span></div>
  <div id="wahl"></div>
  <div id="rueckbild"></div><div id="rueckbox"><div class="rmark">◀ Rückblick · tippen = weiter</div><div class="rn"></div><div class="rt"></div></div>
  <div id="textbox"><div id="name"></div><div id="text"></div><div id="weiter" aria-hidden="true"></div><div id="sperre"><i></i></div></div>
  <div id="topbar"><button id="zurueckknopf" title="Zurück" aria-label="Zurück"><svg viewBox="0 0 24 24"><path d="M11.5 6.5 5.5 12l6 5.5zM19 6.5 13 12l6 5.5z"/></svg></button><button id="verlaufknopf" title="Verlauf" aria-label="Verlauf"><svg viewBox="0 0 24 24"><path d="M5 7h14M5 12h14M5 17h9"/></svg></button><button id="handyknopf" class="aus" title="Aufs Handy schauen" aria-label="Aufs Handy schauen"><svg viewBox="0 0 24 24"><rect x="6.5" y="2.5" width="11" height="19" rx="2.6"/><path d="M10.5 18.5h3"/></svg><b class="zahl"></b></button><button id="spulknopf" title="Gelesenes vorspulen" aria-label="Gelesenes vorspulen"><svg viewBox="0 0 24 24"><path d="M4.5 6.5 11 12l-6.500 5.500zM12.500 6.500 19 12l-6.500 5.500z"/></svg></button><div id="uhr"></div><button id="dbgknopf">🐞</button></div>
  <div id="karte"><div class="k-hg"></div><div class="k-inhalt"><div class="k-tag"></div><div class="k-uhr"></div><div class="k-noch"></div></div></div>
  <div id="spulzeichen"><svg viewBox="0 0 24 24"><path d="M4.5 6.5 11 12l-6.5 5.5zM12.5 6.5 19 12l-6.5 5.5z"/></svg><span>Kennst du schon. Tippen hält an.</span></div>
  <div id="toast"></div>
  <div id="debug"></div>
  {rahmen_html}
  <div id="stoppuhr" class="schirm"><h2>Stoppuhr (Testmodus)</h2><div class="inhalt"></div><button>Weiter</button></div>
  <div id="verlauf" class="schirm"></div>
  <div id="geraeusche" aria-hidden="true"></div>
  <div id="lesen" role="dialog" aria-modal="true" aria-labelledby="le-h"></div>
</div></div>
<button id="vollbildknopf" type="button" title="Vollbild" aria-label="Vollbild"><svg viewBox="0 0 24 24" class="auf"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg><svg viewBox="0 0 24 24" class="zu"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg></button>
<div id="drehen"><div class="ic">📱</div><div class="dr-a">Bitte drehen – das Spiel läuft im Querformat.</div><div class="dr-b">Handy weg. Dreh wieder quer.</div></div>
<div id="vorspann"><div class="vs-in">
  <section class="vs-s1">
   <h2>Kurz vorweg</h2>
   <ul>
    <li><i>📱</i><span>Am besten am Handy spielen, im Querformat.</span></li>
    <li><i>🔊</i><span>Ton an, am besten mit Kopfhörern.</span></li>
    <li><i>📳</i><span>Vibration an.</span></li>
    <li class="vs-blitz"><i>⚡</i><span>Eine Partyszene enthält Lichtblitze.</span></li>
    <li><i>☀️</i><span>Helle Ansicht: Dunkelmodus und „dunkle Website-Ansicht“ im Browser ausschalten.</span></li>
    <li><i>🔁</i><span>Mindestens zweimal spielen: mehr Wege, mehr Enden, und das Erklärvideo ergibt mehr Sinn.</span></li>
   </ul>
   <p class="vs-neben">Nicht zwischendurch neu laden – dein Spielstand bleibt auf diesem Gerät.</p>
   <button type="button" class="vs-ok">Verstanden</button>
  </section>
  <section class="vs-s2">
   <h2 class="vs-titel2">Bitte kurz warten</h2>
   <p class="vs-sub">Bilder und Töne werden geladen …</p>
   <div class="vs-leiste"><div class="vs-fuell"></div></div>
   <div class="vs-prozent">0 %</div>
   <button type="button" class="vs-los">Los</button>
   <button type="button" class="vs-spaeter">Trotzdem schon starten</button>
   <p class="vs-kontakt">Läuft das Spiel auf deinem Gerät nicht richtig? Schreib mir kurz, dann behebe ich das.</p>
  </section>
</div></div>
'''

# Manche Ideen zeigen sich nur mit einer anderen zusammen: beim festen Einbauen darauf hinweisen
for k, mit in re.findall(r"\{ k: '(\w+)', mit: '(\w+)'", r('probe.js')):
    if PROBE_FEST is not None and k in PROBE_FEST.split(',') and mit not in PROBE_FEST.split(','): print(f'ACHTUNG: „{k}“ ist ohne „{mit}“ nicht zu sehen')
# PROBE linkbild (ohne Schalter): Vorschau beim Teilen und Symbol im Browser-Tab
LINKBILD = '' if PROBE_FEST is not None and 'linkbild' not in PROBE_FEST.split(',') else f'''<link rel="icon" href="app/icon-192.png">
<!-- PROBE linkbild: was WhatsApp und andere beim Teilen des Links zeigen (Bild: proc/v104_linkbild.py) -->
<meta property="og:type" content="website"><meta property="og:locale" content="de_DE"><meta property="og:url" content="{SEITE}">
<meta property="og:title" content="Du verpasst was."><meta property="og:description" content="Montag ist die Klausur. Heute ist die Party. Eine Geschichte zum Selberspielen, etwa 30 Minuten."><meta name="description" content="Montag ist die Klausur. Heute ist die Party. Eine Geschichte zum Selberspielen, etwa 30 Minuten.">
<meta property="og:image" content="{SEITE}app/vorschau.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
'''
html = f'''<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="color-scheme" content="only light">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">
<title>Du verpasst was.</title>
{LINKBILD}<style>
{r('style.css')}
{r('phone.css')}
{rahmen_build.css(r('rahmen_src.css'))}
{r('vorspann.css')}
{r('probe.css')}
</style>
</head>
<body>
<div id="erst"><b>Du verpasst was.</b></div>

<!-- =====================================================================
     1) STORY-SKRIPT  (Text und Wege – hier wird geschrieben)
     ===================================================================== -->
<script type="text/plain" id="story">
{geschichte()}
</script>

<!-- =====================================================================
     2) BILDER UND TÖNE  (Code → Datei)
     ===================================================================== -->
<script>
{r('bilder.js')}
</script>

<!-- =====================================================================
     3) TECHNIK  (muss für Text- und Bildänderungen nicht angefasst werden)
     ===================================================================== -->
{buehne}
<script>
{probe_js()}
{sprache_js()}
</script>
<script>
{r('lesen.js')}
{r('aufhoeren.js')}
{r('zeitraffer.js')}
{r('platz.js')}
</script>
<script>
{r('audio.js')}
</script>
<script>
{r('vorspann.js')}
</script>
<script>
{r('serie.js')}
{r('balken.js')}
{r('phone.js')}
</script>
<script>
{r('offline.js', ('/*MB*/0', str(round(sum(f.stat().st_size for f in spieldateien()) / 1e6))))}
</script>
<script>
{r('storykarte.js')}
</script>
<script>
{r('fenster.js')}
</script>
<script>
{r('atem.js')}
{r('sprachi.js')}
{r('band.js')}
{r('selbst.js')}
{r('tanzen.js')}
{r('album_liste.js')}
{r('album.js')}
{r('zimmer.js')}
{r('hinlegen.js')}
{r('kraft.js')}
{r('tuer.js')}
{r('buch.js')}
{r('saal.js')}
{r('suche.js')}
{r('volumen.js')}
{r('beide.js')}
{r('daneben.js')}
{r('spalt.js')}
{r('nachbild.js')}
{r('flur.js')}
{r('hinterdir.js')}
{r('schein.js')}
{r('nurdu.js')}
{r('endlos.js')}
{r('gehen.js')}
{r('dran.js')}
{r('chatlog.js')}
{r('ueberlauf.js')}
{r('herz.js')}
{r('bescheid.js')}
{r('strom.js')}
{r('licht.js', ('/*LICHT_FARBEN*/{}', (H / 'licht_farben.json').read_text(encoding='utf-8')))}
{r('hinein.js')}
{r('handys.js')}
{r('zugleich.js')}
{r('alle.js')}
</script>
<script>
{r('falle.js')}
</script>
<script>
{r('tuerauf.js')}
{r('tiefe.js')}
</script>
<script>
{r('bewegung.js')}
{r('glas.js')}
</script>
<script>
const BREIT_KOEPFE = {(H / 'breit_koepfe.json').read_text(encoding='utf-8')};
{r('breit.js')}
{r('hochkant.js')}
</script>
<script>
{r('hinter.js')}
</script>
<script>
{r('rahmen.js')}
</script>
<script>
{r('engine.js')}
Spiel.init();
</script>
<script>
{r('zurueck.js')}
</script>
<script>
{r('sprung.js')}
</script>
<script>
{'' if OEFF else r('probe_menue.js')}
{'' if OEFF else r('griff.js')}
</script>
<script>
{r('protokoll.js')}
</script>
</body>
</html>
'''
import os
if os.environ.get('ABGABE') == '1':   # V8.8 (G53): öffentliche Fassung ohne Stoppuhr, Sprungmenü, Protokoll
    assert 'const TESTMODUS = true;' in html; html = html.replace('const TESTMODUS = true;', 'const TESTMODUS = false;')
    for k, alt, neu in (('live', 'drachenlordofficial', 'marv.zockt.nachts'), ('abspann', '(Gemini, Perchance)', '(Gemini)')):   # übernommene Namen gleich fest einsetzen, damit der alte auch im Quelltext nicht mehr steht
        if k in PROBE_FEST.split(','): html = re.sub(r"\['" + k + r"', .*?'\],? ?", '', html, count=1).replace(alt, neu)
else:   # Test-Link (claude.ai-Artefakt): Beschreibung für die Suche in der eigenen Artefakt-Liste
    html = html.replace('<title>Du verpasst was.</title>', '<title>Du verpasst was.</title>\n<meta name="claude:search" content="Testfassung von „Du verpasst was.“, einer deutschen Visual Novel über FoMO: Freitagabend lernen oder zur Party, mit Handy-Chats, Entscheidungen, Ton und mehreren Enden. Dunkle, gemalte Szenen im Querformat, zum Durchtippen am Handy oder Laptop.">', 1)
if not NOTIZEN: html = ohne_notizen.vorlage(html)
import hashlib, json
FASSUNG = hashlib.md5(html.encode()).hexdigest()[:10]; a = '<meta charset="utf-8">\n'; assert html.count(a) == 1
html = html.replace(a, f'{a}<meta name="fassung" content="{FASSUNG}">\n')   # daran merkt sw.js, dass die Seite neuer ist als er
(D / 'index.html').write_text(html, encoding='utf-8')
# PROBE offline: Dienst mit Prüfsumme je Datei + Angaben fürs Installieren
liste = {f.relative_to(D).as_posix(): hashlib.md5(f.read_bytes()).hexdigest()[:8] for f in spieldateien()}
(D / 'sw.js').write_text(r('sw_vorlage.js', ('{/*DATEIEN*/}', json.dumps(liste, ensure_ascii=False, separators=(',', ':'))), ('/*FASSUNG*/', FASSUNG)), encoding='utf-8')
(D / 'melden.js').write_text(r('melden_vorlage.js'), encoding='utf-8')   # PROBE bescheid
(D / 'app.webmanifest').write_text(json.dumps({'name': 'Du verpasst was.', 'short_name': 'Du verpasst was', 'lang': 'de', 'start_url': './', 'scope': './', 'display': 'fullscreen', 'orientation': 'landscape', 'background_color': '#0b1121', 'theme_color': '#0b1121', 'icons': [{'src': f'app/icon-{g}.png', 'sizes': f'{g}x{g}', 'type': 'image/png', 'purpose': z} for g in (192, 512) for z in ('any', 'maskable')]}, ensure_ascii=False, indent=1), encoding='utf-8')
assert not re.search(r'\(\?<[!=]', html), 'Lookbehind im Muster: ältere iPhones (vor iOS 16.4) lesen dann das ganze Skript nicht'
for block in re.split(r'\n +switch \(', r('engine.js'))[1:]:   # ein Befehl zweimal im selben switch: der zweite läuft nie, ohne Fehlermeldung (25.12.: @flur)
    namen = re.findall(r"^ +case '([^']+)':", block, re.M); doppelt = {n for n in namen if namen.count(n) > 1}
    assert not doppelt, f'Befehl doppelt in engine.js: {doppelt}'
print('ok', len(html))
# PROBE hinter: Zitate auf den Karten müssen im Skript stehen (Textänderungen ziehen sonst nicht nach)
_zeilen = re.sub(r'\s+', ' ', ' '.join(l.strip(' ~„“') for l in r('story.txt').splitlines() if l.strip() and not re.match(r'\s*(#|@|…( !|$))', l)))
for z in re.findall(r"zitat: '„(.*?)“'", r('hinter.js')):
    if re.sub(r' … ', ' ', z) not in _zeilen and z not in r('story.txt'): print('ACHTUNG: Zitat in hinter.js steht nicht (mehr) im Skript:', z)
