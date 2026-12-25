// =====================================================================
//  BALKEN (Probe): „Deine Woche in Balken“ – der Wochenbericht, der am Montagmorgen ohnehin kommt (@wohlbefinden), lässt sich antippen.
//  Sieben Balken, jeder antippbar. Freitag, Samstag und Sonntag hängen davon ab, wie gespielt wurde (typ, weg, punkte), die Tage davor sind immer gleich.
//  Erst wachsen sechs Balken, in der Mitte bleibt eine Lücke, dann kommt der Freitag. Texte sind ein Entwurf.
//  phone.js baut HTML ein und ruft zeige()/steige(); engine.js: @handy balken.
// =====================================================================
const Balken = (() => {
  const KURZ = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], LANG = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'], FR = 4, HOEHE = 300;
  const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let min = [], a = null;
  const std = m => { const h = Math.floor(m / 60), r = m % 60; return h ? `${h} Std.${r ? ` ${r} Min.` : ''}` : `${r} Min.`; };
  function woche(V) {
    const p = Math.max(0, V.punkte || 0), viel = p > 3;   // Party mit viel Handy: der Freitag sieht aus wie jeder andere Tag („Sieht man nicht.“)
    const fr = V.typ === 'gluecklich' ? 38 : V.typ === 'afterparty' ? (viel ? 189 + p * 7 : 83 + p * 14) : V.typ === 'party' ? (viel ? 178 + p * 7 : 57 + p * 16) : V.weg === 'A' && V.lernstand >= V.LERN_MITTEL ? 61 + p * 13 : 263 + p * 12;
    return [217, 194, 228, 206, fr, V.typ === 'gluecklich' ? 91 : 113 + p * 21, 58 + p * 14];
  }
  function waehle(i) {
    a.querySelectorAll('.bk-t').forEach((t, n) => { t.classList.toggle('an', n === i); t.setAttribute('aria-pressed', n === i); });
    a.querySelector('.bk-tag').textContent = LANG[i]; a.querySelector('.bk-wert').textContent = std(min[i]); a.querySelector('.bk-heute').classList.add('an');
  }
  return {
    html: `<div class="app" data-app="balken"><div class="bk-kopf"><span>←</span><b>Digitales Wohlbefinden</b></div>
      <div class="bk-titel">Deine Woche</div><div class="bk-summe"></div><div class="bk-karte"><div class="bk-heute" aria-live="polite"><span class="bk-tag">Freitag</span><b class="bk-wert">0 Min.</b></div><div class="bk-feld"><div class="bk-linien"></div>${KURZ.map(t => `<button type="button" class="bk-t"><i></i><span>${t}</span></button>`).join('')}</div></div>
      <div class="bk-apps"></div></div>`,
    frAn: V => woche(V)[FR],
    zeige(el, V) {
      a = el.querySelector('[data-app=balken]'); min = woche(V); const summe = min.reduce((x, y) => x + y, 0), max = Math.max(300, ...min), jeStd = HOEHE / max * 60;
      a.querySelector('.bk-summe').textContent = `${Math.floor(summe / 60)} Std. Bildschirmzeit`; a.querySelector('.bk-heute').classList.remove('an');
      a.querySelector('.bk-linien').innerHTML = [2, 4, 6].filter(h => h * 60 <= max).map(h => `<i style="bottom:${Math.round(h * jeStd)}px"><em>${h} Std.</em></i>`).join('');
      a.querySelectorAll('.bk-t').forEach((t, i) => { t.classList.remove('an'); t.setAttribute('aria-label', `${KURZ[i]} ${std(min[i])}`); const b = t.querySelector('i'); b.style.transition = 'none'; b.style.height = '0px'; t.onclick = ev => { ev.stopPropagation(); if (a.classList.contains('fertig')) waehle(i); }; ['pointerdown', 'pointerup'].forEach(n => { t['on' + n] = ev => ev.stopPropagation(); }); });
      const teil = [['WhatsApp', .41], ['Instagram', .34], ['Andere', .25]];
      a.querySelector('.bk-apps').innerHTML = teil.map(([n, x]) => `<div><b>${n}</b><span>${std(Math.round(summe * x))}</span></div>`).join(''); a.classList.remove('fertig');
    },
    async steige(warte) {
      const b = [...a.querySelectorAll('.bk-t i')], hoch = (i, s) => { const h = Math.max(6, Math.round(min[i] / Math.max(300, ...min) * HOEHE)); b[i].style.transition = ruhig ? 'none' : `height ${s}s cubic-bezier(.2,.8,.25,1)`; b[i].style.height = h + 'px'; };
      void a.offsetWidth; for (let i = 0; i < 7; i++) if (i !== FR) { hoch(i, .55); await warte(95); }
      await warte(900); const s = .35 + min[FR] / 220; hoch(FR, s); waehle(FR); await warte(s * 1000 + 60); a.classList.add('fertig');
    },
  };
})();
