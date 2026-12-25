"""PROBE tiefe (24.12.2026): Tiefenkarten für alle Szenenbilder, einmalig am Rechner berechnet, kostenlos.
Modell: Depth Anything V2 Small (Apache 2.0) als ONNX, von Qualcomm AI Hub Models bereitgestellt:
https://qaihub-public-assets.s3.us-west-2.amazonaws.com/qai-hub-models/models/depth_anything_v2/releases/v0.70.0/depth_anything_v2-onnx-float.zip
    python3 proc/v105_tiefe.py MODELL.onnx [CODE …]      (ohne CODE: alle Bilder aus story.txt)
Schreibt bilder_neu/tiefe/<Datei>.webp (480 × 270, hell = nah) und dist/app/tiefe.json (alle Karten in einer Datei, dazu je Bild die Ebene, die beim Schwenk stillsteht).
Bilder derselben Einstellung (andere Mimik, andere Pose) bekommen dieselbe Skala, sonst springt es beim Überblenden."""
import base64, io, json, pathlib, re, sys
import numpy as np
from PIL import Image, ImageFilter
H = pathlib.Path(__file__).resolve().parent.parent; W, HH = 480, 270
ZIEL = H / 'bilder_neu' / 'tiefe'; ZIEL.mkdir(parents=True, exist_ok=True)
js = (H / 'bilder.js').read_text(encoding='utf-8'); story = (H / 'story.txt').read_text(encoding='utf-8')
info = json.loads(pathlib.Path(sys.argv[2]).read_text()) if len(sys.argv) > 2 and sys.argv[2].endswith('.json') else None
codes = [k for k in dict.fromkeys(re.findall(r'^\s*@bild\s+(\S+)', story, re.M)) if k in info]
dateien = {}
for k in codes: dateien.setdefault(info[k]['d'], []).append(k)
ov = {}   # Mund- und Augenbilder: Kasten je Grundbild
for k, b, box in re.findall(r'"(\w+)": \{"basis": "(\w+)", "box": \[([\d., ]+)\]', js): ov.setdefault(b, []).append([float(x) for x in box.split(',')])
FERN = {'K12', 'K12N', 'L4b', 'SO1a', 'SO1b', 'SO1d'}   # hier liegt etwas Bewegtes genau auf dem Fenster: die Ferne steht still, der Rand bewegt sich

import onnxruntime as ort
s = None
def rechne(d):
    global s
    f = pathlib.Path('/tmp/tiefe/npy'); f.mkdir(parents=True, exist_ok=True); f = f / (pathlib.Path(d).stem + '.npy')
    if f.exists(): return np.load(f)
    if s is None: s = ort.InferenceSession(sys.argv[1], providers=['CPUExecutionProvider'])
    im = Image.open(H / 'dist' / d).convert('RGB').resize((518, 518), Image.BICUBIC)
    t = s.run(None, {s.get_inputs()[0].name: (np.asarray(im, dtype=np.float32) / 255).transpose(2, 0, 1)[None]})[0].squeeze()
    np.save(f, t.astype(np.float32)); return t
klein = {}; tief = {}
for n, d in enumerate(dateien):
    t = Image.fromarray(rechne(d)).resize((W, HH), Image.BILINEAR); tief[d] = np.asarray(t)
    klein[d] = np.asarray(Image.open(H / 'dist' / d).convert('L').resize((64, 36), Image.BILINEAR), dtype=np.float32)
# Gruppen: gleiche Einstellung = kleines Graubild fast gleich
gruppen = []
for d in dateien:
    for g in gruppen:
        if any(np.abs(klein[d] - klein[x]).mean() < 9 for x in g): g.append(d); break
    else: gruppen.append([d])
aus = {}
for g in gruppen:
    ref = tief[g[0]]; lo, hi = np.percentile(ref, [1, 99]); spanne = max(hi - lo, 1e-3)
    fertig = {}
    for d in g:
        t = tief[d]
        if d != g[0]:   # auf die Skala des ersten Bilds bringen
            a, b = np.polyfit(t.ravel()[::7], ref.ravel()[::7], 1); t = a * t + b if a > 0 else t
        fertig[d] = np.clip((t - lo) / spanne, 0, 1)
    werte = []
    for d in g:
        for k in dateien[d]:
            for x, y, w, h in ov.get(k, []): werte.append(np.median(fertig[d][int(y * HH):max(int(y * HH) + 1, int((y + h) * HH)), int(x * W):max(int(x * W) + 1, int((x + w) * W))]))
    if any(k in FERN for d in g for k in dateien[d]): fokus = float(np.percentile(fertig[g[0]], 12))
    elif werte: fokus = float(np.median(werte))
    else: fokus = float(np.percentile(fertig[g[0]], 65))
    for d in g:
        im = Image.fromarray((fertig[d] * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(.7))   # Vordergrund minimal breiter: gedehnt wird dann der Hintergrund, nie das Gesicht
        b = io.BytesIO(); im.save(b, 'WEBP', quality=78, method=6); (ZIEL / (pathlib.Path(d).stem + '.webp')).write_bytes(b.getvalue())
        aus[d] = [round(fokus, 3), base64.b64encode(b.getvalue()).decode()]
# N14wz (Lynn dreht den Kopf, steht nur als Zwischenbild in bilder.js, nicht in der Geschichte): links ohne Hand wie LNL2, sonst wie N14w2. Ohne Karte ging die Lampe dort kurz aus
if 'img/N14w2.webp' in aus and 'img/LNL2.webp' in aus:
    a, b = (np.asarray(Image.open(ZIEL / f'{n}.webp').convert('L'), dtype=np.uint16) for n in ('LNL2', 'N14w2')); m = np.zeros((HH, W), np.uint8); m[:, :int(W * .285)] = 255
    m = np.asarray(Image.fromarray(m).filter(ImageFilter.GaussianBlur(5)), dtype=np.uint16); f = io.BytesIO(); Image.fromarray(((a * m + b * (255 - m)) // 255).astype(np.uint8)).save(f, 'WEBP', quality=60, method=6)
    (ZIEL / 'N14wz.webp').write_bytes(f.getvalue()); aus['img/N14wz.webp'] = [aus['img/N14w2.webp'][0], base64.b64encode(f.getvalue()).decode()]
(H / 'dist' / 'app' / 'tiefe.json').write_text(json.dumps(aus, separators=(',', ':')))
print(len(aus), 'Karten,', len(gruppen), 'Einstellungen,', round((H / 'dist' / 'app' / 'tiefe.json').stat().st_size / 1e6, 2), 'MB'); print(max(gruppen, key=len)[:6], [round(aus[g[0]][0], 2) for g in gruppen][:20])
