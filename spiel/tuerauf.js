// =====================================================================
//  PROBE tuerauf (25.12.): Die Balkontür geht auf. Musik und Stimmen kommen klar heraus, Partylicht fällt von links auf Lynn und das Geländer,
//  der Schatten von jemandem in der Tür wandert über sie. Geht die Tür zu, ist es wieder dunkel und dumpf, und man merkt, wie still es zu zweit ist.
//  Licht: dieselbe Lampe wie auf der Party (tiefe.js), nur nahe Dinge werden hell, die Stadt bleibt dunkel. Ohne Tiefe: ein schlichter Farbschein von links.
//  Skript: @balkontuer auf [schatten] [offen = steht schon offen] [still = ohne Türgeräusch] · @balkontuer zu. Ohne den Schalter tut der Befehl nichts.
// =====================================================================
const Tuerauf = (() => {
  const RUHIG = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let an = false, ab = 0, zu = 0, wer = 0, werWeg = 0, schein = null, sofort = false;
  const weich = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  // Wie weit die Tür offen ist: geht in 0,7 s auf und in 0,8 s zu
  const offen = t => !ab ? 0 : zu ? 1 - weich((t - zu) / 800) : sofort ? 1 : weich((t - ab) / 700);
  function licht(t) {
    if (!ab) return null; const w = offen(t); if (zu && t - zu > 820) { ende(); return null; }
    const s = t / 1000, puls = RUHIG ? 1 : .8 + .2 * Math.pow(.5 + .5 * Math.cos(s * 124 / 60 * Math.PI), 2), f = RUHIG ? .5 : .5 + .5 * Math.sin(s / 1.3);   // wie auf der Party: weiche Wellen, kein Blitzen
    const kommt = wer ? weich((t - wer) / 1100) : 0, geht = werWeg ? weich((t - werWeg) / 900) : 0;   // der Schatten kommt von rechts über sie, bleibt links neben ihr und geht nach links hinaus
    return { l1: [-.22, .34, 1.0, 3.1 * w * puls], l2: [-.12, .78, .8, 1.5 * w], c1: [1, .2 + .25 * f, .72 - .3 * f], c2: [1, .62, .3], s: [1.02 - .74 * kommt - .75 * geht, wer ? .93 * Math.min(1, kommt * 3) : 0, .3, .12 + 1.25 * w] };
  }
  function ende() { an = false; ab = zu = wer = werWeg = 0; sofort = false; if (schein) { schein.remove(); schein = null; } }
  async function los(teile, warte, schnell) {
    if (!Probe.an('tuerauf') || schnell) return;
    if (teile[0] === 'auf') {
      const t = performance.now(); ende(); an = true; ab = t; sofort = teile.includes('offen'); if (teile.includes('schatten')) wer = t + 500;
      if (!sofort && !teile.includes('still')) Ton.spiele('tuer_auf', { vol: .8 }); Ton.musikStufe('tueroffen');
      if (!Tiefe.tuer()) { schein = document.createElement('div'); schein.className = 'pr-tuerschein'; document.getElementById('welt').append(schein); void schein.offsetWidth; schein.classList.add('an'); }
      if (!sofort) await warte(.8); return;
    }
    if (!an || zu) return;
    if (wer) { werWeg = performance.now(); await warte(.75); }
    zu = performance.now(); if (schein) schein.classList.remove('an'); Ton.musikStufe('tuer'); await warte(.62); Ton.spiele('tuer_klack', { vol: .9 }); await warte(.3); if (!Tiefe.an()) ende();
  }
  return { licht, los, ende, _ab: () => ab };
})();
