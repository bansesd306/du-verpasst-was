// =====================================================================
//  OFFLINE (Probe): einmal geladen, läuft das Spiel auch ohne Netz. Wird von build.py nach dist/sw.js geschrieben.
//  Die Seite selbst kommt immer zuerst aus dem Netz (sonst sähe man nach einer Änderung die alte Fassung).
//  Bilder/Töne: erst der Speicher, sonst das Netz. Jede Datei hat eine Prüfsumme; geänderte Dateien werden neu geholt, alte gelöscht.
//  Notausgang: sw.js durch  self.registration.unregister()  ersetzen, dann ist alles wieder wie vorher.
// =====================================================================
const DATEIEN = {/*DATEIEN*/}, FASSUNG = '/*FASSUNG*/', LAGER = 'dvw-offline';
const basis = self.registration.scope, name = url => decodeURIComponent(url.split(/[?#]/)[0].slice(basis.length)), schluessel = n => basis + n + '?h=' + DATEIEN[n];

const SEITE = basis + 'index.html';
const alsSeite = b => new Response(b, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
const seiteHolen = async () => {   // erst ganz da, dann weitergeben: Reißt das Netz mittendrin ab (Zug, Aufzug), käme sonst eine halbe Seite an, und der Bildschirm bliebe schwarz (P02)
  const a = await fetch(SEITE + '?' + Date.now(), { cache: 'no-store' }); if (a.status !== 200 || a.redirected) throw a.status;
  const b = await a.arrayBuffer(); if (!/<\/html>\s*$/.test(new TextDecoder().decode(b.slice(-60)))) throw 'halb'; return b;
};   // die Zahl hinten umgeht Zwischenspeicher von GitHub, die nach dem Hochladen kurz noch die alte Seite haben
async function nummer(a) {   // steht ganz oben in der Seite: <meta name="fassung" …>
  const l = a.body.getReader(), d = new TextDecoder(); let x = '';
  while (x.length < 1500) { const s = await l.read(); if (s.done) break; x += d.decode(s.value, { stream: true }); }
  l.cancel().catch(() => { }); return (/name="fassung" content="(\w+)"/.exec(x) || [])[1] || '';
}
// Ist die Seite schon neuer als dieser Dienst? '' = nein, sonst ihre Nummer. Dann gelten seine Prüfsummen nicht mehr: jedes Bild frisch holen, bis der neue Dienst übernimmt
const abgleich = a => nummer(a).then(n => n === FASSUNG ? '' : n).catch(() => '');
let neuer = null;

self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(seiteHolen().then(async b => (await caches.open(LAGER)).put(SEITE, alsSeite(b))).catch(() => { })); });   // Seite gleich ablegen, sonst fehlt sie nach dem ersten Besuch ohne Netz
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
  const r = await fetch(schluessel(n), { signal }); if (r.status !== 200) return r;   // mit Prüfsumme in der Adresse: nie eine alte Datei aus einem Zwischenspeicher
  try { await (await caches.open(LAGER)).put(schluessel(n), r.clone()); } catch (f) { }
  return r;
}
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || !r.url.startsWith(basis)) return;
  if (r.mode === 'navigate') {
    if (!/^(index\.html)?$/.test(name(r.url))) return;   // andere Seiten im selben Ordner nicht anfassen
    e.respondWith((async () => {
      // immer zuerst beim Server nachfragen. Hängt das Netz (4 s) oder ist GitHub gestört, kommt die gespeicherte Seite
      const c = await caches.open(LAGER), da = await c.match(SEITE);
      const netz = seiteHolen().then(async b => { await c.put(SEITE, alsSeite(b)).catch(() => { }); return b; }), aus = b => { neuer = abgleich(alsSeite(b)); return alsSeite(b); };
      e.waitUntil(netz.catch(() => { }));
      if (!da) return netz.then(aus, () => fetch(r));
      return Promise.race([netz, new Promise((_, nein) => setTimeout(nein, 4000))]).then(aus, () => { neuer = abgleich(da.clone()); return da; });
    })()); return;
  }
  const n = name(r.url); if (!DATEIEN[n]) return;
  const bereich = r.headers.get('range');
  e.respondWith((async () => {
    const c = await caches.open(LAGER);
    if (neuer === null) neuer = c.match(SEITE).then(s => s ? abgleich(s) : '');   // der Browser hat den Dienst zwischendurch beendet
    const f = await neuer; if (f) try { const a = await fetch(basis + n + '?f=' + f, { signal: r.signal }); if (a.status === 200) return bereich ? teil(a, bereich) : a; } catch (x) { }
    const da = await c.match(schluessel(n));
    if (da) return bereich ? teil(da, bereich) : da;
    if (bereich) return fetch(r);   // Stück einer noch nicht gespeicherten Datei: direkt durchreichen
    return hole(n, r.signal);
  })());
});
async function seite() { const c = await caches.open(LAGER); if (!await c.match(SEITE)) await c.put(SEITE, alsSeite(await seiteHolen())); }   // beim ersten Besuch kam die Seite noch am Dienst vorbei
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
