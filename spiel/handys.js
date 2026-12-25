// =====================================================================
//  HANDYS (Probe): „Andere Handys“ – Lena, Jonas, Mia, Lynn. Sie liegen nebeneinander auf dem Tisch und brummen der Reihe nach.
//  Antippen startet den Epilog auf diesem Handy (EPILOG_… in story.txt), danach liegt man wieder hier. Noch nicht freigespielt = Bildschirm dunkel, mit Hinweis.
// =====================================================================
const Handys = (() => {
  const LISTE = [
    { k: 'lenahandy', n: 'Lena', label: 'EPILOG_LENA', uhr: '19:48', tag: 'Freitag', von: 'Mama', was: 'Sind schon alle da? 🥰', frei: () => true },
    { k: 'jonashandy', n: 'Jonas', label: 'EPILOG_JONAS', uhr: '21:06', tag: 'Freitag', von: 'Entwurf', was: 'wie gehts dir', frei: S => S.enden.includes('Leiser'), zu: 'Geht an, wenn du das Ende gefunden hast, bei dem es klingelt.' },
    { k: 'miahandy', n: 'Mia', label: 'EPILOG_MIA', uhr: '00:58', tag: 'Samstag', von: 'Lena 🎂', was: 'bist du gut weitergekommen? 🫶', frei: S => !!(S.szenen || {}).TANZ, zu: 'Geht an, wenn du ihr auf der Tanzfläche begegnet bist.' },
    { k: 'lynnhandy', n: 'Lynn', label: 'EPILOG_LYNN', uhr: '02:31', tag: 'Samstag', von: 'Schwesterherz', was: 'und??', frei: S => S.enden.includes('Montagabend'), zu: 'Geht an, wenn du das Ende mit ihr gefunden hast.' },
  ];
  const reduziert = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const dabei = () => LISTE.filter(x => Probe.an(x.k)), mehr = () => dabei().length > 1, wem = x => x.n + (x.n.endsWith('s') ? '’' : 's') + ' Handy';
  let el = null, api = null, zeit = [], alleFrei = false, laeuft = false;
  const spaeter = (fn, ms) => zeit.push(setTimeout(fn, ms)), frei = x => alleFrei || x.frei(api.S());
  const klang = (n, vol) => { if (typeof Ton !== 'undefined' && Ton.bereit) Ton.spiele(n, { vol }); };
  const sag = t => { el.querySelector('.hy-sag').textContent = t; };
  function brumme(b, ton) { b.classList.remove('brummt'); void b.offsetWidth; b.classList.add('brummt', 'hell'); if (ton) klang('bzzz', .22); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('hell'), 5200); }
  function runde(i) {   // eins nach dem anderen; es brummt nur hörbar, solange man noch nicht dran war
    const da = [...el.querySelectorAll('.hy-h.frei')]; if (!da.length) return; const b = da[i % da.length]; brumme(b, i < da.length); spaeter(() => runde(i + 1), 3400);
  }
  function oeffne(b, x) {
    if (laeuft) return; laeuft = true; zeit.forEach(clearTimeout); zeit = []; klang('klick', .5);
    const S = api.S(); S.handys = Object.assign({}, S.handys, { [x.n]: 1 }); api.sichern(); const r = b.querySelector('.hy-geraet').getBoundingClientRect(), t = el.getBoundingClientRect(), m = t.width / el.offsetWidth || 1;
    b.style.setProperty('--zx', ((t.left + t.width / 2 - r.left - r.width / 2) / m).toFixed(0) + 'px'); b.style.setProperty('--zy', ((t.top + t.height / 2 - r.top - r.height / 2) / m).toFixed(0) + 'px');
    b.classList.remove('brummt'); b.classList.add('hell', 'nimmt'); el.classList.add('geht'); spaeter(() => { laeuft = false; api.los(x.label); }, reduziert ? 300 : 1150);
  }
  return {
    LISTE, mehr,
    // ist nur eins dabei, steht im Menü gleich der Name, und Antippen startet es direkt
    einziges() { const x = dabei()[0]; return x && { name: wem(x), label: x.label }; },
    // im Menü nur, wenn es etwas zu sehen gibt
    punkt: S => dabei().some(x => x.frei(S)) && S.enden.length > 0,
    oeffnen(ziel, schnitt, alle) {
      el = ziel; api = schnitt; alleFrei = !!alle; laeuft = false; zeit.forEach(clearTimeout); zeit = []; el.classList.remove('geht'); const da = dabei(), S = api.S(), gelesen = S.handys || {};
      el.innerHTML = `<div class="hy-tisch"></div><div class="hy-reihe">${da.map(x => `<button type="button" class="hy-h hy-${x.n.toLowerCase()}${frei(x) ? ' frei' : ''}" aria-label="${wem(x)}${frei(x) ? '' : ', noch dunkel'}"><span class="hy-schein"></span><span class="hy-geraet"><span class="hy-schirm"><b class="hy-uhr">${x.uhr}</b><i class="hy-tag">${x.tag}</i><span class="hy-karte"><b>${x.von}</b><span>${x.was}</span></span></span></span><span class="hy-name">${x.n}${gelesen[x.n] ? '<svg viewBox="0 0 26 16"><path d="M1.5 8.5 6 13 15 3M10 11.8l1.4 1.2L21 3"/></svg>' : ''}</span></button>`).join('')}</div>
        <div class="hy-unten"><button class="knopf hy-zurueck" type="button">Zurück</button><div class="hy-sag" aria-live="polite">${da.length > 1 ? 'Andere Handys. Derselbe Freitag.' : 'Derselbe Freitag.'}</div></div>`;
      el.querySelectorAll('.hy-h').forEach((b, i) => {
        const x = da[i]; b.style.setProperty('--i', i);
        b.onclick = ev => { ev.stopPropagation(); if (frei(x)) return oeffne(b, x); sag(x.zu); b.classList.remove('nein'); void b.offsetWidth; b.classList.add('nein'); };
        b.onmouseenter = b.onfocus = () => { if (laeuft) return; if (frei(x)) b.classList.add('hell'); sag(frei(x) ? wem(x) + '.' : x.zu); };
      });
      el.querySelector('.hy-zurueck').onclick = ev => { ev.stopPropagation(); this.schliessen(); api.zurueck(ev); };
      spaeter(() => runde(0), 1500);
    },
    schliessen() { zeit.forEach(clearTimeout); zeit = []; if (el) el.querySelectorAll('.hy-h').forEach(b => clearTimeout(b._t)); },
  };
})();
