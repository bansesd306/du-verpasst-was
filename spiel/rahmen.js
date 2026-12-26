// =====================================================================
//  RAHMEN: Startbildschirm, Menü, Enden, Abzeichen, Beenden
//  (aus der Demo „start-und-ende.html“; ein Zimmer für alles: drinnen trist,
//   draußen hinter dem Fenster die Party). IDs im HTML tragen „z-“ davor.
// =====================================================================
const Rahmen = (() => {
  let api = null;
  const bw = document.getElementById('zimmer');
  const $ = id => document.getElementById(id === 'bw' ? 'zimmer' : 'z-' + id);
  const reduziert = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const ENDEN = ['Leiser', 'Blaues Licht', 'Montagabend'];   // V8.9: ein Name pro Schluss (Pizza / Jonas schreibt / Lynn)
  const TOENUNG = {
    'Leiser': 'radial-gradient(ellipse 700px 500px at 800px 760px,rgba(90,110,220,.18),transparent 70%)',
    'Blaues Licht': 'radial-gradient(ellipse 900px 600px at 900px 740px,rgba(54,180,255,.28),transparent 70%)',
    'Montagabend': 'radial-gradient(ellipse 900px 600px at 900px 740px,rgba(255,140,170,.22),transparent 70%)'
  };
  // Handy auf dem Tisch je Ende: umgedreht / meldet sich ab und zu / Display dauerhaft an
  const HANDY = { 'Leiser': 'unten', 'Blaues Licht': 'hell', 'Montagabend': 'unten' };
  const T = (k, d) => (api && api.TEXTE[k] != null && api.TEXTE[k] !== '') ? Probe.wort(api.TEXTE[k]) : Sprache.wort(d);   // PROBE texte, abspann, englisch
  const S = () => api.S();
  // Abzeichen: [Name, Symbol, Farbe 1, Farbe 2, was man getan hat, vager Hinweis]
  function ABZ() { return api.abz().map(n => { const s = (typeof ABZ_STIL !== 'undefined' && ABZ_STIL[n]) || ['★', '#ffcf4a', '#ff7a2f', '', '']; return [n, s[0], s[1], s[2], s[3] || '', s[4] || '']; }); }
  function stil(n) { return ABZ().find(a => a[0] === n) || [n, '★', '#ffcf4a', '#ff7a2f', '', '']; }
  function verpasst() { return ABZ().filter(a => !S().abz.includes(a[0])); }
  const laeufe = () => S().laeufe || 0;
  const sichern = () => api.speichere();

  // Zeitpläne, damit Wechsel sauber abbrechen
  let plaene = [];
  let verpasstPlan = null, verpasstLauf = null;
  // 24.12.: zählt nur, solange man den Bildschirm sieht (App-Wechsel, Hochformat) – sonst liefen die Sätze am Ende ungesehen durch
  function plan(fn, ms) { const p = { aus: false }; plaene.push(p); Spiel.sichtWarte(ms).then(() => { if (!p.aus) fn(); }); return p; }
  function planStopp() { plaene.forEach(p => { p.aus = true; }); plaene = []; }

  // Handy, Tablet, Safari: weniger Grafikspeicher im Anfangsscreen (N43). Die Randabdunklung liegt als kleines, großgezogenes Bild da statt als bildschirmgroße Ebene
  if (window.SPARMODUS) {
    bw.classList.add('spar'); const v = $('vignette'), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 256; c.height = 144;
    x.setTransform(128, 0, 0, 72, 128, 72); const g = x.createRadialGradient(0, 0, 0, 0, 0, Math.SQRT2); g.addColorStop(.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.62)'); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); v.appendChild(c);
  }
  // ---------------- Draußen ----------------
  const farben = ['#ff9a3c', '#ff4fa3', '#ffd27a', '#9a5cff', '#3cf0ff', '#7dff8a', '#ff6a3c', '#ffe14d'];
  let aktiv = false, feuerRate = .025, vorbeiT = null, flackZ = 0;
  (() => {
    const bok = bw.querySelector('#z-draussen .bokeh');
    for (let i = 0; i < 34; i++) {
      const e = document.createElement('div'); e.className = 'bok'; const g = 30 + Math.random() * 120;
      e.style.cssText = 'width:' + g + 'px;height:' + g + 'px;left:' + (Math.random() * 105 - 3) + '%;top:' + (25 + Math.random() * 80) + '%;' +
        'background:' + farben[i % farben.length] + ';--d:' + (1.5 + Math.random() * 3.5).toFixed(1) + 's;--v:-' + (Math.random() * 4).toFixed(1) + 's;' +
        '--x:' + Math.round(Math.random() * 40 - 20) + 'px;--y:' + Math.round(Math.random() * 30 - 15) + 'px';
      bok.appendChild(e);
    }
    const svg = $('kette'), ns = 'http://www.w3.org/2000/svg';
    [[-10, 60, 520, 90, 150], [-10, 140, 520, 110, 190]].forEach(k => {
      const [x0, y0, x1, y1, tief] = k, mx = (x0 + x1) / 2;
      const p = document.createElementNS(ns, 'path');
      p.setAttribute('d', 'M' + x0 + ' ' + y0 + ' Q' + mx + ' ' + tief + ' ' + x1 + ' ' + y1);
      p.setAttribute('stroke', 'rgba(20,8,24,.7)'); p.setAttribute('stroke-width', '1.5'); p.setAttribute('fill', 'none'); svg.appendChild(p);
      for (let t = .04; t < 1; t += .075) {
        const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * x1, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * tief + t * t * y1;
        const c = document.createElementNS(ns, 'circle'); c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', (y + 5).toFixed(1)); c.setAttribute('r', '4.5');
        const f = farben[Math.floor(Math.random() * farben.length)];
        c.setAttribute('fill', f); c.setAttribute('class', 'bulb');
        c.setAttribute('style', 'filter:drop-shadow(0 0 6px ' + f + ');--d:' + (1 + Math.random() * 1.4).toFixed(2) + 's;--v:-' + (Math.random() * 2).toFixed(2) + 's');
        svg.appendChild(c);
      }
    });
  })();
  // Feuerwerk (läuft nur, solange das Zimmer zu sehen ist)
  const feuer = (() => {
    const cv = bw.querySelector('#z-draussen canvas'), ctx = cv.getContext('2d'), W = 508, H = 398; cv.width = W; cv.height = H;
    let teile = [], raketen = [], laeuft = false, zuletzt = 0;
    function rakete() { raketen.push({ x: 60 + Math.random() * (W - 120), y: H, ziel: 40 + Math.random() * 130, v: 6 + Math.random() * 2, f: farben[Math.floor(Math.random() * farben.length)] }); }
    function knall(x, y, f) { const n = 46 + Math.floor(Math.random() * 30), f2 = farben[Math.floor(Math.random() * farben.length)];
      for (let i = 0; i < n; i++) { const w = Math.random() * 6.283, sp = 1 + Math.random() * 3.2; teile.push({ x, y, vx: Math.cos(w) * sp, vy: Math.sin(w) * sp, l: 1, f: i % 3 ? f : f2 }); } }
    function bild(jetzt) {   // k: vergangene Zeit in 60stel Sekunden, sonst doppelt so schnell auf Handys mit 120 Bildern pro Sekunde (N44)
      if (!aktiv) { laeuft = false; return; }
      const dt = jetzt - zuletzt; if (dt < 12) { requestAnimationFrame(bild); return; } zuletzt = jetzt; const k = dt > 250 ? 1 : Math.min(3, dt / 16.67);
      ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = `rgba(0,0,0,${1 - .78 ** k})`; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      raketen.forEach(r => { r.y -= r.v * k; r.v *= .985 ** k; ctx.fillStyle = 'rgba(255,230,200,.9)'; ctx.fillRect(r.x, r.y, 2, 6); if (r.y <= r.ziel) { r.tot = 1; knall(r.x, r.y, r.f); } });
      raketen = raketen.filter(r => !r.tot);
      teile.forEach(t => { t.x += t.vx * k; t.y += t.vy * k; t.vy += .045 * k; t.vx *= .985 ** k; t.l -= .012 * k;
        ctx.globalAlpha = Math.max(t.l, 0); ctx.fillStyle = t.f; ctx.beginPath(); ctx.arc(t.x, t.y, 1.8, 0, 7); ctx.fill(); });
      ctx.globalAlpha = 1; teile = teile.filter(t => t.l > 0);
      if (Math.random() < feuerRate * k) rakete();
      requestAnimationFrame(bild);
    }
    return { an() { if (reduziert || laeuft) return; laeuft = true; rakete(); requestAnimationFrame(bild); } };
  })();
  // Jemand läuft drüben am Fenster vorbei, das Licht im Zimmer wird kurz dunkler
  const lichtfall = $('lichtfall');
  function vorbei() {
    if (!aktiv) return;
    const gl = bw.querySelector('#z-draussen .vorbei'); gl.classList.remove('geht'); void gl.offsetWidth; gl.classList.add('geht');
    setTimeout(() => lichtfall.classList.add('dunkel'), 700); setTimeout(() => lichtfall.classList.remove('dunkel'), 4200);
    vorbeiT = setTimeout(vorbei, 16000 + Math.random() * 12000);
  }
  bw.addEventListener('pointermove', ev => {
    const r = bw.getBoundingClientRect();
    bw.style.setProperty('--px', ((ev.clientX - r.left) / r.width - .5).toFixed(3));
    bw.style.setProperty('--py', ((ev.clientY - r.top) / r.height - .5).toFixed(3));
  });
  const sp = bw.querySelector('#z-menue .spielen');
  function sog(an) { bw.classList.toggle('sog', an); bw.style.setProperty('--sog', an ? 1 : 0); }
  ['pointerenter', 'focus'].forEach(t => sp.addEventListener(t, () => sog(true)));
  ['pointerleave', 'blur'].forEach(t => sp.addEventListener(t, () => sog(false)));

  // ---------------- Ton ----------------
  // Gedämpfte Partymusik (Philips „Muffled Party“) als Stream: läuft sofort an, ohne auf das Laden
  // und Dekodieren aller anderen Töne zu warten. Datei ist schon leiser gemischt (auch iPhone, das die
  // Lautstärke von Audio-Elementen ignoriert). Autoplay wird versucht, sonst startet sie beim ersten Berühren.
  // V8.5: Auf dem iPhone blieb das Audio-Element stumm (Stumm-Schalter / Artefakt-Rahmen). Deshalb beides:
  // Das Element startet sofort (Autoplay-Versuch); sobald Web Audio läuft und die Datei dekodiert ist,
  // übernimmt der Web-Audio-Loop „party_fern“ (wie bis V8.1) und das Element wird ausgeblendet.
  const fern = (() => {
    const START_VOL = .4;   // Gemini-Prüfung 26.11.: Startbildschirm −8 dB, damit die Titelmusik nicht leiser wirkt
    // 24.12.: Die Übernahme durch Web Audio lief nie (geprüft wurde window.Ton, das es nicht gibt). Bewusst aus gelassen: das Element ist
    // schon richtig gemischt (−23 LUFS wie die Web-Audio-Fassung) und spart auf dem iPhone rund 39 MB entpackten Ton.
    const WEB_UEBERNAHME = false, vol = () => { const f = Lesen.laut('musik'); if (el) el.muted = !f; return START_VOL * f; };   // PROBE einstellungen; muted, weil iPhones die Lautstärke nicht ändern lassen
    let el = null, soll = false, fadeT = null, web = false, webT = null;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { }
    const mach = () => { if (!el) { el = new Audio('ton/muffled_party_start.mp3'); el.loop = true; el.preload = 'auto'; el.setAttribute('playsinline', ''); } return el; };
    function blende(ziel, ms, fertig) {
      clearInterval(fadeT); const e = mach(), v0 = e.volume, t0 = performance.now();
      fadeT = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); try { e.volume = v0 + (ziel - v0) * k; } catch (x) { } if (k >= 1) { clearInterval(fadeT); fertig && fertig(); } }, 40);
    }
    function webAn() {
      if (web || !WEB_UEBERNAHME || !Ton.bereit) return;
      web = true; Ton.loop('party_fern', true);
      clearInterval(webT);
      webT = setInterval(() => {
        if (!soll) { clearInterval(webT); return; }
        if (Ton.hat('muffled_party') && Ton.laeuftKontext) { clearInterval(webT); if (el && !el.paused) blende(0, 1200, () => { if (web) el.pause(); }); }
      }, 250);
    }
    return {
      leiser() { if (el && soll && !el.paused) blende(vol(), 250); },
      vorladen() { try { mach().load(); } catch (e) { } },
      start() {
        soll = true;
        if (WEB_UEBERNAHME && Ton.bereit) { webAn(); if (web && Ton.hat('muffled_party')) return; }
        const e = mach();
        if (!e.paused) { blende(vol(), 600); return; }
        try { e.volume = 0; } catch (x) { }
        const p = e.play(); if (p && p.catch) p.catch(() => { });
        blende(vol(), 900);
      },
      stopp(ms = 900) {
        soll = false; clearInterval(webT);
        if (web) { web = false; Ton.loop('party_fern', false); }
        if (!el || el.paused) return; blende(0, ms, () => { if (!soll) el.pause(); });
      },
      sicht(da) { if (!el || web) return; if (!da) { clearInterval(fadeT); el.pause(); } else if (soll) this.start(); },
      get laeuft() { return web || (!!el && !el.paused); },
      get web() { return web; },
    };
  })();
  fern.vorladen();
  // 24.12.: App-Wechsel oder Bildschirm aus im Menü → Partymusik anhalten (ein Audio-Element spielt am Handy sonst im Hintergrund weiter), danach weiter
  document.addEventListener('visibilitychange', () => fern.sicht(!document.hidden));
  // Erstes Berühren irgendwo (auch vor dem eigentlichen Klick): Musik sofort an, solange Start/Menü zu sehen sind
  const erstesBeruehren = () => {
    if (!bw.classList.contains('an') || bw.classList.contains('ende-an')) return;
    if (typeof Ton !== 'undefined') Ton.init();   // Web Audio im Tipp freischalten (iPhone), lädt die Töne
    if (!fern.laeuft || !fern.web) fern.start();
  };
  ['pointerdown', 'touchend', 'pointerup', 'click', 'keydown'].forEach(t => addEventListener(t, erstesBeruehren, true));
  let bzzzZaehler = 0;
  function ton(name) {
    if (name === 'party_fern') { fern.start(); return; }
    if (!api || typeof Ton === 'undefined' || !Ton.bereit) return;   // 24.12.: stand hier als window.Ton – das gibt es nicht (const), deshalb waren Vibrieren, Abzeichen-Ton und Lichtschalter im Rahmen immer stumm
    if (name === 'bzzz') { if (bzzzZaehler++ < 3) Ton.spiele('bzzz', { vol: .5 }); return; }  // nur die ersten paar, sonst nervt es
    Ton.spiele(name);
  }

  // ---------------- Nachrichten auf dem Start ----------------
  const nachr = [[220, 140], [300], [160, 90, 120], [260, 110], [190], [140, 200], [310, 60], [230]];
  const stapel = $('stapel'), kopf = $('stapelkopf'), anz = $('anzahl');
  let nIdx = 0, hIdx = 0, nStart = null, nTimer = null;
  let still = false; const istStill = () => Probe.an('freitag') && (still || S().still);   // PROBE freitag: nach „Nächster Freitag“ kommt im Menü nichts mehr
  function zaehlerText() { const n = S().nachr || 0; if (istStill()) { anz.textContent = 'Keine neuen Nachrichten'; return; } anz.textContent = n + (n === 1 ? ' neue Nachricht' : ' neue Nachrichten'); }
  // PROBE ergebnis: eine einzige Nachricht im Menü ist echt. Sie kommt, sobald man ein Ende gefunden hat, und bleibt liegen.
  let echt = null;
  function echteNachricht() {
    const freitag = Probe.an('freitag') && S().enden.length > 2 && !istStill(); if (echt && echt.isConnected && echt.classList.contains('jonas') !== freitag) echt.remove();
    if (echt && echt.isConnected || !bw.classList.contains('menue-an') || !(freitag || Probe.an('ergebnis')) || !S().enden.length) return false;
    echt = document.createElement('button'); echt.type = 'button'; echt.className = 'nk echt'; echt.classList.toggle('jonas', freitag); echt.innerHTML = `<div class="ic"><i></i></div><div class="tx"><div class="wer">${freitag ? 'Jonas' : 'Prüfungsamt'}</div><div class="satzt">${freitag ? 'bist du dabei??' : 'Ihr Ergebnis liegt vor.'}</div></div>`;
    echt.addEventListener('click', los(echt, () => freitag ? api.epilog('FREITAG_NEU') : api.ergebnis())); stapel.after(echt); ton('bzzz'); return true;
  }
  function neu() {
    if (nIdx > 0 && echteNachricht()) return;
    const m = nachr[nIdx % nachr.length]; nIdx++; S().nachr = (S().nachr || 0) + 1;
    const k = document.createElement('div'); k.className = 'nk';
    k.innerHTML = '<div class="ic"><i></i></div><div class="tx"><div class="wer"></div><div class="was"></div></div>';
    k.querySelector('.wer').textContent = 'Neue Nachricht';
    const was = k.querySelector('.was'), vp = verpasst();
    if (laeufe() > 0 && vp.length && nIdx % 2 === 1) {
      const s = document.createElement('span'); s.className = 'klar'; s.textContent = vp[hIdx % vp.length][5]; hIdx++;
      was.appendChild(s); setTimeout(() => s.classList.add('zu'), 1700);
    } else m.forEach(w => { const b = document.createElement('i'); b.style.width = w + 'px'; was.appendChild(b); });
    stapel.appendChild(k);
    kopf.classList.add('an'); zaehlerText();
    const karten = stapel.querySelectorAll('.nk');
    for (let j = 0; j < karten.length; j++) {
      const alter = karten.length - 1 - j;
      karten[j].classList.toggle('alt1', alter === 1); karten[j].classList.toggle('alt2', alter === 2);
      if (alter >= 3 && !karten[j].classList.contains('weg')) { karten[j].classList.add('weg'); const x = karten[j]; setTimeout(() => x.remove(), 900); }
    }
    ton('bzzz');
    // V8.6: Lampe flackert nur noch bei jeder dritten Nachricht, weich
    if (!reduziert) { bw.classList.remove('flack'); void bw.offsetWidth; bw.classList.add('flack'); }
    sichern();
  }
  function nachrichtenStart(verz) {
    nachrichtenStopp(); if (istStill()) { stapel.querySelectorAll('.nk').forEach(k => k.remove()); kopf.classList.add('an'); zaehlerText(); if (!still) nStart = setTimeout(echteNachricht, verz + 1500); return; }
    nStart = setTimeout(() => { neu(); nTimer = setInterval(neu, 3600); }, verz);
  }
  function nachrichtenStopp() { clearTimeout(nStart); clearInterval(nTimer); nStart = nTimer = null; }
  function uhrzeitSetzen() { const j = new Date(), hm = ('0' + j.getHours()).slice(-2) + ':' + ('0' + j.getMinutes()).slice(-2); bw.querySelectorAll('#z-menue .zeit').forEach(z => z.textContent = hm); }

  // ---------------- Zustände ----------------
  let akt = null, tippAb = 0, laeuft = false, ersterTipp = true, weiterWarter = null;
  let seiteAb = 0;
  bw.addEventListener('click', ev => { if (ev.detail && performance.now() - seiteAb < 450 && ev.target.closest('.schirm2 button')) { ev.stopPropagation(); ev.preventDefault(); } }, true);   // N48: Ein Tipp, der noch der Seite davor galt, drückt hier nichts
  function zeige(id) {
    akt = id; seiteAb = performance.now();
    bw.querySelectorAll('.schirm2').forEach(s => s.classList.toggle('an', s.id === 'z-' + id));
    const tipp = (id === 's-ende' || id === 's-wusst');
    bw.classList.toggle('tippbar', tipp);
    if (tipp) tippAb = Date.now() + 500;
  }
  function blitz() { if (reduziert) return; const b = $('blitz'); b.classList.remove('an'); void b.offsetWidth; b.classList.add('an'); }
  function zeigen() {
    bw.classList.remove('weg'); bw.classList.add('an');
    if (!aktiv) { aktiv = true; feuer.an(); clearTimeout(vorbeiT); if (!reduziert) vorbeiT = setTimeout(vorbei, 6000); }
  }
  function weg() { zeitVor = null; still = false; Album.schliessen(); Storykarte.zu(); Falle.stopp(); Zugleich.schliessen(); Alle.schliessen(); Handys.schliessen();
    planStopp(); nachrichtenStopp(); handyStopp(); clearTimeout(vorbeiT);
    aktiv = false; bw.classList.remove('an', 'weg'); laeuft = false; fern.stopp(700);
  }
  // PROBE: Reste der vorigen Vorführung wegräumen. Wer mittendrin die nächste startet, sah sonst zwei Seiten übereinander
  let vorNr = 0, uhrLauf = 0;
  function vorRaeumen() {
    vorNr++; planStopp(); clearInterval(uhrLauf); zeitVor = null; Storykarte.zu(); Album.schliessen(); Fenster.schliessen(); Zugleich.schliessen(); Alle.schliessen(); Handys.schliessen(); Band.schliessen();
    ['echtzeit', 'mehr', 'spuren', 'bescheidwahl'].forEach(x => { const e = $(x); e.style.display = 'none'; e.classList.remove('da'); e.querySelectorAll('.da').forEach(y => y.classList.remove('da')); });
    const bil = $('bilanz'), k = $('k-bweiter'); if (bil) bil.style.display = bil.style.opacity = bil.style.transition = ''; k.onclick = null; k.style.display = ''; k.classList.remove('da'); bw.classList.remove('bilanz-an');
  }
  function besuch() {
    const l = Math.min(laeufe(), 3);
    bw.style.setProperty('--lebhaft', l);
    feuerRate = .025 * (1 + .6 * l);
    $('hinweis').textContent = laeufe() === 0 ? T('start_hinweis', 'Kopfhörer, Ton an, Querformat') : laeufe() === 1 ? 'Die Party läuft noch.' : 'Immer noch.';
    $('enden').textContent = T('menue_enden', 'Enden gefunden: {n} von 3').replace('{n}', S().enden.length);
  }
  function startZeigen(nachWeg) {
    planStopp(); handyStopp(); zeigen();
    bw.classList.remove('ende-an', 'licht-aus', 'menue-an', 'sammlung', 'sog', 'bilanz-an');   // bilanz-an: wer die Bilanz verlässt, bevor sie fertig ist, sah danach nur Schwarz
    bw.style.setProperty('--sog', 0);
    zeige(null);
    $('toenung').style.background = 'none'; handySetzen(null);
    sp.classList.remove('gelesen'); wk.classList.remove('gelesen');
    bzzzZaehler = 0; besuch(); uhrzeitSetzen(); Zimmer.einrichten(S());   // PROBE zimmer
    if (nachWeg && laeufe() > 0) { S().nachr = (S().nachr || 0) + 6 + Math.floor(Math.random() * 7); zaehlerText(); kopf.classList.add('an'); sichern(); }
    if (typeof Ton !== 'undefined') { Ton.outroAus(); Ton.stille && Ton.stille(); }   // ⚑20 (Philip 28.11.): Ton ist kein window-Feld – vorher lief das nie, die Endmusik lief im Menü weiter   // V8.9: auch beim Zurückkommen ins Menü nach dem Ende (Endmusik lief doppelt mit)
    ton('party_fern');   // beim allerersten Laden: Autoplay-Versuch (Browser blockt evtl. bis zum ersten Tippen)
    bw.classList.remove('anlauf'); void bw.offsetWidth; bw.classList.add('anlauf');
    bw.classList.add('tippbar'); tippAb = Date.now() + 500;
    nachrichtenStart(nachWeg ? 1500 : 2400);
  }
  // 24.12.: „Weiter: Samstag“ steht nur da, wenn ein angefangener Durchgang gespeichert ist (Seite mitten im Spiel neu geladen)
  const wk = bw.querySelector('#z-menue .weiter');
  function weiterKnopf() { const s = api && api.stand && api.stand(); wk.style.display = s ? '' : 'none'; if (s) wk.querySelector('.mt').textContent = T('menue_weiter', 'Weiter: {k}').replace('{k}', s.titel + (s.z && s.uhr ? ', ' + s.uhr : '')); }
  // PROBE hinter, lynnhandy: erst nach einem gefundenen Ende bzw. nach dem Lynn-Ende
  const fk = bw.querySelector('#z-menue [data-t="Fenster"]'), hk = bw.querySelector('#z-menue [data-t="Hinter"]'), lk = bw.querySelector('#z-menue [data-t="Lynn"]');
  const nurZeit = () => !Probe.an('fenster') && Probe.an('zugleich') && !!S().spur, nurAlle = () => !Probe.an('hinter') && !nurZeit() && !(Probe.an('fenster') && Probe.an('zugleich')) && Probe.an('alle');
  function probeKnoepfe() {
    // „Zur selben Zeit“ und „Der Freitag von allen“ liegen sonst auf den Seiten „Was du verpasst hast“ und „Hinter der Geschichte“; ohne die Seiten stehen sie selbst im Menü
    hk.style.display = (Probe.an('hinter') || nurAlle()) && S().enden.length ? '' : 'none'; hk.querySelector('.mt').textContent = Probe.an('hinter') ? T('menue_hinter', 'Hinter der Geschichte') : 'Der Freitag von allen';
    lk.style.display = Handys.punkt(S()) ? '' : 'none'; lk.querySelector('.mt').textContent = Handys.mehr() ? T('menue_handys', 'Andere Handys') : (Handys.einziges() || {}).name || '';
    fk.style.display = (Probe.an('fenster') || nurZeit()) && S().enden.length ? '' : 'none'; fk.querySelector('.mt').textContent = Probe.an('fenster') ? T('menue_fenster', 'Was du verpasst hast') : 'Zur selben Zeit';
    bw.classList.toggle('pr-voll', [hk, lk, fk].some(k => k.style.display === ''));
  }
  async function zumMenue(leise) {
    if (bw.classList.contains('menue-an')) return;
    if (ersterTipp) { ersterTipp = false; ton('party_fern'); if (api.ersterTipp) await api.ersterTipp(); }
    bw.classList.add('menue-an'); bw.classList.remove('tippbar');
    if (!leise) blitz();
    const en = $('enden'); en.textContent = T('menue_enden', 'Enden gefunden: {n} von 3').replace('{n}', Zimmer.enden(S()));
    en.classList.remove('neu'); weiterKnopf(); probeKnoepfe(); Zimmer.einrichten(S()); Zimmer.entwickeln(S(), sichern); if (!istStill()) Falle.menue(); Offline.frage(); $('lesenk').style.display = Lesen.dabei() ? '' : 'none'; $('lesenk').firstChild.textContent = Lesen.titel(); $('platzk').style.display = Platz.an() && Platz.etwasDa() ? '' : 'none'; $('sprachek').style.display = Probe.an('englisch') ? '' : 'none'; $('sprachek').textContent = Sprache.en ? 'Deutsch' : 'English'; $('sprachek').lang = Sprache.en ? 'de' : 'en';   // PROBE offline, lesen
    if (S().enden.length > (S().endenGezeigt || 0)) { void en.offsetWidth; en.classList.add('neu'); S().endenGezeigt = S().enden.length; sichern(); }
  }

  // ---------------- Handy auf dem Tisch ----------------
  let hTimer = null;
  function handySetzen(ende) {
    const h = $('handy'), g = $('handyglow'); handyStopp();
    h.setAttribute('class', ''); g.className = '';
    if (!ende) return;
    const z = HANDY[ende]; h.classList.add('h-' + z); g.classList.add('g-' + z);
    if (z === 'oben' && !reduziert) hTimer = setTimeout(function los() { aufleuchten(false); hTimer = setTimeout(los, 6500 + Math.random() * 3500); }, 2600);
  }
  function aufleuchten(mitTon) {
    const h = $('handy'), g = $('handyglow');
    h.classList.remove('blip'); g.classList.remove('blip'); void h.offsetWidth; h.classList.add('blip'); g.classList.add('blip');
    if (mitTon && typeof Ton !== 'undefined' && Ton.bereit) Ton.spiele('bzzz', { vol: .35 });
  }
  function handyStopp() { clearTimeout(hTimer); hTimer = null; }

  // ---------------- Ende-Karte ----------------
  function endeVorbereiten(n) {
    nachrichtenStopp();
    bw.classList.remove('menue-an', 'licht-aus', 'sammlung', 'sog'); bw.style.setProperty('--sog', 0);
    bw.classList.add('ende-an');
    $('toenung').style.background = TOENUNG[n] || 'none';
    handySetzen(n);
  }
  function endeKarte(n, verz) {
    endeVorbereiten(n);
    const s = stil(n), med = $('e-med');
    med.style.setProperty('--c1', s[2]); med.style.setProperty('--c2', s[3]); med.querySelector('span').textContent = s[1];
    med.style.setProperty('--verz', (verz || .3) + 's');
    $('e-nr').textContent = T('ende_nr', 'Ende {x} von 3').replace('{x}', ENDEN.indexOf(n) + 1);
    $('e-name').textContent = n;
    $('e-satz').textContent = s[4].replace('Ende: ', '');
    if (api && api.variante === 'lynn') { $('e-satz').textContent = 'Das Handy liegt umgedreht auf dem Tisch.';   /* V8.9: Titel heißt jetzt selbst „Montagabend“ */ $('toenung').style.background = 'radial-gradient(ellipse 900px 600px at 900px 740px,rgba(255,140,170,.22),transparent 70%)'; }
    zeige(null); void bw.offsetWidth;
    zeige('s-ende');
  }

  // ---------------- Abzeichen ----------------
  let letzter = null;
  // Bilanz Zeile für Zeile auf Schwarz, dann „Weiter“
  // V9.1 (Patrick 26.11., F): erst der Handy-Satz allein (blendet aus), dann „Du hast verpasst:“ eins nach dem anderen, Lynn mit längerer Pause, dann Enden/Entscheidungen
  function bilanzZeigen() {
    const bil = $('bilanz'), knopf = $('k-bweiter'); bil.classList.add('da'); knopf.classList.remove('da');
    zeige('s-bilanz'); bw.classList.add('bilanz-an');
    const ph = $('p-handy'), pv = $('p-verpasst'), rest = [$('p-enden'), $('p-entsch')].filter(x => x && x.innerHTML.trim());
    [ph, pv, ...rest].forEach(x => { if (x) { x.style.display = 'none'; x.classList.remove('aus'); } });
    let u = reduziert ? 0 : 1000; const z = ms => reduziert ? 0 : ms;
    if (ph && ph.innerHTML.trim()) {
      const h2 = ph.querySelector('.h2');
      plan(() => { ph.style.display = ''; void ph.offsetWidth; ph.classList.add('da'); }, u);
      if (h2) { plan(() => h2.classList.add('da'), u + z(2600)); u += z(6200); } else u += z(4000);
      plan(() => ph.classList.add('aus'), u); u += z(1400); plan(() => { ph.style.display = 'none'; }, u); u += z(400);
    }
    const vp = verpasstLauf;
    if (vp && pv) {
      plan(() => { pv.style.display = ''; void pv.offsetWidth; pv.classList.add('da'); }, u); const sp = [...pv.querySelectorAll('.vk, .vp')];
      sp.forEach(x => { plan(() => x.classList.add('da'), u); u += z(1500); });
      if (vp.lynn) { u += z(2600); plan(() => pv.insertAdjacentHTML('beforeend', '<span class="vl">… und <b>' + vp.tx('lynn') + '</b>.</span>'), u); plan(() => { const l = pv.querySelector('.vl'); if (l) l.classList.add('da'); }, u + 60); u += z(3000); }
      u += z(600);
    }
    rest.forEach(x => { plan(() => { x.style.display = ''; void x.offsetWidth; x.classList.add('da'); }, u); u += z(1600); });
    plan(() => knopf.classList.add('da'), u + z(600));
    // Philip 29.11. nachts: nach „Weiter“ erst die Bilanz auf Schwarz ausblenden, dann das Zimmer langsam aus dem Schwarz holen – kein Aufblitzen, kein Text über Text
    return new Promise(r => { knopf.onclick = async ev => { ev.stopPropagation(); knopf.onclick = null; const mehr = Probe.an('groesser') && api.mehr && api.mehr(), verrat = mehr && mehr.n > 2 && !S().verraten; if (verrat) { S().verraten = 1; sichern(); await mehrZeigen(bil, knopf, mehr); } if (Probe.an('uhrzeit')) await echtzeitZeigen(bil, knopf); if (Probe.an('spuren') && !verrat && Glas.zahl() > 11) await spurenZeigen(bil, knopf);   // PROBE uhrzeit, spuren
      const sb = $('s-bilanz'), dk = bw.querySelector('.zdeckel');
      const fertig = () => { bil.style.display = bil.style.opacity = bil.style.transition = ''; if (dk) { dk.style.transition = 'none'; dk.style.opacity = '1'; void dk.offsetWidth; }
        bw.classList.remove('bilanz-an'); sb.style.transition = ''; sb.style.opacity = ''; [ph, pv, ...rest].forEach(x => { if (x) x.style.display = ''; });
        r(); if (dk) { void dk.offsetWidth; dk.style.transition = 'opacity 1.4s ease'; dk.style.opacity = '0'; plan(() => { dk.style.transition = ''; dk.style.opacity = ''; }, 1500); } };
      if (reduziert) return fertig();
      sb.style.transition = 'opacity .8s'; sb.style.opacity = '0'; plan(fertig, 900); }; });
  }
  // PROBE uhrzeit: noch auf Schwarz, nach der Bilanz – die echte Uhr, die echte Spielzeit und eine Frage. Die Uhr läuft weiter, solange man hinschaut.
  let zeitVor = null;   // Vorführung: { minuten, handyMinuten, stromWeg, woanders, bescheid } statt der echten Werte
  function echtzeitZeigen(bil, knopf) {
    $('bescheidwahl').style.display = 'none'; $('bescheidwahl').classList.remove('da'); knopf.style.display = '';
    const wert = n => zeitVor && n in zeitVor ? zeitVor[n] : api[n] ? api[n]() : 0;
    const e = $('echtzeit'), [p1, p2, p3] = e.querySelectorAll('p'), b = p1.querySelector('b'), z = ms => reduziert ? 0 : ms, min = Math.max(1, Math.round(wert('minuten')));
    const stell = () => { const j = new Date(), t = ('0' + j.getHours()).slice(-2) + ':' + ('0' + j.getMinutes()).slice(-2); if (b.textContent !== t) b.textContent = t; };
    p1.querySelector('span').textContent = T('echtzeit_1', 'Es ist'); stell(); clearInterval(uhrLauf); const lauf = uhrLauf = setInterval(stell, 500);
    p2.textContent = T('echtzeit_2', 'Du hast {n} Minuten hier verbracht.').replace('{n}', min).replace(/^(.*)\b1 Minuten/, '$1eine Minute');
    const hm = Probe.an('handyzeit') ? Math.round(wert('handyMinuten')) : 0;   // PROBE handyzeit
    if (hm) { p2.appendChild(document.createElement('br')); p2.appendChild(document.createTextNode(T('echtzeit_handy', 'Davon {n} an einem Handy, das es nicht gibt.').replace('{n}', hm === 1 ? Sprache.wort('eine') : Math.min(hm, min)))); }
    const sw = Probe.an('strom') ? wert('stromWeg') : 0; if (sw) { p2.appendChild(document.createElement('br')); p2.appendChild(document.createTextNode(T('echtzeit_strom', 'Und {n} % von deinem echten Akku.').replace('{n}', sw))); }   // PROBE strom
    if (Probe.an('woanders') && api.woanders) {   // PROBE woanders
      const w = wert('woanders'), mal = ['', 'Einmal', 'Zweimal', 'Dreimal', 'Viermal', 'Fünfmal'][w] || w + '-mal';
      p2.appendChild(document.createElement('br')); p2.appendChild(document.createTextNode(w ? T('echtzeit_weg', '{mal} warst du zwischendurch woanders.').replace('{mal}', Sprache.wort(mal)) : T('echtzeit_da', 'Und kein einziges Mal etwas anderes aufgemacht.')));
    }
    p3.textContent = T('echtzeit_3', 'Was hast du verpasst?');
    [p1, p2, p3].forEach(p => p.classList.remove('da')); knopf.classList.remove('da'); bil.style.transition = 'opacity .7s'; bil.style.opacity = '0';
    plan(() => { bil.style.display = 'none'; e.style.display = ''; }, z(900)); plan(() => p1.classList.add('da'), z(1500)); plan(() => p2.classList.add('da'), z(4200)); plan(() => p3.classList.add('da'), z(7400));
    const wahl = Probe.an('bescheid') && (zeitVor ? zeitVor.bescheid : !S().bescheid) ? $('bescheidwahl') : null; plan(() => { if (wahl) { knopf.style.display = 'none'; wahl.style.display = ''; void wahl.offsetWidth; } (wahl || knopf).classList.add('da'); }, z(9200));   // PROBE bescheid
    return new Promise(r => plan(() => { let gewaehlt = false; if (wahl) wahl.onclick = async ev => { ev.stopPropagation(); const w = ev.target.closest('button'); if (!w || gewaehlt) return; gewaehlt = true; if (!zeitVor) { S().bescheid = 1; sichern(); } wahl.classList.remove('da');
        if (w.dataset.w === 'ja') { const satz = await Bescheid.ja(!!zeitVor); p3.classList.remove('da'); await new Promise(f => plan(f, z(1200))); p3.textContent = T(satz[0] === 'O' ? 'bescheid_ja' : 'bescheid_nein', satz); p3.classList.add('da'); await new Promise(f => plan(f, z(3400))); }
        if (knopf.onclick) knopf.onclick(ev); };
      knopf.onclick = ev => { ev.stopPropagation(); knopf.onclick = null; clearInterval(lauf); if (wahl) { wahl.classList.remove('da'); wahl.style.display = 'none'; knopf.style.display = ''; } $('s-bilanz').querySelectorAll('#z-echtzeit p').forEach(p => p.classList.remove('da')); knopf.classList.remove('da');
      plan(() => { e.style.display = 'none'; r(); }, z(900)); }; }, z(9200)));
  }
  // PROBE groesser: Die letzte Frage, bei der es ums Handy ging, steht noch mal da, so wie man sie gesehen hat. Dann schrumpft die Handy-Antwort auf ihre echte Größe, der alte Rand bleibt stehen.
  const oft = n => Sprache.wort(['kein einziges Mal', 'einmal', 'zweimal', 'dreimal', 'viermal', 'fünfmal', 'sechsmal', 'siebenmal', 'achtmal', 'neunmal', 'zehnmal', 'elfmal', 'zwölfmal'][n] || n + '-mal');
  function mehrZeigen(bil, knopf, m) {
    const e = $('mehr'), w = e.querySelector('.gr-w'), p = e.querySelector('p'), z = ms => reduziert ? 0 : ms; w.innerHTML = ''; w.classList.remove('da', 'echt'); p.classList.remove('da');
    m.t.forEach((t, i) => { const d = document.createElement('div'), s = document.createElement('span'); d.className = 'gr-b'; d.textContent = t; if (m.i.includes(i)) { d.classList.add('mehr'); d.style.setProperty('--mehr', m.s); s.className = 'gr-rand'; } const k = document.createElement('div'); k.className = 'gr-k'; k.append(d, s); w.appendChild(k); });
    const sag = (t, u) => { plan(() => p.classList.remove('da'), z(u)); plan(() => { p.innerHTML = ''; t.forEach((x, i) => { if (i) p.appendChild(document.createElement('br')); p.appendChild(document.createTextNode(x)); }); p.classList.add('da'); }, z(u + 1000)); };
    knopf.classList.remove('da'); bil.style.transition = 'opacity .7s'; bil.style.opacity = '0';
    plan(() => { bil.style.display = 'none'; e.style.display = ''; void e.offsetWidth; w.querySelectorAll('.mehr').forEach(g => { const r = g.nextSibling, B = g.offsetWidth, H = g.offsetHeight; r.style.width = B + 'px'; r.style.height = g.parentNode.style.height = H + 'px'; }); w.classList.add('da'); }, z(900));
    sag([T('groesser_1', 'Fällt dir was auf?')], 1600);
    plan(() => { w.classList.add('echt'); ton('klick'); }, z(5800)); sag([m.i.length > 1 ? T('groesser_2b', 'Zwei waren größer.') : T('groesser_2', 'Eine war größer.')], 5200);
    const wort = oft(m.n), G = wort[0].toUpperCase() + wort.slice(1);
    sag([T('groesser_3', '{mal} ging es ums Handy, und jedes Mal war die Handy-Antwort ein Stück größer.').replace('{mal}', G), T('groesser_4', 'Genommen hast du sie {mal}.').replace('{mal}', m.ja === m.n ? Sprache.wort('jedes Mal') : oft(m.ja))], 8200);
    sag([T('groesser_5', 'Das war Absicht. Apps machen das den ganzen Tag.'), T('groesser_6', 'Eigentlich verboten. Art. 25 DSA.')], 14000);   // Digital Services Act: Abs. 3 nennt genau das als Beispiel (bestimmte Auswahl stärker hervorheben)
    plan(() => knopf.classList.add('da'), z(17200));
    return new Promise(r => plan(() => { knopf.onclick = ev => { ev.stopPropagation(); knopf.onclick = null; w.classList.remove('da'); p.classList.remove('da'); knopf.classList.remove('da'); plan(() => { e.style.display = 'none'; r(); }, z(900)); }; }, z(17200)));
  }
  // PROBE spuren: Das Display geht aus. Ein Licht wandert darüber, und auf dem Glas sind alle Tipps dieses Durchgangs zu sehen.
  function spurenZeigen(bil, knopf) {
    const e = $('spuren'), c = e.querySelector('canvas'), [p1, p2, p3] = e.querySelectorAll('p'), z = ms => reduziert ? 0 : ms;
    p1.textContent = Glas.zahl(); p2.textContent = Glas.mitFinger() ? T('spuren_1', 'Fingerabdrücke.') : T('spuren_1m', 'Klicks.'); p3.textContent = T('spuren_2', 'Alle von dir.');
    [c, p1, p2, p3].forEach(x => x.classList.remove('da')); knopf.classList.remove('da'); bil.style.display = 'none'; e.style.display = ''; Glas.male(c);
    const ende = Glas.folge((x, y) => { c.style.setProperty('--lx', (50 + x * 46).toFixed(1) + '%'); c.style.setProperty('--ly', (50 + y * 46).toFixed(1) + '%'); });
    plan(() => { ton('lichtschalter'); c.classList.add('da'); }, z(900)); plan(() => { p1.classList.add('da'); p2.classList.add('da'); }, z(4600)); plan(() => p3.classList.add('da'), z(7000)); plan(() => knopf.classList.add('da'), z(9000));
    return new Promise(r => plan(() => { knopf.onclick = ev => { ev.stopPropagation(); knopf.onclick = null; [c, p1, p2, p3].forEach(x => x.classList.remove('da')); knopf.classList.remove('da');
      plan(() => { ende(); e.style.display = 'none'; r(); }, z(1100)); }; }, z(9000)));
  }
  function abzeichen(modus, nurText) {
    if (nurText) { const pl = plaene; plaene = []; abzeichen(modus); plaene.forEach(p => { p.aus = true; }); plaene = pl; return; }
    const sek = $('s-abz'); sek.classList.toggle('sammlung', modus !== 'lauf');
    $('a-titel').textContent = T('menue_abzeichen', 'Abzeichen');
    const r = $('raster'); r.innerHTML = '';
    const alle = ABZ(), hat = modus === 'vor' ? alle.slice(0, 12).map(a => a[0]) : S().abz, neuDa = (modus === 'lauf' && letzter) ? letzter.neu.filter(n => alle.some(a => a[0] === n)) : [];
    const basis = hat.filter(n => alle.some(a => a[0] === n)).length - neuDa.length, z = $('zaehler');
    z.textContent = basis + ' von ' + alle.length; z.classList.remove('hoch');
    const normal = [], frische = [], zu = [];
    alle.forEach(a => {
      const erhalten = hat.includes(a[0]), frisch = neuDa.includes(a[0]);
      const k = document.createElement('div'); k.className = 'ab' + (erhalten ? '' : ' zu') + (frisch ? ' frisch' : '');
      const m = document.createElement('div'); m.className = 'medaille';
      if (erhalten) { m.style.setProperty('--c1', a[2]); m.style.setProperty('--c2', a[3]); }
      m.innerHTML = '<span></span>'; m.firstChild.textContent = erhalten ? a[1] : '?';
      const tx = document.createElement('div'); tx.className = 'tx';
      const n = document.createElement('div'); n.className = 'n'; n.textContent = a[0];
      const w = document.createElement('div'); w.className = 'w';
      if (erhalten) w.textContent = a[4];
      else { n.className = 'n verdeckt'; n.setAttribute('aria-hidden', 'true'); w.className = 'w hinweis'; w.textContent = a[5]; }
      tx.appendChild(n); tx.appendChild(w); k.appendChild(m); k.appendChild(tx);
      if (frisch) { const b = document.createElement('span'); b.className = 'neu'; b.textContent = 'NEU'; k.appendChild(b); frische.push(k); }
      else normal.push(k);
      if (!erhalten) zu.push(k);
      r.appendChild(k);
    });
    const bil = $('bilanz'); bil.classList.remove('da');
    // Patrick 25.11.: nach dem Spiel steht die Bilanz auf einem eigenen schwarzen Schirm (Zeile für Zeile), der Abzeichen-Schirm bleibt leer davon
    const lauf = modus === 'lauf';
    if (lauf) $('s-bilanz').insertBefore(bil, $('k-bweiter')); else $('s-abz').insertBefore(bil, $('s-abz').querySelector('.knopfreihe'));
    bil.classList.toggle('zeilen', lauf); [...bil.querySelectorAll('p')].forEach(x => x.classList.remove('da'));
    const offen = 3 - S().enden.length;
    if (modus === 'sammlung' && laeufe() === 0) {
      $('p-enden').innerHTML = 'Noch nichts gespielt.';
      $('p-entsch').innerHTML = 'Also auch noch nichts verpasst. Noch.';
      { const ph = $('p-handy'); if (ph) ph.innerHTML = ''; const pv = $('p-verpasst'); if (pv) pv.innerHTML = ''; }
    } else {
      $('p-enden').innerHTML = offen > 0 ? T('enden_verpasst', 'Du hast {n} von 3 Enden verpasst. Schade.').replace('{n} von 3 Enden', '<b>{n} von 3 Enden</b>').replace('{n}', offen) : 'Du hast alle Enden gesehen. Und trotzdem.';
      const [nie, gesamt] = api.entscheidungen();
      $('p-entsch').innerHTML = T('entscheidungen', 'Du hast {x} von {y} Entscheidungen nie getroffen.').replace('{x} von {y} Entscheidungen', '<b>{x} von {y} Entscheidungen</b>').replace('{x}', nie).replace('{y}', gesamt);
      // V8.4: wie oft man von sich aus aufs Handy geschaut hat
      const bl = api.blick ? api.blick() : null, ph = $('p-handy');
      // C31 (Patrick 26.11.): wer nie gedrückt hat – erster Satz, Pause, dann „Geschaut hat er trotzdem.“
      if (ph) ph.innerHTML = !bl || modus !== 'lauf' ? '' : bl.zahl === 0 ? '<span class="h1">' + T('bilanz_handy0', 'Du hast den Handy-Knopf kein einziges Mal gedrückt.') + '</span><br><span class="h2">' + T('bilanz_handy0b', 'Geschaut hat er trotzdem.') + '</span>'
        : T('bilanz_handy', 'Du hast <b>{n}-mal</b> von dir aus aufs Handy geschaut. {m}-mal, obwohl nichts Neues da war.').replace('{n}', bl.zahl).replace('{m}', bl.leer);
      // V8.9 (Patrick 24.11.): Verpasst-Liste wie Schlagzeilen, eine nach der anderen; dann verschwindet alles, nur „… und Lynn.“ bleibt
      const vl = api.verpasst && modus === 'lauf' ? api.verpasst() : [], pv = $('p-verpasst');
      if (pv) { pv.innerHTML = ''; pv.classList.remove('weg'); }
      if (pv && vl.length) {
        const VT = { geburtstag: 'Lenas Party des Jahres', lied: 'Lena heult bei Happy Birthday', feuerloescher: 'Die Feuerlöscher-Eskalation', mia: 'Mias Crashout auf der Tanzfläche', tim: 'Tims Absturz auf Lenas Teppich', afterparty: 'Tims Afterparty bis 3 Uhr', lynn: 'Lynn' };
        const tx = k => T('verpasst_' + k, VT[k]);
        const lynn = vl.includes('lynn'), rest = vl.filter(k => k !== 'lynn');
        pv.innerHTML = '<span class="vk">' + T('verpasst_liste', 'Du hast verpasst:') + '</span> ' + rest.map((k, i) => '<span class="vp">' + (i ? '<i class="trenn"> · </i>' : '') + '<b>' + tx(k) + '</b></span>').join('');
        verpasstPlan = { pv, lynn, tx };
      } else verpasstPlan = null;
    }
    const sk = $('k-story'); sk.textContent = T('story_knopf', 'Als Story'); sk.style.display = Probe.an('storykarte') && modus === 'lauf' && letzter ? '' : 'none';   // PROBE storykarte
    ['k-fotos1', 'k-fotos2'].forEach(k => { $(k).style.display = Probe.an('album') && S().enden.length ? '' : 'none'; });   // PROBE album
    $('k-nochmal').textContent = T('nochmal_knopf', 'Nochmal');
    $('k-beenden').textContent = T('beenden', 'Beenden');
    const schritt = reduziert ? 0 : 45; let t = 150;
    normal.forEach((k, i) => plan(() => k.classList.add('da'), t + i * schritt));
    t += normal.length * schritt + (frische.length && !reduziert ? 450 : 0);
    frische.forEach((k, j) => plan(() => {
      k.classList.add('da'); ton('abzeichen');
      z.textContent = (basis + j + 1) + ' von ' + alle.length;
      if (!reduziert) { z.classList.remove('hoch'); void z.offsetWidth; z.classList.add('hoch'); }
    }, t + j * (reduziert ? 0 : 720)));
    t += frische.length * (reduziert ? 0 : 720) + (reduziert ? 0 : 250);
    if (lauf) { verpasstLauf = verpasstPlan; verpasstPlan = null; }
    else plan(() => bil.classList.add('da'), t);
    if (verpasstPlan) { const { pv, lynn, tx } = verpasstPlan; const sp = [...pv.querySelectorAll('.vp')];
      if (reduziert) { sp.forEach(x => x.classList.add('da')); if (lynn) pv.insertAdjacentHTML('beforeend', ' <span class="vp da">… und <b>' + tx('lynn') + '</b>.</span>'); }
      else {
        let u = t + 700; sp.forEach((x, i) => plan(() => x.classList.add('da'), u + i * 450)); u += sp.length * 450 + 1800;
        if (lynn) { plan(() => pv.classList.add('weg'), u); plan(() => { pv.classList.remove('weg'); pv.innerHTML = '<span class="vl">… und <b>' + tx('lynn') + '</b>.</span>'; void pv.offsetWidth; pv.querySelector('.vl').classList.add('da'); }, u + 1500); }
      } }
    if (!reduziert && laeufe() > 0) zu.forEach((k, j) => plan(() => { k.classList.add('blick'); plan(() => k.classList.remove('blick'), 520); }, t + 500 + j * 190));
    Glas.glanz(r);   // PROBE glanz
  }

  // ---------------- Beenden in drei Stufen: „Nein“ wird größer, „Ja“ kleiner ----------------
  function beenden(stufe) {
    const offen = 3 - S().enden.length;
    if (stufe === 3) {
      $('gl-text').textContent = T('beenden_3', 'Glaub mir.');
      zeige('s-glaub');
      if (typeof Ton !== 'undefined') Ton.outroAus();
      plan(() => {
        bw.classList.add('licht-aus'); ton('lichtschalter'); handyStopp();
        plan(() => ton('party_fern'), 900);
        if (!reduziert) plan(function los() { aufleuchten(true); plan(los, 14000 + Math.random() * 6000); }, 5200);
        // V8.6 (Philip): danach zurück ins Hauptmenü (eine Webseite kann sich nicht selbst schließen)
        plan(insMenueNachEnde, 9500);
      }, 1600);
      return;
    }
    const f = $('b-frage'), ja = $('b-ja'), nein = $('b-nein');
    // V8.8 (G45): wer das Lynn-Ende schon hatte, wird nicht mehr nach Lynn gefragt
    const lynnGesehen = (S().abz || []).includes('Montagabend');
    const zweit = lynnGesehen ? (offen > 1 ? T('beenden_2', 'Ganz sicher? Da waren noch {n} Enden. Und Lynn.').replace('{n}', offen).replace(/\s*Und Lynn\.?$/, '') : offen === 1 ? 'Ganz sicher? Da war noch ein Ende.' : 'Ganz sicher?')
      : offen > 1 ? T('beenden_2', 'Ganz sicher? Da waren noch {n} Enden. Und Lynn.').replace('{n}', offen) : offen === 1 ? 'Ganz sicher? Da war noch ein Ende. Und Lynn.' : 'Ganz sicher? Alle Enden, okay. Aber Lynn?';
    f.textContent = stufe === 1 ? T('beenden_1', 'Sicher, dass du nichts verpasst hast?') : zweit;
    nein.textContent = stufe === 1 ? T('beenden_1_nein', 'Nein, nochmal') : T('beenden_2_nein', 'Okay, nochmal');
    ja.textContent = stufe === 1 ? T('beenden_1_ja', 'Ja … glaub schon') : T('beenden_2_ja', 'Ja. Ich hoff’s.');
    const k = stufe === 1 ? 1 : 1.3;
    zeige('s-beenden');
    nein.style.transform = 'scale(' + k + ')'; nein.style.transformOrigin = 'left bottom'; nein.style.marginRight = Math.round((k - 1) * nein.offsetWidth) + 'px';
    ja.style.transform = 'scale(' + (2 - k) + ')'; ja.style.transformOrigin = 'left bottom'; ja.style.opacity = stufe === 1 ? '.9' : '.55';
    ja.onclick = () => beenden(stufe + 1); nein.onclick = nochmal;
  }
  function insMenueNachEnde() { if (akt !== 's-glaub') return; startZeigen(false); zumMenue(); }
  function nochmal() {
    $('w-text').textContent = T('nochmal', 'Wusst ich’s doch.');
    zeige('s-wusst'); plan(async () => {
      if (akt !== 's-wusst') return; if (Band.bereit()) { await Band.zurueck(bw); if (akt !== 's-wusst') return Band.schliessen(); }   // PROBE band: das Wochenende läuft rückwärts
      startZeigen(true); Band.schliessen();
    }, 2600);
  }

  // ---------------- Eingaben ----------------
  bw.addEventListener('click', ev => {
    ev.stopPropagation();
    if (ev.target.closest('button')) return;
    if (laeuft || Date.now() < tippAb) return;
    if (!bw.classList.contains('ende-an')) { if (!bw.classList.contains('menue-an')) zumMenue(); return; }
    if (akt === 's-ende' && weiterWarter) { const w = weiterWarter; weiterWarter = null; w(); }
    else if (akt === 's-wusst') startZeigen(true);
    else if (akt === 's-glaub' && bw.classList.contains('licht-aus')) { planStopp(); insMenueNachEnde(); }
  });
  $('k-weiter').addEventListener('click', ev => { ev.stopPropagation(); if (weiterWarter) { const w = weiterWarter; weiterWarter = null; w(); } });
  const los = (knopf, start) => ev => {
    ev.stopPropagation();
    if (laeuft) return; laeuft = true;
    knopf.classList.add('gelesen'); knopf.blur(); sog(false);
    plan(() => bw.classList.add('weg'), 260);
    plan(() => { weg(); start(); }, 1000);
  };
  sp.addEventListener('click', los(sp, () => api.spielen()));
  wk.addEventListener('click', los(wk, () => api.weiterspielen()));
  bw.querySelector('#z-menue [data-t="Abzeichen"]').addEventListener('click', ev => {
    ev.stopPropagation(); nachrichtenStopp(); bw.classList.add('ende-an', 'sammlung');
    $('toenung').style.background = 'none'; handySetzen(null);
    abzeichen('sammlung'); zeige('s-abz');
  });
  bw.querySelector('#z-menue [data-t="Mitwirkende"]').addEventListener('click', ev => {
    ev.stopPropagation(); nachrichtenStopp(); bw.classList.add('ende-an', 'sammlung');
    $('toenung').style.background = 'none'; handySetzen(null);
    $('c-titel').textContent = T('menue_credits', 'Mitwirkende');
    $('c-text').innerHTML = (T('credits', '')).split(' // ').join('<br>');
    zeige('s-credits');
  });
  function hinterZeigen() { zeigen(); nachrichtenStopp(); bw.classList.add('ende-an', 'sammlung', 'menue-an'); bw.classList.remove('tippbar'); $('toenung').style.background = 'none'; handySetzen(null); Hinter.oeffnen($('s-hinter'), api); zeige('s-hinter'); }
  function fensterZeigen(probe) { zeigen(); nachrichtenStopp(); bw.classList.add('ende-an', 'sammlung', 'menue-an'); bw.classList.remove('tippbar'); $('toenung').style.background = 'none'; handySetzen(null); bw.querySelector('.fe-zeit').style.display = Probe.an('zugleich') && S().spur ? '' : 'none'; zeige('s-fenster'); Fenster.oeffnen($('s-fenster'), Object.assign({ sichern }, api, { abHier, springe: l => abHier(null, () => { Ton.init(); Spiel._debug.neustart(l); }) }), probe === true); }
  function zugleichZeigen(vor) {   // PROBE zugleich: vom Haus aus, in der Vorführung mit einem Beispiel
    zeigen(); nachrichtenStopp(); bw.classList.add('ende-an', 'sammlung', 'menue-an'); bw.classList.remove('tippbar'); $('toenung').style.background = 'none'; handySetzen(null); const z = $('s-zugleich'); Fenster.schliessen(); zeige('s-zugleich'); Zugleich.oeffnen(z, vor ? Zugleich.BEISPIEL : S().spur);
    const za = z.querySelector('.zg-alle'); za.style.display = Probe.an('alle') ? '' : 'none'; za.onclick = ev => { ev.stopPropagation(); alleZeigen(false, () => zugleichZeigen(vor)); };
    z.querySelectorAll('.zg-zurueck').forEach(b => { b.onclick = ev => { ev.stopPropagation(); Zugleich.schliessen(); vor || nurZeit() ? zurueckInsMenue(ev) : fensterZeigen(); }; });
  }
  function alleZeigen(vor, woher) {   // PROBE alle: der Abend eines ganzen Kurses; zurück geht es dahin, wo man herkam
    zeigen(); nachrichtenStopp(); bw.classList.add('ende-an', 'sammlung', 'menue-an'); bw.classList.remove('tippbar'); $('toenung').style.background = 'none'; handySetzen(null); const a = $('s-alle'); Zugleich.schliessen(); zeige('s-alle'); Alle.oeffnen(a, vor ? Zugleich.BEISPIEL : S().spur, vor);
    a.querySelector('.al-raus').onclick = ev => { ev.stopPropagation(); Alle.schliessen(); woher ? woher() : zurueckInsMenue(ev); }; a.querySelectorAll('.al-zurueck').forEach(b => { b.onclick = ev => { ev.stopPropagation(); if (!Alle.zurueck()) a.querySelector('.al-raus').click(); }; });
  }
  $('s-hinter').addEventListener('click', ev => { if (ev.target.closest('.hi-alle')) { ev.stopPropagation(); alleZeigen(false, hinterZeigen); } });
  bw.querySelector('.fe-zeit').addEventListener('click', ev => { ev.stopPropagation(); zugleichZeigen(); });
  function abHier(stand, los) {   // PROBE abhier: vom Haus zurück an einen Kapitelanfang, durchs Schwarz
    if (laeuft) return; laeuft = true; Fenster.schliessen(); const dk = bw.querySelector('.zdeckel'); dk.style.opacity = '1';
    plan(() => { weg(); zeige(null); bw.classList.remove('ende-an', 'sammlung'); dk.style.opacity = ''; los ? los() : api.abHier(stand); }, 700);
  }
  fk.addEventListener('click', ev => { ev.stopPropagation(); nurZeit() ? zugleichZeigen() : fensterZeigen(); });
  hk.addEventListener('click', ev => { ev.stopPropagation(); Probe.an('hinter') ? hinterZeigen() : alleZeigen(); });
  $('sprachek').addEventListener('click', ev => { ev.stopPropagation(); Sprache.setze(Sprache.en ? 'de' : 'en'); });   // PROBE englisch
  $('platzk').addEventListener('click', ev => { ev.stopPropagation(); Platz.oeffnen(false, () => { $('platzk').style.display = Platz.an() && Platz.etwasDa() ? '' : 'none'; }); });   // PROBE spielstand
  $('lesenk').addEventListener('click', ev => { ev.stopPropagation(); Lesen.oeffnen(); });
  const zurueckInsMenue = ev => { ev.stopPropagation(); planStopp(); zeige(null); bw.classList.remove('ende-an', 'sammlung'); nachrichtenStart(1200); if (!istStill()) Falle.menue(); };
  $('k-zurueck').addEventListener('click', zurueckInsMenue);
  $('c-zurueck').addEventListener('click', zurueckInsMenue); bw.querySelector('.hi-zurueck').addEventListener('click', zurueckInsMenue); bw.querySelector('.fe-zurueck').addEventListener('click', ev => { Fenster.schliessen(); zurueckInsMenue(ev); });
  // PROBE lenahandy, miahandy: gibt es mehr als Lynns Handy, liegen sie erst nebeneinander auf dem Tisch; nach dem Epilog liegt man wieder dort
  let vonHandys = false; const stand = V => { V.warDa = !!S().warDa; V.jonaslag = !!S().jonaslag; }, einsLos = los(lk, () => api.epilog(Handys.einziges().label, stand));
  function handysZeigen(alle) {
    zeigen(); nachrichtenStopp(); bw.classList.add('ende-an', 'sammlung', 'menue-an'); bw.classList.remove('tippbar'); $('toenung').style.background = 'none'; handySetzen(null); zeige('s-handys');
    Handys.oeffnen($('s-handys'), { S, sichern, zurueck: zurueckInsMenue, los(label) {
      plan(() => { vonHandys = !alle; weg(); zeige(null); bw.classList.remove('ende-an', 'sammlung'); api.epilog(label, stand); }, 0);
    } }, alle);
  }
  lk.addEventListener('click', ev => { if (!Handys.mehr()) return einsLos(ev); ev.stopPropagation(); handysZeigen(); });
  // PROBE storykarte: Zahlen des letzten Durchgangs als Bild
  function storyDaten() {
    const VT = { geburtstag: 'Lenas Party des Jahres', lied: 'Lena heult bei Happy Birthday', feuerloescher: 'Die Feuerlöscher-Eskalation', mia: 'Mias Crashout auf der Tanzfläche', tim: 'Tims Absturz auf Lenas Teppich', afterparty: 'Tims Afterparty bis 3 Uhr' };
    const bl = S().blicke || { zahl: 0, leer: 0 }, vl = api.verpasst ? api.verpasst() : []; return { ende: letzter ? letzter.ende : 'Blaues Licht', enden: S().enden.length, zahl: bl.zahl, leer: bl.leer, verpasst: vl.filter(k => k !== 'lynn').map(k => T('verpasst_' + k, VT[k])), lynn: vl.includes('lynn') };
  }
  $('k-story').addEventListener('click', ev => { ev.stopPropagation(); Storykarte.oeffnen($('storykarte'), storyDaten()); });
  $('storykarte').addEventListener('click', ev => ev.stopPropagation());
  ['k-fotos1', 'k-fotos2'].forEach(k => $(k).addEventListener('click', ev => { ev.stopPropagation(); Album.oeffnen(S()); }));   // PROBE album
  $('k-nochmal').addEventListener('click', ev => { ev.stopPropagation(); nochmal(); });
  $('k-beenden').addEventListener('click', ev => { ev.stopPropagation(); planStopp(); beenden(1); });
  addEventListener('keydown', ev => {
    if (!bw.classList.contains('an') || (ev.key !== 'Enter' && ev.key !== ' ')) return;
    if (document.activeElement && document.activeElement.tagName === 'BUTTON') return;
    if (laeuft) return;
    if (!bw.classList.contains('ende-an')) { if (!bw.classList.contains('menue-an')) { ev.preventDefault(); zumMenue(); } return; }
    if (akt === 's-ende' && weiterWarter) { ev.preventDefault(); const w = weiterWarter; weiterWarter = null; w(); }
    else if (akt === 's-wusst') { ev.preventDefault(); startZeigen(true); }
  });

  return {
    init(a) {
      api = a; Falle.init(bw, { S, sichern }, id => { bw.classList.toggle('ende-an', !!id); bw.classList.toggle('sammlung', !!id); id ? nachrichtenStopp() : nachrichtenStart(1200); zeige(id); });   // PROBE falle
      bw.querySelectorAll('#z-menue .bl').forEach(b => {
        const k = { Spielen: 'menue_spielen', Abzeichen: 'menue_abzeichen', Mitwirkende: 'menue_credits', Weiter: 'menue_weiter' }[b.dataset.t];
        if (b === wk || b === hk || b === lk) return;   // Text kommt aus weiterKnopf()
        b.querySelector('.mt').textContent = T(k, b.dataset.t);
      });
      probeKnoepfe();
      $('tippen').textContent = T('start_tippen', 'Tippen zum Starten');
      $('iosnote').textContent = [a.iosHinweis, 'Tipp: Dunkelmodus für Webseiten ausschalten.'].filter(Boolean).join(' ');
      zaehlerText();
    },
    start: startZeigen, probeKnoepfe, menue(ruhe) {   // aus dem Epilog zurück: aus dem Schwarz heraus, ohne den weißen Blitz
      if (ruhe) { still = true; if (S().enden.length > 2) { S().still = 1; sichern(); } if (echt) echt.remove(); }   // PROBE freitag
      startZeigen(false); zumMenue(true); if (vonHandys) { vonHandys = false; if (Handys.mehr()) handysZeigen(); } const dk = bw.querySelector('.zdeckel'); if (!dk || reduziert) return;
      dk.style.transition = 'none'; dk.style.opacity = '1'; void dk.offsetWidth; dk.style.transition = 'opacity 1.6s ease'; dk.style.opacity = '0'; plan(() => { dk.style.transition = ''; dk.style.opacity = ''; }, 1700); }, hinterZeigen, fensterZeigen, zugleichZeigen, alleZeigen, handysZeigen,
    falleVor() { startZeigen(false); zumMenue(true); Falle.menue('vor'); },
    glanzVor() { zeigen(); nachrichtenStopp(); bw.classList.add('ende-an', 'sammlung', 'menue-an'); $('toenung').style.background = 'none'; handySetzen(null); abzeichen('vor'); zeige('s-abz'); },   // Vorführungen im Probe-Menü
    albumVor() { startZeigen(false); zumMenue(true); nachrichtenStopp(); Album.oeffnen(Album.vor(), () => nachrichtenStart(1200)); }, fotowand() { nachrichtenStopp(); Album.oeffnen(S(), () => nachrichtenStart(1200)); },   // PROBE album
    zimmerVor() { Zimmer.vor(); startZeigen(false); plan(() => zumMenue(true), 700); }, vorRaeumen,   // PROBE zimmer: Vorführung
    async bandVor() {   // PROBE band: Vorführung
      startZeigen(false); zeigen(); nachrichtenStopp(); bw.classList.add('ende-an', 'menue-an'); handySetzen(null); $('w-text').textContent = T('nochmal', 'Wusst ich’s doch.'); zeige('s-wusst'); const nr = vorNr; await api.bandBeispiel();
      if (akt !== 's-wusst' || nr !== vorNr) return; await Band.zurueck(bw); if (!aktiv || nr !== vorNr) return; startZeigen(true); Band.schliessen();
    },
    async echtzeitVor(mehr) {   // PROBE uhrzeit, handyzeit, strom, woanders, bescheid
      zeitVor = Object.assign({ minuten: 34, handyMinuten: 13, stromWeg: 9, woanders: 0 }, mehr); zeigen(); nachrichtenStopp(); bw.classList.add('ende-an', 'menue-an', 'bilanz-an'); handySetzen(null); zeige('s-bilanz'); const bil = $('bilanz') || document.createElement('p'); bil.style.display = 'none';
      await echtzeitZeigen(bil, $('k-bweiter')); zeitVor = null; bil.style.display = bil.style.opacity = bil.style.transition = ''; bw.classList.remove('bilanz-an', 'ende-an'); zeige(null); zumMenue();
    },
    async mehrVor(m) {   // PROBE groesser: Vorführung nach einer echten Frage
      zeigen(); nachrichtenStopp(); bw.classList.add('ende-an', 'menue-an', 'bilanz-an'); handySetzen(null); zeige('s-bilanz'); const bil = $('bilanz') || document.createElement('p'); await mehrZeigen(bil, $('k-bweiter'), m || api.mehr()); bil.style.display = bil.style.opacity = bil.style.transition = ''; bw.classList.remove('bilanz-an', 'ende-an'); zeige(null); zumMenue();
    },
    async spurenVor() {
      if (Glas.zahl() < 30) { let s = 7; const z = () => (s = s * 16807 % 2147483647) / 2147483647, n = () => (z() + z() + z()) / 1.5 - 1; Glas._setze(Array.from({ length: 214 }, () => { const w = z(); return w < .62 ? [1480 + n() * 420, 790 + n() * 260] : w < .8 ? [420 + n() * 330, 850 + n() * 200] : w < .94 ? [960 + n() * 240, 640 + n() * 130] : [260 + n() * 40, 60 + n() * 30]; }).map(p => p.map(Math.round)), matchMedia('(pointer:coarse)').matches ? 214 : 0); }
      zeigen(); nachrichtenStopp(); bw.classList.add('ende-an', 'menue-an', 'bilanz-an'); handySetzen(null); zeige('s-bilanz'); const bil = $('bilanz') || document.createElement('p'); await spurenZeigen(bil, $('k-bweiter')); bil.style.display = ''; bw.classList.remove('bilanz-an', 'ende-an'); zeige(null); zumMenue();
    },
    storyZeigen(d) { zeigen(); nachrichtenStopp(); bw.classList.add('ende-an', 'sammlung', 'menue-an'); bw.classList.remove('tippbar'); $('toenung').style.background = 'none'; handySetzen(null); zeige(null); Storykarte.oeffnen($('storykarte'), d || storyDaten()); $('storykarte').querySelector('.sk-zu').addEventListener('click', () => { bw.classList.remove('ende-an', 'sammlung'); }, { once: true }); },   // PROBE
    weg,
    leiser: () => fern.leiser(),   // PROBE einstellungen
    get sichtbar() { return bw.classList.contains('an'); },
    imMenue: () => bw.classList.contains('an') && bw.classList.contains('menue-an') && !bw.classList.contains('ende-an') && !istStill(),   // PROBE bescheid
    zurueck(nurFragen) {   // PROBE zurueck: 'zu' = Unterseite geschlossen, 'menue' = Hauptmenü, 'spiel' = mittendrin
      if (!bw.classList.contains('an')) return 'spiel';
      if (Album.offen()) { if (!nurFragen) Album.zurueck(); return 'zu'; }   // PROBE album
      const b = akt && [...$(akt).querySelectorAll('button')].find(x => x.textContent.trim() === Sprache.wort('Zurück') && x.offsetParent);
      if (b) { if (!nurFragen) b.click(); return 'zu'; }
      return bw.classList.contains('ende-an') ? 'spiel' : 'menue';
    },
    // Spielende: Endkarte → (Testmodus: Stoppuhr) → Gefühlsfrage → Abzeichen mit Nochmal/Beenden
    variante: '',
    async ende(name, neu, nachKarte) {
      planStopp(); zeigen(); laeuft = false; if (api) api.variante = this.variante;
      S().laeufe = laeufe() + 1; sichern();
      letzter = { ende: name, neu: neu || [] };
      bzzzZaehler = 0; besuch(); if (api && api.band) api.band();   // PROBE band: kleine Kopien der Bilder, während die Endseiten laufen
      // V9.1 (Patrick 26.11., F): direkt nach dem Titel die Bilanz auf Schwarz, dann die Gefühlsfrage, dann Endkarte und Abzeichen
      abzeichen('lauf', true);
      endeVorbereiten(name);   // Menü weg, sonst scheint es hinter der Gefühlsfrage durch
      await bilanzZeigen();
      $('g-frage').textContent = T('gefuehl_frage', 'Wie hast du dich gerade gefühlt?');
      const liste = $('g-liste'); liste.innerHTML = '';
      const gAntwort = await new Promise(r => [1, 2, 3].forEach(i => { const b = document.createElement('button'); b.className = 'knopf'; b.type = 'button'; const txt = T('gefuehl_' + i, '[Antwort ' + i + ' – offen]'); b.textContent = txt; b.onclick = ev => { ev.stopPropagation(); r({ i, txt }); }; liste.appendChild(b); }) || zeige('s-gefuehl'));
      if (gAntwort) { S().gefuehle = S().gefuehle || []; S().gefuehle.push({ ende: name, nr: gAntwort.i, text: gAntwort.txt, t: new Date().toISOString() }); sichern(); if (window.Protokoll) try { Protokoll.log('gefuehl', name + ': ' + gAntwort.txt); } catch (e) { } }
      // Philip 29.11. nachts: Frage erst ganz ausblenden, dann die Endkarte (vorher lagen beide Texte kurz übereinander)
      zeige(null); if (!reduziert) await new Promise(r => plan(r, 800));
      endeKarte(name, .9);
      await new Promise(r => weiterWarter = r);
      if (nachKarte) { zeige(null); await nachKarte(); }
      abzeichen('lauf'); zeige('s-abz');
    },
  };
})();

