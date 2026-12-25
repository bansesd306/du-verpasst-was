// =====================================================================
//  BEIDE (Probe beide): „Kann ich nicht einfach an beiden Orten sein?“ Links Tims Wohnzimmer, rechts die Party hier. Beide ziehen, die Grenze schwankt immer stärker.
//  Dazwischen ein schmaler Streifen Bad: Da sitzt er wirklich. Am Ende rutschen beide weg, das Bad bleibt.
//  Skript: @beide an LINKS RECHTS … @beide aus
// =====================================================================
const Beide = (() => {
  const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches, SCHRAEG = 5; let el = null, nr = 0, spalt = 60, mitte = 50;
  const sanft = a => a < .5 ? 4 * a * a * a : 1 - Math.pow(-2 * a + 2, 3) / 2;
  function male() {
    const l = mitte - spalt, r = mitte + spalt, [a, b, s] = el.children, zug = (mitte - 50) / 24;   // zug: -1 rechts gewinnt … 1 links gewinnt
    a.style.clipPath = `polygon(-1% 0,${l + SCHRAEG}% 0,${l - SCHRAEG}% 100%,-1% 100%)`; b.style.clipPath = `polygon(${r + SCHRAEG}% 0,101% 0,101% 100%,${r - SCHRAEG}% 100%)`;
    a.lastChild.style.opacity = Math.max(0, .25 - zug * .3).toFixed(3); b.lastChild.style.opacity = Math.max(0, .25 + zug * .3).toFixed(3);
    s.style.cssText = `left:${l}%;width:${2 * spalt}%;transform:skewX(${(-Math.atan(SCHRAEG / 50 * el.clientWidth / (el.clientHeight || 1))).toFixed(4)}rad)`;   // Kanten des Streifens
  }
  function laufe(sek, schritt) {
    const ich = ++nr, start = Spiel.spielZeit();
    return new Promise(r => { (function bild() { if (ich !== nr || !el) { r(); return; } const t = (Spiel.spielZeit() - start) / 1000; schritt(Math.min(1, t / sek), t); male(); if (t >= sek) { r(); return; } requestAnimationFrame(bild); })(); });
  }
  return {
    an: () => Probe.an('beide'),
    async zeige(links, rechts) {
      this.weg(); el = document.createElement('div'); el.id = 'beide'; el.className = 'ov';
      el.innerHTML = [links, rechts].map(c => `<div><img src="${BILDER[c].datei}" alt=""><i></i></div>`).join('') + '<s></s>'; const mein = el;
      await Promise.race([Promise.all([...el.querySelectorAll('img')].map(b => b.decode().catch(() => {}))), Spiel.sichtWarte(3000)]);
      if (mein !== el) return; spalt = 60; mitte = 50; { const v = document.getElementById('vignette'); v.parentNode.insertBefore(el, v); } male();
      await laufe(1.3, a => { spalt = 60 - 56.6 * sanft(a); }); if (mein !== el) return;
      if (ruhig) return; laufe(600, (_, t) => { const k = Math.min(1, t / 6); mitte = 50 + (5 + 19 * k) * Math.sin(t * 1.5 + t * t * .11); });   // schwankt immer weiter und schneller, bis @beide aus kommt
    },
    async zu() {
      if (!el) return; const von = mitte, sp = spalt, mein = el; await laufe(1.5, a => { mitte = von + (50 - von) * sanft(a); spalt = sp + (60 - sp) * sanft(a); }); if (mein === el) this.weg();
    },
    weg() { nr++; if (el) el.remove(); el = null; },
  };
})();
