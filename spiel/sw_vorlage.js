// =====================================================================
//  OFFLINE (Probe): einmal geladen, läuft das Spiel auch ohne Netz. Wird von build.py nach dist/sw.js geschrieben.
//  Die Seite selbst kommt immer zuerst aus dem Netz (sonst sähe man nach einer Änderung die alte Fassung).
//  Bilder/Töne: erst der Speicher, sonst das Netz. Jede Datei hat eine Prüfsumme; geänderte Dateien werden neu geholt, alte gelöscht.
//  Notausgang: sw.js durch  self.registration.unregister()  ersetzen, dann ist alles wieder wie vorher.
// =====================================================================
const DATEIEN = {/*DATEIEN*/}, LAGER = 'dvw-offline';
const basis = self.registration.scope, name = url => decodeURIComponent(url.split(/[?#]/)[0].slice(basis.length)), schluessel = n => basis + n + '?h=' + DATEIEN[n];

const SEITE = basis + 'index.html', NEU = basis + '~neu';   // ~neu: Die Seite ist schon neuer als dieser Dienst. Bis der neue übernimmt (sein Aufräumen löscht den Zettel), jedes Bild beim Server nachfragen
const marke = a => a && (a.headers.get('etag') || a.headers.get('last-modified'));
let neu = null;

self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(fetch(SEITE, { cache: 'no-cache' }).then(async a => { if (a.status === 200 && !a.redirected) await (await caches.open(LAGER)).put(SEITE, a); }).catch(() => { })); });   // Seite gleich ablegen, sonst fehlt sie nach dem ersten Besuch ohne Netz
self.addEventListener('activate', e => e.waitUntil((async () => {
  const c = await caches.open(LAGER), gut = new Set(Object.keys(DATEIEN).map(schluessel));
  for (const r of await c.keys()) if (r.url.startsWith(basis) && r.url !== SEITE && !gut.has(decodeURI(r.url)) && !gut.has(r.url)) await c.delete(r);
  await self.clients.claim();
})()));

async function teil(antwort, bereich) {   // Videos fragen nach Stücken der Datei (vor allem Safari)
  const m = /bytes=(\d*)-(\d*)/.exec(bereich); if (!m || antwort.status !== 200) return antwort;
  const b = await antwort.blob(), g = b.size, von = m[1] ? +m[1] : Math.max(0, g - +m[2]), bis = m[1] && m[2] ? Math.min(+m[2], g - 1) : g - 1;
  if (von >= g) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${g}` } });
  return new Response(b.slice(von, bis + 1, b.type), { status: 206, headers: { 'Content-Type': b.type || 'application/octet-stream', 'Content-Length': bis - von + 1, 'Content-Range': `bytes ${von}-${bis}/${g}`, 'Accept-Ranges': 'bytes' } });
}
async function hole(n, signal) {   // ganze Datei holen und ablegen; volle Platte ist kein Fehler, dann bleibt es beim Netz
  const r = await fetch(basis + n, { cache: 'no-cache', signal }); if (r.status !== 200) return r;
  try { await (await caches.open(LAGER)).put(schluessel(n), r.clone()); } catch (f) { }
  return r;
}
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || !r.url.startsWith(basis)) return;
  if (r.mode === 'navigate') {
    if (!/^(index\.html)?$/.test(name(r.url))) return;   // andere Seiten im selben Ordner nicht anfassen
    e.respondWith((async () => {
      // no-cache: immer beim Server nachfragen, sonst gilt bis zu zehn Minuten die Kopie im Browser. Hängt das Netz, kommt nach 4 s die gespeicherte Seite
      const c = await caches.open(LAGER), da = await c.match(SEITE);
      const netz = fetch(r.url, { cache: 'no-cache' }).then(async a => {
        if (a.redirected) return fetch(r); if (a.status !== 200) return a;
        if (da && (!marke(a) || marke(a) !== marke(da))) { neu = true; await c.put(NEU, new Response('1')).catch(() => { }); }
        e.waitUntil(c.put(SEITE, a.clone()).catch(() => { })); return a;
      });
      e.waitUntil(netz.catch(() => { }));
      try { return await (da ? Promise.race([netz, new Promise((_, nein) => setTimeout(nein, 4000))]) : netz); }
      catch (f) { return da || Response.error(); }
    })()); return;
  }
  const n = name(r.url); if (!DATEIEN[n]) return;
  const bereich = r.headers.get('range');
  e.respondWith((async () => {
    const c = await caches.open(LAGER), da = await c.match(schluessel(n)); if (neu === null) neu = !!await c.match(NEU);
    if (da && neu) try { const a = await fetch(basis + n, { cache: 'no-cache', signal: r.signal }); if (a.status === 200) return bereich ? teil(a, bereich) : a; } catch (f) { }
    if (da) return bereich ? teil(da, bereich) : da;
    if (bereich) return fetch(r);   // Stück einer noch nicht gespeicherten Datei: direkt durchreichen
    return hole(n, r.signal);
  })());
});
async function seite() { const c = await caches.open(LAGER); if (await c.match(basis + 'index.html')) return; const a = await fetch(basis + 'index.html', { cache: 'no-cache' }); if (a.status === 200) await c.put(basis + 'index.html', a); }   // beim ersten Besuch kam die Seite noch am Dienst vorbei
// Die Seite fragt nach dem Stand oder lässt alles speichern: { was:'stand'|'alles' } → { da, von }
let speichert = false;
self.addEventListener('message', e => {
  const alle = Object.keys(DATEIEN), sag = async x => (await self.clients.matchAll()).forEach(c => c.postMessage(x));
  const fehlt = async () => { const c = await caches.open(LAGER), k = new Set((await c.keys()).map(r => r.url)); return alle.filter(n => !k.has(new URL(schluessel(n)).href)); };
  if (e.data === 'stand') e.waitUntil(fehlt().then(f => sag({ da: alle.length - f.length, von: alle.length, speichert })));
  if (e.data === 'alles' && !speichert) { speichert = true; e.waitUntil((async () => {
    await seite().catch(() => { }); const f = await fehlt(); let da = alle.length - f.length, schief = 0;
    const lauf = async () => { while (f.length && schief < 5) { const n = f.shift(); try { const r = await hole(n); if (r.status === 200) da++; else schief++; } catch (x) { schief++; } await sag({ da, von: alle.length, speichert: true }); } };
    await Promise.all([lauf(), lauf(), lauf()]); speichert = false; sag({ da: alle.length - (await fehlt()).length, von: alle.length, speichert: false, schief });
  })()); }
});
