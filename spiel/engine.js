// =====================================================================
//   ENGINE – liest das Story-Skript und spielt es ab
// =====================================================================
const Spiel = (() => {
  const B = document.getElementById('buehne');
  const $ = s => document.querySelector(s);
  const welt = $('#welt'), kamera = $('#kamera');
  // 25.12.: Bewegung zu Ende → Klasse weg. Vorher blieb sie stehen: Nach dem ersten Ruck verdeckte er jedes spätere Wackeln und das Zittern beim Vibrieren (G62),
  // und beim Verlassen der Tanzfläche sprang der letzte Lichtblitz noch einmal an (dort heißt er tanzblitz, sonst weissblitz). Regel L08
  { const ENDE = { kruck: ['ruck'], wackelbild: ['wackeln'], zittern: ['zittern'], weissblitz: ['an', 'kurz'], tanzblitz: ['an', 'kurz'] };
    [kamera, $('#weiss')].forEach(e => e.addEventListener('animationend', ev => { if (ev.target === e && ENDE[ev.animationName]) e.classList.remove(...ENDE[ev.animationName]); })); }
  const textbox = $('#textbox'), textEl = $('#text'), nameEl = $('#name'), weiterEl = $('#weiter'), sperreEl = $('#sperre');
  const wahlEl = $('#wahl'), uhrEl = $('#uhr');
  const TEXTE = {}; let ABZ = [];
  let V = {}; let prog = [], labels = {}, pc = 0, stack = [];
  let gen = 0; let schnell = false; const DEBUG = /debug=1/.test(location.search) || location.hash === '#debug';
  let tippWarter = null, tippt = false, ueberspringen = false;
  // PROBE spielstand: spur = was seit dem letzten Kapitelanfang geschah (ab: Kapitelanfang, w: Antworten und @wenn, p: Stand vor der letzten Textzeile). flug = ein Stand wird gerade nachgespielt
  let spur = null, flug = null, flugNeu = null, laufNr = '';   // laufNr: eine je Durchgang, „s…“ = in eine Szene gesprungen (Platz.auto)
  let letzteStory = '', storyMin = 0;
  let verlauf = [], kapitelZeiten = [], pfad = [], pfadPlus = false, abzQueue = [], abzNeu = [];
  let aktBild = null, partyAn = false, partyZaehler = 0, poolAktiv = null, t0 = performance.now();
  const PR = (t, x) => { if (window.Protokoll && !flug) try { Protokoll.log(t, x); } catch (e) { } };   // V8.8 (H): Test-Protokoll
  const ABBRUCH = Symbol('abbruch'); const besuchtL = new Set(); const fehlerLog = [];
  window.addEventListener('unhandledrejection', e => { if (e.reason === ABBRUCH) e.preventDefault(); });   // V9.0: abgebrochene Abläufe beim Springen sind kein Fehler

  // ---------------- Speicher ----------------
  const SPEICHER = 'duverpasstwas_v1';
  // 24.12.: hieß lade() – genau wie die Bilder-Funktion weiter unten, die den Namen überschrieb. Darum waren Abzeichen und gefundene Enden nach jedem Neuladen weg.
  function ladeSpeicher() { try { return JSON.parse(localStorage.getItem(SPEICHER)) || {}; } catch (e) { return {}; } }
  function speichere(d) { try { localStorage.setItem(SPEICHER, JSON.stringify(d)); } catch (e) { } }
  let S = Object.assign({ abz: [], enden: [], entsch: {}, durchgaenge: 0 }, ladeSpeicher());
  let entschVor = {}, schonGesagt = false;   // PROBE schon: Antworten aus früheren Durchgängen, Stand beim Start
  S.enden = (S.enden || []).filter(e => ['Leiser', 'Blaues Licht', 'Montagabend'].includes(e));   // V8.9: alte Namen („Hier oder da“) aus früheren Läufen nicht mitzählen

  // ---------------- Zeit ----------------
  const TAGE = ['Freitag', 'Samstag', 'Sonntag', 'Montag'], TAGK = ['Fr', 'Sa', 'So', 'Mo'];
  const DATUM = ['Fr., 11. Januar', 'Sa., 12. Januar', 'So., 13. Januar', 'Mo., 14. Januar'];
  const PRUEFUNG = 3 * 1440 + 9 * 60;
  function zeit(s) {
    s = String(s).trim(); let tag = 0; const m0 = s.match(/^(Fr|Sa|So|Mo)\s+/); if (m0) { tag = TAGK.indexOf(m0[1]); s = s.slice(m0[0].length); }
    const m = s.match(/^(\d{1,2}):(\d{2})$/); if (!m) return NaN; return tag * 1440 + (+m[1]) * 60 + (+m[2]);
  }
  const zwei = n => String(n).padStart(2, '0');
  function uhrText(m = V.uhr) { m = ((Math.round(m) % 1440) + 1440) % 1440; return zwei(Math.floor(m / 60)) + ':' + zwei(m % 60); }
  // V9.1 (Patrick 26.11., A16): Akku – Freitagabend 34 % beim Losgehen, nachts immer leerer, morgens (nach dem Laden) fast voll, über den Tag weniger
  function akku(m = V.uhr) { m = m || 0; const d = Math.floor(m / 1440), t = m % 1440; let p;
    if (V.akkuAb !== undefined && d === 1 && t < 540) return Math.max(2, Math.min(98, 2 + Math.round((m - V.akkuAb) / 3)));   // PROBE akku: war leer, hängt seitdem am Kabel
    if (d === 0 || (d === 1 && t < 540)) p = 41 - (m - 1204) / 17; else if (d >= 3 && t >= 360) p = 100 - Math.max(0, t - 400) / 14;   // W10 (Patrick 28.11.): Sonntagnacht am Ladekabel → Mo 06:40 voll, danach sinkt er
    else if (t >= 540) p = 98 - (t - 540) / 14; else p = 98 - (t + 900) / 14;
    return Math.max(3, Math.min(100, Math.round(p))); }
  function datumText() { return V.datum || DATUM[Math.max(0, Math.min(3, Math.floor((V.uhr || 0) / 1440)))]; }
  let uhrAnim = 0;
  function zeigeUhr() {
    uhrEl.textContent = uhrText();
    const war = uhrEl.classList.contains('an'), jetzt = !!V.uhr_zeigen;
    uhrEl.classList.toggle('an', jetzt);
    if (jetzt && !war) { uhrEl.classList.remove('auftauchen'); void uhrEl.offsetWidth; uhrEl.classList.add('auftauchen'); }   // V8.9: Uhr leuchtet auf, wenn sie wiederkommt
    Handy.aktualisiereZeit();
  }

  function uhrPlus(n) {
    const von = V.uhr, z = V.uhr += n; zeigeUhr();
    if (!(n > 0 && n <= 20 && V.uhr_zeigen && !schnell)) return;
    const g = gen; uhrAnim = g; uhrEl.textContent = uhrText(von);
    const imHandy = Probe.an('vormittag') && B.classList.contains('handyoffen'); if (imHandy) { uhrEl.classList.add('eilt'); Handy.zeigeZeit(uhrText(von)); }   // PROBE vormittag: auch oben im Handy
    (async () => {
      for (let m = von + 1; m <= z && g === gen && uhrAnim === g && V.uhr === z; m++) { uhrEl.textContent = uhrText(m); if (imHandy) Handy.zeigeZeit(uhrText(m)); await new Promise(r => setTimeout(r, 110)); }
      if (V.uhr === z) uhrEl.textContent = uhrText(); uhrEl.classList.remove('eilt');
    })();
  }

  // ---------------- Ausdrücke ----------------
  const RESERV = new Set(['true', 'false', 'null', 'undefined']);
  const exprCache = {};
  function ausdruck(s) {
    if (exprCache[s]) return exprCache[s];
    let js = s.replace(/\b(Fr|Sa|So|Mo)\s+(\d{1,2}):(\d{2})\b/g, (a, d, h, mi) => String(TAGK.indexOf(d) * 1440 + (+h) * 60 + (+mi)))
      .replace(/\b(\d{1,2}):(\d{2})\b/g, (a, h, mi) => String((+h) * 60 + (+mi)));
    // Bezeichner außerhalb von Strings → V["…"]
    let out = '', i = 0;
    while (i < js.length) {
      const c = js[i];
      if (c === '"' || c === "'") { const e = js.indexOf(c, i + 1); out += js.slice(i, e + 1); i = e + 1; continue; }
      const m = js.slice(i).match(/^[A-Za-zÄÖÜäöüß_][\wÄÖÜäöüß]*/);
      if (m) { out += m[0].startsWith('probe_') ? `Probe.an(${JSON.stringify(m[0].slice(6))})` : RESERV.has(m[0]) ? m[0] : `V[${JSON.stringify(m[0])}]`; i += m[0].length; continue; }
      out += c; i++;
    }
    const f = new Function('V', 'return (' + out + ');'); exprCache[s] = f; return f;
  }
  const wert = s => { try { return ausdruck(s)(V); } catch (e) { console.warn('Ausdruck', s, e); return undefined; } };
  const ersetze = s => Probe.wort(String(s).replace(/\{([\wÄÖÜäöüß]+)\}/g, (a, k) => (k in V ? V[k] : a)));   // PROBE texte, live: einzelne Wörter

  // ---------------- Parser ----------------
  function parse(src) {
    const P = [], L = {}; const zeilen = src.split(/\r?\n/);
    zeilen.forEach((roh, nr) => {
      const z = roh.trim(); if (!z || z.startsWith('#')) return;
      if (z.startsWith('== ')) { L[z.slice(3).trim()] = P.length; P.push({ t: 'label', name: z.slice(3).trim(), nr }); return; }
      if (z.startsWith('-> ')) { P.push({ t: 'sprung', ziel: z.slice(3).trim(), nr }); return; }
      if (z.startsWith('?')) {
        const m = z.match(/^(\?\??)\s*„([^“]*)“\s*->\s*(\S+)\s*(.*)$/); if (!m) { console.warn('Wahl?', z); return; }
        const o = { tipp: m[1] === '??', label: Sprache.zeichen(m[2]), ziel: m[3], nr };
        let rest = m[4] || '';
        const tm = rest.match(/text=„([^“]*)“/); if (tm) { o.text = tm[1]; rest = rest.replace(tm[0], ''); }
        const cm = rest.match(/chat=(\S+)/); if (cm) { o.chat = cm[1]; rest = rest.replace(cm[0], ''); }
        if (/\+handy/.test(rest)) { o.handy = true; rest = rest.replace('+handy', ''); }
        const wm = rest.match(/wenn\s+(.+)$/); if (wm) o.wenn = wm[1].trim();
        const vor = P[P.length - 1];
        if (vor && vor.t === 'wahl' && vor.offen) { o.idx = vor.opts.length; vor.opts.push(o); }
        else { o.idx = 0; P.push({ t: 'wahl', opts: [o], offen: true, nr, id: 'w' + nr }); }
        return;
      }
      const vor = P[P.length - 1]; if (vor && vor.t === 'wahl') vor.offen = false;
      if (z.startsWith('@')) {
        const m = z.match(/^@(\S+)\s*(.*)$/); const name = m[1], arg = m[2];
        if (name === 'wenn') P.push({ t: 'wenn', cond: arg, nr });
        else if (name === 'sonst') P.push({ t: 'sonst', nr });
        else if (name === 'ende') P.push({ t: 'ende', nr });
        else P.push({ t: 'cmd', name, arg, nr });
        return;
      }
      // Text
      let text = z, sperre = 0, auto = false, stil = '', sprecher = '', schrei = false;
      if (/\s>>$/.test(text)) { auto = true; text = text.replace(/\s>>$/, ''); }
      const sm = text.match(/\s!(\d+(?:\.\d+)?)$/); if (sm) { sperre = +sm[1]; text = text.slice(0, -sm[0].length); }
      let vertipp = ''; const vm = text.match(/\s⌫(\S+)$/); if (vm) { vertipp = vm[1]; text = text.slice(0, -vm[0].length); }
      if (text.startsWith('~~ ')) { stil = 'leise'; text = text.slice(3); }
      else if (text.startsWith('~ ')) { stil = 'gedanke'; text = text.slice(2); }
      const sp = text.match(/^([A-ZÄÖÜ][\wäöüß]*)(!?):\s+(„.*)$/);
      if (sp) { sprecher = sp[1]; schrei = !!sp[2]; text = sp[3]; }
      if (!sperre && /^…$/.test(text)) sperre = 1;
      P.push({ t: 'text', text: Sprache.zeichen(text), sperre, auto, stil, sprecher, schrei, vertipp, nr });
    });
    P.forEach(p => { if (p.t === 'wahl') delete p.offen; });
    // wenn / sonst / ende verbinden
    const st = [];
    P.forEach((p, i) => {
      if (p.t === 'wenn') st.push(i);
      else if (p.t === 'sonst') { const w = st[st.length - 1]; P[w].sonst = i; p.wenn = w; }
      else if (p.t === 'ende') { const w = st.pop(); if (w === undefined) { console.warn('@ende ohne @wenn, Zeile', p.nr + 1); return; } P[w].ende = i; if (P[w].sonst !== undefined) P[P[w].sonst].ende = i; }
    });
    if (st.length) console.warn('@wenn ohne @ende', st.map(i => P[i].nr + 1));
    return { P, L };
  }
  function pruefeSkript() {
    const fehler = [];
    prog.forEach(p => {
      const ziele = p.t === 'sprung' ? [p.ziel] : p.t === 'wahl' ? p.opts.map(o => o.ziel) : (p.t === 'cmd' && p.name === 'rufe') ? [p.arg.trim()] : [];
      ziele.forEach(z => { if (z !== '!wackeln' && labels[z] === undefined) fehler.push(`Zeile ${p.nr + 1}: Ziel „${z}“ fehlt`); });
      if (p.t === 'cmd' && p.name === 'bild') { const c = p.arg.split(/\s+/)[0]; if (!BILDER[c]) fehler.push(`Zeile ${p.nr + 1}: Bild ${c} nicht in der Liste`); }
    });
    return fehler;
  }

  // ---------------- Warten / Tippen ----------------
  const pruef = g => { if (g !== gen) throw ABBRUCH; };
  let pausiert = false;
  // 24.12.: Man sieht das Spiel gerade nicht (andere App/Bildschirm aus, oder das Handy ist hochkant und der Dreh-Hinweis liegt darüber)
  // → Ablauf anhalten. Vorher lief er weiter, und man verpasste Nachrichten und Texte, die von selbst weitergehen.
  const hochkant = matchMedia('(orientation:portrait)');
  const unsichtbar = () => document.hidden || (hochkant.matches && !Hochkant.an);   // PROBE hochkant: mit dem Handy in der Hand läuft es auch hochkant
  const pause = async () => { while (!flug && (pausiert || unsichtbar())) await new Promise(r => setTimeout(r, 120)); };
  const sichtbar = async () => { while (unsichtbar()) await new Promise(r => setTimeout(r, 120)); };
  // Zwei Uhren in ms: sichtUhr steht, solange man das Spiel nicht sieht; spielUhr steht außerdem, solange es angehalten ist (Verlauf, Zurück, Handy-Blick).
  // Vorher galt eine Pause danach als abgelaufen: ein Text, der 3 s stehen soll, war beim Zurückkommen sofort weg.
  function haltUhr(steht) {
    let seit = steht() ? performance.now() : 0, summe = 0;
    return { zeit: () => (seit || performance.now()) - summe, pruefe() { const s = steht(); if (s && !seit) seit = performance.now(); else if (!s && seit) { summe += performance.now() - seit; seit = 0; } } };
  }
  const sichtUhr = haltUhr(unsichtbar), spielUhr = haltUhr(() => pausiert || unsichtbar()), sichtZeit = sichtUhr.zeit;
  function halt(an) { pausiert = an; spielUhr.pruefe(); wahlEl.classList.toggle('steht', pausiert || unsichtbar()); }   // steht: der Balken bei „wahlzeit“ hält mit an
  function sichtWechsel() {
    const weg = unsichtbar(); sichtUhr.pruefe(); spielUhr.pruefe(); wahlEl.classList.toggle('steht', pausiert || weg); Ton.schlaf(weg); if (!weg) Tanz.neu();
    if (!weg) B.querySelectorAll('video[autoplay]').forEach(v => { if (v.paused) v.play().catch(() => { }); });
  }
  // PROBE woanders: zählt, wie oft man mitten im Spiel etwas anderes aufmacht (oder das Handy weglegt). Hochkant zählt nicht.
  // V.woanders wird mit dem Zwischenstand gesichert. Zweimal sagt das Spiel etwas dazu, nie in den stillen Szenen.
  let szeneJetzt = '', wegSeit = 0; const WEG_STILL = /^(PROLOG|SEMINAR|MONOLOG|BAD|BALKON|BW_|GM_|MONTAG|TWIST|ENDE|EPILOG)/;
  let tabTakt = 0; const tabName = document.title;   // solange man weg ist, zählt oben im Tab die Zahl hoch wie bei neuen Nachrichten: „(3) Du verpasst was.“
  document.addEventListener('visibilitychange', () => {
    clearInterval(tabTakt); if (document.title !== tabName) document.title = tabName;
    if (document.hidden) { wegSeit = szeneJetzt && !$('#zimmer').classList.contains('an') ? Date.now() : 0; if (wegSeit && Probe.an('woanders')) { let n = 0; tabTakt = setInterval(() => { document.title = `(${++n}) ${tabName}`; if (n >= 9) clearInterval(tabTakt); }, 15000); } return; }
    const lang = wegSeit ? Date.now() - wegSeit : 0; wegSeit = 0; if (lang < 2500 || !Probe.an('woanders')) return;
    V.woanders = (V.woanders || 0) + 1; if (V.woanders > 2 || WEG_STILL.test(szeneJetzt)) return;
    const t = V.woanders === 1 ? TEXTE.weg_1 || 'Und? Was verpasst?' : TEXTE.weg_2 || 'Schon wieder.'; setTimeout(() => { if (!document.hidden) toast(t); }, 700);
  });
  document.addEventListener('visibilitychange', sichtWechsel); hochkant.addEventListener('change', sichtWechsel);
  async function warteUhr(ms, uhr, frei) { const bis = uhr.zeit() + ms; let rest = ms; do { await new Promise(r => setTimeout(r, rest)); await frei(); rest = bis - uhr.zeit(); } while (rest > 4); }
  const imFlug = ms => new Promise(r => setTimeout(r, ms)), sichtWarte = ms => flug ? imFlug(ms) : warteUhr(ms, sichtUhr, sichtbar), spielWarte = ms => flug ? imFlug(ms) : warteUhr(ms, spielUhr, pause);
  let vz = 0;
  function warte(sek) { vz += sek; const g = gen; return spielWarte(sek * 1000 * (schnell && !flug ? .08 : 1)).then(() => pruef(g)); }
  // PROBE vorspulen: Was man in einem früheren Durchgang schon gesehen hat, darf man überspulen. Hält von selbst an: bei jeder Entscheidung, bei der ersten neuen Stelle, beim Antippen.
  // Nach einer Entscheidung geht es weiter, solange noch alles bekannt ist. Gemerkt wird je Skript-Zeile ein Bit; ändert sich das Skript, fängt das Merken neu an.
  const spul = { an: false, bits: null, kennung: '', neu: false, bekannt: false };
  function spulLaden() {
    spul.kennung = prog.length + '-' + prog.reduce((h, p) => (h * 31 + (p.t.length + (p.text || p.arg || p.name || '').length)) | 0, 7); spul.bits = new Uint8Array((prog.length >> 3) + 1);
    if (S.gelesen && S.gelesen.k === spul.kennung) try { const b = atob(S.gelesen.b); for (let i = 0; i < b.length; i++) spul.bits[i] = b.charCodeAt(i); } catch (e) { }
  }
  const spulKennt = i => !!(spul.bits[i >> 3] & (1 << (i & 7)));
  function spulMerke(i) { if (!spulKennt(i)) { spul.bits[i >> 3] |= 1 << (i & 7); spul.neu = true; } }
  function spulSichern() { if (!spul.neu) return; spul.neu = false; S.gelesen = { k: spul.kennung, b: btoa(String.fromCharCode(...spul.bits)) }; speichere(S); }
  function spulKnopf() { $('#spulknopf').classList.toggle('da', spul.bekannt && !spul.an && !wahlEl.children.length && Probe.an('vorspulen')); }
  function spulAn() {
    if (spul.an || !spul.bekannt || !Probe.an('vorspulen')) return; if (blick.offen) blickZu(); if (rueckPos >= 0) rueckZu();
    spul.an = schnell = true; Dran.alles(); B.classList.add('spult'); Ton.daempfe(.04); spulKnopf(); ueberspringen = true; if (tippWarter) tippWarter();
  }
  async function spulAus(leise) {
    if (!spul.an) return; spul.an = schnell = false; B.classList.remove('spult'); Ton.daempfe(1, leise ? .05 : .4); spulKnopf();
  }
  function spulSchritt(ins, i) {   // vor jeder Zeile: kennt man sie schon? Dann merken.
    if (flug) return; if (!spul.bits) spulLaden(); if (ins.t === 'label') { spulSichern(); return; }
    if (ins.t !== 'text' && ins.t !== 'wahl' && !(ins.t === 'cmd' && !['setze', 'uhr', 'leer', 'warte', 'kapitel'].includes(ins.name))) return;
    spul.bekannt = spulKennt(i); spulMerke(i); if (spul.an && !spul.bekannt) spulAus(); else if (ins.t === 'text') spulKnopf();
  }
  function tipp() {
    if (flug) { const g = gen; return imFlug(70).then(() => pruef(g)); }
    if (spul.an) { const g = gen; return spielWarte(70).then(() => pruef(g)); }
    const g = gen; weiterEl.classList.add('an');
    return new Promise(r => { tippWarter = () => { tippWarter = null; weiterEl.classList.remove('an'); r(); }; }).then(() => pruef(g));
  }
  // PROBE einstellungen: „von selbst“ – ein Tipp geht immer, sonst geht es nach der Lesezeit weiter. Der Bildschirm bleibt dabei wach.
  function tippOder(ms, darf) {
    const p = tipp(), w = tippWarter;
    if (w && !schnell && Lesen.selbst()) { zuletztGetippt = Date.now(); spielWarte(ms).then(() => { if (w === tippWarter && (!darf || darf())) w(); }); }
    return p;
  }
  let rueck = [], rueckPos = -1;
  const rb = $('#rueckbox');
  function zeigeRueck(e) {
    // Rückblick zeigt auch das Bild von damals (ruhig, ohne Animation)
    const rbb = $('#rueckbild');
    // Handy war offen: das Bild von damals dahinter, etwas dunkler (das Handy selbst lässt sich nicht nachstellen)
    rbb.classList.toggle('handy', !!e.handy && !!e.bild);
    if (e.schwarz || !e.bild) { rbb.innerHTML = ''; rbb.classList.toggle('an', !!e.schwarz || !!e.handy); }
    else { const k = e.gesicht && typeof OVERLAYS !== 'undefined' && OVERLAYS[e.gesicht]; rbb.innerHTML = bildHTML(e.bild) + (k ? `<img src="img/${e.gesicht}.webp" alt="" style="position:absolute;left:${k.box[0] * 100}%;top:${k.box[1] * 100}%;width:${k.box[2] * 100}%;height:${k.box[3] * 100}%">` : ''); rbb.classList.add('an'); const ri = rbb.querySelector('img'); if (ri && Breit.an()) ri.decode().catch(() => { }).then(() => ri.isConnected && Breit.lege(rbb, eintrag(e.bild).datei)); }
    // V8.6: im Rückblick die Uhrzeit von damals zeigen (sonst stand z. B. „09:00“ über einem Nachtbild)
    const uhrEl = $('#uhr'); if (uhrJetzt === null) uhrJetzt = uhrEl.textContent; if (e.uhr != null) uhrEl.textContent = e.uhr;
    textbox.style.visibility = 'hidden';
    const t = rb.querySelector('.rt'), n = rb.querySelector('.rn');
    t.className = 'rt ' + (e.ins.stil || '') + (e.ins.schrei ? ' schrei' : ''); t.textContent = e.voll;
    if (e.ins.sprecher) { n.textContent = e.ins.sprecher; n.style.background = SPRECHERFARBE[e.ins.sprecher] || '#2d3550'; n.style.display = 'block'; } else n.style.display = 'none';
  }
  let uhrJetzt = null;
  function rueckZu() { if (uhrJetzt !== null) { $('#uhr').textContent = uhrJetzt; uhrJetzt = null; } rueckPos = -1; halt(false); rb.classList.remove('an'); const rbb = $('#rueckbild'); rbb.classList.remove('an', 'handy'); rbb.innerHTML = ''; textbox.style.visibility = ''; }
  // PROBE ganzda: Wer auf dem Balkon bei Lynn bleibt, sieht nach fünf Sätzen nur noch sie: Uhr und Knöpfe gehen aus. Es vibriert, man greift zum Handy oder tippt oben hin → alles wieder da
  let daSaetze = 0;
  function ganzDa(satz) {
    if (satz && Probe.an('ganzda') && !schnell && /^(BALKON|BW_|GM_|AO_BALKON)/.test(szeneJetzt) && aktBild && aktBild.stimmung === 'balkon' && !Handy.offen && !blick.offen) { if (++daSaetze === 5) B.classList.add('ganzda'); return; }
    daSaetze = 0; B.classList.remove('ganzda');
  }
  let feedDruck = null;   // Philip 29.11.: Insta-Feed selbst scrollen
  function aufTippen(e) {
    if (e.target.closest('button,#debug,.schirm,select,input')) return;
    if (spul.an) { spulAus(); return; }   // PROBE vorspulen: antippen hält an
    if (B.classList.contains('ganzda')) { const r = B.getBoundingClientRect(); if ((e.clientY - r.top) / r.height < .14) { ganzDa(false); return; } }
    // Philip 29.11.: Foto im Chat antippen = groß, nochmal tippen = zurück; im Feed wischen = scrollen (nur Tippen ohne Wischen geht weiter)
    if (Handy.offen && e.target.closest('#handy')) {
      if (Handy.fotoOffen) { Handy.fotoGrossZu(); return; }
      if (Handy.app === 'chat' && Handy.chatTipp(e.target)) return;   // PROBE sprachi, reaktion
      if (Handy.app === 'chat' && e.target.closest('.mfoto')) { Handy.fotoGross(e.target.closest('.mfoto')); Ton.spiele('tipp', { vol: .5 }); return; }
      if (Handy.app === 'feed' && e.type === 'pointerdown') { feedDruck = { y: e.clientY, y0: e.clientY, zug: false, weiter: true }; return; }
    }
    if (Ton.introLaeuft && !$('#karte').classList.contains('an') && !$('#karte').classList.contains('vorspann')) Ton.introAus();
    if (rueckPos >= 0) { rueckPos++; const ende = textbox.classList.contains('an') ? rueck.length - 1 : rueck.length; if (rueckPos >= ende) rueckZu(); else zeigeRueck(rueck[rueckPos]); return; }
    if (Kraft.tipp()) return;   // PROBE kraft: Leertaste ruckt am Handy
    if (Tanz.tipp()) return;   // PROBE tanzen: im Aufbau vor der Lichtshow ist jeder Tipp ein Schritt
    if (Endlos.tipp()) return;   // PROBE endlos: Leertaste holt den nächsten Beitrag
    if (Volumen.tipp()) return;   // PROBE volumen: solange er wartet, hält der Tipp nur das Display wach
    if (Hinterdir.tipp()) return;   // PROBE hinterdir: Das Display ist aus, der Tipp macht es an
    if (Selbst.tipp()) return;   // PROBE selbst: die Tastatur ist offen, der Tipp schreibt
    if (tippt) { ueberspringen = true; return; }
    if (tippWarter) tippWarter(); else Handy.eile();   // PROBE eilig
  }
  B.addEventListener('pointerdown', aufTippen);
  // V8.8 (G66): am Laptop mit Leertaste/Enter weitertippen
  // N31 (24.12.): liegt der Verlauf oder das selbst geöffnete Handy darüber, schließt die Taste nur das – vorher lief die Szene unsichtbar dahinter weiter
  addEventListener('keydown', e => {
    if ((e.key !== ' ' && e.key !== 'Enter') || e.repeat || Rahmen.sichtbar || e.target.closest('input,textarea,select,button')) return;
    e.preventDefault(); if (unsichtbar()) return;
    if ($('#verlauf').classList.contains('an')) verlaufZu(); else if (blick.offen) blickZu(); else aufTippen({ target: B });
  });
  // N31: ein mit der Maus geklickter Knopf behielt den Fokus, die Leertaste löste ihn danach noch einmal aus (Vollbild ging wieder aus, ⏪ sprang weiter zurück)
  document.addEventListener('click', e => { const b = e.detail && e.target.closest && e.target.closest('button'); if (b) b.blur(); }, true);

  // ---------------- Handy-Knopf (V8.4): selbst aufs Handy schauen, das Bild bleibt ----------------
  // Zählt, wie oft man von sich aus nachschaut und wie oft nichts Neues da war (Bilanz am Ende).
  const blick = { offen: false, zahl: 0, leer: 0, neu: 0 };
  let bzzzMs = 0;   // V8.9: Zeitpunkt des letzten Vibrierens (erste Nachricht danach ist sofort da)
  const blickKnopf = $('#handyknopf');
  function blickMoeglich() {
    // V8.5: nur, wenn das Handy griffbereit ist (Skript setzt `handyweit`, wenn es weg/aus ist)
    return !V.handyweit && !Rahmen.sichtbar && !Handy.offen && rueckPos < 0 && !wahlEl.querySelector('button')
      && !B.classList.contains('traum') && aktBild && aktBild.code !== 'film'
      && !$('#schwarz').classList.contains('an') && !$('#karte').classList.contains('an');
  }
  function blickAuf(gedreht) {   // gedreht = PROBE hochkant: durch Hochdrehen geöffnet, zählt nicht als Unruhe-Blick
    // V8.9: „Unruhe-Blick“ = Knopf ist grau (keine rote Zahl), bevor etwas als gelesen markiert wird
    const unruhe = Handy.zahl() === 0;
    ganzDa(false); blick.offen = true; Daneben.auf(); Zugleich.griff(V); blick.zahl++; blick.neu = 0; V.knopf = (V.knopf || 0) + 1;   // V9.1 (E2)
    // Nur Unruhe-Blicke zählen (Bilanz „obwohl nichts Neues da war“ + Handy-Punkte): jeder zweite = 1 Punkt (höchstens 3).
    // Blicke bei roter Zahl geben nie einen Punkt (Elhai 2016: problematische, nicht häufige Nutzung).
    if (unruhe && !gedreht) { blick.leer++; if (blick.leer % 2 === 0 && blick.leer <= 6) V.punkte = (V.punkte || 0) + 1; }
    blickSeit = Date.now(); Ton.spiele('display_klick'); halt(true);   // V8.8 (G29): während des Blicks läuft nichts weiter
    haendeTausch('sperr'); Handy.sperr(); Handy.sperrUngelesen(); Handy.zuletzt(Probe.an('zuletzt') && blickEnde !== null ? Math.max(0, V.uhr - blickEnde) : null);   // PROBE zuletzt
    if (aktBild && aktBild.stimmung === 'pruefung' && aktBild.code !== 'N25V') Handy.aus();   // Prüfung: Handy ist aus (V8.8 G39: im Flur noch an)
  }
  // V9.3 (Patrick 27.11., Frage 29): Zeit verschwindet am Handy – jeder Blick +2 Min., wer lange drauf bleibt, verliert mehr (+1 je 20 s)
  let blickSeit = 0, blickPlus = 0, blickEnde = null;   // blickEnde: Spielzeit, zu der das Handy zuletzt offen war
  function blickZeit() { const sek = (Date.now() - blickSeit) / 1000; const n = 2 + Math.min(8, Math.floor(Math.max(0, sek - 10) / 20)); V.uhr += n; blickPlus += n; zeigeUhr(); }
  function blickZu(still) { if (!blick.offen) return; blick.offen = false; Daneben.zu(); Handy.zuletzt(null); blickZeit(); blickEnde = V.uhr; Handy.meldungenGelesen(); if (rueckPos < 0) halt(false); Handy.lesenZu(); Handy.zu(); haendeTausch('zu'); if (!still) Ton.spiele('display_klick', { vol: .5 }); }
  ['pointerdown', 'pointerup', 'touchend', 'mousedown'].forEach(t => blickKnopf.addEventListener(t, e => e.stopPropagation()));
  blickKnopf.addEventListener('click', e => { e.stopPropagation(); if (blick.offen) blickZu(); else if (blickMoeglich()) blickAuf(); });
  // Solange man selbst nachschaut: Tippen aufs Handy blättert zu den Chats, Tippen daneben legt es weg (die Story läuft nicht weiter)
  B.addEventListener('pointerdown', e => {
    if (!blick.offen || e.target.closest('#handyknopf,#hochweg,#hochkantknopf')) return;
    e.stopPropagation(); e.preventDefault();
    if (e.target.closest('#handy') && !(aktBild && aktBild.stimmung === 'pruefung' && aktBild.code !== 'N25V')) {
      // V8.9 (Patrick 24.11.): Sperrbildschirm – wischen = Meldungen durchscrollen, Tippen auf einen Chat = lesen, sonst = WhatsApp
      if (Handy.app === 'sperr') { blickDruck = { y: e.clientY, y0: e.clientY, ziel: e.target, zug: false }; return; }
      // V8.6: in der Liste einen Chat antippen = nur lesen; im Chat „←“ = zurück zur Liste
      if (Handy.app === 'liste') { const z = e.target.closest('.l-zeile'); if (z) { Handy.lesen(z.dataset.n); Ton.spiele('tipp', { vol: .5 }); } return; }
      if (Handy.fotoOffen) { Handy.fotoGrossZu(); return; }
      if (Handy.app === 'chat' && Handy.chatTipp(e.target)) return;   // PROBE sprachi, reaktion
      if (Handy.app === 'chat' && e.target.closest('.mfoto')) { Handy.fotoGross(e.target.closest('.mfoto')); Ton.spiele('tipp', { vol: .5 }); return; }
      // Philip 29.11.: Story-Ring oben antippen = Story; in der Story rechts tippen = weiter, links = zurück
      if (Handy.app === 'feed') { const rg = e.target.closest('.ig-st[data-n]'); if (rg) { Handy.storySelbst(rg.dataset.n); Ton.spiele('tipp', { vol: .5 }); return; } }
      if (Handy.app === 'story') { const r = $('#handy').getBoundingClientRect(); Handy.storyBlaettern(e.clientX > r.left + r.width * .35); Ton.spiele('tipp', { vol: .4 }); return; }
      if (Handy.app === 'feed') { feedDruck = { y: e.clientY, y0: e.clientY, zug: false }; return; }
      if (Handy.app === 'chat') { if (e.target.closest('.c-kopf .zur')) { Handy.lesenZuListe(); Ton.spiele('tipp', { vol: .5 }); } return; }
      if (Handy.app === 'home') { const h = e.target.closest('.hm-app'); if (h) { const id = h.dataset.h; Ton.spiele('tipp', { vol: .5 }); if (id === 'whatsapp') Handy.liste(); else if (id === 'instagram') Handy.feed(true); else { h.classList.add('tipp'); setTimeout(() => h.classList.remove('tipp'), 160); } } return; }
      if (['feed', 'story', 'liste'].includes(Handy.app)) return;
    }
    blickZu();
  }, true);
  B.addEventListener('click', e => { if (blick.offen && !e.target.closest('#handyknopf,#hochweg,#hochkantknopf')) { e.stopPropagation(); e.preventDefault(); } }, true);
  // Philip 29.11. nachts: beim Jonas-Anruf auch die grünen/roten Knöpfe im Handy antippbar (lösen „Rangehen.“/„Ablehnen.“ aus)
  document.addEventListener('click', ev => {
    const k = ev.target && ev.target.closest && ev.target.closest('.a-gruen, .a-rot'); if (!k) return;
    const wort = k.classList.contains('a-gruen') ? Sprache.wort('Rangehen') : Sprache.wort('Ablehnen');
    const b = [...document.querySelectorAll('#wahl button')].find(x => x.textContent.includes(wort));
    if (b) { ev.stopPropagation(); ev.preventDefault(); b.click(); }
  }, true);
  let blickDruck = null;
  B.addEventListener('pointermove', e => { const d = feedDruck; if (!d) return; e.stopPropagation(); const dy = e.clientY - d.y; d.y = e.clientY; if (Math.abs(e.clientY - d.y0) > 8) d.zug = true; if (d.zug) Handy.feedZiehen(dy); }, true);
  B.addEventListener('pointerup', e => { const d = feedDruck; feedDruck = null; if (!d) return; e.stopPropagation(); if (!d.zug && d.weiter) aufTippen({ target: B, type: 'tipp' }); }, true);
  B.addEventListener('pointercancel', () => { feedDruck = null; }, true);
  B.addEventListener('wheel', e => { if (Handy.offen && Handy.app === 'feed' && e.target.closest('#handy')) { e.preventDefault(); Handy.feedZiehen(-e.deltaY); } }, { passive: false });
  B.addEventListener('pointermove', e => { const d = blickDruck; if (!d || !blick.offen) return; e.stopPropagation(); const dy = e.clientY - d.y; d.y = e.clientY; if (Math.abs(e.clientY - d.y0) > 10) d.zug = true; if (d.zug) Handy.sperrScroll(-dy); }, true);
  B.addEventListener('pointerup', e => {
    const d = blickDruck; blickDruck = null; if (!d || !blick.offen) return; e.stopPropagation(); if (d.zug) return;
    const nk = (d.ziel && d.ziel.closest && d.ziel.closest('.nk')) || document.elementsFromPoint(e.clientX, e.clientY).map(x => x.closest && x.closest('.nk')).find(Boolean);   // Patrick 27.11.: auch wenn etwas Unsichtbares darüber liegt
    const n = nk && Handy.chatVonKarte(nk);
    if (aktBild && aktBild.stimmung === 'pruefung') { if (nk) { nk.classList.remove('stups'); void nk.offsetWidth; nk.classList.add('stups'); } return; }   // vor der Prüfung: nur Sperrbildschirm
    const ig = nk && !n && Handy.instaVonKarte(nk);
    if (n) { Handy.lesen(n); Ton.spiele('tipp', { vol: .5 }); } else if (ig) { Handy.selbstInsta(ig); Ton.spiele('tipp', { vol: .5 }); } else if (nk) { nk.classList.remove('stups'); void nk.offsetWidth; nk.classList.add('stups'); } else { Handy.home(); Ton.spiele('display_klick'); }   // Patrick 27.11.: Insta-Meldung → Story/Feed, sonst Homescreen
  }, true);
  // V8.5: auffälliger; beim allerersten Erscheinen pulsiert er kurz
  let blickErstmals = true, blickZahl = -1;
  setInterval(() => {
    const an = blick.offen || blickMoeglich();
    blickKnopf.classList.toggle('aus', !an); Hochkant.moeglich(an);
    // V8.9: Zahl = ungelesene Nachrichten + Meldungen; 0 = grau und still, mehr als vorher = kurz pulsieren
    const z = Handy.zahl(); const ze = blickKnopf.querySelector('.zahl');
    if (z !== blickZahl) { ze.textContent = z > 99 ? '99+' : z || ''; blickKnopf.classList.toggle('leer', !z); if (z > blickZahl && !blick.offen) { blickKnopf.classList.remove('puls'); void blickKnopf.offsetWidth; blickKnopf.classList.add('puls'); setTimeout(() => blickKnopf.classList.remove('puls'), 4200); } blickZahl = z; }
    if (an && blickErstmals) { blickErstmals = false; blickKnopf.classList.add('puls'); setTimeout(() => blickKnopf.classList.remove('puls'), 4200); }
  }, 250);

  // ---------------- Text ----------------
  function zeigeTextbox(an) { textbox.classList.toggle('an', an); if (!an) { nameEl.classList.remove('an'); } }
  let lynnHand = 0, lynnHaende = -1, lynnZuh = -1;
  const LYNN_POSEN = ['N14', 'N14r', 'N14m', 'N14h', 'N14rz', 'N14t', 'N14s', 'N14k', 'N14gr', 'N14hh'];
  const LYNN_HAENDE = ['N14r', 'N14h', 'N14rz'];
  let gesteGeskriptet = false;
  async function lynnGeste(ins) {
    if (gesteGeskriptet) { gesteGeskriptet = false; return; }
    // kurze Einwürfe („Zu laut?“): auf der aktuellen Pose bleiben, wenn sie schon ein Lynn-Sprech-Overlay hat
    if (ins.sprecher === 'Lynn' && aktBild && typeof VARIANTEN !== 'undefined' && VARIANTEN[aktBild.code] && VARIANTEN[aktBild.code].spricht && VARIANTEN[aktBild.code].spricht.Lynn
      && ersetze(ins.text).replace(/\{\w+\}/g, '').length < 18) return;
    // Philip 28.11.: Demo-Varianten, wie lebendig Lynn auf dem Balkon wirkt (V.lynnStil): A = wie V5, B = Mimik beim Zuhören,
    // C = B + Kamera fährt langsam an ihr Gesicht, wenn sie redet, D = C + jede dritte Zeile ein Schnitt in die Nahaufnahme
    const stil = V.lynnStil || 'B';   // Philip 28.11.: B = Bildfolge wie C, aber ohne Ranzoomen und ohne Nahaufnahme
    const posen = stil === 'A' ? LYNN_POSEN : LYNN_POSEN.concat(stil === 'D' ? ['N14ru', 'N14c'] : ['N14ru']);
    if (!aktBild || !posen.includes(aktBild.code) || Handy.offen) return;
    // V8.2: seltener und langsamer wechseln (nur jede dritte Lynn-Zeile mit Händen, weiche Überblendung)
    // V8.5: Zwischenposen aus Gemini: N14m (redet, ohne Hände), Hände wechseln zwischen N14r, N14h, N14rz
    // V8.8 (A3): mehr Gesichter (N14t, N14s, N14k) – Lynn wechselt flüssiger, Hände nur jede dritte Zeile
    let ziel = 'N14';
    // ⚑5/⚑6/⚑7 (Philip 28.11.): nur noch Posen mit geschlossenem Mund + Mund-Overlay, der beim Reden auf- und zugeht
    // (N14m/N14t/N14r hatten den Mund dauernd offen, N14rz sah anders aus)
    const FOLGE = ['N14', 'N14s', 'H', 'N14k', 'N14', 'N14s', 'H'];
    if (ins.sprecher === 'Lynn') { lynnHand = (lynnHand + 1) % FOLGE.length; ziel = FOLGE[lynnHand]; if (ziel === 'H') { lynnHaende = (lynnHaende + 1) % 3; ziel = 'N14h'; } }
    else if (aktBild.code === 'N14s' || aktBild.code === 'N14k' || aktBild.code === 'N14gr') ziel = aktBild.code;   // nach dem Zuhören bleibt der Blick kurz
    if (stil !== 'A' && ins.sprecher !== 'Lynn') { const ZUH = ['N14s', 'N14gr', 'N14ru', 'N14k', 'N14']; lynnZuh = (lynnZuh + 1) % ZUH.length; ziel = ZUH[lynnZuh]; }
    const nah = stil === 'D' && ins.sprecher === 'Lynn' && lynnHand % 3 === 1;
    if (nah) ziel = 'N14c';
    if (BILDER[ziel] && !BILDER[ziel].datei) ziel = 'N14';
    // V9.2 (Patrick 26.11.): Hände nicht plötzlich oben/unten – kurz das Zwischenbild „Hände halb oben“
    if (ziel !== aktBild.code && !schnell && BILDER.N14hh && LYNN_HAENDE.includes(ziel) !== LYNN_HAENDE.includes(aktBild.code) && aktBild.code !== 'N14hh') await zeigeBild('N14hh', 'pose');
    if (ziel !== aktBild.code) await zeigeBild(ziel, nah || aktBild.code === 'N14c' ? 'schnitt' : 'geste');
    if ((stil === 'C' || stil === 'D') && !schnell) { kamera.style.transformOrigin = '63% 30%'; kamera.style.transition = 'transform 3.5s ease-in-out'; kamera.style.transform = ins.sprecher === 'Lynn' ? 'scale(1.07)' : 'scale(1)'; }
  }
  // PROBE chatlog: zu jeder Zeile Uhrzeit (nur wenn sie zu sehen ist) und Bild, dazu die Entscheidungen (w = alle Antworten, i = genommen, -1 = getippt und gelöscht)
  function merke(z) { if (V.uhr_zeigen) z.u = V.uhr; if (aktBild && aktBild.datei) z.b = aktBild.code; verlauf.push(z); while (verlauf.length > Chatlog.max()) verlauf.shift(); }
  function amHandy(n, t) { if (Handy.fremd()) return; if (n === 'paul.b') { n = 'Paul'; t = t.replace(/^↪ Story: \S+ ⏎ /, ''); }   // PROBE neid
    merke(n ? { n, t, h: 1 } : { w: [t], i: -1 }); }   // was er am Handy liest und schreibt, kommt nur im Chat-Verlauf vor (h); getippt und gelöscht wie eine nicht genommene Antwort
  function naechsterSprecher() { for (let i = pc, n = 0; i < prog.length && n < 14; i++, n++) { const p = prog[i]; if (p.t === 'text') { if (i > pc) return p.sprecher || ''; } else if (p.t !== 'cmd') return ''; } return ''; }
  let textZahl = 0;
  let textSofort = false;
  async function text(ins) {
    const g = gen; textZahl++;
    if (flug) { await flugText(ins); pruef(g); }
    if (!flug) spurText(ins);
    if (partyAn) partyWechsel();
    await lynnGeste(ins);
    let roh = ersetze(ins.text);
    const teile = []; roh.replace(/\{(\w+)\}|([\s\S])/gu, (a, cue, ch) => { teile.push(cue ? { cue } : { ch }); return ''; });
    const voll = teile.filter(t => t.ch).map(t => t.ch).join('');
    textEl.className = ins.stil || ''; if (ins.schrei) textEl.classList.add('schrei');
    textbox.classList.toggle('schwarzmodus', $('#schwarz').classList.contains('an') && !Handy.offen);
    if (ins.sprecher) { nameEl.textContent = ins.sprecher; nameEl.style.background = SPRECHERFARBE[ins.sprecher] || '#2d3550'; nameEl.classList.add('an'); } else nameEl.classList.remove('an');
    zeigeTextbox(true); textEl.textContent = '';
    merke({ n: ins.sprecher, t: voll, g: !!ins.stil }); PR('text', (ins.sprecher ? ins.sprecher + ': ' : ins.stil ? '~ ' : '') + voll);
    rueck.push({ ins, voll, bild: aktBild && aktBild.code !== 'film' ? (aktBild.ersatzFuer || aktBild.code) : null, gesicht: gesichtFest, schwarz: $('#schwarz').classList.contains('an'), handy: B.classList.contains('handyoffen'), uhr: $('#uhr').textContent });
    if (flug) { flug.text = { ins, voll }; await tipp(); return; }
    Atem.redet(ins.sprecher || null);   // PROBE atem
    ganzDa(true);
    tippt = true; ueberspringen = Lesen.sofort(); if (textSofort) { ueberspringen = true; textSofort = false; } let s = '';   // PROBE lesen: Text sofort
    const vtIdx = ins.vertipp ? voll.indexOf(ins.vertipp) : -1; let vtFertig = false, zeichenNr = 0;
    const vSp = aktBild && typeof VARIANTEN !== 'undefined' && VARIANTEN[aktBild.code] && VARIANTEN[aktBild.code].spricht;
    const spEl = vSp && ins.sprecher && vSp[ins.sprecher] && !gesichtFest ? ovEl(vSp[ins.sprecher]) : null;
    // ⚑7 (Philip 28.11.): Mund geht beim Reden auf und zu statt nur offen zu bleiben; an Satzzeichen/Pausen zu
    let mundT = 0, letzteSilbe = 0;
    const spiel = vtIdx < 0 && !schnell ? Bewegung.satz(textEl, voll, ins.stil === 'gedanke') : null;   // PROBE textspiel
    const klappe = spEl && (!KLAPPMUND || KLAPPMUND.includes(ins.sprecher)) && !schnell ? setInterval(() => {
      if (!spEl.isConnected) { clearInterval(klappe); return; }
      if (!tippt || ueberspringen) return;
      const jetzt = performance.now();
      // Philip 28.11. 23 Uhr: kein Auf-zu-Klappen mehr (wirkte „aufgerissen“) – wie bei Mia offen, solange sie redet,
      // nur in Sprechpausen (Komma, Punkt, …) weich zu
      spEl.classList.toggle('spricht', jetzt - letzteSilbe <= 380);
    }, 30) : 0;
    if (klappe) spEl.classList.add('klapp'); else if (spEl) spEl.classList.add('spricht');
    for (let i = 0; i < teile.length; i++) {
      const t = teile[i];
      // V8.9 (Patrick 24.11.): {schreib} = Stift kratzt, bis der Haken kommt – Schreiben und „Check“ überlappen nicht
      if (t.cue) { if (t.cue === 'haken') Ton.stoppe('PR3_stift', .05); if (!ueberspringen) { if (t.cue === 'schreib') Ton.spiele('PR3_stift', { merke: true, vol: .8 }); else Ton.spiele(t.cue); } continue; }
      s += t.ch; zeichenNr++;
      if (vtIdx >= 0 && !vtFertig && zeichenNr === vtIdx + ins.vertipp.length) {
        // V8.8 (K): er tippt den Namen, merkt es nach ~0,6 s, löscht „ynn“ und schreibt normal weiter
        vtFertig = true;
        if (!ueberspringen && !schnell) { textEl.textContent = s; await warte(.6); for (let k = ins.vertipp.length; k > 0; k--) { s = s.slice(0, -1); textEl.textContent = s; Ton.spiele('tipp', { rate: .8, vol: .45 }); await warte(.11); } await warte(.25); }
        else { s = s.slice(0, -ins.vertipp.length); if (schnell) vz += .9 + ins.vertipp.length * .11; }
        continue;
      }
      if (!ueberspringen) { if (spiel) spiel.zeige(zeichenNr); else textEl.textContent = s; const ch = t.ch; const nx = teile[i + 1] && teile[i + 1].ch;
        if (klappe && /\p{L}/u.test(ch)) letzteSilbe = performance.now();
        let d = 40; if (ch === '…') d = 460; else if (/\p{L}/u.test(ch) && ch === s.slice(-2, -1)) d = 200; else if ('.?!'.includes(ch) && nx !== '“' && nx !== '.') d = 300; else if (ch === ',' || ch === '–') d = 160; else if (ch === '“' && '.?!'.includes(s.slice(-2, -1))) d = 250;
        vz += d / 1000; d *= Lesen.faktor(); if (schnell) d = 2; await new Promise(r => setTimeout(r, d)); await pause(); pruef(g); }
    }
    const endText = vtIdx >= 0 ? voll.slice(0, vtIdx) + voll.slice(vtIdx + ins.vertipp.length) : voll;
    if (spiel) spiel.alles(); else textEl.textContent = endText; tippt = false; Atem.redet(null);
    if (vtIdx >= 0) { const r = rueck[rueck.length - 1]; if (r) r.voll = endText; verlauf[verlauf.length - 1].t = endText; }
    if (klappe) { clearInterval(klappe); setTimeout(() => spEl.classList.remove('klapp'), 600); }
    if (spEl) setTimeout(() => { spEl.classList.add('kurz'); spEl.classList.remove('spricht'); setTimeout(() => spEl.classList.remove('kurz'), 300); }, 220);
    if (ins.sperre && schnell) vz += ins.sperre;
    if (ins.sperre && !schnell) { sperreEl.classList.add('an'); const i = sperreEl.querySelector('i'); i.style.transition = 'none'; i.style.width = '0'; void i.offsetWidth; i.style.transition = `width ${ins.sperre}s linear`; i.style.width = '100%'; await warte(ins.sperre); sperreEl.classList.remove('an'); }
    if (ins.auto) { await warte(.35); return; }
    vz += 1.0; await tippOder(Lesen.lesezeit(voll));
  }
  function gedankeKurz(t) { textEl.className = 'gedanke'; textEl.textContent = t; nameEl.classList.remove('an'); zeigeTextbox(true); }
  const SPRECHERFARBE = { Jonas: '#b5652a', Lena: '#b03f6e', Tim: '#1f857e', Mia: '#7a4fb8', Lynn: '#46557a', Ich: '#3a4250', Ben: '#3b6aa8', Mama: '#8f7745', Paul: '#5e8f2e', Sophie: '#2a8a96', Senner: '#5a5a66', Mara: '#b0567e' };
  const KLAPPMUND = null;   // ⚑7: bei wem der Mund in Sprechpausen zugeht; null = bei allen (Philip 29.11.: Jonas und allgemein)

  // ---------------- Wahl ----------------
  let wahlFrist = null;   // PROBE zuspaet: { sek, ziel } – so lange steht die nächste Wahl da
  function knoepfe(liste, gr, alt) {
    wahlEl.classList.toggle('schonneu', !!(alt && alt.length && !schonGesagt)); if (alt && alt.length) { wahlEl.dataset.schon = Sprache.wort('Das hattest du schon.'); schonGesagt = true; }
    wahlEl.innerHTML = ''; const g = gen, frist = !schnell && wahlFrist; wahlFrist = null; wahlEl.classList.remove('vergeht');
    if (flug) return flugWahl(liste, gr, alt);
    // N48 (26.12.): Wer den Text schnell weitertippt, traf mit demselben Tipp schon die Antwort, die gerade erst erschien (gemessen: 89 und 208 ms danach). Zählt erst nach 0,6 s;
    // tippt jemand einfach weiter im Takt, erst nach einer kurzen Pause, spätestens nach 1,5 s. Tastatur (detail 0) nicht betroffen
    const ab = performance.now(); let davor = ab; const zuFrueh = ev => { if (!ev.detail) return false; const j = performance.now(), x = j - ab < 600 || j - ab < 1500 && j - davor < 520; davor = j; return x; };
    return new Promise(res => {
      if (frist) { wahlEl.style.setProperty('--frist', frist.sek + 's'); wahlEl.classList.add('vergeht'); let vorbei = false; spielWarte(frist.sek * 1000).then(() => { if (vorbei || g !== gen || !wahlEl.firstChild) return; Bewegung.zerfall([...wahlEl.children], null, true); wahlEl.innerHTML = ''; r1({ label: '(gezögert)', ziel: frist.ziel }); }); const r1 = o => { vorbei = true; wahlEl.classList.remove('vergeht'); r0(o); }, r0 = res; res = r1; }
      liste.forEach((o, i) => {
        const b = document.createElement('button'); b.textContent = Probe.wort(o.label); b.style.animationDelay = (i * .07) + 's'; if (gr && gr.os.includes(o)) { b.classList.add('mehr'); b.style.setProperty('--mehr', gr.s); }
        if (alt && alt.includes(o)) { b.classList.add('schon'); b.setAttribute('aria-description', Sprache.wort('Das hattest du schon.')); }
        b.onclick = ev => { ev.stopPropagation(); if (g !== gen || zuFrueh(ev)) return; if (o.ziel === '!wackeln') { b.classList.remove('wackelt'); void b.offsetWidth; b.classList.add('wackelt'); Ton.spiele('klick'); return; } if (!schnell && !b.classList.contains('geht')) Bewegung.zerfall([...wahlEl.children], b); wahlEl.innerHTML = ''; res(o); };
        wahlEl.appendChild(b);
      });
      Gehen.wahl(liste, wahlEl);   // PROBE gehen
    }).then(o => { pruef(g); spurWahl(o); return o; });
  }
  // PROBE groesser: Die Antwort, die zum Handy führt, ist jedes Mal ein Stück größer als die andere (erst 5 %, am Ende 17 %). Am Schluss verrät es das Spiel (Rahmen.mehrZeigen).
  // Nur wo es wirklich ums Handy geht: nicht bei „Noch fünf Minuten.“ und nicht, wenn man mit zu Tim geht.
  // Nur bis zum ersten Verraten: Danach sind alle Antworten gleich groß.
  function groesser(opts) {
    if (S.verraten && !(V.mehr && V.mehr.vor)) return null;
    const os = Probe.an('groesser') && opts.some(x => !x.handy) ? opts.filter(x => x.handy && !/SCHLU|TIM$/.test(x.ziel)) : []; if (!os.length) return null;
    const m = V.mehr || { n: 0, ja: 0 }; return { os, m, s: +(1.05 + .02 * Math.min(m.n, 6)).toFixed(2) };
  }
  async function wahl(ins) {
    const opts = ins.opts.filter(o => flug || !o.wenn || wert(o.wenn));
    if (!opts.length) { pc++; return; }
    const gr = groesser(opts);
    // PROBE schon: diese Antwort gab es in einem früheren Durchgang → zwei blaue Haken wie bei einer gelesenen Nachricht. Bei der ersten steht dabei, was sie heißen.
    const alt = Probe.an('schon') ? opts.filter(o => entschVor[ins.id + ':' + o.idx] || (V.vorSchon || '').includes(o.idx)) : [];
    while (true) {
      weiterEl.classList.remove('an');
      const o = await knoepfe(opts, gr, alt);
      rueck = []; rueckZu(); PR('wahl', o.label + (opts.length > 1 ? '  [von: ' + opts.map(x => x.label).join(' / ') + ']' : ''));
      S.entsch[ins.id + ':' + o.idx] = 1; speichere(S);
      if (o.tipp) {
        const ok = await tippWahl(o);
        if (!ok) { merke({ w: [o.text || o.label], i: -1 }); continue; }
      }
      if (o.handy) V.punkte = (V.punkte || 0) + 1;
      if (gr) V.mehr = Object.assign({}, gr.m, { n: gr.m.n + 1, ja: gr.m.ja + (gr.os.includes(o) ? 1 : 0) }, gr.os.length === 1 || !gr.m.t ? { t: opts.map(x => x.text || x.label), i: gr.os.map(x => opts.indexOf(x)), s: gr.s } : null);   // am Ende steht die letzte Frage mit genau einer Handy-Antwort da
      merke({ w: opts.map(x => x.text || x.label), i: opts.indexOf(o) });
      springe(o.ziel); return;
    }
  }
  async function tippWahl(o) {
    const txt = o.text || o.label;
    if (o.chat) await Handy.chat(o.chat); else if (!Handy.offen || Handy.app !== 'chat') await Handy.chat('Jonas');
    zeigeTextbox(false);
    await Handy.tippe(txt); pruef(gen);
    gedankeKurz(TEXTE.senden_frage || 'Senden?');
    const r = await knoepfe([{ label: 'Senden.', s: 1 }, { label: 'Löschen.', s: 0 }]);
    if (r.s) { zeigeTextbox(false); await Handy.sende(); await warte(.6); return true; }
    await Handy.loesche(); gedankeKurz(TEXTE.senden_nein || '… oder doch nicht.'); abzeichen('Senden?');
    await warte(1.4); zeigeTextbox(false); return false;
  }

  // ---------------- Bilder ----------------
  function eintrag(code) {
    const e = BILDER[code] || { datei: '', text: '(nicht in der Liste)', stimmung: 'nacht' };
    if (!e.datei && e.ersatz && BILDER[e.ersatz]) return Object.assign({}, BILDER[e.ersatz], { filter: e.filter, code: e.ersatz, ersatzFuer: code });
    return Object.assign({ code }, e, e.datei ? { datei: Probe.datei(code, e.datei) } : null);   // PROBE regen: Sonntagsbilder mit Regen
  }
  function phHTML(code, e, klein) {
    const st = e.stimmung || 'nacht';
    const muster = st === 'balkon' ? `<div class="muster" style="background-image:radial-gradient(circle,rgba(255,215,140,.9) 0 3px,transparent 4px);background-size:90px 70px;background-position:0 75%;-webkit-mask-image:linear-gradient(transparent 55%,#000 70%,transparent 85%)"></div>` :
      st === 'party' ? `<div class="muster" style="background:radial-gradient(circle at 20% 30%,rgba(255,80,200,.5),transparent 25%),radial-gradient(circle at 75% 60%,rgba(60,160,255,.45),transparent 25%)"></div>` :
        st === 'strasse' ? `<div class="muster" style="background:radial-gradient(circle at 30% 45%,rgba(255,200,120,.4),transparent 8%),radial-gradient(circle at 72% 40%,rgba(255,200,120,.35),transparent 7%)"></div>` : '';
    return `<div class="ph st-${st}">${muster}<div class="lab"><b>${code}</b>${klein ? '' : '– '}${e.text || ''}</div></div>`;
  }
  function bildHTML(code, klein) {
    const e = eintrag(code);
    // V8.5: im Handy (klein) die Handyfoto-Fassung (dunkler, Körnung), wenn es eine gibt
    // V8.6: optional eigener Bildausschnitt im Handy (z. B. MIA_SELFIE: Mias Gesicht ganz drin)
    if (e.datei) return `<img src="${klein && e.imHandy ? e.imHandy : e.datei}" alt="" class="${e.filter ? 'f-' + e.filter : ''}"${klein && e.posHandy ? ` style="object-position:${e.posHandy}"` : ''} draggable="false">`;
    return phHTML(code, e, klein);
  }
  // Bilder vorladen: nie halb aufgebaut zeigen
  const VORRAT = {};
  const HALTEN = [];   // die letzten Bilder festhalten: sonst wirft der Browser sie sofort wieder weg und fragt beim Einsetzen noch einmal beim Server nach
  function lade(datei, eilt) {
    if (!datei) return Promise.resolve();
    if (!VORRAT[datei]) { const im = new Image(); im.decoding = 'async'; if (eilt) { im.fetchPriority = 'high'; HALTEN.push(im); if (HALTEN.length > 12) HALTEN.shift(); } im.src = datei; VORRAT[datei] = (im.decode ? im.decode() : new Promise(r => { im.onload = r; im.onerror = r; })).catch(() => { }); }
    return VORRAT[datei];
  }
  // Ladestand für den Vorspann (Hinweis- und Ladebildschirm): fertig/gesamt gewichtet, eilig = ohne Bremse
  const LADEN = { gesamt: 1, fertig: 0, ende: false, eilig: true, warten: [] };
  function vorladenAlle() {
    // in Spielreihenfolge: die Bilder, die als Erstes kommen, zuerst
    const reihe = []; prog.forEach(p => { if (p.t === 'cmd' && p.name === 'bild') { const c = p.arg.split(/\s+/)[0]; const e = eintrag(c); if (e.datei && !reihe.includes(e.datei)) reihe.push(e.datei); if (e.blinzeln && BILDER[e.blinzeln]) reihe.push(BILDER[e.blinzeln].datei); } }); if (typeof ZWISCHEN !== 'undefined') Object.values(ZWISCHEN).forEach(c => { if (BILDER[c] && !reihe.includes(BILDER[c].datei)) reihe.push(BILDER[c].datei); });
    // V8.8 (G52): nur Bilder, die das Skript irgendwo nennt (auch im Handy), nicht die ganze Liste
    const roh = document.getElementById('story').textContent.replace(/^\s*#.*$/gm, '');   // 24.12.: ohne Kommentare – fünf Bilder (0,8 MB) wurden nur geladen, weil ein Kommentar sie nennt
    Object.keys(BILDER).forEach(k => { const e = eintrag(k); if (e.datei && !reihe.includes(e.datei) && new RegExp('(^|[\\s|])' + k + '($|[\\s|])', 'm').test(roh)) reihe.push(e.datei); });
    // V8.9: Gesichts-Overlays (blinzeln, sprechen, Mimik) mitladen – sonst poppen sie erst nach dem Bild auf
    if (typeof OVERLAYS !== 'undefined') Object.keys(OVERLAYS).forEach(k => { const d = 'img/' + k + '.webp'; if (!reihe.includes(d)) reihe.push(d); });
    ['MD1', 'MD2', 'MD3', 'MD4', 'MM01', 'MM02', 'MM03', 'MM04', 'MM05', 'MM06', 'MM07', 'MM08', 'MM09', 'MK1', 'MK2', 'MK3'].forEach(c => { const d = BILDER[c] && BILDER[c].datei; if (d && !reihe.includes(d)) reihe.push(d); });   // V9.3e: Mia-Montage
    // 30.11.: Töne und Videos auch holen (nur in den Browser-Zwischenspeicher, nichts dekodieren), damit der Ladebildschirm „alles“ meint.
    // Gewicht fürs Fortschrittsbalken: Bild 1, Ton/Video 5 (grob nach Dateigröße)
    const aufg = reihe.map(d => ({ d, w: 1 })), schon = new Set(reihe);
    const dazu = d => { if (d && !schon.has(d)) { schon.add(d); aufg.push({ d, w: 5 }); } };
    if (typeof TOENE !== 'undefined') Object.keys(TOENE).forEach(k => { const e = TOENE[k]; dazu(Probe.ton(typeof e === 'string' ? e : e && e.datei || '')); });   // PROBE leicht: dieselbe Datei wie audio.js, sonst lädt sie doppelt
    (roh + JSON.stringify(BILDER)).replace(/vid\/[\w.\-]+\.mp4/g, v => { dazu(v); return v; });
    LADEN.gesamt = aufg.reduce((a, x) => a + x.w, 0); LADEN.fertig = 0; LADEN.ende = false;
    // PROBE schnellstart: erst alles, was bis zum Anfang von Kapitel 2 vorkommt; darauf wartet der Ladebildschirm, der Rest kommt beim Spielen (vorausschau, dringend)
    LADEN.erste = null; if (Probe.an('schnellstart')) { const e = ersteDateien(); aufg.sort((a, b) => e.has(b.d) - e.has(a.d)); const da = aufg.filter(x => e.has(x.d)); LADEN.erste = new Set(da.map(x => x.d)); LADEN.ersteGesamt = da.reduce((a, x) => a + x.w, 0); LADEN.ersteFertig = 0; }
    aufg.forEach(x => OFFEN.set(x.d, x.w)); nachladen();
  }
  // PROBE schnellstart: Bilder, Gesichter und Töne vom Prolog bis zur ersten Etappe zu Hause (beide Wege), dazu die Töne, die das Handy selbst macht
  function ersteDateien() {
    const e = new Set(), bis = Math.max(labels.L2 || 0, labels.S2 || 0), ton = k => { const t = typeof TOENE !== 'undefined' && TOENE[k], d = Probe.ton(typeof t === 'string' ? t : t && t.datei || ''); if (d) e.add(d); };
    for (let i = 0; i < bis; i++) { const p = prog[i]; if (p.t !== 'cmd') continue; p.arg.split(/[\s|]+/).forEach(c => { if (BILDER[c]) { const b = eintrag(c); [b.datei, b.imHandy, b.blinzeln && eintrag(b.blinzeln).datei].forEach(d => d && e.add(d)); ovDateien(c).forEach(d => e.add(d)); } else ton(c); }); }
    ['Outro', 'bzzz', 'tipplauf', 'tipp', 'senden', 'empfangen', 'nachricht', 'display_klick', 'klick', 'uhr', 'wind', 'raum_tag', 'tippen_laptop', 'gemurmel', 'flashback', 'anruf', 'M1_party'].forEach(ton);
    (BILDER.K12.fensterLichter || []).forEach(k => e.add('img/' + k + '.webp')); return e;
  }
  // 24.12.: Vorfahrt bei langsamem Netz. Gemessen mit 1,6 Mbit: Bilder kamen bis zu 12 s zu spät, weil sich das Vorladen (74 MB, auch alle Lieder)
  // die Leitung mit dem Bild teilte, das gerade gebraucht wurde. Jetzt
  //  1. hält das Vorladen an, solange ein Bild fehlt, das gerade gezeigt werden soll (dringend),
  //  2. kommt beim Vorladen zuerst dran, was von der aktuellen Stelle aus als Nächstes zu sehen sein kann (vorausschau).
  const OFFEN = new Map(), LAUFEND = new Map(), DA = new Set(); let vorn = [], vorfahrt = 0;
  // Sparmodus (30.11.: Handy, Tablet, Safari): nur in den Browser-Zwischenspeicher holen, nicht dekodieren – sonst stürzt Safari wegen Speicher ab
  const holeRoh = (d, signal) => fetch(d, { signal, priority: 'low' }).then(r => r.blob()).then(() => true, () => false);
  const holeVor = (d, signal) => (window.SPARMODUS || !/\.(webp|jpe?g|png)$/i.test(d)) ? holeRoh(d, signal) : lade(d).then(() => true);
  function nachladen() {
    if (!OFFEN.size && !LAUFEND.size) { if (!LADEN.ende) { LADEN.ende = true; LADEN.fertig = LADEN.gesamt; LADEN.warten.splice(0).forEach(f => f()); } return; }
    // v5: erste 28 Bilder (Start/Prolog/K1) zügig, Rest gedrosselt nachladen (solange der Vorspann offen ist: ungebremst)
    while (!vorfahrt && OFFEN.size && LAUFEND.size < (LADEN.eilig ? 6 : 4)) {
      const d = vorn.find(x => OFFEN.has(x)) || OFFEN.keys().next().value, w = OFFEN.get(d), ab = new AbortController(); OFFEN.delete(d); LAUFEND.set(d, ab);
      holeVor(d, ab.signal).then(ok => {
        LAUFEND.delete(d); if (ok) DA.add(d);
        if (!ok && ab.signal.aborted) OFFEN.set(d, w); else { LADEN.fertig += w; if (LADEN.erste && LADEN.erste.delete(d)) LADEN.ersteFertig += w; }   // für ein dringendes Bild unterbrochen → später nochmal
        setTimeout(nachladen, LADEN.eilig ? 0 : DA.size < 28 ? 15 : 70);
      });
    }
  }
  async function dringend(dateien) {
    const alle = Promise.all(dateien.map(d => lade(d, true))), fehlt = LADEN.ende ? [] : dateien.filter(d => !DA.has(d)); if (!fehlt.length) return alle;
    let t = setTimeout(() => { t = 0; vorfahrt++; LAUFEND.forEach((ab, d) => { if (!fehlt.includes(d)) ab.abort(); }); }, 250);
    await Promise.race([alle, new Promise(r => setTimeout(r, 20000))]); fehlt.forEach(d => DA.add(d));
    if (t) clearTimeout(t); else { vorfahrt--; nachladen(); }
  }
  const leitungFrei = async () => { while (vorfahrt) await new Promise(r => setTimeout(r, 80)); };   // Ton.vorladen wartet, bis kein Bild mehr fehlt
  const ovDateien = code => typeof OVERLAYS !== 'undefined' ? Object.keys(OVERLAYS).filter(k => OVERLAYS[k].basis === code).map(k => 'img/' + k + '.webp') : [];
  // die nächsten Bilder auf allen Wegen, die von hier aus möglich sind (Sprünge, Auswahlen, @wenn)
  function vorausschau(ab) {
    if (LADEN.ende) return; const bilder = new Set(), offen = [ab], schon = new Set();
    for (let n = 0; offen.length && bilder.size < 60 && n < 3000; n++) {
      const i = offen.shift(), p = prog[i]; if (!p || schon.has(i)) continue; schon.add(i);
      if (p.t === 'sprung') { offen.push(labels[p.ziel]); continue; }
      if (p.t === 'wahl') { p.opts.forEach(o => { if (labels[o.ziel] !== undefined) offen.push(labels[o.ziel]); }); continue; }
      if (p.t === 'sonst') { offen.push(p.ende + 1); continue; }
      if (p.t === 'wenn') offen.push((p.sonst !== undefined ? p.sonst : p.ende) + 1);
      if (p.t === 'cmd' && p.name === 'handy' && /^(feed|karussell)/.test(p.arg)) Handy.feedBilder().forEach(d => bilder.add(d));
      if (p.t === 'cmd') p.arg.split(/[\s|]+/).forEach(c => { if (BILDER[c]) { const e = eintrag(c); if (e.datei) { bilder.add(p.name !== 'bild' && e.imHandy || e.datei); if (p.name === 'bild') ovDateien(c).forEach(d => bilder.add(d)); } } else if (labels[c] !== undefined && p.name !== 'text') offen.push(labels[c]); });
      offen.push(i + 1);
    }
    vorn = [...bilder];
  }
  // 25.11. (Patrick): einzelne Birnen der Lichterkette leuchten kurz auf (alle 0,45–1,5 s eine, Stärke zufällig)
  (function birnenTakt() {
    setTimeout(birnenTakt, 450 + Math.random() * 1050);
    const boxen = [...document.querySelectorAll('.ebene.an .lichterbox')]; if (!boxen.length) return;
    const bs = boxen[boxen.length - 1].querySelectorAll('.p b'); if (!bs.length) return;
    const b = bs[Math.floor(Math.random() * bs.length)];
    b.style.setProperty('--st', (.6 + Math.random() * .4).toFixed(2)); b.classList.remove('auf'); void b.offsetWidth; b.classList.add('auf');
  })();
  let bildNr = 0;
  async function zeigeBild(code, modus = '', startGesicht = '') {
    // v5: identisches Bild direkt nacheinander nicht unnötig neu aufbauen
    const ausSchwarzPre = $('#schwarz').classList.contains('an');
    if (aktBild && aktBild.code === code && !ausSchwarzPre && !gesichtFest && !startGesicht && aktBild.modus !== 'dunkel'
      && (!modus || modus === 'gesicht' || modus === 'sanft' || modus === 'geste' || modus === 'pose')
      && !(aktBild.el && aktBild.el.style.filter)) return;
    // V9.3b: Zwischenbild bei Gesichtswechseln (z. B. Lächeln → Lachen), damit es nicht springt
    const zw = (modus === 'gesicht' || modus === 'sanft') && !schnell && aktBild && typeof ZWISCHEN !== 'undefined' && ZWISCHEN[aktBild.code + '>' + code];
    if (zw && BILDER[zw]) { await zeigeBild(zw, 'gesicht'); await warte(.32); }
    const e = eintrag(code); Album.merke(S, code); Zugleich.merke(V, code, e, szeneJetzt); Band.merke(V, code, e); if (e.stimmung !== 'balkon') ganzDa(false); aktCodeNeu = code; gesichtFest = startGesicht || null; const nr = ++bildNr;
    if (flug) {   // PROBE spielstand: nur merken; das letzte Bild baut landen() richtig auf
      $('#schwarz').classList.remove('an', 'langsam'); if (!/^(gesicht|sanft|pool|pose|geste)$/.test(modus)) { zeigeTextbox(false); kamera.classList.remove('zoomrein', 'kurz'); kamera.style.transform = ''; kamera.style.transformOrigin = ''; poolAktiv = null; }
      if (modus === 'traum') B.classList.add('traum'); aktBild = Object.assign({ code, modus }, e, { el: flug.ebene }); return;
    }
    if (e.datei) {   // V8.9: Bild und seine Gesichts-Overlays zusammen abwarten
      const ovs = ovDateien(code);
      if (e.fensterLichter) e.fensterLichter.forEach(k => ovs.push('img/' + k + '.webp'));
      await Promise.race([dringend([e.datei, ...ovs]), new Promise(r => setTimeout(r, 9000))]);   // Patrick 26.11.: am Handy kamen Bilder zu spät → schwarz; das alte Bild bleibt stehen, bis das neue da ist
    }
    if (nr !== bildNr) return;   // V8.8 (G63): inzwischen kam ein neueres Bild – dieses nicht mehr zeigen
    PR('bild', code + (modus ? ' ' + modus : ''));
    const ausSchwarz = $('#schwarz').classList.contains('an');   // Patrick 26.11.: nach Schwarzbild nicht noch kurz das alte Bild
    // N45 (26.12.): Schwarz bleibt, bis das neue Bild darunter liegt (weiter unten). Bisher ging es hier schon auf, dann schimmerte bis zu 0,2 s das alte Bild durch
    if (modus !== 'gesicht' && modus !== 'sanft' && modus !== 'pool' && modus !== 'pose' && modus !== 'geste') { zeigeTextbox(false); kamera.classList.remove('zoomrein', 'kurz'); kamera.style.transform = ''; kamera.style.transformOrigin = ''; poolAktiv = null; }
    if (modus === 'traum') { B.classList.add('traum'); Ton.spiele('flashback'); }
    const alt = [...welt.querySelectorAll('.ebene')];
    const neu = document.createElement('div'); neu.className = 'ebene';
    const innen = document.createElement('div'); innen.className = 'innen';
    let html = e.datei ? `<img src="${e.datei}" alt="" class="${e.filter ? 'f-' + e.filter : ''}"${e.hell ? ` style="filter:saturate(.94) contrast(1.03) brightness(${e.hell})"` : ''} draggable="false">` : phHTML(e.ersatzFuer || code, e);
    if (e.blinzeln && BILDER[e.blinzeln] && BILDER[e.blinzeln].datei) html += `<img src="${BILDER[e.blinzeln].datei}" class="blink" alt="">`;
    if (e.video && !schnell) html += `<video class="bv" src="${e.video}" muted loop autoplay playsinline preload="auto"${e.videoKasten ? ` style="inset:auto;object-fit:fill;left:${e.videoKasten[0] * 100}%;top:${e.videoKasten[1] * 100}%;width:${e.videoKasten[2] * 100}%;height:${e.videoKasten[3] * 100}%"` : ''}></video>`;   // 25.11.: videoKasten = Video nur über einem Ausschnitt (Lynns Haare)   // V8.8 (7c): bewegter Hintergrund, Standbild darunter
    // V8.9 (Patrick 24.11.): Fenster gegenüber – pro Fenster eine Ebene „Licht aus“, genau in Fensterform; einmal aus, bleibt aus
    if (e.fensterLichter && e.datei) html += e.fensterLichter.map((k, i) => `<img src="img/${k}.webp" alt="" draggable="false" class="fw${modus === 'dunkel' || i < (V.fensterAus || 0) ? ' aus' : ''}${e.filter ? ' f-' + e.filter : ''}">`).join('');
    innen.innerHTML = html + overlayHTML(code);
    // Patrick 27.11.: schwarze Zwischenbilder am Handy – erst zeigen, wenn das Bild fertig dekodiert ist (das alte bleibt so lange stehen)
    { const gi = innen.querySelector('img'); if (gi && e.datei && gi.decode && !schnell) { await Promise.race([gi.decode().catch(() => {}), new Promise(r => setTimeout(r, 2500))]); if (nr !== bildNr) return; } }
    if (e.datei) Licht.nimm(innen.querySelector('img'));   // PROBE licht: Textkasten im Licht des Bildes
    if (e.datei && !schnell && !e.video && szeneJetzt !== 'MONOLOG') { await Tiefe.lege(innen, e.datei, partyAn && e.stimmung === 'party'); if (nr !== bildNr) return; }   // PROBE tiefe
    if (startGesicht) startGesicht.split(',').forEach(sk => { const se = innen.querySelector(`.ov-v[data-k="${sk}"]`); if (se) { se.style.transition = 'none'; se.classList.add('fest'); se.style.zIndex = ++ovZ; } });
    { const gi = innen.querySelector('img'); if (gi && e.datei && !gi.complete) { innen.classList.add('laedt'); const f = () => innen.classList.remove('laedt'); gi.addEventListener('load', f, { once: true }); gi.addEventListener('error', f, { once: true }); } }   // Patrick 26.11.: nie nur der Mund auf Schwarz
    { const v = innen.querySelector('video.bv'); if (v && e.videoKasten) v.addEventListener('loadedmetadata', () => { try { v.currentTime = ((performance.now() - t0) / 1000) % v.duration; } catch (_) {} }, { once: true }); }   // Schleife läuft beim Posenwechsel weiter
    const lichter = e.lichter || (e.lichterVon && BILDER[e.lichterVon] && BILDER[e.lichterVon].lichter);
    if (lichter && e.datei) { const l = document.createElement('div'); l.className = 'ov'; l.id = ''; l.style.cssText = 'position:absolute;inset:0'; l.innerHTML = lichter.map((p, i) => `<i class="p g${(i * 7 + 3) % 3}" style="left:${p[0] * 100}%;top:${p[1] * 100}%;animation-delay:-${((performance.now() - t0) / 1000 % 8.9).toFixed(2)}s"><b></b></i>`).join(''); l.querySelectorAll('.p').forEach(p => p.style.position = 'absolute'); l.classList.add('lichterbox'); innen.appendChild(l); }
    if (e.funken && e.datei) { const f = document.createElement('div'); f.className = 'funken'; f.innerHTML = e.funken.map((q, i) => `<i style="left:${q[0] * 100}%;top:${q[1] * 100}%;animation-delay:${-i * .13}s"></i>`).join(''); innen.appendChild(f); }
    if (e.figur) { innen.classList.add('atmen'); innen.style.animationDelay = -((performance.now() - t0) / 1000 % 4.6) + 's'; }
    // Ich-Sicht aus dem Bett: Kamera kippt ganz leicht und hebt/senkt sich mit dem Atmen (ohne neue Bilder)
    if (e.bett) { innen.classList.add('bettatmen'); innen.style.animationDelay = -((performance.now() - t0) / 1000 % 5.8) + 's'; }
    const huelle = document.createElement('div'); huelle.className = 'innen';
    if (e.figur) { huelle.classList.add('drift'); if (e.stimmung === 'balkon') huelle.classList.add('balkonfigur'); huelle.style.animationDelay = -((performance.now() - t0) / 1000 % 26) + 's'; }
    if (partyAn && e.stimmung === 'party' && !e.figur) huelle.classList.add('schwenk');
    // V9.0 (Patrick 25.11.): langsame Kamerafahrt über ein Standbild (Bildfolge auf dem Balkon); Zielpunkt aus bilder.js „fahrtZiel“
    if (/^fahrt-(rein|raus|links|rechts)$/.test(modus)) { huelle.classList.add(modus); if (e.fahrtZiel) huelle.style.transformOrigin = e.fahrtZiel[0] * 100 + '% ' + e.fahrtZiel[1] * 100 + '%'; }   // V8.8 (G49): kein Schwenk auf Nahaufnahmen
    if (modus === 'dunkel') innen.querySelectorAll('img,.ph,canvas.tiefe').forEach(x => x.classList.add(e.fensterLichter ? 'f-nachtaus' : 'f-dunkel'));   // V8.9: Fensterblick nachts heller, Lichter gegenüber aus
    huelle.appendChild(innen); neu.appendChild(huelle); if (e.datei) Breit.lege(neu, e.datei);   // PROBE breit
    // (Gemini-Prüfung 28.11. Punkt 4 – Schnitt statt Überblenden Totale↔Nahaufnahme – auf Philips Wunsch wieder zurück: Überblenden ist ihm lieber)
    const dauer = modus === 'schnitt' || modus === 'zoom' || modus === 'schock' ? 0 : modus === 'ruck' ? .12 : modus === 'ran' ? .55 : modus === 'langsam' ? 2 : modus === 'sehrlangsam' ? 8 : modus === 'sanft' ? 1.25 : modus === 'gesicht' ? (aktBild && aktBild.stimmung === 'balkon' && BILDER[code] && BILDER[code].stimmung === 'balkon' ? .55 : .45) : modus === 'weich' ? .3 : modus === 'pose' ? .5 : modus === 'geste' ? .55 : modus === 'pool' ? .35 : modus === 'halb' ? 1.6 : /^drehz?$/.test(modus) ? .6 : /^fahrt/.test(modus) ? 1.8 : .7;
    neu.style.transition = `opacity ${dauer}s ease`;
    if (modus === 'ran') { neu.style.transform = 'scale(.9)'; neu.style.transition += ', transform .9s cubic-bezier(.2,.7,.2,1)'; }
    if (modus === 'zoom' || modus === 'schock') { neu.style.transform = 'scale(1.05)'; neu.style.transition += ', transform .4s cubic-bezier(.2,.9,.3,1)'; }   // V9.3c: Schnitt + kleiner Zoom (dynamisch) / + Lichtblitz (Schock)
    if (modus === 'ruck') { neu.style.transform = 'scale(1.09)'; neu.style.transition += ', transform .32s cubic-bezier(.2,.9,.3,1)'; }
    if (ausSchwarz) alt.forEach(a => a.remove()); $('#schwarz').classList.remove('an', 'langsam');
    welt.appendChild(neu); if (!schnell) { Probe.belebe(innen, code, modus); if (szeneJetzt !== 'MONOLOG') { Tuer.lege(innen, code, V); Buch.lege(innen, code, V); Saal.lege(innen, code, V); Daneben.lege(innen, code); Spalt.lege(innen, code); Flur.lege(innen, code); } } if (!schnell) { Nachbild.lege(innen, code); Gehen.lege(neu, code, szeneJetzt, () => aufTippen({ target: B }), V); } void neu.offsetWidth; neu.classList.add('an');   // PROBE regen, leben
    if (modus === 'zoom' || modus === 'schock') { requestAnimationFrame(() => { neu.style.transform = 'scale(1)'; }); if (modus === 'schock' && !schnell) { const w = $('#weiss'); w.classList.remove('an', 'kurz'); void w.offsetWidth; w.classList.add('an', 'kurz'); } }
    if (modus === 'ran' || modus === 'ruck') { requestAnimationFrame(() => { neu.style.transform = 'scale(1)'; }); if (modus === 'ruck') { kamera.classList.remove('ruck'); void kamera.offsetWidth; kamera.classList.add('ruck'); } }
    // PROBE umdrehen: Er dreht den Kopf. Beide Bilder wandern zusammen zur Seite, während das eine ins andere übergeht (dreh = zurück zum Haus, drehz = wieder nach vorn)
    if (/^drehz?$/.test(modus) && !schnell) { const r = modus === 'dreh' ? 1 : -1, zug = .6, k = 'cubic-bezier(.45,.05,.3,1)'; huelle.style.transform = `translateX(${12 * r}%) scale(1.25)`; void huelle.offsetWidth; huelle.style.transition = `transform ${zug}s ${k}`; huelle.style.transform = 'none'; alt.forEach(a => { const h = a.querySelector('.innen'); if (h) { h.style.transition = `transform ${zug}s ${k}`; h.style.transform = `translateX(${-12 * r}%) scale(1.25)`; } }); }
    if (modus === 'ran') alt.forEach(a => { const h = a.querySelector('.innen'); if (h) { h.style.transition = 'transform .7s ease-in'; h.style.transform = 'scale(1.1)'; } });
    umgebung(e);
    // Patrick 27.11.: kleines Wackeln beim Lachen und wenn Mia näher rankommt
    if (!schnell && (/^(N14b|N14lb|N14la|N14rz|MIA_GRINST)/.test(code) || (/^(MIA|N35)/.test(code) && (modus === 'ran' || modus === 'ruck')))) { kamera.classList.remove('lachwackeln'); void kamera.offsetWidth; kamera.classList.add('lachwackeln'); setTimeout(() => kamera.classList.remove('lachwackeln'), 700); }
    B.classList.toggle('tanzflaeche', /^(N35|MM|MK|N32b|MIA_(?!HANDY_LEER))/.test(code));
    B.classList.toggle('tanznah', !/^N35(M1|M2|w)$/.test(code));   // ⚑2 (Philip 29.11.): bei Nahaufnahmen läuft keine dunkle Gestalt durchs Bild (sah aus wie ein dunkler Fleck übers Gesicht). Seit 25.12. in allen Bildern mit Mias Gesicht vorn, vorher nur N35f, MM, MK; in den drei weiten Bildern gehört die Gestalt zur Menge
    // Patrick 26.11.: beim Überblenden wurde es zwischen zwei Bildern kurz dunkler (beide halb durchsichtig über Schwarz).
    // Jetzt bleibt das alte Bild voll stehen, das neue blendet darüber ein, danach wird das alte entfernt.
    alt.forEach((a, idx) => { if (ausSchwarz) { a.remove(); return; } const op = idx === 0 ? '1' : getComputedStyle(a).opacity; a.style.transition = 'none'; a.style.opacity = op; a.style.zIndex = 0; if (modus === 'halb') { const h = a.querySelector('.innen'); if (h) { h.style.transition = 'transform 1.6s ease-in'; h.style.transform = 'scale(1.18)'; } } a.classList.remove('an'); setTimeout(() => a.remove(), dauer * 1000 + 120); });
    neu.style.zIndex = 1;
    aktBild = Object.assign({ code, modus }, e, { el: neu });
    // Fenster-Overlay und Handylicht
    fensterOverlay(e.fenster);
    { const h = $('#handylicht'); if (e.fernLicht) { h.style.setProperty('--fx', e.fernLicht[0]); h.style.setProperty('--fy', e.fernLicht[1]); } else { h.style.removeProperty('--fx'); h.style.removeProperty('--fy'); } }
    const hl = $('#handylicht .g'); if (e.handy) { const [x, y, w, h] = e.handy; Object.assign(hl.style, { left: x * 1920 + 'px', top: y * 1080 + 'px', width: w * 1920 + 'px', height: h * 1080 + 'px' }); }
    if (modus === 'schnitt' || modus === 'zoom' || modus === 'schock') return;
    await warte(modus === 'geste' || modus === 'gesicht' || modus === 'pose' ? dauer : Math.min(dauer, .5));
  }
  // ---------------- Gesichts-Varianten (Overlays) ----------------
  function overlayHTML(code) {
    const v = (typeof VARIANTEN !== 'undefined' && VARIANTEN[code]) || null; if (typeof OVERLAYS === 'undefined') return '';
    const alle = Object.keys(OVERLAYS).filter(k => OVERLAYS[k].basis === code); if (!alle.length) return '';
    const blink = (v && v.blink) || [];
    // Philip 28.11. (graue Kästen um den Mund): Overlays bekommen denselben Helligkeitsfilter wie ihr Grundbild
    const be = BILDER[code]; const fl = be && be.hell ? `;filter:saturate(.94) contrast(1.03) brightness(${be.hell})` : '';
    return alle.map(k => { const [x, y, w, h] = OVERLAYS[k].box; return `<img src="img/${k}.webp" alt="" draggable="false" class="ov-v${blink.includes(k) ? ' blink' : ''}" data-k="${k}" style="left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;height:${h * 100}%${fl}">`; }).join('');
  }
  function ovEl(k) { return welt.querySelector(`.ebene.an .ov-v[data-k="${k}"]`); }
  let gesichtFest = null, ovZ = 2;
  function gesicht(k, an = true, langsam = false) {
    const ks = k ? String(k).split(',') : [];
    welt.querySelectorAll('.ebene.an .ov-v.fest').forEach(e => {
      if (!ks.includes(e.dataset.k) || !an) {
        e.style.transition = '';
        // Philip 30.11.: alte Ebene nur festhalten, wenn die neue sie ganz abdeckt – sonst schaut z. B. Mias großes Lach-Gesicht
        // (N35fl) unter dem kleineren Augen-zu-Bild hervor und das Gesicht „verzieht sich“; dann normal überblenden wie früher
        const deckt = ks.length && ks.every(x => { const a = typeof OVERLAYS !== 'undefined' && OVERLAYS[e.dataset.k], b = typeof OVERLAYS !== 'undefined' && OVERLAYS[x];
          if (!a || !b) return true; const [ax, ay, aw, ah] = a.box, [bx, by, bw, bh] = b.box;
          return bx <= ax + .005 && by <= ay + .005 && bx + bw >= ax + aw - .005 && by + bh >= ay + ah - .005; });
        if (an && ks.length && deckt) {
          e.classList.toggle('ov-langsam', langsam);
          e.classList.remove('fest');
          e.classList.add('ov-halt');
          const verzoeg = langsam ? 520 : 220;
          setTimeout(() => { e.classList.remove('ov-halt'); }, verzoeg);
        } else {
          e.classList.toggle('ov-langsam', langsam);
          e.classList.remove('fest', 'ov-halt');
        }
      }
    });
    gesichtFest = an ? k : null;
    if (an) ks.forEach(x => {
      const e = ovEl(x);
      if (e) { e.style.transition = ''; e.classList.remove('ov-halt'); e.classList.toggle('ov-langsam', langsam); e.style.zIndex = ++ovZ; e.classList.add('fest'); }
    });
  }
  // Mimik zwischendurch (kleines Lächeln o. ä.), nur wenn gerade niemand spricht
  setInterval(() => {
    if (tippt || gesichtFest || !aktBild || B.classList.contains('einfrieren')) return;
    const v = typeof VARIANTEN !== 'undefined' && VARIANTEN[aktBild.code]; if (!v || !v.mimik || Math.random() < .45) return;
    const e = ovEl(v.mimik[Math.random() * v.mimik.length | 0]); if (!e) return;
    e.classList.add('mimik'); setTimeout(() => e.classList.remove('mimik'), 1700 + Math.random() * 1200);
  }, 5200);
  // Bewegung im Hintergrund: zwei Bilder langsam ineinander (z. B. Leute hinter der Partytür)
  setInterval(() => {
    if (!aktBild || !aktBild.wechsel || B.classList.contains('einfrieren')) return;
    const w = BILDER[aktBild.wechsel]; const innen = welt.querySelector('.ebene.an .innen .innen') || welt.querySelector('.ebene.an .innen'); if (!w || !innen) return;
    let e = innen.querySelector('img.wechsel'); if (!e) { e = document.createElement('img'); e.className = 'wechsel'; e.src = w.datei; innen.appendChild(e); const los = () => { void e.offsetWidth; e.classList.add('an'); }; e.decode().then(los, los); return; }   // 26.12.: beim ersten Mal erst auspacken und messen, sonst springt es, statt überzublenden
    e.classList.toggle('an');
  }, 3600);

  // Blinzeln – 25.11. abends: nur EIN Zeitgeber (vorher zwei auf derselben Ebene → 3x Blinzeln in 1 s), Mindestabstand 2,5 s, hart umschalten (keine halben Augen)
  let letztesBlinzeln = 0;
  function blinzle() {
    const lynn = aktBild && aktBild.stimmung === 'balkon' && aktBild.figur;   // Patrick 27.11.: Lynn auf dem Balkon blinzelt wie in der alten Demo öfter (2–6 s, manchmal doppelt)
    const ruhig = aktBild && /^LNS/.test(aktBild.code);   // Philip 29.11.: Schwester-Geschichte – seltener und langsamer
    const naechst = () => setTimeout(blinzle, ruhig ? 4500 + Math.random() * 5000 : lynn ? 2000 + Math.random() * 4000 : 3200 + Math.pow(Math.random(), 1.4) * 6500);   // Patrick 26.11.: unregelmäßig (3,2–9,7 s), nie schnell
    if (B.classList.contains('einfrieren')) return naechst();
    const bls = [...welt.querySelectorAll('.ebene.an .ov-v.blink, .ebene.an img.blink')].filter(b => !b.classList.contains('fest'));
    const jetzt = performance.now();
    if (bls.length && jetzt - letztesBlinzeln > (lynn ? 1800 : 3000)) {
      letztesBlinzeln = jetzt;
      const bl = bls[Math.random() * bls.length | 0];
      bl.classList.add('zu'); setTimeout(() => bl.classList.remove('zu'), ruhig ? 300 : 200);
      if (lynn && !ruhig && Math.random() < .15) setTimeout(() => { bl.classList.add('zu'); setTimeout(() => bl.classList.remove('zu'), 170); }, 520);
    }
    naechst();
  }
  setTimeout(blinzle, 2000);

  const FENSTER = [[.714, .211, .022, .07], [.772, .208, .023, .068], [.714, .331, .022, .065], [.812, .331, .02, .065], [.768, .448, .024, .07]];
  function fensterOverlay(an) { const f = $('#fenster'); f.innerHTML = an ? FENSTER.map(r => `<i class="w" style="left:${r[0] * 100}%;top:${r[1] * 100}%;width:${r[2] * 100}%;height:${r[3] * 100}%"></i>`).join('') : ''; }

  // ---------------- Party ----------------
  const POOL = Object.keys(BILDER).filter(k => BILDER[k].pool && BILDER[k].datei);
  const RUFE = ['WOOO', 'Noch einen!', 'Wo ist Lena?!', 'DREH LAUTER'];
  let partyTimer = [];
  let lichtTimer = 0;
  function lichtshowAus() { clearTimeout(lichtTimer); document.querySelectorAll('#lichtshow i.an').forEach(i => i.classList.remove('an')); }
  function party(an) {
    partyAn = an; $('#licht').classList.toggle('an', an); partyTimer.forEach(clearTimeout); partyTimer = [];
    welt.querySelectorAll('.ebene.an > .innen').forEach(h => h.classList.toggle('schwenk', an && aktBild && aktBild.stimmung === 'party'));
    if (!an) { if (poolAktiv) { const c = poolAktiv; poolAktiv = null; zeigeBild(c, 'pool'); } return; }
    const ruf = () => { if (!partyAn) return; partyGeraeusch(); if (false) { const r = document.createElement('div'); r.className = 'ruf'; r.textContent = RUFE[Math.random() * RUFE.length | 0]; r.style.left = (150 + Math.random() * 1400) + 'px'; r.style.top = (160 + Math.random() * 380) + 'px'; $('#rufe').appendChild(r); setTimeout(() => r.remove(), 2700); } partyTimer.push(setTimeout(ruf, 4000 + Math.random() * 5000)); };
    const blitz = () => { if (!partyAn) return; const b = $('#blitz'); b.classList.remove('an'); void b.offsetWidth; b.classList.add('an'); partyTimer.push(setTimeout(blitz, 12000 + Math.random() * 10000)); };
    partyTimer.push(setTimeout(ruf, 1500), setTimeout(blitz, 7000));
  }
  function partyWechsel() {
    if (!aktBild || Handy.offen) return;
    partyZaehler++;
    if (poolAktiv) { const c = poolAktiv; poolAktiv = null; zeigeBild(c, 'pool'); return; }
    if (partyZaehler % 4 === 0 && POOL.length && ['N36', 'N36L', 'N33', 'A1'].includes(aktBild.code)) {
      const alt = aktBild.code; const p = POOL[Math.random() * POOL.length | 0]; zeigeBild(p, 'pool'); poolAktiv = alt;
    }
  }
  let kotzenSchon = false, schreiSchon = false;
  function partyGeraeusch() {
    if (Handy.offen || Math.random() < .35) return;
    const r = Math.random();
    if (!kotzenSchon && r < .12) { kotzenSchon = true; Ton.spiele('kotzen', { lp: 2400, vol: .7 }); return; }
    if (!schreiSchon && r < .2) { schreiSchon = true; Ton.spiele('schrei', { lp: 1800, vol: .45 }); return; }
    Ton.spiele('jubel', { lp: 1500, vol: .35, dauer: 3.5 });
  }
  async function schnittgewitter(codes) {
    const zurueck = aktBild && aktBild.code;
    for (let r = 0; r < 2; r++) for (const c of codes) { await zeigeBild(c, 'schnitt'); const b = $('#blitz'); b.classList.remove('an'); void b.offsetWidth; b.classList.add('an'); await warte(.245); }
    if (zurueck) await zeigeBild(zurueck, 'schnitt');
  }

  // ---------------- Uhr-Animationen ----------------
  async function uhrSpringe(ziel) {
    if (!(ziel > V.uhr)) return;   // V8.8 (G15): nie rückwärts
    // Patrick 26.11. (B8): kurze Sprünge (bis 20 Min.) läuft die Uhr sichtbar Minute für Minute hoch
    if (ziel - V.uhr <= 20 && V.uhr_zeigen) { const g = gen; while (V.uhr < ziel) { V.uhr++; zeigeUhr(); await new Promise(r => setTimeout(r, schnell ? 3 : 110)); pruef(g); } return; }
    const von = V.uhr; const g = gen; uhrEl.classList.add('springt');
    const n = 14; for (let i = 1; i <= n; i++) { V.uhr = Math.round(von + (ziel - von) * (1 - Math.pow(1 - i / n, 2))); zeigeUhr(); await new Promise(r => setTimeout(r, schnell ? 5 : 70)); pruef(g); }
    V.uhr = ziel; zeigeUhr(); uhrEl.classList.remove('springt');
  }
  async function uhrLaufen(ziel, schritt) {
    const g = gen; let d = 380;
    while (V.uhr < ziel) { V.uhr++; zeigeUhr(); /* Patrick 26.11. (A2): kein Tick-Ton mehr beim Uhrlaufen */ if (schritt) schritt(); await new Promise(r => setTimeout(r, schnell ? 3 : d)); pruef(g); d = Math.max(18, d * .86); }
  }

  // ---------------- Effekte ----------------
  const lider = $('#lider');
  async function augen(zu, kurz) { lider.classList.remove('halb'); lider.classList.toggle('zu', zu); await warte(kurz ? 1.8 : 2.7); }
  async function effekt(name, arg) {
    switch (name) {
      case 'einfrieren':
        if (arg === 'aus') { B.classList.remove('einfrieren'); Ton.loop('rauschen', false); Ton.lautMaster(.9); }
        else { B.classList.add('einfrieren'); Ton.lautMaster(.25); Ton.loop('rauschen', true); }
        break;
      case 'traum': if (arg.startsWith('aus')) { B.classList.remove('traum'); if (arg.includes('weich')) Ton.spiele('flashback', { rueckwaerts: true, vol: .5 }); } else { B.classList.add('traum'); Ton.spiele('flashback'); } break;
      // V9.0 (Patrick 25.11.): Vorstellung – Bild bleibt dunkel (Abendstimmung), nur der Rand leuchtet sehr hell
      case 'vorstellung': if (arg.startsWith('aus')) { B.classList.remove('vorstellung'); if (arg.includes('weich')) Ton.spiele('flashback', { rueckwaerts: true, vol: .8 }); } else { B.classList.add('vorstellung'); Ton.spiele('flashback', { vol: .5 }); } break;
      case 'waermer': B.classList.toggle('waermer', arg !== 'aus'); if (arg !== 'aus') Ton.musikStufe('leise'); break;
      // Patrick 27.11.: Farben langsam verlieren / zurückholen: @effekt farbe 0.7 4 (Sättigung, Sekunden); 1 = normal
      case 'farbe': { const [s, z, k] = String(arg).split(/\s+/); const sat = parseFloat(s); welt.style.transition = `filter ${schnell ? 0 : (parseFloat(z) || 2)}s ease`; const kuehl = k === 'kuehl' ? ' hue-rotate(9deg) brightness(.96)' : ''; welt.style.filter = ((!isFinite(sat) || sat >= 1 ? '' : `saturate(${sat})`) + kuehl).trim(); break; }   // 28.11.: dritter Wert „kuehl" = leicht kühler
      case 'heranzoomen': kamera.classList.toggle('kurz', !!arg); void kamera.offsetWidth; kamera.classList.add('zoomrein'); break;
      // V8.7: Fensterblick lebt – ein Fenster geht an, eins aus, einmal Scheinwerferlicht über die Straße
      case 'lebendig': { const ws = aktBild && aktBild.el ? [...aktBild.el.querySelectorAll('img.fw')] : []; if (ws[1]) ws[1].classList.add('aus');   // V8.9: echte Fensterebenen statt Kästen
        clearTimeout(autoT);
        setTimeout(() => ws[3] && ws[3].classList.add('aus'), 2000); setTimeout(() => ws[1] && ws[1].classList.remove('aus'), 3400); break; }
      case 'wackeln': kamera.classList.remove('wackeln'); void kamera.offsetWidth; kamera.classList.add('wackeln'); break;
      case 'ruck': kamera.classList.remove('ruck'); void kamera.offsetWidth; kamera.classList.add('ruck'); Ton.spiele('schritte', { dauer: .6, vol: .7 }); await warte(.5); break;
      // ⚑14 (Philip 28.11.): Augen fallen zu, er schreckt hoch (kein Schwarzbild danach)
      case 'wegnicken': {
        Ton.lautMaster(.4, 1.5); lider.classList.add('halb'); await warte(1.8); lider.classList.remove('halb'); await warte(.8);
        lider.classList.add('halb'); await warte(.9); lider.classList.remove('halb'); lider.classList.add('zu'); await warte(2.4);
        lider.classList.add('schnell'); lider.classList.remove('zu'); Ton.lautMaster(.9, .1); if (Probe.an('rascheln')) Ton.spiele('decke2', { vol: .9 }); else Ton.spiele('schritte', { dauer: .3, vol: .5 });   // PROBE rascheln
       
        kamera.classList.remove('wackeln'); void kamera.offsetWidth; kamera.classList.add('wackeln'); await warte(.6); lider.classList.remove('schnell'); break;
      }
      case 'schlummer': {
        const min = +arg || 10; lider.classList.add('halb'); await warte(.7); await augen(true, true); Ton.lautMaster(.2, 1);
        await uhrSpringe(V.uhr + min); await warte(.6); Ton.lautMaster(.9, .5); await augen(false, true); break;
      }
      case 'einschlafen': {
        Ton.lautMaster(.3, 2); lider.classList.add('halb'); await warte(2); lider.classList.remove('halb'); await warte(.9);
        await augen(true); await warte(1.5); Ton.stille(); Ton.lautMaster(.9, .1); zeigeTextbox(false); $('#schwarz').classList.add('an'); lider.classList.remove('zu'); break;
      }
      case 'sucher': if (arg === 'aus') Hinein.sucherWeg(); else { zeigeTextbox(false); const s = await Hinein.filmen(); pruef(gen); V.film = ['', 'Eine Sekunde', 'Zwei Sekunden', 'Drei Sekunden', 'Vier Sekunden', 'Fünf Sekunden', 'Sechs Sekunden', 'Sieben Sekunden', 'Acht Sekunden', 'Neun Sekunden', 'Zehn Sekunden', 'Elf Sekunden'][s]; } break;   // PROBE zuspaet
      case 'tunnel': {
        const t = $('#tunnel'); t.style.opacity = 1; let p = 75; const g = gen;
        if (!schnell && aufbauEnde > sichtZeit() + 2000) Ueberlauf.los(aufbauEnde - sichtZeit() - 150, ['Klausur Schuldrecht', 'Montag, 9:00 Uhr']);   // PROBE ueberlauf
        (async () => { while (p > 0 && g === gen && t.style.opacity === '1') { p -= 1.2; t.style.setProperty('--t', p + '%'); await new Promise(r => setTimeout(r, 70)); await pause(); } })();
        break;
      }
      case 'blitze': {   // 30.11. (Philip): kleine Lichtblitze am Ende der Mia-Szene. Nur opacity-Animation auf 4 fertigen Kreisen, ~1 Blitz je 0,8–2 s, max. 14 s
        lichtshowAus(); if (arg === 'aus') break;
        const L = [...$('#lichtshow').children]; let n = 0; const g0 = gen;
        const los = () => {
          if (g0 !== gen || n++ >= 9) return;
          if (!Handy.offen) { const i = L[Math.random() * L.length | 0]; i.style.transform = `translate(${(Math.random() * 1500 + 100) | 0}px,${(Math.random() * 600 + 60) | 0}px)`; i.classList.remove('an'); void i.offsetWidth; i.classList.add('an'); }
          lichtTimer = setTimeout(los, 800 + Math.random() * 1200);
        };
        lichtTimer = setTimeout(los, 500); break;
      }
      case 'tanzen': B.classList.toggle('tanzen', arg !== 'aus'); if (arg !== 'aus') { welt.style.filter = 'saturate(1.4) blur(1.5px)'; kamera.style.transform = 'scale(1.08)'; } else { welt.style.filter = ''; kamera.style.transform = ''; } break;
      case 'tasche': { const t = $('#tasche'); if (arg === 'aus') t.classList.remove('an'); else { t.querySelector('b').textContent = arg; t.dataset.uhr = uhrText(V.uhr); t.classList.add('an'); } break; }
      case 'handylicht': {
        // weiches Display-Licht: leuchtet auf, flackert wie wechselnde Inhalte, klingt ab
        const h = $('#handylicht'); h.classList.toggle('fern', arg === 'fern'); Tiefe.leuchten(arg, aktBild);   // PROBE tiefe
        if (arg === 'aus') { h.classList.remove('an', 'kurz'); break; }
        if (arg === 'kurz' || arg === 'fern') { h.classList.remove('kurz'); void h.offsetWidth; h.classList.add('kurz'); clearTimeout(h.t); h.t = setTimeout(() => h.classList.remove('kurz'), 2100); }
        else h.classList.add('an');
        break;
      }
      case 'umarmung': {
        // Jonas fällt mir um den Hals: schnell auf ihn zu, kurz dunkel (Gesicht in seiner Schulter), dumpf, dann Licht
        zeigeTextbox(false); kamera.style.transition = 'transform .42s cubic-bezier(.55,0,.85,.35)'; kamera.style.transform = 'scale(1.85) translate(0,6%)';
        await warte(.3); const sw = $('#schwarz'); sw.classList.remove('langsam'); sw.classList.add('an', 'schnell');
        Ton.spiele('umarmung'); Ton.musikStufe('dumpf'); if (navigator.vibrate) try { navigator.vibrate(60); } catch (e) { }
        await warte(.25); kamera.style.transition = 'none'; kamera.style.transform = ''; void kamera.offsetWidth; kamera.style.transition = '';
        await warte(1.5); Ton.musikStufe('laut'); sw.classList.remove('schnell');
        break;
      }
      case 'blitz': { const b = $('#weiss'); b.classList.remove('an', 'kurz'); void b.offsetWidth; b.classList.add('an'); break; }
      case 'schnittgewitter': await schnittgewitter(arg.split(/\s+/)); break;
      case 'alles_aus': Hinein.weg(); B.classList.remove('traum', 'vorstellung', 'waermer', 'einfrieren', 'tanzen'); welt.style.filter = ''; kamera.classList.remove('zoomrein', 'kurz', 'wackeln', 'ruck', 'zittern'); kamera.style.transition = ''; kamera.style.transform = ''; $('#tunnel').style.opacity = 0; $('#tasche').classList.remove('an'); $('#handylicht').classList.remove('an'); lider.classList.remove('zu', 'halb'); party(false); lichtshowAus(); Ton.lautMaster(.9); break;
      default: console.warn('Effekt?', name);
    }
  }
  let aufbauEnde = 0;   // V8.9: wann der Woosh-Aufbau (aufbau_shutdown) zu Ende ist – genau dann wird es schwarz
  async function shutdown() {
    const g = gen;
    // V8.9 (Patrick 24.11.): erst der ganze Woosh mit steigendem Piepen, am Ende schwarz und Stille (kein Piepen mehr danach)
    if (aufbauEnde && !schnell) { const rest = aufbauEnde - sichtZeit(); if (rest > 0 && rest < 10000) await sichtWarte(rest); pruef(g); }
    const mitPiep = !aufbauEnde; aufbauEnde = 0;
    Handy.zu(); Ueberlauf.weg(); party(false); Ton.stille(); Ton.sperre(true); $('#tunnel').style.opacity = 0;
    $('#schwarz').classList.add('an'); zeigeTextbox(false); Ton.sperre(false); if (mitPiep) Ton.spiele('tinnitus');
  }
  async function fensterAus(ziel) {
    // V8.9 (Patrick 24.11.): die Fenster gehen genau an ihren Stellen aus und bleiben aus (auch beim Szenenwechsel kein Aufhellen)
    const ebene = aktBild && aktBild.el; const ws = ebene ? [...ebene.querySelectorAll('img.fw:not(.aus)')] : []; const gesamt = ziel - V.uhr; const start = V.uhr; let n = 0;
    await uhrLaufen(ziel, () => {
      const anteil = (V.uhr - start) / gesamt; const soll = Math.floor(anteil * (ws.length + 1));
      while (n < Math.min(soll, ws.length)) { ws[n++].classList.add('aus'); V.fensterAus = (V.fensterAus || 0) + 1; }
      if (anteil > .85 && ebene && !ebene.style.filter) { ebene.style.transition += ', filter 1.5s ease'; ebene.style.filter = 'brightness(.62)'; }
    });
    while (n < ws.length) { ws[n++].classList.add('aus'); V.fensterAus = (V.fensterAus || 0) + 1; }
    await warte(1.2);
  }

  // ---------------- Vibration (Ton + Brummen + Zittern) ----------------
  const TISCH = ['B05', 'N04', 'K10', 'K10H', 'K10O', 'L4', 'N03', 'L7', 'N09', 'N09D'];
  const BETT = ['N1', 'N02', 'N02D', 'N1L', 'SO', 'N1D', 'N24', 'N31a'];
  let letzteVib = 0;
  function bzzz(o = {}) {
    ganzDa(false);
    const jetzt = performance.now(); if (o.entprellen && jetzt - letzteVib < 1400) return 0; letzteVib = jetzt;
    // V8.8 (G1): überall derselbe Klang wie am Anfang (Bett); nur Party/Straße gedämpft (Hosentasche)
    let ort = 'bett';
    if (o.dumpf) ort = 'tasche';
    else if (aktBild && ['party', 'flur', 'balkon', 'bad', 'strasse'].includes(aktBild.stimmung)) ort = 'tasche';
    const d = Ton.vibration(ort, Probe.an('raumklang') ? Object.assign({ wo: Probe.ort(aktBild, Handy.offen && !document.getElementById('handy').classList.contains('weg')) }, o) : o);   // PROBE raumklang
    if (!o.leise && (ort !== 'tasche' || o.phantom)) { kamera.classList.remove('zittern'); void kamera.offsetWidth; kamera.classList.add('zittern'); clearTimeout(bzzz.t); bzzz.t = setTimeout(() => kamera.classList.remove('zittern'), 600); }   // G62
    const h = document.getElementById('handy'); if (Handy.offen) { h.classList.remove('zittert'); void h.offsetWidth; h.classList.add('zittert'); clearTimeout(bzzz.h); bzzz.h = setTimeout(() => h.classList.remove('zittert'), 620); }   // 25.12.: blieb stehen, dann ruckelte das Handy erst beim Weglegen
    return d;
  }

  // ---------------- Kurzfilm (z. B. Weg zur Party) ----------------
  async function film(name) {
    const src = typeof FILME !== 'undefined' && FILME[name]; if (!src) return;
    zeigeTextbox(false); const sw = $('#schwarz'), ausSchwarz = sw.classList.contains('an'), hell = () => sw.classList.remove('an', 'langsam'); if (!ausSchwarz || flug) hell();   // N45: aus dem Schwarz erst, wenn der Film läuft
    if (flug) { aktBild = { code: 'film', stimmung: 'strasse', el: flug.ebene }; return; }
    const alt = [...welt.querySelectorAll('.ebene')];
    const neu = document.createElement('div'); neu.className = 'ebene';
    neu.innerHTML = `<div class="innen"><div class="innen"><video src="${src}" muted playsinline preload="auto" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></video></div></div>`;
    const v = neu.querySelector('video');
    neu.style.transition = 'opacity .8s ease'; neu.style.zIndex = 1; welt.appendChild(neu); Breit.film(neu.querySelector('.innen .innen'), v);
    // 24.12.: Das alte Bild bleibt stehen, bis der Film wirklich läuft und fertig eingeblendet ist (wie bei zeigeBild) –
    // vorher blendeten beide gleichzeitig (kurz dunkler), und ein langsam ladendes Video zeigte solange Schwarz.
    alt.forEach(a => { a.style.transition = 'none'; a.style.opacity = '1'; a.style.zIndex = 0; });
    aktBild = { code: 'film', stimmung: 'strasse', el: neu };
    const g = gen;
    // Startet das Video nicht (Stromsparmodus am iPhone, Ladefehler, Hänger): nach 5 s ohne Film weiter statt 14 s stehen
    const laeuft = await Promise.race([v.play().then(() => true, () => false), new Promise(r => { v.addEventListener('error', () => r(false), { once: true }); sichtWarte(5000).then(() => r(false)); })]);
    pruef(g);
    const altWeg = ms => alt.forEach(a => { a.classList.remove('an'); setTimeout(() => a.remove(), ms); });
    if (ausSchwarz && (schnell || laeuft)) { alt.forEach(a => a.remove()); hell(); }
    if (schnell) { neu.classList.add('an'); altWeg(0); v.pause(); vz += 12; return; }
    if (!laeuft) { neu.remove(); v.pause(); return; }   // aktBild bleibt „film“: das nächste @bild blendet normal über
    neu.classList.add('an'); altWeg(920);
    // 24.12. (Philip: „Schritte passen nicht zur Bewegung, die Anzahl stimmt nicht“): Jeder Schritt klingt einzeln, genau wenn der Fuß im Film
    // aufsetzt (FILM_SCHRITTE: Bild für Bild ausgezählt, siehe tools/schritte_film.py). Geplant wird nach der Film-Uhr, nicht nach der Wanduhr:
    // ruckelt oder lädt das Video, warten die Schritte mit.
    const schritte = (typeof FILM_SCHRITTE !== 'undefined' && FILM_SCHRITTE[name]) || []; let nS = 0; const toene = [];
    const ende = FILM_ENDE[name] || Infinity;
    await new Promise(r => {
      let fertig = false; const aus = () => { if (fertig) return; fertig = true; r(); };
      sichtWarte(14000).then(aus); v.onended = aus; v.onerror = aus;
      tippWarter = () => { if (v.currentTime > 1.5) aus(); };
      const bild = () => {
        if (fertig) return; if (!v.isConnected || g !== gen) return aus();
        const z = v.currentTime;
        if (unsichtbar()) v.pause(); else if (v.paused && !v.ended) v.play().catch(() => { });   // gedreht oder App gewechselt: Film hält an und läuft danach weiter
        if (v.paused && !v.ended) return void requestAnimationFrame(bild);
        while (nS < schritte.length && z >= schritte[nS][0] - .25) { const [zt, vol] = schritte[nS]; const q = v.paused ? null : Ton.filmSchritt(nS, zt - z, vol); if (q) toene.push(q); nS++; }
        if (z >= ende) { v.pause(); return aus(); }
        if (ende === Infinity) { const rest = v.duration - z; if (rest < .6) v.playbackRate = Math.max(.6, rest / .6); }   // Ende weich: Kamerafahrt bremst ab statt hart zu stehen
        requestAnimationFrame(bild);
      };
      requestAnimationFrame(bild);
    });
    tippWarter = null; toene.forEach(q => q.nochNicht() && q.stop());   // weggetippt: geplante Schritte nicht mehr spielen
    pruef(g);
  }

  // ---------------- Analoge Uhr in der Bildmitte ----------------
  let auMin = null, auZuletzt = null, auNr = 0;
  async function analoguhr(arg) {
    const el = $('#analoguhr'); const nr = ++auNr;
    // V8.9 (Philip 24.11.): „ecke“ = kleine warme Uhr links oben (Balkon), „aus langsam“ = blendet langsam aus (4 s, ohne zu warten), „sanft“ = kommt weich wieder
    if (/^aus\b/.test(arg)) { const ecke = el.classList.contains('ecke'); if (/langsam/.test(arg)) { el.classList.add('bleicht'); setTimeout(() => { if (nr !== auNr) return; el.classList.remove('bleicht'); if (ecke) el.classList.remove('ecke'); }, 4200); } else if (ecke) setTimeout(() => { if (nr !== auNr) return; el.classList.remove('ecke'); }, 1100); el.classList.remove('an', 'sanft'); auMin = null; return; }
    el.classList.remove('bleicht');
    const ecke = /\becke\b/.test(arg), sanft = /\bsanft\b/.test(arg), ploetzlich = /\bploetzlich\b/.test(arg); arg = arg.replace(/\s+(ecke|sanft|ploetzlich)\b/g, '').trim();
    if (ecke) el.classList.add('ecke'); if (sanft) el.classList.add('sanft');
    // „ploetzlich“ = Uhr ist auf einen Schlag da (kurzer warmer Blitz + Klick), Philip 24.11.
    if (ploetzlich) { el.classList.remove('ploppt'); void el.offsetWidth; el.classList.add('ploppt'); Ton.spiele('uhr', { dauer: .3, vol: 1 }); setTimeout(() => el.classList.remove('ploppt'), 1200); }
    // Storycheck 3 (Patrick 24.11., Uhr nie rückwärts): „mind ZEIT“ = nie früher als die Uhr schon ist, „zuletzt“ = dieselbe Zeit wie beim letzten Mal, „+N“ = N Minuten nach der zuletzt gezeigten Zeit
    let ziel;
    if (arg === 'zuletzt') ziel = auZuletzt != null ? auZuletzt : V.uhr;
    else if (/^\+\d+$/.test(arg)) ziel = (auZuletzt != null ? auZuletzt : V.uhr) + +arg.slice(1);
    else if (/^mind\s/.test(arg)) ziel = Math.max(V.uhr, zeit(arg.slice(5).trim()));
    else ziel = zeit(arg);
    auZuletzt = ziel; V.uhr = Math.max(V.uhr || 0, ziel); zeigeUhr();   // H26 (28.11.): die große Uhr darf die alte Zeit zeigen („zuletzt“), die Spieluhr läuft aber nie zurück (C2: 00:20 → 23:25)
    const tagMin = ziel % 1440; let gesamt = auMin == null ? tagMin : auMin + ((tagMin - auMin % 1440) + 1440) % 1440;
    const setz = (m, dauer) => { el.querySelectorAll('.zg').forEach(z => z.style.transition = `transform ${dauer}s cubic-bezier(.45,0,.2,1)`); el.querySelector('.zm').style.transform = `rotate(${m * 6}deg)`; el.querySelector('.zh').style.transform = `rotate(${m * .5}deg)`; el.querySelector('.ad').textContent = uhrText(); };
    zeigeTextbox(false);
    if (auMin == null) { setz(gesamt, 0); el.classList.add('an'); await warte(el.classList.contains('sanft') ? 1.6 : ploetzlich ? 1 : .6); }
    else { const ek = el.classList.contains('ecke'); Ton.spiele('uhr', { dauer: 2.2, vol: ek ? .4 : .8 }); setz(gesamt, 2.2); await warte(2.4); }
    auMin = gesamt;
  }

  // ---------------- Prüfungsschema zum Mitmachen ----------------
  async function schema(arg) {
    const el = $('#schema');
    if (arg === 'aus') { if (el.classList.contains('an') && !schnell) { el.classList.add('geht'); setTimeout(() => el.classList.remove('geht'), 360); } el.classList.remove('an', 'wartet'); Dran.weg(); return; }
    const selbst = /dran/.test(arg) && Probe.an('dran') && !schnell && !spul.an; if (/dran/.test(arg) && !selbst) V.dran = 1;   // PROBE dran
    const still = /still/.test(arg); const n = parseInt(arg) || 5; const lis = [...el.querySelectorAll('li')];
    zeigeTextbox(false); lis.forEach(l => l.classList.remove('ok', 'blass', 'dick')); el.classList.remove('geht'); el.classList.add('an');
    await warte(.4);
    if (selbst) { const g = gen; V.dran = (V.dran || 0) + await Dran.los(n, warte); pruef(g); }
    else for (let i = 0; i < Math.min(n, lis.length); i++) { el.classList.add('wartet'); await tippOder(3000); el.classList.remove('wartet'); lis[i].classList.add('ok'); Ton.spiele('haken'); if (/Kausal|Causation/.test(lis[i].textContent)) { lis[i].classList.add('dick'); await warte(.16); Ton.spiele('haken'); } await warte(.3); }
    if (still) { el.classList.add('wartet'); await tippOder(3000); el.classList.remove('wartet'); lis.forEach(l => l.classList.add('blass')); await warte(1.6); lis.forEach(l => l.classList.remove('ok', 'blass', 'dick')); return; }
    if (n < lis.length) {
      await warte(.6); if (/phantom/.test(arg)) bzzz({ dumpf: true, phantom: true }); else bzzz(); await warte(1.3);
      lis.forEach(l => l.classList.add('blass')); await warte(1.1); lis.forEach(l => l.classList.remove('ok', 'blass')); if (selbst) Dran.leeren();
    } else await warte(.7);
  }

  // ---------------- Zettel auf dem Schreibtisch: Karteikarten, Lernplan ----------------
  const KARTEN = [['§ 119 – wann anfechtbar?', 'Irrtum über Inhalt oder Erklärung.'], ['Minderjährige – was geht ohne Einwilligung?', 'Nur, was lediglich rechtlich vorteilhaft ist. § 107.'], ['§ 823 I – Schema?', 'Rechtsgut, Handlung, Kausalität, Rechtswidrigkeit, Verschulden.']];
  async function karteikarten(arg) {
    const el = $('#karteikarten');
    if (arg === 'aus') { el.classList.remove('an', 'wartet'); await warte(.4); return; }
    zeigeTextbox(false);
    const nur = arg === 'auto' ? 1 : 3;
    el.innerHTML = KARTEN.slice(0, nur).map((k, i) => `<div class="kk" style="--i:${i}"><div class="kk-in"><div class="kk-v"><small>${i + 1} / ${nur === 1 ? 3 : 3}</small>${k[0]}</div><div class="kk-r">${k[1]}</div></div></div>`).join('');
    el.classList.toggle('einzeln', nur === 1); void el.offsetWidth; el.classList.add('an'); Ton.spiele('blaettern', { vol: .5 }); await warte(.7);
    const ks = [...el.querySelectorAll('.kk')];
    for (let i = 0; i < ks.length; i++) {
      if (arg === 'auto') await warte(.5);          // sie dreht sich von selbst um, bevor man tippen kann
      else { ks[i].classList.add('dran'); el.classList.add('wartet'); await tippOder(3000); el.classList.remove('wartet'); ks[i].classList.remove('dran'); }
      ks[i].classList.add('um'); Ton.spiele(arg === 'auto' ? 'blaettern' : 'haken', { vol: arg === 'auto' ? .35 : 1 }); await warte(.55);
    }
    await warte(.6);
  }
  async function lernplan(t) {
    const el = $('#lernplan');
    if (t[0] === 'an') { el.querySelectorAll('li').forEach(l => l.classList.remove('ok', 'durch', 'blick')); el.classList.add('an'); Ton.spiele('blaettern', { vol: .5 }); await warte(.6); return; }
    if (t[0] === 'aus') { el.classList.remove('an'); el.querySelectorAll('li').forEach(l => l.classList.remove('blick')); await warte(.5); return; }
    // V8.5: Stand zeigen, ohne neu zu schreiben: @lernplan stand ok1 ok2 durch3 … / @lernplan blick 4
    if (t[0] === 'stand') { el.querySelectorAll('li').forEach(l => l.classList.remove('ok', 'durch', 'blick')); t.slice(1).forEach(x => { const m = x.match(/^(ok|durch)(\d)$/); const li = m && el.querySelectorAll('li')[+m[2] - 1]; if (li) li.classList.add(m[1]); }); el.classList.add('an'); Ton.spiele('blaettern', { vol: .4 }); await warte(.6); return; }
    if (t[0] === 'blick') { const li = el.querySelectorAll('li')[(+t[1] || 1) - 1]; if (li) li.classList.add('blick'); await warte(.4); return; }
    if (t[0] === 'haken') { const li = el.querySelectorAll('li')[(+t[1] || 1) - 1]; if (li) { li.classList.add('ok'); Ton.spiele('stift', { vol: .7 }); Ton.spiele('haken', { vol: .8 }); } await warte(.5); }
    if (t[0] === 'streich') { const li = el.querySelectorAll('li')[(+t[1] || 1) - 1]; if (li) { li.classList.add('durch'); Ton.spiele('PR3_stift', { dauer: .5, vol: .9 }); } await warte(.9); }
  }

  // ---------------- Mias Lied: Lichtshow im Takt ----------------
  const MIA_BEATS = [36.966, 37.314, 37.64, 37.988, 38.313, 38.638, 38.986, 39.311, 39.636, 39.985, 40.31, 40.658, 40.983, 41.308, 41.657, 41.982, 42.307, 42.655, 42.98, 43.305, 43.654, 43.979, 44.327, 44.652, 44.977, 45.325, 45.65, 45.976, 46.301, 46.626, 46.974, 47.322, 47.647, 47.996, 48.321, 48.646, 48.971, 49.319, 49.644, 49.993, 50.318, 50.643, 50.968, 51.316, 51.641, 51.989, 52.315, 52.64, 52.988, 53.313, 53.638];
  // V9.3f (Patrick 27.11.): Montage in zwei Teilen – Teil 1: Daumenkino, dann der Ausraster; Schwarzbild (Musik gedimmt); Teil 2: letzte Eskalation. Der Song läuft durch, Anfang und Ende wie vorher.
  const MIA_TEIL1_BIS = 28, MIA_TEIL2_AB = 38;   // Schlag-Nummern
  async function montage(arg = '') {
    const g = gen; const teil = arg === '2' ? 2 : 1;
    const DK = ['MD2', 'MD1', 'MD2', 'MD3', 'MD2', 'MD4'];
    if (!schnell && Ton.bereitFuer) { await Ton.bereitFuer('mia'); pruef(g); }
    if (teil === 1 && !schnell) {
      const pos = Ton.miaPos();
      if (pos < 0) { Ton.musik('mia', '29.2'); Ton.musikStufe('dumpf'); }
      else if (pos > 31.5 || pos < 27.5) Ton.miaSpring(29.2);
      Ton.crescendo(6.8, 'laut');
      $('#schwarz').classList.remove('langsam'); $('#schwarz').style.transition = 'opacity 1.6s ease'; $('#schwarz').classList.remove('an');
      await zeigeBild(DK[0], 'schnitt');
      kamera.style.transition = 'transform .65s ease'; kamera.style.transform = 'scale(1.02)';
      let f = 1;
      if (V.mittanzen && Probe.an('tanzen') && !spul.an) { const s = []; for (let t = 29.9; t < MIA_BEATS[0] - .35; t += .675) s.push(t);   // PROBE tanzen
        Tanz.start(s, MIA_BEATS[0] - .3, gut => { if (g !== gen) return; zeigeBild(DK[++f % DK.length], 'schnitt'); const x = (f % 2 ? 1 : -1) * (gut ? 1.1 : 2.4);
          kamera.style.transition = 'none'; kamera.style.transform = `scale(${(1.07 + Tanz.treffer * .012 + (gut ? .035 : 0)).toFixed(3)}) translateX(${x}%) rotate(${(x * (gut ? .5 : 1.1)).toFixed(2)}deg)`; void kamera.offsetWidth;
          kamera.style.transition = 'transform .5s cubic-bezier(.2,.8,.2,1)'; kamera.style.transform = `scale(${(1.05 + Tanz.treffer * .012).toFixed(3)}) translateX(${x * .4}%)`; }); }
      for (let t = 29.9; t < MIA_BEATS[0] - .35; t += .675) {
        if (Ton.miaPos() >= 0 && Ton.miaPos() > t + .25) continue;
        while (Ton.miaPos() >= 0 && Ton.miaPos() < t - .02) { await new Promise(r => setTimeout(r, 12)); pruef(g); }
        if (Ton.miaPos() < 0) break;
        pruef(g); if (Tanz.eben()) continue;
        const fortschritt = Math.max(0, Math.min(1, (t - 29.2) / (MIA_BEATS[0] - 29.2)));
        await zeigeBild(DK[f % DK.length], 'weich');
        kamera.style.transition = 'transform .62s ease';
        kamera.style.transform = `scale(${(1.02 + fortschritt * .07 + (f % 2) * .015).toFixed(3)})`;
        f++;
      }
      while (Ton.miaPos() >= 0 && Ton.miaPos() < MIA_BEATS[0] - .025) { await new Promise(r => setTimeout(r, 8)); pruef(g); }
      $('#schwarz').style.transition = '';
    }
    if (teil === 2 && !schnell) {
      if (Ton.miaPos() < 0) Ton.musik('mia', String(Math.max(0, MIA_BEATS[MIA_TEIL2_AB] - .4)));
      Ton.crescendo(.8, 'laut');
    }
    const von = teil === 1 ? 0 : MIA_TEIL2_AB, bis = teil === 1 ? MIA_TEIL1_BIS : MIA_BEATS.length;
    if (schnell) vz += (teil === 1 ? 6.8 : 0) + (MIA_BEATS[Math.min(bis, MIA_BEATS.length) - 1] - MIA_BEATS[von]);
    const folge = ['MM01', 'MK1', 'MM03', 'MM05', 'MK2', 'MM06', 'MM02', 'MM08', 'MK3', 'MM07', 'MM01', 'MM09', 'MM03', 'MK1', 'MM05', 'MM06', 'MK2', 'MM02', 'MM08', 'MM07', 'MK3', 'MM09', 'MM05', 'MM01'];
    const schritte = []; let i = von;
    while (i < bis) {
      const doppel = teil === 1 && i < 8;
      const alle = [...new Set(folge)]; const letzte = schritte.slice(-5).map(x => x[1]); const frei = alle.filter(c => !letzte.includes(c));
      schritte.push([MIA_BEATS[i], frei[Math.random() * frei.length | 0]]);
      i += doppel ? 2 : 1;
    }
    const weiss = $('#weiss'); const strobo = $('#strobo');
    let n = 0; const jetzt = teil === 2 && !schnell ? Ton.miaPos() : -1;
    let grauZahl = 0;   // Patrick 27.11.: in der schnellen Montage zwei bis drei Bilder kurz ganz grau
    for (const [zeit, code] of schritte) {
      if (jetzt >= 0 && zeit < jetzt) continue;
      if (!schnell) { while (Ton.miaPos() >= 0 && Ton.miaPos() < zeit - .025) { await new Promise(r => setTimeout(r, 8)); } }
      pruef(g); n++;
      { const grau = !schnell && teil === 1 && n >= 4 && grauZahl < 3 && Math.random() < .16; if (grau) grauZahl++; welt.style.transition = 'none'; const bunt = !schnell && teil === 2 && Math.random() < .45; welt.style.filter = grau ? 'saturate(.2)' : bunt ? `hue-rotate(${[35, 110, 190, 270, 320][Math.random() * 5 | 0]}deg) saturate(1.8) brightness(1.12)` : ''; }   // Patrick 28.11.: Lichtshow – kräftige Farben zwischen den Bildern
      await zeigeBild(code, 'schnitt');
      const z = 1.06 + Math.random() * (teil === 2 ? .34 : .26), x = (Math.random() - .5) * (teil === 2 ? 12 : 9), y = (Math.random() - .5) * 6, r = (Math.random() - .5) * (teil === 2 ? 7 : 5);
      kamera.style.transition = 'none'; kamera.style.transform = `scale(${z + .06}) translate(${x}%,${y}%) rotate(${r}deg)`; void kamera.offsetWidth;
      kamera.style.transition = 'transform .32s cubic-bezier(.2,.8,.2,1)'; kamera.style.transform = `scale(${z}) translate(${x * .8}%,${y * .8}%) rotate(${r * .6}deg)`;
      welt.classList.remove('spiegel');
      if (Math.random() < (teil === 2 ? .55 : .42)) { weiss.classList.remove('an', 'kurz'); void weiss.offsetWidth; weiss.classList.add('an', 'kurz'); }
      if (!schnell && Math.random() < (teil === 2 ? .32 : .18)) { const m = 1 + (Math.random() * 2 | 0); for (let k = 1; k <= m; k++) setTimeout(() => { if (g !== gen) return; strobo.classList.remove('an'); void strobo.offsetWidth; strobo.classList.add('an'); }, 80 + k * 95); }
      B.style.setProperty('--farbe', ['#ff3fa4', '#7a5cff', '#00d1ff', '#ffb000'][Math.random() * 4 | 0]);
      if (schnell) await warte(.05);
    }
    welt.style.transition = ''; welt.style.filter = '';   // Montage zu Ende: Farben normal
    if (teil === 2) { welt.classList.remove('spiegel'); kamera.style.transition = 'transform .6s ease'; kamera.style.transform = ''; }
  }

  // ---------------- Lebendige Umgebung ----------------
  // Regen auf der Straße, Staub im Prüfungsraum, ab und zu Autolicht über die Zimmerdecke. Alles leise und klein.
  const partikel = $('#partikel'), pctx = partikel.getContext('2d'); partikel.width = 960; partikel.height = 540;
  let pModus = '', pTeile = [], pLauf = false, autoT = null;
  let aktCodeNeu = '';
  function umgebung(e) {
    const st = (e && e.stimmung) || ''; B.classList.toggle('hinaus', st === 'balkon');   // N60: Blick durch die Balkontür (N36Z), da ist kein Partylicht
    B.classList.toggle('nachtlicht', ['nacht', 'zimmer', 'balkon', 'strasse', 'flur', 'party', 'bad'].includes(st));   // V8.9: Handyschein im Dunkeln stärker
    pModus = st === 'strasse' ? 'regen' : st === 'pruefung' ? 'staub' : st === 'balkon' ? 'atem' : (e && /^(N35|MM|MK|MIA_)/.test(e.code || aktCodeNeu)) ? 'konfetti' : '';
    if (pModus && !pLauf) { pLauf = true; requestAnimationFrame(pSchritt); }
    clearTimeout(autoT); const al = $('#autolicht'); al.classList.remove('faehrt'); al.querySelectorAll('i').forEach(x => x.getAnimations().forEach(a => a.cancel()));
    if (['zimmer', 'nacht'].includes(st) && e && e.datei) { const f = () => { if (!aktBild || !['zimmer', 'nacht'].includes(aktBild.stimmung)) return; lichtEreignis(aktBild.stimmung); autoT = setTimeout(f, 20000 + Math.random() * 30000); }; autoT = setTimeout(f, 7000 + Math.random() * 9000); }
  }
  // V8.9 (Patrick 24.11., Animation 8): Licht von draußen ist jedes Mal anders – Autos mit warmem oder kaltem Licht, mal schnell, mal langsam,
  // von links oder rechts, manchmal zwei hintereinander; nachts zieht selten eine Wolke vor den Mond (Zimmer wird kurz minimal dunkler).
  function autoFahrt(verz = 0) {
    const al = $('#autolicht'); const i = document.createElement('i'); al.appendChild(i);
    const r = Math.random, links = r() < .55, dauer = 2600 + r() * 3200, kalt = r() < .4, breite = 18 + r() * 22, schraeg = (links ? -1 : 1) * (12 + r() * 26);
    const hell = .07 + r() * .07, oben = -25 + r() * 20, hoehe = 70 + r() * 40;
    const farbe = kalt ? `rgba(225,235,255,${hell})` : `rgba(255,232,196,${hell})`;
    Object.assign(i.style, { top: oben + '%', height: hoehe + '%', width: breite + '%', background: `linear-gradient(${links ? 100 : 80}deg,transparent,${farbe} 45%,${farbe} 55%,transparent)`, transform: `skewX(${schraeg}deg)`, opacity: 0, maskImage: 'linear-gradient(to bottom,transparent,#000 30%,#000 62%,transparent)', webkitMaskImage: 'linear-gradient(to bottom,transparent,#000 30%,#000 62%,transparent)' });
    const a = links ? '-45%' : '125%', b = links ? '125%' : '-45%';
    const ani = i.animate([{ left: a, opacity: 0 }, { opacity: 1, offset: .18 }, { opacity: .9, offset: .5 }, { opacity: 1, offset: .82 }, { left: b, opacity: 0 }], { duration: dauer, delay: verz, easing: r() < .5 ? 'ease-in-out' : 'linear' });
    ani.onfinish = ani.oncancel = () => i.remove();
  }
  function lichtEreignis(st) {
    const r = Math.random();
    if (st === 'nacht' && r < .35) { welt.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(.9)', offset: .35 }, { filter: 'brightness(.92)', offset: .65 }, { filter: 'brightness(1)' }], { duration: 7000 + Math.random() * 4000, easing: 'ease-in-out' }); return; }
    // Autolicht automatisch aus (Patrick 24.11.: ergibt im Bild keinen Sinn)
  }
  // N44 (26.12.): Philips Handy zeigt 120 Bilder pro Sekunde, feste Schritte je Bild liefen dort doppelt so schnell. k = vergangene Zeit in 60stel Sekunden, 0 = dieses Bild auslassen
  let pZeit = 0;
  function pSchritt(jetzt) {
    const dt = jetzt - pZeit; if (dt < 12) { requestAnimationFrame(pSchritt); return; } pZeit = jetzt; const k = dt > 250 ? 1 : Math.min(3, dt / 16.67);
    const W = partikel.width, H = partikel.height; pctx.clearRect(0, 0, W, H);
    if (!pModus) { pTeile = []; pLauf = false; return; }
    if (Handy.offen && pModus !== 'regen') { pTeile = []; requestAnimationFrame(pSchritt); return; }   // V8.8 (G20): Schleife läuft weiter
    const ziel = pModus === 'regen' ? 90 : pModus === 'staub' ? 26 : pModus === 'konfetti' ? 70 : 0;
    while (pTeile.length < ziel) pTeile.push({ x: Math.random() * W, y: Math.random() * H, v: pModus === 'regen' ? 7 + Math.random() * 5 : .08 + Math.random() * .15, a: Math.random(), w: Math.random() * 6.28 });
    if (pTeile.length > ziel) pTeile.length = ziel;
    if (pModus === 'regen') { pctx.strokeStyle = 'rgba(190,210,235,.22)'; pctx.lineWidth = 1; pctx.beginPath(); pTeile.forEach(t => { t.y += t.v * k; t.x -= t.v * .18 * k; if (t.y > H) { t.y = -10; t.x = Math.random() * W * 1.1; } pctx.moveTo(t.x, t.y); pctx.lineTo(t.x + 2.2, t.y - 11); }); pctx.stroke(); }
    if (pModus === 'konfetti') pTeile.forEach((t, i) => { t.w += .03 * k; t.y += (t.v * 7 + .6) * k; t.x += Math.sin(t.w) * .8 * k; if (t.y > H) { t.y = -10; t.x = Math.random() * W; } pctx.save(); pctx.translate(t.x, t.y); pctx.rotate(t.w * 2); pctx.fillStyle = ['#ff6fb5', '#ffd25a', '#7fd8ff', '#b388ff', '#ffffff', '#8dffb0'][i % 6]; pctx.globalAlpha = .75; pctx.fillRect(-3, -1.6, 6, 3.2 * Math.abs(Math.cos(t.w * 1.7)) + .6); pctx.restore(); });
    if (pModus === 'staub') pTeile.forEach(t => { t.w += .006 * k; t.x += Math.sin(t.w) * .15 * k; t.y -= t.v * k; if (t.y < 0) { t.y = H; t.x = Math.random() * W; } pctx.fillStyle = `rgba(255,245,220,${.12 + .12 * Math.sin(t.w * 3 + t.a * 6)})`; pctx.fillRect(t.x, t.y, 1.6, 1.6); });
    if (pModus === 'atem' && Atem.an()) { Atem.schritt(pctx, partikel, aktBild, (aktBild && aktBild.el) || welt.lastElementChild); requestAnimationFrame(pSchritt); return; }   // PROBE atem
    if (pModus === 'atem' && Math.random() < .004 * k && !pTeile.length) pTeile.push({ x: W * .5, y: H * .98, r: 10, a: .16 });
    if (pModus === 'atem') pTeile = pTeile.filter(t => { t.y -= .35 * k; t.r += .5 * k; t.a -= .0012 * k; if (t.a <= 0) return false; const g = pctx.createRadialGradient(t.x, t.y, 0, t.x, t.y, t.r); g.addColorStop(0, `rgba(230,235,245,${t.a})`); g.addColorStop(1, 'rgba(230,235,245,0)'); pctx.fillStyle = g; pctx.fillRect(t.x - t.r, t.y - t.r, t.r * 2, t.r * 2); return true; });
    requestAnimationFrame(pSchritt);
  }
  // Partylicht im Takt der Musik (Bass), nur auf der Party
  let taktAlt = -1, taktZeit = 0; const taktZiele = [$('#licht'), welt];
  (function takt(jetzt = 0) {
    if (jetzt && jetzt - taktZeit < 12) { requestAnimationFrame(takt); return; } taktZeit = jetzt;   // N44: 120-Hz-Handys, das gleitende Mittel in Ton.pegel rechnet mit 60 Bildern pro Sekunde
    // 30.11. (Ruckeln Tablet/iPhone): --beat nur an die zwei Ebenen, die es nutzen, und nur bei Änderung – vorher wurde jedes Bild die ganze Bühne neu berechnet
    const v = partyAn && Ton.bereit ? Math.round(Ton.pegel() * 50) / 50 : 0;
    if (v !== taktAlt) { taktAlt = v; taktZiele.forEach(z => z && z.style.setProperty('--beat', v)); if (Probe.an('licht')) textbox.style.setProperty('--beat', v); }
    requestAnimationFrame(takt);
  })();

  // ---------------- Kapitelkarte, Abzeichen ----------------
  let letzterCountdown = null, ersteKarte = true;
  // W03 (Patrick 28.11.): welches Bild kommt nach der Karte als Nächstes, noch bevor Text oder eine Wahl kommt? (folgt @wenn/->)
  function bildVorText() {
    let i = pc + 1, n = 0;
    while (i < prog.length && n++ < 120) {
      const p = prog[i];
      if (p.t === 'cmd') { if (p.name === 'bild' || p.name === 'zeitraffer') return p.arg.split(/\s+/)[0]; if (p.name === 'rufe' || p.name === 'zurueck' || p.name === 'montage' || p.name === 'film' || p.name === 'ende_spiel') return null; i++; continue; }
      if (p.t === 'wenn') { let ja = false; try { ja = !!wert(p.cond); } catch (e) { return null; } i = ja ? i + 1 : (p.sonst !== undefined ? p.sonst : p.ende) + 1; continue; }
      if (p.t === 'sonst') { i = p.ende + 1; continue; }
      if (p.t === 'ende' || p.t === 'label') { i++; continue; }
      if (p.t === 'sprung') { const z = labels[p.ziel]; if (z == null) return null; i = z; continue; }
      return null;
    }
    return null;
  }
  // Philip 28.11. (⚑17): „nach dem Schwarzbild kommt kurz das Bild von davor“ – eigentlich: Handy geht weg, das alte Bild steht kurz da,
  // DANN wird es schwarz. Der nächste sichtbare Befehl (Einstellungen, Töne, Sprünge übersprungen) wird hier vorab gesucht.
  const UNSICHTBAR = ['setze', 'raum', 'loop', 'uhr', 'stille', 'musik', 'ton', 'ton!', 'effekt', 'abzeichen', 'lernstand', 'punkt'];
  function naechsterSichtbarer() {
    let i = pc + 1, n = 0;
    while (i < prog.length && n++ < 60) {
      const p = prog[i];
      if (p.t === 'cmd') { if (UNSICHTBAR.includes(p.name)) { i++; continue; } return p; }
      if (p.t === 'wenn') { let ja = false; try { ja = !!wert(p.cond); } catch (e) { return null; } i = ja ? i + 1 : (p.sonst !== undefined ? p.sonst : p.ende) + 1; continue; }
      if (p.t === 'sonst') { i = p.ende + 1; continue; }
      if (p.t === 'ende' || p.t === 'label') { i++; continue; }
      if (p.t === 'sprung') { const z = labels[p.ziel]; if (z == null) return null; i = z; continue; }
      return null;
    }
    return null;
  }
  function naechstesBild() { for (let i = pc + 1; i < prog.length; i++) { const p = prog[i]; if (p.t === 'cmd' && p.name === 'bild') return p.arg.split(/\s+/)[0]; if (p.t === 'cmd' && p.name === 'zeitraffer') return p.arg.split(/\s+/)[0]; if (p.t === 'wahl') return null; } return null; }
  let karteUhr = null;
  async function karte(arg) {
    let t = arg; const vorher = V.uhr, kurz = arg.startsWith('kurz '); if (kurz) t = arg = arg.slice(5);   // Philip 29.11.: Uhrzeit nur kurz, ohne Tippen
    if (arg.startsWith('auto')) { const z = zeit(arg.slice(4).trim()); V.uhr = Math.max(V.uhr, z); const d = Math.floor(V.uhr / 1440); t = `${TAGE[d]}. ${uhrText()}. Noch ${Math.floor((PRUEFUNG - V.uhr) / 60)} Stunden.`; zeigeUhr(); }
    zeigeTextbox(false); Handy.zu();
    merke({ n: '', t, g: false, k: 1 });
    // Aufbau: Tag/Datum klein · Uhrzeit groß · „Noch … Stunden“ zählt herunter. Dahinter ahnt man den nächsten Ort.
    const m = t.match(/^(.*?)\.\s*(\d{1,2}:\d{2})\.?\s*(Noch\s+(\d+)\s+(\S+?)\.?)?$/);
    const k = $('#karte'), tag = k.querySelector('.k-tag'), uhr = k.querySelector('.k-uhr'), noch = k.querySelector('.k-noch'), hg = k.querySelector('.k-hg');
    const nb = naechstesBild(), ne = nb && eintrag(nb); hg.style.backgroundImage = ne && ne.datei ? `url(${ne.datei})` : 'none'; Breit.saeume(hg, ne && ne.datei);
    tag.textContent = m ? m[1] : t; uhr.innerHTML = m ? [...m[2]].map((c, i) => `<span style="animation-delay:${.25 + i * .07}s">${c}</span>`).join('') : '';
    const zahl = m && m[4] ? +m[4] : null, einheit = m && m[5] ? m[5] : '';
    // Gemini Samstag 5 (Philip 29.11.): zählt die Karte herunter, steht anfangs schon der alte Wert da (nicht erst der Zielwert, der dann hochspringt)
    const zaehlt = zahl !== null && !schnell && letzterCountdown;
    const vonWert = zaehlt ? (letzterCountdown.e === einheit ? letzterCountdown.z : zahl + (einheit.startsWith('Minute') ? 7 : 3)) : zahl;
    noch.textContent = zahl !== null ? `Noch ${vonWert} ${einheit}` : '';
    // PROBE uhrwerk: die Uhr rollt vom letzten Zeitpunkt zum neuen
    const tagNr = m ? TAGE.findIndex(x => m[1].startsWith(x)) : -1, nach = zahl !== null && tagNr >= 0 ? tagNr * 1440 + zeit(m[2]) : null, rollt = nach !== null && !schnell && Bewegung.uhrwerk.an();
    let von = 0; if (rollt) { von = Math.max(vorher < nach ? vorher : -1, karteUhr !== null && karteUhr < nach ? karteUhr : -1); if (von < 0) von = ersteKarte ? nach : nach - 180; Bewegung.uhrwerk.stelle(k, uhr, noch, von, tagNr); } else Bewegung.uhrwerk.weg(k);
    if (nach !== null) karteUhr = nach;
    const erste = ersteKarte && pc < labels['K1']; ersteKarte = false;   // V8.8 (G5): Vorspann nur am echten Anfang, nicht nach einem Sprung
    k.classList.remove('an', 'langsam'); void k.offsetWidth;
    if (erste && schnell) vz += 5.5;
    if (erste && !schnell) {
      // Vorspann: der Hauptsong läuft erst eine Weile allein, dann kommt die erste Karte ganz langsam
      Ton.intro(); k.classList.add('vorspann'); if (m) Bewegung.doppelpunkt.an(k); await warte(5.5); k.classList.add('langsam');
    }
    k.classList.add('an'); await warte(erste ? 2.4 : 1);
    if (rollt) { if (nach > von) { const g = gen; await Bewegung.uhrwerk.rolle(k, uhr, noch, von, nach, () => Ton.spiele('uhr', { dauer: .12, vol: .25 }), () => g === gen); pruef(g); await warte(.3); } }
    else if (zaehlt) {
      const von = vonWert;
      const schritte = Math.max(1, Math.min(12, von - zahl));
      for (let i = 1; i <= schritte; i++) { noch.textContent = `Noch ${Math.round(von - (von - zahl) * i / schritte)} ${einheit}`; noch.classList.remove('tick'); void noch.offsetWidth; noch.classList.add('tick'); Ton.spiele('uhr', { dauer: .12, vol: .25 }); await warte(.09 + i * .012); }
    }
    if (zahl !== null) letzterCountdown = { z: zahl, e: einheit };
    await abzeichenZeigen();
    if (kurz) await warte(1.3); else { await warte(erste ? 2.2 : 1.2); await tippOder(2500); } Ton.introAus(erste ? 6 : 2.4);
    // W03 (Patrick 28.11., „Er spannt schon wieder im Bett“): kommt nach der Karte ein anderes Bild, blendet die Karte in Schwarz aus
    // (nicht zurück auf das alte Bild, das dann hart umspringt). Das neue Bild kommt danach aus dem Schwarz.
    { const nb2 = bildVorText(); if (nb2 && (!aktBild || nb2 !== aktBild.code)) { const sw = $('#schwarz'); sw.style.transition = 'none'; sw.classList.add('an'); void sw.offsetWidth; sw.style.transition = ''; } }
    k.classList.remove('an', 'vorspann'); await warte(erste ? 1.6 : .8); Bewegung.doppelpunkt.weg(k);
  }
  function abzeichen(name) { if (!S.abz.includes(name)) { S.abz.push(name); speichere(S); abzQueue.push(name); if (!abzNeu.includes(name)) abzNeu.push(name); } }
  function abzeichenSofort(n, unter) {
    const t = $('#toast'); const st = (typeof ABZ_STIL !== 'undefined' && ABZ_STIL[n]) || ['★', '#ffcf4a', '#ff7a2f'];
    t.innerHTML = `<span class="ic bunt" style="background:linear-gradient(135deg,${st[1]},${st[2]})">${st[0]}</span><div><small style="color:#aaa;font-size:24px">Abzeichen freigeschaltet</small><br>${n}${unter ? `<br><i style="font-size:26px;color:#ddd">${unter}</i>` : ''}</div>`;
    t.classList.add('an'); Ton.spiele('abzeichen'); clearTimeout(abzeichenSofort.t); abzeichenSofort.t = setTimeout(() => t.classList.remove('an'), (unter ? 3600 : 2400) * (schnell ? .08 : 1));
  }
  async function abzeichenZeigen() {
    while (abzQueue.length) {
      const n = abzQueue.shift(); const t = $('#toast'); const st = (typeof ABZ_STIL !== 'undefined' && ABZ_STIL[n]) || ['★', '#ffcf4a', '#ff7a2f']; t.innerHTML = `<span class="ic bunt" style="background:linear-gradient(135deg,${st[1]},${st[2]})">${st[0]}</span><div><small style="color:#aaa;font-size:24px">Abzeichen freigeschaltet</small><br>${n}</div>`;
      t.classList.add('an'); Ton.spiele('abzeichen'); await warte(2.2); t.classList.remove('an'); await warte(.4);
    }
  }
  function toast(txt, ms = 2000, vorn) { if (flug) return; const t = $('#toast'); t.innerHTML = txt; t.classList.toggle('vorn', !!vorn); t.classList.add('an'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('an'), ms); }

  // ---------------- Befehle ----------------
  async function befehl(ins) {
    const a = ersetze(ins.arg || ''); const teile = a.split(/\s+/).filter(Boolean);
    if (/^(benachrichtigung|nachricht!?|foto|video|schreibt|tippe)$/.test(ins.name)) { blick.neu++; if (blick.offen) blickZu(true); }
    switch (ins.name) {
      case 'setze': {
        const m = a.match(/^([\wÄÖÜäöüß]+)\s*(=|\+|-)?\s*(.*)$/); if (!m) break;
        if (!m[2]) V[m[1]] = true; else if (m[2] === '=') V[m[1]] = wert(m[3]); else V[m[1]] = (V[m[1]] || 0) + (m[2] === '+' ? 1 : -1) * (m[3] ? wert(m[3]) : 1);
        if (m[1] === 'uhr_zeigen') zeigeUhr(); if (m[1] === 'lernstand' && !schnell) Buch.stand(V); break;   // PROBE buch
      }
      case 'text': { const m = ins.arg.match(/^(\w+)\s*=\s*(.*)$/); if (m) TEXTE[m[1]] = m[2]; break; }
      case 'abzeichenliste': ABZ = ins.arg.split('|').map(s => s.trim()); break;
      case 'gruppe': { const [n, m] = ins.arg.split('|').map(s => s.trim()); Handy.setGruppe(n, m); break; }
      case 'verlauf': { const [n, tag, z, rest] = Probe.wort(ins.arg).split('|').map(s => s.trim()); const m = rest.match(/^([^:]+):\s*(.*)$/); Handy.alt(n, tag, z, m[1].trim(), m[2]); break; }
      case 'kapitel': kapitelZeiten.push({ n: a, t: performance.now() }); break;
      case 'pfad': pfad.push(a); pfadPlus = false; break;
      case 'pfad+': if (pfadPlus) pfad[pfad.length - 1] += ' + ' + a; else pfad.push(a); pfadPlus = true; break;
      case 'abzeichen': abzeichen(a); break;
      // V9.1 (Patrick 26.11., A6): sofort zeigen (nicht erst bei der nächsten Kapitelkarte), optional mit Unterzeile: @abzeichen! Name | Unterzeile
      case 'abzeichen!': { const [n, unter] = a.split('|').map(x => x.trim()); abzeichen(n); const i = abzQueue.indexOf(n); if (i >= 0) abzQueue.splice(i, 1); abzeichenSofort(n, unter); break; }
      case 'uhr': {
        if (a.startsWith('zeigen')) { if (a.includes('sofort')) { uhrEl.style.transition = 'none'; setTimeout(() => uhrEl.style.transition = '', 50); } V.uhr_zeigen = true; zeigeUhr(); break; }
        if (a === 'aus' || a === 'verstecken') { V.uhr_zeigen = false; zeigeUhr(); break; }
        if (teile[0] === 'mind') { V.uhr = Math.max(V.uhr, zeit(teile.slice(1).join(' '))); zeigeUhr(); break; }
        if (teile[0] === 'springe') { await uhrSpringe(zeit(teile.slice(1).join(' '))); break; }
        if (teile[0] === 'laufen') { await uhrLaufen(zeit(teile.slice(1).join(' '))); break; }
        if (a === 'blick') { V.uhr_zeigen = true; zeigeUhr(); if (!schnell) { uhrEl.classList.remove('blick'); void uhrEl.offsetWidth; uhrEl.classList.add('blick'); } break; }   // PROBE vormittag: er schaut auf die Uhr
        if (a.startsWith('+')) { uhrPlus(+wert(a.slice(1)) || 0); break; }   // Patrick 26.11. (B8): kurze Sprünge laufen sichtbar (im Hintergrund, hält nichts auf)
        { const z = zeit(a); if (!(V.uhr > z && V.uhr - z <= blickPlus)) V.uhr = z; blickPlus = 0; } zeigeUhr(); break;   // V9.3: Handy-Minuten nicht wieder zurückdrehen
      }
      case 'karte': PR('karte', a); await karte(a); break;
      case 'bild': { const gt = teile.find(x => x.startsWith('+gesicht=')); const m = teile.slice(1).find(x => !x.startsWith('+')) || ''; if ((m === 'geste' && LYNN_POSEN.includes(teile[0])) || LYNN_POSEN.includes(teile[0]) || teile[0] === 'N14ru' || teile[0] === 'N14c') gesteGeskriptet = true; await zeigeBild(teile[0], Probe.modus(teile[0], m), gt ? gt.slice(9) : ''); break; }
      case 'schwarz': if (a === 'sehrlangsam') { zeigeTextbox(false); const sw = $('#schwarz'); sw.classList.remove('langsam'); sw.style.transition = 'opacity 3.2s ease-in-out'; welt.style.setProperty('--schwarzzeit', '3.3s'); sw.classList.add('an'); await warte(3.4); sw.style.transition = ''; welt.style.removeProperty('--schwarzzeit'); break; }   // Philip 29.11.: Lynn-Ende, Zimmer ganz langsam weg
      zeigeTextbox(false); $('#schwarz').classList.toggle('langsam', a === 'langsam'); $('#schwarz').style.transition = a === 'schnitt' ? 'none' : ''; $('#schwarz').classList.add('an'); await warte(a === 'langsam' ? 1.8 : a === 'schnitt' ? .05 : .5); $('#schwarz').style.transition = ''; break;
      case 'zeitraffer': if (!schnell) {   // ⚑1 (Philip 28.11.): am Handy kam der Woosh vor dem (noch ladenden) Bild → erst alle Bilder fertig laden und dekodieren, dann Ton und Bild gleichzeitig
          const fertig = teile.map(c => lade(eintrag(c).datei));
          await Promise.race([Promise.all(fertig), new Promise(r => setTimeout(r, 6000))]); }
        for (const c of teile) { Ton.spiele('whoosh_kurz', { vol: .7 }); await zeigeBild(c, 'schnitt'); Ton.spiele('uhr', { dauer: .5, vol: .5 }); await warte(.95); } break;
      case 'gesicht': { const lang = teile.includes('langsam'); const w = teile.find(x => /^\d*\.?\d+$/.test(x)); if (teile[0] === 'aus') gesicht(null, false, lang); else gesicht(teile[0], true, lang); if (w) await warte(+w); break; }
      case 'montage': await montage(a); break;
      case 'stempel': { // V8.9: 5,0 groß, rot, hässlich draufstempeln
        // V8.9 (Patrick 24.11.): liegt die Klausur da, landet der Stempel unten rechts auf dem Blatt (statt der Rotstift-5,0) und bleibt, bis das Blatt weg ist
        const kl = $('#klausur'); const aufBlatt = kl.classList.contains('an');
        const st = document.createElement('div'); st.id = 'stempel'; st.textContent = a || '5,0'; if (aufBlatt) { st.classList.add('blatt'); kl.appendChild(st); } else B.appendChild(st);
        void st.offsetWidth; st.classList.add('an'); await warte(.22); Ton.spiele('stempel', { vol: 1.6 }); kamera.classList.remove('ruck'); void kamera.offsetWidth; kamera.classList.add('ruck');
        await warte(1.4); if (!aufBlatt) setTimeout(() => st.remove(), 4000); break;
      }
      case 'klausur': if (a === 'haken') { // V9.3 (Patrick 27.11.): er hakt „Kausalität?!“ auf der alten Klausur ab
          const kl = $('#klausur'); let h = kl.querySelector('.kl-haken'); if (!h) { h = document.createElement('div'); h.className = 'kl-haken'; h.innerHTML = '<svg viewBox="0 0 60 50"><path d="M5 27 L22 44 L56 5"/></svg>'; kl.appendChild(h); }
          void h.offsetWidth; h.classList.add('an'); Ton.spiele('haken'); await warte(.6); break; }
        $('#klausur').classList.toggle('an', a !== 'aus'); if (a === 'aus') { const h = $('#klausur .kl-haken'); if (h) setTimeout(() => h.remove(), 600); } if (a === 'aus') { const st = $('#klausur #stempel'); if (st) setTimeout(() => st.remove(), 600); } if (a !== 'aus') { Ton.spiele('blaettern', { vol: .6 }); await warte(.4); } break;
      case 'karteikarten': await karteikarten(a); break;
      case 'lernplan': await lernplan(teile); break;
      case 'zuruf': { Ton.spiele('jubel', { vol: .9 }); kamera.classList.remove('ruck'); void kamera.offsetWidth; kamera.classList.add('ruck'); await text({ t: 'text', text: a, sprecher: 'Alle', schrei: true, auto: true, stil: '' }); await warte(.5); break; }
      case 'eingabe': zeigeTextbox(false); await Handy.rein(); await Handy.eintippen(a); break;
      case 'senden': zeigeTextbox(false); await Handy.abschicken(); await warte(.6); break;
      case 'loeschen': zeigeTextbox(false); await Handy.wegloeschen(); await warte(.3); break;
      case 'zettel': { const z = $('#zettel'); if (a === 'aus') z.classList.remove('an'); else { z.textContent = a; z.classList.add('an'); } break; }
      case 'effekt': PR('effekt', a); await effekt(teile[0], teile.slice(1).join(' ')); break;
      case 'party': party(a !== 'aus'); break;
      case 'shutdown': await shutdown(); break;
      case 'fenster_aus': await fensterAus(zeit(a)); break;
      case 'grossuhr': { const g = $('#grossuhr'); if (a === 'aus') g.classList.remove('an'); else { V.uhr = zeit(a); g.textContent = uhrText(); g.classList.add('an'); Ton.spiele('klick'); } break; }
      case 'leer': zeigeTextbox(false); break;  // V8.7: Textbox ausblenden (stille Momente ohne Text)
      case 'wahlzeit': { const [sek, ziel] = a.split(/\s+/); wahlFrist = { sek: +sek, ziel }; break; }   // PROBE zuspaet
      case 'warte': { let w = +a || 1; if (storyMin) { w = Math.max(w, storyMin); storyMin = 0; } await warte(w); break; }
      case 'analoguhr': await analoguhr(a); break;
      case 'film': await film(a); break;
      case 'schema': await schema(a); break;
      case 'tipp': await tippOder(Lesen.lesezeit('x'.repeat(45))); break;
      case 'ton': case 'ton!': {
        if (teile[0] === 'schritte' && Gehen.kam()) break;   // PROBE gehen: die eigenen Schritte waren schon zu hören
        if (teile[1] === 'aus') { Ton.stoppe(teile[0], .3); break; }   // Übergänge Ü5 (30.11.): @ton NAME aus – gemerkten Ton (z. B. PR3_stift) beenden
        let n = teile[0]; const o = { leise: teile.includes('leise'), dumpf: teile.includes('dumpf') };
        if (teile.includes('fenster')) { o.lp = 1100; o.vol = .8; }
        teile.forEach(x => { let m = x.match(/^ab(\d*\.?\d+)$/); if (m) o.ab = +m[1]; m = x.match(/^lp(\d+)$/); if (m) o.lp = +m[1]; m = x.match(/^vol(\d*\.?\d+)$/); if (m) o.vol = +m[1]; m = x.match(/^rate(\d*\.?\d+)$/); if (m) o.rate = +m[1]; m = x.match(/^(\d*\.?\d+)s$/); if (m) o.dauer = +m[1]; m = x.match(/^ein(\d*\.?\d+)$/); if (m) o.einblenden = +m[1]; m = x.match(/^aus(\d*\.?\d+)$/); if (m) o.ausblenden = +m[1]; });   // V8.9: ein4 = 4 s einblenden   // N29: „vol.4“ ohne Null davor wurde nicht erkannt, der Herzschlag spielte deshalb in voller Lautstärke
        if (n === 'bzzz_dumpf') { n = 'bzzz'; o.dumpf = true; o.phantom = true; }
        if (n === 'bzzz_doppel') { n = 'bzzz'; setTimeout(() => bzzz(Object.assign({}, o, { leise: true })), 520); }
        if (n === 'bzzz' && !o.phantom) bzzzMs = performance.now();
        if (n === 'wecker' || n === 'PR3_stift') o.merke = true;   // V8.9: der Haken beendet den Stift   // V8.9: Wecker hört auf, wenn er „Schlummern“ drückt
        const d = n === 'bzzz' ? bzzz(o) : Ton.spiele(n, o);
        if (n === 'aufbau_shutdown') aufbauEnde = sichtZeit() + (d || 8) * 1000;
        if (ins.name === 'ton!' && schnell) vz += (d || 0) + .8;
        if (ins.name === 'ton!' && !schnell) { textbox.classList.contains('an') && zeigeTextbox(false); await warte(d + .8); }
        break;
      }
      case 'endlos': {   // PROBE endlos: der Feed gehört dem Spieler, bis er das Handy weglegt
        if (!Probe.an('endlos')) break; if (schnell || spul.an) { V.uhr = (V.uhr || 0) + 35; V.endlos = 12; zeigeUhr(); break; }
        const g = gen; zeigeTextbox(false); await Handy.feedVor(); pruef(g); Handy.feed(true); await warte(.7); let zu = 0;
        V.endlos = await Endlos.los({ minuten: m => { if (g === gen) uhrPlus(m); }, knopf: f => { knoepfe([{ label: 'Handy weglegen.' }]).then(f, () => { }); },
          sag: t => { if (g !== gen) return; clearTimeout(zu); gedankeKurz(t); zu = setTimeout(() => { if (g === gen && Endlos.an) zeigeTextbox(false); }, 2600); } });
        clearTimeout(zu); pruef(g); wahlEl.innerHTML = ''; zeigeTextbox(false); break; }
      case 'groesser': if (V.mehr) { Rahmen.mehrVor(V.mehr); await tipp(); } break;   // PROBE groesser: nur Vorführung
      case 'saal': { const z = zeit(teile.slice(1).join(' ')); if (schnell) V.uhr = z; else { zeigeTextbox(false); const g = gen; await Saal.leeren(+teile[0], z, V, m => { if (g !== gen) return; V.uhr = m; zeigeUhr(); }); pruef(g); await warte(.9); Saal.weiter(); } zeigeUhr(); break; }   // PROBE saal
      case 'beide': if (schnell) break; if (teile[0] === 'an') { const g = gen; await Beide.zeige(teile[1], teile[2]); pruef(g); } else await Beide.zu(); break;   // PROBE beide
      case 'volumen': {   // PROBE volumen: das Foto lädt Stück für Stück
        const w = teile[0], n = +teile[1] || 0, ab = V.uhr, g = gen; if (schnell) { if (w === 'warten') { V.uhr = ab + n; zeigeUhr(); } if (w === 'aus') Volumen.weg(); break; }
        if (w === 'an') await Volumen.zeige(teile[1]); else if (w === 'bis') Volumen.bis(n, +teile[2] || 13); else if (w === 'halt') { zeigeTextbox(false); await Volumen.halt(); }
        else if (w === 'warten') { zeigeTextbox(false); await Volumen.warten(n, m => { if (g !== gen) return; V.uhr = ab + m; zeigeUhr(); }); pruef(g); V.uhr = ab + n; zeigeUhr(); } else { zeigeTextbox(false); await Volumen.zu(); } pruef(g); break; }
      case 'spalt': if (!schnell) Spalt.los(teile[0]); break;   // PROBE spalt
      case 'hinterdir': if (!schnell) { zeigeTextbox(false); const g = gen; await Hinterdir.los(); pruef(g); } break;   // PROBE hinterdir
      case 'hefte': if (!schnell) Flur.los(teile[0], V); break;   // PROBE flur
      case 'daneben': Daneben.stelle(teile[0] === 'an' && !schnell); break;   // PROBE daneben
      case 'buch': if (!schnell || teile[0] === 'flow') Buch.los(teile[0], teile[1], teile[2], V); break;   // PROBE buch
      case 'flur': { const d = Tuer.los(teile[0], teile[1], V); if (d && !schnell) await warte(d / 1000); break; }   // PROBE tuerlicht
      case 'raum': Ton.loop('raum_nacht', a === 'nacht'); Ton.loop('raum_tag', a === 'tag'); break;
      case 'loop': if (teile[1] === 'laut') { Ton.loopLaut && Ton.loopLaut(teile[0], +teile[2] || 1, +teile[3] || 1.5); break; } Ton.loop(teile[0], teile[1] !== 'aus'); break;   // @loop NAME laut 0.8 [SEK]
      case 'stille': Ton.stille(); break;
      case 'ausklingen': Ton.ausklingen(+a || 3); break;   // Philip 29.11.: Raumton/Schleifen weich aus (Lynn-Ende)
      case 'sofort': textSofort = true; break;
      case 'uebergang_lynn': await uebergangLynn(a || 'fliessend'); break;   // Philip 29.11.: nächster Text steht schon da (Lynn-Ende „Und?“)
      case 'musik': {
        if (teile[0] === 'aus') { Ton.musik('aus', teile[1]); break; }
        if (teile[0] === 'lied') { Ton.musik('lied', teile[1]); break; }
        { const lang = teile.includes('langsam'); const st = teile.slice(1).filter(x => x !== 'langsam').join(''); if (lang && st) { Ton.musik(teile[0], st); Ton.musikStufe(st, true); } else Ton.musik(teile[0], st); } break;
      }
      case 'banner': {
        const b = $('#banner'); if (a === 'aus') { b.classList.remove('an'); break; }
        const [app, t, x] = a.split('|').map(s => s.trim());
        if (app === 'WhatsApp') Handy.merkeNachricht(t, x || '');   // V8.8 (G65)
        const ic = Handy.appIcon ? Handy.appIcon(app) : ['#25d366', '✆', ''];
        b.innerHTML = `<span class="nic${ic[2] ? ' ' + ic[2] : ''}" style="width:64px;height:64px;font-size:32px;background:${ic[0]}">${ic[1]}</span><div><div class="t">${t}</div><div class="x">${x || ''}</div></div>`;
        b.classList.add('an'); await warte(.5); break;
      }
      case 'anruf_unbemerkt': { const m = $('#anrufmini'); if (a === 'aus') { m.classList.remove('an'); Ton.loop('klingel', false); Ton.stoppe('anruf'); } else { m.innerHTML = `<span style="font-size:40px">✆</span><span>${a}<br><small style="opacity:.7;font-size:24px">Eingehender Anruf</small></span>`; m.classList.add('an'); Ton.spiele('anruf', { dumpf: true, leise: true, dauer: 5.5, merke: true }); } break; }
      case 'vibrieren': { const n = +a || 4; let d = .7; for (let i = 0; i < n; i++) { bzzz(); if (aktBild && (aktBild.handy || aktBild.fernLicht) && !Handy.offen) effekt('handylicht', 'kurz');   /* V8.9: Leuchten nur, wenn das Handy im Bild liegt */ kamera.classList.remove('wackeln'); void kamera.offsetWidth; kamera.classList.add('wackeln'); await warte(d); d *= .7; } break; }
      case 'zettel_aus': break;
      // ---- Handy ----
      case 'handy': if (teile[0] !== 'story') { letzteStory = ''; storyMin = 0; } if (/^(chat|gruppe|storys?|live|post|sperre|feed|insta)$/.test(teile[0])) Zugleich.griff(V); await handyBefehl(teile, a); blickEnde = V.uhr; break;
      case 'benachrichtigung': { const [app, t, x, z] = a.split('|').map(s => s.trim()); Handy.benachrichtigung(app, t, x, z); Ueberlauf.dazu(app, t, x); await warte(.35); break; }
      case 'wohlbefinden': Handy.benachrichtigung('Wohlbefinden', 'Digitales Wohlbefinden', a); bzzz({ leise: true }); await warte(.4); break;
      case 'nachricht': case 'nachricht!': { const m = a.match(/^([^:]+):\s*(.*)$/); const nb = bzzzMs && performance.now() - bzzzMs < 90000;   // Patrick 28.11.: war schon ein Bzzz da, kommt nicht noch ein Nachrichtenton
         bzzzMs = 0; amHandy(m[1].trim(), m[2]); await Handy.nachricht(m[1].trim(), m[2], ins.name.endsWith('!'), nb); break; }
      case 'ich': amHandy('Ich', a); await Handy.ich(a); await warte(.2); break;
      case 'tippeweg': zeigeTextbox(false); await Handy.tippeUndLoesche(a); amHandy('', a); await warte(.4); break;
      case 'tippe': zeigeTextbox(false); await Handy.rein(); await Handy.tippeUndSende(a); amHandy('Ich', a); await warte(.5); break;
      case 'schreibt': await Handy.schreibt(teile[0], +teile[1] || 2); break;
      case 'haken': Handy.haken(a); break;
      case 'foto': await Handy.foto(teile[0], teile[1] || 'Mia', 'foto', teile[2] === 'klotz' && Volumen.an() ? await Volumen.klotz(teile[0]) : ''); break;
      case 'video': await Handy.foto(teile[0], teile[1] || 'Mia', 'video'); break;
      case 'entwurf': zeigeTextbox(false); await Handy.entwurf(a); break;
      case 'aufrufe': Handy.aufrufe(a); Ton.spiele('tipp', { vol: .3, rate: 1.3 }); break;
      // ---- Ablauf ----
      case 'rufe': stack.push(pc + 1); springe(a.trim()); return 'sprung';
      case 'zurueck': if (!stack.length) {
          // Patrick 26.11.: nach einem Sprung (Testmenü) mitten in ein Unterstück gab es kein Zurück → Spiel blieb stehen.
          // Dann dort weitermachen, wo das Unterstück zum ersten Mal aufgerufen wird.
          for (const lab of Object.keys(labels).filter(k => labels[k] <= pc).sort((x, y) => labels[y] - labels[x])) {
            const ruf = prog.findIndex(p => p.t === 'cmd' && p.name === 'rufe' && p.arg.trim() === lab);
            if (ruf >= 0) { pc = ruf + 1; return 'sprung'; }
          }
          console.warn('@zurueck ohne @rufe'); return 'stopp'; }
        pc = stack.pop(); return 'sprung';
      case 'balkontuer': await Tuerauf.los(teile, warte, schnell); break;   // PROBE tuerauf
      case 'titel': await titel(a); break;
      case 'endsong': if (a === 'leise') Ton.outroLeise(); else if (a === 'aus') Ton.outroAus(); break;   // 28.11.: leiser Endsong schon im Tagtraum
      case 'laehmung': await laehmung(a.split('|').map(x => x.trim().replace(/^„|“$/g, ''))); break;
      case 'ende_spiel': spulAus(); spulSichern(); await endeSpiel(); return 'stopp';
      case 'zum_menue': Handy.zu(); Rahmen.menue(a === 'still'); return 'stopp';   // PROBE lynnhandy
      default: console.warn('Befehl?', ins.name);
    }
  }
  const NACHSCHUB = [['WhatsApp', 'Lenas Geburtstag 🎂', 'Mia: WO BIST DU'], ['Instagram', 'tim_k97', 'tim_k97 hat eine Story gepostet'], ['WhatsApp', 'Lenas Geburtstag 🎂', 'Jonas: 🎥 Video'], ['WhatsApp', 'Lenas Geburtstag 🎂', 'Lena: ich liebe euch 😭'], ['Instagram', 'x.mia.x', 'x.mia.x hat dich in einem Beitrag markiert'], ['WhatsApp', 'Lenas Geburtstag 🎂', 'Tim: afterparty bei mir??']];
  // Schreibtisch-Ich-Sicht: hält er das Handy, liegen die Hände nicht auf dem Tisch.
  // Hat ein Bild „ohneHaende“ (eigene Datei vorhanden), wird beim Handy darauf gewechselt und beim Weglegen zurück.
  let haendeVon = null;
  function haendeTausch(was) {
    if (!aktBild) return;
    const zu = was === 'zu' || was === 'weg';
    if (!zu && aktBild.ohneHaende && BILDER[aktBild.ohneHaende] && BILDER[aktBild.ohneHaende].datei) { haendeVon = aktBild.code; zeigeBild(aktBild.ohneHaende, 'geste'); }
    else if (zu && aktBild.mitHaenden) { const z = haendeVon && BILDER[haendeVon] && BILDER[haendeVon].ohneHaende === aktBild.code ? haendeVon : aktBild.mitHaenden; haendeVon = null; zeigeBild(z, 'geste'); }   // V8.8: zurück zu K10P (mit Handy auf dem Tisch), wenn er von dort kam
  }
  async function handyBefehl(t, a) {
    const was = t[0];
    // V8.9 (Patrick 24.11.): stille, unwichtige Meldung (Kleinanzeigen, Mail …) – kein Vibrieren, zählt nicht als „Neues“
    if (was === 'meldung') { const [ap, ti, tx, ze] = t.slice(1).join(' ').split('|').map(x => x.trim()); Handy.meldung(ap, ti, tx, ze); if (blick.offen) Handy.sperrUngelesen(); return; }
    ganzDa(false); if (blick.offen) blickZu(true);
    if (was === 'zu' || was === 'weg') blick.neu = 0; else blick.neu++;
    if (['sperr', 'chat', 'gruppe', 'liste', 'story', 'post', 'anruf', 'feed', 'karussell', 'live', 'pdf', 'wecker', 'video', 'stumm', 'notizneu', 'her', 'zu', 'weg'].includes(was)) haendeTausch(was);
    switch (was) {
      case 'besitzer': Handy.besitzer(t[1]); break;
      case 'offene': V.offene = Handy.offene(t[1]); break;   // PROBE zwei
      case 'online': Handy.online(t[1] === 'aus' ? null : t[1]); break;   // PROBE lynnhandy: wessen Handy das ist
      case 'sperr': { if (bzzzMs && !schnell) { const rest = 2600 - (performance.now() - bzzzMs); if (rest > 0) await warte(rest / 1000); }   // Patrick 28.11.: erst Ton/Vibration, kurze Pause, dann nimmt er das Handy
        Handy.sperr(); zeigeTextbox(false); await warte(.5); break; }
      case 'sprachi': {   // PROBE sprachi: kommt an und wartet. Antippen spielt sie ab, Tippen daneben geht weiter. V.gehoert = 1, wenn man mindestens vier Sekunden gehört hat
        if (!Probe.an('sprachi')) break; zeigeTextbox(false); const m = await Handy.sprachi(t[1], +t[2], t[3], () => { if (tippWarter) tippWarter(); }); pruef(gen); await tippOder(5000, () => !Sprachi.laeuft()); V.gehoert = (m.lang || 0) >= 4 ? 1 : 0; Sprachi.halt(); break; }
      case 'geladen': Handy.geladen(); break;   // PROBE volumen: über Nacht im WLAN fertig geladen
      case 'hinein': await Hinein.los(t[1] === 'lang'); break;   // PROBE hinein: das Foto auf dem Display wird zur Szene
      case 'reaktion': {   // PROBE reaktion: @handy reaktion 😂 5 ❤️ 2 [an 2] – an der letzten (zweitletzten) Nachricht
        if (!Probe.an('reaktion')) break; const x = t.slice(1), nr = x.indexOf('an') > -1 ? +x.splice(x.indexOf('an'), 2)[1] : 1, paare = []; for (let i = 0; i + 1 < x.length; i += 2) paare.push([x[i], +x[i + 1]]); Handy.reaktion(paare, nr); break; }
      case 'balken': zeigeTextbox(false); V.frMin = Balken.frAn(V); await Handy.balken(V); break;   // PROBE balken: Wochenbericht antippen
      case 'bonus': zeigeTextbox(false); await Handy.bonus(1440 - V.uhr % 1440); break;   // PROBE serie
      case 'bonusauf': zeigeTextbox(false); await tippOder(2500); await Handy.bonusAuf(); break;
      case 'leer': zeigeTextbox(false); await Handy.leer(); break;   // PROBE akku
      case 'laden': V.akkuAb = V.uhr; zeigeTextbox(false); await Handy.aufladen(); break;
      case 'wehrt': if (Probe.an('kraft') && !schnell && !spul.an && Handy.offen) { zeigeTextbox(false); const g = gen; await Kraft.los(t[1] === 'zurueck', V.punkte || 0); pruef(g); } break;   // PROBE kraft
      case 'hinlegen': if (Probe.an('hinlegen') && !schnell && !spul.an && (t[1] === 'vor' || Hinlegen.geht())) { zeigeTextbox(false); const g = gen; await Hinlegen.los(); pruef(g); await warte(.8); } break;   // PROBE hinlegen
      case 'selbst': if (Probe.an('selbst') && !schnell && !spul.an) Selbst.bereit(); break;   // PROBE selbst: die nächste Nachricht (oder der nächste Entwurf) wird selbst getippt
      case 'rein': await Handy.rein(); break;   // PROBE lynnhandy, lenahandy, miahandy: aus der Liste in den Chat, auch wenn gerade keiner schreibt
      case 'dm': zeigeTextbox(false); Handy.dm(t[1]); await warte(.2); break;   // PROBE neid: Direktnachricht in Instagram
      case 'chat': zeigeTextbox(false); await Handy.vorChat(t.slice(1).join(' ')); await warte(.2); break;
      case 'zoegern': zeigeTextbox(false); await Handy.zoegern(t[1]); break;
      case 'umfrage': { zeigeTextbox(false); const [f, ...o] = t.slice(1).join(' ').split('|').map(x => x.trim()); await Handy.umfrage(f, o); break; }
      case 'stimme': await Handy.stimme(+t[1], t[2]); break;
      case 'live': zeigeTextbox(false); await Handy.live(t[1], t[2] || 23); break;
      case 'kommentar': { const [n, x] = t.slice(1).join(' ').split('|').map(y => y.trim()); await Handy.liveKommentar(n, x); break; }
      case 'liveeingabe': zeigeTextbox(false); await Handy.liveEingabe(t.slice(1).join(' ')); break;
      case 'livesenden': await Handy.liveSenden(); break;
      case 'liveloeschen': await Handy.liveLoeschen(); break;
      case 'gruppe': zeigeTextbox(false); await Handy.vorChat('gruppe'); await warte(.2); break;
      case 'liste': zeigeTextbox(false); Handy.liste(); await warte(.6); break;
      case 'flut': await Handy.flut(+t[1] || 100, () => { if (t[2] && Probe.an('vormittag')) uhrPlus(+t[2]); }); break;   // PROBE vormittag: @handy flut 214 +20 = so viele Minuten laufen dabei mit
      case 'ungelesen': { const [n, z, v] = t.slice(1).join(' ').split('|').map(x => x.trim()); Handy.ungelesen(n, +z, v); break; }
      case 'zu': { const nx = naechsterSichtbarer(); if (nx && nx.name === 'schwarz' && nx.arg !== 'schnitt') { const sw = $('#schwarz'); sw.style.transition = ''; sw.classList.remove('langsam'); sw.classList.add('an'); zeigeTextbox(false); } }   // ⚑17: erst (zügig) schwarz, dann Handy weg – das alte Bild taucht nicht mehr auf
        Handy.zu(); Handy.fotozoomWeg(); await warte(.4); break;
      case 'weg': Handy.weg(); await warte(.5); break;
      case 'her': Handy.fotozoomWeg(); Handy.her(); await warte(.5); break;
      case 'story': { zeigeTextbox(false); if (!schnell) { const g = gen; await Handy.bereit(t[2]); pruef(g); } storyMin = t[1] !== letzteStory ? 2.5 : 0; letzteStory = t[1]; const [zt, auf, stxt] = t.slice(3).join(' ').split('|').map(x => x.trim());
        // V8.8 (G66): Balken so lang, wie die Story wirklich zu sehen ist (nächstes @warte)
        const nx = prog[pc + 1]; const dauer = Math.max(storyMin, nx && nx.t === 'cmd' && nx.name === 'warte' ? (+nx.arg || 1) : 5);
        await Handy.story(t[1], t[2], dauer, zt || null, auf || null, stxt || null); break; }  // V8.7: erste Story einer Person mind. 2,5 s
      case 'post': zeigeTextbox(false); if (!schnell) { const g = gen; await Handy.bereit(t[1]); pruef(g); } Handy.post(t[1], t.slice(2).join(' ')); Ton.spiele('senden'); await warte(1.5); break;
      case 'anruf': {
        if (t[1] === 'an') Handy.anrufAn();
        else if (t[1] === 'aufgelegt') await Handy.anrufEnde(false);
        else if (t[1] === 'abgelehnt') await Handy.anrufEnde(true);
        else { zeigeTextbox(false); Handy.anruf(t[1]); await warte(.8); }
        break;
      }
      case 'fotozoom': await Handy.fotozoom(); break;
      case 'suche': if (Suche.an() || Suche.offen) await (t[1] === 'aus' ? Handy.sucheZu() : Handy.suche()); break;   // PROBE suche
      case 'notizen': if (t[1] === 'datum') await Handy.notizenDatum(); else Handy.notizen(); break;
      case 'notizneu': zeigeTextbox(false); await Handy.notizNeu(t.slice(1).join(' ')); break;
      case 'notizzeile': zeigeTextbox(false); await Handy.notizZeile(t.slice(1).join(' ')); break;
      case 'notizfix': { zeigeTextbox(false); const [alt, neu] = t.slice(1).join(' ').split('|'); await Handy.notizFix(alt, neu); break; }
      case 'karussell': zeigeTextbox(false); await Handy.karussell(t[1]); break;
      case 'allesweg': zeigeTextbox(false); await Handy.allesWegwischen(NACHSCHUB); break;
      case 'livedrehen': await Handy.liveDrehen(t[1]); break;
      case 'livebild': await Handy.liveBild(t[1], +t[2] || 0); break;
      case 'livesprich': await Handy.liveSprich(t[1], t[2], +t[3] || 2); break;
      case 'storys': zeigeTextbox(false); await Handy.storys(t.slice(1)); break;
      case 'feed': if (!schnell) { const g = gen; await Handy.feedVor(); pruef(g); } Handy.feed(); break;
      case 'video': if (!schnell) { const g = gen; await Handy.bereit(t[1]); pruef(g); } Handy.video(t[1]); break;
      case 'stumm': zeigeTextbox(false); await Handy.stumm(); break;
      case 'pdf': zeigeTextbox(false); await Handy.pdf(t[1], t[2]); break;
      case 'pdfweiter': await Handy.pdfWeiter(t[1]); break;
      case 'gruppestumm': zeigeTextbox(false); await Handy.gruppeStumm(t.slice(1).join(' ')); break;
      case 'aus': Handy.aus(); break;
      case 'wecker': zeigeTextbox(false); Handy.wecker(); await warte(.3); break;
      case 'schlummern': await Handy.weckerDruck('schlummern'); break;
      case 'weckeraus': await Handy.weckerDruck('stopp'); break;
      case 'laut': Handy.laut(); break;
      case 'herz': await Handy.storyHerz(); break;
      case 'hinweis': { const [app, tt, x] = a.slice(8).split('|').map(s => s.trim()); Handy.hinweis(app, tt, x); await warte(.8); break; }
      case 'wegwischen': await Handy.wegwischen(); break;
      default: console.warn('Handy?', was);
    }
  }
  // Lähmung (Weg B): Tippt man eine Wahl an, wird sie grau, und es passiert nichts. Bis beide grau sind.
  async function laehmung(labels) {
    weiterEl.classList.remove('an'); wahlEl.innerHTML = ''; const g = gen; const knoepfe = [];
    await new Promise(res => {
      let fertig = false; const pruefe = () => { if (!fertig && knoepfe.every(b => b.classList.contains('grau'))) { fertig = true; res(); } };
      labels.forEach((l, i) => { const b = document.createElement('button'); b.textContent = l; b.style.animationDelay = (i * .07) + 's';
        b.onclick = ev => { ev.stopPropagation(); if (g !== gen || b.classList.contains('grau')) return; Ton.spiele('klick'); b.classList.add('grau'); welt.style.transition = 'filter 1.2s ease'; welt.style.filter = `saturate(${1 - .35 * knoepfe.filter(x => x.classList.contains('grau')).length})`; pruefe(); };
        wahlEl.appendChild(b); knoepfe.push(b); });
      setTimeout(() => { if (g !== gen) { res(); return; } knoepfe.forEach(b => b.classList.add('grau')); pruefe(); }, schnell ? 300 : 10000);
    });
    pruef(g); await warte(3); wahlEl.innerHTML = ''; welt.style.filter = ''; welt.style.transition = '';
  }
  // Philip 29.11.: Übergang von Lynns „und?“ im Chat ins Restaurant. fliessend = Handy und Zimmer gehen zusammen langsam ins Schwarz,
  // die Uhrzeit kommt, dahinter lädt das Restaurant schon und wird ohne Zwischenschwarz ganz hell; weiss = Swoosh, Weißblende, Szene aus dem Weiß
  async function uebergangLynn(art) {
    const sw = $('#schwarz'), hd = $('#handy'), k = $('#karte'), g = gen;
    zeigeTextbox(false);
    if (art === 'weiss') {
      const w = $('#weiss'); Ton.spiele('whoosh_kurz', { vol: 1 }); Ton.ausklingen(.5);
      w.style.animation = 'none'; w.style.zIndex = 50; w.style.transition = 'opacity .45s ease-in'; void w.offsetWidth; w.style.opacity = '1';
      await warte(.5); pruef(g); Handy.zu(); hd.style.visibility = 'hidden'; Ton.stille(); Ton.klangZurueck && Ton.klangZurueck();
      await zeigeBild('LD1', 'schnitt'); Ton.loop('restaurant', true); zeigeUhr();
      await warte(.35); w.style.transition = 'opacity 1.8s ease-out'; w.style.opacity = '0';
      await warte(1.9); w.style.transition = ''; w.style.zIndex = ''; w.style.animation = ''; w.style.opacity = ''; hd.style.visibility = '';
      return;
    }
    // fliessend
    Ton.ausklingen(3.2);
    hd.style.transition = 'opacity 3s ease-in-out'; hd.style.opacity = '0';
    sw.classList.remove('langsam'); sw.style.transition = 'opacity 3.2s ease-in-out'; welt.style.setProperty('--schwarzzeit', '3.3s'); sw.classList.add('an');
    await warte(3.4); pruef(g); sw.style.transition = ''; welt.style.removeProperty('--schwarzzeit');
    Handy.zu(); Ton.stille(); setTimeout(() => { hd.style.transition = ''; hd.style.opacity = ''; }, 800);
    await warte(.4); pruef(g); Ton.klangZurueck && Ton.klangZurueck(); zeigeUhr();
    // Karte mit dem Restaurant dahinter (unscharf), Lied/Restaurant-Ton blenden schon ein
    const hg = k.querySelector('.k-hg'), e = eintrag('LD1'); hg.style.backgroundImage = e && e.datei ? `url(${e.datei})` : 'none'; hg.style.filter = 'blur(10px) brightness(.62) saturate(.9)'; Breit.saeume(hg, e && e.datei);   // Philip: Restaurant hinter der Uhrzeit schon gut zu ahnen
    k.querySelector('.k-tag').textContent = 'Montag'; k.querySelector('.k-noch').textContent = '';
    k.querySelector('.k-uhr').innerHTML = [...'19:30'].map((c, i) => `<span style="animation-delay:${.25 + i * .07}s">${c}</span>`).join('');
    k.classList.remove('an', 'langsam', 'vorspann'); void k.offsetWidth; k.classList.add('langsam', 'an');
    Ton.loop('restaurant', true);   // (kein langes loopLaut: eine laufende Rampe überdauert sonst ein schnelles „@loop restaurant aus“ → W08)
    await warte(2.8); pruef(g);
    // Das Bild lädt einfach weiter: Restaurant blendet unter der Karte ein, die Karte geht weg – kein Schwarz dazwischen
    await zeigeBild('LD1', 'langsam');
    k.style.transition = 'opacity 2.2s ease'; k.classList.remove('an', 'langsam');
    await warte(2.3); k.style.transition = ''; hg.style.filter = '';
  }
  async function titel(art) {
    const ti = $('#titel'), sp = ti.querySelector('span');
    let von = { x: 960, y: 900, s: .3 };
    if (art === 'blase') { const bl = [...document.querySelectorAll('#handy .msg .blase')].pop(); if (bl) { const r = bl.getBoundingClientRect(), rb = B.getBoundingClientRect(), sk = rb.width / 1920; von = { x: (r.left + r.width / 2 - rb.left) / sk, y: (r.top + r.height / 2 - rb.top) / sk, s: .22 }; } }
    sp.innerHTML = 'Du <i>verpasst</i> was'; sp.classList.remove('durch', 'zieh'); NurDu.weg(); sp.style.transition = 'none'; sp.style.transform = `translate(${von.x - 960}px,${von.y - 540}px) scale(${von.s})`; sp.style.opacity = .9;
    if (art === 'durchbild') {
      // Philip 29.11.: Lynn-Ende – Titel groß über Lynns Lächeln (kein Schwarz vorher), wird durchgestrichen, die Endmusik setzt ein,
      // dann wird das Bild ganz langsam dunkel; die Musik läuft in den Endbildschirm weiter
      sp.style.transform = 'none'; sp.style.opacity = 0; sp.classList.add('durch'); ti.classList.add('an'); void sp.offsetWidth;
      zeigeTextbox(false); Ton.ausklingen && Ton.ausklingen(3);
      const sw = $('#schwarz'); sw.classList.remove('langsam'); sw.style.transition = 'opacity 2s ease'; sw.style.opacity = '.28'; sw.classList.add('an');   // nur leicht abdunkeln, damit der Titel lesbar ist
      welt.style.setProperty('--schwarzzeit', '999s');
      await warte(1.2);
      sp.style.transition = 'opacity 1.8s ease'; sp.style.opacity = 1;
      await warte(2.6);
      Ton.stille(); Ton.klangZurueck && Ton.klangZurueck();   // Raumton ist aus, Haken-Ton wieder hörbar
      sp.classList.add('zieh'); Ton.spiele('haken', { vol: 1.1 }); await warte(.9);
      await warte(1.2); if (!Ton.outroLauter(.57, 4)) Ton.outro('warm');
      await warte(3.5);
      sw.style.transition = 'opacity 4s ease-in-out'; sw.style.opacity = '1';
      { const g = gen; setTimeout(() => { if (g !== gen) return; Handy.zu(); }, 600); }
      await warte(4.2); sw.style.transition = ''; sw.style.opacity = ''; welt.style.removeProperty('--schwarzzeit');
      await tippOder(5000); if (await NurDu.los(sp, warte, S.enden.length)) return; sp.style.transition = 'opacity 1.2s ease'; sp.style.opacity = 0; await warte(1.4); return;   // PROBE nurdu
    }
    if (art === 'durch') {
      // Lynn-Ende: Titel blendet ein, ein Rotstift streicht ihn durch, 2 s Stille, dann erst die Musik
      sp.style.transform = 'none'; sp.style.opacity = 0; sp.classList.add('durch'); ti.classList.add('an'); void sp.offsetWidth;
      // Patrick 28.11.: das letzte Bild blendet ganz langsam ins Schwarz, erst dann kommt der Titel
      zeigeTextbox(false); Ton.ausklingen && Ton.ausklingen(3);
      { const sw = $('#schwarz'); sw.classList.add('langsam'); sw.style.transition = ''; sw.classList.add('an'); const g = gen; setTimeout(() => { if (g !== gen) return; Handy.zu(); }, 600); }
      await warte(3.2); Ton.stille(); { const sw = $('#schwarz'); sw.classList.remove('langsam'); sw.style.transition = ''; }
      sp.style.transition = 'opacity 1.6s ease'; sp.style.opacity = 1;   // Patrick 26.11.: gleich schwarz, kein Bildspringen vor dem Text
      await warte(2.4);
      sp.classList.add('zieh'); Ton.spiele('haken', { vol: 1.1 }); await warte(.9);   // Patrick 26.11.: Check-Ton statt Schreiben
      await warte(2); if (!Ton.outroLauter(.57, 4)) Ton.outro('warm');
      await warte(4); await tippOder(3000); if (await NurDu.los(sp, warte, S.enden.length)) return; sp.style.transition = 'opacity 1.2s ease'; sp.style.opacity = 0; await warte(1.4); return;   // PROBE nurdu
    }
    ti.classList.add('an'); void sp.offsetWidth;
    zeigeTextbox(false); Ton.outro(); Ton.ausklingen(5);
    // V9.1 (Patrick 26.11., F): das Bild dahinter wird sofort schwarz, der Titel steht 3 s allein und blendet aus
    { const sw = $('#schwarz'); sw.classList.remove('langsam'); sw.style.transition = 'opacity .5s'; sw.classList.add('an'); }
    await warte(.2); sp.style.transition = ''; sp.style.transform = 'none';
    { const g = gen; setTimeout(() => { if (g !== gen) return; Handy.zu(); $('#schwarz').style.transition = ''; }, 700); }
    await warte(3.4); if (await NurDu.los(sp, warte, S.enden.length)) return; sp.style.transition = 'opacity 1.4s ease'; sp.style.opacity = 0; await warte(1.6);   // PROBE nurdu
  }

  // ---------------- Ablauf ----------------
  // V9.3 (Patrick 27.11., Frage 28): Testversion – aktuelle Szene mit dem Stand von ihrem Anfang neu starten
  let szeneStart = null;
  function szeneNeu() {
    if (!szeneStart) return null; const s = szeneStart;
    neustart(s.name, V2 => { Object.keys(V2).forEach(k => delete V2[k]); Object.assign(V2, JSON.parse(s.V)); stack = s.stack.slice(); zeigeUhr(); });
    return s.name;
  }
  function springe(ziel) {
    if (labels[ziel] === undefined) { console.error('Sprungziel fehlt:', ziel); toast('Sprungziel fehlt: ' + ziel); pc = prog.length; return; }
    pc = labels[ziel];
  }
  async function lauf() {
    const g = gen;
    try {
      while (pc < prog.length) {
        pruef(g); const ins = prog[pc];
        if (DEBUG) dbgInfo(ins);
        spulSchritt(ins, pc);   // PROBE vorspulen
        switch (ins.t) {
          case 'label':
            besuchtL.add(ins.name); szeneJetzt = ins.name; if (ins.name === 'MONOLOG') Nachbild.weg(); if (Hinter.SZENEN.has(ins.name) || Fenster.SZENEN.has(ins.name)) (S.szenen || (S.szenen = {}))[ins.name] = 1;   // PROBE hinter: welche Szenen man schon gesehen hat
            standSichern(ins.name); vorausschau(pc);
            if (Ton.vorladen) {
              if (ins.name === 'KAP2_A' || ins.name === 'KAP2_B') Ton.vorladen('M1_party', 'lernflow', 'party_fern');
              else if (ins.name === 'L3' || ins.name === 'AUFBRUCH') Ton.vorladen('M1_party', 'lied', 'party_fern', 'gemurmel', 'gemurmel2', 'frauen');
              else if (ins.name === 'PARTY_ANKUNFT' || ins.name === 'KUECHE') Ton.vorladen('M1_party', 'lied', 'mia', 'lofi_melancholy', 'party_club2', 'tim_party');
              else if (ins.name === 'TANZ' || ins.name === 'TANZ_SHOW') Ton.vorladen('M1_party', 'mia', 'gemurmel', 'gemurmel2', 'frauen');
              else if (ins.name === 'BALKON' || ins.name === 'GM_START' || ins.name === 'GM_UHR') Ton.vorladen('M1_party', 'lofi_melancholy', 'restaurant_lofi', 'ende_warm');
              else if (ins.name === 'BAD' || ins.name === 'AFTERPARTY') Ton.vorladen('party_club2', 'tim_party');
              else if (ins.name === 'ENDE_LYNN') Ton.vorladen('restaurant_lofi', 'ende_warm');
            }
            if (TESTMODUS) try { szeneStart = { name: ins.name, V: JSON.stringify(V), stack: stack.slice() }; } catch (e) { }
            pc++; break;
          case 'sprung': springe(ins.ziel); break;
          case 'text': await text(ins); pc++; break;
          case 'wahl': { const weiter = spul.an; if (!flug) { spulAus(); spul.bekannt = false; spulKnopf(); } await wahl(ins); if (weiter) { spul.bekannt = true; spulAn(); } break; }   // PROBE vorspulen: nach der Entscheidung weiter, wenn es vorher lief
          case 'wenn': if (entscheide(ins.cond)) pc++; else pc = (ins.sonst !== undefined ? ins.sonst : ins.ende) + 1; break;
          case 'sonst': pc = ins.ende + 1; break;
          case 'ende': pc++; break;
          case 'cmd': {
            // Ein kaputter Effekt darf nie das ganze Spiel anhalten: Fehler merken, weiter mit der nächsten Zeile
            let r; try { r = await befehl(ins); } catch (e) { if (e === ABBRUCH) throw e; console.error(e); fehlerLog.push(`Zeile ${ins.nr + 1}: ` + String(e && e.stack || e)); r = null; }
            if (r === 'stopp') return; if (r !== 'sprung') pc++; break;
          }
        }
      }
    } catch (e) { if (e !== ABBRUCH) { console.error(e); fehlerLog.push(String(e && e.stack || e)); PR('js-fehler', String(e && e.message || e)); toast('Fehler: ' + e.message); } }
  }
  // 24.12.: Zwischenstand. Lädt das Handy die Seite mitten im Spiel neu (Anruf, App-Wechsel, Akku leer, Absturz), war bisher alles weg.
  // Jetzt merkt sich das Spiel jeden Kapitelanfang; im Menü steht dann „Weiter: Samstag“. Am Ende eines Durchgangs wird der Stand gelöscht.
  // Abschalten: HALTEPUNKTE = {} (dann erscheint der Knopf nie).
  const HALTEPUNKTE = { KAP2_A: 'Freitagabend', KAP2_B: 'Freitagabend', PARTY_ANKUNFT: 'Party', NACHT_ZUHAUSE: 'Freitagnacht', NACHT_PARTY: 'Freitagnacht', SAMSTAG: 'Samstag', SAMSTAG_1420: 'Samstag', SAMSTAGABEND: 'Samstagabend', SONNTAG: 'Sonntag', SONNTAGNACHT: 'Sonntagnacht', MONTAG: 'Montag' };
  const haltName = l => HALTEPUNKTE[l] || (l === 'S18' && Probe.an('abhier') ? 'Freitagabend' : '');   // PROBE abhier: zusätzlich kurz vor der ersten Antwort an Jonas
  function standSichern(label) {
    if (flug) { if (HALTEPUNKTE[label] && label !== flug.start) flug.fehl = 'vorbei'; return; }
    if (!haltName(label) || stack.length) return;
    try {
      S.stand = JSON.parse(JSON.stringify({ label, titel: haltName(label), n: prog.length, V, pfad, pfadPlus, verlauf: verlauf.slice(-Math.max(120, Chatlog.max())), abzNeu, blick: { zahl: blick.zahl, leer: blick.leer }, dauer: gespielt(), handy: Handy.sichern(), ton: Ton.stand(), wann: Date.now() }));
      speichere(S); spur = { ab: S.stand, w: [], zahl: {}, p: null }; if (Platz.an()) setTimeout(() => Platz.auto(), 0);
      if (Probe.an('abhier')) localStorage.setItem(HALT + label, JSON.stringify(S.stand));   // PROBE abhier: bleibt auch nach dem Ende, für „Noch mal ab …“ im Haus
    } catch (e) { }
  }
  const HALT = 'duverpasstwas_halt_', gueltig = s => s && labels[s.label] !== undefined && (Probe.an('spielstand') || s.n === prog.length) && haltName(s.label) ? s : null;   // PROBE spielstand: gilt auch nach einem Update noch, solange es das Kapitel gibt
  function standDa() { return gueltig(S.stand); }
  function haltDa(label) { try { return gueltig(JSON.parse(localStorage.getItem(HALT + label))); } catch (e) { return null; } }
  function fortsetzen(stand) {
    const s = stand || standDa(); if (!s) return neustart();
    neustart(s.label, V2 => {
      Object.keys(V2).forEach(k => delete V2[k]); Object.assign(V2, JSON.parse(JSON.stringify(s.V))); stack = [];
      pfad = s.pfad.slice(); pfadPlus = s.pfadPlus; verlauf = s.verlauf.slice(); abzNeu = s.abzNeu.slice(); blick.zahl = s.blick.zahl; blick.leer = s.blick.leer;
      Handy.laden(s.handy); Ton.wieder(s.ton); ersteKarte = false; zeigeUhr(); spielVor = s.dauer || 0;
    }, true); laufNr = 'n' + Date.now();
  }
  function grundzustand() {
    V = { punkte: 0, besucht: 0, lynn: '', weg: '', typ: '', ankunft: 0, aufbruch: 0, abmarsch: 0, uhr: zeit('20:04'), uhr_zeigen: false };
    verlauf = []; kapitelZeiten = []; pfad = []; pfadPlus = false; abzNeu = []; abzQueue = []; stack = [];
    blick.offen = false; blick.zahl = 0; blick.leer = 0; blick.neu = 0; blickPlus = 0; blickEnde = null; aufbauEnde = 0; haendeVon = null; kotzenSchon = false; schreiSchon = false; partyZaehler = 0;
    welt.innerHTML = ''; aktBild = null; Tuer.neu(); Suche.weg(); Volumen.weg(); Beide.weg(); Daneben.zu(); Spalt.weg(); Flur.weg(); Hinterdir.weg(); Endlos.weg(); Dran.weg(); Gehen.weg(); Nachbild.neu(); Ueberlauf.weg(true); party(false); effekt('alles_aus'); gesteGeskriptet = false; letzteStory = ''; storyMin = 0; halt(false); welt.style.filter = '';
    B.classList.remove('tanzflaeche', 'handyoffen'); Tuerauf.ende(); kamera.classList.remove('zittern', 'wackeln', 'ruck', 'zoomrein', 'kurz'); kamera.style.transition = ''; kamera.style.transform = ''; $('#titel').classList.remove('an'); $('#verlauf').classList.remove('an');
    document.querySelectorAll('#stempel, #klausur .kl-haken').forEach(x => x.remove());
    $('#analoguhr').classList.remove('an', 'ecke', 'bleicht', 'sanft', 'ploppt'); auNr++; auMin = null; auZuletzt = null;
    ['#schwarz', '#karte', '#zettel', '#banner', '#anrufmini', '#grossuhr', '#titel', '#toast', '#klausur', '#karteikarten', '#lernplan', '#handylicht'].forEach(s => $(s).classList.remove('an'));
    $('#karte').classList.remove('vorspann', 'langsam'); Bewegung.doppelpunkt.weg($('#karte')); ersteKarte = true; letzterCountdown = null; karteUhr = null; pModus = '';
    { const sw = $('#schwarz'); sw.style.transition = ''; sw.style.opacity = ''; } welt.style.transition = ''; welt.style.removeProperty('--schwarzzeit'); B.style.removeProperty('--farbe');   // 24.12.: vom Endbildschirm blieb „ohne Übergang“ stehen → beim zweiten Spielen kam das erste Bild als harter Schnitt
    $('#schwarz').classList.add('an'); wahlEl.innerHTML = ''; wahlEl.classList.remove('schonneu'); zeigeTextbox(false); Handy.reset(); Ton.stille(); fensterOverlay(false); zeigeUhr();
  }
  // PROBE uhrzeit: wie lange dieser Durchgang wirklich zu sehen war (ohne andere App/Hochformat), in ms; ein fortgesetzter Durchgang zählt weiter
  let spielAb = 0, spielVor = 0; const gespielt = () => spielVor + sichtZeit() - spielAb;
  // ---------------- PROBE spielstand ----------------
  const kopie = x => JSON.parse(JSON.stringify(x)), leer = o => { Object.keys(o).forEach(k => delete o[k]); return o; };
  function entscheide(cond) {   // @wenn: im Flug gilt, was damals galt
    let r; if (flug) { r = null; for (let j = flug.i; j < flug.w.length && j < flug.i + 12 && flug.w[j][0] === 'w'; j++) if (flug.w[j][1] === cond) { r = !!flug.w[j][2]; flug.i = j + 1; break; } if (r === null) r = !!wert(cond); } else r = !!wert(cond);
    if (spur) spur.w.push(['w', cond, r ? 1 : 0]); return r;
  }
  const spurWahl = o => { if (spur) spur.w.push(['k', o.label, o.ziel || '']); };
  // Stand vor dieser Zeile: Von hier geht es nach dem Laden weiter
  function spurText(ins) {
    if (!spur) return; const m = spur.zahl[ins.text] = (spur.zahl[ins.text] || 0) + 1;
    spur.p = { t: ins.text, m, V: JSON.stringify(V), pfad: pfad.slice(), pfadPlus, vl: verlauf.length, abzNeu: abzNeu.slice(), blick: { zahl: blick.zahl, leer: blick.leer }, lynn: [lynnHand, lynnHaende, lynnZuh], dauer: gespielt(), handy: Handy.offen ? null : JSON.stringify(Handy.sichern()), uhr: V.uhr_zeigen ? uhrText(V.uhr) : '', bild: aktBild && aktBild.code !== 'film' ? aktBild.ersatzFuer || aktBild.code : '', schwarz: $('#schwarz').classList.contains('an'), voll: ersetze(ins.text).replace(/\{\w+\}/g, ''), wer: ins.sprecher || '' };
  }
  const flugAntworten = () => flug.w.slice(flug.i).some(x => x[0] === 'k');
  async function flugText(ins) {
    const z = flug.z; spur.zahl[ins.text] = (spur.zahl[ins.text] || 0) + 1;
    if (z && !flug.da && ins.text === z.t && spur.zahl[ins.text] >= z.m) {   // die Stelle von damals: ab hier gilt der gemerkte Stand
      flug.da = true; Object.assign(leer(V), kopie(z.V)); pfad = z.pfad.slice(); pfadPlus = z.pfadPlus; verlauf = kopie(z.verlauf); abzNeu = z.abzNeu.slice(); blick.zahl = z.blick.zahl; blick.leer = z.blick.leer; if (z.lynn) [lynnHand, lynnHaende, lynnZuh] = z.lynn; if (z.handy && !Handy.offen) Handy.laden(z.handy); zeigeUhr();
    }
    if (flug.da && !flugAntworten()) { spur.zahl[ins.text]--; await landen(); }
  }
  async function flugWahl(liste, gr, alt) {
    const g = gen; while (flug.i < flug.w.length && flug.w[flug.i][0] !== 'k') flug.i++;
    const x = flug.w[flug.i]; let o = null;
    if (x) { flug.i++; const [, label, ziel] = x; o = liste.find(q => q.label === label && (q.ziel || '') === ziel) || (ziel ? liste.find(q => q.ziel === ziel) : liste.find(q => q.label === label)) || (ziel && label === '(gezögert)' && labels[ziel] !== undefined ? { label, ziel } : null); }
    if (o) {
      await imFlug(200); pruef(g); spurWahl(o);
      if (flug.da && !flugAntworten()) { await landen(true); pruef(g); }   // P14: Nach der letzten gemerkten Antwort sofort wieder spielen. Was danach ohne Textzeile läuft (Story, Party, Chat), sieht man lieber zweimal als gar nicht
      return o;
    }
    await landen(true); pruef(g); return knoepfe(liste, gr, alt);   // dazu ist nichts gemerkt: ab hier spielt wieder der Spieler
  }
  // Ende des Flugs: Das Bild wird jetzt wirklich aufgebaut, Ton und Uhren laufen wieder normal, dann geht der Ladeschirm weg
  async function landen(vorWahl) {
    const f = flug, g = gen, b = aktBild, ges = gesichtFest, pool = poolAktiv, schwarz = $('#schwarz').classList.contains('an'), kt = kamera.style.transform, ko = kamera.style.transformOrigin, kk = ['zoomrein', 'kurz'].filter(c => kamera.classList.contains(c)), kasten = textbox.classList.contains('an');
    flug = null; schnell = false; Zeitraffer.ende(); spielAb = sichtZeit(); spielVor = f.z ? f.z.dauer : f.dauer || 0; aktBild = null; welt.innerHTML = ''; const sp = V.spur && kopie(V.spur);
    if (b && b.code !== 'film') await Promise.race([zeigeBild(b.code, /^(dunkel|fahrt-)/.test(b.modus) ? b.modus : 'schnitt', ges || ''), new Promise(r => setTimeout(r, 6000))]); pruef(g);
    if (sp) V.spur = sp; poolAktiv = pool; kamera.style.transition = 'none'; kamera.style.transform = kt; kamera.style.transformOrigin = ko; kk.forEach(c => kamera.classList.add(c)); void kamera.offsetWidth; kamera.style.transition = '';
    if (schwarz) { const s = $('#schwarz'); s.style.transition = 'none'; s.classList.add('an'); void s.offsetWidth; s.style.transition = ''; }
    if (vorWahl && f.text && kasten) { const { ins, voll } = f.text; textEl.className = ins.stil || ''; textEl.textContent = voll; nameEl.classList.toggle('an', !!ins.sprecher); if (ins.sprecher) { nameEl.textContent = ins.sprecher; nameEl.style.background = SPRECHERFARBE[ins.sprecher] || '#2d3550'; } zeigeTextbox(true); }
    f.gelandet = true; Ton.daempfe(1, .5); await Platz.schirmZu(); pruef(g);
  }
  function platzLaden(p) {   // p: ein Spielstand aus platz.js
    const ab = p.ab, start = ab ? ab.label : ''; if (ab && labels[start] === undefined) { toast('Dieses Kapitel gibt es nicht mehr.'); return false; }
    if (!p.z) { if (ab && !ab.roh) fortsetzen(ab); else if (ab) neustart(start, V2 => { Object.assign(leer(V2), kopie(ab.V)); }, true); else neustart(); Platz.schirmZu(); return true; }
    const f = flugNeu = { w: p.w || [], i: 0, z: p.z, start, da: false, text: null, ebene: null, dauer: p.dauer || 0 }; Ton.daempfe(0, .02); Zeitraffer.start();
    if (!ab) neustart(null, null, true); else if (ab.roh) neustart(start, V2 => { Object.assign(leer(V2), kopie(ab.V)); }, true); else fortsetzen(ab);
    S.durchgaenge--; laufNr = p.lauf || 'n' + p.wann; if (spur) spur.ab = ab; if (ab && !ab.roh) S.stand = ab; speichere(S); const g = gen;
    Zeitraffer.lauf(() => f.gelandet || flug !== f || f.fehl || g !== gen, 20000).then(ok => {
      if (g !== gen || f.gelandet || (ok && !f.fehl)) return;   // sonst: Die Stelle gibt es nach einem Update nicht mehr oder der Flug hängt → Kapitelanfang
      PR('stand-fehl', (f.fehl || 'zeit') + ' · ' + start + ' · ' + p.z.t.slice(0, 60)); fehlerLog.push('Spielstand nicht gefunden: ' + (f.fehl || 'zeit') + ' ab ' + start + ', „' + p.z.t.slice(0, 60) + '“');
      Zeitraffer.verwerfen(); if (ab && !ab.roh) fortsetzen(ab); else if (ab) neustart(start, V2 => { Object.assign(leer(V2), kopie(ab.V)); }, true); else neustart(); Ton.daempfe(1, .3); Platz.schirmZu();
      setTimeout(() => toast(ab && ab.titel ? `Hier hat sich seitdem etwas geändert. Es geht am Kapitelanfang weiter.` : 'Hier hat sich seitdem etwas geändert. Es geht von vorn los.', 4200), 900);
    });
    return true;
  }
  const PLATZ_NICHT = /^(EPILOG|FREITAG_|ERGEBNIS|PROBE_|AUFHOEREN|ENDE_SPIEL)/;
  function platzJetzt() {   // alles, was ein Spielstand braucht; null, wenn man hier nicht speichern kann
    if (!spur || flug || !spur.ab && !spur.p || Rahmen.sichtbar || PLATZ_NICHT.test(szeneJetzt)) return null; const p = spur.p, ab = spur.ab;
    const z = p && { t: p.t, m: p.m, V: JSON.parse(p.V), pfad: p.pfad, pfadPlus: p.pfadPlus, verlauf: verlauf.slice(0, p.vl).slice(-Math.max(120, Chatlog.max())), abzNeu: p.abzNeu, blick: p.blick, lynn: p.lynn, dauer: p.dauer, handy: p.handy ? JSON.parse(p.handy) : null };
    return kopie({ f: 1, lauf: laufNr, wann: Date.now(), n: prog.length, titel: ab && ab.titel || 'Freitagabend', uhr: p ? p.uhr : ab.V && ab.V.uhr ? uhrText(ab.V.uhr) : '', text: p ? p.voll : '', wer: p ? p.wer : '', bild: p ? p.bild : '', schwarz: p ? p.schwarz : false, dauer: p ? p.dauer : ab.dauer || 0, ab, w: spur.w, z });
  }

  function neustart(label, vorab, ohneVorbild) {
    spielAb = sichtZeit(); spielVor = 0; entschVor = Object.assign({}, S.entsch); schonGesagt = false; ganzDa(false); Band.leeren(); Handy.besitzer(); spulAus(true); if (flug) { flug = null; schnell = false; } if (!flugNeu && Zeitraffer.an) Zeitraffer.verwerfen(); flug = flugNeu; flugNeu = null; if (flug) schnell = true; spul.bekannt = false; spulKnopf();
    gen++; Hinlegen.weg(); Kraft.weg(); Strom.start(); if (tippWarter) tippWarter(); tippt = false; Rahmen.weg();
    document.querySelectorAll('.schirm').forEach(s => s.classList.remove('an'));
    Ton.outroAus(); Ton.introAus && Ton.introAus(.3); Ton.klangZurueck && Ton.klangZurueck(); grundzustand(); S.durchgaenge++; speichere(S); pc = 0; t0 = performance.now(); rueck = []; rueckZu(); lynnHand = 0; $('#schema').classList.remove('an'); $('#analoguhr').classList.remove('an'); auMin = null; auZuletzt = null;   // 29.11. nachts: introAus oben = Vorspann-Musik lief beim Springen sonst leise weiter
    if (label) { // Einstellungen am Anfang trotzdem ausführen
      const ende = labels['PROLOG']; prog.slice(0, ende).forEach(p => { if (p.t === 'cmd' && ['setze', 'text', 'abzeichenliste', 'gruppe', 'verlauf'].includes(p.name)) befehl(p); });
      springe(label);
    }
    if (flug) { welt.innerHTML = '<div class="ebene an"><div class="innen"><div class="innen"></div></div></div>'; flug.ebene = welt.firstChild; }
    if (vorab) vorab(V);   // V8.8 (G61): Weg-Variablen setzen, bevor das Skript losläuft
    laufNr = (label ? 's' : 'n') + Date.now(); spur = { ab: label ? { label, V: kopie(V), roh: 1 } : null, w: [], zahl: {}, p: null };   // PROBE spielstand; ab dem nächsten Kapitelanfang nimmt standSichern den
    // 30.11. (Philip, Testversion): nach einem Sprung stand unter Text/Handy nur Schwarz – im echten Spiel steht dort das Bild von davor.
    // Darum: Bilder ab der Sprungstelle zuerst laden und, wenn die Szene nicht selbst mit Bild/Karte/Schwarz anfängt, das letzte Bild davor zeigen.
    const vorBild = !ohneVorbild && label && labels[label] !== undefined ? bildVorSprung(labels[label]) : null;
    if (vorBild) { const g = gen; zeigeBild(vorBild, 'schnitt').then(() => { if (g === gen) lauf(); }); } else lauf();
  }
  function bildVorSprung(li) {
    prog.slice(li, li + 300).forEach(p => { if (p.t === 'cmd' && p.name === 'bild') { const e = eintrag(p.arg.split(/\s+/)[0]); if (e.datei) lade(e.datei); } });
    for (let j = li + 1; j < prog.length; j++) {   // fängt die Szene selbst mit einem Bild an? Dann nichts davor zeigen
      const p = prog[j];
      if (p.t === 'text' || p.t === 'wahl' || p.t === 'sprung' || p.t === 'wenn') break;
      if (p.t === 'cmd' && /^(bild|karte|kapitel|schwarz|zeitraffer|montage|film)$/.test(p.name)) return null;
      if (p.t === 'cmd' && /^(handy|benachrichtigung|tippe|entwurf|eingabe|nachricht|warte)$/.test(p.name)) break;
    }
    for (let j = li - 1; j >= 0; j--) { const p = prog[j]; if (p.t === 'cmd' && p.name === 'bild') { const c = p.arg.split(/\s+/)[0]; return BILDER[c] && BILDER[c].datei ? c : null; } }
    return null;
  }

  // ---------------- Ende ----------------
  async function endeSpiel() {
    const p = V.punkte || 0; const ende = V.typ === 'gluecklich' ? 'Montagabend' : p <= V.LEISER_BIS ? 'Leiser' : 'Blaues Licht';   // V8.9 (Storycheck 2B, E1): ein Name pro Schluss – Pizza / Jonas schreibt / Lynn
    kapitelZeiten.push({ n: 'Ende', t: performance.now() });
    pfad.push(ende); abzeichen(ende); PR('ende', ende + ' · Punkte ' + p + ' · Weg ' + pfad.join(' → ')); if (!S.enden.includes(ende)) S.enden.push(ende); delete S.stand; Platz.autoWeg(); spur = null; S.blicke = { zahl: blick.zahl, leer: blick.leer }; if (V.spur) S.spur = V.spur; S.warDa = !!V.ankunft; S.jonaslag = !!V.jonasliegen; speichere(S);   // PROBE hinter: Handy-Blicke des letzten Durchgangs; lenahandy: war er auf der Party?
    abzQueue = [];   // die neuen Abzeichen zeigt der Rahmen selbst (gestempelt)
    const neu = abzNeu.slice();
    await warte(.6); $('#titel').classList.remove('an'); NurDu.weg();
    // ⚑11 (Philip 29.11.): am Handy blitzten am Ende kurz zwei alte Bilder auf – Schwarz festhalten, Bildebenen weg, bevor der Endbildschirm kommt
    { const sw = $('#schwarz'); sw.style.transition = 'none'; sw.style.opacity = ''; sw.classList.add('an'); welt.querySelectorAll('.ebene').forEach(e => e.remove()); aktBild = null; }
    const testUhr = TESTMODUS ? async () => { stoppuhrZeigen(ende); const su = $('#stoppuhr'); su.classList.add('an'); await knopfWarten(su.querySelector('button')); su.classList.remove('an'); } : null;
    Rahmen.variante = V.typ === 'gluecklich' ? 'lynn' : '';
    await Rahmen.ende(ende, neu, testUhr);
  }
  const knopfWarten = b => new Promise(r => b.onclick = r);
  function stoppuhrZeigen(ende) {
    const k = kapitelZeiten; let rows = '';
    const fmt = ms => { const s = Math.round(ms / 1000); return Math.floor(s / 60) + ':' + zwei(s % 60); };
    const zus = {}; for (let i = 0; i < k.length - 1; i++) zus[k[i].n] = (zus[k[i].n] || 0) + (k[i + 1].t - k[i].t);
    for (const [n, ms] of Object.entries(zus)) rows += `<tr><td>${n}</td><td>${fmt(ms)}</td></tr>`;
    const ges = k.length ? k[k.length - 1].t - k[0].t : 0;
    $('#stoppuhr .inhalt').innerHTML = `<table>${rows}<tr><td><b>Gesamt</b></td><td><b>${fmt(ges)}</b></td></tr></table><p style="margin-top:30px">Weg: <b>${pfad.join(' → ')}</b></p><p>Handy-Punkte: <b>${V.punkte}</b> &nbsp;·&nbsp; Ende: <b>${ende}</b></p>`;
  }
  // ---------------- Verlauf, Zurück, Debug ----------------
  $('#spulknopf').onclick = e => { e.stopPropagation(); spulAn(); };   // PROBE vorspulen
  $('#zurueckknopf').onclick = e => {
    e.stopPropagation(); const b = e.currentTarget;
    const start = textbox.classList.contains('an') ? rueck.length - 1 : rueck.length;
    const pos = rueckPos < 0 ? start : rueckPos;
    if (pos > 0 && rueck.length && !wahlEl.children.length) { rueckPos = pos - 1; halt(true); rb.classList.add('an'); rb.classList.toggle('links', document.getElementById('buehne').classList.contains('handyoffen')); zeigeRueck(rueck[rueckPos]); return; }
    b.classList.remove('wackelt'); void b.offsetWidth; b.classList.add('wackelt'); toast(TEXTE.zurueck || 'Hättest du wohl gern, oder?');
  };
  $('#verlaufknopf').onclick = e => { e.stopPropagation(); const v = $('#verlauf'); v.innerHTML = `<div class="v-kopf">${Aufhoeren.knopf()}${Platz.knopf()}${Lesen.dabei() ? `<button class="v-lesen" type="button">${Lesen.titel()}</button>` : ''}<button class="zu">✕</button></div>` + (Chatlog.an() ? Chatlog.html(verlauf, c => eintrag(c).datei, naechsterSprecher()) : verlauf.filter(z => !z.w && !z.h).map(z => `<div class="zeile${z.g ? ' g' : ''}">${z.n ? `<b>${z.n}</b>` : ''}${z.t}</div>`).join('')); v.classList.toggle('vc', Chatlog.an()); Chatlog.tipp(v); v.classList.add('an'); halt(true); v.scrollTop = v.scrollHeight; v.querySelector('.zu').onclick = ev => { ev.stopPropagation(); verlaufZu(); }; const vl = v.querySelector('.v-lesen:not(.v-auf):not(.v-platz)'), va = v.querySelector('.v-auf'), vp = v.querySelector('.v-platz'); if (vp) vp.onclick = ev => { ev.stopPropagation(); Platz.oeffnen(true); };   // PROBE spielstand
    if (vl) vl.onclick = ev => { ev.stopPropagation(); Lesen.oeffnen(true); };
    if (va) va.onclick = ev => { ev.stopPropagation(); const neben = /^(EPILOG|FREITAG_|ERGEBNIS|PROBE_)/.test(szeneJetzt); Aufhoeren.frage({ hier: !neben && Platz.an() && !!platzJetzt(), stand: neben ? null : standDa(), vorn: !neben, weiter: verlaufZu, weg: () => { Platz.auto(); neustart('AUFHOEREN', null, true); } }); }; };   // PROBE aufhoeren
  function verlaufZu() { $('#verlauf').classList.remove('an'); if (rueckPos < 0 && !blick.offen) halt(false); }
  let uhrKlicks = 0; uhrEl.onclick = () => { uhrKlicks++; clearTimeout(uhrEl.t); uhrEl.t = setTimeout(() => uhrKlicks = 0, 1500); if (uhrKlicks >= 5 && TESTMODUS) debugAn(); };   // 24.12.: in der öffentlichen Fassung kein Debug-Knopf mehr durch fünfmal Tippen auf die Uhr
  function debugAn() { $('#dbgknopf').style.display = 'block'; }
  function dbgInfo(ins) {
    const d = $('#dbginfo'); if (!d || !$('#debug').classList.contains('an')) return;
    const flags = Object.entries(V).filter(([k]) => !/^[A-Z_]+$/.test(k)).map(([k, v]) => `${k}=${k === 'uhr' || k === 'ankunft' || k === 'aufbruch' || k === 'abmarsch' ? uhrText(v) : JSON.stringify(v)}`).join('  ');
    d.textContent = `Zeile ${ins.nr + 1} · Handy-Punkte: ${V.punkte}\nWeg: ${pfad.join(' → ')}\n${flags}`;
  }
  const VORLAGEN = {
    'Prolog': ['PROLOG', {}],
    'Kapitel 1': ['K1', {}],
    'Weg A (lernen)': ['KAP2_A', {}],
    'Weg B (Bett)': ['KAP2_B', {}],
    'Weg C (Aufbruch 21:20)': ['S18_C', {}],
    'A: Anruf 22:45 (Flow)': ['ANRUF_A', { weg: 'A', flow: true, uhr: '22:45', uhr_zeigen: true }],
    'A: Anruf 22:45 (geschaut)': ['ANRUF_A', { weg: 'A', uhr: '22:45', uhr_zeigen: true, punkte: 1 }],
    'B: Überforderung 22:45': ['B_UEBER', { weg: 'B', uhr: '22:45', uhr_zeigen: true }],
    'A: Auftauchen 23:40': ['L5', { weg: 'A', flow: true, uhr: '23:40', uhr_zeigen: true }],
    'Party pünktlich (21:40)': ['PARTY_ANKUNFT', { uhr: '21:40', aufbruch: '21:20', uhr_zeigen: true, zugesagt: true }],
    'Party um 22:40 (Weg B)': ['PARTY_ANKUNFT', { uhr: '22:40', aufbruch: '22:20', weg: 'B', uhr_zeigen: true }],
    'Party nach dem Anruf (23:07)': ['PARTY_ANKUNFT', { uhr: '23:07', aufbruch: '22:47', weg: 'A', uhr_zeigen: true }],
    'Spät auf der Party (23:51)': ['PARTY_ANKUNFT', { uhr: '23:51', aufbruch: '23:31', weg: 'A', uhr_zeigen: true }],
    'Balkon (pünktlich)': ['BALKON', { uhr: '22:15', ankunft: '21:40', uhr_zeigen: true, besucht: 1, tanz: true, typ: 'party' }],
    'Bad 23:20': ['BAD', { uhr: '23:20', ankunft: '21:40', uhr_zeigen: true, besucht: 2, kueche: true, tanz: true, lied: true, mama: true, typ: 'party' }],
    'Kapitel 4 zu Hause': ['NACHT_ZUHAUSE', { weg: 'A', uhr: '23:40', uhr_zeigen: true }],
    'Kapitel 4 nach der Party': ['NACHT_PARTY', { uhr: 'Sa 01:00', ankunft: '21:40', uhr_zeigen: true, kueche: true, balkon: true, lynn: 'geschaut', typ: 'party' }],
    'Samstag zu Hause': ['SAMSTAG', { weg: 'A', typ: 'zuhause', uhr_zeigen: true, phantom: true }],
    'Samstag Afterparty': ['SAMSTAG', { typ: 'afterparty', uhr_zeigen: true, punkte: 2 }],
    'Sonntag': ['SONNTAG', { weg: 'B', typ: 'zuhause', uhr_zeigen: true }],
    'Prüfung (Party)': ['MONTAG', { typ: 'party', uhr_zeigen: true, punkte: 4 }],
    'Prüfung (Leiser)': ['MONTAG', { typ: 'zuhause', weg: 'A', phantom: true, uhr_zeigen: true, punkte: 0 }],
    'Prüfung (glücklich)': ['MONTAG', { typ: 'gluecklich', lynn: 'gm', uhr_zeigen: true, punkte: 3 }],
  };
  function debugBauen() {
    const d = $('#debug');
    d.innerHTML = `<b>DEBUG</b><pre id="dbginfo" style="white-space:pre-wrap;font-size:20px;color:#9f9;margin:10px 0"></pre>
      <div>Vorlage:</div><select id="dbgvorlage">${Object.keys(VORLAGEN).map(k => `<option>${k}</option>`).join('')}</select><button id="dbgvgo">Springen</button>
      <div style="margin-top:10px">Szene:</div><select id="dbgszene">${Object.keys(labels).map(k => `<option>${k}</option>`).join('')}</select><button id="dbgsgo">Springen</button>
      <div style="margin-top:10px"><label><input type="checkbox" id="dbgschnell"> schneller Text</label></div>
      <button id="dbgplus">+1 Handy</button> <button id="dbgminus">−1 Handy</button> <button id="dbgreset">Abzeichen/Enden löschen</button>
      <div id="dbgfehler" style="color:#f88;margin-top:10px"></div>`;
    const setze = obj => { for (const [k, v] of Object.entries(obj)) V[k] = typeof v === 'string' && /\d:\d\d$/.test(v) ? zeit(v) : v; zeigeUhr(); };
    $('#dbgvgo').onclick = e => { e.stopPropagation(); const [l, o] = VORLAGEN[$('#dbgvorlage').value]; neustart(l, () => setze(o)); };
    $('#dbgsgo').onclick = e => { e.stopPropagation(); neustart($('#dbgszene').value, () => { V.uhr_zeigen = true; zeigeUhr(); }); };
    $('#dbgschnell').onchange = e => schnell = e.target.checked;
    $('#dbgplus').onclick = () => V.punkte++; $('#dbgminus').onclick = () => V.punkte--;
    $('#dbgreset').onclick = () => { S = { abz: [], enden: [], entsch: {}, durchgaenge: 0, laeufe: 0, nachr: 0, endenGezeigt: 0 }; speichere(S); toast('gelöscht'); };
    $('#dbgfehler').textContent = pruefeSkript().join('\n');
    $('#dbgknopf').onclick = e => { e.stopPropagation(); d.classList.toggle('an'); };
    if (DEBUG) debugAn();
  }

  // ---------------- Bühne skalieren, Start ----------------
  function passe() {
    const w = window.innerWidth, h = window.innerHeight; if (Hochkant.passe(w, h)) return; const s = Math.min(w / 1920, h / 1080);   // PROBE hochkant
    B.style.transform = `translate(${(w - 1920 * s) / 2}px,${(h - 1080 * s) / 2}px) scale(${s})`; B.style.setProperty('--px', (1 / s).toFixed(3)); Breit.passe(B, w, h, s);   // PROBE breit
  }
  addEventListener('contextmenu', e => { if (e.pointerType === 'touch' || matchMedia('(pointer:coarse)').matches) e.preventDefault(); });   // 24.12.: langes Drücken am Handy öffnete „Bild speichern/teilen“
  window.addEventListener('resize', passe); window.addEventListener('orientationchange', () => setTimeout(passe, 300)); passe(); Hochkant.start({ melde() { passe(); sichtWechsel(); }, blick: () => blick.offen, auf: () => { if (blickMoeglich()) blickAuf(true); }, zu: () => blickZu() });   // PROBE hochkant
  if (window.visualViewport) visualViewport.addEventListener('resize', passe);

  // ---------------- Vollbild (V8.2) ----------------
  // Fester Knopf oben rechts. Am Handy holt jeder Tipp automatisch zurück ins Vollbild,
  // am PC nur der Knopf (Esc soll dort weiter funktionieren).
  const IPHONE = /iPhone|iPod/.test(navigator.userAgent);
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  const fsGeht = () => { const d = document.documentElement; return !!(d.requestFullscreen || d.webkitRequestFullscreen) && document.fullscreenEnabled !== false && !(window.DVW_APP && DVW_APP.voll); };   // APP: vom Startbildschirm-Symbol aus ist es schon Vollbild
  function vollbildAn() {
    if (fsEl() || !fsGeht()) return null;
    const d = document.documentElement; let p = null;
    try { p = d.requestFullscreen ? d.requestFullscreen({ navigationUI: 'hide' }) : d.webkitRequestFullscreen(); } catch (e) { }
    const danach = () => { try { if (screen.orientation && screen.orientation.lock && !Hochkant.an) screen.orientation.lock('landscape').catch(() => { }); } catch (e) { } setTimeout(passe, 250); };
    if (p && p.then) return p.then(danach).catch(() => { }); danach(); return null;
  }
  function vollbildAus() { try { if (document.exitFullscreen) document.exitFullscreen().catch(() => { }); else if (document.webkitExitFullscreen) document.webkitExitFullscreen(); } catch (e) { } }
  const vbKnopf = document.getElementById('vollbildknopf');
  function vbIcon() { const an = !!fsEl(); vbKnopf.classList.toggle('an', an); vbKnopf.title = an ? 'Vollbild beenden' : 'Vollbild'; vbKnopf.setAttribute('aria-label', vbKnopf.title); }
  ['pointerdown', 'pointerup', 'touchend', 'mousedown'].forEach(t => vbKnopf.addEventListener(t, e => e.stopPropagation()));
  vbKnopf.addEventListener('click', e => {
    e.stopPropagation(); e.preventDefault();
    if (IPHONE && !fsGeht()) { toast(Probe.an('breit') ? 'iPhone: Tipp auf „Teilen“, dann „Zum Home-Bildschirm“.<br>Von dort startet das Spiel ganz ohne Leisten.' : 'iPhone: Safari erlaubt kein Vollbild.<br>Quer halten, dann ist die Leiste fast weg.', Probe.an('breit') ? 5500 : 3500, true); return; }   // PROBE breit; vorn: lag im Menü unsichtbar hinter dem Bild
    if (fsEl()) { vollbildAbgewaehlt = true; vollbildAus(); } else { vollbildAbgewaehlt = false; vollbildAn(); }
  });
  // 24.12.: Bildschirm wach halten. Handys dunkeln nach 15–30 s ohne Berührung ab; Szenen, die von selbst laufen (Filme, Prüfung, Stille nach der Party),
  // sind länger. Gilt bis 3 Minuten nach dem letzten Tippen, danach darf das Handy wie gewohnt schlafen.
  let wach = null, wachHolt = false, zuletztGetippt = 0;
  async function wachBleiben() {
    if (wach || wachHolt || document.hidden || !navigator.wakeLock) return; wachHolt = true;
    try { const w = wach = await navigator.wakeLock.request('screen'); w.addEventListener('release', () => { if (wach === w) wach = null; }); } catch (e) { }
    wachHolt = false;
  }
  ['pointerdown', 'keydown'].forEach(t => addEventListener(t, () => { zuletztGetippt = Date.now(); wachBleiben(); }, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => { if (!document.hidden && zuletztGetippt) { zuletztGetippt = Date.now(); wachBleiben(); } });
  setInterval(() => { if (wach && Date.now() - zuletztGetippt > 180000) wach.release().catch(() => { }); }, 15000);
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(t => document.addEventListener(t, () => { vbIcon(); setTimeout(passe, 120); setTimeout(passe, 500); }));
  // jeder Tipp am Handy: zurück ins Vollbild (pointerup/touchend zählen als Nutzer-Geste)
  let vollbildAbgewaehlt = false;   // V8.8 (G67): wer es per Knopf beendet, wird nicht zurückgezwungen
  const tippVollbild = e => { if (e.pointerType === 'mouse' || vollbildAbgewaehlt) return; if (e.target && e.target.closest && e.target.closest('#vollbildknopf,#appseite')) return; if (!fsEl()) vollbildAn(); };
  addEventListener('pointerup', tippVollbild, true); addEventListener('touchend', tippVollbild, true);
  vbIcon();
  // Körnung
  (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); const d = x.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); const k = $('#koernung'); k.style.background = `url(${c.toDataURL()})`; k.style.inset = '-60px'; })();

  const ersteDa = () => !!LADEN.erste && !LADEN.erste.size;   // PROBE schnellstart
  function init() {
    const src = Sprache.story(document.getElementById('story').textContent);   // PROBE englisch
    const r = parse(src); prog = r.P; labels = r.L;
    // Texte vorab lesen (für Startbildschirm)
    prog.forEach(p => { if (p.t === 'cmd' && p.name === 'text') befehl(p); if (p.t === 'cmd' && p.name === 'abzeichenliste') befehl(p); });
    const fehler = pruefeSkript(); if (fehler.length) console.warn('Skript-Hinweise:\n' + fehler.join('\n'));
    debugBauen();
    const ios = /iPhone|iPod/.test(navigator.userAgent);
    $('#drehen').classList.add('aktiv');
    Rahmen.init({
      TEXTE, S: () => S, speichere: () => speichere(S), abz: () => ABZ, blick: () => ({ zahl: blick.zahl, leer: blick.leer }),
      // V8.9 (Patrick 24.11.): was man auf genau diesem Weg verpasst hat (Endbildschirm)
      verpasst() { if (!V.typ) return []; const L = [], party = V.typ !== 'zuhause';
        if (!party) L.push('geburtstag'); else if (!V.gesungen) L.push('lied');
        L.push('feuerloescher'); if (!V.tanz) L.push('mia'); if (!V.kueche) L.push('tim');
        if (V.typ !== 'afterparty') L.push('afterparty'); if (V.lynn !== 'gm') L.push('lynn'); return L; },
      entscheidungen() { const alle = prog.filter(p => p.t === 'wahl').reduce((n, p) => n + p.opts.filter(o => o.ziel !== '!wackeln').length, 0); return [Math.max(0, alle - Object.keys(S.entsch).length), alle]; },
      iosHinweis: ios ? 'iPhone: Safari erlaubt kein Vollbild für Webseiten. Am besten quer halten und die Adressleiste ausblenden.' : '',
      async ersterTipp() {
        Ton.init();
        await vollbildAn();
      },
      spielen() { Ton.init(); Glas.neu(); neustart(); },
      band: () => Band.vorbereiten(V, c => eintrag(c).datei),   // PROBE band
      bandBeispiel() { const c = []; ['PROLOG', 'K1', 'S18', 'KUECHE', 'BALKON', 'GM_START', 'TANZ', 'M4', 'M5', 'MONTAG'].forEach(l => { for (let i = labels[l], n = 0; i !== undefined && i < prog.length && n < 5; i++) { const p = prog[i]; if (p.t === 'cmd' && p.name === 'bild') { const x = p.arg.split(/\s+/)[0]; if (eintrag(x).datei && !c.includes(x)) { c.push(x); n++; } } } }); return Band.vorbereiten(Band.beispiel(c), x => eintrag(x).datei); },
      minuten: () => gespielt() / 60000, handyMinuten: () => Handy.zeitAn() / 60000,   // PROBE uhrzeit, handyzeit
      stromWeg: () => Strom.weg(),   // PROBE strom
      mehr: () => V.mehr,   // PROBE groesser
      woanders: () => V.woanders || 0, epilog(label, setze) { Ton.init(); neustart(label, setze || null, true); }, ergebnis() { Ton.init(); neustart('ERGEBNIS', null, true); },   // PROBE uhrzeit, lynnhandy
      stand: () => Platz.weiter() || standDa(), weiterspielen() { Ton.init(); const p = Platz.weiter(); if (p) Platz.laden(p); else fortsetzen(); },   // PROBE spielstand: „Weiter“ geht genau da weiter, wo man war
      halt: haltDa, haltName, abHier(s) { Ton.init(); fortsetzen(s); },   // PROBE abhier
    });
    grundzustand();
    // 30.11.: Vorspann (Hinweise → Bitte kurz warten → Fertig) vor dem Homescreen, ohne Musik. Rahmen.start erst danach.
    // Automatische Tests (navigator.webdriver) überspringen ihn, ?vorspann=an erzwingt ihn dort.
    const ohneVorspann = (navigator.webdriver && !/[?&]vorspann=an/.test(location.search)) || /[?&]vorspann=aus/.test(location.search) || typeof Vorspann === 'undefined' || !!(window.DVW_APP && DVW_APP.installiert);   // APP: ein Tipp aufs Symbol, gleich der Anfangsscreen
    if (ohneVorspann) { Rahmen.start(false); LADEN.eilig = false; }
    else Vorspann.zeigen({
      stand: () => LADEN.ende || ersteDa() ? 1 : Math.min(.99, LADEN.erste ? LADEN.ersteFertig / LADEN.ersteGesamt : LADEN.fertig / LADEN.gesamt),
      ende: () => LADEN.ende || ersteDa(), warten: f => LADEN.warten.push(f),   // PROBE schnellstart
      ton: () => { try { Ton.init(); } catch (e) { } },   // Tipp auf „Verstanden“ schaltet Web Audio frei
      los: () => { LADEN.eilig = false; Rahmen.start(false); },
    });
    // N63: Das erste Bild der Seite (#erst) geht, sobald alles darunter wirklich zu sehen ist, spätestens nach 4 s
    { const erst = $('#erst'), offen = [...document.querySelectorAll('#zimmer img')].filter(i => i.src && !i.complete && i.getClientRects().length); if (erst) Promise.race([Promise.all(offen.map(i => i.decode().catch(() => { }))), new Promise(r => setTimeout(r, 4000))]).then(() => { erst.classList.add('weg'); setTimeout(() => erst.remove(), 500); }); }
    setTimeout(vorladenAlle, ohneVorspann ? 200 : 50);
  }

  return {
    zurueck() {   // PROBE zurueck: Zurück-Taste des Handys schließt, was offen ist
      if ($('#verlauf').classList.contains('an')) { verlaufZu(); return true; }
      if (!blick.offen) return false;
      if (Handy.fotoOffen) Handy.fotoGrossZu(); else if (Handy.app === 'chat') Handy.lesenZuListe(); else blickZu();
      return true;
    },
    platzJetzt, platzLaden, platzGeht: p => !p.ab || labels[p.ab.label] !== undefined, get flug() { return !!flug; },   // PROBE spielstand
    ABBRUCH, init, uhrText, datumText, akku, bildHTML, bzzz, pause, sichtbar, sichtZeit, spielZeit: spielUhr.zeit, sichtWarte, spielWarte, leitungFrei, get schnell() { return schnell; }, get steht() { return pausiert || unsichtbar(); },
    get V() { return V; }, get pfad() { return pfad; }, get pc() { return pc; }, get prog() { return prog; }, get labels() { return labels; },
    _debug: { get tippt() { return !!tippWarter && !flug; }, get stelle() { return { V, pfad, pfadPlus, vl: verlauf.length, bild: aktBild && aktBild.code, gesicht: gesichtFest, blick: { zahl: blick.zahl, leer: blick.leer }, abzNeu, partyAn, spur }; }, verlauf: l => { if (l) verlauf = l; return gen; }, effekt, spul, spulKennen: (von, bis) => { if (!spul.bits) spulLaden(); for (let i = labels[von]; i < labels[bis]; i++) spulMerke(i); spulSichern(); }, zeit, zeige: (c, m) => zeigeBild(c, m || "schnitt"), zeigeUhr, autoFahrt: v => autoFahrt(v), lichtEreignis: s => lichtEreignis(s), get vz() { return vz; }, vzPlus: x => { vz += x; }, get textZahl() { return textZahl; }, nullTexte: () => { textZahl = 0; vz = 0; }, neustart, szeneNeu, besuchtL, fehlerLog, pruefeSkript, get aktuell() { return prog[pc]; }, tippen: () => { if (tippt) ueberspringen = true; else if (tippWarter) tippWarter(); }, setSchnell: v => schnell = v, pausieren: an => halt(!!an || rueckPos >= 0 || blick.offen) },
  };
})();

