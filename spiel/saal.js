// =====================================================================
//  SAAL (Probe saal): Die drei Stunden Prüfung im Zeitraffer. Die Uhr an der Wand läuft, einer nach dem anderen gibt ab und ist weg, bis fast niemand mehr da ist.
//  Kein neues Bild: Das volle Bild (N25S) wird stellenweise vom leeren (N25LS, gleiche schreibende Hand) ersetzt. Danach geht es weiter mit N25L.
//  Skript: @saal SEKUNDEN Mo 11:50      Lagen in Bildpunkten von N25LS (1920 × 1080). N25S liegt um 0,75 % breiter im Bild, deshalb scaleX in probe.css
// =====================================================================
const Saal = (() => {
  const LEER = 'img/N25LS.webp', ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // ab wann (Anteil der Dauer), Geräusch, Umriss (x, y …) der Leute, die gehen; benachbarte Umrisse überlappen etwas
  const ZONEN = [
    [.06, 'schritte_holz', [795,440, 1122,440, 1122,700, 890,700, 890,600, 826,592, 795,560]],
    [.17, '', [1335,440, 1548,440, 1548,530, 1508,565, 1492,640, 1492,720, 1335,720]],
    [.27, 'tuer_klack', [0,430, 180,430, 235,640, 208,860, 208,990, 0,990]],
    [.36, '', [222,440, 418,440, 418,492, 397,532, 362,572, 340,612, 250,645, 222,645]],
    [.46, 'schritte_holz', [190,640, 325,610, 325,440, 674,440, 674,562, 632,590, 626,880, 600,1000, 190,1000]],
    [.57, '', [655,440, 832,440, 832,570, 850,600, 905,690, 935,690, 935,900, 600,900, 606,590, 655,550]],
    [.66, '', [1096,350, 1350,350, 1350,505, 1180,548, 1096,548]],
    [.76, 'tuer_klack', [1735,430, 1920,430, 1920,960, 1655,960, 1620,700, 1620,655, 1718,598, 1748,540]],
    [.81, 'blaettern', [1490,440, 1765,440, 1765,550, 1738,614, 1645,668, 1660,960, 1378,960, 1378,715, 1478,640, 1496,560]],
  ], WEICH = 14, UHR = { x: 1258.7, y: 186.4 };
  const bild = new Image(); let nr = 0;
  const an = () => Probe.an('saal');
  const zeiger = m => ({ h: (m % 720) * .5, m: (m % 60) * 6 });
  function stelle(e, m) { const z = zeiger(m); e.querySelector('.sa-h').setAttribute('transform', `rotate(${z.h.toFixed(1)})`); e.querySelector('.sa-m').setAttribute('transform', `rotate(${z.m.toFixed(1)})`); }
  // Ausschnitt aus dem leeren Bild mit weichem Rand: der Umriss liegt neben der Fläche, nur sein weicher Schatten fällt darauf
  function kachel(p) {
    const X = p.filter((_, i) => !(i % 2)), Y = p.filter((_, i) => i % 2), R = WEICH * 2, x = Math.max(0, Math.min(...X) - R), y = Math.max(0, Math.min(...Y) - R), b = Math.min(1920, Math.max(...X) + R) - x, h = Math.min(1080, Math.max(...Y) + R) - y;
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = b; c.height = h; g.shadowColor = '#000'; g.shadowBlur = WEICH; g.shadowOffsetX = 4000; g.beginPath();
    X.forEach((v, i) => { const rand = v <= 0 ? -60 : v >= 1920 ? 60 : 0; g.lineTo(v + rand - x - 4000, Y[i] - y); }); g.fill();
    g.shadowColor = 'transparent'; g.globalCompositeOperation = 'source-in'; g.drawImage(bild, x, y, b, h, 0, 0, b, h);
    c.style.cssText = `left:${x / 19.2}%;top:${y / 10.8}%;width:${b / 19.2}%;height:${h / 10.8}%`; return c;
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
      const zonen = (ruhig ? [] : ZONEN).map(([ab, ton, umriss]) => { const k = kachel(umriss); flaeche.appendChild(k); return { k, ab, ton, fertig: false }; });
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
