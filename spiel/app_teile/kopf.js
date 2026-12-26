// APP (26.12.): erstes Skript der Seite, nur in der Probe-App (app_bauen.py).
// Die App liegt auf derselben Adresse wie die Abgabe (bansesd306.github.io), und dort teilen sich alle Seiten einen Speicher.
// Damit Spielstand, Enden und Abzeichen der Abgabe unberührt bleiben, bekommt hier jeder Eintrag „probe:“ davor.
(() => {
  let lokal = null; try { lokal = window.localStorage; } catch (e) { /* kein Speicher */ }
  const S = Storage.prototype, vor = 'probe:';
  for (const n of ['getItem', 'setItem', 'removeItem']) { const alt = S[n]; S[n] = function (k, ...a) { return alt.call(this, this === lokal ? vor + k : k, ...a); }; }
  const art = m => matchMedia(`(display-mode: ${m})`).matches;
  // installiert: vom Symbol gestartet. voll: Android zeigt sie schon ohne Leisten, das Spiel muss kein Vollbild mehr anfordern
  window.DVW_APP = { voll: art('fullscreen'), installiert: art('fullscreen') || art('standalone') || art('minimal-ui') };
  document.documentElement.classList.toggle('app-voll', window.DVW_APP.voll);
})();
