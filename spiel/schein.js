// =====================================================================
//  PROBE schein (25.12.): Das Display ist im dunklen Zimmer die Lampe. Was auf dem Handy läuft, liegt als Licht auf Wand, Tisch und Bett:
//  links die Farben der linken Bildhälfte, rechts die der rechten. Dunkler Chat = fast nichts, Party-Story = bunt und unruhig im Takt.
//  Kein Farbschleier: Das Zimmerbild selbst wird in dieser Farbe beleuchtet (klein gerechnet, darunter liegt ohnehin das unscharfe Zimmer).
//  Fällt weg bei hellem Zimmer (gemessen am Bild), im Schnelldurchlauf und ohne offenes Handy. „Weniger Bewegung“: Licht ja, Zucken nein.
// =====================================================================
const Schein = (() => {
  const RUHIG = matchMedia('(prefers-reduced-motion:reduce)').matches, SPAR = typeof SPARMODUS !== 'undefined' && SPARMODUS;
  const B = 384, H = 216, KB = 80, KH = 45, FX = 8, FY = 4, TAKT = SPAR ? 125 : 83, SCHLAG = 508;   // Schlag: 118 pro Minute, unter 3 Hz
  const flaeche = (b, h) => { const c = document.createElement('canvas'); c.width = b; c.height = h; return c; };
  const $ = i => document.getElementById(i);
  let c = null, x = null, klein = null, uhr = 0, probe = null, farben = null, ist = null, ziel = null, bunt = 0, letztes = null, dunkel = 0, dunkelVon = null, party = false, stark = 0;
  const APP = { chat: [120, 170, 160], liste: [120, 165, 165], home: [110, 125, 205], sperr: [96, 130, 215], anruf: [80, 150, 110], notizen: [240, 232, 200], pdf: [235, 238, 242], wecker: [110, 125, 205] };
  const an = () => Probe.an('schein') && !Spiel.schnell;

  function bauen() {
    if (c) return; c = flaeche(B, H); c.id = 'schein'; c.className = 'ov'; x = c.getContext('2d'); $('buehne').insertBefore(c, $('sogrand'));
    klein = flaeche(KB, KH).getContext('2d'); probe = flaeche(FX, FY).getContext('2d', { willReadFrequently: true }); farben = flaeche(FX, FY).getContext('2d'); ist = new Float32Array(FX * FY * 3); ziel = new Float32Array(FX * FY * 3);
  }
  // Das größte Bild, das gerade wirklich auf dem Display zu sehen ist
  function displayBild(h) {
    const a = h.querySelector('.app.an'); if (!a || !/^(story|feed|video|foto|galerie|fotos)$/.test(a.dataset.app)) return null;
    const d = a.getBoundingClientRect(); let best = null, gr = d.width * d.height * .12;
    a.querySelectorAll('img,video').forEach(i => { const r = i.getBoundingClientRect(), g = Math.max(0, Math.min(r.right, d.right) - Math.max(r.left, d.left)) * Math.max(0, Math.min(r.bottom, d.bottom) - Math.max(r.top, d.top)); if (g > gr && (i.naturalWidth || i.videoWidth)) { gr = g; best = i; } });
    return best;
  }
  function zielFarben(h) {
    const a = h.querySelector('.app.an'), i = displayBild(h), name = i ? (i.currentSrc || i.src) : a && a.dataset.app; if (name === letztes && !(i && i.videoWidth)) return; letztes = name; party = false; bunt = 0;
    const f = APP[a && a.dataset.app] || [100, 112, 150];
    if (i) {
      try {
        probe.drawImage(i, 0, 0, FX, FY); const p = probe.getImageData(0, 0, FX, FY).data; let satt = 0, hell = 0;
        for (let n = 0; n < FX * FY; n++) { const r = p[n * 4], g = p[n * 4 + 1], b = p[n * 4 + 2], m = Math.max(r, g, b, 1), k = Math.min(3.2, 215 / m); satt += (m - Math.min(r, g, b)) / m; hell += m; ziel[n * 3] = r * k; ziel[n * 3 + 1] = g * k; ziel[n * 3 + 2] = b * k; }
        satt /= FX * FY; party = satt > .42 && /^(story|video)$/.test(a.dataset.app); bunt = Math.min(1, .62 + hell / (FX * FY) / 255 * .7); return;
      } catch (e) { /* Bild nicht lesbar: Farbe der App */ }
    }
    for (let n = 0; n < FX * FY; n++) for (let k = 0; k < 3; k++) ziel[n * 3 + k] = f[k]; bunt = a && /^(notizen|pdf)$/.test(a.dataset.app) ? .7 : .3;
  }
  // Wie dunkel ist das Zimmer? 1 = Nacht, 0 = Tageslicht
  function zimmer() {
    const e = [...document.querySelectorAll('#welt .ebene.an')].pop(), i = e && e.querySelector('.innen img:not(.ov-v):not(.blink),video.bv,img'); if (!i || !(i.naturalWidth || i.videoWidth)) return null;
    const name = i.currentSrc || i.src; if (name !== dunkelVon) { dunkelVon = name; try { probe.drawImage(i, 0, 0, FX, FY); const p = probe.getImageData(0, 0, FX, FY).data; let l = 0; for (let n = 0; n < p.length; n += 4) l += .3 * p[n] + .59 * p[n + 1] + .11 * p[n + 2]; l /= FX * FY; dunkel = Math.max(0, Math.min(1, (92 - l) / 46)); } catch (_) { dunkel = 0; } }
    return i;
  }
  function malen(t) {
    const h = $('handy'), b = $('buehne'), offen = an() && b.classList.contains('handyoffen') && !b.classList.contains('pr-daneben') && !h.matches('.weg,.glasaus,.aufwachen');   // „Daneben“ zeigt Lynn scharf neben dem Handy: dort nichts drüberlegen
    const i = offen ? zimmer() : null, soll = i && dunkel > .05 ? dunkel : 0;
    stark += (soll - stark) * (soll > stark ? .22 : .4); if (stark < .01 && !soll) { stark = 0; c.style.opacity = 0; return; }
    if (!i) { c.style.opacity = stark.toFixed(3); return; }
    zielFarben(h); for (let n = 0; n < ist.length; n++) ist[n] += (ziel[n] - ist[n]) * .3;
    // Farbfeld: links gespiegelt die linke Hälfte des Displays (nah am Handy = Rand des Displays), rechts die rechte
    const bild = farben.createImageData(FX, FY), welle = party && !RUHIG ? t / 900 : 0;
    for (let Y = 0; Y < FY; Y++) for (let X = 0; X < FX; X++) {
      const q = X < FX / 2 ? FX / 2 - 1 - X : FX + FX / 2 - 1 - X, z = Math.max(0, Math.min(FY - 1, Y + (welle ? 1.3 * Math.sin(welle + X * .7) : 0))), z0 = Math.floor(z), z1 = Math.min(FY - 1, z0 + 1), m = z - z0, o = (Y * FX + X) * 4;
      const zuck = welle ? .74 + .42 * Math.max(0, Math.sin(t / SCHLAG * Math.PI + X * 1.9 + Y)) : 1;
      for (let k3 = 0; k3 < 3; k3++) bild.data[o + k3] = (ist[(z0 * FX + q) * 3 + k3] * (1 - m) + ist[(z1 * FX + q) * 3 + k3] * m) * zuck;
      bild.data[o + 3] = 255;
    }
    farben.putImageData(bild, 0, 0);
    // Zimmer an genau der Stelle, an der es gerade steht (langsame Kamerafahrt)
    const g = c.getBoundingClientRect(), r = i.getBoundingClientRect(), mx = B / g.width, my = H / g.height, l = (r.left - g.left) * mx, o = (r.top - g.top) * my, w = r.width * mx, k = r.height * my;
    // Erst ganz klein, dann weich groß: Licht hat keine harten Kanten, und Browser, die Grafikflächen grob vergrößern, zeigen so keine Kästchen
    klein.globalCompositeOperation = 'copy'; klein.imageSmoothingQuality = 'high'; klein.drawImage(i, l * KB / B, o * KH / H, w * KB / B, k * KH / H);
    x.imageSmoothingQuality = 'high'; x.globalCompositeOperation = 'copy'; x.drawImage(klein.canvas, 0, 0, B, H);
    x.globalCompositeOperation = 'lighter'; x.drawImage(klein.canvas, 0, 0, B, H); x.drawImage(klein.canvas, 0, 0, B, H);
    x.fillStyle = 'rgb(44,44,50)'; x.fillRect(0, 0, B, H);
    x.globalCompositeOperation = 'multiply'; x.drawImage(farben.canvas, -B * .06, -H * .12, B * 1.12, H * 1.24);
    const d = h.getBoundingClientRect(), px = (d.left + d.width / 2 - g.left) * mx, py = (d.top + d.height * .46 - g.top) * my, takt = party && !RUHIG ? Math.pow(1 - (t % SCHLAG) / SCHLAG, 2) : 0;
    const v = x.createRadialGradient(px, py, B * .05, px, py, B * (.56 + takt * .06)); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(.5, 'rgba(0,0,0,.72)'); v.addColorStop(1, 'rgba(0,0,0,0)');
    x.globalCompositeOperation = 'destination-in'; x.fillStyle = v; x.fillRect(0, 0, B, H);
    c.style.opacity = (stark * bunt * (party && !RUHIG ? .84 + takt * .16 : 1)).toFixed(3);
  }
  function lauf(t) {
    const h = $('handy'); const noetig = stark > 0 || (an() && $('buehne').classList.contains('handyoffen'));
    if (!noetig) { uhr = 0; letztes = null; return; }
    if (t - lauf.t >= TAKT && !document.hidden) { lauf.t = t; try { malen(t); } catch (e) { stark = 0; c.style.opacity = 0; uhr = 0; return; } }
    uhr = requestAnimationFrame(lauf);
  }
  lauf.t = 0;
  // Beim Öffnen und bei jedem App-Wechsel vom Handy gerufen; läuft, bis das Handy weg und das Licht aus ist
  function wach() { if (!an()) return; bauen(); if (!uhr) uhr = requestAnimationFrame(lauf); }
  return { wach, stand: () => ({ stark, dunkel, party, bunt, laeuft: !!uhr }) };
})();
