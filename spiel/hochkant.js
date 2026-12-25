// =====================================================================
//  PROBE hochkant (25.12.): Dein Handy ist sein Handy. Hält er im Spiel sein Handy in der Hand und du drehst deins hochkant,
//  füllt sein Display dein ganzes Display. Kein Zimmer mehr, nur noch der Chat. Drehst du zurück, sitzt du wieder am Schreibtisch.
//  Und umgekehrt: Drehst du deins mitten in der Szene hoch, holt er seins heraus (wie der Handy-Knopf). Zurückdrehen legt es weg.
//  Die Bühne bleibt dieselbe, sie wird nur so verschoben und vergrößert, dass genau das Display zu sehen ist (passe). Gedanken im Chat oben, sonst unten, Antworten unten.
//  Im Vollbild ist das Spiel auf quer gesperrt, damit es im Liegen nicht kippt. Erst wer beim Handy auf „Hochkant“ tippt, gibt das Drehen frei (gemerkt).
//  Nicht bei „Daneben“: Dort steht Lynn neben dem Handy. Ohne Handy in der Hand und ohne Blick bleibt der Dreh-Hinweis, und das Spiel hält an.
// =====================================================================
const Hochkant = (() => {
  const B = document.getElementById('buehne'), hoch = matchMedia('(orientation:portrait)'), BREIT = 542, MIN = 930, MERK = 'dvw-hochkant';   // Display in Bühnen-Pixeln: 542 breit, normal 1024 hoch
  const $ = i => document.getElementById(i), touch = () => matchMedia('(pointer:coarse)').matches, voll = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  let an = false, zu = 0, sperrt = 0, api = null, moeglich = false, richtung = '', gezeigt = 0, gerade = false, knopf = null, leiste = null, knopfZeit = 0, warOffen = false, halten = false;
  let gewollt = false; try { gewollt = localStorage.getItem(MERK) === '1'; } catch (e) { /* kein Speicher */ }
  const offen = () => B.classList.contains('handyoffen') && !B.classList.contains('pr-daneben') && !$('zimmer').classList.contains('an'), dabei = () => Probe.an('hochkant') && offen();
  // Vollbild: quer gesperrt, außer das Handy ist in der Hand und der Spieler hat Hochkant gewählt.
  // halten: Nach dem Tipp auf „Hochkant“ steht das Bild sofort hochkant, das echte Handy aber noch quer. Erst wenn es auch steht (Lagesensor), darf der Bildschirm wieder dem Drehen folgen
  const soll = () => !(gewollt && dabei()) ? 'landscape' : halten ? 'portrait' : 'any';
  function lage(e) { if (e.beta == null) return; if (Math.abs(e.beta) > 40 && Math.abs(e.gamma) < 35) { halten = false; removeEventListener('deviceorientation', lage); sperre(); } }
  function merke() { if (gewollt) return; gewollt = true; try { localStorage.setItem(MERK, '1'); } catch (e) { /* kein Speicher */ } }
  function sperre() { const r = soll(); if (r === richtung) return; richtung = r; if (voll()) try { screen.orientation.lock(r).catch(() => { }); } catch (e) { /* geht hier nicht, dann dreht der Browser selbst */ } }
  function setze(neu) {
    if (neu === an) return; an = neu; if (an && !leiste) bauen();
    B.classList.toggle('hoch', an); document.documentElement.classList.toggle('ist-hoch', an); if (an) { $('drehen').classList.add('war-hoch'); merke(); } api.melde();
  }
  function bauen() {
    leiste = document.createElement('button'); leiste.id = 'hochweg'; leiste.type = 'button'; leiste.setAttribute('aria-label', 'Handy weglegen'); leiste.innerHTML = '<i></i>'; document.body.appendChild(leiste);
    leiste.addEventListener('pointerdown', e => e.stopPropagation()); leiste.addEventListener('click', e => { e.stopPropagation(); if (api.blick()) api.zu(); });
  }
  function pruefe() {
    clearTimeout(zu); const o = offen(), f = dabei();
    if (o !== warOffen) { warOffen = o; if (o) einladen(); else { ausladen(); halten = false; } }
    if (!hoch.matches) {   // quer: ein freiwilliger Blick ist damit vorbei
      gerade = true; const war = an; setze(false); if (war && api.blick()) api.zu();
    } else if (f) { gerade = false; setze(true); }
    else if (an) zu = setTimeout(() => { if (!(hoch.matches && dabei())) setze(false); }, 430);   // hochkant weggelegt: erst rutscht es aus dem Bild
    else if (gerade && moeglich && Probe.an('hochkant')) { gerade = false; api.auf(); }   // hochgenommen: Er schaut aufs Handy
    document.documentElement.classList.toggle('hoch-blick', an && api.blick());
    clearTimeout(sperrt); sperrt = setTimeout(() => sperre(), an ? 450 : 0);
  }
  // Einladung neben dem Handy, höchstens dreimal, bis man es einmal gemacht hat
  function einladen() {
    if (!dabei() || !touch() || hoch.matches || Spiel.schnell || (gewollt && voll()) || gezeigt >= 3) return; gezeigt++;
    if (!knopf) { knopf = document.createElement('button'); knopf.id = 'hochkantknopf'; knopf.type = 'button'; knopf.innerHTML = '<i></i><span><b>Hochkant</b>Dann ist es deins.</span>'; B.appendChild(knopf); knopf.addEventListener('pointerdown', e => e.stopPropagation()); knopf.addEventListener('click', e => { e.stopPropagation(); gewaehlt(); }); }
    clearTimeout(knopfZeit); knopfZeit = setTimeout(() => { knopf.classList.add('an'); knopfZeit = setTimeout(ausladen, 7000); }, 900);
  }
  function ausladen() { clearTimeout(knopfZeit); if (knopf) knopf.classList.remove('an'); }
  function gewaehlt() {
    ausladen(); merke();
    if (voll() && screen.orientation && screen.orientation.lock) { halten = true; addEventListener('deviceorientation', lage); sperre(); return; }   // kippt sofort; beim Weglegen wieder quer
    api.sag('Dreh dein Handy einfach hochkant.');
  }
  return {
    get an() { return an; }, richtung: () => richtung = soll(), vergiss() { gezeigt = 0; },
    start(a) { api = a; new MutationObserver(pruefe).observe(B, { attributes: true, attributeFilter: ['class'] }); hoch.addEventListener('change', pruefe); platz(); pruefe(); },
    moeglich(j) { if (j === moeglich) return; moeglich = j; if (j && !offen() && hoch.matches && gerade) pruefe(); },
    // Lage der Bühne: Display links oben, so breit wie der Bildschirm. true = übernommen
    passe(w, h) {
      if (!an) return false; const s = Math.min(w / BREIT, h / MIN), hh = Math.round(h / s);
      B.style.transform = `translate(${((w - BREIT * s) / 2).toFixed(1)}px,0) scale(${s})`; B.style.setProperty('--hh', hh + 'px'); B.style.setProperty('--px', (1 / s).toFixed(3)); return true;
    }
  };
  // Platz für die Antworten: Der Chat rückt so weit hoch, dass die letzte Nachricht darüber steht
  function platz() {
    const w = $('wahl'); new ResizeObserver(() => {
      B.style.setProperty('--wh', (w.querySelector('button') ? w.offsetHeight + 40 : 0) + 'px'); const m = an && document.querySelector('#handy .c-msgs');
      if (m) for (const t of [30, 160, 320]) setTimeout(() => { m.scrollTop = m.scrollHeight; }, t);
    }).observe(w);
  }
})();
