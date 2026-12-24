// =====================================================================
//  HINLEGEN (Probe): Sonntagabend lässt er das Handy liegen. Dann heißt es: „Leg deins auch hin.“
//  Der Lagesensor merkt, dass das echte Handy mit dem Display nach unten liegt. Es brummt wirklich auf dem Tisch, viermal, und man sieht nicht, wer es ist.
//  Nach zwanzig Sekunden klingelt es. Wer vorher nachschaut, erfährt, wofür. Ohne Lagesensor (Laptop) kommt die Stelle im Spiel nicht vor.
//  iPhones geben den Sensor erst nach einer Frage her, und die darf nur auf ein Tippen kommen: darum dort vorher eine Seite mit „Hinlegen“. Wer ablehnt, wird nicht noch mal gefragt.
// =====================================================================
const Hinlegen = (() => {
  const BRUMMT = [4.6, 8.8, 10.1, 15.4], DAUER = 20, ZAHL = ['', 'Einmal', 'Zweimal', 'Dreimal', 'Viermal'];
  const FINGER = matchMedia('(pointer:coarse)').matches, FRAGT = FINGER && window === window.top && !/Chrome\//.test(navigator.userAgent) && typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function';
  let hoehe = null, abgelehnt = false, taste = false, el = null, fertig = null, takt = 0;
  // hoehe: 1 = Display zeigt zur Decke, -1 = Display liegt auf dem Tisch
  addEventListener('deviceorientation', e => { if (e.beta == null || e.gamma == null) return; const g = Math.PI / 180; hoehe = Math.cos(e.beta * g) * Math.cos(e.gamma * g); });
  const unten = () => taste || (hoehe !== null && hoehe < -.8), oben = () => !taste && (hoehe === null || hoehe > -.35);
  const druecken = an => e => { if (!el || !el.classList.contains('ohne')) return; if (e.type.startsWith('key') && e.code !== 'Space') return; e.preventDefault(); e.stopPropagation(); taste = an; };
  addEventListener('keydown', druecken(true), true); addEventListener('keyup', druecken(false), true);
  const halten = an => e => { e.stopPropagation(); if (el.classList.contains('ohne') && FINGER && !e.target.closest('button')) taste = an; };
  function baue() {
    el = document.createElement('div'); el.id = 'hinlegen'; el.innerHTML = '<div class="hl-seite"></div>'; document.getElementById('handy').after(el);
    el.addEventListener('pointerdown', halten(true)); ['pointerup', 'pointercancel'].forEach(t => el.addEventListener(t, halten(false))); el.addEventListener('click', e => e.stopPropagation()); el.addEventListener('contextmenu', e => e.preventDefault());
  }
  const seite = html => { const s = el.querySelector('.hl-seite'); s.innerHTML = html; s.classList.remove('neu'); void s.offsetWidth; s.classList.add('neu'); return s; };
  const knopf = (s, t, tu) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; (s.querySelector('.hl-knoepfe') || s).appendChild(b); return new Promise(r => b.addEventListener('click', () => r(tu ? tu() : t))); };
  function weg() { clearInterval(takt); taste = false; Ton.stoppe('wecker', .3); if (el) el.className = ''; if (fertig) { const f = fertig; fertig = null; f(); } }
  // wartet, bis die Lage „lang“ Millisekunden am Stück stimmt; die Uhr steht, solange eine andere App offen ist. je(sek) läuft bei jedem Schritt mit
  function bis(lage, lang, je) {
    return new Promise(r => { let da = 0, sek = 0, vor = performance.now(); clearInterval(takt); takt = setInterval(() => { const t = performance.now(), d = t - vor; vor = t; if (document.hidden) return; sek += d / 1000; if (je) je(sek); da = lage() ? da + d : 0; if (da >= lang) { clearInterval(takt); r(sek - da / 1000); } }, 80); });
  }
  const TEL = '<div class="hl-tel"><i></i><b></b></div>';
  async function erlaubnis() {   // iPhone, iPad: true, sobald der Sensor etwas liefert
    el.className = 'an'; const s = seite(TEL + '<p>Leg deins auch hin.</p><p class="hl-klein">Gleich wirst du gefragt, ob das Spiel merken darf, wie dein Handy liegt.</p><div class="hl-knoepfe"></div>');
    const ja = await Promise.race([knopf(s, 'Hinlegen', () => DeviceOrientationEvent.requestPermission().then(x => x === 'granted', () => false)), knopf(s, 'Lieber nicht', () => null)]);
    if (ja === false) abgelehnt = true; for (let i = 0; ja && hoehe === null && i < 15; i++) await new Promise(r => setTimeout(r, 100));
    return ja && hoehe !== null;
  }
  async function ablauf() {
    if (hoehe === null && FRAGT && !abgelehnt && !await erlaubnis()) return weg();
    const ohne = hoehe === null; el.className = 'an' + (ohne ? ' ohne' : '');
    const s = seite(`${TEL}<p>Leg deins auch hin.</p><p class="hl-klein">${ohne ? (FINGER ? 'Eigentlich: Display nach unten. Hier: Finger auf dem Bildschirm lassen.' : 'Am Handy: Display nach unten. Hier: Leertaste gedrückt halten.') : 'Display nach unten. Wenn es klingelt, ist es vorbei.'}</p>`);
    if (await Promise.race([bis(unten, 450).then(() => 'liegt'), knopf(s, 'Lieber nicht')]) !== 'liegt') return weg();
    // liegt: alles schwarz, damit auch ein kurzer Blick nichts verrät
    el.classList.add('liegt'); Ton.spiele('handy_ablegen'); let zahl = 0, klingelt = false;
    const sek = await bis(oben, 160, t => {
      if (zahl < BRUMMT.length && t >= BRUMMT[zahl]) { zahl++; Ton.vibration('tisch'); }
      if (!klingelt && t >= DAUER) { klingelt = true; Ton.spiele('wecker', { vol: .45, merke: true }); }
    });
    Ton.stoppe('wecker', .3); el.classList.remove('liegt'); const n = Math.max(1, Math.round(sek)), wort = ZAHL[zahl];
    if (!klingelt) {
      await knopf(seite(`<strong>${n}</strong><p>${n === 1 ? 'Sekunde' : 'Sekunden'}.</p><p class="hl-klein s2">${zahl ? `${wort} hat es gebrummt.` : 'Es hat nicht mal gebrummt.'}</p>${zahl ? '<p class="s3">Es war das Wetter. Regen bis 22 Uhr.</p>' : ''}<div class="hl-knoepfe s4"></div>`), 'Weiter');
      return weg();
    }
    const q = seite(`<strong>${DAUER}</strong><p>Sekunden. ${wort} hat es gebrummt.</p><p class="s2">Du weißt nicht, wer es war.</p><div class="hl-knoepfe s3"></div>`);
    if (await Promise.race([knopf(q, 'Wer war’s?'), knopf(q, 'Egal')]) === 'Egal') return weg();
    await knopf(seite('<p>Das Wetter.</p><p class="hl-klein s2">Viermal. Regen bis 22 Uhr.</p><div class="hl-knoepfe s3"></div>'), 'Weiter'); weg();
  }
  return {
    geht: () => hoehe !== null || (FRAGT && !abgelehnt), weg,
    los() { if (!el) baue(); weg(); return new Promise(r => { fertig = r; ablauf(); }); },
  };
})();
