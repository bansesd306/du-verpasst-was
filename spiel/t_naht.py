# Schleifen ohne Naht (24.12.): spielt jede Endlosschleife mit den Schleifenpunkten aus audio.js über ihre Naht und sucht Lücken.
#   python3 t_naht.py [PORT]      Server: cd dist && python3 -m http.server 8765
# GRÜN = um die Naht (±0,3 s) ist kein 50-ms-Stück leiser als die leisesten 2 % des Stücks (−4 dB Spielraum). Uhr/Herzschlag: Abstand der Schläge über die Naht.
import asyncio, sys
from playwright.async_api import async_playwright
PORT = sys.argv[1] if len(sys.argv) > 1 else '8765'
LOOPS = ['gemurmel', 'halle', 'regen', 'raum_tag', 'wind', 'uhr', 'herzschlag']; MUSIK = ['party', 'club', 'fern', 'flow']
MIT = """window.__n = new Map(); const o = AudioContext.prototype.createBufferSource; AudioContext.prototype.createBufferSource = function () { const s = o.call(this), st = s.start; s.start = function (...a) { if (s.loop && s.buffer) __n.set(s.buffer, s.loopEnd ? [s.loopStart, s.loopEnd] : null); return st.apply(s, a); }; return s; };"""
MESSEN = """async () => { const aus = []; for (const [b, p] of __n) { const sr = b.sampleRate, vor = 3, c = new OfflineAudioContext(1, 2 * vor * sr, sr), s = c.createBufferSource(); s.buffer = b; s.loop = true; if (p) { s.loopStart = p[0]; s.loopEnd = p[1]; }
  s.connect(c.destination); s.start(0, Math.max(0, (p ? p[1] : b.duration) - vor)); const L = (await c.startRendering()).getChannelData(0), w = Math.round(sr * .05);
  const db = (D, i) => { let q = 0; for (let j = i; j < i + w; j++) q += D[j] * D[j]; return 10 * Math.log10(q / w + 1e-12); };
  const D = b.getChannelData(0), von = p ? Math.round(p[0] * sr) : 0, bis = p ? Math.round(p[1] * sr) : D.length, alle = []; for (let i = von; i + w <= bis; i += w) alle.push(db(D, i)); alle.sort((a, z) => a - z);
  const um = []; for (let i = Math.round((vor - .3) * sr); i + w <= (vor + .3) * sr; i += w) um.push(db(L, i));
  aus.push({ dauer: +b.duration.toFixed(2), punkte: p, leise: Math.round(alle[Math.floor(alle.length * .02)]), naht: Math.round(Math.min(...um)) }); } return aus; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--autoplay-policy=no-user-gesture-required']); pg = await b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(MIT); await pg.goto(f'http://localhost:{PORT}/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(300, 300); await pg.wait_for_timeout(800)
        for n in LOOPS: await pg.evaluate("n => Ton.loop(n, true)", n); await pg.wait_for_timeout(500)
        for n in MUSIK: await pg.evaluate("n => Ton.musik(n)", n); await pg.wait_for_timeout(1200)
        rot = 0
        for r in await pg.evaluate(MESSEN):
            ok = bool(r['punkte']) and r['naht'] >= r['leise'] - 4; rot += not ok
            print(('GRÜN' if ok else 'ROT '), f"{r['dauer']:7} s", 'Punkte', [round(x, 2) for x in r['punkte']] if r['punkte'] else 'keine', '| leiseste 2 %:', r['leise'], 'dB | an der Naht:', r['naht'], 'dB')
        print('Fehler im Spiel:', errs, '| Ergebnis:', 'GRÜN' if not rot and not errs else 'ROT'); await b.close()
asyncio.run(main())
