// =====================================================================
//  SPIELSTÄNDE (Probe spielstand): Acht eigene Plätze und einer, der sich von selbst füllt.
//  Speichern: im Verlauf (die drei Striche) → „Speichern“. Laden: im Menü → „Spielstände“. „Weiter“ im Menü nimmt den Stand, der von selbst gesichert wurde, und geht
//  genau an der Stelle weiter, an der man aufgehört hat, nicht mehr am Kapitelanfang.
//  Was in einem Stand steht und wie er geladen wird: engine.js (platzJetzt, platzLaden), die schnelle Uhr dazu: zeitraffer.js.
//  Ein Stand merkt sich Namen, Antworten und Textzeilen, keine Zeilennummern. Darum überlebt er ein Update der App.
// =====================================================================
const Platz = (() => {
  const ZAHL = 8, VOR = 'duverpasstwas_platz_', $ = id => document.getElementById(id);
  const an = () => Probe.an('spielstand');
  const lies = k => { try { const p = JSON.parse(localStorage.getItem(VOR + k)); return p && p.f === 1 && (p.ab || p.z) ? p : null; } catch (e) { return null; } };
  function schreib(k, p) { try { localStorage.setItem(VOR + k, JSON.stringify(p)); return true; } catch (e) { return false; } }
  const weg = k => { try { localStorage.removeItem(VOR + k); } catch (e) { } };

  // ---------------- von selbst sichern ----------------
  let fest = false;
  function auto() {
    if (!an()) return; let p = null; try { p = Spiel.platzJetzt(); } catch (e) { console.error(e); } if (!p) return;
    const alt = lies('auto'); if (!p.ab && alt && alt.ab && p.dauer < 90000) return;   // eben erst neu angefangen: Der alte, weitere Stand bleibt noch
    if (alt && !/^s/.test(alt.lauf || '') && alt.dauer > (alt.lauf !== p.lauf ? 0 : p.dauer) + 120000) schreib('davor', alt);   // neues Spiel, „Ansehen“ oder ein älterer Platz desselben Durchgangs geladen: Der weitere Stand geht nicht verloren, er steht oben im Fenster (nicht, wenn er selbst nur ein Sprung war)
    schreib('auto', p); if (!fest) { fest = true; if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); }   // der Browser soll die Stände nicht von selbst wegräumen
  }
  addEventListener('visibilitychange', () => { if (document.hidden) auto(); }); addEventListener('pagehide', auto); setInterval(() => { if (!document.hidden) auto(); }, 45000);
  function weiter() { if (!an()) return null; const p = lies('auto'); return p && Spiel.platzGeht(p) ? p : null; }

  // ---------------- Ladeschirm ----------------
  let schirm = null, seit = 0;
  function schirmAuf(p) {
    if (!schirm) { schirm = document.createElement('div'); schirm.id = 'platzschirm'; schirm.setAttribute('role', 'status'); schirm.innerHTML = '<b></b><span></span>'; $('buehne').appendChild(schirm); }
    schirm.querySelector('b').textContent = Sprache.wort(p.titel); schirm.querySelector('span').textContent = p.uhr ? Sprache.wort(p.uhr) : ''; schirm.classList.remove('geht'); schirm.classList.add('an'); seit = performance.now();
  }
  async function schirmZu() {
    if (!schirm || !schirm.classList.contains('an')) return; const rest = 900 - (performance.now() - seit); if (rest > 0) await new Promise(r => setTimeout(r, rest));
    schirm.classList.add('geht'); setTimeout(() => { if (schirm.classList.contains('geht')) schirm.classList.remove('an', 'geht'); }, 520);
  }
  function laden(p) { zu(); schirmAuf(p); setTimeout(() => { Ton.init(); if (!Spiel.platzLaden(p)) schirmZu(); }, 60); }   // erst der Schirm, dann die Arbeit

  // ---------------- Fenster ----------------
  let el = null, spielt = false, danach = null, vorher = null, wahl = 0;
  const offen = () => !!el && el.classList.contains('an');
  const zwei = n => String(n).padStart(2, '0');
  function wann(t) { const d = new Date(t), h = new Date(), tag = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(), vor = Math.round((tag(h) - tag(d)) / 864e5), z = d.getHours() + ':' + zwei(d.getMinutes()); return vor === 0 ? `Heute, ${z}` : vor === 1 ? `Gestern, ${z}` : `${d.getDate()}.${d.getMonth() + 1}., ${z}`; }
  const bild = p => { const e = p.bild && typeof BILDER !== 'undefined' && BILDER[p.bild]; return e && e.datei && !p.schwarz ? Probe.datei(p.bild, e.datei) : ''; };
  function karte(i) {
    const p = lies(i), k = document.createElement('div'); k.className = 'pl-k' + (p ? '' : ' leer') + (wahl === i ? ' auf' : ''); k.dataset.i = i; const b = document.createElement('button'); b.type = 'button'; b.className = 'pl-b'; k.appendChild(b);
    const zeile = (c, t) => { const s = document.createElement('span'); s.className = c; s.textContent = t; return s; };
    if (!p) { b.append(zeile('pl-leer', spielt ? 'Hier speichern' : 'Leer')); if (!spielt) b.disabled = true; return k; }
    const src = bild(p), v = zeile('pl-v', ''); if (src) v.style.backgroundImage = `url("${src}")`; const txt = (p.wer ? p.wer + ': ' : '') + p.text;
    b.append(v, zeile('pl-t', p.titel + (p.uhr ? ' · ' + p.uhr : '')), zeile('pl-s', txt), zeile('pl-d', wann(p.wann))); b.setAttribute('aria-expanded', String(wahl === i));
    if (wahl === i) { const w = document.createElement('div'); w.className = 'pl-w'; w.innerHTML = `<button type="button" class="pl-los">Laden</button>${spielt ? '<button type="button" class="pl-neu">Überschreiben</button>' : ''}<button type="button" class="pl-weg">Löschen</button>`; k.appendChild(w); }
    return k;
  }
  function male(fokus) {
    el.querySelector('h2').textContent = spielt ? 'Spielstand speichern' : 'Spielstände'; const r = el.querySelector('.pl-raster'); r.textContent = ''; const d = lies('davor'), dk = el.querySelector('.pl-davor'); dk.hidden = !d; delete dk.dataset.sicher; if (d) dk.textContent = `${Sprache.wort('Letzter Durchgang')}: ${Sprache.wort(d.titel)}${d.uhr ? ' · ' + Sprache.wort(d.uhr) : ''}`; for (let i = 1; i <= ZAHL; i++) r.appendChild(karte(i));
    if (fokus) { const f = el.querySelector(fokus); if (f) f.focus({ preventScroll: true }); }
  }
  function meld(t) { const m = el.querySelector('.pl-meld'); m.textContent = t; m.classList.remove('neu'); void m.offsetWidth; m.classList.add('neu'); }
  function sichere(i) {
    const p = Spiel.platzJetzt(); if (!p) return meld('Hier kannst du gerade nicht speichern.'); wahl = 0;
    if (!schreib(i, p)) { male(); return meld('Der Speicher des Browsers ist voll. Lösch einen alten Stand.'); }
    male(`[data-i="${i}"] .pl-b`); el.querySelector(`[data-i="${i}"]`).classList.add('frisch'); meld('Gespeichert.'); Ton.spiele('klick', { vol: .5 });
  }
  function baue() {
    el = document.createElement('div'); el.id = 'platz'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'pl-h');
    el.innerHTML = '<div class="pl-karte"><div class="pl-kopf"><h2 id="pl-h"></h2><p class="pl-meld" role="status"></p><button type="button" class="pl-davor"></button><button type="button" class="pl-zu">Fertig</button></div><div class="pl-raster"></div></div>'; $('lesen').after(el);
    el.addEventListener('click', e => {
      e.stopPropagation(); const b = e.target.closest('button'); if (e.target === el || (b && b.classList.contains('pl-zu'))) return zu(); if (!b) return;
      if (b.classList.contains('pl-davor')) { const p = lies('davor'); if (!b.dataset.sicher) { b.dataset.sicher = '1'; b.textContent = 'Weiterspielen?'; } else if (p && Spiel.platzGeht(p)) laden(p); else meld('Dieses Kapitel gibt es nicht mehr.'); return; }
      const k = b.closest('.pl-k'); if (!k) return; const i = +k.dataset.i, p = lies(i);
      if (b.classList.contains('pl-los')) { if (p && Spiel.platzGeht(p)) laden(p); else meld('Dieses Kapitel gibt es nicht mehr.'); }
      else if (b.classList.contains('pl-neu')) sichere(i);
      else if (b.classList.contains('pl-weg')) { if (b.dataset.sicher) { weg(i); wahl = 0; male('.pl-zu'); meld('Gelöscht.'); } else { b.dataset.sicher = '1'; b.textContent = 'Wirklich?'; } }
      else if (!p) sichere(i); else { wahl = wahl === i ? 0 : i; male(wahl ? '.pl-los' : `[data-i="${i}"] .pl-b`); }
    });
    addEventListener('keydown', e => {
      if (!offen()) return; if (e.key === 'Escape') { e.preventDefault(); zurueck(); }
      else if (e.key === 'Tab') { const k = [...el.querySelectorAll('button:not(:disabled)')], i = k.indexOf(document.activeElement); if (i < 0 || (e.shiftKey ? i === 0 : i === k.length - 1)) { e.preventDefault(); k[e.shiftKey ? k.length - 1 : 0].focus(); } }
      e.stopImmediatePropagation();
    }, true);
  }
  function zurueck() { if (wahl) { const i = wahl; wahl = 0; male(`[data-i="${i}"] .pl-b`); } else zu(); }
  function zu() { if (!offen()) return; el.classList.remove('an'); if (vorher && vorher.isConnected) vorher.focus({ preventScroll: true }); if (danach) { const f = danach; danach = null; f(); } }
  // imSpiel: aus dem Verlauf heraus (dann kann man auch speichern); fertig: wird nach dem Schließen gerufen
  function oeffnen(imSpiel, fertig) { if (!an()) return; if (!el) baue(); spielt = !!imSpiel; danach = fertig || null; vorher = document.activeElement; wahl = 0; el.querySelector('.pl-meld').textContent = ''; male(); el.classList.add('an'); el.querySelector('.pl-zu').focus({ preventScroll: true }); }
  return { an, auto, autoWeg: () => weg('auto'), weiter, laden, schirmZu, oeffnen, offen, zu, zurueck, etwasDa: () => { if (lies('davor')) return true; for (let i = 1; i <= ZAHL; i++) if (lies(i)) return true; return false; }, knopf: () => an() && Spiel.platzJetzt() ? '<button class="v-lesen v-platz" type="button">Speichern</button>' : '' };
})();
