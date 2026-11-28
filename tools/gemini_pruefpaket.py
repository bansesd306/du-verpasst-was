#!/usr/bin/env python3
"""Prüfpaket für Gemini (Philip 28.11.): Skript-Ausschnitt einer Szene mit Zeilennummern + Legende der Bild-Codes.

python3 tools/gemini_pruefpaket.py NAME VON_LABEL [BIS_LABEL ...]
  -> /mnt/project-files/gemini/pruefung/NAME_skript.txt
Nimmt jede genannte Szene (== LABEL) bis zur nächsten ==-Marke; mehrere Labels = mehrere Abschnitte.
Das Video dazu macht spiel/t_video.py, den Auftrag schreibt Claude (Vorlage unten: AUFTRAG).
"""
import os, re, sys
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
ST = open(os.path.join(R, 'spiel', 'story.txt'), encoding='utf-8').read().split('\n')
BJ = open(os.path.join(R, 'spiel', 'bilder.js'), encoding='utf-8').read()
KOPF = '\n'.join(ST[:30])

def abschnitt(label):
    i = next(n for n, z in enumerate(ST) if z.strip() == '== ' + label)
    j = next((n for n in range(i + 1, len(ST)) if ST[n].startswith('== ')), len(ST))
    return i, j

def main():
    name, labels = sys.argv[1], sys.argv[2:]
    teile, codes = [], []
    for lb in labels:
        i, j = abschnitt(lb)
        teile.append('\n'.join(f'{n + 1:5d}  {ST[n]}' for n in range(i, j)))
        for z in ST[i:j]:
            for c in re.findall(r'@(?:bild|zeitraffer|hintergrund)\s+([A-Za-z0-9_ ]+)', z):
                codes += [w for w in c.split() if re.match(r'^[A-Z][A-Za-z0-9_]*$', w)]
    leg = []
    for c in dict.fromkeys(codes):
        m = re.search(r'\n\s*' + re.escape(c) + r'\s*:\s*\{[^}]*?text:\s*"([^"]*)"', BJ)
        if m: leg.append(f'  {c:9s} {m.group(1)}')
    out = '/mnt/project-files/gemini/pruefung/'; os.makedirs(out, exist_ok=True)
    p = out + name + '_skript.txt'
    open(p, 'w', encoding='utf-8').write(
        'SKRIPT-SPRACHE (Erklärung)\n' + KOPF + '\n\nBILD-CODES IN DIESER SZENE\n' + '\n'.join(leg) +
        '\n\nSKRIPT-AUSSCHNITT (Zeilennummer links)\n' + '\n\n'.join(teile) + '\n')
    print(p, sum(t.count('\n') + 1 for t in teile), 'Zeilen,', len(leg), 'Bild-Codes')

if __name__ == '__main__': main()
