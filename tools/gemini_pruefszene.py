#!/usr/bin/env python3
"""Ein ganzes Gemini-Prüfpaket für eine Szene (Philip 28.11.): Video + Skript-Ausschnitt + Auftrag.

python3 tools/gemini_pruefszene.py NAME LABEL SEKUNDEN 'VARS-JSON' WAHLINDEX "Szenenbeschreibung (englisch)"
-> /mnt/project-files/gemini/pruefung/NAME_Video.mp4, NAME_skript.txt, NAME_AUFTRAG.md
Server auf 8765 muss laufen (spiel/dist). Skript-Ausschnitt = genau die Szenen (== …), die im Video vorkommen.
"""
import os, re, sys, glob, json, subprocess, shutil
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
AUS = '/mnt/project-files/gemini/pruefung/'
name, label, sek, vars_, wahl, besch = sys.argv[1:7]
tmp = f'/tmp/pruef_{name}'; shutil.rmtree(tmp, ignore_errors=True)
subprocess.run(['python3', 't_video.py', label, vars_, sek, tmp, '1280', '592', wahl], cwd=os.path.join(R, 'spiel'), check=True,
               stdout=subprocess.DEVNULL)
log = open(f'{tmp}/log.txt', encoding='utf-8').read()
L = open(os.path.join(R, 'spiel', 'story.txt'), encoding='utf-8').read().split('\n')
marken = [(i + 1, z[3:].strip()) for i, z in enumerate(L) if z.startswith('== ')]
besucht = []
for z in sorted({int(m) for m in re.findall(r' z(\d+) ', log)}):
    lb = [m for m in marken if m[0] <= z][-1][1]
    if lb not in besucht: besucht.append(lb)
if label not in besucht: besucht.insert(0, label)
subprocess.run(['python3', os.path.join(R, 'tools', 'gemini_pruefpaket.py'), name] + besucht, check=True)
fs = sorted(glob.glob(f'{tmp}/f/*.jpg')); ts = [float(os.path.basename(f).split('_')[1][:-4]) for f in fs]
with open(f'{tmp}/liste.txt', 'w') as o:
    for i, f in enumerate(fs):
        o.write(f"file '{f}'\nduration {max((ts[i + 1] - ts[i]) if i + 1 < len(fs) else .04, .001):.3f}\n")
    o.write(f"file '{fs[-1]}'\n")
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', f'{tmp}/liste.txt', '-vf', 'fps=30,format=yuv420p',
                '-c:v', 'libx264', '-crf', '23', '-preset', 'medium', '-movflags', '+faststart', f'{AUS}{name}_Video.mp4'], check=True)
fehler = log.count('PAGEERROR')
auftrag = f"""# Prüfpaket – {name.replace('_', ' ')}

**Anhängen (in dieser Reihenfolge):**
1. `{name}_Video.mp4`
2. `{name}_skript.txt`

```
I attached 2 files: (1) a screen recording of one scene from my visual novel "Du verpasst was." (a school project about FoMO, German text), played the way a player sees it; (2) the script of exactly this part of the game, with line numbers on the left. The top of the script file explains the script language; the "BILD-CODES" list says what each image code shows.

The scene: {besch} The text is clicked forward automatically at an even speed and the first option is always chosen. The recording has NO sound, so ignore audio.

Please watch the whole video carefully and act as a strict reviewer. List everything that looks wrong, unnatural or distracting, especially:
- jumps in brightness, colour, light or time of day between images
- images that don't match what is being said or what just happened (wrong place, wrong person, wrong mood, wrong object in hand)
- image changes that feel too abrupt, too frequent or too slow; moments where nothing happens on screen for too long
- facial expressions and mouth movement that look unnatural
- timing of pauses, text boxes and effects (fades, shaking, colour changes)
- anything that breaks immersion or feels unfinished

For EVERY point give: the timestamp in the video (mm:ss), what you see, the script line number(s) that cause it, and a concrete fix written in the script language (for example "replace '@bild X gesicht' in line 1234 with '@bild Y gesicht'", or "add '@warte .8' after line 1240"). Only use image codes from the BILD-CODES list.
Then give up to 5 ideas that would make this part feel better, again tied to line numbers.
Do not rewrite the dialogue itself. Answer in German. Sort by importance, most important first.
```

**Danach:** Geminis Antwort komplett in den Chat kopieren. Claude prüft jeden Punkt im Spiel und baut ein, was stimmt. Textänderungen nur mit deinem Okay.
"""
open(f'{AUS}{name}_AUFTRAG.md', 'w', encoding='utf-8').write(auftrag)
print(name, 'Szenen:', ' '.join(besucht), '| Video', round(ts[-1]), 's | JS-Fehler', fehler)
