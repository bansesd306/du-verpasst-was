"""Auswertung zu t_handy.py: Bögen zum Ansehen und eine Liste auffälliger Stellen, jede mit Zeit, Szene und Zeile in story.txt.

  python3 t_handy_aus.py ORDNER [--spalten 4] [--zeilen 6] [--ab SEK] [--bis SEK] [--nur auffaellig]

Loch    = ein Feld ist für einen Moment ganz schwarz, davor und danach nicht (fehlende Kachel, Bild verschwindet)
Blitz   = das ganze Bild springt für höchstens 0,2 s heller oder dunkler und wieder zurück
Schnitt = harter Wechsel von einem Bild zum nächsten (Philip: überblenden, Schnitt nur bei Schock) – Liste zum Durchsehen
Hänger  = länger als 5 s bewegt sich nichts, und das Spiel wartet auch auf keinen Tipp
"""
import json, pathlib, sys
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
a = sys.argv[1:]
def opt(n, d):
    if n in a: i = a.index(n); v = a[i + 1]; del a[i:i + 2]; return v
    return d
SP, ZE, AB, BIS, NUR = int(opt('--spalten', '4')), int(opt('--zeilen', '6')), float(opt('--ab', '0')), float(opt('--bis', '1e9')), opt('--nur', '')
O = pathlib.Path(a[0]); F = sorted((O / 'b').glob('*.jpg')); T = np.array([int(f.stem) / 1000 for f in F]); LG = [json.loads(z) for z in (O / 'lage.jsonl').read_text(encoding='utf-8').splitlines()]; LT = np.array([l['f'] for l in LG])
ort = lambda t: LG[max(0, int(np.searchsorted(LT, t, 'right')) - 1)] if len(LG) else {}
sag = lambda t: (lambda l: f"{t:7.2f} s  {l.get('lab', '')}:{l.get('z', '')} {l.get('uhr', '')} {l.get('bild', '')}{' Handy ' + l['handy'] if l.get('handy') else ''}")(ort(t))

# ---------- Auffälliges ----------
K = np.zeros((len(F), 12, 26), np.uint8); MI = np.zeros(len(F)); KL = np.zeros((len(F), 24, 52, 3), np.int16)
alt = O / 'merk.npz'; fertig = 0   # schon gelesene Bilder merken, ein Lauf hat schnell 50.000
if alt.exists():
    z = np.load(alt)
    if len(z['T']) <= len(F) and z['KL'].shape[1] == 24 and np.array_equal(z['T'], T[:len(z['T'])]): fertig = len(z['T']); K[:fertig], KL[:fertig], MI[:fertig] = z['K'], z['KL'], z['MI']
cv2.setNumThreads(1)
for i in range(fertig, len(F)):
    b = cv2.imread(str(F[i]), cv2.IMREAD_REDUCED_COLOR_4)
    if b is None: K[i], KL[i], MI[i] = K[i - 1], KL[i - 1], MI[i - 1]; continue
    b = b if b.shape[:2] == (96, 208) else cv2.resize(b, (208, 96), interpolation=cv2.INTER_AREA); K[i] = b.max(axis=2).reshape(12, 8, 26, 8).max(axis=(1, 3)); KL[i] = cv2.resize(b, (52, 24), interpolation=cv2.INTER_AREA); MI[i] = KL[i].mean()
if fertig < len(F): np.savez(alt, T=T, K=K, KL=KL.astype(np.uint8), MI=MI)
M = []; d = np.abs(np.diff(KL, axis=0)).mean(axis=(1, 2, 3)) if len(F) > 1 else np.zeros(0)
schwarz = K <= 12; hell = K >= 60
for i in range(1, len(F) - 1):   # Loch: davor hell, jetzt schwarz, spätestens nach 1,2 s wieder hell; und nicht das ganze Bild
    neu = schwarz[i] & hell[i - 1]
    if neu.sum() < 3 or schwarz[i].mean() > .93: continue
    j = np.searchsorted(T, T[i] + 1.2); zurueck = np.zeros_like(neu)
    for k in range(i + 1, min(j, len(F))): zurueck |= hell[k]
    w = neu & zurueck
    if w.sum() >= 3 and np.abs(KL[i - 1] - KL[min(len(F) - 1, max(i + 1, j - 1))]).mean() < 14: M.append((T[i], 'Loch', f'{int(w.sum())} von 312 Feldern', i))
for i in range(1, len(F) - 2):
    s = MI[i] - MI[i - 1]
    if abs(s) > 22:
        for k in range(i + 1, min(i + 8, len(F))):
            if T[k] - T[i] > .22: break
            if abs(MI[k] - MI[i - 1]) < 6: M.append((T[i], 'Blitz', f'{s:+.0f}', i)); break
for i in range(len(d)):
    if d[i] > 26 and T[i + 1] - T[i] < .25 and MI[i] > 8 and MI[i + 1] > 8 and (i == 0 or d[i - 1] < d[i] * .45) and (i + 1 >= len(d) or d[i + 1] < d[i] * .45): M.append((T[i + 1], 'Schnitt', f'{d[i]:.0f}', i + 1))
for i in range(len(LG) - 1):
    l, dauer = LG[i], LG[i + 1]['f'] - LG[i]['f']
    if dauer < 5 or l['weiter'] or l['wahl'] or l['schirm'] or l['menue'] or l['art']: continue
    u, o = np.searchsorted(T, [l['f'], LG[i + 1]['f']]); t = [l['f']] + [T[k + 1] for k in range(u, min(o, len(d))) if d[k] > .35] + [LG[i + 1]['f']]; p = max(np.diff(t)) if len(t) > 1 else 0
    if p > 5: M.append((l['f'], 'Hänger', f'{p:.1f} s ohne Bewegung' + (' im Schwarz' if l['schwarz'] else ''), int(u)))
M.sort(); alt = {}
for m in M:
    if m[1] in alt and m[0] - alt[m[1]] < .5: continue
    alt[m[1]] = m[0]; print(f'{m[1]:8}{m[2]:28}{sag(m[0])}')
j = json.loads((O / 'log.json').read_text(encoding='utf-8')) if (O / 'log.json').exists() else {'log': []}
for x in j['log']:
    if x['art'] != 'wahl': print('Protokoll', json.dumps(x, ensure_ascii=False)[:260])
s = [l for l in LG if l['uhr']]; print(f"{len(F)} Bilder, {T[-1] if len(T) else 0:.0f} s, {len(LG)} Lagen, Löcher {sum(m[1] == 'Loch' for m in M)}, Blitze {sum(m[1] == 'Blitz' for m in M)}, Schnitte {sum(m[1] == 'Schnitt' for m in M)}, Hänger {sum(m[1] == 'Hänger' for m in M)}")

# ---------- Bögen: jede Lage kurz bevor sie sich ändert, Doppelte weg ----------
try: S = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
except Exception: S = ImageFont.load_default()
if NUR: W = sorted({k for m in M if m[1] != 'Schnitt' for k in (max(0, m[3] - 1), m[3], min(len(F) - 1, m[3] + 1))})
else:
    W, letzt = [], None
    for i, l in enumerate(LG):
        ende = LG[i + 1]['f'] if i + 1 < len(LG) else T[-1]
        if ende - l['f'] < .28 or not AB <= ende <= BIS: continue
        k = int(np.searchsorted(T, ende - .06)) - 1
        if k < 0 or (letzt is not None and np.abs(KL[k] - KL[letzt]).mean() < 1.2): continue
        W.append(k); letzt = k
B, H = 416, 192; n = SP * ZE
for s in range(0, len(W), n):
    bogen = Image.new('RGB', (SP * B, ZE * (H + 17)), (40, 40, 46)); z = ImageDraw.Draw(bogen)
    for q, k in enumerate(W[s:s + n]):
        x, y = q % SP * B, q // SP * (H + 17); l = ort(T[k] - .05); b = Image.open(F[k]).convert('RGB'); b.thumbnail((B - 2, H)); bogen.paste(b, (x, y + 17)); z.text((x + 3, y + 1), f"{T[k]:.1f}s {l.get('lab', '')[:20]}:{l.get('z', '')} {l.get('uhr', '')[-5:]} {l.get('bild', '')[:9]}", font=S, fill=(235, 235, 160))
    p = O / f"bogen{'_auf' if NUR else ''}_{s // n + 1:02d}.jpg"; bogen.save(p, quality=72); print(p, len(W[s:s + n]))
