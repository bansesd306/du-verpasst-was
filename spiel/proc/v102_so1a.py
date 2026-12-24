#!/usr/bin/env python3
"""SO1a (Sonntag 09:00) neu aus SO1b – Philips ⚑ vom 29.11. („Bildfehler beim Fenster“, „um 9 sollte keine Lampe brennen“).

SO1a hatte links unten im Fenster ein Stück Nacht und die Schreibtischlampe war an. SO1b zeigt dasselbe Zimmer ohne beides.
Die Morgenfarbe (kühler, etwas dunkler) kommt als Kennlinie je Farbkanal aus der rechten Bildhälfte des alten SO1a,
die von Lampe und Fensterfehler nicht betroffen ist. Wiederholbar: Original liegt in bilder_neu/v102_vorher/.
"""
import shutil
from pathlib import Path
import numpy as np
from PIL import Image

HIER = Path(__file__).resolve().parent.parent
ZIEL = HIER / "dist/img/SO1a.webp"
ALT = HIER / "bilder_neu/v102_vorher/SO1a.webp"

if not ALT.exists():
    ALT.parent.mkdir(exist_ok=True)
    shutil.copy2(ZIEL, ALT)

alt = np.asarray(Image.open(ALT).convert("RGB"))
neu = np.asarray(Image.open(HIER / "dist/img/SO1b.webp").convert("RGB")).copy()
RECHTS = 1080
for kanal in range(3):
    von = neu[:, RECHTS:, kanal].ravel()
    nach = alt[:, RECHTS:, kanal].ravel()
    anzahl = np.bincount(von, minlength=256)
    mittel = np.bincount(von, weights=nach, minlength=256) / np.maximum(anzahl, 1)
    stufen = np.where(anzahl > 200)[0]
    kurve = np.polyfit(stufen, mittel[stufen], 3, w=np.sqrt(anzahl[stufen]))
    kennlinie = np.clip(np.polyval(kurve, np.arange(256)), 0, 255).round().astype(np.uint8)
    neu[..., kanal] = kennlinie[neu[..., kanal]]
Image.fromarray(neu).save(ZIEL, quality=88, method=6)
print("SO1a neu:", ZIEL.stat().st_size, "Byte")
