// Rückfall-Prüfung (t_rueckfall.py): Mitschreiber, wird vor dem Spiel in die Seite geladen.
// Schreibt alles in window.__RF: Ereignisse (Bild, Text, Ton …) und Verstöße gegen die Regeln aus docs/FEHLERLISTE.md.
// Jede Regel trägt die Fehlernummer (W01 …). Neue Patrick-Meldung = neue Regel hier oder in t_rueckfall.py.
(() => {
  const RF = window.__RF = { verstoesse: [], ereignisse: [], toene: [], zaehler: {}, frames: 0 };
  window.__animTest = true;   // Handy-Übergänge auch im Schnelldurchlauf zeigen (W01 entsteht nur in der Animation)
  const MUSIK = /(M1_party|party_fern|mia_lied|\/lied\.mp3|muffled_party|lernflow|lofi_melancholy|restaurant_lofi|party_club2|ende_warm|tim_party|Outro)/;
  const MELDETON = /(bzzz|msg|nachricht|ping|benachr)/i;
  const zaehle = k => RF.zaehler[k] = (RF.zaehler[k] || 0) + 1;
  function ort() {
    let s = '', z = null, lab = '';
    try { s = Spiel.uhrText(); const a = Spiel._debug.aktuell; z = a ? a.nr + 1 : null; } catch (e) { }
    return { s, z, bild: RF.bild || '' };
  }
  const gemeldet = {};
  function verstoss(regel, text, schluessel) {
    const o = ort(); const k = regel + '|' + (schluessel || text) + '|' + o.z;
    if (gemeldet[k]) return; gemeldet[k] = 1;
    RF.verstoesse.push(Object.assign({ regel, text }, o));
  }
  RF.verstoss = verstoss;

  // ---------- Ton: welche Datei läuft gerade, wie laut kommt sie an? ----------
  const abUrl = new WeakMap();
  const oFetch = window.fetch;
  window.fetch = function (u, ...a) {
    return oFetch.call(this, u, ...a).then(r => { const oab = r.arrayBuffer.bind(r); r.arrayBuffer = () => oab().then(b => { try { abUrl.set(b, String(u)); } catch (e) { } return b; }); return r; });
  };
  const oDec = BaseAudioContext.prototype.decodeAudioData;
  BaseAudioContext.prototype.decodeAudioData = function (b, ok, f) {
    const url = abUrl.get(b) || '';
    const p = oDec.call(this, b, buf => { if (buf) buf.__url = url; ok && ok(buf); }, f);
    if (p && p.then) p.then(buf => { if (buf) buf.__url = url; }).catch(() => { });
    return p;
  };
  const oCon = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (z, ...a) { (this.__out = this.__out || new Set()).add(z); return oCon.call(this, z, ...a); };
  const oDis = AudioNode.prototype.disconnect;
  AudioNode.prototype.disconnect = function (...a) { if (!a.length) this.__out = new Set(); else if (a[0] instanceof AudioNode && this.__out) this.__out.delete(a[0]); return oDis.apply(this, a); };
  function pegel(n, tiefe = 0) {   // größte Verstärkung von diesem Knoten bis zum Lautsprecher
    if (!n || tiefe > 12) return 0;
    if (n instanceof AudioDestinationNode) return 1;
    let g = 1; if (n instanceof GainNode) g = Math.abs(n.gain.value);
    let m = 0; if (n.__out) for (const z of n.__out) { if (z instanceof AudioParam) continue; m = Math.max(m, pegel(z, tiefe + 1)); }
    return g * m;
  }
  const aktiv = new Set();
  const oStart = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (...a) {
    const url = (this.buffer && this.buffer.__url) || '?';
    const o = ort();
    const e = { n: this, url, t: performance.now(), loop: this.loop, dauer: this.buffer ? this.buffer.duration : 0, z: o.z };
    aktiv.add(e); this.addEventListener('ended', () => aktiv.delete(e)); const stumm = !!document.querySelector('#handy.handy-stumm');
    RF.toene.push({ url: url.replace(/^.*\//, ''), s: o.s, z: o.z, stumm });
    // W09: Handy stumm geschaltet → keine Melde-/Vibrationstöne
    let phantom = false; try { phantom = !!Spiel.V.phantom; } catch (x) { }   // gewollt: Phantomvibration nach dem Stummschalten (Text „Ich hab doch …“)
    if (stumm && !phantom && MELDETON.test(url)) verstoss('W09', 'Ton trotz stummem Handy: ' + url.replace(/^.*\//, ''));
    return oStart.apply(this, a);
  };
  const doppelSeit = {};
  setInterval(() => {
    const laut = [...aktiv].map(e => ({ e, p: pegel(e.n) })).filter(x => x.p > .03 && MUSIK.test(x.e.url));
    const proUrl = {}; laut.forEach(x => (proUrl[x.e.url] = proUrl[x.e.url] || []).push(x));
    // W08: dieselbe Musik zweimal gleichzeitig (versetzt = „doppelt“)
    for (const u in proUrl) if (proUrl[u].length > 1) { const k = 'gleich ' + u; doppelSeit[k] = doppelSeit[k] || performance.now(); if (performance.now() - doppelSeit[k] > 1500) verstoss('W08', 'Musik doppelt (gleiche Datei 2×): ' + u.replace(/^.*\//, '') + ' (gestartet bei z' + proUrl[u].map(x => x.e.z).join(', z') + ')', k); } else delete doppelSeit['gleich ' + u];
    // W08: zwei verschiedene Musikstücke länger als 3 s übereinander (Überblenden ist kürzer)
    const urls = Object.keys(proUrl);
    if (urls.length > 1) { const k = 'zwei ' + urls.sort().join('+'); doppelSeit[k] = doppelSeit[k] || performance.now(); if (performance.now() - doppelSeit[k] > 3000) verstoss('W08', 'Zwei Musikstücke gleichzeitig: ' + urls.map(u => u.replace(/^.*\//, '') + ' ' + proUrl[u][0].p.toFixed(2)).join(' + '), k); }
    else Object.keys(doppelSeit).filter(k => k.startsWith('zwei ')).forEach(k => delete doppelSeit[k]);
  }, 250);

  // ---------- H26: Uhr läuft nie rückwärts ----------
  let uhrAlt = null, uhrAltText = '';
  setInterval(() => { try { const u = Spiel.V.uhr; if (typeof u !== 'number' || !u) return; if (uhrAlt !== null && u < uhrAlt) verstoss('H26', `Uhr rückwärts: ${uhrAltText} → ${Spiel.uhrText()}`, uhrAltText); uhrAlt = u; uhrAltText = Spiel.uhrText(); } catch (e) { } }, 100);

  // ---------- Bild/Uhr/Handy: bei jedem Bild, Text und jeder Wahl ----------
  const HELL = ['tag', 'morgen'];
  function stimmung(c) { try { const e = BILDER[c]; return e && e.stimmung || ''; } catch (e) { return ''; } }
  function verdeckt() { const s = document.querySelector('#schwarz'), k = document.querySelector('#karte'); return (s && s.classList.contains('an')) || (k && k.classList.contains('an')); }
  function handyInHand() {   // Handy offen und wirklich im Bild (nicht noch unterwegs nach oben/unten)
    try { if (!Handy.offen || document.querySelector('#handy').classList.contains('weg')) return false;
      const q = (document.querySelector('#handy .screen') || document.querySelector('#handy')).getBoundingClientRect(); return q.top < innerHeight * .5 && q.bottom > innerHeight * .5; } catch (e) { return false; } }
  function liegtSichtbar(code) {   // Handy liegt sichtbar im Bild und wird nicht vom Handy in der Hand verdeckt
    let e; try { e = BILDER[code]; } catch (x) { } if (!e || !e.handy) return false;
    const bilder = [...document.querySelectorAll('#welt .ebene.an img')]; const w = bilder.find(i => !i.classList.contains('ov-v') && !i.classList.contains('blink')) || document.querySelector('#welt');
    const sc = document.querySelector('#handy .screen') || document.querySelector('#handy');
    if (!w || !sc) return true; const r = w.getBoundingClientRect(), q = sc.getBoundingClientRect();
    let L = r.left, T = r.top, CW = r.width, CH = r.height;
    if (w.naturalWidth && getComputedStyle(w).objectFit === 'cover') { const sk = Math.max(r.width / w.naturalWidth, r.height / w.naturalHeight); CW = w.naturalWidth * sk; CH = w.naturalHeight * sk; L = r.left + (r.width - CW) / 2; T = r.top + (r.height - CH) / 2; }
    const [x, y, bw, bh] = e.handy; const cx = L + (x + bw / 2) * CW, cy = T + (y + bh / 2) * CH;
    if (cx < 0 || cy < 0 || cx > innerWidth || cy > innerHeight - 4) return false;   // außerhalb des sichtbaren Ausschnitts
    liegtSichtbar.info = `Handy im Bild bei ${Math.round(cx)},${Math.round(cy)}; Handy in der Hand ${Math.round(q.left)}–${Math.round(q.right)} × ${Math.round(q.top)}–${Math.round(q.bottom)}`;
    return !(cx >= q.left && cx <= q.right && cy >= q.top && cy <= q.bottom);
  }
  let letzt = null;   // letztes gezeigtes Bild {code, uhr, s}
  function pruefeZustand(anlass) {
    let V; try { V = Spiel.V; } catch (e) { return; } if (!V) return;
    const c = RF.bild; if (!c || verdeckt()) return;
    const m = (V.uhr || 0) % 1440, st = stimmung(c);
    // W07: abends/nachts (ab 20:00, vor 06:00) kein Tag-Bild
    if ((m >= 20 * 60 || m < 6 * 60) && HELL.includes(st)) verstoss('W07', `Uhr ${Spiel.uhrText()} aber Tag-Bild ${c} (${st})`, c + Math.floor(V.uhr / 60));
    // W06 / Regel i: Handy in der Hand, aber im Bild liegt es noch sichtbar da
    if (handyInHand() && liegtSichtbar(c)) verstoss('W06', `Handy in der Hand, im Bild ${c} liegt es noch (${liegtSichtbar.info})`, c);
    // W10: Montag früh (nach der Nacht am Ladekabel) Akku fast voll
    if (Math.floor(V.uhr / 1440) === 3 && m >= 390 && m <= 480) { const a = Spiel.akku(); if (a < 95) verstoss('W10', `Akku Mo ${Spiel.uhrText()} = ${a} %`, 'akku'); }
  }
  const VERBOTEN_W02 = ['N38c', 'N38n', 'LP6', 'LP10'];
  function neuesBild(code, modus) {
    let V = {}; try { V = Spiel.V; } catch (e) { }
    const schwarz = verdeckt(); const akt = (() => { try { return Spiel._debug.aktuell; } catch (e) { return null; } })();
    const zr = akt && akt.t === 'cmd' && (akt.name === 'zeitraffer' || akt.name === 'montage' || akt.name === 'schnittgewitter');
    const auWar = RF.analogSeitBild; RF.analogSeitBild = !!document.querySelector('#analoguhr.an');
    RF.ereignisse.push({ typ: 'bild', code, modus, s: (() => { try { return Spiel.uhrText(); } catch (e) { return ''; } })(), uhr: V.uhr, schwarz, z: akt ? akt.nr + 1 : null });
    // W02: diese Nahbilder von Lynn kommen nie mehr (Stift-Rückblende u. a.)
    if (VERBOTEN_W02.includes(code)) verstoss('W02', 'Nahbild ' + code + ' gezeigt', code);
    if (letzt && !zr) {
      const a = stimmung(letzt.code), b = stimmung(code), weich = /langsam/.test(modus || '');
      const hellWechsel = a && b && !['foto', 'traum'].includes(a) && !['foto', 'traum'].includes(b) && HELL.includes(a) !== HELL.includes(b);
      const sprung = (V.uhr || 0) - letzt.uhr >= 90;
      // W03: Tag↔Nacht oder großer Zeitsprung → Schwarz dazwischen (oder Karte); harter Schnitt verboten
      const gleicherOrt = letzt.code === code || /geste|gesicht|pose|sanft|pool/.test(modus || '') || (auWar && stimmung(letzt.code) === b);   // große Uhr hat den Zeitsprung gezeigt, gleicher Ort (GM_UHR „gar nicht gemerkt“)   // gleiches Bild / nur Hände oder Gesicht: kein Ortswechsel
      if ((hellWechsel || sprung) && !schwarz && !weich && !gleicherOrt) verstoss('W03', `${letzt.code} (${a}, ${letzt.s}) → ${code} ${modus || ''} (${b}) ohne Schwarz${sprung ? ', Zeitsprung ' + Math.round(((V.uhr || 0) - letzt.uhr) / 60 * 10) / 10 + ' h' : ''}`, letzt.code + '>' + code);
      // B22: dasselbe Bild direkt noch einmal aufgebaut (Flackern)
      if (letzt.code === code && !schwarz && !/dunkel|geste|pose/.test(modus || '')) zaehle('B22 ' + code);
    }
    letzt = { code, uhr: V.uhr || 0, s: (() => { try { return Spiel.uhrText(); } catch (e) { return ''; } })() };
    RF.bild = code;
  }
  function hook() {
    if (!window.Protokoll || typeof Spiel === 'undefined') return setTimeout(hook, 50);
    const ol = Protokoll.log;
    Protokoll.log = function (typ, x) {
      try {
        if (typ === 'bild') { const [c, ...m] = String(x).split(' '); neuesBild(c, m.join(' ')); }
        else if (typ === 'text' || typ === 'wahl') { RF.ereignisse.push({ typ, x: String(x).slice(0, 80), s: Spiel.uhrText(), z: (Spiel._debug.aktuell || {}).nr + 1 }); pruefeZustand(typ); }
        else if (typ === 'karte') { RF.ereignisse.push({ typ, x }); letzt = letzt && Object.assign({}, letzt, { karte: true }); }
        else if (typ === 'js-fehler') verstoss('JS', 'JavaScript-Fehler: ' + x);
        else if (typ === 'handy' && /^story /.test(String(x))) setTimeout(() => { const h = document.querySelector('[data-app=story] .st-fuss span.rot'); if (h) verstoss('H25', 'Story-Herz schon rot bei neuer Story: ' + x, String(x)); }, 0);
      } catch (e) { RF.fehler = String(e); }
      return ol.apply(this, arguments);
    };
    // W09 (Philip 28.11. abends, wie WhatsApp): im offenen Chat kein Meldeton (außer Banner einer anderen Unterhaltung), stumm nie;
    // am Sperrbildschirm / in anderen Apps SOLL es klingen → gezählt (RF.sperrTon), Auswertung in t_rueckfall.py
    const ob = Spiel.bzzz; RF.sperrTon = 0; RF.appTon = 0;
    try { Spiel.bzzz = function (o) { try { if (!(o && o.phantom)) { const app = (document.querySelector('#handy .app.an') || {}).dataset?.app;
      if (document.querySelector('#handy.handy-stumm')) verstoss('W09', 'Meldeton trotz stummem Handy (App ' + app + ')');
      else if (handyInHand() && app === 'chat' && !document.querySelector('#handy .hhinweis.an')) verstoss('W09', 'Meldeton im offenen Chat (keine andere Unterhaltung)');
      else if (handyInHand() && app === 'sperr') RF.sperrTon++; else if (handyInHand()) RF.appTon++; } } catch (e) { } return ob.apply(this, arguments); }; } catch (e) { RF.fehler = 'bzzz-Haken: ' + e; }
    // nach einer Karte ist der nächste Bildwechsel durch die Karte verdeckt → zählt als Schwarz (Karte blendet seit W03-Behebung in Schwarz)
  }
  hook();

  // ---------- W01: versteckte Handy-Ebenen dürfen nie aufblitzen ----------
  let versteckt = null;
  function sammleVersteckte() {
    const h = document.querySelector('#handy'); if (!h) return null;
    const l = [];
    h.querySelectorAll('.app > *').forEach(el => { const cs = getComputedStyle(el); if (cs.opacity === '0' && !el.getAnimations().length) l.push(el); });
    return l;
  }
  function frame() {
    RF.frames++;
    if (document.querySelector('#analoguhr.an')) RF.analogSeitBild = true;
    // 29.11.: im Schnelllauf ist die große Uhr manchmal kürzer als ein Frame an – Klassenwechsel direkt mitschreiben (W03 GM_UHR war sonst zufällig rot)
    if (!RF.auBeob) { const au = document.querySelector('#analoguhr'); if (au) { RF.auBeob = new MutationObserver(() => { if (au.classList.contains('an')) RF.analogSeitBild = true; }); RF.auBeob.observe(au, { attributes: true, attributeFilter: ['class'] }); } }
    try {
      if (!versteckt && typeof Spiel !== 'undefined' && document.querySelector('#handy .app')) versteckt = sammleVersteckte();
      const chat = document.querySelector('[data-app=chat]');
      if (chat) {
        const sichtbar = el => { if (!el) return false; const op = +getComputedStyle(el).opacity; if (op < .02) return false; let p = el; while (p && p !== document.body) { const cs = getComputedStyle(p); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < .02) return false; p = p.parentElement; } return true; };
        const men = chat.querySelector('.c-menue'), dia = chat.querySelector('.c-dialog');
        // beim echten Stummschalten (Handy.gruppeStumm) blendet das Menü/der Dialog nach dem Schließen 0,2 s aus – das ist kein Aufblitzen
        const jetzt = performance.now(); for (const k of ['menue', 'dialog']) { const an = chat.classList.contains(k); if (an || RF[k + 'War']) RF[k + 'Bis'] = jetzt + 450; RF[k + 'War'] = an; }   // 24.12.: Frist zählt ab dem ersten Bild NACH dem Schließen – bei einem Ruckler über 450 ms wurde sonst das normale Ausblenden gemeldet
        if (!chat.classList.contains('menue') && !(jetzt < (RF.menueBis || 0)) && sichtbar(men)) verstoss('W01', 'Stumm-Menü (.c-menue) sichtbar ohne Stummschalten', 'menue');
        if (!chat.classList.contains('dialog') && !(jetzt < (RF.dialogBis || 0)) && sichtbar(dia)) verstoss('W01', 'Stumm-Dialog (.c-dialog) sichtbar ohne Stummschalten', 'dialog');
      }
      // H05: in Gruppen-Chats werden die Haken nie blau
      if (chat && chat.classList.contains('an') && RF.frames % 6 === 0 && chat.querySelector('.av.gr') && chat.querySelector('.hk.blau')) verstoss('H05', 'Blaue Haken in einer Gruppe', 'gruppe');
      // allgemein: eine Ebene, die versteckt ist (opacity 0), wird von einer Animation sichtbar gemacht
      if (versteckt) for (const el of versteckt) {
        const an = el.getAnimations().filter(a => { try { if (typeof CSSTransition !== 'undefined' && a instanceof CSSTransition) return false;   // gewollte Ausblende-Übergänge zählen nicht
 return a.effect.getKeyframes().some(k => 'opacity' in k); } catch (e) { return false; } });
        if (an.length && +getComputedStyle(el).opacity > .02) verstoss('W01', 'Versteckte Handy-Ebene durch Animation sichtbar: ' + (el.className || el.tagName), el.className);
      }
    } catch (e) { RF.fehler = String(e); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // ---------- W04: nie dreimal Blinzeln in 1,5 s (Patrick 25.11.: „3× in unter 1 s“) ----------
  const blinks = [];
  const mo = new MutationObserver(ms => { for (const m of ms) { const t = m.target; if (!t.classList || !t.classList.contains('zu') || (m.oldValue || '').split(' ').includes('zu')) continue;
    if (!(t.classList.contains('blink') || t.classList.contains('ov-v'))) continue;
    const j = performance.now(); blinks.push(j); while (blinks.length && j - blinks[0] > 1500) blinks.shift(); zaehle('blinzeln');
    if (blinks.length >= 3) verstoss('W04', '3× Blinzeln in 1,5 s (' + (RF.bild || '') + ')', RF.bild); } });
  const starteMO = () => { const w = document.querySelector('#welt'); if (w) mo.observe(w, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true }); else setTimeout(starteMO, 100); };
  starteMO();

  // ---------- L08 (25.12.): Ruck, Wackeln, Zittern sind zu sehen, wenn sie ausgelöst werden; kein Lichtblitz von selbst ----------
  const BEWEGT = { ruck: 'kruck', wackeln: 'wackelbild', zittern: 'zittern' }, laeuftNoch = k => k.getAnimations().some(a => a.playState === 'running' && Object.values(BEWEGT).includes(a.animationName));
  const starteL08 = () => { const k = document.querySelector('#kamera'), w = document.querySelector('#weiss'); if (!k || !w) return setTimeout(starteL08, 100);
    new MutationObserver(ms => { const neu = new Set(); for (const m of ms) { const alt = (m.oldValue || '').split(/\s+/); for (const c of Object.keys(BEWEGT)) if (k.classList.contains(c) && !alt.includes(c)) neu.add(c); }
      for (const c of neu) { zaehle('bewegt'); if (!getComputedStyle(k).animationName.split(', ').includes(BEWEGT[c]) && !laeuftNoch(k)) verstoss('L08', c + ' ausgelöst, aber nicht zu sehen (Klassen: ' + k.className + ')', c); } }).observe(k, { attributes: true, attributeFilter: ['class'], attributeOldValue: true });
    let gewollt = -1e9; new MutationObserver(ms => { for (const m of ms) if (w.classList.contains('an') && !(m.oldValue || '').split(/\s+/).includes('an')) gewollt = performance.now(); }).observe(w, { attributes: true, attributeFilter: ['class'], attributeOldValue: true });
    w.addEventListener('animationstart', e => { if (/blitz$/.test(e.animationName) && performance.now() - gewollt > 900) verstoss('L08', 'Lichtblitz ' + e.animationName + ' ohne Auslöser', e.animationName); }); };
  starteL08();
})();
