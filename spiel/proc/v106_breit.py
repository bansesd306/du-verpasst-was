#!/usr/bin/env python3
"""PROBE breit (24.12.): Wo sind im Bild die Köpfe? Daraus rechnet breit.js, wie weit ein Bild am breiten Handy
größer werden darf, ohne dass ein Kopf angeschnitten wird oder unter dem Textkasten verschwindet.

  python3 proc/v106_breit.py MODELLORDNER bilder.json KONTROLLORDNER

Modelle (frei, Google MediaPipe, storage.googleapis.com/mediapipe-models): blaze_face_full_range.tflite,
blaze_face_short_range.tflite, selfie_multiclass_256x256.tflite. Schreibt breit_koepfe.json:
Bilddatei -> [oberster Scheitel, unterstes Kinn] in Anteilen der Bildhöhe (null = kein Gesicht).
Von Hand Festgelegtes steht in HAND und gewinnt.
"""
import json, sys
from pathlib import Path
import cv2, numpy as np, mediapipe as mp
from mediapipe.tasks import python as mpt
from mediapipe.tasks.python import vision

H = Path(__file__).resolve().parent.parent; M = Path(sys.argv[1]); LISTE = json.load(open(sys.argv[2])); AUS = Path(sys.argv[3]); AUS.mkdir(exist_ok=True)
fd = [vision.FaceDetector.create_from_options(vision.FaceDetectorOptions(base_options=mpt.BaseOptions(model_asset_path=str(M / f'blaze_face_{n}_range.tflite')), min_detection_confidence=s)) for n, s in (('full', .5), ('short', .5))]
sg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(base_options=mpt.BaseOptions(model_asset_path=str(M / 'selfie_multiclass_256x256.tflite')), output_category_mask=True))
bild = lambda a: mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(a))

def gesichter(a):
    h, w = a.shape[:2]; k = []
    for x0, y0, x1, y1 in [(0, 0, w, h)] + [(x, 0, x + h, h) for x in (0, (w - h) // 2, w - h)] + [(x, y, x + h // 2, y + h // 2) for y in (0, h // 4, h // 2) for x in range(0, w - h // 2 + 1, h // 4)]:
        klein = x1 - x0 < h
        for d in (fd[1:] if klein else fd):
            for r in d.detect(bild(a[y0:y1, x0:x1])).detections:
                b = r.bounding_box; s = r.categories[0].score
                if s < (.72 if klein else .55): continue
                k.append((s, x0 + b.origin_x, y0 + b.origin_y, b.width, b.height))
    k.sort(reverse=True); raus = []
    for s, x, y, bw, bh in k:
        if all(max(0, min(x + bw, X + W) - max(x, X)) * max(0, min(y + bh, Y + G) - max(y, Y)) < .25 * min(bw * bh, W * G) for _, X, Y, W, G in raus): raus.append((s, x, y, bw, bh))
    return raus

def kopf(a, f):
    """Scheitel mit Haaren und Kinn: Ausschnitt um das Gesicht, nach Haaren und Haut getrennt."""
    h, w = a.shape[:2]; _, x, y, bw, bh = f; m = max(bw, bh); cx, cy = x + bw / 2, y + bh / 2; r = m * 1.7
    x0, y0, x1, y1 = [int(v) for v in (max(0, cx - r), max(0, cy - r), min(w, cx + r), min(h, cy + r))]
    k = sg.segment(bild(a[y0:y1, x0:x1])).category_mask.numpy_view().squeeze()
    s0, s1 = int(max(0, x - bw * .1 - x0)), int(min(k.shape[1], x + bw * 1.1 - x0)); sp = k[:, s0:s1]
    kopfz = ((sp == 1) | (sp == 3)).mean(1) > .12; mitte = int(min(max(cy - y0, 0), k.shape[0] - 1)); o = mitte
    while o > 0 and kopfz[o - 1]: o -= 1
    haut = (sp == 3).mean(1) > .1; u = mitte
    while u < len(haut) - 1 and haut[u + 1]: u += 1
    ob = min(y0 + o, y - bh * .12); ob = max(ob, y - bh * .95); un = min(max(y0 + u, y + bh * .95), y + bh * 1.3)
    return max(0, ob) / h, min(h, un) / h

erg = {}; bilder = {}
for code, e in LISTE.items(): bilder.setdefault(e['d'], code)
for d, code in bilder.items():
    f = H / 'dist' / d
    if not f.exists(): continue
    a = cv2.cvtColor(cv2.imread(str(f)), cv2.COLOR_BGR2RGB); h, w = a.shape[:2]
    if abs(w / h - 16 / 9) > .06: continue
    if w > 1600: a = cv2.resize(a, (1600, 900), interpolation=cv2.INTER_AREA)
    k = [(g, *kopf(a, g)) for g in gesichter(a)]
    erg[d] = [round(min(x[1] for x in k), 3), round(max(x[2] for x in k), 3)] if k else None
    v = cv2.cvtColor(a, cv2.COLOR_RGB2BGR)
    for g, o, u in k:
        _, x, y, bw, bh = [int(z) for z in g]; cv2.rectangle(v, (x, y), (x + bw, y + bh), (0, 255, 255), 3)
        cv2.line(v, (x - 30, int(o * 900)), (x + bw + 30, int(o * 900)), (0, 0, 255), 6); cv2.line(v, (x - 30, int(u * 900)), (x + bw + 30, int(u * 900)), (0, 255, 0), 6)
    v = cv2.resize(v, (400, 225), interpolation=cv2.INTER_AREA); cv2.putText(v, code, (6, 24), 0, .75, (0, 0, 0), 4); cv2.putText(v, code, (6, 24), 0, .75, (255, 255, 255), 2); cv2.imwrite(str(AUS / f'{code}.jpg'), v)
json.dump(erg, open(AUS / 'roh.json', 'w'), indent=0); print(len(erg), 'Bilder,', sum(v is None for v in erg.values()), 'ohne Gesicht')

# Von Hand nach den Kontrollbildern: Bilder, die ineinander überblenden, bekommen denselben Ausschnitt (sonst springt es).
# [so weit oben beginnt Wichtiges, so weit unten endet Wichtiges]; None = kein Mensch, mittig vergrößern. Erste Zeile, die passt, gilt.
HAND = [(r'LP6|N38c|N38a', [0, 1]), (r'LP\d|N38', [.03, .6]), (r'N35fz?$|MIA_GENn', [0, .74]), (r'TVn', [.05, .73]), (r'MIA_SELFIE', [.17, .7]),
        (r'N35|MIA_|MM\d|MK\d|MD\d|N32b|TV\d', [.03, .57]), (r'N14|LN[A-Z]|N15|N19|N34L|N36Z', [.03, .6]), (r'N34S5', [.15, .55]), (r'N34|N29b|BALKON_(AUSSEN|LEER)|BR$', [.4, .8]), (r'BALKON_GRUPPE', [.2, .45]),
        (r'N36|A1$|AO4|H36|HB1|HW_TUER|N33|FEUER', [.3, .8]), (r'N17|N18|N20|N21|B09|FL\d|SP1|B12T', [.2, .6]), (r'B12[AB]', [.06, .5]), (r'B12', [.07, .66]), (r'N13|N26', [.17, .55]), (r'N32d|N32e', [.19, .57]), (r'N32c', [.1, .9]),
        (r'LENA_NAH', [.08, .6]), (r'LENA_FEGT', [.1, .6]), (r'N27', [.2, .45]), (r'N28', [.3, .65]), (r'N25B', [.1, .97]), (r'N25', [.17, .95]), (r'N0[27]', [.35, 1]), (r'K10|TAG1|L7', [.3, 1]), (r'B05|L4$|N03|N04|MO_KAFFEE|TORTE|N30', [.25, 1]),
        (r'N31|N09|SO1', [.25, .95]), (r'N29n', [.35, .95]), (r'LD1', [.05, .6]), (r'N37', [.05, .95]), (r'TIM_FEIER_1', [.07, .5]), (r'TIM_FEIER_3', [.06, .66]), (r'TIM_FEIER_4', [.07, .61]), (r'TIM2|TIM_FEIER_2', [.12, .76]), (r'TIM_SCHLAEFT', [.02, .6]), (r'A1W', [.17, .6]),
        (r'B1[0456]|HAUS|W0|TREPPE|N16|N06|N08|T$|N1L?$|SO$|SO_ICH|K12|L4b', None)]
import re
raus = {}
for f in sorted((H / 'dist/img').glob('*.webp')):
    d = f'img/{f.name}'; h = next((v for m, v in HAND if re.match(m, f.stem)), 'offen')
    if h == 'offen':
        if d in erg: print('nicht von Hand geprüft:', f.stem, erg[d]); h = erg[d]
        else: continue
    if h: raus[d] = h
(H / 'breit_koepfe.json').write_text(json.dumps(raus, separators=(',', ':')), encoding='utf-8'); print(len(raus), 'Einträge')
