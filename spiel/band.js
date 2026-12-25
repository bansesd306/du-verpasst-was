// =====================================================================
//  BAND (Probe): „Nochmal“ spult das Wochenende zurück.
//  Während des Spiels merkt sich das Spiel, welche Bilder wann zu sehen waren (V.band). Wer am Ende „Nochmal“ drückt, sieht sie rückwärts durchlaufen,
//  die Uhr dreht sich von Montag auf Freitag 20:04 zurück, dann ist man wieder am Anfang. Die Bilder gehen weich ineinander über, nichts blitzt.
//  Vorbereitet wird schon auf den Endseiten: kleine Kopien (480 × 270), damit am Handy nichts stockt. Antippen überspringt.
// =====================================================================
const Band = (() => {
  const RUHIG = matchMedia('(prefers-reduced-motion:reduce)').matches, HOECHSTENS = 64, B = 480, H = 270, TAGE = ['Freitag', 'Samstag', 'Sonntag', 'Montag'];
  let bilder = null, lauf = 0, seite = null;
  function merke(V, code, e) {
    if (!V || !e || !e.datei || V.uhr > 3 * 1440 + 1439) return; const b = V.band || (V.band = []), l = b[b.length - 1]; if (l && l[1] === code) return;
    b.push([Math.round(V.uhr), code]); if (b.length > 420) b.splice(1 + Math.floor(Math.random() * 400), 1);
  }
  function auswahl(band) {   // gleichmäßig über das Wochenende verteilt, das erste und das letzte Bild sind immer dabei; Gesichtswechsel desselben Bildes fallen heraus
    const l = band.filter((x, i) => !i || x[1].slice(0, 3) !== band[i - 1][1].slice(0, 3) || x[0] - band[i - 1][0] > 9); if (l.length <= HOECHSTENS) return l;
    return Array.from({ length: HOECHSTENS }, (_, i) => l[Math.round(i * (l.length - 1) / (HOECHSTENS - 1))]);
  }
  async function vorbereiten(V, datei) {
    bilder = null; if (RUHIG || !Probe.an('band') || !V || !V.band || V.band.length < 6) return; const nr = ++lauf, fertig = [];
    const wahl = auswahl(V.band), folge = [];   // erst jedes achte Bild, dann dazwischen: Wer schnell auf „Nochmal“ drückt, sieht trotzdem das ganze Wochenende
    [8, 4, 2, 1].forEach(s => { for (let i = 0; i < wahl.length; i += s) if (!folge.includes(i)) folge.push(i); });
    for (const i of folge) {
      const [uhr, code] = wahl[i];
      const im = new Image(); im.src = datei(code); try { await im.decode(); } catch (e) { continue; } if (nr !== lauf) return;
      const c = document.createElement('canvas'); c.width = B; c.height = H; const g = c.getContext('2d'), k = Math.max(B / im.naturalWidth, H / im.naturalHeight); g.drawImage(im, (B - im.naturalWidth * k) / 2, 0, im.naturalWidth * k, im.naturalHeight * k);
      fertig.push([uhr, c, i]); await new Promise(r => setTimeout(r, 25)); if (nr !== lauf) return;
      bilder = fertig;
    }
  }
  const zwei = n => String(n).padStart(2, '0');
  // läuft rückwärts; weich = Bilder mischen sich, dadurch ändert sich die Helligkeit nie schlagartig
  async function zurueck(ziel) {
    const l = bilder && bilder.slice().sort((a, b) => a[2] - b[2]); bilder = null; lauf++; if (!l || l.length < 6) return false; const nr = lauf;
    seite = document.createElement('div'); seite.className = 'bandlauf'; seite.innerHTML = '<canvas width="960" height="540"></canvas><canvas class="ba-rand" width="24" height="120"></canvas><canvas class="ba-rand r" width="24" height="120"></canvas><div class="ba-linien"></div><div class="ba-uhr"><b></b><span></span></div><div class="ba-zeichen"><svg viewBox="0 0 24 24"><path d="M11.5 6.5 5.5 12l6 5.5zM19 6.5 13 12l6 5.5z"/></svg></div>'; ziel.appendChild(seite);
    const g = seite.querySelector('canvas').getContext('2d'), tag = seite.querySelector('.ba-uhr b'), uhr = seite.querySelector('.ba-uhr span'), dauer = 1500 + l.length * 62, start = l[0][0], ende = l[l.length - 1][0]; let weg = false; const mein = seite;
    // PROBE breit: Ränder neben dem Bild, gespiegelt und winzig gemalt (dadurch weich)
    const [rl, rr] = [...seite.querySelectorAll('.ba-rand')].map(x => { const k = x.getContext('2d'); k.setTransform(-1, 0, 0, 1, 24, 0); return k; }), raender = () => { if (!Breit.rx) return; const q = g.canvas, b = Breit.rx / 2; rl.drawImage(q, 0, 0, b, 540, 0, 0, 24, 120); rr.drawImage(q, 960 - b, 0, b, 540, 0, 0, 24, 120); };
    const halt = e => { e.stopPropagation(); weg = true; }; seite.addEventListener('pointerdown', halt); seite.addEventListener('click', e => e.stopPropagation());
    g.imageSmoothingQuality = 'low'; g.drawImage(l[l.length - 1][1], 0, 0, 960, 540); raender(); void seite.offsetWidth; seite.classList.add('an');
    ['schritte', 'gelaechter', 'glas', 'lynn_lacht1', 'johlen'].forEach((k, i) => setTimeout(() => { if (!weg && nr === lauf) Ton.spiele(k, { rueckwaerts: true, rate: 1.5, vol: .5, dauer: 1.6, ausblenden: .5 }); }, 250 + i * dauer / 6));
    const t0 = performance.now(); let letztes = -1;
    await new Promise(r => {
      const bildNr = () => {
        if (weg || nr !== lauf || !mein.isConnected) return r(); const x = Math.min(1, (performance.now() - t0) / dauer), w = x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
        const p = (l.length - 1) * (1 - w), i = Math.round(p), c = l[i][1], tempo = Math.min(1, 4 * Math.min(x, 1 - x));   // tempo: 0 = steht, 1 = volle Fahrt
        g.globalAlpha = i === letztes ? .22 : .3; g.drawImage(c, 0, 0, 960, 540); letztes = i; g.globalAlpha = 1;
        for (let s = 0; s < 3; s++) { const y = (performance.now() * (.21 + s * .07) + s * 190) % 620 - 40, h = 14 + s * 12, dx = tempo * (s % 2 ? -26 : 34); if (tempo > .15) g.drawImage(c, 0, Math.max(0, y) / 2, B, Math.max(1, h / 2), dx, Math.max(0, y), 960, h); }   // Bandspuren: schmale Streifen, seitlich verschoben
        raender();
        const a = l[Math.floor(p)][0], b = l[Math.min(l.length - 1, Math.ceil(p))][0], u = Math.round(a + (b - a) * (p - Math.floor(p))), d = Math.max(0, Math.min(3, Math.floor(u / 1440))), hm = zwei(Math.floor(u % 1440 / 60)) + ':' + zwei(u % 60);
        if (tag.textContent !== TAGE[d]) tag.textContent = TAGE[d]; uhr.textContent = hm; if (x < 1) requestAnimationFrame(bildNr); else r();
      }; requestAnimationFrame(bildNr);
    });
    l.forEach(x => { x[1].width = 0; });
    if (!weg && mein.isConnected) await new Promise(r => setTimeout(r, 900));
    return true;
  }
  function schliessen() { if (!seite) return; const s = seite; seite = null; s.classList.remove('an'); setTimeout(() => s.remove(), 900); }
  // Vorführung im Probe-Menü: ein Wochenende aus dem Skript, gleichmäßig auf die Uhr verteilt
  function beispiel(codes) { return { band: codes.map((c, i) => [Math.round(1204 + i / (codes.length - 1) * (3 * 1440 + 1080 - 1204)), c]) }; }
  function leeren() { lauf++; if (bilder) bilder.forEach(x => { x[1].width = 0; }); bilder = null; schliessen(); }
  return { merke, leeren, vorbereiten, zurueck, schliessen, beispiel, bereit: () => bilder && bilder.length > 5 };
})();
