# Philip 29.11. (⚑-Runde, Punkt 8): Lynn blinzelt auch in den Nahbildern der Schwester-Geschichte (LNSn, LNSl1, LNSt, LNS).
# Augen-zu-Bild LNA4 wird auf jedes Nahbild ausgerichtet, nur die Augenpartie wird Overlay. Wiederholbar.
import cv2, numpy as np, sys, json, re
sys.path.insert(0, '/home/claude/game/proc')
from varianten import ausrichten, maske, speichere_overlay
O = '/home/claude/game/dist/img/'
zu = cv2.imread(O + 'LNA4.webp')
neu = {}
for basis in ['LNSn', 'LNSl1', 'LNSt', 'LNS']:
    b = cv2.imread(O + basis + '.webp')
    z = cv2.resize(zu, (b.shape[1], b.shape[0]), interpolation=cv2.INTER_LANCZOS4)
    v2, M = ausrichten(b, z); print(basis, np.round(M, 3).tolist())
    al = maske(b, v2, box=(0.38, 0.25, 0.62, 0.42), schwelle=14, wachsen=0.008)
    neu[basis + 'zz'] = {'basis': basis, 'box': speichere_overlay(v2, al, O + basis + 'zz.webp')}
    print(basis + 'zz', neu[basis + 'zz'])
p = '/home/claude/game/bilder.js'; s = open(p, encoding='utf-8').read()
m = re.search(r'const OVERLAYS = (\{.*?\});\n', s, re.S); ovs = json.loads(m.group(1)); ovs.update(neu)
s = s.replace(m.group(0), 'const OVERLAYS = ' + json.dumps(ovs, ensure_ascii=False) + ';\n')
open(p, 'w', encoding='utf-8').write(s)
