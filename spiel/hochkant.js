// =====================================================================
//  PROBE hochkant (25.12.): Dein Handy ist sein Handy. Hält er im Spiel sein Handy in der Hand und du drehst deins hochkant,
//  füllt sein Display dein ganzes Display. Kein Zimmer mehr, nur noch der Chat. Drehst du zurück, sitzt du wieder am Schreibtisch.
//  Und umgekehrt: Drehst du deins mitten in der Szene hoch, holt er seins heraus (wie der Handy-Knopf). Zurückdrehen legt es weg.
//  Die Bühne bleibt dieselbe, sie wird nur so verschoben und vergrößert, dass genau das Display zu sehen ist (passe). Gedanken im Chat oben, sonst unten, Antworten unten.
//  Drehsperre am Handy oder Vollbild (dort ist das Spiel auf quer gesperrt, damit es im Liegen nicht kippt): Ein Tipp auf „Hochkant“ neben dem Handy kippt nur das Bild
//  (kippen), der Bildschirm bleibt quer. Danach merkt der Lagesensor selbst, wie das Handy gehalten wird; ohne Sensor kommt der Knopf jedes Mal wieder.
//  Nicht bei „Daneben“: Dort steht Lynn neben dem Handy. Ohne Handy in der Hand und ohne Blick bleibt der Dreh-Hinweis, und das Spiel hält an.
// =====================================================================
const Hochkant = (() => {
  const B = document.getElementById('buehne'), hoch = matchMedia('(orientation:portrait)'), BREIT = 542, MIN = 930, MERK = 'dvw-hochkant';   // Display in Bühnen-Pixeln: 542 breit, normal 1024 hoch
  const $ = i => document.getElementById(i), touch = () => matchMedia('(pointer:coarse)').matches;
  let an = false, zu = 0, api = null, moeglich = false, gezeigt = 0, gerade = false, knopf = null, leiste = null, knopfZeit = 0, warOffen = false, gekippt = 0, sensor = false, lage = '', lageSeit = 0, halten = false;   // halten: gerade auf „Hochkant“ getippt, das echte Handy ist noch auf dem Weg nach oben
  let gewollt = false; try { gewollt = localStorage.getItem(MERK) === '1'; } catch (e) { /* kein Speicher */ }
  const offen = () => B.classList.contains('handyoffen') && !B.classList.contains('pr-daneben') && !$('zimmer').classList.contains('an'), dabei = () => Probe.an('hochkant') && offen();
  function merke() { if (gewollt) return; gewollt = true; try { localStorage.setItem(MERK, '1'); } catch (e) { /* kein Speicher */ } }
  function setze(neu, wieder) {
    if (neu === an && !wieder) return; an = neu; if (!an) { gekippt = 0; halten = false; } if (an && !leiste) bauen();
    B.classList.toggle('hoch', an); document.documentElement.classList.toggle('ist-hoch', an); if (an) { $('drehen').classList.add('war-hoch'); merke(); } api.melde();
  }
  function bauen() {
    leiste = document.createElement('button'); leiste.id = 'hochweg'; leiste.type = 'button'; leiste.setAttribute('aria-label', 'Handy weglegen'); leiste.innerHTML = '<i></i>'; B.appendChild(leiste);
    leiste.addEventListener('pointerdown', e => e.stopPropagation()); leiste.addEventListener('click', e => { e.stopPropagation(); if (api.blick()) api.zu(); });
  }
  function pruefe() {
    clearTimeout(zu); const o = offen(), f = dabei();
    if (o !== warOffen) { warOffen = o; o ? einladen() : ausladen(); }
    if (hoch.matches) gekippt = 0;   // der Bildschirm hat sich doch selbst gedreht
    if (!hoch.matches && !gekippt) {   // quer: ein freiwilliger Blick ist damit vorbei
      gerade = true; const war = an; setze(false); if (war && api.blick()) api.zu(); else if (o && !war) aufrecht();
    } else if (f) { gerade = false; setze(true); }
    else if (an) zu = setTimeout(() => { if (!((hoch.matches || gekippt) && dabei())) setze(false); }, 430);   // hochkant weggelegt: erst rutscht es aus dem Bild
    else if (gerade && moeglich && Probe.an('hochkant')) { gerade = false; api.auf(); }   // hochgenommen: Er schaut aufs Handy
    document.documentElement.classList.toggle('hoch-blick', an && api.blick());
  }

  // ---------- Bild kippen, während der Bildschirm quer bleibt ----------
  // Oben am Handy ist links, wenn es gegen den Uhrzeigersinn liegt (90°), sonst rechts
  const seite = () => { const w = screen.orientation && screen.orientation.type ? (screen.orientation.type === 'landscape-secondary' ? 270 : 90) : window.orientation; return w === 270 || w === -90 ? 1 : -1; };
  function kippen(ja) { if (hoch.matches || !!gekippt === ja || (ja && !dabei())) return; if (ja) { achsen(); gekippt = seite(); setze(true, true); } else { gekippt = 0; pruefe(); } }
  // Solange gekippt ist, rechnen Fingerpositionen und Maße im ganzen Spiel aufrecht (x nach rechts, y nach unten, so wie man das Handy hält)
  let achsenDa = false;
  function achsen() {
    if (achsenDa) return; achsenDa = true;
    const rect = Element.prototype.getBoundingClientRect; Element.prototype.getBoundingClientRect = function () { const r = rect.call(this); return !gekippt ? r : gekippt < 0 ? new DOMRect(innerHeight - r.bottom, r.left, r.height, r.width) : new DOMRect(r.top, innerWidth - r.right, r.height, r.width); };
    const gx = Object.getOwnPropertyDescriptor(MouseEvent.prototype, 'clientX'), gy = Object.getOwnPropertyDescriptor(MouseEvent.prototype, 'clientY');
    Object.defineProperty(MouseEvent.prototype, 'clientX', { ...gx, get() { return !gekippt ? gx.get.call(this) : gekippt < 0 ? innerHeight - gy.get.call(this) : gy.get.call(this); } });
    Object.defineProperty(MouseEvent.prototype, 'clientY', { ...gy, get() { return !gekippt ? gy.get.call(this) : gekippt < 0 ? gx.get.call(this) : innerWidth - gx.get.call(this); } });
    for (const n of ['elementFromPoint', 'elementsFromPoint']) { const alt = Document.prototype[n]; Document.prototype[n] = function (a, b) { return !gekippt ? alt.call(this, a, b) : gekippt < 0 ? alt.call(this, b, innerHeight - a) : alt.call(this, innerWidth - b, a); }; }
  }
  // Lagesensor: steht das echte Handy, oder liegt es quer? Erst nach einer knappen Sekunde, damit der Bildschirm Zeit hat, sich selbst zu drehen
  addEventListener('deviceorientation', e => {
    if (e.beta == null || e.gamma == null) return; sensor = true; if (!gewollt || hoch.matches || !Probe.an('hochkant')) return;
    const b = Math.abs(e.beta), g = Math.abs(e.gamma), neu = b > 42 && b < 138 && g < 25 ? 'steht' : g > 42 && (b < 30 || b > 150) ? 'quer' : '', t = performance.now();
    if (!neu) return; if (neu !== lage) { lage = neu; lageSeit = t; } if (neu === 'steht') halten = false; if (t - lageSeit < 800) return;
    if (neu === 'quer') { if (gekippt && !halten) kippen(false); } else aufrecht();
  });
  function aufrecht() { if (gewollt && sensor && lage === 'steht' && performance.now() - lageSeit > 800 && !gekippt && !hoch.matches && dabei()) kippen(true); }

  // ---------- Einladung neben dem Handy: höchstens dreimal, bis man es einmal gemacht hat ----------
  function einladen() {
    if (!dabei() || !touch() || hoch.matches || Spiel.schnell || (gewollt ? sensor : gezeigt >= 3)) return; gezeigt++;
    if (!knopf) { knopf = document.createElement('button'); knopf.id = 'hochkantknopf'; knopf.type = 'button'; knopf.innerHTML = '<i></i><span><b>Hochkant</b>Dann ist es deins.</span>'; B.appendChild(knopf); knopf.addEventListener('pointerdown', e => e.stopPropagation()); knopf.addEventListener('click', e => { e.stopPropagation(); ausladen(); merke(); halten = true; kippen(true); }); }
    clearTimeout(knopfZeit); knopfZeit = setTimeout(() => { knopf.classList.add('an'); knopfZeit = setTimeout(ausladen, 7000); }, 900);
  }
  function ausladen() { clearTimeout(knopfZeit); if (knopf) knopf.classList.remove('an'); }

  return {
    get an() { return an; }, get gekippt() { return gekippt; }, vergiss() { gezeigt = 0; },
    start(a) { api = a; new MutationObserver(pruefe).observe(B, { attributes: true, attributeFilter: ['class'] }); hoch.addEventListener('change', pruefe); platz(); pruefe(); },
    moeglich(j) { if (j === moeglich) return; moeglich = j; if (j && !offen() && hoch.matches && gerade) pruefe(); },
    // Lage der Bühne: Display links oben, so breit wie der Bildschirm. true = übernommen
    passe(w, h) {
      if (!an) return false; const W = gekippt ? h : w, H = gekippt ? w : h, s = Math.min(W / BREIT, H / MIN), hh = Math.round(H / s), rand = (W - BREIT * s) / 2;
      B.style.transform = (gekippt < 0 ? `translate(0,${(h - rand).toFixed(1)}px) rotate(-90deg)` : gekippt ? `translate(${w}px,${rand.toFixed(1)}px) rotate(90deg)` : `translate(${rand.toFixed(1)}px,0)`) + ` scale(${s})`;
      B.style.setProperty('--hh', hh + 'px'); B.style.setProperty('--px', (1 / s).toFixed(3)); return true;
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
