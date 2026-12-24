// =====================================================================
//  BESCHEID (Probe): Nach der echten Uhrzeit fragt das Spiel „Was hast du verpasst?“. Antworten: „Nichts.“ oder „Sag mir Bescheid.“
//  Wer Bescheid will, erlaubt dem Browser echte Meldungen. Legt man das Spiel danach weg, kommt nach einer Minute genau eine: „Du verpasst was.“ / „Nein. Tust du nicht.“
//  Es wird nichts verschickt und nichts gespeichert, die Meldung macht das eigene Gerät. Wo das nicht geht (Vorschau, iPhone), erscheint sie im Spiel.
// =====================================================================
const Bescheid = (() => {
  const TITEL = 'Du verpasst was.', TEXT = 'Nein. Tust du nicht. Leg wieder weg.', DRAUSSEN = 45000, INNEN = 24;
  let offen = false, t = 0, reg = null, el = null, takt = 0;
  const kann = () => window.isSecureContext && window === window.top && 'Notification' in window && 'serviceWorker' in navigator;
  async function dienst() {   // eigener kleiner Dienst mit eigenem Bereich, damit er dem Offline-Speicher nicht in die Quere kommt
    const r = await navigator.serviceWorker.register('melden.js', { scope: './melden/' });
    for (let i = 0; i < 40 && !r.active; i++) await new Promise(f => setTimeout(f, 100)); return r.active ? r : null;
  }
  function draussen() {
    if (!offen) return; offen = false; const o = { body: TEXT, icon: 'app/icon-192.png', tag: 'dvw', lang: 'de', vibrate: [350, 90, 350] };
    if (reg) reg.showNotification(TITEL, o).catch(() => { }); else try { new Notification(TITEL, o); } catch (e) { /* nur über den Dienst erlaubt */ }
  }
  document.addEventListener('visibilitychange', () => { clearTimeout(t); if (offen && !takt && document.hidden) t = setTimeout(draussen, DRAUSSEN); });
  function innen() {
    if (!el) { el = document.createElement('button'); el.type = 'button'; el.id = 'bescheid'; el.innerHTML = '<img src="app/icon-192.png" alt="" width="84" height="84"><span><small>jetzt</small><b></b><i></i></span>'; document.getElementById('zimmer').appendChild(el); el.onclick = e => { e.stopPropagation(); el.classList.remove('an'); }; }
    el.querySelector('b').textContent = TITEL; el.querySelector('i').textContent = TEXT; void el.offsetWidth; el.classList.add('an'); Ton.vibration('tisch'); setTimeout(() => el.classList.remove('an'), 9000);
  }
  // im Spiel: erst, wenn man eine Weile ruhig im Hauptmenü war
  function warteInnen(sek) { let n = 0; clearInterval(takt); takt = setInterval(() => { if (document.hidden || !Rahmen.imMenue()) return; if (++n >= sek) { clearInterval(takt); takt = 0; offen = false; innen(); } }, 1000); }
  return {
    // nach „Sag mir Bescheid.“: gibt den Satz zurück, der dann dasteht
    async ja(vor) {
      offen = true; const okay = 'Okay. Ich melde mich.';
      if (vor) { offen = false; const i = setInterval(() => { if (Rahmen.imMenue()) { clearInterval(i); setTimeout(innen, 700); } }, 200); return okay; }   // Vorführung: sobald das Menü da ist
      if (!kann()) { warteInnen(INNEN); return okay; }
      let r = 'denied'; try { r = await Notification.requestPermission(); } catch (e) { /* bleibt beim Nein */ }
      if (r !== 'granted') { offen = false; return 'Dein Browser lässt mich nicht. Kluger Browser.'; }
      try { reg = await dienst(); } catch (e) { reg = null; } return okay;
    },
  };
})();
