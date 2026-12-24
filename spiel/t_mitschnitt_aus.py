# Auswertung zu t_mitschnitt.py: Übersteuern, Lautstärkesprünge, Stille ohne Schwarz, lange Leerlaufstellen, Töne, die ins falsche Bild ragen, Aussetzer.
#   python3 t_mitschnitt_aus.py ORDNER [mehr Ordner …]
import json, sys, math, pathlib, bisect
db = lambda x: 20 * math.log10(max(x, 1e-6))
def z(ms): return f'{int(ms//60000)}:{ms/1000%60:04.1f}'
for o in sys.argv[1:]:
    m = json.load(open(pathlib.Path(o) / 'm.json')); P = m['pegel']; E = m['ev']; T = m['toene']
    print(f"\n===== {pathlib.Path(o).name}  {m['min']} min  {' → '.join(m['pfad'])}")
    t = [p[0] for p in P]
    def lage(ms):
        i = [e for e in E if e[0] <= ms]; b = next((e for e in reversed(i) if e[1] == 'bild'), None); x = next((e for e in reversed(i) if e[1] in ('text', 'wahl', 'karte', 'handy')), None); l = i[-1] if i else None
        return f"[{b[2] if b else '-'}] {('»' + x[2][:50] + '«') if x else ''} z{l[3] if l else ''} {l[4] if l else ''}"
    # gleitender Pegel 0,4 s
    n = 8; q = [p[2] ** 2 for p in P]; k = [0]
    for x in q: k.append(k[-1] + x)
    L = [db(math.sqrt((k[min(len(q), i + n)] - k[i]) / max(1, min(len(q), i + n) - i))) for i in range(len(q))]
    cl = [p for p in P if p[1] >= .98]; 
    if cl: print('  ÜBERSTEUERT:', len(cl), 'Messpunkte, z. B.', '; '.join(f"{z(p[0])} Spitze {p[1]} {lage(p[0])}" for p in cl[::max(1, len(cl)//6)][:6]))
    # Sprünge: 0,4 s vorher ↔ 0,4 s nachher
    sp = []
    for i in range(n, len(L) - n):
        d = L[i] - L[i - n]
        if d > 22 and L[i] > -26 and (not sp or t[i] - sp[-1][0] > 2500): sp.append((t[i], L[i - n], L[i]))
    print('  LAUT nach leise (>22 dB):', len(sp)); [print(f"    {z(a)} {b:.0f} → {c:.0f} dB  Ton: {', '.join(x['n'] for x in T if a - 500 <= x['t'] <= a + 500)}  {lage(a)}") for a, b, c in sp[:14]]
    ab = []
    for i in range(n, len(L) - n):
        d = L[i - n] - L[i]
        if d > 26 and L[i - n] > -34 and (not ab or t[i] - ab[-1][0] > 2500): ab.append((t[i], L[i - n], L[i]))
    print('  Harte Abbrüche (>26 dB in 0,4 s):', len(ab)); [print(f"    {z(a)} {b:.0f} → {c:.0f} dB  {lage(a)}") for a, b, c in ab[:14]]
    # Stille
    st = []; a = None
    for i, x in enumerate(L):
        if x < -62: a = a if a is not None else t[i]
        else:
            if a is not None and t[i] - a > 5000: st.append((a, t[i]))
            a = None
    print('  STILLE > 5 s:', len(st)); [print(f"    {z(a)}–{z(b)} ({(b-a)/1000:.0f} s)  {lage(a)}  bis  {lage(b)}") for a, b in st[:16]]
    # Leerlauf: lange nichts Neues (kein Ereignis)
    ll = [(E[i][0], E[i + 1][0]) for i in range(len(E) - 1) if E[i + 1][0] - E[i][0] > 11000]
    print('  LANGE NICHTS NEUES > 11 s:', len(ll)); [print(f"    {z(a)} {(b-a)/1000:.0f} s  {lage(a)}") for a, b in ll[:14]]
    au = [x for x in m['aussetzer'] if x[1] > 400]; print('  Aussetzer > 0,4 s:', len(au), '; '.join(f"{z(a)} {b} ms {lage(a)}" for a, b in au[:6]))
    if m['errs'] or m['flog']: print('  FEHLER', m['errs'][:4], m['flog'][:4])
