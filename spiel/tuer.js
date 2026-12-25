// =====================================================================
//  TUER (Probe tuerlicht): Licht unter der Zimmertür. Zu Hause liegt man lange mit Blick auf die Tür (N02, N02D). Solange Sophie da ist, brennt im Flur Licht.
//  Klopft sie, stehen ihre Füße davor. Geht sie, geht das Licht aus. In der Nacht kommt sie noch einmal vorbei.
//  Skript: @flur an | aus | fuesse von-rechts | fuesse von-links | weg nach-links | weg nach-rechts      Stand: V.flur (1/0), ohne Angabe gilt bis Fr 22:05 „an“
//  Lage in Bildpunkten der gemalten Bilder (1920 × 1072): Unterkante der Tür bei y = 580, x = 868 bis 1067
// =====================================================================
const Tuer = (() => {
  const BILD = { N02: 1, N02D: 1 }, ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches; let nr = 0, stehtDa = false;
  const an = () => Probe.an('tuerlicht'), brennt = V => V.flur !== undefined ? !!V.flur : (V.uhr || 0) < 22 * 60 + 5;
  function bauen(V, code) {
    const i = ++nr, e = document.createElement('div'); e.className = 'pr-tuer' + (brennt(V) ? ' an' : '') + (code === 'N02D' ? ' dunkel' : '');
    // Der Boden ohne Schuh, Decke und Bettkante: nur dahin fällt das Licht
    e.innerHTML = `<svg viewBox="820 560 300 100" preserveAspectRatio="none"><defs>
      <linearGradient id="tuB${i}" gradientUnits="userSpaceOnUse" x1="0" y1="581" x2="0" y2="643"><stop offset="0" stop-color="#ffd494" stop-opacity=".5"/><stop offset=".25" stop-color="#ffca84" stop-opacity=".24"/><stop offset="1" stop-color="#ffc27a" stop-opacity="0"/></linearGradient>
      <linearGradient id="tuO${i}" gradientUnits="userSpaceOnUse" x1="0" y1="579" x2="0" y2="566"><stop offset="0" stop-color="#ffd494" stop-opacity=".26"/><stop offset="1" stop-color="#ffd494" stop-opacity="0"/></linearGradient>
      <linearGradient id="tuS${i}" gradientUnits="userSpaceOnUse" x1="0" y1="580" x2="0" y2="636"><stop offset="0" stop-color="#0b0f1a" stop-opacity=".95"/><stop offset=".3" stop-color="#0b0f1a" stop-opacity=".5"/><stop offset="1" stop-color="#0b0f1a" stop-opacity="0"/></linearGradient>
      <clipPath id="tuK${i}"><path clip-rule="evenodd" d="M868 560H1067V579L1118 643L1088 643L1072 634L1050 630L1030 631L1000 635L962 641L822 642ZM865 602L872 595L884 591L920 590L933 595L939 607L933 618L920 622L883 618L867 612Z"/></clipPath></defs>
      <g class="tu-licht" clip-path="url(#tuK${i})"><path d="M868 566H1067V579H868Z" fill="url(#tuO${i})"/><path d="M868 581H1067L1118 643H822Z" fill="url(#tuB${i})"/><rect x="868.5" y="578.6" width="198" height="3.4" rx="1" fill="#ffdca6"/>
        <g class="tu-fuss"><path d="M946 577.6H969V582.4L976 640H933L946 582.4Z" fill="url(#tuS${i})"/></g><g class="tu-fuss"><path d="M984 577.6H1007V582.4L1021 640H978L984 582.4Z" fill="url(#tuS${i})"/></g></g></svg>`;
    if (stehtDa) e.querySelectorAll('.tu-fuss').forEach(f => { f.style.opacity = 1; });
    return e;
  }
  const da = () => [...document.querySelectorAll('.ebene.an .pr-tuer')].pop();
  // zwei Schritte, die Füße abwechselnd; seite: 1 = rechts, -1 = links
  function gehe(seite, rein) {
    const e = da(); if (!e) return 0; const f = [...e.querySelectorAll('.tu-fuss')]; if (seite < 0) f.reverse(); if (!rein) f.reverse();   // wer kommt, setzt zuerst den Fuß, der am weitesten hat
    const dauer = ruhig ? 300 : 1500, weit = 165 * seite;
    f.forEach((x, i) => {
      const s = i * .22; x.style.opacity = 1; let w = ruhig ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: `translateX(${weit}px)`, offset: 0 }, { transform: `translateX(${weit}px)`, offset: s }, { transform: `translateX(${weit * .48}px)`, offset: s + .22 }, { transform: `translateX(${weit * .48}px)`, offset: s + .44 }, { transform: 'none', offset: Math.min(1, s + .72) }, { transform: 'none', offset: 1 }];
      if (!rein) w = w.map(k => Object.assign({}, k, 'offset' in k ? { offset: 1 - k.offset } : {})).reverse();
      x.getAnimations().forEach(a => a.cancel()); const a = x.animate(w, { duration: dauer, easing: 'linear', fill: rein ? 'none' : 'forwards' }); if (!rein) a.onfinish = () => { x.style.opacity = 0; a.cancel(); };
    });
    return dauer;
  }
  return {
    an, neu() { stehtDa = false; },
    lege(innen, code, V) { if (an() && BILD[code]) innen.appendChild(bauen(V, code)); },
    // engine.js: @flur …; gibt die Dauer in ms zurück
    los(was, wohin, V) {
      if (!an()) return 0; const e = da();
      if (was === 'an' || was === 'aus') { V.flur = was === 'an' ? 1 : 0; if (was === 'aus') stehtDa = false; if (e) e.classList.toggle('an', was === 'an'); return 0; }
      const seite = /links/.test(wohin || '') ? -1 : 1; stehtDa = was === 'fuesse'; return gehe(seite, was === 'fuesse');
    },
  };
})();
