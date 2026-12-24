// =====================================================================
//  PROBE-MENÜ (nur Testversion): jeder Vorschlag und jede Idee mit Schalter und „Ansehen“ (springt direkt zur Stelle).
//  „Nehmen“/„Weglassen“ schreibt Philips Entscheidung in die Datenbank des Test-Links (entscheidung/<kürzel>, dazu entscheidung/notiz) und aufs Gerät.
//  Lesen: db_list, Sammlung „entscheidung“; bauen mit PROBE_FEST (docs/PROBE.md).
// =====================================================================
(() => {
  if (typeof TESTMODUS === 'undefined' || !TESTMODUS) return;
  const knopf = document.createElement('button'), panel = document.createElement('div');
  knopf.id = 'probeknopf'; knopf.type = 'button'; knopf.textContent = 'Probe'; knopf.title = 'Vorschläge und Ideen an- und ausschalten';
  panel.id = 'probemenue'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Probe');
  const zeile = x => `<div class="pm-z${x.bild ? ' pm-fest' : ''}" data-k="${x.k}"><div class="pm-o"><label class="pm-s">${x.bild ? '' : `<input type="checkbox"${Probe.an(x.k) ? ' checked' : ''}><i></i>`}<span><b>${x.t}${x.rat ? ' <em>empfohlen</em>' : ''}</b><small>${x.i}</small></span></label>${x.los ? '<button type="button" class="pm-los">Ansehen</button>' : ''}</div>${x.bild ? `<img class="pm-bild" src="${x.bild}" alt="Vorschaubild" loading="lazy" width="300" height="158">` : ''}
    <div class="pm-e" role="group" aria-label="${x.t}: Entscheidung"><button type="button" data-w="ja" aria-pressed="false">Nehmen</button><button type="button" data-w="nein" aria-pressed="false">Weglassen</button></div></div>`;
  const liste = art => Probe.LISTE.filter(x => x.art === art).map(zeile).join('');
  panel.innerHTML = `<div class="pm-kopf"><b>Probe</b><button type="button" class="pm-alle">Alles aus</button><button type="button" class="pm-zu" aria-label="Schließen">✕</button></div>
    <p class="pm-info">Das hier ist nur zum Ausprobieren. Das Spiel selbst ist unverändert: Alles aus heißt, es läuft wie bisher. Mit „Nehmen“ oder „Weglassen“ entscheidest du, was fest ins Spiel kommt. Umentscheiden geht jederzeit.</p><div class="pm-rat"><p class="pm-stand" role="status"></p><button type="button" class="pm-ja">Alle empfohlenen nehmen</button></div>
    <h3>Vorschläge aus dem Bericht</h3>${liste('Vorschlag')}<h3>Neue Ideen</h3>${liste('Idee')}<h3>Neue Szenen</h3><p class="pm-info">Die Texte sind Entwürfe. Diese Punkte nimmst du einzeln, der Knopf oben lässt sie aus.</p>${liste('Inhalt')}
    <h3>Noch etwas?</h3><textarea class="pm-notiz" rows="4" aria-label="Notiz" placeholder="Was soll anders sein? Tippen oder sprechen."></textarea>`;
  document.body.appendChild(knopf); document.body.appendChild(panel);
  const halt = e => e.stopPropagation();
  [knopf, panel].forEach(el => ['pointerdown', 'pointerup', 'mousedown', 'touchend', 'click'].forEach(t => el.addEventListener(t, halt)));
  const alle = panel.querySelector('.pm-alle'), beschrifte = () => { alle.textContent = Probe.LISTE.some(x => Probe.an(x.k)) ? 'Alles aus' : 'Alles an'; };
  const zu = () => { panel.classList.remove('an'); knopf.focus({ preventScroll: true }); };
  beschrifte();
  knopf.onclick = () => panel.classList.toggle('an');
  panel.querySelector('.pm-zu').onclick = zu;
  addEventListener('keydown', e => { if (e.key === 'Escape' && panel.classList.contains('an')) zu(); });
  function setze(k, an) { Probe.setze(k, an); Rahmen.probeKnoepfe(); beschrifte(); }
  alle.onclick = () => { const an = alle.textContent === 'Alles an'; panel.querySelectorAll('.pm-z:not(.pm-fest)').forEach(z => { z.querySelector('input').checked = an; setze(z.dataset.k, an); }); };
  panel.addEventListener('change', e => { const z = e.target.matches('input') && e.target.closest('.pm-z'); if (z) setze(z.dataset.k, e.target.checked); });
  // ---------------- Entscheidungen ----------------
  const MERK = 'duverpasstwas_entscheidung', stand = panel.querySelector('.pm-stand'), notiz = panel.querySelector('.pm-notiz');
  let e = {}, db = null, laeuft = false; try { e = JSON.parse(localStorage.getItem(MERK)) || {}; } catch (x) { }   // e[kürzel] = { w: 'ja' | 'nein' | '', wann, da: schon in der Datenbank }
  const jaKnopf = panel.querySelector('.pm-ja'); let eben = null;   // eben = gerade gemeinsam genommene Kürzel, solange „Rückgängig“ möglich ist
  const merke = () => { try { localStorage.setItem(MERK, JSON.stringify(e)); } catch (x) { } };
  function zeige(hinweis) {
    panel.querySelectorAll('.pm-e button').forEach(b => b.setAttribute('aria-pressed', String(((e[b.closest('.pm-z').dataset.k] || {}).w || '') === b.dataset.w)));
    if (document.activeElement !== notiz) notiz.value = (e.notiz || {}).w || '';
    const n = Probe.LISTE.filter(x => (e[x.k] || {}).w).length; jaKnopf.textContent = eben ? 'Rückgängig machen' : 'Alle empfohlenen nehmen'; jaKnopf.hidden = !eben && !Probe.LISTE.some(x => x.rat && x.art !== 'Inhalt' && !(e[x.k] || {}).w); stand.textContent = `${n} von ${Probe.LISTE.length} entschieden.` + (hinweis ? ' ' + hinweis : '');
  }
  async function schicke() {   // alles, was noch nicht in der Datenbank steht, nacheinander
    if (laeuft) return; laeuft = true; let ok = true;
    try {
      if (!db && window.claude && claude.use) db = await claude.use('db');
      for (const k of Object.keys(e)) { const x = e[k]; if (x.da) continue; if (!db) { ok = false; break; }
        const wann = x.wann; await db.doc('entscheidung/' + k).set({ k, titel: (Probe.LISTE.find(y => y.k === k) || { t: 'Notiz' }).t, wahl: x.w, wann }); if (e[k].wann === wann) { e[k].da = true; merke(); } }
    } catch (x) { ok = false; db = null; }
    laeuft = false; const offen = Object.values(e).some(x => !x.da);
    if (ok && offen) return schicke(); zeige(offen ? 'Auf diesem Gerät gemerkt.' : Object.keys(e).length ? 'Gespeichert.' : '');
  }
  function entscheide(k, w) { if (k !== 'notiz') eben = null; e[k] = { w, wann: Date.now() }; merke(); zeige('Wird gespeichert …'); schicke(); }
  async function hole() {   // Entscheidungen von einem anderen Gerät: das Neuere gilt
    try { if (!db && window.claude && claude.use) db = await claude.use('db'); if (!db) return; const s = await db.collection('entscheidung').get();
      s.docs.forEach(d => { const x = d.data(); if (x && x.k && x.wann > ((e[x.k] || {}).wann || 0)) e[x.k] = { w: x.wahl, wann: x.wann, da: true }; }); merke(); } catch (x) { db = null; }
    schicke();
  }
  let geholt = false; knopf.addEventListener('click', () => { if (!geholt) { geholt = true; hole(); } else if (Object.values(e).some(x => !x.da)) schicke(); }); zeige('');
  panel.addEventListener('click', ev => { const b = ev.target.closest('.pm-e button'); if (!b) return; const k = b.closest('.pm-z').dataset.k; entscheide(k, (e[k] || {}).w === b.dataset.w ? '' : b.dataset.w); });
  jaKnopf.addEventListener('click', () => {   // nimmt nur, wozu noch nichts entschieden ist
    const wann = Date.now(), alle = eben || Probe.LISTE.filter(x => x.rat && x.art !== 'Inhalt' && !(e[x.k] || {}).w).map(x => x.k), w = eben ? '' : 'ja'; eben = eben ? null : alle;
    alle.forEach(k => { e[k] = { w, wann }; }); merke(); zeige('Wird gespeichert …'); schicke();
  });
  let tippt = 0; notiz.addEventListener('input', () => { clearTimeout(tippt); tippt = setTimeout(() => entscheide('notiz', notiz.value.trim()), 900); });
  notiz.addEventListener('blur', () => { if (notiz.value.trim() !== ((e.notiz || {}).w || '')) { clearTimeout(tippt); entscheide('notiz', notiz.value.trim()); } });
  panel.addEventListener('keydown', ev => { if (ev.key !== 'Escape') ev.stopPropagation(); });   // Leertaste in der Notiz soll das Spiel nicht weiterschalten
  // Vorführungen, für die es keine passende Szene zum Hinspringen gibt
  const VOR = {
    name: () => Spiel._debug.neustart('PROBE_NAME', null, true),
    wegnicken: () => Spiel._debug.neustart('PROBE_WEGNICKEN', null, true),
    mund: () => Spiel._debug.neustart('PROBE_MUND', null, true),
    blinzeln: () => Spiel._debug.neustart('PROBE_BLINZELN', null, true),
    zittern: () => Spiel._debug.neustart('PROBE_ZITTERN', null, true),
    schnitt: () => Spiel._debug.neustart('PROBE_SCHNITT', null, true),
    ort: () => Spiel._debug.neustart('PROBE_ORT', null, true),
    fenster: () => Spiel._debug.neustart('PROBE_FENSTER', null, true),
    regen: () => Spiel._debug.neustart('PROBE_REGEN', null, true),
    vorspann: () => { try { sessionStorage.setItem('dvw-vorspann', 1); } catch (e) { } location.reload(); },
    tiefe: () => Spiel._debug.neustart('PROBE_TIEFE', null, true),
    spuren: () => Rahmen.spurenVor(),
    glanz: () => Rahmen.glanzVor(),
    sog: () => Spiel._debug.neustart('PROBE_SOG', null, true),
    keiner: () => Spiel._debug.neustart('PROBE_KEINER', null, true),
    zuletzt: () => Spiel._debug.neustart('PROBE_ZULETZT', null, true),
    nudeln: () => Spiel._debug.neustart('PROBE_NUDELN', null, true),
    ergebnis: () => Spiel._debug.neustart('ERGEBNIS', null, true),
    zuspaet: () => Spiel._debug.neustart('PROBE_ZUSPAET', null, true),
    erinnerung: () => Spiel._debug.neustart('PROBE_ERINNERUNG', null, true),
    breit: () => Spiel._debug.neustart('PROBE_BREIT', null, true),
    uhrwerk: () => Spiel._debug.neustart('PROBE_UHRWERK', null, true),
    zerfall: () => Spiel._debug.neustart('PROBE_ZERFALL', null, true),
    textspiel: () => Spiel._debug.neustart('PROBE_TEXT', null, true),
    folgen: () => Spiel._debug.neustart('PROBE_FOLGEN', null, true),
    kreis: () => Spiel._debug.neustart('PROBE_KREIS', null, true),
    nachhall: () => Spiel._debug.neustart('PROBE_NACHHALL', null, true),
    feed: () => Spiel._debug.neustart('PROBE_FEED', null, true),
    live: () => Spiel._debug.neustart('PROBE_LIVE', null, true),
    abspann: () => { Rahmen.start(false); setTimeout(() => document.querySelector('#z-menue [data-t="Mitwirkende"]').click(), 900); },
    auftakt: () => { Rahmen.start(false); setTimeout(() => document.querySelector('#z-menue .spielen').click(), 1600); },
    uhrzeit: () => Spiel._debug.neustart('ENDE', V => { V.typ = 'party'; V.punkte = 5; }, true),
    woanders: () => Spiel._debug.neustart('ENDE', V => { V.typ = 'party'; V.punkte = 5; V.woanders = 3; }, true),
    hinter: () => { Rahmen.start(false); Rahmen.hinterZeigen(); },
    storykarte: () => { Rahmen.start(false); Rahmen.storyZeigen({ ende: 'Montagabend', enden: 2, zahl: 14, leer: 9, verpasst: ['Lena heult bei Happy Birthday', 'Die Feuerlöscher-Eskalation', 'Mias Crashout auf der Tanzfläche'], lynn: false }); },
    haus: () => { Rahmen.start(false); Rahmen.fensterZeigen(); },
    vorspulen: () => { Spiel._debug.spulKennen('K1', 'S18_A'); Spiel._debug.neustart('K1', null, true); },
    lesen: () => { Rahmen.start(false); setTimeout(Lesen.oeffnen, 900); },
    lynnhandy: () => Spiel._debug.neustart('EPILOG_LYNN', null, true),
  };
  panel.addEventListener('click', e => {
    const b = e.target.closest('.pm-los'); if (!b) return; const k = b.closest('.pm-z').dataset.k, x = Probe.LISTE.find(y => y.k === k);
    Ton.init(); panel.classList.remove('an'); VOR[x.los]();
  });
})();
