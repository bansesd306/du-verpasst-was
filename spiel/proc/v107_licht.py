# Farben für „Text im Licht des Bildes“ (Probe licht) vorher ausrechnen: licht_farben.json. Nach neuen oder geänderten Szenenbildern neu laufen lassen.
#   cd spiel && python3 build.py && python3 proc/v107_licht.py [PORT, Standard 8820 auf dist/] && python3 build.py
# Gerechnet wird mit genau der Funktion aus licht.js. Bilder, die hier fehlen, liest das Spiel wie bisher selbst.
import json, sys, pathlib
from playwright.sync_api import sync_playwright
PORT = sys.argv[1] if len(sys.argv) > 1 else '8820'; ZIEL = pathlib.Path(__file__).parent.parent / 'licht_farben.json'
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--no-sandbox']); s = b.new_page(); s.goto(f'http://localhost:{PORT}/index.html?probe=an&vorspann=aus'); s.wait_for_timeout(800)
    r = s.evaluate("""async () => { const D = [...new Set(Object.values(BILDER).map(e => e.datei).filter(Boolean))], R = {};
      for (let i = 0; i < D.length; i += 6) await Promise.all(D.slice(i, i + 6).map(d => new Promise(ok => { const b = new Image(); b.onload = () => { R[d.replace(/^.*\\/|\\.\\w+$/g, '')] = Licht.lies(b).map(f => f.match(/\\d+/g).map(Number)); ok(); }; b.onerror = () => ok(); b.src = d; })));
      return R; }"""); b.close()
ZIEL.write_text(json.dumps(dict(sorted(r.items())), separators=(',', ':')), encoding='utf-8'); print(len(r), 'Bilder,', ZIEL.stat().st_size, 'Byte')
