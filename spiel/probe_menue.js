// =====================================================================
//  PROBE-MENÜ (nur Testversion): jeder Vorschlag und jede Idee mit Schalter und „Ansehen“ (springt direkt zur Stelle).
// =====================================================================
(() => {
  if (typeof TESTMODUS === 'undefined' || !TESTMODUS) return;
  const knopf = document.createElement('button'), panel = document.createElement('div');
  knopf.id = 'probeknopf'; knopf.type = 'button'; knopf.textContent = 'Probe'; knopf.title = 'Vorschläge und Ideen an- und ausschalten';
  panel.id = 'probemenue'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Probe');
  const zeile = x => `<div class="pm-z" data-k="${x.k}"><label class="pm-s"><input type="checkbox"${Probe.an(x.k) ? ' checked' : ''}><i></i><span><b>${x.t}</b><small>${x.i}</small></span></label>${x.los ? '<button type="button" class="pm-los">Ansehen</button>' : ''}</div>`;
  const liste = art => Probe.LISTE.filter(x => x.art === art).map(zeile).join('');
  panel.innerHTML = `<div class="pm-kopf"><b>Probe</b><button type="button" class="pm-alle">Alles aus</button><button type="button" class="pm-zu" aria-label="Schließen">✕</button></div>
    <p class="pm-info">Das hier ist nur zum Ausprobieren. Das Spiel selbst ist unverändert: Alles aus heißt, es läuft wie bisher.</p>
    <h3>Vorschläge aus dem Bericht</h3>${liste('Vorschlag')}<h3>Neue Ideen</h3>${liste('Idee')}`;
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
  alle.onclick = () => { const an = alle.textContent === 'Alles an'; panel.querySelectorAll('.pm-z').forEach(z => { z.querySelector('input').checked = an; setze(z.dataset.k, an); }); };
  panel.addEventListener('change', e => { const z = e.target.closest('.pm-z'); if (z) setze(z.dataset.k, e.target.checked); });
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
    feed: () => Spiel._debug.neustart('PROBE_FEED', null, true),
    live: () => Spiel._debug.neustart('PROBE_LIVE', null, true),
    abspann: () => { Rahmen.start(false); setTimeout(() => document.querySelector('#z-menue [data-t="Mitwirkende"]').click(), 900); },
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
