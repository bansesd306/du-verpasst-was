"""Interne Notizen (Kommentare) aus der fertigen Seite nehmen: `NOTIZEN=aus ABGABE=1 python3 build.py`.
Wer im Browser den Quelltext öffnet, liest sonst alle Arbeitsnotizen mit. Ohne diese Angabe ändert sich am Bau nichts.
Zeilenumbrüche bleiben stehen: das Spiel merkt sich Gelesenes je Zeile des Skripts, und Fehlermeldungen nennen dieselbe Zeile."""
import re

def story(t):
    return '\n'.join('' if z.strip().startswith('#') else z for z in t.split('\n'))

def css(t):
    return re.sub(r'/\*.*?\*/', lambda m: '\n' * m.group().count('\n'), t, flags=re.S)

def html(t):
    return re.sub(r'<!--.*?-->', lambda m: '\n' * m.group().count('\n'), t, flags=re.S)

VOR_REGEX = set('(,=:[!&|?{};+-*%<>~^\n')   # nach diesen Zeichen beginnt mit / ein Suchmuster, sonst ist es ein Geteilt-Zeichen
VOR_REGEX_WORT = re.compile(r'(?:^|[^\w$.])(return|typeof|case|in|of|delete|void|throw|new|else|do|await|yield)$')

def js(t):
    aus, i, n, vorlagen = [], 0, len(t), []   # vorlagen: offene ${ … } in `…`, je mit der Zahl offener geschweifter Klammern
    def zeichenkette(i, q):
        j = i + 1
        while t[j] != q:
            j += 2 if t[j] == '\\' else 1
        return j + 1
    def vorlage(i):   # i = erstes Zeichen des Textteils; liefert das Ende (nach ` oder nach ${)
        while True:
            if t[i] == '\\': i += 2
            elif t[i] == '`': return i + 1, False
            elif t.startswith('${', i): return i + 2, True
            else: i += 1
    def muster(i):
        j, klasse = i + 1, False
        while True:
            c = t[j]
            if c == '\\': j += 2; continue
            if c == '[': klasse = True
            elif c == ']': klasse = False
            elif c == '/' and not klasse: break
            j += 1
        j += 1
        while j < n and t[j].isalpha(): j += 1
        return j
    def davor():
        s = ''.join(aus[-40:]).rstrip(' \t')
        return s
    while i < n:
        c = t[i]
        if c in '"\'':
            j = zeichenkette(i, c); aus.append(t[i:j]); i = j
        elif c == '`':
            j, offen = vorlage(i + 1); aus.append(t[i:j]); i = j
            if offen: vorlagen.append(0)
        elif c == '{' and vorlagen:
            vorlagen[-1] += 1; aus.append(c); i += 1
        elif c == '}' and vorlagen:
            if vorlagen[-1]: vorlagen[-1] -= 1; aus.append(c); i += 1
            else:
                j, offen = vorlage(i + 1); aus.append(t[i:j]); i = j
                if not offen: vorlagen.pop()
        elif t.startswith('//', i):
            j = t.find('\n', i); j = n if j < 0 else j
            while aus and aus[-1] in ' \t': aus.pop()
            i = j
        elif t.startswith('/*', i):
            j = t.index('*/', i) + 2; aus.append('\n' * t.count('\n', i, j) or ' '); i = j
        elif c == '/':
            s = davor()
            if not s or s[-1] in VOR_REGEX or VOR_REGEX_WORT.search(s): j = muster(i); aus.append(t[i:j]); i = j
            else: aus.append(c); i += 1
        else:
            aus.append(c); i += 1
    return ''.join(aus)

def datei(name, t):
    if name == 'bilder.js': t = re.sub(r'(\btext: )"(?:[^"\\]|\\.)*"', r'\1""', t)   # Bildbeschreibungen: im Spiel nur zu sehen, wenn eine Bilddatei fehlt
    art = name.rsplit('.', 1)[-1]
    return {'js': js, 'css': css, 'html': html}.get(art, lambda x: x)(t) if name != 'story.txt' else story(t)

def vorlage(t):   # die Zwischenüberschriften aus build.py selbst
    return re.sub(r'<!-- (?:={5,}|PROBE\b).*?-->\n?', '', t, flags=re.S)
