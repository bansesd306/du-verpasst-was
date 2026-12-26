// =====================================================================
//  LESEN UND HÖREN (Probe, Schalter „lesen“): Schreibtempo, Schriftgröße, Geräusche als Text, Lichtblitze aus.
//  Mit dem Schalter „einstellungen“ wird daraus ein Fenster „Einstellungen“ mit drei Reitern, dazu: von selbst weiter, Musik, Geräusche, Vibration, Wackeln.
//  Zu finden im Menü unten und im Verlauf. Ohne Änderung läuft alles wie bisher (Tempo normal, Schrift normal, Rest aus).
// =====================================================================
const Lesen = (() => {
  const SPEICHER = 'duverpasstwas_lesen', html = document.documentElement;
  const FRAGEN = [
    { k: 'tempo', r: 'Lesen', t: 'Text erscheint', w: [['ruhig', 'ruhig'], ['normal', 'normal'], ['flott', 'flott'], ['sofort', 'sofort']] },
    { k: 'schrift', r: 'Lesen', t: 'Schrift', w: [['normal', 'normal'], ['gross', 'groß']] },
    { k: 'weiter', r: 'Lesen', neu: 1, t: 'Nächster Satz', w: [['tippen', 'antippen'], ['selbst', 'von selbst']] },
    { k: 'musik', r: 'Ton', neu: 1, t: 'Musik', w: [['aus', 'aus'], ['leise', 'leise'], ['normal', 'normal']] },
    { k: 'geraeusche', r: 'Ton', neu: 1, t: 'Geräusche', w: [['aus', 'aus'], ['leise', 'leise'], ['normal', 'normal']] },
    { k: 'vibration', r: 'Ton', neu: 1, t: 'Vibration', w: [['aus', 'aus'], ['an', 'an']] },
    { k: 'toene', r: 'Ton', t: 'Geräusche als Text', w: [['aus', 'aus'], ['an', 'an']] },
    { k: 'blitze', r: 'Bild', t: 'Lichtblitze', w: [['an', 'an'], ['aus', 'aus']] },
    { k: 'wackeln', r: 'Bild', neu: 1, t: 'Bild wackelt mit', w: [['an', 'an'], ['aus', 'aus']] },
  ], REITER = ['Lesen', 'Ton', 'Bild'], NORMAL = { tempo: 'normal', schrift: 'normal', weiter: 'tippen', musik: 'normal', geraeusche: 'normal', vibration: 'an', toene: 'aus', blitze: 'an', wackeln: 'an' };
  const wahl = Object.assign({}, NORMAL);
  try { const g = JSON.parse(localStorage.getItem(SPEICHER)); FRAGEN.forEach(f => { if (g && f.w.some(x => x[0] === g[f.k])) wahl[f.k] = g[f.k]; }); } catch (e) { }
  const dabei = () => typeof Probe === 'undefined' || Probe.an('lesen');
  const mehr = () => dabei() && typeof Probe !== 'undefined' && Probe.an('einstellungen'), gilt = k => mehr() ? wahl[k] : NORMAL[k];   // die neuen Einstellungen nur mit ihrem Schalter
  const titel = () => mehr() ? 'Einstellungen' : 'Lesen und Hören', laut = k => ({ aus: 0, leise: .38, normal: 1 })[gilt(k)];
  // Vibration an einer Stelle abschalten, statt an jeder, die vibriert
  try { const v = navigator.vibrate; if (v) navigator.vibrate = m => gilt('vibration') === 'an' || m === 0 ? v.call(navigator, m) : false; } catch (e) { }
  function klassen() { html.classList.toggle('l-still', gilt('wackeln') === 'aus'); html.classList.toggle('l-gross', dabei() && wahl.schrift === 'gross'); html.classList.toggle('l-ohneblitz', dabei() && wahl.blitze === 'aus'); if (!dabei() || wahl.toene === 'aus') leeren(); }

  // ---------------- Geräusche als Text ----------------
  // Nur, was man hören soll. Tasten, Wischen und Klicks am Handy sieht man ohnehin.
  const TON = {
    bzzz: 'Handy vibriert', bzzz_dumpf: 'Handy vibriert, gedämpft', bzzz_doppel: 'Handy vibriert', bzzz_tisch: 'Handy vibriert auf dem Tisch', anruf: 'Handy klingelt', klingel: 'Handy klingelt', wecker: 'Wecker klingelt',
    tuer_auf: 'Tür geht auf', tuer_klack: 'Tür fällt zu', haustuer: 'Haustür fällt zu', tuerklingel: 'Es klingelt an der Tür', schloss: 'Schlüssel im Schloss', klopfen: 'Es klopft', badtuer: 'Wasser hört auf, die Badtür geht auf',
    lichtschalter: 'Lichtschalter', handy_ablegen: 'Handy wird abgelegt', decke1: 'Decke raschelt', decke2: 'Decke raschelt', buegel: 'Stoff raschelt', reissverschluss: 'Reißverschluss', blaettern: 'Blättern', stift: 'Stift schreibt', PR3_stift: 'Stift schreibt', tippen_laptop: 'Tippen am Laptop',
    schritte: 'Schritte', schritte_holz: 'Schritte', treppe: 'Schritte im Treppenhaus', strasse: 'Leute unten auf der Straße', voegel: 'Vögel', herzschlag: 'Herzschlag', tinnitus: 'Ohren pfeifen', ausatmen: 'Ausatmen', uhr: 'Uhr tickt',
    gelaechter: 'Gelächter', johlen: 'Alle johlen', jubel: 'Jubel', schrei: 'Jemand schreit', schief: 'Jemand singt schief', kotzen: 'Jemand übergibt sich', lynn_lacht1: 'Lynn lacht', lynn_lacht2: 'Lynn lacht', jonas_lacht: 'Jonas lacht', umarmung: 'Umarmung', kerze: 'Kerzen werden ausgepustet',
    glas: 'Glas zerbricht', feuerloescher: 'Feuerlöscher zischt', tasse: 'Geschirr klappert', aufraeumen: 'Besen fegt', stempel: 'Stempel', aufbau_shutdown: 'Ein Ton schwillt an', flashback: 'Rauschen',
  };
  const SCHLEIFE = { klingel: 'Handy klingelt', regen: 'Regen', wind: 'Wind', uhr: 'Uhr tickt', halle: 'Viele Stimmen in der Halle', herzschlag: 'Herzschlag', bass_fern: 'Bass von weit weg', bass_leiser: 'Bass, dumpf durch die Wand', oben: 'Schritte und Bass von oben', restaurant: 'Stimmen im Restaurant', seminar: 'Stimmen im Seminar', rauschen: 'Rauschen' };
  const MUSIK = { party: 'Partymusik', club: 'Clubmusik', flow: 'Ruhige Musik', lofi: 'Leise Musik', lied: 'Alle singen „Happy Birthday“', mia: 'Mias Lied', fern: 'Partymusik, gedämpft', spaet: 'Langsame Musik' };
  let feld = null, laufend = {}, musikJetzt = null; const zuletzt = {};
  function leeren() { if (feld) feld.textContent = ''; laufend = {}; }
  function sag(t, sek) {
    if (!t || !dabei() || wahl.toene !== 'an') return; const jetzt = performance.now();
    if (typeof Spiel !== 'undefined' && Spiel._debug && Spiel._debug.spul && Spiel._debug.spul.an) return;
    if (jetzt - (zuletzt[t] || -1e9) < 2600) return; zuletzt[t] = jetzt;
    feld = feld || document.getElementById('geraeusche'); if (!feld) return;
    while (feld.children.length > 1) feld.firstChild.remove();   // höchstens zwei Zeilen
    const z = document.createElement('div'); z.textContent = t; feld.appendChild(z); setTimeout(() => { z.classList.add('weg'); setTimeout(() => z.remove(), 400); }, sek * 1000);
  }
  const ton = (name, o) => { if (!(o && o.nachgeholt)) sag(TON[name], 2.4); };
  function schleife(name, an) { if (!an) { delete laufend[name]; return; } if (laufend[name]) return; laufend[name] = 1; sag(SCHLEIFE[name], 3); }
  function musik(art, opt) {
    if (art === 'aus' || opt === 'aus') { if (art === 'aus' || musikJetzt === art) musikJetzt = null; return; }
    if (musikJetzt === art) return; musikJetzt = art; if (MUSIK[art]) sag('♪ ' + MUSIK[art], 3.2);
  }

  // ---------------- Fenster ----------------
  const PROBESATZ = Sprache.wort('„Kopf aus. Fester Boden. Bis Montag.“'); let el = null, tipp = 0, vorher = null;
  function vorfuehren() {
    clearTimeout(tipp); const p = el.querySelector('.le-satz'); if (sofort()) { p.textContent = PROBESATZ; return; } let i = 0;
    (function los() { p.textContent = PROBESATZ.slice(0, ++i); if (i < PROBESATZ.length) tipp = setTimeout(los, ('.'.includes(PROBESATZ[i - 1]) ? 300 : 40) * faktor()); })();
  }
  let reiter = 'Lesen', imSpiel = false;
  function leere(b) {   // alles vergessen, was das Spiel sich gemerkt hat; die Einstellungen bleiben
    if (!b.dataset.sicher) { b.dataset.sicher = '1'; b.textContent = 'Wirklich? Enden, Abzeichen, Fotos und Spielstände sind dann weg.'; return; }
    try { new Set(Object.keys(localStorage).map(k => k.replace(/^probe:/, '')).filter(k => /^duverpasstwas_(v1$|halt_|platz_|spuren$)/.test(k))).forEach(k => localStorage.removeItem(k)); } catch (e) { }   // In der App steht „probe:“ davor (kopf.js), removeItem setzt es dort selbst davor (N54)
    location.reload();
  }
  function male() {
    const m = mehr(); el.classList.toggle('mehr', m); el.querySelector('h2').textContent = titel(); el.querySelectorAll('.le-reiter button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.r === reiter)));
    FRAGEN.forEach(f => { el.querySelector(`[data-f="${f.k}"]`).hidden = m ? f.r !== reiter : !!f.neu; }); el.querySelector('.le-satz').hidden = m && reiter !== 'Lesen'; const l = el.querySelector('.le-leeren'); l.hidden = !m || imSpiel; l.textContent = 'Fortschritt löschen'; delete l.dataset.sicher;
    FRAGEN.forEach(f => el.querySelectorAll(`[data-f="${f.k}"] button`).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.w === wahl[f.k])))); }
  function zu() { if (!offen()) return; clearTimeout(tipp); el.classList.remove('an'); if (vorher && vorher.isConnected) vorher.focus({ preventScroll: true }); }
  const offen = () => !!el && el.classList.contains('an');
  function oeffnen(ausSpiel) {   // ausSpiel: aus dem Verlauf heraus
    el = document.getElementById('lesen'); if (!el || !dabei()) return; vorher = document.activeElement; imSpiel = ausSpiel === true; reiter = 'Lesen';
    if (!el.firstChild) {
      el.innerHTML = `<div class="le-karte"><div class="le-kopf"><h2 id="le-h"></h2><div class="le-reiter" role="tablist">${REITER.map(r => `<button type="button" role="tab" data-r="${r}">${r}</button>`).join('')}</div></div>${FRAGEN.map(f => `<div class="le-z" data-f="${f.k}" role="group" aria-label="${f.t}"><span>${f.t}</span><div>${f.w.map(x => `<button type="button" data-w="${x[0]}">${x[1]}</button>`).join('')}</div></div>`).join('')}<p class="le-satz" aria-hidden="true"></p><div class="le-fuss"><button type="button" class="le-leeren">Fortschritt löschen</button><button type="button" class="le-zu">Fertig</button></div></div>`;
      el.addEventListener('click', e => {
        e.stopPropagation(); const b = e.target.closest('button'); if (e.target === el || (b && b.classList.contains('le-zu'))) return zu(); if (!b) return;
        if (b.dataset.r) { reiter = b.dataset.r; male(); return; } if (b.classList.contains('le-leeren')) return leere(b);
        const k = b.closest('.le-z').dataset.f; wahl[k] = b.dataset.w; try { localStorage.setItem(SPEICHER, JSON.stringify(wahl)); } catch (f) { }
        klassen(); male(); if (k === 'tempo' || k === 'schrift') vorfuehren(); if (k === 'musik' || k === 'geraeusche') { if (typeof Ton !== 'undefined') Ton.regler(); if (typeof Rahmen !== 'undefined') Rahmen.leiser(); if (k === 'geraeusche') setTimeout(() => Ton.spiele('haken'), 120); } if (k === 'vibration' && b.dataset.w === 'an' && navigator.vibrate) try { navigator.vibrate([60, 60, 60]); } catch (f) { } if (k === 'toene') { delete zuletzt['Handy vibriert']; sag('Handy vibriert', 2.4); }
      });
      addEventListener('keydown', e => { if (!offen()) return; if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); zu(); } else if (e.key === 'Tab') { const k = [...el.querySelectorAll('button')].filter(b => b.offsetParent), i = k.indexOf(document.activeElement); if (i < 0 || (e.shiftKey ? i === 0 : i === k.length - 1)) { e.preventDefault(); k[e.shiftKey ? k.length - 1 : 0].focus(); } e.stopImmediatePropagation(); } else e.stopImmediatePropagation(); }, true);
    }
    male(); el.classList.add('an'); vorfuehren(); el.querySelector('.le-zu').focus({ preventScroll: true });
  }
  const FAKTOR = { ruhig: 1.5, normal: 1, flott: .55, sofort: 1 };
  const faktor = () => dabei() ? FAKTOR[wahl.tempo] : 1, sofort = () => dabei() && wahl.tempo === 'sofort';
  klassen();
  // PROBE einstellungen: „von selbst“ – so lange bleibt ein fertig geschriebener Satz stehen
  const selbst = () => gilt('weiter') === 'selbst', lesezeit = s => Math.max(1500, 1000 + s.length * (sofort() ? 72 : 48)) * ({ ruhig: 1.35, flott: .8 }[wahl.tempo] || 1);
  return { titel, laut, selbst, lesezeit, oeffnen, zu, offen, faktor, sofort, ton, schleife, musik, klassen, dabei, wahl };
})();
