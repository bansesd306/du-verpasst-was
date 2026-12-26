// =====================================================================
//  APP (26.12.): Philip will einmal tippen und direkt im Vollbild sein, immer mit demselben Symbol und immer in der neuesten Fassung.
//  Im Browser: Seite zum Installieren. Vom Symbol gestartet: gleich der Anfangsscreen.
//  Neueste Fassung: Beim Start holt sw.js die Seite zuerst aus dem Netz. Lag die App nur im Hintergrund, startet Android sie nicht neu,
//  deshalb vergleicht sie beim Zurückkommen ihre Nummer mit fassung.json. Neu geladen wird nur im Menü, nie mitten in einer Szene.
// =====================================================================
(() => {
  const APP = window.DVW_APP, NUMMER = '/*NUMMER*/', ZEIT = '/*ZEIT*/', $ = i => document.getElementById(i);
  const stand = document.createElement('div'); stand.id = 'appfassung'; stand.dataset.n = NUMMER; stand.textContent = 'Fassung ' + ZEIT; document.body.appendChild(stand);
  const hinweis = document.createElement('div'); hinweis.id = 'appneu'; hinweis.setAttribute('role', 'status'); document.body.appendChild(hinweis);

  // ---------- neue Fassung ----------
  const offen = i => { const e = $(i); return !!e && e.classList.contains('an'); };
  const imMenue = () => { const z = $('zimmer'); return z.classList.contains('an') && !z.classList.contains('weg') && !z.classList.contains('ende-an') && !offen('probemenue') && !offen('fehlerbox') && !Lesen.offen() && !Platz.offen(); };
  const frei = () => imMenue() || offen('vorspann') && !$('vorspann').classList.contains('weg');
  let wartet = '', takt = 0, holt = false, da = '', gesagt = '';
  const spaeter = () => { clearInterval(takt); takt = 0; wartet = ''; };   // beim nächsten Nachsehen noch mal
  async function lade() {   // Erst die neue Seite ganz holen und ablegen, dann neu laden. Bei schlechtem Netz lädt die App sonst mehrmals umsonst neu (P02)
    if (holt) return;
    if (da !== wartet) {
      holt = true; const f = wartet;
      try {
        const a = await fetch('index.html?' + Date.now(), { cache: 'no-store' }), t = await a.text(); if (a.status !== 200 || !t.includes(`name="fassung" content="${f}"`) || !/<\/html>\s*$/.test(t)) throw 0;   // Kurz nach dem Hochladen kann das Netz noch die alte Seite liefern
        if (navigator.serviceWorker && navigator.serviceWorker.controller) await (await caches.open('dvw-offline')).put(new URL('index.html', location.href).href, new Response(t, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
        da = f; holt = false;
      } catch (e) { holt = false; return spaeter(); }
      if (!frei()) { wartet = ''; return neu(f); }   // inzwischen wird gespielt
    }
    let v = {}; try { v = JSON.parse(sessionStorage.getItem('app-neu')) || {}; } catch (e) { }
    if (v.f !== wartet) v = { f: wartet, n: 0 }; if (v.n >= 3) return spaeter();
    v.n++; try { sessionStorage.setItem('app-neu', JSON.stringify(v)); } catch (e) { return; } location.reload();
  }
  function neu(f) {
    if (wartet === f) return; wartet = f; if (frei()) return lade();
    if (gesagt !== f) { gesagt = f; hinweis.textContent = 'Es gibt eine neue Fassung. Sie lädt, sobald du im Menü bist.'; hinweis.classList.add('an'); setTimeout(() => hinweis.classList.remove('an'), 5000); }
    clearInterval(takt); takt = setInterval(() => { if (!document.hidden && frei()) lade(); }, 1000);
  }
  async function pruefe() {
    if (document.hidden) return;
    try { const a = await fetch('fassung.json?' + Date.now(), { cache: 'no-store' }); if (!a.ok) return; const f = (await a.json()).nummer; if (f && f !== NUMMER) neu(f); } catch (e) { /* kein Netz: es bleibt bei dieser Fassung */ }
  }
  document.addEventListener('visibilitychange', pruefe); setInterval(pruefe, 300000); setTimeout(pruefe, 2500);

  // ---------- Dateien auf dem Gerät ----------
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => r.update()).catch(() => { });   // Geänderte Bilder kommen schon beim ersten neuen Start frisch, siehe ~neu in sw_vorlage.js
  }

  // ---------- Entscheidungen und Meldungen weitergeben: Hier gibt es keine Datenbank ----------
  const rat = document.querySelector('#probemenue .pm-rat');
  if (rat) {
    const k = document.createElement('button'); k.type = 'button'; k.className = 'pm-ja ap-kopie'; k.textContent = 'Für Claude kopieren'; rat.appendChild(k);
    const text = () => {
      let e = {}; try { e = JSON.parse(localStorage.getItem('duverpasstwas_entscheidung')) || {}; } catch (x) { }
      const wahl = w => Probe.LISTE.filter(x => (e[x.k] || {}).w === w).map(x => x.k).join(', ') || 'nichts', P = window.Protokoll, mess = P ? P.alle.filter(x => /^(geraet|dreh|takt|js-fehler)$/.test(x.typ)).slice(-12).map(x => `${x.t} ${x.typ} ${JSON.stringify(x.x)}`).join('\n') : '';
      return `Probe-App, Fassung ${ZEIT}\nNehmen: ${wahl('ja')}\nWeglassen: ${wahl('nein')}\nNotiz: ${(e.notiz || {}).w || 'keine'}\n\nMeldungen:\n${P && P.meldungenText() || 'keine'}\n\nMesswerte:\n${mess}`;
    };
    k.addEventListener('click', async () => { let ok = true; try { await navigator.clipboard.writeText(text()); } catch (x) { ok = false; } k.textContent = ok ? 'Kopiert. Jetzt im Chat einfügen.' : 'Kopieren ging nicht.'; setTimeout(() => { k.textContent = 'Für Claude kopieren'; }, 4000); });
  }

  // ---------- Seite zum Installieren ----------
  if (APP.installiert || navigator.webdriver && !/[?&]appseite=an/.test(location.search)) return;
  const wv = /; wv\)/.test(navigator.userAgent), s = document.createElement('div'); s.id = 'appseite'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true'); s.setAttribute('aria-labelledby', 'ap-h');
  s.innerHTML = `<div><img src="app/icon-192.png" alt=""><h2 id="ap-h">Probefassung als App</h2>
    <p class="ap-info">Einmal installieren, danach reicht ein Tipp auf das Symbol. Sie startet im Vollbild und immer in der neuesten Fassung.</p>
    <div class="ap-chrome" hidden><p>Hier drin lässt sie sich nicht installieren, das geht nur in Chrome.</p><a class="ap-knopf" href="intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;end">In Chrome öffnen</a></div>
    <button type="button" class="ap-los" hidden>Installieren</button>
    <div class="ap-hand"><ol><li>Tipp oben rechts in Chrome auf ⋮.</li><li>Tipp auf „Zum Startbildschirm hinzufügen“ oder „App installieren“.</li><li>Tipp auf „Installieren“.</li></ol></div>
    <button type="button" class="ap-browser">Ohne Installieren im Browser spielen</button></div>`;
  document.body.appendChild(s); const q = c => s.querySelector(c); let frage = null;
  if (wv) { q('.ap-chrome').hidden = false; q('.ap-hand').hidden = true; }
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); frage = e; q('.ap-los').hidden = false; q('.ap-hand').hidden = true; });
  q('.ap-los').addEventListener('click', async () => { if (!frage) return; const f = frage; frage = null; f.prompt(); const { outcome } = await f.userChoice; if (outcome !== 'accepted') { q('.ap-los').hidden = true; q('.ap-hand').hidden = false; } });
  addEventListener('appinstalled', () => { s.hidden = false; q('h2').textContent = 'Fertig.'; q('.ap-info').textContent = 'Auf deinem Startbildschirm liegt jetzt „Verpasst Probe“. Tipp ab jetzt immer nur darauf. Dieses Fenster kannst du schließen.'; ['.ap-los', '.ap-hand', '.ap-chrome', '.ap-browser'].forEach(c => { q(c).hidden = true; }); });
  q('.ap-browser').addEventListener('click', () => { s.hidden = true; });
  ['pointerdown', 'pointerup', 'touchend', 'mousedown', 'click', 'keydown'].forEach(t => s.addEventListener(t, e => e.stopPropagation()));
})();
