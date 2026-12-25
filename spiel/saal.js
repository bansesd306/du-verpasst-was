// =====================================================================
//  SAAL (Probe saal): Die drei Stunden Prüfung im Zeitraffer. Die Uhr an der Wand läuft, einer nach dem anderen gibt ab und ist weg, bis fast niemand mehr da ist.
//  Kein neues Bild: Das volle Bild (N25S) wird stellenweise vom leeren (N25LS, gleiche schreibende Hand) ersetzt. Danach geht es weiter mit N25L.
//  Skript: @saal SEKUNDEN Mo 11:50      Lagen in Bildpunkten von N25LS (1920 × 1080). N25S liegt um 0,75 % breiter im Bild, deshalb scaleX in probe.css
// =====================================================================
const Saal = (() => {
  const LEER = 'img/N25LS.webp', ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // x, y, Breite, Höhe, ab wann (Anteil der Dauer), Geräusch
  const ZONEN = [
    [860, 440, 300, 230, .06, 'schritte_holz'], [1355, 440, 190, 220, .17], [0, 430, 235, 340, .27, 'tuer_klack'], [250, 440, 190, 170, .36],
    [180, 430, 490, 560, .46, 'schritte_holz'], [585, 440, 305, 440, .57], [1060, 350, 300, 250, .66], [1540, 420, 380, 540, .76, 'tuer_klack'], [1455, 440, 270, 420, .81, 'blaettern'],
  ], WEICH = 46, UHR = { x: 1258.7, y: 186.4 };
  const bild = new Image(); let nr = 0;
  const an = () => Probe.an('saal');
  const zeiger = m => ({ h: (m % 720) * .5, m: (m % 60) * 6 });
  function stelle(e, m) { const z = zeiger(m); e.querySelector('.sa-h').setAttribute('transform', `rotate(${z.h.toFixed(1)})`); e.querySelector('.sa-m').setAttribute('transform', `rotate(${z.m.toFixed(1)})`); }
  function kachel([x, y, b, h]) {
    const c = document.createElement('canvas'); c.width = b; c.height = h; const g = c.getContext('2d'); g.drawImage(bild, x, y, b, h, 0, 0, b, h); g.globalCompositeOperation = 'destination-in';
    [[b, 0, x <= 0, x + b >= 1920], [0, h, y <= 0, y + h >= 1080]].forEach(([gx, gy, randA, randB]) => {
      const l = g.createLinearGradient(0, 0, gx, gy), w = WEICH / (gx || gy); l.addColorStop(0, randA ? '#000' : 'transparent'); l.addColorStop(w, '#000'); l.addColorStop(1 - w, '#000'); l.addColorStop(1, randB ? '#000' : 'transparent'); g.fillStyle = l; g.fillRect(0, 0, b, h);
    });
    return c;
  }
  return {
    an,
    lege(innen, code, V) {
      if (code !== 'N25S' || !an()) return; if (!bild.src) bild.src = LEER;
      const e = document.createElement('div'); e.className = 'pr-saal'; const punkte = [...Array(12)].map((_, i) => `<path d="M0 -${i % 3 ? 30.5 : 31.5}V-${i % 3 ? 27 : 25}" transform="rotate(${i * 30})"/>`).join('');
      e.innerHTML = `<div></div><svg viewBox="-40 -40 80 80" style="left:${(UHR.x - 40) / 19.2}%;top:${(UHR.y - 40) / 10.8}%"><circle r="34.5" fill="#53677a"/><circle r="34.5" fill="url(#saG)"/><defs><radialGradient id="saG" cx=".45" cy=".35"><stop offset="0" stop-color="#6d8296"/><stop offset="1" stop-color="#4c5f72"/></radialGradient></defs><g stroke="#1c2833" stroke-width="1.7">${punkte}</g><g stroke="#10171f" stroke-linecap="round"><path class="sa-h" d="M0 4V-18" stroke-width="3.4"/><path class="sa-m" d="M0 5V-28" stroke-width="2.2"/></g><circle r="2.2" fill="#10171f"/></svg>`;
      stelle(e, V.uhr); innen.appendChild(e);
    },
    // Zeitraffer bis ziel (Minuten); uhr(m) stellt die Spieluhr. Steht mit, wenn das Spiel angehalten ist
    async leeren(sek, ziel, V, uhr) {
      const e = [...document.querySelectorAll('.ebene.an .pr-saal')].pop(), ich = ++nr; if (!e) { uhr(ziel); return; }
      try { await Promise.race([bild.decode(), Spiel.sichtWarte(4000)]); } catch (_) {}
      if (!bild.naturalWidth || !e.isConnected) { uhr(ziel); return; }
      const flaeche = e.querySelector('div'), dauer = (ruhig ? 4 : sek) * 1000, von = V.uhr, BLENDE = 1000 / dauer; let letzte = -1;
      const zonen = (ruhig ? [] : ZONEN).map(z => { const k = kachel(z); k.style.cssText = `left:${z[0] / 19.2}%;top:${z[1] / 10.8}%;width:${z[2] / 19.2}%;height:${z[3] / 10.8}%`; flaeche.appendChild(k); return { k, ab: z[4], ton: z[5], fertig: false }; });
      const ganz = bild.cloneNode(); ganz.alt = ''; flaeche.appendChild(ganz);   // am Ende das ganze Bild, damit der Übergang zu N25L nicht springt
      const start = Spiel.spielZeit();
      await new Promise(r => { (function bildweise() {
        if (ich !== nr || !e.isConnected) { r(); return; }
        const a = Math.min(1, (Spiel.spielZeit() - start) / dauer), sanft = a < .5 ? 2 * a * a : 1 - Math.pow(-2 * a + 2, 2) / 2, m = Math.round(von + (ziel - von) * sanft);
        if (typeof Tiefe !== 'undefined') Tiefe.stark(Math.max(0, 1 - a * 14));   // die Kamera kommt zur Ruhe, sonst passen die Bilder nicht aufeinander
        stelle(e, von + (ziel - von) * sanft); if (m !== letzte) { letzte = m; uhr(m); }
        zonen.forEach(z => { if (z.fertig || a < z.ab) return; if (z.ton) { Ton.spiele(z.ton, { vol: z.ton === 'blaettern' ? .3 : .22, dauer: 1.6, dumpf: z.ton !== 'blaettern' }); z.ton = null; } const d = Math.min(1, (a - z.ab) / BLENDE); z.k.style.opacity = (d * d * (3 - 2 * d)).toFixed(3); z.fertig = d >= 1; });
        if (a > .9 || ruhig) ganz.style.opacity = (ruhig ? a : (a - .9) / .1).toFixed(3);
        if (a >= 1) { r(); return; } requestAnimationFrame(bildweise);
      })(); });
    },
    weiter() { nr++; if (typeof Tiefe !== 'undefined') Tiefe.stark(1); },
  };
})();
