// =====================================================================
//  OFFLINE (Probe): Knopf „Offline speichern“ im Menü. Nur auf der öffentlichen Seite (github.io), zum Testen lokal mit ?offline=an.
//  In der privaten Vorschau (claude.ai) gibt es keinen Speicher dafür, dort bleibt der Knopf weg.
// =====================================================================
const Offline = (() => {
  const erlaubt = 'serviceWorker' in navigator && (/\.github\.io$/.test(location.hostname) || (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]offline=an/.test(location.search)));
  const MB = /*MB*/0; let k = null, text = null, stand = null, sw = null;
  function male() {
    if (!k) return; k.style.display = sw && stand && Probe.an('offline') ? '' : 'none'; if (!stand) return;
    const fertig = stand.da >= stand.von; k.disabled = fertig || stand.speichert;
    text.textContent = fertig ? 'Läuft auch ohne Internet ✓' : stand.speichert ? `Wird gespeichert … ${Math.floor(100 * stand.da / stand.von)} %` : stand.schief ? 'Nicht alles gespeichert. Nochmal?' : `Offline speichern (${Math.round(MB * (1 - stand.da / stand.von)) || 1} MB)`;
  }
  async function start() {
    k = document.getElementById('z-offline'); text = k && k.querySelector('span'); if (!erlaubt || !k || !Probe.an('offline')) return;
    try {
      if (!document.querySelector('link[rel=manifest]')) { const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'app.webmanifest'; document.head.appendChild(l); }
      await navigator.serviceWorker.register('sw.js'); const reg = await navigator.serviceWorker.ready; sw = reg.active;
      navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.von) { stand = e.data; male(); } });
      navigator.serviceWorker.addEventListener('controllerchange', () => { sw = navigator.serviceWorker.controller || sw; });
      k.addEventListener('click', ev => { ev.stopPropagation(); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); stand.speichert = true; male(); sw.postMessage('alles'); });
      sw.postMessage('stand');
    } catch (f) { sw = null; }
  }
  return { start, male, frage() { if (sw) sw.postMessage('stand'); } };
})();
addEventListener('load', () => setTimeout(Offline.start, 1500));
