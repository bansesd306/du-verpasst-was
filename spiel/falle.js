// =====================================================================
//  FALLE (Probe): „Geheime Szene, nur noch 10 Minuten“ im Hauptmenü. Es gibt keine. Wer tippt, liest, wie lange er widerstanden hat.
//  Kommt einmal, nach dem ersten gefundenen Ende. Die Zeit läuft echt weiter, auch wenn das Spiel zu ist. Texte sind ein Entwurf.
// =====================================================================
const Falle = (() => {
  const DAUER = 10 * 60000; let bw = null, api = null, knopf = null, seite = null, zeig = null, uhr = null, warte = null;
  const st = () => api.S().falle, zwei = n => String(n).padStart(2, '0'), ton = (n, vol) => { if (typeof Ton !== 'undefined' && Ton.bereit) Ton.spiele(n, { vol }); };
  const imMenue = () => bw.classList.contains('menue-an') && !bw.classList.contains('ende-an');
  function baue() {
    knopf = document.createElement('button'); knopf.type = 'button'; knopf.id = 'z-falle'; knopf.innerHTML = '<small>Nur noch kurz</small><b>Geheime Szene</b><span class="fa-uhr"></span>'; bw.appendChild(knopf);
    seite = document.createElement('section'); seite.className = 'schirm2'; seite.id = 'z-s-falle'; bw.appendChild(seite);
    knopf.addEventListener('click', ev => { ev.stopPropagation(); if (!knopf.classList.contains('vorbei')) getippt(); });
  }
  function takt() {
    const s = st(); if (!s || s.zu) return stopp(); const rest = Math.max(0, s.bis - Date.now()), sek = Math.ceil(rest / 1000);
    knopf.querySelector('.fa-uhr').textContent = zwei(Math.floor(sek / 60)) + ':' + zwei(sek % 60); knopf.classList.toggle('eng', sek <= 60);
    if (rest) return; clearInterval(uhr); uhr = null; s.zu = 1; api.sichern();   // abgelaufen, ohne dass jemand getippt hat
    knopf.classList.add('vorbei'); knopf.classList.remove('eng'); knopf.querySelector('small').textContent = 'Abgelaufen'; knopf.querySelector('b').textContent = 'Da war nichts.'; knopf.querySelector('.fa-uhr').textContent = 'Du hast nichts verpasst.'; setTimeout(() => knopf.classList.remove('an'), 9000);
  }
  function getippt() {
    const s = st(), sek = Math.max(1, Math.round((Date.now() - s.seit) / 1000)); s.zu = 1; api.sichern(); stopp(); knopf.classList.remove('an');
    const zeit = sek < 100 ? `Du hast ${sek === 1 ? 'eine Sekunde' : sek + ' Sekunden'} gebraucht.` : `${Math.round(sek / 60) === 1 ? 'Eine Minute' : Math.round(sek / 60) + ' Minuten'} lang hast du widerstanden. Dann doch.`;
    seite.innerHTML = `<p>Es gibt keine geheime Szene.</p><p>Da stand nur, dass sie gleich weg ist.</p><p class="fa-klein">${zeit}</p><button class="knopf" type="button">Zurück</button>`;
    ton('lichtschalter', .5); zeig('s-falle'); seite.querySelector('button').onclick = ev => { ev.stopPropagation(); zeig(null); };
  }
  function stopp() { clearInterval(uhr); clearTimeout(warte); uhr = warte = null; }
  return {
    init(b, a, zeige) { bw = b; api = a; zeig = zeige; if (!knopf) baue(); },
    // rahmen.js ruft das bei jedem Weg ins Hauptmenü auf
    menue(vor) {
      if (!knopf) return; stopp(); knopf.classList.remove('an', 'vorbei', 'eng'); const S = api.S(); if (!vor && (!Probe.an('falle') || !S.enden.length || (S.falle && S.falle.zu))) return;
      knopf.querySelector('small').textContent = 'Nur noch kurz'; knopf.querySelector('b').textContent = 'Geheime Szene';
      warte = setTimeout(() => {
        if (!imMenue()) return; if (vor || !S.falle) { S.falle = { seit: Date.now(), bis: Date.now() + DAUER }; api.sichern(); }
        knopf.classList.add('an'); if (S.falle.bis > Date.now()) ton('ping', .35); takt(); if (!S.falle.zu) uhr = setInterval(takt, 250);
      }, vor ? 1500 : 6500);
    },
    stopp() { if (knopf) { stopp(); knopf.classList.remove('an'); } },
  };
})();
