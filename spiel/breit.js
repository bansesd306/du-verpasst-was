// =====================================================================
//  BREIT (Probe, 24.12., Philip: „das ganze Handy der Bildschirm voll“, „keine abgeschnittenen Köpfe“)
//  Die Bühne bleibt 1920 × 1080, Knöpfe, Text und Handy bleiben an ihrem Platz (so liegt nichts unter Kamera oder runden Ecken).
//  Bilder werden so weit größer, wie alle Köpfe ganz im Bild und über dem Textkasten bleiben (BREIT_KOEPFE, gemessen von proc/v106_breit.py).
//  Was dann noch frei ist, füllt das Bild selbst: am Rand gespiegelt, nach außen weicher und dunkler. Das Bild bleibt unangetastet.
// =====================================================================
const Breit = (() => {
  const wert = {}, B = () => document.getElementById('buehne');
  let rx = 0, ry = 0, meta = false; const an = () => Probe.an('breit');
  // Ausschnitt für ein Bild: f = Vergrößerung, y = Anteil, der oben wegfällt
  function rechne(datei) {
    const voll = (1920 + 2 * rx) / 1920; if (voll < 1.004) return { f: 1, y: 0 };
    const k = BREIT_KOEPFE[datei]; if (!k) return { f: voll, y: (1 - 1 / voll) / 2 };
    const [oben, unten] = k, platz = Math.max(.735, unten);   // bis hierhin ragt der Textkasten
    const grenzen = f => [Math.max(0, unten - platz / f), Math.min(1 - 1 / f, oben - Math.min(oben, .08) / f)];
    for (let f = voll; f > 1.03; f -= .01) { const [a, b] = grenzen(f); if (a <= b + .0005) return { f, y: Math.min(Math.max((1 - 1 / f) / 2, a), b) }; }
    return { f: 1, y: 0 };
  }
  function stelle(el, w) { el.style.scale = w.f === 1 ? '' : String(w.f); el.style.translate = w.f === 1 ? '' : `0 ${(540 * w.f - 540 - w.y * 1080 * w.f).toFixed(1)}px`; }
  // Rand: Spiegelbild der Kante, nach außen weicher
  function rand(bild, seite, breite, dunkel) {
    const quer = seite === 'l' || seite === 'r', W = quer ? breite : 1920, H = quer ? 1080 : breite, m = .4, c = document.createElement('canvas'), w = c.width = Math.max(2, Math.round(W * m)), h = c.height = Math.max(2, Math.round(H * m)), x = c.getContext('2d');
    c.className = 'rand'; c.style.cssText = `width:${W}px;height:${H}px;` + (seite === 'l' ? `left:${-W + 4}px;top:0` : seite === 'r' ? 'left:1916px;top:0' : seite === 'o' ? `left:0;top:${-H + 4}px` : 'left:0;top:1076px');   // 4 px unter das Bild: weniger wäre auf kleinen Bildschirmen kein ganzer Pixel, dann bliebe an der Kante eine dunkle Linie
    const nw = bild.naturalWidth || bild.videoWidth, nh = bild.naturalHeight || bild.videoHeight, zeichne = (z, w, h) => {
      z.save(); z.imageSmoothingQuality = 'high'; if (quer) { z.translate(w, 0); z.scale(-1, 1); const t = Math.min(nw, nw * W / 1920); z.drawImage(bild, seite === 'l' ? 0 : nw - t, 0, t, nh, 0, 0, w, h); } else { z.translate(0, h); z.scale(1, -1); const t = nh * H / 1080; z.drawImage(bild, 0, seite === 'o' ? 0 : nh - t, nw, t, 0, 0, w, h); } z.restore();
    };
    zeichne(x, w, h);
    const lauf = (z, w, h, a, b, fa, fb) => { const g = seite === 'l' ? z.createLinearGradient(w * (1 - a), 0, w * (1 - b), 0) : seite === 'r' ? z.createLinearGradient(w * a, 0, w * b, 0) : seite === 'o' ? z.createLinearGradient(0, h * (1 - a), 0, h * (1 - b)) : z.createLinearGradient(0, h * a, 0, h * b); g.addColorStop(0, fa); g.addColorStop(1, fb); return g; };
    for (const [teil, a, b] of [[6, 0, .3], [18, .15, .7]]) {   // erst leicht, dann stark weich
      const k = document.createElement('canvas'); k.width = Math.max(2, Math.round(w / teil)); k.height = Math.max(2, Math.round(h / teil)); zeichne(k.getContext('2d'), k.width, k.height);
      const z = document.createElement('canvas'); z.width = w; z.height = h; const q = z.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(k, 0, 0, w, h); q.globalCompositeOperation = 'destination-in'; q.fillStyle = lauf(q, w, h, a, b, 'rgba(0,0,0,0)', '#000'); q.fillRect(0, 0, w, h); x.drawImage(z, 0, 0);
    }
    x.fillStyle = lauf(x, w, h, .05, 1, 'rgba(0,0,0,0)', 'rgba(0,0,0,.42)'); x.fillRect(0, 0, w, h);
    if (dunkel) for (const bis of [.45, .7]) { x.fillStyle = lauf(x, w, h, 0, bis, 'rgba(0,0,0,0)', '#000'); x.fillRect(0, 0, w, h); }   // Tablet: Reicht ein Kopf bis an die Oberkante, stünde sein Spiegelbild wie ein Hut darauf. Dann geht es dort schnell ins Dunkle.
    return c;
  }
  const api = {
    an, get rx() { return rx; }, get ry() { return ry; }, rechne,
    passe(b, w, h, s) {
      const ja = an(); rx = ja ? Math.max(0, w / s - 1920) / 2 : 0; ry = ja ? Math.max(0, h / s - 1080) / 2 : 0; if (rx < 3) rx = 0; if (ry < 3) ry = 0;
      if (ja && !meta) { meta = true; const m = document.querySelector('meta[name=viewport]'); if (m) m.content += ',viewport-fit=cover'; const l = document.createElement('link'); l.rel = 'apple-touch-icon'; l.href = 'app/icon-192.png'; document.head.appendChild(l); }   // iPhone: ganz ohne Leisten geht nur vom Home-Bildschirm, dort mit diesem Symbol
      b.classList.toggle('breit', !!(rx || ry)); b.style.setProperty('--rx', rx.toFixed(1) + 'px'); b.style.setProperty('--ry', ry.toFixed(1) + 'px');
      const p = document.getElementById('partikel'); if (p) { const pw = Math.round(960 * (1920 + 2 * rx) / 1920), ph = Math.round(540 * (1080 + 2 * ry) / 1080); if (p.width !== pw) p.width = pw; if (p.height !== ph) p.height = ph; }
      document.querySelectorAll('[data-breit]').forEach(el => api.lege(el, el.dataset.breit, true));
    },
    // ebene: was vergrößert wird; innen: wohin die Ränder kommen; bild: geladenes Bild
    lege(ebene, datei, neu) {
      if (!an() && !neu) return; ebene.dataset.breit = datei; const innen = ebene.querySelector('.innen .innen') || ebene, w = rechne(datei); stelle(ebene, w);
      innen.querySelectorAll('canvas.rand').forEach(x => x.remove()); if (ebene.classList.contains('ebene')) ['handylicht', 'fenster'].forEach(i => { const e = document.getElementById(i); if (e) stelle(e, w); });
      const bild = innen.querySelector('img,video'); if (!bild) return;
      if (!(bild.naturalWidth || bild.videoWidth)) { if (bild.tagName === 'IMG' && !bild.dataset.wartet) { bild.dataset.wartet = 1; bild.addEventListener('load', () => { if (ebene.isConnected) api.lege(ebene, datei, true); }, { once: true }); } return; }   // langsames Netz: Bild kommt erst nach dem Einblenden, dann den Rand nachholen (sonst blieb es links und rechts schwarz)
      const mx = ((1920 + 2 * rx) / w.f - 1920) / 2, my = ry;
      try { (mx > 2 ? ['l', 'r'] : []).concat(my > 2 ? ['o', 'u'] : []).forEach(s => { const c = rand(bild, s, s === 'l' || s === 'r' ? mx + 14 : my + 14, s === 'o' && (BREIT_KOEPFE[datei] || [1])[0] < .05); c.className += ' ' + bild.className; if (bild.style.filter) c.style.filter = bild.style.filter; innen.insertBefore(c, bild); }); } catch (_) { }
    },
  };
  return api;
})();
