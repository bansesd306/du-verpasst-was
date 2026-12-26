// =====================================================================
//  PROBE zurueck (24.12.): Zurück-Taste und Zurück-Wischen am Handy.
//  Bisher verließ jedes Zurück sofort die Seite, auch wenn jemand nur das Handy im Spiel zumachen wollte.
//  Jetzt schließt es erst, was offen ist (Chat → Chatliste → Handy weg, Verlauf, Unterseiten im Menü). Mitten in der Szene kommt ein Hinweis,
//  erst das zweite Zurück geht wirklich raus. Im Hauptmenü geht es sofort raus, niemand wird festgehalten.
//  Technik: ein zusätzlicher Eintrag im Verlauf des Browsers als Puffer. Er wird beim nächsten Tippen neu gesetzt.
// =====================================================================
const Zurueck = (() => {
  const FRIST = 3500;
  let hinweis = null, uhr = null;
  const puffer = () => !!(history.state && history.state.dvw);
  function setze() { if (puffer() || !Probe.an('zurueck')) return; try { history.pushState({ dvw: 1 }, ''); } catch (e) { } }
  function zeige() {
    if (!hinweis) { hinweis = document.createElement('div'); hinweis.id = 'zurueckhinweis'; hinweis.setAttribute('role', 'status'); document.body.appendChild(hinweis); }
    hinweis.textContent = 'Noch mal zurück beendet das Spiel.'; void hinweis.offsetWidth; hinweis.classList.add('an');
    clearTimeout(uhr); uhr = setTimeout(() => { hinweis.classList.remove('an'); setze(); }, FRIST);
  }
  // Fenster, die über allem liegen, auch über dem Menü. Solange eins offen ist, braucht es den Puffer, sonst ging mit dem ersten Zurück die ganze App zu (N56)
  const fenster = () => Lesen.offen() || Platz.offen() || Aufhoeren.offen() || !!document.querySelector('#probemenue.an,#fehlerbox.an');
  // Offenes schließen; true = es war etwas offen
  function schliesse() {
    const fb = document.querySelector('#fehlerbox.an .ab'); if (fb) { fb.click(); return true; }
    if (Lesen.offen()) { Lesen.zu(); return true; }
    if (Platz.offen()) { Platz.zurueck(); return true; }
    if (Aufhoeren.offen()) { Aufhoeren.zu(); return true; }
    const pm = document.querySelector('#probemenue.an .pm-zu'); if (pm) { pm.click(); return true; }
    return Spiel.zurueck() || Rahmen.zurueck() === 'zu';
  }
  addEventListener('popstate', () => {
    if (puffer() || !Probe.an('zurueck')) return;
    if (schliesse()) { setze(); return; }
    if (Rahmen.zurueck() === 'menue') { history.back(); return; }
    zeige();
  });
  ['pointerup', 'keydown'].forEach(t => addEventListener(t, () => setTimeout(() => { if (!(hinweis && hinweis.classList.contains('an')) && (fenster() || Rahmen.zurueck(true) !== 'menue')) setze(); }, 60), { capture: true, passive: true }));
  return { schliesse };
})();
