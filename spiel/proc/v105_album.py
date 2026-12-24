#!/usr/bin/env python3
"""PROBE album: Vorschaubogen für die Fotowand (dist/img/album.webp) und die Liste dazu (album_liste.js).
Nimmt alle Szenenbilder in der Reihenfolge von story.txt. Fassungen desselben Bilds (nur Gesicht, Hand oder Licht anders) werden zu einem Foto zusammengelegt;
gesehen ist es, sobald eine der Fassungen zu sehen war. Neu laufen lassen, wenn Bilder dazukommen: python3 proc/v105_album.py"""
import os, re, json, numpy as np
from PIL import Image
HIER = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); B, H, SPALTEN, GLEICH = 320, 180, 10, 13.0
text = open(f'{HIER}/story.txt').read(); liste = open(f'{HIER}/bilder.js').read()
datei = dict(re.findall(r'^\s*(\w+):\s*\{\s*datei:\s*"([^"]+)"', liste, flags=re.M))
AUS = re.compile(r'PROBE|EPILOG|FREITAG_|ERGEBNIS|BALKON_VORSCHAU|ERINNERUNG')
folge, im_spiel = [], True
for z in text.split('\n'):
    m = re.match(r'== (\w+)', z)
    if m: im_spiel = not AUS.match(m[1])
    m = re.match(r'\s*@bild\s+(\w+)', z)
    if m and im_spiel and m[1] in datei and m[1] not in folge: folge.append(m[1])
fotos = []   # [codes, Vorschaubild, klein]
for c in folge:
    i = Image.open(f'{HIER}/dist/{datei[c]}').convert('RGB'); w, h = i.size
    if w < 900: continue
    k = min(w / 16, h / 9); i = i.crop((int((w - 16 * k) / 2), int((h - 9 * k) / 2), int((w + 16 * k) / 2), int((h + 9 * k) / 2))).resize((B, H), Image.LANCZOS)
    s = np.asarray(i.resize((48, 27), Image.BOX), np.int16)
    da = next((f for f in fotos if np.abs(f[2] - s).mean() < GLEICH), None)
    if da: da[0].append(c)
    else: fotos.append([[c], i, s])
bogen = Image.new('RGB', (B * SPALTEN, H * -(-len(fotos) // SPALTEN)))
for n, (_, i, _s) in enumerate(fotos): bogen.paste(i, (n % SPALTEN * B, n // SPALTEN * H))
bogen.save(f'{HIER}/dist/img/album.webp', quality=74, method=6)
open(f'{HIER}/album_liste.js', 'w').write('// erzeugt von proc/v105_album.py: je Foto an der Wand die Bild-Codes, die dazugehören (Reihenfolge = Platz im Bogen img/album.webp)\nconst ALBUM = ' + json.dumps([' '.join(f[0]) for f in fotos]) + ';\n')
print(len(folge), 'Bilder,', len(fotos), 'Fotos,', os.path.getsize(f'{HIER}/dist/img/album.webp') // 1024, 'KB')
