"""APP (26.12.2026): macht aus dem fertigen dist/ die Probe-App für Philips Startbildschirm.

  python3 build.py && python3 app_bauen.py ZIEL        ZIEL = Klon von bansesd306/dvw-probe, Zweig gh-pages (https://bansesd306.github.io/dvw-probe/)

Unterschiede zu dist/: installierbar (Manifest, eigenes Symbol), eigener Speicher neben der Abgabe (app_teile/kopf.js), Nummer der Fassung
und fassung.json zum Aktualisieren (app_teile/app.js), keine Suchmaschinen. Schreibt nur geänderte Dateien, löscht weggefallene. Lädt nichts hoch.
"""
import datetime, hashlib, json, os, pathlib, re, shutil, sys, zoneinfo
H = pathlib.Path(__file__).parent; D, T = H / os.environ.get('DIST', 'dist'), H / 'app_teile'
if len(sys.argv) < 2: sys.exit(__doc__)
Z = pathlib.Path(sys.argv[1]).resolve(); assert Z != D.resolve() and 'du-verpasst-was' not in Z.name, 'Nicht über dist oder die Abgabe schreiben'
Z.mkdir(parents=True, exist_ok=True)
html = (D / 'index.html').read_text(encoding='utf-8'); sw = (D / 'sw.js').read_text(encoding='utf-8'); teil = lambda n: (T / n).read_text(encoding='utf-8')
assert 'const TESTMODUS = true;' in html, 'dist ist die öffentliche Fassung (ABGABE=1), gebraucht wird die Probefassung'
html = re.sub(r'<meta (name="claude:search"|name="description"|property="og:[^"]*"|name="twitter:card")[^>]*>\n?', '', html)
kopf = '<meta charset="utf-8">\n'; assert html.count(kopf) == 1 and html.count('</body>') == 1
html = html.replace(kopf, kopf + '<meta name="robots" content="noindex,nofollow">\n<meta name="theme-color" content="#0b1121">\n<link rel="manifest" href="app.webmanifest">\n<script>\n' + teil('kopf.js') + '</script>\n')
html = html.replace('<title>Du verpasst was.</title>', '<title>Verpasst Probe</title>').replace('href="app/icon-192.png"', 'href="app/probe-192.png"')
html = html.replace('</body>', '<style>\n' + teil('app.css') + '</style>\n<script>\n' + teil('app.js').replace('app/icon-192.png', 'app/probe-192.png') + '</script>\n</body>')
manifest = json.dumps({'name': 'Du verpasst was. (Probe)', 'short_name': 'Verpasst Probe', 'id': './', 'lang': 'de', 'start_url': './', 'scope': './', 'display': 'fullscreen', 'orientation': 'landscape', 'background_color': '#0b1121', 'theme_color': '#0b1121',
    'icons': [{'src': f'app/probe-{g}.png', 'sizes': f'{g}x{g}', 'type': 'image/png', 'purpose': z} for g in (192, 512) for z in ('any', 'maskable')]}, ensure_ascii=False, indent=1)
nummer = hashlib.md5((html + sw + manifest).encode()).hexdigest()[:10]
alt = Z / 'fassung.json'; alt = json.loads(alt.read_text(encoding='utf-8')) if alt.exists() else {}
if alt.get('nummer') == nummer: zeit = alt['zeit']   # nichts geändert: Uhrzeit bleibt, sonst lüde die App grundlos neu
else: zeit = datetime.datetime.now(zoneinfo.ZoneInfo('Europe/Berlin')).strftime('%d.%m., %H:%M Uhr')
basis = re.search(r'<meta name="fassung" content="(\w+)">', html).group(1); assert html.count(basis) == 1 and sw.count(basis) == 1
sw = sw.replace(basis, nummer); html = html.replace(basis, nummer).replace('/*NUMMER*/', nummer).replace('/*ZEIT*/', zeit)
neu = {'index.html': html.encode(), 'sw.js': sw.encode(), 'app.webmanifest': manifest.encode(), 'melden.js': (D / 'melden.js').read_bytes(), 'fassung.json': json.dumps({'nummer': nummer, 'zeit': zeit}).encode(), '.nojekyll': b''}
for g in (192, 512): neu[f'app/probe-{g}.png'] = (T / f'probe-{g}.png').read_bytes()
for n in json.loads(re.search(r'const DATEIEN = (\{.*?\}), FASSUNG', sw).group(1)): neu[n] = (D / n).read_bytes()
geschrieben = 0
for n, b in neu.items():
    p = Z / n
    if not p.exists() or p.read_bytes() != b: p.parent.mkdir(parents=True, exist_ok=True); p.write_bytes(b); geschrieben += 1
weg = [p for o in ('img', 'ton', 'vid', 'fonts', 'app') for p in (Z / o).rglob('*') if p.is_file() and p.relative_to(Z).as_posix() not in neu]
for p in weg: p.unlink()
print(f'Fassung {nummer} ({zeit}): {len(neu)} Dateien, {geschrieben} geschrieben, {len(weg)} gelöscht, {sum(len(b) for b in neu.values()) / 1e6:.0f} MB')
