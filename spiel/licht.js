// =====================================================================
//  LICHT (Probe): Der Textkasten steht im Licht des Bildes. Aus dem unteren Teil jedes Bildes werden drei Farben gelesen (links, Mitte, rechts),
//  sie laufen weich über den Rand des Textkastens und der Antworten. Im Zimmer warm von der Lampe, auf der Party bunt, auf dem Balkon blau.
// =====================================================================
const Licht = (() => {
  // Farben aller Szenenbilder, vorher ausgerechnet (proc/v107_licht.py): sonst muss das Gerät jedes Bild beim Wechsel ein zweites Mal entpacken, das ruckelt
  const FEST = /*LICHT_FARBEN*/{}; const fach = {}; let flaeche = null;
  const ausTabelle = k => { const n = k.replace(/^.*\/|\.\w+$/g, ''), f = FEST[n] || FEST[n.replace(/p$/, '')]; return f && f.map(x => `hsl(${x[0]} ${x[1]}% ${x[2]}%)`); };
  function farbe(r, g, b) {   // Farbton bleibt, Helligkeit wird angeglichen: so ist der Rand in dunklen wie in hellen Bildern gleich gut zu sehen
    const x = Math.max(r, g, b), n = Math.min(r, g, b), d = x - n; let h = 0; if (d) h = x === r ? ((g - b) / d + 6) % 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4;
    const s = x ? d / x : 0; return `hsl(${Math.round(h * 60)} ${Math.round(Math.min(.9, s * 1.35) * 100)}% ${Math.round(58 + Math.min(12, x / 12))}%)`;
  }
  function lies(bild) {
    if (!flaeche) { flaeche = document.createElement('canvas'); flaeche.width = 24; flaeche.height = 14; }
    const g = flaeche.getContext('2d', { willReadFrequently: true }); g.drawImage(bild, 0, 0, 24, 14); const p = g.getImageData(0, 6, 24, 8).data;
    return [0, 1, 2].map(t => {   // kräftige und helle Stellen zählen mehr, sonst wird aus Lampe plus Schatten nur Grau
      let r = 0, gr = 0, b = 0, sum = 0; for (let y = 0; y < 8; y++) for (let x = t * 8; x < t * 8 + 8; x++) { const i = (y * 24 + x) * 4, hi = Math.max(p[i], p[i + 1], p[i + 2]), w = 4 + (hi - Math.min(p[i], p[i + 1], p[i + 2])) * hi / 60; r += p[i] * w; gr += p[i + 1] * w; b += p[i + 2] * w; sum += w; }
      return farbe(r / sum, gr / sum, b / sum);
    });
  }
  return {
    lies,   // für proc/v107_licht.py
    nimm(bild) {
      if (!bild || !Probe.an('licht') || !bild.naturalWidth) return; const k = bild.getAttribute('src');
      try { const f = fach[k] || (fach[k] = ausTabelle(k) || lies(bild)); [document.getElementById('textbox'), document.getElementById('wahl')].forEach(z => f.forEach((x, i) => z.style.setProperty('--licht' + (i + 1), x))); } catch (e) { /* Bild nicht lesbar: Rand bleibt, wie er ist */ }
    },
  };
})();
