// =====================================================================
//  TEST-PROTOKOLL (V8.8, Bauliste H) – nur im Test-Link (TESTMODUS).
//  Schreibt beim Spielen mit: Zeile, Text, Wahl, Spieluhr + echte Uhrzeit, Bild, Töne/Vibration/Musik,
//  Handy-Ansicht, Fehler. Knopf „⚑“: Moment markieren + kurzer Satz (Tippen oder Diktieren).
//  Speichert in der Artefakt-Datenbank: jede ⚑-Meldung als eigenes Dokument (Sammlung „meldungen“), dazu das laufende
//  Protokoll in Stücken (Sammlung „protokoll“). Jede Meldung bleibt auch auf dem Gerät; „Meldungen kopieren“ gibt sie als Text.
// =====================================================================
(() => {
  if (typeof TESTMODUS === 'undefined' || !TESTMODUS) return;
  const sitzung = new Date().toISOString().slice(0, 19).replace(/[-:T]/g, '') + '_' + Math.random().toString(36).slice(2, 6);
  const alle = [], offen = []; let teil = 0, db = null, dbStatus = 'wartet', letzteSchreibung = 0, fehlerText = '';
  const zwei = n => String(n).padStart(2, '0');
  const echt = () => { const d = new Date(); return `${zwei(d.getHours())}:${zwei(d.getMinutes())}:${zwei(d.getSeconds())}.${String(d.getMilliseconds()).padStart(3, '0')}`; };
  function log(typ, x) {
    let s = '', z = null;
    try { s = Spiel.uhrText(); const a = Spiel._debug.aktuell; z = a ? a.nr + 1 : null; } catch (e) { }
    const e = { t: echt(), s, z, typ, x: typeof x === 'string' ? x.slice(0, 300) : x };
    alle.push(e); offen.push(e); if (alle.length > 6000) alle.shift();
    if (typ === 'FEHLER' || offen.length >= 40) schreiben();
  }
  // ---- Speichern (28.11., ⚑-Problem in der Claude-Android-App: nur der Start-Eintrag kam an) ----
  // Jetzt: ein eigenes, kleines Dokument pro ⚑-Meldung (meldungen/<sitzung>_<nr>) mit dem Kontext davor; Schreiben streng
  // nacheinander über eine Warteschlange (nie zwei Schreibvorgänge gleichzeitig), bei Fehler Datenbank neu holen und später
  // nochmal versuchen. Jede Meldung liegt zusätzlich auf dem Gerät (localStorage) und lässt sich als Text kopieren.
  const LS = 'fomo_meldungen';
  const lies = () => { try { return JSON.parse(localStorage.getItem(LS)) || []; } catch (e) { return []; } };
  const merke = l => { try { localStorage.setItem(LS, JSON.stringify(l.slice(-60))); } catch (e) { } };
  let meldungen = lies(); let meldNr = 0;
  const schlange = [];   // {id, daten, versuche, meldung}
  let schreibtGerade = false, naechsterVersuch = 0;
  async function holeDb(neu) { try { if (window.claude && claude.use) { const d = await claude.use('db'); if (d) { db = d; dbStatus = 'ok'; return d; } } } catch (e) { fehlerText = String(e && (e.code || e.message) || e).slice(0, 140); } if (!db) dbStatus = 'aus'; return db; }
  async function abarbeiten() {
    if (schreibtGerade || !schlange.length || Date.now() < naechsterVersuch) return;
    schreibtGerade = true;
    try {
      if (!db) await holeDb();
      while (schlange.length && db) {
        const j = schlange[0];
        try { await db.doc(j.id).set(j.daten); { const i = schlange.indexOf(j); if (i >= 0) schlange.splice(i, 1); } dbStatus = 'ok'; letzteSchreibung = Date.now();
          if (j.meldung) { const m = meldungen.find(x => x.id === j.meldung); if (m) { m.gespeichert = true; merke(meldungen); } zeigeStand(); } }
        catch (e) {
          j.versuche++; fehlerText = String(e && (e.code || e.message || e.name) || e).slice(0, 140); dbStatus = 'fehler';
          if (e && (e.code === 'invalid_argument')) { const i = schlange.indexOf(j); if (i >= 0) schlange.splice(i, 1); continue; }   // kaputtes Dokument: nicht ewig wiederholen
          db = null; naechsterVersuch = Date.now() + Math.min(30000, 1500 * Math.pow(2, Math.min(j.versuche - 1, 5)));   // 1,5 s, 3 s, 6 s … bis 30 s
          zeigeStand(); break;
        }
        await new Promise(r => setTimeout(r, 400));   // ruhig nacheinander, kein Schreib-Gewitter
      }
    } finally { schreibtGerade = false; }
  }
  function schreiben() {   // Protokoll-Stück als eigenes Dokument einreihen
    if (!offen.length) return;
    const stueck = offen.splice(0, offen.length);
    schlange.push({ id: `protokoll/${sitzung}_${String(++teil).padStart(3, '0')}`, daten: { sitzung, teil, start: stueck[0].t, eintraege: JSON.parse(JSON.stringify(stueck)), geraet: navigator.userAgent.slice(0, 120) }, versuche: 0 });
    abarbeiten();
  }
  function neueMeldung(satz, markiert) {
    const nr = ++meldNr; const id = `${sitzung}_${String(nr).padStart(2, '0')}`;
    const m = Object.assign({ id, nr, sitzung, satz, gespeichert: false, geraet: navigator.userAgent.slice(0, 120) }, markiert || {});
    meldungen.push(Object.assign({}, m, { kontext: alle.slice(-40) })); merke(meldungen);
    // Meldung zuerst (wichtig), danach der Rest des Protokolls
    schlange.unshift({ id: `meldungen/${id}`, daten: JSON.parse(JSON.stringify(Object.assign({}, m, { kontext: JSON.stringify(alle.slice(-60)) }))), versuche: 0, meldung: id });
    naechsterVersuch = 0; abarbeiten();
    return m;
  }
  function meldungenText() {
    return meldungen.filter(m => m.sitzung === sitzung || true).map(m => `⚑ ${m.nr} · ${m.echt || ''} · Spieluhr ${m.s || ''} · Zeile ${m.z || ''}${m.text ? ' · „' + m.text.slice(0, 80) + '“' : ''}\n   ${m.satz || '(kein Text)'}${m.gespeichert ? '' : '   [nur auf dem Gerät]'}\n   Davor: ${(m.kontext || []).slice(-8).map(e => e.typ + ' ' + (typeof e.x === 'string' ? e.x : JSON.stringify(e.x)).slice(0, 60)).join(' | ')}`).join('\n\n');
  }
  window.Protokoll = { log, get alle() { return alle; }, sitzung, get meldungen() { return meldungen; }, get schlange() { return schlange.length; }, abarbeiten, meldungenText, neueMeldung, get status() { return dbStatus; } };
  setInterval(() => { if (offen.length && Date.now() - letzteSchreibung > 12000) schreiben(); abarbeiten(); }, 4000);
  addEventListener('pagehide', () => schreiben());
  document.addEventListener('visibilitychange', () => { if (document.hidden) schreiben(); else abarbeiten(); });
  // Meldungen aus früheren Sitzungen, die nie in der Datenbank ankamen, noch einmal versuchen
  meldungen.filter(m => !m.gespeichert).forEach(m => schlange.push({ id: `meldungen/${m.id}`, daten: JSON.parse(JSON.stringify(Object.assign({}, m, { kontext: JSON.stringify(m.kontext || []), nachgereicht: true }))), versuche: 0, meldung: m.id }));
  (async () => { await holeDb(); abarbeiten(); })();
  function zeigeStand() {
    const st = document.querySelector('#fehlerbox .st2'); if (!st) return;
    const da = meldungen.filter(m => m.sitzung === sitzung); const ok = da.filter(m => m.gespeichert).length, lokal = da.length - ok;
    st.textContent = da.length ? `Diese Sitzung: ${da.length} Meldung${da.length > 1 ? 'en' : ''} – ${ok} in der Datenbank${lokal ? `, ${lokal} nur auf dem Gerät (wird weiter versucht; sonst „Meldungen kopieren“)` : ''}.` : '';
  }

  // ---- Hooks: Ton, Handy, Fehler ----
  const wickel = (obj, name, typ, fmt) => { const f = obj && obj[name]; if (typeof f !== 'function') return; obj[name] = function (...a) { try { const t = fmt ? fmt(...a) : a.filter(x => typeof x !== 'object').join(' '); if (t != null) log(typ, t); } catch (e) { } return f.apply(this, a); }; };
  if (typeof Ton !== 'undefined') {   // 28.11.: Ton/Handy sind const, keine window-Eigenschaften – vorher lief dieser Teil nie
    wickel(Ton, 'spiele', 'ton', (n, o) => /^tipp/.test(n) ? null : n + (o && o.dauer ? ' ' + o.dauer + 's' : '') + (o && o.dumpf ? ' dumpf' : ''));
    wickel(Ton, 'musik', 'musik', (a, b) => a + (b ? ' ' + b : ''));
    wickel(Ton, 'musikStufe', 'musik', a => 'stufe ' + a);
    wickel(Ton, 'loop', 'loop', (n, an) => n + (an ? ' an' : ' aus'));
    wickel(Ton, 'vibration', 'vibration', (ort, o) => ort + (o && o.leise ? ' leise' : ''));
    wickel(Ton, 'outro', 'musik', w => 'outro ' + (w || 'fomo'));
  }
  if (typeof Handy !== 'undefined') {
    ['sperr', 'liste', 'feed', 'stumm', 'aus', 'zu', 'weg', 'her'].forEach(n => wickel(Handy, n, 'handy', () => n));
    wickel(Handy, 'chat', 'handy', n => 'chat ' + n);
    wickel(Handy, 'story', 'handy', (n, c, d, z) => `story ${n} ${c}${z ? ' (' + z + ')' : ''}`);
    wickel(Handy, 'benachrichtigung', 'handy', (a, t, x) => `benachrichtigung ${a} | ${t} | ${x || ''}`);
    wickel(Handy, 'nachricht', 'handy', (v, t) => `nachricht ${v}: ${t}`);
    wickel(Handy, 'anruf', 'handy', n => 'anruf ' + n);
    wickel(Handy, 'video', 'handy', c => 'video ' + c);
    wickel(Handy, 'karussell', 'handy', m => 'karussell ' + m);
  }
  addEventListener('error', e => log('js-fehler', String(e.message || e)));
  addEventListener('unhandledrejection', e => { if (e.reason && String(e.reason) === 'Symbol(abbruch)') return; log('js-fehler', String(e.reason && e.reason.message || e.reason)); });
  log('start', { sitzung, ua: navigator.userAgent.slice(0, 160), bildschirm: `${screen.width}x${screen.height}` });

  // ---- Wie flüssig läuft es auf dem echten Gerät? (25.12.2026: Philip sah am Handy Dinge verschwinden, die am Rechner nie fehlten) ----
  // Alle 15 s wird 2,5 s lang gezählt: Bilder pro Sekunde und längste Lücke. Dazu einmal Schärfe/Speicherklasse und jedes Drehen des Handys.
  const lage = () => `${innerWidth}x${innerHeight}`; let letzteLage = lage();
  log('geraet', { fenster: letzteLage, dpr: devicePixelRatio, speicher: navigator.deviceMemory || null, spar: !!window.SPARMODUS });
  addEventListener('resize', () => { clearTimeout(lage.t); lage.t = setTimeout(() => { if (lage() !== letzteLage) { letzteLage = lage(); log('dreh', letzteLage); } }, 400); });
  function takt() {
    if (document.hidden) return; let n = 0, letzter = 0, start = 0, luecke = 0;
    const ort = () => { try { const z = document.getElementById('zimmer'); return z && z.classList.contains('an') && !z.classList.contains('weg') ? 'menue' : 'spiel'; } catch (e) { return ''; } }, wo = ort();
    const bild = t => {
      if (document.hidden) return; if (!start) start = t; else { n++; luecke = Math.max(luecke, t - letzter); } letzter = t;
      if (t - start < 2500) requestAnimationFrame(bild); else log('takt', { ort: wo, bps: Math.round(n / (t - start) * 1000), luecke: Math.round(luecke) });
    }; requestAnimationFrame(bild);
  }
  setTimeout(takt, 1500); setInterval(takt, 15000);

  // ---- Oberfläche: Knopf ⚑ + Eingabe ----
  const knopf = document.createElement('button'); knopf.id = 'fehlerknopf'; knopf.type = 'button'; knopf.textContent = '⚑'; knopf.title = 'Fehler markieren (Testversion)';
  const box = document.createElement('div'); box.id = 'fehlerbox';
  box.innerHTML = `<div class="fb-in"><b>Fehler markieren</b><small></small><textarea rows="3" placeholder="Was war falsch? (Tippen oder Mikrofon der Tastatur)"></textarea>
    <div class="fb-k"><button type="button" class="ok">Speichern</button><button type="button" class="ab">Abbrechen</button><button type="button" class="mik">🎤 Sprechen</button><button type="button" class="kopie">Protokoll kopieren</button><button type="button" class="mkopie">Meldungen kopieren</button></div><small class="st"></small><small class="st2"></small></div>`;
  document.body.appendChild(knopf); document.body.appendChild(box);
  const halt = e => e.stopPropagation();
  [knopf, box].forEach(el => ['pointerdown', 'pointerup', 'mousedown', 'touchend', 'click', 'keydown'].forEach(t => el.addEventListener(t, halt)));
  let markiert = null;
  knopf.addEventListener('click', () => {
    let s = '', z = '', txt = ''; try { s = Spiel.uhrText(); const a = Spiel._debug.aktuell; z = a ? a.nr + 1 : ''; txt = document.getElementById('text').textContent; } catch (e) { }
    markiert = { echt: echt(), s, z, text: txt }; try { Spiel._debug.pausieren(true); } catch (e) { }
    box.querySelector('small').textContent = `${markiert.echt} · Spieluhr ${s} · Zeile ${z}${txt ? ' · „' + txt.slice(0, 60) + '“' : ''}`;
    box.querySelector('.st').textContent = dbStatus === 'ok' ? 'Wird in der Datenbank und auf dem Gerät gespeichert.' : dbStatus === 'aus' ? 'Datenbank hier nicht erreichbar – die Meldung bleibt auf dem Gerät; „Meldungen kopieren“ holt alle als Text.' : dbStatus === 'fehler' ? 'Datenbank hakt gerade (' + fehlerText + ') – die Meldung bleibt auf dem Gerät und wird weiter versucht.' : 'Die Meldung wird auf dem Gerät gespeichert.';
    zeigeStand();
    box.classList.add('an'); const ta = box.querySelector('textarea'); ta.value = ''; setTimeout(() => ta.focus(), 50);
  });
  const zu = () => { box.classList.remove('an'); try { Spiel._debug.pausieren(false); } catch (e) { } };
  box.querySelector('.ok').addEventListener('click', () => {
    const satz = box.querySelector('textarea').value.trim();
    log('FEHLER', Object.assign({ satz }, markiert || {})); neueMeldung(satz, markiert);
    // kurze Bestätigung am Knopf (die Box geht sofort zu, damit das Spiel weiterläuft)
    knopf.textContent = '✓'; setTimeout(() => { knopf.textContent = '⚑'; }, 1500); zu();
  });
  box.querySelector('.mkopie').addEventListener('click', async () => {
    const t = meldungenText() || 'Noch keine Meldungen.';
    try { await navigator.clipboard.writeText(t); box.querySelector('.st').textContent = `${meldungen.length} Meldungen kopieren – fertig. Jetzt im Chat einfügen.`; }
    catch (e) { const ta = box.querySelector('textarea'); ta.value = t; ta.select(); box.querySelector('.st').textContent = 'Kopieren blockiert – der Text ist markiert, bitte selbst kopieren.'; }
  });
  box.querySelector('.ab').addEventListener('click', zu);
  // V9.0: Spracheingabe (Web Speech API). Wo der Browser sie nicht erlaubt, bleibt das Mikrofon der Tastatur.
  { const SR = window.SpeechRecognition || window.webkitSpeechRecognition; const mik = box.querySelector('.mik'); let rec = null, laeuft = false;
    if (!SR) mik.style.display = 'none';
    else mik.addEventListener('click', () => {
      const ta = box.querySelector('textarea'), st = box.querySelector('.st');
      if (laeuft && rec) { rec.stop(); return; }
      try {
        rec = new SR(); rec.lang = 'de-DE'; rec.interimResults = true; rec.continuous = true; const basis = ta.value ? ta.value.trim() + ' ' : '';
        rec.onresult = e => { let t = ''; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; ta.value = basis + t; };
        rec.onerror = e => { st.textContent = 'Spracheingabe nicht möglich (' + e.error + ') – bitte das Mikrofon der Tastatur nutzen.'; };
        rec.onend = () => { laeuft = false; mik.textContent = '🎤 Sprechen'; mik.classList.remove('an'); };
        rec.start(); laeuft = true; mik.textContent = '⏹ Fertig'; mik.classList.add('an'); st.textContent = 'Ich höre zu … zum Beenden „Fertig“ tippen.';
      } catch (err) { st.textContent = 'Spracheingabe hier nicht verfügbar – bitte das Mikrofon der Tastatur nutzen.'; }
    }); }
  box.querySelector('.kopie').addEventListener('click', async () => {
    const t = alle.map(e => JSON.stringify(e)).join('\n');
    try { await navigator.clipboard.writeText(t); box.querySelector('.st').textContent = `${alle.length} Einträge kopiert.`; }
    catch (e) { const ta = box.querySelector('textarea'); ta.value = t; ta.select(); box.querySelector('.st').textContent = 'Kopieren blockiert – Text ist markiert, bitte selbst kopieren.'; }
  });
})();

