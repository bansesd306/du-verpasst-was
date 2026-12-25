#!/usr/bin/env python3
"""Bleibt nach einem Neustart etwas stehen? Startet jede Vorführung aus dem Probe-Menü, bricht sie mittendrin ab, springt in eine ruhige Szene
und vergleicht die Seite mit derselben Szene auf frischer Seite (Klassen, Kennungen, eingesetzte Stile).
Aufruf: python3 t_reste.py [--port 8820] [--teil 0/2] [KÜRZEL …]     Findet z. B. Hinweise, Nachbilder oder Filter, die ein Punkt nicht aufräumt."""
import re, sys
from concurrent.futures import ProcessPoolExecutor
from playwright.sync_api import sync_playwright
a = sys.argv[1:]; nimm = lambda n, d: a.pop(a.index(n) + 1) if n in a else d
PORT = nimm('--port', '8820'); TEIL = nimm('--teil', '0/1'); NUR = [x for x in a if not x.startswith('--')]; ZIEL, PROZESSE = 'L2', 3
BILD = """()=>{const R=new Set();for(const e of document.querySelectorAll('body *')){if(e.closest('#welt,#partikel,#handy,#probemenue,.pm,svg,#verlauf')&&!e.matches('#welt,#handy')||e.matches('#textbox *,script,style')||!e.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue;const k=[...e.classList].filter(x=>!(e.id==='handyknopf'&&x==='puls')).sort().join('.');R.add((e.tagName+(e.id?'#'+e.id:'')+(k?'.'+k:'')))}
  for(const q of ['#rahmen','#buehne','#kamera','#welt','#handy','#schwarz','#wahl','#textbox','body','html']){const e=document.querySelector(q);if(e)R.add('stil '+q+' '+(e.getAttribute('style')||'').replace(/--(licht\\d|h[rgb]):[^;]+;?|-?\\d+(\\.\\d+)?(px|%|deg|s)?/g,'').replace(/\\s+/g,' ').trim())}
  return [...R]}"""
def lauf(t):
    fund, fehler = {}, []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        def auf():
            s = b.new_context(viewport={'width': 833, 'height': 385}, has_touch=True, is_mobile=True).new_page(); s.on('pageerror', lambda e: fehler.append(str(e)[:140]))
            s.goto(f'http://localhost:{PORT}/index.html?probe=an&vorspann=aus'); s.wait_for_timeout(800); s.mouse.click(416, 300); s.wait_for_timeout(400); return s
        def ziel(s): s.evaluate("l=>Spiel._debug.neustart(l,V=>{V.uhr=1290;V.uhr_zeigen=true},true)", ZIEL); s.wait_for_timeout(1700); return set(s.evaluate(BILD))
        s = auf(); ziel(s); frisch = ziel(s) | ziel(s)   # dreimal und fünf Sekunden weiter: was die Szene ohnehin zeigt, zählt nicht
        for _ in range(10): s.wait_for_timeout(500); frisch |= set(s.evaluate(BILD))
        K = NUR or [k for k in s.evaluate("[...document.querySelectorAll('.pm-z')].filter(x=>x.querySelector('.pm-los')).map(x=>x.dataset.k)") if k not in ('englisch', 'vorspann')]
        i, n = map(int, TEIL.split('/')); K = K[i::n][t::PROZESSE]
        for k in K:
            try:
                s.evaluate("k=>document.querySelector(`.pm-z[data-k=\"${k}\"] .pm-los`).click()", k)
                for _ in range(8): s.wait_for_timeout(400); s.evaluate("()=>{if(document.querySelector('#weiter.an'))Spiel._debug.tippen()}")
                neu = ziel(s) - frisch
                if neu: s.wait_for_timeout(1500); neu &= set(s.evaluate(BILD))   # blendet es nur noch aus? Dann ist es kein Rest
                if neu: fund[k] = sorted(neu); s.context.close(); s = auf(); ziel(s); frisch |= ziel(s)
            except Exception as e: fehler.append(f'{k}: {str(e)[:90]}'); s.context.close(); s = auf(); ziel(s)
        b.close()
    return len(K), fund, fehler
if __name__ == '__main__':
    n = 0
    with ProcessPoolExecutor(PROZESSE) as e:
        for z, f, x in e.map(lauf, range(PROZESSE)):
            n += z
            for k, v in f.items(): print(f'{k}:', ' § '.join(v)[:420])
            for q in x: print('FEHLER', q)
    print(n, 'Vorführungen abgebrochen und verglichen')
