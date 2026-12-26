// =====================================================================
//  SUCHE (Probe suche): Nach der Party. Er macht die Fotos aus der Gruppe groß und sucht sich, Gesicht für Gesicht. Auf dem Sofafoto ist neben Lynn ein Platz frei.
//  Skript: @handy suche … @handy suche aus      Nimmt die letzten drei Fotos im offenen Chat. Orte in Anteilen des Bildes: [x, y, Stehzeit]
// =====================================================================
const Suche = (() => {
  const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches, NAH = 4.7;
  const ORTE = {
    N32c: [[.10, .46, .2], [.27, .44, .16], [.64, .43, .16], [.87, .42, .3]],
    N32d: [[.36, .45, .14], [.62, .41, .14], [.88, .38, .75]],   // hinten im Dunkeln steht einer mit dem Rücken zur Kamera
    N27: [[.17, .35, .3], [.28, .33, .22], [.37, .36, .22], [.465, .33, .22], [.555, .37, .22], [.64, .38, .22], [.72, .39, .9], [.9, .5, 0, 2.2]],   // Lynn, dann der freie Platz
  };
  const an = () => Probe.an('suche'); let el = null;
  // Punkt (x, y) des Bildes in die Mitte; über den Rand des Bildes hinaus geht es wie in der Galerie nicht
  function lage(b, x, y, z, sek) {
    const B = el.offsetWidth, H = el.offsetHeight, w = B * z, h = B * b.naturalHeight / b.naturalWidth * z, innen = (g, r) => g <= r ? 0 : (g - r) / 2;
    const dx = Math.max(-innen(w, B), Math.min(innen(w, B), (.5 - x) * w)), dy = Math.max(-innen(h, H), Math.min(innen(h, H), (.5 - y) * h));
    b.style.transitionDuration = (ruhig ? 0 : sek) + 's'; b.style.transform = `translate(-50%,-50%) translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(${z})`;
  }
  return {
    an, get offen() { return !!el; },
    async zeige(screen, fotos, warte) {
      this.weg(); const gut = fotos.filter(m => ORTE[m.bild] && BILDER[m.bild]).slice(-3); if (!gut.length) return;
      el = document.createElement('div'); el.className = 'pr-suche'; el.innerHTML = '<div class="su-kopf"><i></i><span><b></b><small></small></span></div>'; const mein = el;
      const bilder = gut.map(m => { const b = new Image(); b.alt = ''; b.src = BILDER[m.bild].datei; return b; });
      await Promise.race([Promise.all(bilder.map(b => b.decode().catch(() => {}))), Spiel.sichtWarte(3000)]);
      if (mein !== el) return; screen.appendChild(el); void el.offsetWidth; el.classList.add('an');
      for (let i = 0; i < gut.length; i++) {
        const m = gut[i], b = bilder[i], letztes = i === gut.length - 1; if (!b.naturalWidth) continue; if (ruhig && !letztes) continue;
        el.querySelector('b').textContent = m.von; el.querySelector('small').textContent = 'Heute, ' + m.zeit; el.querySelectorAll('img.da').forEach(a => { a.classList.remove('da'); a.classList.add('fort'); setTimeout(() => a.remove(), 500); });
        el.insertBefore(b, el.firstChild); lage(b, .5, .5, 1, 0); void b.offsetWidth; b.classList.add('da'); await warte(i ? 420 : 750);
        for (const [x, y, steht, sek] of ruhig ? ORTE[m.bild].slice(-1) : ORTE[m.bild]) { const s = sek || .36; lage(b, x, y, NAH, s); await warte((s + steht) * 1000); }
        if (!letztes) { lage(b, .5, .5, 1, .26); await warte(280); }
      }
    },
    async zu(warte) { if (!el) return; const b = el.querySelector('img.da'); if (b) lage(b, .5, .5, 1, .5); await warte(650); if (el) el.classList.remove('an'); await warte(320); this.weg(); },
    weg() { if (el) el.remove(); el = null; },
  };
})();
