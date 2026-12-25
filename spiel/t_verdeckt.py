# Liegt irgendwo etwas über einem Knopf? Öffnet Menüseiten, Verlauf, Handy-Blick, Entscheidungen und fragt an der Mitte jedes sichtbaren Knopfs, was dort wirklich obenauf liegt.
#   python3 t_verdeckt.py [PORT] [BREITExHÖHE …]      Die Knöpfe der Testversion (Probe, Flagge, Sprung) werden vorher ausgeblendet.
import sys
from playwright.sync_api import sync_playwright
PORT = sys.argv[1] if len(sys.argv) > 1 else '8765'
GROESSEN = [tuple(map(int, g.split('x'))) for g in sys.argv[2:]] or [(833, 385), (667, 375), (844, 340)]
S = "localStorage.setItem('duverpasstwas_v1',JSON.stringify({enden:['Leiser','Blaues Licht','Montagabend'],abz:[],szenen:{TANZ:1,KUECHE:1,SEMINAR_FLASHBACK:1},bilder:{N02:1,N13:1},falle:{zu:1},warDa:true}))"
SEITEN = [('Menü', '0'), ('Hinter', 'Rahmen.hinterZeigen()'), ('Fenster', 'Rahmen.fensterZeigen()'), ('Zugleich', 'Rahmen.zugleichZeigen(true)'), ('Alle', 'Rahmen.alleZeigen(true)'), ('Handys', 'Rahmen.handysZeigen(true)'), ('Abzeichen', 'Rahmen.glanzVor()'), ('Fotowand', 'Rahmen.albumVor()'), ('Story', 'Rahmen.storyZeigen()'), ('Lesen', 'Album.schliessen();Lesen.oeffnen()'),
          ('Verlauf', "Spiel._debug.neustart('K1',null,true);setTimeout(()=>document.getElementById('verlaufknopf').click(),1500)"), ('Aufhören', "document.querySelector('#verlauf .v-auf').click()"),
          ('Blick', "Spiel._debug.neustart('K1',null,true);setTimeout(()=>document.getElementById('handyknopf').click(),2200)"), ('Wahl', "Spiel._debug.neustart('S18',null,true)")]
PRUEF = """() => { const aus = []; document.querySelectorAll('button,a,input').forEach(b => {
  const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (r.width < 4 || r.height < 4 || x < 0 || y < 0 || x > innerWidth || y > innerHeight || b.disabled) return;
  if (b.checkVisibility && !b.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return; const st = getComputedStyle(b); if (st.pointerEvents === 'none') return;
  const o = document.elementFromPoint(x, y); if (!o || o === b || b.contains(o) || o.contains(b) && o.closest('button,a') === b) return;
  const auf = o.closest('button'), ort = e => e.closest('.schirm,.schirm2,#album,#lesen,#aufhoeren,#handy,#storykarte,#topbar'), fest = auf && /^(vollbildknopf|zurueckknopf|verlaufknopf|handyknopf|spulknopf)$/.test(auf.id);
  if (!fest && !(auf && ort(auf) && ort(auf) === ort(b))) return;   // liegt eine ganze Seite darüber, ist das so gewollt
  aus.push((b.id || b.className || b.textContent).toString().slice(0, 30) + ' ← KNOPF ' + (auf.id || auf.className)); }); return aus; }"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required']); schlecht = 0
    for w, h in GROESSEN:
        c = b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True); s = c.new_page(); s.goto(f'http://localhost:{PORT}/index.html?vorspann=aus&probe=an'); s.evaluate(S); s.reload(); s.wait_for_timeout(900)
        s.add_style_tag(content='#probeknopf,#sprungknopf,#fehlerknopf,#stoppuhr{display:none!important}'); s.touchscreen.tap(w / 2, h * .8); s.wait_for_timeout(1500)
        for name, js in SEITEN:
            try:
                s.evaluate('()=>{' + js + '}'); s.wait_for_timeout({'Wahl': 9000, 'Blick': 3600, 'Verlauf': 2000}.get(name, 1300)); a = s.evaluate(PRUEF)
            except Exception as e: a = ['FEHLER ' + str(e)[:90]]
            schlecht += len(a); print(f'{w}x{h} {name}:', a or 'frei')
        c.close()
    print('Knöpfe unter Knöpfen:', schlecht); b.close()
