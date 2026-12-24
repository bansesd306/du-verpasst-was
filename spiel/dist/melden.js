// BESCHEID (Probe): nur für die eine Meldung „Du verpasst was.“ – speichert nichts, fängt nichts ab. build.py schreibt die Datei nach dist/melden.js.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => l.length ? l[0].focus() : undefined));
});
