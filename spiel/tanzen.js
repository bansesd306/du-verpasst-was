// =====================================================================
//  TANZEN (Probe): „Mittanzen.“ heißt mittanzen. Bis die Lichter losgehen, macht jeder Tipp einen Schritt: Mia bewegt sich, die Kamera geht mit,
//  ein Ring läuft im Takt auf den Punkt zu. Trifft man ihn, wird das Licht kräftiger. Danebentanzen geht auch, nur eben daneben.
//  Wer nicht tippt, sieht die Szene wie bisher. engine.js (montage) gibt die Schläge und den Schritt herein; Zeiten sind Sekunden in Mias Lied.
// =====================================================================
const Tanz = (() => {
  const FARBE = ['#ff3fa4', '#7a5cff', '#00d1ff', '#ffb000'], ANLAUF = 1000;
  let el = null, an = false, schlag = [], schritt = null, treffer = 0, zahl = 0, letzter = 0, gezaehlt = -1, aus = 0, bis = 0;
  const $ = s => el.querySelector(s), ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function baue() {
    el = document.createElement('div'); el.id = 'tanzen'; el.innerHTML = '<div class="tz-licht"></div><div class="tz-ziel"><i></i><b></b></div><p>Tippen. Im Takt.</p>'; document.getElementById('handy').before(el);
  }
  // Stand das Spiel zwischendurch (andere App, hochkant), stand auch das Lied: Ringe neu auf die Uhr des Lieds stellen
  function neu() { if (!an) return; clearTimeout(aus); if (Ton.steht()) { aus = setTimeout(neu, 40); return; } const p = Ton.miaPos(); if (p < 0 || p >= bis) return ende(); ringe(p); }
  function ende() { if (!an) return; an = false; clearTimeout(aus); el.classList.remove('an'); el.querySelectorAll('.tz-ring').forEach(r => r.getAnimations().forEach(a => a.cancel())); }
  function ringe(p) {
    el.querySelectorAll('.tz-ring').forEach(r => { r.getAnimations().forEach(a => a.cancel()); r.remove(); });
    schlag.forEach((t, k) => {
      const vor = (t - p) * 1000 - ANLAUF; if (vor < -ANLAUF * .5) return; const r = document.createElement('u'); r.className = 'tz-ring'; r.style.borderColor = FARBE[k % 4]; $('.tz-ziel').appendChild(r);
      const a = r.animate([{ transform: `scale(${ruhig ? 1.6 : 3.1})`, opacity: 0 }, { opacity: .85, offset: .35 }, { transform: 'scale(1)', opacity: 1 }], { duration: ANLAUF, delay: vor, easing: 'linear', fill: 'both' }); a.onfinish = a.oncancel = () => r.remove();
    });
    aus = setTimeout(() => Ton.steht() ? 0 : ende(), Math.max(0, (bis - p) * 1000));   // steht gerade alles, räumt neu() auf
  }
  return {
    // liste = Zeitpunkte der Schläge im Lied, schluss = Ende der Tanzstelle, was(gut) = ein Schritt im Bild
    start(liste, schluss, was) {
      if (!el) baue(); const p = Ton.miaPos(); if (p < 0) return; ende(); an = true; schlag = liste; bis = schluss; schritt = was; treffer = zahl = 0; gezaehlt = -1; letzter = 0;
      el.style.setProperty('--kraft', 0); $('p').className = ''; void el.offsetWidth; el.classList.add('an'); ringe(p);
    },
    neu, ende, get an() { return an; }, get treffer() { return treffer; }, get zahl() { return zahl; },
    eben: () => an && performance.now() - letzter < 720,   // gerade selbst getanzt: der Schritt von allein setzt aus
    tipp() {
      if (!an) return false; const jetzt = performance.now(); if (jetzt - letzter < 180) return true; letzter = jetzt; zahl++;
      const p = Ton.miaPos(), k = schlag.reduce((a, t, i) => Math.abs(t - p) < Math.abs(schlag[a] - p) ? i : a, 0), gut = Math.abs(schlag[k] - p) < .17 && k !== gezaehlt;
      if (gut) { gezaehlt = k; treffer++; } if (zahl > 2) $('p').className = 'weg';
      const z = $('.tz-ziel'); z.classList.remove('gut', 'daneben'); void z.offsetWidth; z.classList.add(gut ? 'gut' : 'daneben'); el.style.setProperty('--farbe', FARBE[k % 4]); el.style.setProperty('--kraft', Math.min(1, treffer / 7).toFixed(2));
      if (gut) { const l = $('.tz-licht'); l.classList.remove('an'); void l.offsetWidth; l.classList.add('an'); if (navigator.vibrate) try { navigator.vibrate(14); } catch (e) { /* nicht erlaubt */ } }
      schritt(gut); return true;
    },
  };
})();
