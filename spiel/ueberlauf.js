// =====================================================================
//  UEBERLAUF (Probe ueberlauf): Freitag, 22:45, im Bett (B_UEBER). Die Meldungen passen nicht mehr aufs Handy: Sie fliegen oben heraus
//  und legen sich über das ganze Zimmer, immer schneller, bis man das Handy selbst nicht mehr sieht. Dann ist alles schwarz und still.
//  Die eine wichtige Nachricht (Lynn hat nach dir gefragt) liegt kurz frei und wird dann zugedeckt, ebenso der Termin am Montag.
//  engine.js: @effekt tunnel startet (Dauer = Rest des Tons aufbau_shutdown), @benachrichtigung reicht jede Meldung herein, shutdown räumt ab
// =====================================================================
const Ueberlauf = (() => {
  const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches, GR = 'Lenas Geburtstag 🎂';
  const HANDY = { x: 675, y: 14, b: 570, h: 1052 };   // Lage des Handys auf der Bühne (phone.css)
  const FUELL = [[GR, 'Jonas: WO SEID IHR'], [GR, 'Mia: 📷 Foto'], ['x.mia.x', 'hat eine Story gepostet'], [GR, 'Tim: 😂😂😂'], [GR, 'Ben: 🎥 Video'], [GR, 'Lena: ❤️❤️❤️'], ['lena.xo', 'hat eine Story gepostet'], [GR, 'Mia: 🎤 Sprachnachricht (0:31)'],
    [GR, 'Jonas: HAHAHAHA'], ['tim_k97', 'hat dir einen Beitrag gesendet'], [GR, 'Sophie: 📷 Foto'], [GR, 'Mia: 😭😭😭'], [GR, 'Tim: 🔥🔥'], ['ben.r', 'hat eine Story gepostet'], [GR, 'Leo: 📷 Foto'], [GR, 'Mia: 🎥 Video'], [GR, 'Max: 🍕🍕']];
  let lauf = 0, ebene = null, karten = [], frei = [], letzteZeit = '';
  const an = () => Probe.an('ueberlauf');
  function raum() { const W = ebene.clientWidth || 1920, H = ebene.clientHeight || 1080; return { W, H, rx: (W - 1920) / 2, ry: (H - 1080) / 2 }; }
  const deckt = (a, b, m) => Math.abs(a.x - b.x) < (a.b + b.b) / 2 * m && Math.abs(a.y - b.y) < (a.h + b.h) / 2 * m;
  // Platz suchen: aus vielen zufälligen Stellen die, an der am wenigsten liegt. Am Anfang bleibt das Handy frei
  function platz(b, h, anteil) {
    const { W, H, rx, ry } = raum(), hy = { x: HANDY.x + HANDY.b / 2 + rx, y: HANDY.y + HANDY.h / 2 + ry, b: HANDY.b, h: HANDY.h }; let best = null;
    for (let i = 0; i < 26; i++) {
      const p = { x: b * .3 + Math.random() * (W - b * .6), y: h * .35 + Math.random() * (H - h * .7), b, h };
      if (frei.some(f => deckt(p, f, .98))) continue;
      let last = 0; if (anteil < .58 && deckt(p, hy, .9)) last += 9;
      karten.forEach(k => { if (deckt(p, k, .82)) last += 1 + k.nr / 60; });
      last += Math.abs(p.x - hy.x) / W * (anteil < .3 ? 2.2 : 0);   // zuerst dicht neben dem Handy
      if (!best || last < best.last) best = Object.assign(p, { last });
    }
    return best;
  }
  function lege(app, titel, text, wo) {
    if (!ebene) return null; const anteil = Math.min(1, (Spiel.spielZeit() - ebene.start) / ebene.dauer), gross = wo ? wo.gross : 1 + Math.random() * .12 + Math.max(0, anteil - .45) * .75;
    const d = Handy.karte(app, titel, text, letzteZeit), b = 510 * gross, h = 134 * gross, p = wo || platz(b, h, anteil); if (!p) return null;
    const { rx, ry } = raum(), k = { x: p.x, y: p.y, b, h, nr: karten.length }; karten.push(k); d.classList.add('pr-ue'); d.style.left = p.x + 'px'; d.style.top = p.y + 'px';
    const dreh = wo ? -1.5 : (Math.random() - .5) * 9, ziel = `translate(-50%,-50%) rotate(${dreh.toFixed(1)}deg) scale(${gross.toFixed(2)})`; d.style.transform = ziel; ebene.appendChild(d);
    if (ruhig) d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
    else d.animate([{ transform: `translate(calc(-50% + ${(HANDY.x + HANDY.b / 2 + rx - p.x).toFixed(0)}px),calc(-50% + ${(HANDY.y + 110 + ry - p.y).toFixed(0)}px)) scale(.86)`, opacity: .2 }, { opacity: 1, offset: .3 }, { transform: ziel, opacity: 1 }], { duration: 520 - 220 * anteil, easing: 'cubic-bezier(.16,.9,.3,1)' });
    return k;
  }
  return {
    an, get laeuft() { return !!ebene; },
    async los(ms, schluss) {   // schluss: der Termin, der untergeht
      if (!an() || ebene) return; const nr = ++lauf; ebene = document.createElement('div'); ebene.id = 'ueberlauf'; ebene.className = 'ov'; ebene.start = Spiel.spielZeit(); ebene.dauer = ms; karten = []; frei = []; letzteZeit = Spiel.uhrText();
      document.getElementById('buehne').appendChild(ebene);
      const stumm = Handy.istStumm('gruppe'), viele = FUELL.filter(f => !stumm || f[0] !== GR); let i = Math.floor(Math.random() * viele.length), termin = false;
      while (nr === lauf && ebene) {
        const anteil = (Spiel.spielZeit() - ebene.start) / ms; if (anteil >= 1) break;
        if (!termin && anteil > .26) { termin = true; const k = lege('Kalender', schluss[0], schluss[1]); if (k) { frei.push(k); Spiel.spielWarte(1700).then(() => { frei = frei.filter(f => f !== k); }); } }   // auch der Termin liegt kurz frei
        else { const [t, x] = viele[i++ % viele.length]; lege(t === GR ? 'WhatsApp' : 'Instagram', t, x); }
        await Spiel.spielWarte((stumm ? 1300 : 680) * Math.exp(-2.05 * Math.max(0, anteil)));
      }
    },
    // jede Meldung, die das Skript in dieser Zeit schickt, landet auch hier
    dazu(app, titel, text) {
      if (!ebene) return; if (!/lynn hat nach dir gefragt/.test(text || '')) { lege(app, titel, text); return; }
      const { rx, ry } = raum(), b = 510 * 1.3, p = { x: HANDY.x + rx - b * .43, y: 560 + ry, gross: 1.3 }, nr = lauf, f = lege(app, titel, text, p); if (!f) return; frei.push(f); const el = ebene.lastChild; el.classList.add('wichtig');
      Spiel.spielWarte(1900).then(() => { if (nr !== lauf || !ebene) return; frei = frei.filter(x => x !== f); el.classList.remove('wichtig'); el.style.zIndex = 0;
        [[-.22, -.3], [.24, .28], [.02, -.02]].forEach(([dx, dy], i) => Spiel.spielWarte(i * 170).then(() => { if (nr === lauf && ebene) { const [t, x] = FUELL[(i * 5 + 2) % FUELL.length]; lege(t === GR && !Handy.istStumm('gruppe') ? 'WhatsApp' : 'Instagram', t === GR && Handy.istStumm('gruppe') ? 'x.mia.x' : t, x, { x: f.x + dx * f.b, y: f.y + dy * f.h, gross: 1.32 }); } })); });
    },
    weg(sofort) { lauf++; const e = ebene; ebene = null; karten = []; frei = []; if (!e) return; if (sofort) { e.remove(); return; } e.classList.add('aus'); setTimeout(() => e.remove(), 700); },
  };
})();
