# Nachweis: Schritte im Film „weg“ (Weg zur Party) – Bild gegen Ton.
#   python3 tools/schritte_film.py [--port 8765] [--aus audit/schritte_weg]
# Spielt AUFBRUCH_GEHEN → Film → W0 im echten Spiel (Echtzeit) und misst dabei den Pegel am Lautsprecher-Ausgang gegen die Zeit im Video.
# Ergebnis: messung.json + zeitleiste.png (Filmbilder an jedem Auftritt, Soll-Striche, gemessener Pegel).
import asyncio, json, pathlib, re, subprocess, sys, tempfile
import cv2, numpy as np
from playwright.async_api import async_playwright
H = pathlib.Path(__file__).resolve().parent.parent
def opt(n, d): return sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
PORT, AUS = opt('--port', '8765'), pathlib.Path(opt('--aus', H / 'audit' / 'schritte_weg')); AUS.mkdir(parents=True, exist_ok=True)
SOLL = json.loads(re.search(r'FILM_SCHRITTE = \{ weg: (\[\[.*?\]\]) \}', (H / 'spiel/bilder.js').read_text(encoding='utf-8')).group(1).replace('[.', '[0.').replace(', .', ', 0.'))
INIT = """(() => { const o = AudioNode.prototype.connect; AudioNode.prototype.connect = function (z, ...r) {
  if (z === this.context.destination && !window.__an) { const a = window.__an = this.context.createAnalyser(); a.fftSize = 512; o.call(this, a); } return o.call(this, z, ...r); };
  window.__log = []; const b = new Float32Array(512); const f = () => { const v = document.querySelector('#welt .ebene.an video:not(.bv)'); if (window.__an && window.__mess) { window.__an.getFloatTimeDomainData(b); let e = 0; for (const x of b) e += x * x;
    window.__log.push([performance.now() / 1000, v ? v.currentTime : -1, Math.sqrt(e / 512), v ? +!v.paused : 0]); } setTimeout(f, 4); }; f(); })()"""
async def messe():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 960, 'height': 540}); await pg.add_init_script(INIT)
        await pg.goto(f'http://localhost:{PORT}/index.html'); await pg.wait_for_timeout(500)
        await pg.mouse.click(480, 270); await pg.wait_for_timeout(300); await pg.evaluate("document.querySelector('#z-menue .spielen').click()"); await pg.wait_for_timeout(3000)
        await pg.evaluate("(() => { const l = Ton.loop; Ton.loop = (n, an) => n === 'wind' ? null : l(n, an); })()")   # Wind aus, damit nur die Schritte im Pegel stehen
        await pg.evaluate("Spiel._debug.neustart('AUFBRUCH_GEHEN', V => Object.assign(V, {weg:'C', kaltGesagt:true, uhr:1280, uhr_zeigen:true}))")
        for _ in range(200):
            await pg.wait_for_timeout(150)
            a = await pg.evaluate("(Spiel._debug.aktuell||{}).name||''")
            if a == 'film': break
            await pg.evaluate("Spiel._debug.tippen()")
            await pg.evaluate("(()=>{const k=[...document.querySelectorAll('#wahl button')].find(x=>/Gehen/.test(x.textContent))||document.querySelector('#wahl button'); if(k) k.click();})()")
        await pg.evaluate("window.__mess = true")
        await pg.wait_for_timeout(10500); r = await pg.evaluate("[window.__log, window.__an.context.outputLatency || 0]"); await b.close(); return r
log, verz = asyncio.run(messe()); log = np.array(log); film = log[log[:, 1] >= 0]
# Zeit im Video stetig machen (currentTime springt nur pro Filmbild): Gerade durch die Messpunkte während der Wiedergabe
l = film[film[:, 3] > 0]; k = np.polyfit(l[:, 0], l[:, 1], 1); tv = np.polyval(k, log[:, 0] + verz);   # hörbar ist der Ton erst nach der Ausgabeverzögerung
peg = log[:, 2]
ende = tv.max(); spitzen = []
for i in np.argsort(-peg):
    if peg[i] < .008: break
    # Ein Auftritt = Spitze, mind. 0,3 s Abstand; das leise Abrollen/Knirschen danach (unter der Hälfte des Auftritts davor) zählt nicht extra
    if all(abs(tv[i] - tv[j]) > .3 for j in spitzen) and not any(0 < tv[i] - tv[j] < .45 and peg[i] < .5 * peg[j] for j in spitzen): spitzen.append(i)
spitzen = sorted(spitzen, key=lambda i: tv[i]); ist = [round(float(tv[i]), 3) for i in spitzen]
paare = [(s[0], min(ist, key=lambda x: abs(x - s[0])) if ist else None) for s in SOLL]
abw = [round((b - a) * 1000) for a, b in paare]
print('Pegel', [(round(float(tv[i]), 2), round(float(peg[i]), 3)) for i in spitzen]); res = dict(auftritte_im_film=len(SOLL), schritte_gehoert=len(ist), soll=[s[0] for s in SOLL], gemessen=ist, abweichung_ms=abw, video_tempo=round(float(k[0]), 4), gemessen_bis_filmzeit=round(float(ende), 2))
(AUS / 'messung.json').write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding='utf-8'); print(json.dumps(res, ensure_ascii=False))
# Zeitleiste
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
from matplotlib.gridspec import GridSpec
n = len(SOLL); fig = plt.figure(figsize=(15, 6.2), facecolor='white'); gs = GridSpec(2, n, height_ratios=[1.15, 1.5], hspace=.12, wspace=.05)
cap = cv2.VideoCapture(str(H / 'spiel/dist/vid/weg.mp4'))
for i, (t, _) in enumerate(SOLL):
    cap.set(cv2.CAP_PROP_POS_MSEC, t * 1000); im = cap.read()[1]
    c = im if t > 3.99 else im[470:720, 520:760] if t > 3 else im[520:680, 565:715]
    c = im[0:720, 280:1000] if t > 3.99 else c; c = np.clip(cv2.resize(c, (300, 300)).astype(np.float32) * (1.6 if t > 3.99 else 2.4), 0, 255).astype(np.uint8)
    ax = fig.add_subplot(gs[0, i]); ax.imshow(c[..., ::-1]); ax.set_xticks([]); ax.set_yticks([]); ax.set_title(f'Schritt {i + 1}\n{t:.2f} s'.replace('.', ','), fontsize=10)
ax = fig.add_subplot(gs[1, :]); m = (tv > -.6) & (tv < 9)
ax.plot(tv[m], peg[m], color='#2a78d6', lw=1.4, label='gemessener Pegel am Ausgang')
for i, (t, _) in enumerate(SOLL): ax.axvline(t, color='#e34948', lw=1.2, ls='--', label='Fuß setzt im Film auf' if i == 0 else None)
ax.axvspan(5.85, 9, color='#eceae4', zorder=0); ax.text(5.95, ax.get_ylim()[1] * .9, 'Film zu Ende, Standbild Straße:\nkeine Schritte mehr', fontsize=10, va='top', color='#52514e')
ax.set_xlim(-.3, 8.5); ax.set_ylim(0); ax.set_xlabel('Zeit im Film (Sekunden)'); ax.set_yticks([]); ax.legend(loc='upper left', bbox_to_anchor=(.0, 1.02), frameon=False, fontsize=10)
for s in ('top', 'right', 'left'): ax.spines[s].set_visible(False)
fig.suptitle(f'Weg zur Party: {len(SOLL)} Auftritte im Film, {len(ist)} Schritte im Ton (größte Abweichung {max(map(abs, abw))} ms)', fontsize=13)
fig.savefig(AUS / 'zeitleiste.png', dpi=110, bbox_inches='tight')
