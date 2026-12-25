// =====================================================================
//  ATEM (Probe): Auf dem Balkon sind vier Grad. Wer redet, atmet sichtbar aus.
//  Malt in die Partikel-Ebene (#partikel), die liegt über dem Bild und unter dem Text. Die Stelle des Munds steht je Bild in MUND.
//  engine.js sagt, wer gerade redet (redet) und ruft in jedem Bild schritt auf.
// =====================================================================
const Atem = (() => {
  // Mund als Anteil von Breite und Höhe des Bilds, g = Größe der Wolke, dazu wohin sie schaut (−1 links, 1 rechts)
  const TOTALE = { x: .66, y: .392, g: 1, r: -1 }, NAH = { x: .515, y: .528, g: 1.4, r: -1 }, SITZT = { x: .575, y: .472, g: 1.15, r: -1 };
  const MUND = { N14w: { x: .473, y: .512, g: 1.4, r: -1 }, N14be: { x: .565, y: .47, g: 1.2, r: -.5 }, N14c: { x: .525, y: .52, g: 1.4, r: -1 }, N14d: { x: .525, y: .52, g: 1.4, r: -1 }, N14e: { x: .655, y: .48, g: 1.35, r: -1 }, N34Ls: { x: .54, y: .475, g: 1.15, r: -.9 }, N34S5: { x: .437, y: .505, g: .5, r: .5 } };
  'N14 N14hh N14gr N14ru N14zg N14zb N14r N14m N14h N14rz N14b N14t N14s N14k N14lb N14la'.split(' ').forEach(k => { MUND[k] = TOTALE; });
  'LNS LNSt LNSl1 LNSl2 LNSn LNSe'.split(' ').forEach(k => { MUND[k] = NAH; }); 'N34L N34Ll N34Lm'.split(' ').forEach(k => { MUND[k] = SITZT; });
  const ICH = { x: .47, y: 1.03, g: 2.6, r: 0 };   // er selbst: von unten herein, man sieht ja durch seine Augen
  let wer = null, naechst = 0, vor = 0, wolken = [], bilder = null, dort = null;
  // Drei Wolkenformen, einmal gemalt: Rauschen aus vier Schichten, dünne Schwaden statt eines Flecks, am Rand ausgefranst
  function formen() {
    const N = 128;
    return bilder = [3, 11, 29].map(s => {
      const z = () => (s = s * 16807 % 2147483647) / 2147483647, netz = Array.from({ length: 4 }, () => Array.from({ length: 33 * 33 }, z)), c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), d = x.createImageData(N, N);
      const weich = t => t * t * (3 - 2 * t), rausch = (g, u, v) => { const a = Math.floor(u), b = Math.floor(v), p = weich(u - a), q = weich(v - b), h = (i, j) => g[(j & 31) * 33 + (i & 31)]; return (h(a, b) * (1 - p) + h(a + 1, b) * p) * (1 - q) + (h(a, b + 1) * (1 - p) + h(a + 1, b + 1) * p) * q; };
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const u = i / N, v = j / N, biege = rausch(netz[3], u * 4, v * 4) * 1.4; let n = 0; [[3, .5], [6, .27], [12, .15], [22, .08]].forEach(([f, a], e) => { n += rausch(netz[e], u * f + biege, v * f * 1.35 + biege) * a; });
        const r = Math.hypot(u - .5, v - .5) * 2, rand = weich(Math.max(0, 1 - r * (.92 + .5 * n))), k = weich(Math.min(1, Math.max(0, (n - .3) / .42))), o = (j * N + i) * 4; d.data[o] = 214; d.data[o + 1] = 226; d.data[o + 2] = 248; d.data[o + 3] = 255 * rand * k * .76;
      }
      x.putImageData(d, 0, 0); return c;
    });
  }
  // Stelle im Bild → Stelle in der Partikel-Ebene; über die echten Kanten, damit es auch bei „breit“ und Kamerafahrten stimmt
  function stelle(p, ebene, flaeche) {
    if (p === ICH) return [flaeche.width * p.x, flaeche.height * p.y];
    const img = ebene && ebene.querySelector('img'); if (!img) return null;
    const b = img.getBoundingClientRect(), f = flaeche.getBoundingClientRect(); if (!b.width || !f.width) return null;
    return [(b.left + b.width * p.x - f.left) / f.width * flaeche.width, (b.top + b.height * p.y - f.top) / f.height * flaeche.height];
  }
  // Erst atmen, wenn das Bild wirklich da ist: Beim Aufblenden aus Schwarz hing sonst kurz eine Wolke im Dunkeln
  const steht = ebene => !!ebene && +getComputedStyle(ebene).opacity > .7 && !document.getElementById('schwarz').classList.contains('an');
  function hauch(p, ebene, flaeche, kraft) {
    const o = stelle(p, ebene, flaeche); if (!o) return; const n = p === ICH ? 1 : 2;
    for (let i = 0; i < n; i++) wolken.push({ ich: p === ICH, x: o[0] + p.r * 9 * p.g, y: o[1] + 4 * p.g, vx: (p === ICH ? -30 : p.r * (150 + Math.random() * 70)) * p.g, vy: p === ICH ? -110 : (10 + Math.random() * 16) * p.g, g: p.g * (.85 + Math.random() * .4), w: Math.random() * 6.28, d: (Math.random() - .5) * .7, t: -i * .2, dauer: 2.5 + Math.random() * 1.3, a: kraft * (p === ICH ? .7 : 1), b: Math.floor(Math.random() * 3) });
  }
  return {
    an: () => Probe.an('atem'), MUND,
    redet(name) { if (name !== wer) naechst = Math.min(naechst, performance.now() + 140); wer = name; },
    leer() { wolken = []; }, wolken: () => bilder || formen(),
    schritt(x, flaeche, bild, ebene) {
      const t = performance.now(), dt = Math.min(.25, (t - vor) / 1000); vor = t; const m = bild && MUND[bild.code] || null; if (m !== dort) { dort = m; wolken.forEach(w => { if (!w.ich) w.weg = w.weg || t; }); }   // rückt sie im nächsten Bild woandershin, verfliegt die alte Wolke sofort: Sonst hing sie ihr vor dem Auge
      const p = wer === 'Ich' ? m && bild.code !== 'N34S5' && ICH : m;   // in den Bildern von außen sieht man ihn selbst, da kommt nichts von unten
      if (t > naechst) {   // beim Reden stoßweise, sonst ruhig durch die Nase
        const spricht = wer === 'Ich' || wer === 'Lynn'; if (p && (spricht || !wer) && steht(ebene)) hauch(p, ebene, flaeche, spricht ? 1 : .4); naechst = t + (spricht ? 620 + Math.random() * 700 : 3000 + Math.random() * 1500);
      }
      if (!wolken.length) return; if (!bilder) formen();
      const sw = document.getElementById('schwarz'), hell = sw.classList.contains('an') ? 1 - +getComputedStyle(sw).opacity : 1; if (hell < .03) { wolken = []; return; }   // die Wolken liegen über dem Schwarz: Sie gehen mit dem Bild aus
      wolken = wolken.filter(w => {
        w.t += dt; if (w.t < 0) return true; const f = w.t / w.dauer; if (f >= 1) return false; const rest = w.weg ? 1 - (t - w.weg) / 280 : 1; if (rest <= 0) return false;
        const zaeh = Math.exp(-1.9 * dt); w.vx *= zaeh; w.vy = w.vy * zaeh - 17 * dt; w.x += w.vx * dt; w.y += w.vy * dt; w.w += w.d * dt;
        const r = (12 + 84 * Math.pow(f, .62)) * w.g; x.save(); x.globalAlpha = hell * rest * w.a * Math.min(1, w.t / .4) * Math.pow(1 - f, .95); x.translate(w.x, w.y); x.rotate(w.w); x.drawImage(bilder[w.b], -r, -r, r * 2, r * 2); x.restore(); return true;
      });
    },
  };
})();
