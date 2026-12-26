# Rückfall-Prüfung: prüft bei JEDER Version alle Fehler aus docs/FEHLERLISTE.md, die sich automatisch prüfen lassen.
#   python3 t_rueckfall.py [--port 8765] [--k 3] [--aus ORDNER] [WEG …]
# Voraussetzung: Server läuft (cd spiel/dist && python3 -m http.server 8765), dist ist gebaut (python3 build.py).
# Ablauf: 1) feste Regeln am Skript (story.txt, bilder.js)  2) alle Wege aus t8.py im Schnelldurchlauf, Handy-Übergänge
# trotzdem animiert, Bildschirm wie Patricks Samsung quer (833×385); der Mitschreiber t_rueckfall_rec.js meldet Verstöße.
# Ergebnis: Tabelle Fehler-Nr → GRÜN/ROT (Konsole + ORDNER/ergebnis.md + ergebnis.json).
# Neue Meldung von Patrick = neue Regel (hier: REGELN + Prüfung; im Spiel: t_rueckfall_rec.js).
import asyncio, sys, json, re, os, random, time, pathlib
from playwright.async_api import async_playwright
H = pathlib.Path(__file__).parent
args = sys.argv[1:]
def opt(n, d):
    if n in args: i = args.index(n); v = args[i + 1]; del args[i:i + 2]; return v
    return d
PORT = int(opt('--port', '8765')); K = int(opt('--k', '3')); AUS = opt('--aus', str(H.parent / 'audit' / 'rueckfall' / time.strftime('%Y%m%d_%H%M')))
SRC = pathlib.Path(opt('--src', str(H)))
UA_ANDROID = 'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36'   # GERAET=android: Sparmodus an (Ton/Bilder werden dort anders geladen, 24.12.)
# HOCH=1 (PROBE hochkant): dreht das Handy beim Spielen dauernd – bei jedem zweiten Handy in der Hand hoch, nach dem Weglegen zurück, zwischendurch mitten in der Szene
HOCH_JS = '''(()=>{const alt=window.matchMedia.bind(window),hoch={matches:false,h:[],n:0,addEventListener(t,f){this.h.push(f)},removeEventListener(){}};window.__hoch=hoch;
window.matchMedia=q=>/orientation: ?portrait/.test(q)?hoch:alt(q);const dreh=j=>{if(hoch.matches===j)return;hoch.matches=j;if(j)hoch.n++;hoch.h.forEach(f=>f({matches:j}))};
let seit=0,war=false,mal=0;setInterval(()=>{const b=document.getElementById('buehne');if(!b)return;const o=b.classList.contains('handyoffen');if(o!==war){war=o;seit=0;if(o&&(++mal%2))setTimeout(()=>dreh(true),90);}else seit++;
if(hoch.matches&&seit>3&&(!o||document.documentElement.classList.contains('hoch-blick')))dreh(false);else if(!o&&!hoch.matches&&seit===25){dreh(true);setTimeout(()=>dreh(false),700)}},100)})()'''
GERAET = {'user_agent': UA_ANDROID} if os.environ.get('GERAET') == 'android' else {}
ns = {}; exec(open(H / 't8.py').read().split('async def spiel')[0], ns); SZ = ns['SZ']; VERBOTEN = ns['VERBOTEN']; stelle = ns['stelle']
# H30: Stellen, die t8 nie spielt (dort verboten): Live-Kommentar löschen, nachts „Augen zu.“ (SN_UMDREHEN)
_z = (SRC / 'story.txt').read_text(encoding='utf-8').splitlines(); LIVE_L = next((i + 1 for i, l in enumerate(_z) if '-> S4_LIVE_LOESCHEN' in l), 890)   # 24.12.: Zeile suchen statt fest (Skript war länger geworden → Regel H30 fälschlich rot)
JONAS_L = next((i + 1 for i, l in enumerate(_z) if '-> SB_JONAS' in l), 3827)
IMMER = {'X1_live_loeschen': [('Löschen.', LIVE_L - 15, LIVE_L + 10)],   # nur beim Live-Kommentar (sonst löscht er jeden Chat-Entwurf → Endlosschleife)
         'X2_augen_zu': ['Augen zu.'], 'X3_umdrehen_hin': ['Umdrehen', 'Doch hin.'],
         'X4_selten_b': ['Handy mitnehmen.', 'Nichts tun.', ('Nachschauen.', JONAS_L - 12, JONAS_L + 13)], 'X5_selten_c': ['Eine Stunde. EINE.']}   # 28.11.: Stellen, die t8 nie besucht (PROLOG_MIT, S2_PIZZA_NEIN, SB_JONAS, A_NAGUT)
SZ['X4_selten_b'] = SZ['B3_bleiben_spaeter']; SZ['X5_selten_c'] = SZ['C2_gluecklich']; SZ['X1_live_loeschen'] = SZ['B1_bleiben_senden']; SZ['X3_umdrehen_hin'] = SZ['B4_frueh_hin']; SZ['X2_augen_zu'] = SZ['B3_bleiben_spaeter']
WEGE = args or list(SZ)
H32_ERLAUBT = set()   # Zeilen, die absichtlich mehrfach kommen (Unterprogramme, Schleifen) – nach Prüfung eintragen
W, Hh = 833, 385

REGELN = {
 'W01': 'Stumm-Menü/-Dialog der Gruppe blitzt bei keinem Chat-Öffnen auf; keine versteckte Handy-Ebene wird durch eine Animation sichtbar',
 'W02': 'Stift-Rückblende: kein Lynn-Nahbild (N38c, N38n, LP6, LP10) – im Skript und beim Spielen',
 'W03': 'Tag↔Nacht-Wechsel und Zeitsprünge (≥ 1,5 h) nie als harter Schnitt: Schwarz/Karte dazwischen oder langsame Blende',
 'W04': 'Nie dreimal Blinzeln innerhalb 1,5 s',
 'W05': 'Lenas Live-Mund wechselt höchstens alle 0,56 s (vorher 0,28 s)',
 'W06': 'Handy in der Hand → im Bild liegt es nicht noch sichtbar (Bett/Tisch)',
 'W07': 'Uhr ab 20:00 oder vor 06:00 → kein Tag-Bild',
 'W08': 'Nie dieselbe Musik doppelt, nie zwei Musikstücke länger als 3 s übereinander',
 'W09': 'Wie WhatsApp: Handy stumm → kein Meldeton; im offenen Chat kein Meldeton; am Sperrbildschirm, in der Chatliste und in anderen Apps kommt ein Meldeton',
 'W10': 'Akku Montag 06:40 ≥ 95 % (lädt über Nacht)',
 'W11': 'Sonntag 09:00 (Weg B/Afterparty): er sitzt am Schreibtisch (Bild mit tisch), nicht Blick aufs Bett',
 'W12': 'Abzeichen: jedes vergebene Abzeichen steht in der Liste und hat ein Symbol; Liste = Tabelle',
 'G01': 'Gemini-Prüfung 29.11.: kein @ton! hält das Spiel länger als 5 s an (Badtür 11 s, Gelächter 11 s); kein @bild … sehrlangsam, das vor dem nächsten Schnitt/Sprung keine 5 s stehen darf; „scroll“-Text nie auf dem Sperrbildschirm',
 'L01': 'Handy, Tablet und Safari (Sparmodus): jeder Ton, den das Skript oder der Code mit spiele() abspielt, ist höchstens 300 KB groß – größere lädt der Sparmodus nicht vor, sie bleiben dort stumm (24.12.: Treppe, Teller, Aufräumen, Straße)',
 'L06': 'Kapitelkarten: das unscharfe Bild dahinter füllt die ganze Karte, ohne Kante (25.12.: „#karte div“ begrenzte auch das Hintergrundbild auf 1400 von 2000 px, rechts blieb ein Drittel leer)',
 'L07': 'Schwarzblende: das Bild bleibt stehen, bis das Schwarz ganz da ist, auch nach „@effekt farbe“ (25.12.: dessen Übergang blieb am Bild stehen, danach war jedes @schwarz ein harter Schnitt, ab dem Balkon mit Lynn 11 von 18)',
 'L08': 'Ruck, Wackeln und Zittern sind jedes Mal zu sehen, und kein Lichtblitz kommt von selbst (25.12.: Die Klassen blieben nach der Bewegung stehen. Nach dem ersten Ruck war jedes Zittern beim Vibrieren unsichtbar, und beim Verlassen der Tanzfläche blitzte es noch einmal weiß)',
 'L09': 'Der langsame Zoom schiebt keinen Kopf oben aus dem Bild (Philip 24.12.: „keine abgeschnittenen Köpfe“; 25.12.: Er ging von der Bildmitte aus, bei rund 100 Bildern verschwanden am Ende bis 34 px Scheitel, am stärksten bei Lynn auf dem Balkon)',
 'L10': 'Kein Bild wird vergrößert, um den Bildschirm zu füllen: Es liegt genau auf der Bühne, daneben gehen nur die Ränder weiter (Philip 25.12.: „das sieht einfach so vergrößert komisch aus. Da geht viel verloren vom Bild“)',
 'L11': 'Handys mit 120 Bildern pro Sekunde: Feuerwerk, Konfetti, Regen, Staub, Fotowand und Glas rechnen nach vergangener Zeit, nicht je Bild (26.12., N44: Philips Handy zeigt 120, alles lief doppelt so schnell). Nachmessen: t_hz.py',
 'L12': 'Nach einem Schwarz ist das alte Bild nie noch einmal zu sehen, auch wenn das neue lange zum Auspacken braucht (26.12., N45: Lynn im Seminarraum blitzte bis zu 0,2 s auf)',
 'L13': 'Keine Einblendung endet an einer anderen Stelle als das Element selbst (26.12., N46: Die Lernkarte erschien eine halbe Breite zu weit rechts und sprang nach 0,5 s; Zettel und Handy in der Tasche kippten)',
 'L14': 'Eine Story öffnet sich mit fertigem Bild, nie erst schwarz (26.12., N61: „Rückblick“ und zwei Storys am Samstag waren zuerst schwarz, ebenso acht nachts hintereinander und die eigene aus dem Bad; N64: Lenas Live, die Videos im Handy, der Insta-Feed und Fotos im Chat)',
 'L15': 'Auf dem Balkon liegt kein Partylicht über dem Bild (26.12., N60: beim Blick durch die Balkontür blitzte es lila über die Stadt)',
 'L16': 'Leute hinter der Partytür (Flur, FL1/FL2) blenden auch beim ersten Mal weich ineinander (26.12., N65: sprang hart)',
 'L04': 'Jede Angabe hinter @ton wird verstanden (vol.4, lp800, ein4 …) – was die Engine nicht kennt, übergeht sie still (24.12.: „vol.4“ ohne Null davor, Herzschlag und Vögel spielten in voller Lautstärke)',
 'L05': 'Tanzfläche: in keinem Bild mit Mias Gesicht vorn läuft die dunkle Gestalt durchs Bild (⚑2 Philip 29.11.; am 25.12. auf alle Bilder erweitert, vorher nur N35f, MM, MK)',
 'L02': 'So 09:00 und 12:40 brennt keine Lampe, im Fenster ist überall Tag (⚑ Philip 29.11.: SO1a hatte Lampe an und ein Stück Nacht im Fenster)',
 'L03': 'Lern-Flow (Weg A): das Lern-Lied beginnt um 22:20 (L4) und endet erst mit dem Vibrieren um 23:40 (L5); der Partybass bleibt so lange aus (⚑ Philip 30.11.)',
 'DATEIEN': 'Jedes Bild, jeder Ton und jede Schleife im Skript existiert und hat eine Datei (T08 Treppe stumm, T23 Bügel leer)',
 'H26': 'Die Uhr läuft nie rückwärts (23:51 → 23:50)',
 'H30': 'Auch die selten gespielten Stellen laufen durch: S4_LIVE_LOESCHEN und SN_UMDREHEN werden besucht, ohne Fehler',
 'H05': 'In Gruppen-Chats bleiben die Haken grau',
 'H32': 'Kein Erzähltext zweimal auf demselben Weg (C5: nach „Umdrehen“ → „Doch hin“ kam der Laufweg doppelt)',
 'H25': 'Story-Herz ist bei jeder neuen Story wieder leer',
 'JS':  'Keine JavaScript-Fehler, kein Hänger, jeder Weg kommt bis zum Abzeichen-Bildschirm',
}

def statisch():
    st = (SRC / 'story.txt').read_text(encoding='utf-8'); bj = (SRC / 'bilder.js').read_text(encoding='utf-8')
    r = {}
    # W02: Bildfolge der Stift-Rückblende
    m = re.search(r'^== SEMINAR_FLASHBACK\n(.*?)^== ', st, re.S | re.M); blk = m.group(1) if m else ''
    codes = re.findall(r'^\s*@bild\s+(\S+)', blk, re.M)
    schlecht = [c for c in codes if c in ('N38c', 'N38n', 'LP6', 'LP10')]
    r['W02'] = (not schlecht, f'Bildfolge: {" → ".join(codes)}' + (f'  VERBOTEN: {schlecht}' if schlecht else ''))
    # W12: Abzeichen
    liste = [x.strip() for x in re.search(r'^@abzeichenliste (.*)$', st, re.M).group(1).split('|')]
    vergeben = set(re.findall(r'^\s*@abzeichen!?\s+([^|\n]+?)\s*(?:\|.*)?$', st, re.M)) | {'Leiser', 'Blaues Licht', 'Montagabend'}
    stil = set(re.findall(r"^\s*'([^']+)':\s*\[", bj[bj.index('const ABZ_STIL'):], re.M))
    fehlt_liste = sorted(vergeben - set(liste)); nie = sorted(set(liste) - vergeben); fehlt_stil = sorted(set(liste) - stil); extra_stil = sorted(stil - set(liste))
    ok = not fehlt_liste and not nie and not fehlt_stil
    r['W12'] = (ok, f'{len(liste)} in der Liste, {len(vergeben)} vergeben, {len(stil)} mit Symbol' + (f'; vergeben, aber nicht gelistet: {fehlt_liste}' if fehlt_liste else '') + (f'; gelistet, nie vergeben: {nie}' if nie else '') + (f'; ohne Symbol: {fehlt_stil}' if fehlt_stil else '') + (f'; Symbol ohne Listeneintrag: {extra_stil}' if extra_stil else ''))
    # W11: Sonntag Weg B – erstes Bild in == SB muss ein Schreibtisch-Bild sein
    m = re.search(r'^== SB\n(.*?)^== ', st, re.S | re.M); sb = m.group(1) if m else ''
    b1 = (re.findall(r'^\s*@bild\s+(\S+)', sb, re.M) or ['?'])[0]
    tisch = bool(re.search(r'^\s*' + re.escape(b1) + r':\s*\{[^\n]*tisch:\s*true', bj, re.M))
    r['W11'] = (tisch, f'So 09:00 Weg B/Afterparty: erstes Bild {b1} ({"Schreibtisch" if tisch else "KEIN Schreibtisch"})')
    # DATEIEN (T08, T23, B-Platzhalter): jedes Bild, jeder Ton, jede Schleife im Skript gibt es wirklich
    bilder = dict(re.findall(r'^\s*"?([A-Za-z0-9_]+)"?\s*:\s*\{\s*datei:\s*"([^"]*)"', bj, re.M))
    alle_b = set(re.findall(r'^\s*"?([A-Za-z0-9_]+)"?\s*:\s*\{', bj[:bj.index('const TOENE')], re.M))
    toene_blk = bj[bj.index('const TOENE'):]; toene_blk = toene_blk[:toene_blk.index('\n};')]
    toene = {}
    for k, v in re.findall(r'(?:^\s*|[,{]\s*)"?([A-Za-z0-9_]+)"?\s*:\s*(\{[^}]*\}|"[^"]*")', toene_blk, re.M):
        d = re.search(r'datei:\s*"([^"]*)"', v) if v.startswith('{') else re.match(r'"([^"]*)"', v)
        toene[k] = d.group(1) if d else ''
    au = (SRC / 'audio.js').read_text(encoding='utf-8'); loops = set(re.findall(r'^\s*([a-z_]+):\s*(?:\[\[|\'[a-z]+\')', au[au.index('const LOOPS'):au.index('const AUSKLANG')], re.M))
    m_b = re.search(r'const BASS_VOL = \{([^}]*)\}', au); loops |= set(re.findall(r'([a-z_]+):', m_b.group(1))) if m_b else set()   # Partybass: eigener Kanal (W08)
    dist = SRC / 'dist'; probleme = []
    for z, l in enumerate(st.split('\n'), 1):
        l = l.strip()
        m = re.match(r'@(bild|zeitraffer)\s+(.*)', l)
        if m:
            for c in (m.group(2).split()[:1] if m.group(1) == 'bild' else m.group(2).split()):
                if c not in alle_b: probleme.append(f'z{z} Bild {c} fehlt in bilder.js')
                elif c in bilder and bilder[c] and not (dist / bilder[c]).exists(): probleme.append(f'z{z} Bilddatei {bilder[c]} fehlt')
        m = re.match(r'@ton!?\s+(\S+)', l)
        if m and m.group(1) not in ('aus',):
            k = m.group(1)
            if k not in toene: probleme.append(f'z{z} Ton {k} fehlt in TOENE')
            elif not toene[k]: probleme.append(f'z{z} Ton {k} hat keine Datei (stumm)')
            elif not (dist / toene[k]).exists(): probleme.append(f'z{z} Tondatei {toene[k]} fehlt')
        m = re.match(r'@loop\s+(\S+)', l)
        if m and m.group(1) not in loops: probleme.append(f'z{z} Schleife {m.group(1)} fehlt in audio.js')
    # L01 (24.12.): im Sparmodus nur Dateien bis 300 KB vorgeladen (audio.js lade(k, nurKlein)) → größere Einzeltöne wären auf dem Handy stumm
    gespielt = set(re.findall(r'^\s*@ton!?\s+(\S+)', st, re.M))
    for f in ('engine.js', 'phone.js', 'rahmen.js', 'sprung.js'):
        if (SRC / f).exists(): gespielt |= set(re.findall(r"Ton\.spiele\('(\w+)'", (SRC / f).read_text(encoding='utf-8')))
    gross = sorted((k, (dist / toene[k]).stat().st_size // 1000) for k in gespielt if toene.get(k) and (dist / toene[k]).exists() and (dist / toene[k]).stat().st_size > 300000)
    r['L01'] = (not gross, f'{len(gespielt)} Einzeltöne geprüft' + (', zu groß: ' + ', '.join(f'{k} {g} KB' for k, g in gross) if gross else ', alle ≤ 300 KB'))
    # L04 (24.12.): die Muster kommen aus engine.js selbst, damit Prüfung und Engine nicht auseinanderlaufen
    ej = (SRC / 'engine.js').read_text(encoding='utf-8'); muster = re.findall(r'x\.match\(/(\^[^/]+\$)/\)', ej[ej.index("case 'ton': case 'ton!'"):ej.index("case 'raum': Ton.loop")])
    fremd = [(nr, x) for nr, z in enumerate(st.split('\n'), 1) for m in [re.match(r'\s*@ton!?\s+\S+\s+(.*)', z)] if m for x in m.group(1).split() if x not in ('aus', 'leise', 'dumpf', 'fenster') and not any(re.match(p, x) for p in muster)]
    r['L04'] = (bool(muster) and not fremd, f'{len(muster)} Muster aus engine.js' + (f', nicht verstanden: {fremd}' if fremd else ', alle Angaben verstanden'))
    css = (SRC / 'style.css').read_text(encoding='utf-8'); hg = ' '.join(re.findall(r'#karte \.k-hg\{([^}]*)\}', css)); schranke = re.search(r'#karte div\{[^}]*max-width', css)
    r['L06'] = ('max-width:none' in hg or not schranke, 'Hintergrundbild ohne Breitengrenze' if 'max-width:none' in hg else 'Hintergrundbild erbt max-width aus „#karte div“')
    sb = ' '.join(re.findall(r'#buehne:has\(#schwarz\.an\) #welt\{([^}]*)\}', css)); haelt = re.search(r'visibility 0s var\(--schwarzzeit,\s*([\d.]+)s\)[^;}]*!important', sb); direkt = [nr for nr, z in enumerate(ej.split('\n'), 1) if re.search(r"welt\.style\.transition = 'visibility", z)]
    r['L07'] = (bool(haelt) and float(haelt.group(1)) >= 1.8 and not direkt, ('Bild wartet ' + haelt.group(1) + ' s unter dem Schwarz, fester Vorrang' if haelt else 'Übergang am Bild kann die Wartezeit überschreiben') + (f', noch von Hand gesetzt in engine.js Zeile {direkt}' if direkt else ''))
    # L09 (25.12.): höchster Scheitel in den Bildern liegt 32 px unter der Oberkante; am Ende jeder Bewegung nachrechnen, samt Atmen
    def scheitel(klasse, film):
        ort = [float(x) for sel, x in re.findall(r'(?m)^([^{}\n]*)\{transform-origin:50% ([\d.]+)%\}', css) if f'.{klasse}:not(' in sel]; o = (ort[-1] if ort else 45) / 100 * 1080
        k = css[css.index('@keyframes ' + film + '{'):]; k = k[:k.index('}}')]; stufen = [(float(a), float(re.search(r'translate\([^,]+,(-?[\d.]+)px', t).group(1)) if 'translate(' in t else 0) for a, t in re.findall(r'scale\(([\d.]+)\)([^}]*)', k)]
        kopf = 486 + (32.4 - 2 - 486) * 1.009; return min(o + (kopf + y - o) * a for a, y in stufen)
    hoch = {n: round(scheitel(k, n), 1) for k, n in (('drift', 'drift'), ('drift', 'drift2'), ('schwenk', 'schwenk'))}
    r['L09'] = (min(hoch.values()) >= 0, 'Scheitel am Ende der Bewegung, px unter der Oberkante: ' + ', '.join(f'{k} {v}' for k, v in hoch.items()))
    # L05 (25.12.): beide Muster kommen aus engine.js; nur die drei weiten Bilder dürfen die Gestalt haben
    flaeche = re.search(r"toggle\('tanzflaeche', /(.+?)/\.test", ej); nah = re.search(r"toggle\('tanznah', (!?)/(.+?)/\.test", ej)
    codes = {m.group(1) for m in re.finditer(r'^\s*@bild\s+(\S+)', st, re.M)}
    auf = [c for c in codes if flaeche and re.search(flaeche.group(1), c)]; offen = sorted(c for c in auf if not nah or bool(re.search(nah.group(2), c)) == bool(nah.group(1)))
    r['L05'] = (bool(auf) and set(offen) <= {'N35M1', 'N35M2', 'N35w'}, f'{len(auf)} Tanzbilder im Skript, Gestalt nur in {", ".join(offen) or "keinem"}')
    # L02/L03 (24.12.): offene ⚑-Meldungen vom 29./30.11.
    from PIL import Image, ImageStat
    def mittel(k, box):
        im = Image.open(dist / 'img' / f'{k}.webp').convert('L'); W, H = im.size
        return ImageStat.Stat(im.crop((int(box[0] * W), int(box[1] * H), int(box[2] * W), int(box[3] * H)))).mean[0]
    lampe = (.300, .395, .322, .425); wand = (.325, .22, .345, .30); dach = (.425, .385, .445, .42); himmel = (.41, .13, .45, .17)
    werte = {k: (mittel(k, lampe) - mittel(k, wand), mittel(k, dach) / mittel(k, himmel)) for k in ('SO1a', 'SO1b')}
    r['L02'] = (all(l < 10 and d > .35 for l, d in werte.values()), ', '.join(f'{k}: Lampe {l:+.0f} gegen Wand, Dach/Himmel {d:.2f}' for k, (l, d) in werte.items()))
    def szene(name):
        m2 = re.search(r'^== ' + name + r'\n(.*?)^== ', st, re.S | re.M); return [z.strip() for z in (m2.group(1) if m2 else '').split('\n') if z.strip() and not z.strip().startswith('#')]
    l4, af, l5 = szene('L4'), szene('ANRUF_FLOW'), szene('L5'); aus = [i for i, z in enumerate(l5) if z.startswith('@musik aus')]; bz = [i for i, z in enumerate(l5) if z == '@ton bzzz']; bass = [i for i, z in enumerate(l5) if z == '@loop bass_leiser an']
    ok3 = '@musik flow sanft' in l4 and not any(z.startswith('@musik aus') for z in af) and aus and bz and bass and bz[0] < aus[0] < bass[0]
    r['L03'] = (bool(ok3), f'L4 startet das Lied: {"@musik flow sanft" in l4}, L5 Folge Vibrieren→Lied aus→Bass: {bz[:1]}→{aus[:1]}→{bass[:1]}')
    # G01 (Gemini-Prüfung 29.11., Philip: gleiche Fehler überall automatisch finden)
    import subprocess
    def tonlaenge(k):
        f = dist / toene.get(k, '') if toene.get(k) else None
        if not f or not f.exists(): return 0
        o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)], capture_output=True, text=True).stdout.strip()
        try: return float(o)
        except ValueError: return 0
    zeilen = st.split('\n'); g01 = []
    def naechste(i, k):
        out = []
        for j in range(i + 1, min(len(zeilen), i + 40)):
            z2 = zeilen[j].strip()
            if z2 and not z2.startswith('#'): out.append((j + 1, z2))
            if len(out) >= k: break
        return out
    for i, l in enumerate(zeilen):
        l = l.strip()
        m = re.match(r'@ton!\s+(\S+)(.*)', l)
        ausnahme = i > 0 and 'G01-Ausnahme' in zeilen[i - 1]   # Philip 29.11.: gewollt lange Stellen (Gelächter im Bad)
        if m and not ausnahme and not re.search(r'\b\d+(\.\d+)?s\b', m.group(2)):
            d = tonlaenge(m.group(1))
            if d > 5: g01.append(f'z{i+1} @ton! {m.group(1)} hält {d + .8:.1f} s an')
        if re.match(r'@bild \S+ sehrlangsam', l):
            w = 0
            for j, n in naechste(i, 8):
                mw = re.match(r'@warte ([\d.]+)', n)
                if mw: w += float(mw.group(1)); continue
                if re.match(r'(->|@karte|@kapitel)', n) and w < 5: g01.append(f'z{i+1} {l} nur {w} s bis {n}')
                if not n.startswith('@') or re.match(r'(->|@karte|@kapitel|@bild|@schwarz)', n): break
        if re.match(r'@handy sperr', l):
            for j, n in naechste(i, 4):
                if n.startswith('@handy'): break
                if not n.startswith('@') and re.search(r'scroll', n, re.I): g01.append(f'z{j} „{n}“ auf dem Sperrbildschirm')
    r['G01'] = (not g01, f'{len(g01)} Stellen' + (': ' + '; '.join(g01[:10]) if g01 else ''))
    # L11 (26.12.): jede Bewegungsschleife teilt die vergangene Zeit durch 16.67 ms
    fehlt = [n for n in ('engine.js', 'rahmen.js', 'album.js', 'glas.js') if '16.67' not in (SRC / n).read_text(encoding='utf-8')]
    r['L11'] = (not fehlt, 'ohne vergangene Zeit: ' + ', '.join(fehlt) if fehlt else 'vier Schleifen nach Zeit')
    # L13 (26.12.): letztes Bild einer Einblendung gegen das eigene transform des Elements
    css = re.sub(r'/\*.*?\*/', '', ''.join((SRC / n).read_text(encoding='utf-8') for n in ('style.css', 'phone.css', 'probe.css') if (SRC / n).exists()), flags=re.S); KF = r'@keyframes ([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)\}'
    tr = lambda b: (re.findall(r'(?<![\w-])transform:([^;]+)', b) or [''])[-1].strip(); fn = lambda x: re.findall(r'([a-zA-Z]+)\(', x)
    kf = {m.group(1): {q.strip(): b for t_, b in re.findall(r'([^{}]+)\{([^{}]*)\}', m.group(2)) for q in t_.split(',')} for m in re.finditer(KF, css)}; regeln = re.findall(r'([^{}]+)\{([^{}]*)\}', re.sub(KF, '', css)); eigen = {q.strip(): tr(b) for s_, b in regeln if tr(b) for q in s_.split(',')}; l13 = []
    for s_, b in regeln:
        for a_ in re.findall(r'(?<![\w-])animation:([^;]+)', b):
            for teil in re.split(r',(?![^(]*\))', a_):
                n = next((w for w in teil.split() if w in kf), None)
                if not n or re.search(r'forwards|both', teil) or not any(tr(x) for x in kf[n].values()): continue
                for q in s_.split(','):
                    q = q.strip(); own = tr(b) or eigen.get(q) or eigen.get(re.sub(r'\.(an|neu|da|wartet|los)\b', '', q)) or ''
                    if not own or own == 'none': continue
                    if 'infinite' in teil: schlecht = any(tr(x) and not set(fn(own)) <= set(fn(tr(x))) for x in kf[n].values())
                    else: schlecht = (tr(kf[n].get('to') or kf[n].get('100%') or '') or own) != own
                    if schlecht: l13.append(f'{q} ({n})')
    r['L13'] = (not l13, '; '.join(l13[:8]) if l13 else f'{len(kf)} Bewegungen geprüft')
    r['DATEIEN'] = (not probleme, f'{len(probleme)} Probleme' + (': ' + '; '.join(probleme[:12]) if probleme else ''))
    return r

async def browser_statisch(pg):
    r = {}
    a = await pg.evaluate("Spiel.akku(3*1440+400)")
    r['W10'] = (a >= 95, f'Akku Mo 06:40 = {a} %')
    ms = await pg.evaluate("Handy.LIVE_MUND_MS || 280")
    r['W05'] = (ms >= 560, f'Lenas Live-Mund: {ms} ms pro Phase')
    # L12 (26.12.): Schwarz über N02, dann ein Bild, das 250 ms zum Auspacken braucht. Solange das alte noch da ist, muss es schwarz bleiben
    m = await pg.evaluate("""async()=>{const P=HTMLImageElement.prototype,D=P.decode,s=document.getElementById('schwarz'),w=t=>new Promise(r=>setTimeout(r,t));Spiel._debug.setSchnell(false);await Spiel._debug.zeige('N02','schnitt');await w(300);
      P.decode=function(){return D.call(this).catch(()=>{}).then(()=>w(250))};s.classList.add('an');await w(300);const alt=document.querySelector('#welt .ebene.an');let n=0,ab=performance.now(),p=Spiel._debug.zeige('N14','langsam');
      while(performance.now()-ab<1200){if(!s.classList.contains('an')&&alt.isConnected)n++;await new Promise(requestAnimationFrame)}await p;P.decode=D;return{n,auf:!s.classList.contains('an')}}""")
    r['L12'] = (m['n'] == 0 and m['auf'], f"altes Bild nach dem Schwarz noch {m['n']} Bilder lang zu sehen" if m['n'] else 'altes Bild weg, bevor es hell wird' if m['auf'] else 'bleibt schwarz')
    # L14, L15 (26.12.): Story mit einem Bild, das 250 ms zum Auspacken braucht (bis zu drei Versuche: beim Start aller Browser zugleich dauert es länger als die 0,7 s, die das Spiel höchstens wartet); Balkonblick mitten in der Party
    m = await pg.evaluate("""async()=>{const P=HTMLImageElement.prototype,D=P.decode,w=t=>new Promise(r=>setTimeout(r,t));const fertig=new Set();P.decode=function(){return D.call(this).then(()=>w(250)).then(()=>{fertig.add(this)})};
      let da=false;for(let n=0;n<3&&!da;n++){if(n)await w(1500);if(Handy.bereit)await Handy.bereit('N14');Handy.story('Test','N14');const i=document.querySelector('.st-bild img');da=!!i&&i.complete&&fertig.has(i);Handy.zu&&Handy.zu()}P.decode=D;
      await Spiel._debug.zeige('N36','schnitt');await Spiel._debug.zeige('N36Z','schnitt');const L=()=>+getComputedStyle(document.getElementById('licht')).opacity;for(let n=0;n<25&&L()>0;n++)await w(100);return{da,licht:L()}}""")
    o = await pg.evaluate('''async () => { await Spiel._debug.zeige('FL1','schnitt'); const t0 = performance.now(); while (performance.now() - t0 < 9000) { const e = document.querySelector('.ebene.an img.wechsel.an'); if (e) { await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); return +getComputedStyle(e).opacity; } await new Promise(r => requestAnimationFrame(r)); } return -1; }''')
    r['L16'] = (0 <= o < .5, f'Deckkraft kurz nach dem Start der Überblendung {o:.2f}')
    r['L14'] = (m['da'] and (SRC / 'engine.js').read_text(encoding='utf-8').count("await Handy.bereit(") > 2 and (SRC / 'phone.js').read_text(encoding='utf-8').count("this._vor(") > 5 and "await Handy.feedVor(); pruef(g); } Handy.feed()" in (SRC / 'engine.js').read_text(encoding='utf-8') and "await this.bereit(" in (SRC / 'phone.js').read_text(encoding='utf-8'), 'Bild ist ausgepackt, bevor die Story aufgeht' if m['da'] else 'Story geht auf, bevor das Bild da ist')
    r['L15'] = (m['licht'] == 0, f"Partylicht über N36Z: {m['licht']}")
    # L10 (25.12.): ein Bild wie die Engine einhängen und nachmessen, Bühne gegen Bild
    m = await pg.evaluate("""async()=>{const B=document.getElementById('buehne'),k=BILDER.N14,e=document.createElement('div');e.className='ebene an';e.style.cssText='opacity:0;transition:none';e.innerHTML=`<div class="innen"><div class="innen"><img src="${k.datei}"></div></div>`;B.appendChild(e);const i=e.querySelector('img');await i.decode();if(typeof Breit!=='undefined')Breit.lege(e,k.datei);await new Promise(f=>setTimeout(f,120));
      const g=x=>{const r=x.getBoundingClientRect();return[r.left,r.top,r.width,r.height]},b=g(B),l=g(i),n=e.querySelectorAll('canvas.rand').length;e.remove();return{ab:Math.max(...b.map((x,q)=>Math.abs(x-l[q]))),n,frei:Math.round(b[0])}}""")
    # … und wenn das Bild neben das Handy rückt, rückt es nur (26.12.)
    z = await pg.evaluate("typeof Daneben!=='undefined'&&Daneben.an()&&Breit.verschiebbar()?(async()=>{Daneben.stelle(true);await new Promise(f=>setTimeout(f,1700));const a=new DOMMatrix(getComputedStyle(document.getElementById('welt')).transform).a;Daneben.stelle(false);return a})():1")
    r['L10'] = (m['ab'] < 1 and abs(z - 1) < .01, f"Bild weicht {m['ab']:.1f} px von der Bühne ab, {m['n']} gefüllte Ränder, links {m['frei']} px frei; neben dem Handy {z:.2f}-fach")
    return r

async def spiel(pg, prefs, immer=()):
    prefs = list(prefs); rnd = random.Random(7); log = []
    await pg.evaluate("Spiel._debug.setSchnell(true)")
    await pg.evaluate("Spiel._debug.neustart()"); await pg.evaluate("Spiel._debug.nullTexte()")
    stand, alt = 0, None
    for t in range(6000):
        st = await pg.evaluate("""()=>({s:[...document.querySelectorAll('.schirm.an, #zimmer.an .schirm2.an')].map(x=>x.id), b:[...document.querySelectorAll('#wahl button')].map(x=>x.textContent), nr:Spiel._debug.aktuell?Spiel._debug.aktuell.nr:-1})""")
        if 'z-s-abz' in st['s']:
            return {'ok': True, 'pfad': await pg.evaluate("Spiel.pfad.join(' → ')"), 'wahlen': log}
        if st['s']:
            await pg.evaluate("()=>{const s=document.querySelector('.schirm.an button, #zimmer.an .schirm2.an button'); if(s) s.click();}"); await pg.wait_for_timeout(300)
        elif st['b']:
            o = st['b']; zl = st['nr'] + 1; i = next((o.index(x if isinstance(x, str) else x[0]) for x in immer if (x if isinstance(x, str) else x[0]) in o and (isinstance(x, str) or x[1] <= zl <= x[2])), None)
            if i is None: i = stelle(prefs.pop(0), o) if prefs and stelle(prefs[0], o) is not None else None
            if i is None: ok = [k for k, x in enumerate(o) if x not in VERBOTEN]; i = rnd.choice(ok) if ok else 0
            weg = await pg.evaluate(f"(()=>{{const b=document.querySelectorAll('#wahl button')[{i}]; if(!b) return true; b.click(); return false}})()")   # 29.11.: Knopf kann zwischen Lesen und Klicken verschwinden (Zeitwahl)
            if not weg: log.append(o[i])
            await pg.wait_for_timeout(60)
        else:
            await pg.evaluate("Spiel._debug.tippen()")
        await pg.wait_for_timeout(20)
        stand = stand + 1 if st['nr'] == alt else 0; alt = st['nr']
        if stand > 400: return {'ok': False, 'pfad': f'HAENGT bei Zeile {st["nr"]+1}', 'wahlen': log}
    return {'ok': False, 'pfad': 'TIMEOUT', 'wahlen': log}

async def lauf(b, namen, out, rec):
    for n in namen:
        ctx = await b.new_context(viewport={'width': W, 'height': Hh}, device_scale_factor=1, **GERAET)
        await ctx.add_init_script(rec)
        if os.environ.get('HOCH'): await ctx.add_init_script(HOCH_JS)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(f'PAGEERROR: {e}'))
        await pg.goto(f'http://localhost:{PORT}/index.html'); await pg.wait_for_timeout(500)
        await pg.mouse.click(W // 2, Hh // 2); await pg.wait_for_timeout(300)
        await pg.evaluate("document.querySelector('#z-menue .spielen').click()"); await pg.wait_for_timeout(1500)
        if 'statisch' not in out: out['statisch'] = await browser_statisch(pg)
        t0 = time.time(); r = await spiel(pg, SZ[n], IMMER.get(n, ()))
        rf = await pg.evaluate("({v:__RF.verstoesse, z:__RF.zaehler, frames:__RF.frames, toene:__RF.toene.length, sperrTon:__RF.sperrTon||0, appTon:__RF.appTon||0, fehler:__RF.fehler||'', ev:__RF.ereignisse.filter(e=>e.typ==='bild').length, flog:Spiel._debug.fehlerLog.slice(0,5), besucht:[...Spiel._debug.besuchtL], tz:__RF.ereignisse.filter(e=>e.typ==='text').map(e=>[e.z,e.x])})")
        r.update(rf); r['errs'] = errs[:5]; r['sek'] = round(time.time() - t0)
        out[n] = r
        print(f"{n}: {'ok' if r['ok'] else r['pfad']} · {r['sek']} s · {len(rf['v'])} Verstöße · {rf['frames']} Frames · {rf['ev']} Bilder", flush=True)
        await ctx.close()

async def main():
    os.makedirs(AUS, exist_ok=True)
    rec = (H / 't_rueckfall_rec.js').read_text(encoding='utf-8')
    ergebnis = {'statisch_skript': statisch()}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        out = {}; grp = [WEGE[i::K] for i in range(K)]
        await asyncio.gather(*[lauf(b, g, out, rec) for g in grp if g])
        await b.close()
    ergebnis['statisch_browser'] = out.pop('statisch', {}); ergebnis['wege'] = out
    # ---- auswerten ----
    funde = {k: [] for k in REGELN}
    for n, r in out.items():
        for v in r['v']: funde.setdefault(v['regel'], []).append(dict(v, weg=n))
        if not r['ok']: funde['JS'].append({'weg': n, 'text': r['pfad']})
        for e in r['errs'] + [str(x)[:200] for x in r['flog']]: funde['JS'].append({'weg': n, 'text': e})
        if r.get('fehler'): funde['JS'].append({'weg': n, 'text': 'Mitschreiber: ' + r['fehler']})
    # H32: derselbe Erzähltext (gleiche Skriptzeile) zweimal auf einem Weg = Szene doppelt durchlaufen (C5 „Kalt…“/„Ich hör schon die Musik.“)
    for n, r in out.items():
        gesehen = {}
        for z, x in r.get('tz', []):
            if re.fullmatch(r'[~\s]*…[\s!0-9.]*', x or ''): continue   # reine Pause „…“ ist kein Text
            if z in gesehen and z not in H32_ERLAUBT: funde.setdefault('H32', []).append({'weg': n, 'text': f'z{z} zweimal: {x[:50]}'})
            gesehen[z] = 1
    st_ton = sum(r.get('sperrTon', 0) for r in out.values()); app_ton = sum(r.get('appTon', 0) for r in out.values())
    if not st_ton: funde.setdefault('W09', []).append({'weg': '-', 'text': 'am Sperrbildschirm kam nie ein Meldeton'})
    ergebnis['statisch_browser']['W09'] = (True, f'Meldetöne mit Handy in der Hand: Sperrbildschirm {st_ton}×, Chatliste/andere Apps {app_ton}× (alle Wege)')
    besucht = set(x for r in out.values() for x in r.get('besucht', []))
    fehlt = [l for l in ('S4_LIVE_LOESCHEN', 'SN_UMDREHEN') if l not in besucht]
    if fehlt: funde['H30'] = [{'weg': '-', 'text': 'nie besucht: ' + ', '.join(fehlt)}]
    ergebnis['nicht_besucht'] = sorted(set(ns.get('ALLE_LABELS', [])) - besucht)
    tab = []
    for k, beschr in REGELN.items():
        st = ergebnis['statisch_skript'].get(k) or ergebnis['statisch_browser'].get(k)
        f = funde.get(k, [])
        gruen = not f and (st is None or st[0])
        dyn = ''
        if f:
            # gleiche Meldung über Wege zusammenfassen
            grp = {}
            for v in f: grp.setdefault(v['text'], []).append(v)
            dyn = '; '.join(f"{t} [{', '.join(sorted({x['weg'] for x in vs}))}{' · ' + (vs[0].get('s') or '') + ' z' + str(vs[0].get('z')) if vs[0].get('z') else ''}]" for t, vs in list(grp.items())[:8]) + (f' … (+{len(grp)-8})' if len(grp) > 8 else '')
        tab.append((k, 'GRÜN' if gruen else 'ROT', beschr, (st[1] + ' ' if st else '') + dyn, len(f)))
    zeilen = ['| Fehler | Ergebnis | Regel | Befund |', '|---|---|---|---|'] + [f'| {k} | {"🟢 GRÜN" if g == "GRÜN" else "🔴 ROT"} | {b} | {d.strip() or "–"} |' for k, g, b, d, _ in tab]
    wege = [f"- {n}: {'bis zum Ende' if r['ok'] else r['pfad']} ({r['sek']} s, {len(r['v'])} Verstöße, {r['frames']} Bildschirm-Frames geprüft, {r['ev']} Bildwechsel, {r['toene']} Töne)" for n, r in sorted(out.items())]
    zus = {}
    for r in out.values():
        for k, v in r['z'].items(): zus[k] = zus.get(k, 0) + v
    md = f"# Rückfall-Prüfung {time.strftime('%d.%m.%Y %H:%M')}\n\n" + '\n'.join(zeilen) + f"\n\n## Wege ({len(out)})\n" + '\n'.join(wege) + f"\n\n## Zähler (Hinweise, kein Fehler)\n{json.dumps(zus, ensure_ascii=False)}\n"
    open(f'{AUS}/ergebnis.md', 'w').write(md); json.dump({'tabelle': tab, 'funde': funde, 'ergebnis': ergebnis}, open(f'{AUS}/ergebnis.json', 'w'), ensure_ascii=False, indent=1, default=str)
    print('\n'.join(zeilen)); print(f'\n{sum(1 for t in tab if t[1]=="GRÜN")} von {len(tab)} grün → {AUS}/ergebnis.md')

asyncio.run(main())
