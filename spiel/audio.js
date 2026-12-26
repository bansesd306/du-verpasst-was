// =====================================================================
//   TON – echte Aufnahmen aus der Liste TOENE. Fehlt eine Datei, bleibt
//   es still. Synthetisch sind nur noch: Lampensummen, Tinnitus, Rauschen.
// =====================================================================
const Ton = (() => {
  let dampf = null;   // PROBE vorspulen
  let motor = null;   // laufendes Vibrieren (siehe vibration)
  let ctx = null, master, sfx, musikBus, musikFilter, musikGain, loopsBus, raumFilter, raumLaut, rMusik, rMusikDirekt, rBass, rLoops, rSfx;   // r…: PROBE einstellungen, Regler für Musik und Geräusche
  // Spitzenschutz (N28): treffen Musik und ein lautes Geräusch zusammen (Herzschlag, zwei Haken, Umarmung), lief die Summe über 1 und verzerrte.
  // Bis .85 geht der Ton unverändert durch, darüber wird er weich abgerundet statt abgeschnitten. Die Kurve deckt −2 … 2 ab, darum erst halbieren, dann verdoppeln.
  function spitzenschutz() {
    try {
      const vor = ctx.createGain(), kurve = ctx.createWaveShaper(), nach = ctx.createGain(), N = 4097, AB = .85, c = new Float32Array(N);
      for (let i = 0; i < N; i++) { const x = (i / (N - 1) * 2 - 1) * 2, b = Math.abs(x); c[i] = Math.sign(x) * (b <= AB ? b : AB + (1 - AB) * Math.tanh((b - AB) / (1 - AB))) / 2; }
      vor.gain.value = .5; kurve.curve = c; nach.gain.value = 2;
      vor.connect(kurve); kurve.connect(nach); nach.connect(ctx.destination); return vor;
    } catch (e) { return ctx.destination; }
  }
  const P = {};           // Name -> AudioBuffer
  const R = {};           // rückwärts
  const loops = {}, loopGain = {}, loopVol = {};
  // iPhone/iPad: Safari stürzt bei zu viel dekodiertem Ton ab ("Problem aufgetreten") – nur Kleines vorladen, große Stücke wieder freigeben
  const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  // 30.11. (Philip: Absturz Mia-Szene auf iPhone und Mac, Ruckeln auf dem Huawei-Tablet): Sparmodus nicht nur für iPhone/iPad,
  // sondern für jeden Safari (auch Mac), jedes Android-Gerät und Geräte mit wenig Speicher. Nur großer Desktop-Chrome/-Firefox lädt alles vor.
  const SPAR = window.SPARMODUS = IOS || (/Safari/.test(navigator.userAgent) && !/Chrome|Chromium|CriOS|Edg|Firefox|FxiOS/.test(navigator.userAgent)) || /Android|Mobile/.test(navigator.userAgent) || (navigator.deviceMemory || 8) < 8;
  const TON_BUDGET = 90e6;   // Sparmodus: höchstens so viel große Musik gleichzeitig entpackt im Speicher (Bytes)
  const GROSSE = [];
  let musik = null, liedNode = null, introNode = null, outroNode = null, gesperrt = false, outroNr = 0, musikNr = 0, liedNr = 0;

  let analyser = null, fftDaten = null, pegelSchnitt = 0; const gemerkt = {}; let introSoll = false;
  let schlaeft = false;
  function wach() { if (ctx.state === 'suspended' && !schlaeft) ctx.resume().catch(() => { }); }
  function init() {
    if (ctx) { wach(); return; }
    // iPhone: ohne das schweigt Web Audio, wenn der Stumm-Schalter an ist (Safari 16.4+)
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { }
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    master = ctx.createGain(); master.gain.value = 0.9; dampf = ctx.createGain(); master.connect(dampf); dampf.connect(spitzenschutz());   // PROBE vorspulen: eigener Regler, lautMaster bleibt frei fürs Spiel
    const dreh = (k, ziel) => { const g = ctx.createGain(); g.gain.value = Lesen.laut(k); g.connect(ziel); return g; };
    rSfx = dreh('geraeusche', master); rMusikDirekt = dreh('musik', master); sfx = ctx.createGain(); sfx.connect(rSfx);
    raumFilter = ctx.createBiquadFilter(); raumFilter.type = 'lowpass'; raumFilter.Q.value = .5; raumFilter.frequency.value = 20000; raumLaut = ctx.createGain(); if (Probe.an('sog')) { raumFilter.connect(raumLaut); raumLaut.connect(master); }   // PROBE sog
    const raum = Probe.an('sog') ? raumFilter : master;
    loopsBus = ctx.createGain(); loopsBus.connect(raum); rLoops = dreh('geraeusche', loopsBus); rBass = dreh('musik', loopsBus); rMusik = dreh('musik', raum);
    musikFilter = ctx.createBiquadFilter(); musikFilter.type = 'lowpass'; musikFilter.frequency.value = 18000;
    musikGain = ctx.createGain(); musikGain.gain.value = 0;
    musikBus = ctx.createGain(); musikBus.connect(musikFilter); musikFilter.connect(musikGain); musikGain.connect(rMusik);
    analyser = ctx.createAnalyser(); analyser.fftSize = 512; analyser.smoothingTimeConstant = .55; musikGain.connect(analyser); fftDaten = new Uint8Array(analyser.frequencyBinCount);
    // v5: leichte Geräusche + Start/Prolog sofort laden; große Musikstücke gezielt nachladen
    const SPAET_MUSIK = /^M\d|^mia$|lofi|lernflow|restaurant|club2|ende_warm|lied|tim_party|party_fern/;
    const namen = Object.keys(TOENE).filter(k => eintrag(k).datei && !SPAET_MUSIK.test(k)).sort((a, b) => (b === 'muffled_party') - (a === 'muffled_party') || (b === 'Outro') - (a === 'Outro'));
    let i = 0; const naechste = async () => { if (i >= namen.length) return; const k = namen[i++]; await Spiel.leitungFrei(); lade(k, true).then(naechste); };   // 24.12.: Namen vor dem Warten nehmen, sonst greifen mehrere Lader hinter das Listenende
    for (let k = 0; k < 3; k++) naechste();
    // V8.8 (G67): App-Wechsel/Bildschirmsperre – Ton anhalten und danach weiter (24.12.: ausgelöst von engine.js sichtWechsel, auch beim Drehen ins Hochformat) → schlaf()
    // 24.12.: Nach Anruf, Wecker oder Siri steht der Ton am iPhone auf „interrupted“ (nicht „suspended“) und kommt nicht immer von selbst zurück → beim nächsten Tippen wieder an
    const wecke = () => { if (ctx.state !== 'running' && ctx.state !== 'closed' && !document.hidden && !schlaeft) ctx.resume().catch(() => { }); };
    ['pointerdown', 'touchend', 'keydown'].forEach(t => addEventListener(t, wecke, { capture: true, passive: true }));
  }
  function eintrag(k) { const e = TOENE[k]; return typeof e === 'string' ? { datei: e } : (e || {}); }
  // PROBE leicht: Probe.ton nimmt die kleinere Fassung der Datei
  const ladend = {}; let stilleNr = 0; const nachholen = {};
  function lade(k, nurKlein) {
    if (P[k]) return Promise.resolve(P[k]);
    if (ladend[k]) return ladend[k];
    return ladend[k] = fetch(Probe.ton(eintrag(k).datei)).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => { if (SPAR && nurKlein && b.byteLength > 300000) { const e = new Error('iOS: spaeter'); e.spaeter = true; throw e; } return new Promise((ok, f) => ctx.decodeAudioData(b, ok, f)); }).then(buf => { if (SPAR && buf.numberOfChannels === 2 && MONO.test(k)) buf = mono(buf); naht(k, buf); P[k] = buf; if (SPAR && buf.length * buf.numberOfChannels * 4 > 8e6) { GROSSE.push(k); raeumeTon(k); } return buf; }).catch(() => { delete ladend[k]; return null; });
  }
  // Sparmodus: Hintergrund-Geräusche (Stimmengewirr, Wind, Regen, Raum) als Mono – halber Speicher, unter der Musik nicht zu hören
  const MONO = /^(gemurmel|gemurmel2|frauen|wind|regen_strasse|raum_tag|voegel|strasse|halle)$/;
  function mono(b) {
    const m = ctx.createBuffer(1, b.length, b.sampleRate), z = m.getChannelData(0), l = b.getChannelData(0), r = b.getChannelData(1);
    for (let i = 0; i < z.length; i++) z[i] = (l[i] + r[i]) * .7071;   // Lautstärke wie vorher (Stimmengewirr ist links/rechts verschieden)
    return m;
  }
  // 24.12.: Schleifen ohne Naht. Vorher lief jede Datei bis ganz zum Ende und sprang dann zum Anfang:
  //  – die Partymusik blendet ab 2:54 aus und schweigt am Ende 4 s → mitten in der Party (und beim fernen Bass im Zimmer) rund 9 s Loch, alle 3 Minuten
  //  – Regen, Stimmengewirr, Raumton: MP3-Rand = 50–100 ms Lücke bei jedem Durchlauf; Uhr und Herzschlag stolperten
  //  – die Lernmusik blendete bei 2:34 aus und fing ganz von vorn an; jetzt geht sie in ihren eigenen ruhigen Mittelteil über
  // MUSIK_PUNKTE: von/bis im Takt (gemessen: Schlag auf Schlag, 0–2 ms Abweichung). WEICH: Ende und Anfang x Sekunden ineinander geblendet.
  const MUSIK_PUNKTE = { M1_party: [70.185, 158.683, .025], party_club2: [8.164, 41.32, .02], lernflow: [76.85, 153.65, .02], uhr: [.04, 8.042, .01], herzschlag: [.25, 10.372, .01] };
  const WEICH = { gemurmel: 1.2, gemurmel2: 1.2, frauen: 1, halle: 1.5, regen_strasse: 1.5, raum_tag: 1.5, wind: 3, party_fern: 1, voegel: 1.5 };
  function naht(k, b) {
    const p = MUSIK_PUNKTE[k], sr = b.sampleRate; if (!p && !WEICH[k]) return;
    const x = Math.round((p ? p[2] : WEICH[k]) * sr), von = p ? Math.round(p[0] * sr) : Math.round(.1 * sr) + x, bis = p ? Math.round(p[1] * sr) : b.length - Math.round(.02 * sr);
    if (von - x < 0 || bis > b.length || bis - von < 2 * x) return;   // Datei wurde getauscht → normale Schleife
    for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < x; i++) { const w = (i + 1) / x * Math.PI / 2; d[bis - x + i] = d[bis - x + i] * Math.cos(w) + d[von - x + i] * Math.sin(w); } }
    b.naht = [von / sr, bis / sr];
  }
  function schleife(s) { s.loop = true; if (s.buffer.naht) { s.loopStart = s.buffer.naht[0]; s.loopEnd = s.buffer.naht[1]; } }
  // Sparmodus: große Stücke nach „zuletzt gebraucht“ freigeben, bis das Budget passt. Was gerade läuft, bleibt (die Quelle hält es ohnehin).
  const zuletzt = {};
  const aktiv = {};   // Name -> Zahl laufender Quellen
  function laeuft(k) { return (aktiv[k] || 0) > 0; }
  function raeumeTon(neu) {
    const groesse = k => P[k] ? P[k].length * P[k].numberOfChannels * 4 : 0;
    let summe = GROSSE.reduce((a, k) => a + groesse(k), 0);
    const kandidaten = GROSSE.filter(k => k !== neu && !laeuft(k)).sort((a, b) => (zuletzt[a] || 0) - (zuletzt[b] || 0));
    while (summe > TON_BUDGET && kandidaten.length) { const alt = kandidaten.shift(); summe -= groesse(alt); GROSSE.splice(GROSSE.indexOf(alt), 1); delete P[alt]; delete ladend[alt]; delete R[alt]; }
  }
  const now = () => ctx.currentTime;
  function quelle(k, ziel, o = {}) {
    let b = o.rueckwaerts ? rueck(k) : P[k]; if (!b) return null; zuletzt[k] = performance.now();
    const s = ctx.createBufferSource(); s.buffer = b; if (o.loop) schleife(s);
    aktiv[k] = (aktiv[k] || 0) + 1; s.addEventListener('ended', () => { aktiv[k]--; }, { once: true });
    if (SPAR && GROSSE.length) raeumeTon(k);   // Budget auch dann einhalten, wenn ein Stück nur zu Ende geht/wechselt
    if (o.rate) s.playbackRate.value = o.rate;
    const g = ctx.createGain(); g.gain.value = (eintrag(k).vol || 1) * (o.vol == null ? 1 : o.vol) * (o.leise ? .4 : 1);
    let kette = s;
    if (o.dumpf || o.lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp || 420; f.Q.value = .7; kette.connect(f); kette = f; if (o.dumpf) g.gain.value *= .7; }
    kette.connect(g); g.connect(ziel || sfx);
    const ab = o.ab || 0, dauer = o.dauer;
    if (o.einblenden) { g.gain.setValueAtTime(0, now()); g.gain.linearRampToValueAtTime((eintrag(k).vol || 1) * (o.vol == null ? 1 : o.vol), now() + o.einblenden); }
    s.start(0, ab, dauer); if (dauer) { const aus = Math.min(o.ausblenden || .05, dauer * .8); g.gain.setValueAtTime(g.gain.value, now() + Math.max(0, dauer - aus)); g.gain.linearRampToValueAtTime(0, now() + dauer); }   // Patrick 26.11.: ausN = am Ende N s weich ausblenden
    const laenge = (dauer || (b.duration - ab)) / (o.rate || 1);
    return { s, g, laenge, stop(weich) { try { if (weich) { g.gain.setTargetAtTime(0, now(), weich / 3); setTimeout(() => { try { s.stop(); } catch (e) { } }, weich * 1000 + 100); } else s.stop(); } catch (e) { } } };
  }
  function rueck(k) {
    if (R[k]) return R[k]; const b = P[k]; if (!b) return null;
    const r = ctx.createBuffer(b.numberOfChannels, b.length, b.sampleRate);
    for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c), z = r.getChannelData(c); for (let i = 0; i < d.length; i++) z[i] = d[d.length - 1 - i]; }
    return R[k] = r;
  }

  // ---------- synthetische Reste ----------
  function synthLampe(g) { const a = ctx.createOscillator(); a.frequency.value = 100; const b = ctx.createOscillator(); b.frequency.value = 50; const gg = ctx.createGain(); gg.gain.value = .01; a.connect(gg); b.connect(gg); gg.connect(g); a.start(); b.start(); return () => { a.stop(); b.stop(); }; }
  function synthRauschen(g) { const n = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ctx.createBufferSource(); s.buffer = n; s.loop = true; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2500; const gg = ctx.createGain(); gg.gain.value = .015; s.connect(f); f.connect(gg); gg.connect(g); s.start(); return () => s.stop(); }
  // PROBE raumklang: links/rechts nach der Lage des Handys im Bild; liegt es weiter weg, etwas leiser und dumpfer
  function raumOrt(wo) {
    if (!ctx.createStereoPanner) return sfx;
    const p = ctx.createStereoPanner(), f = ctx.createBiquadFilter(), g = ctx.createGain(); p.pan.value = wo.x * .85; f.type = 'lowpass'; f.frequency.value = 9000 - wo.fern * 9000; g.gain.value = 1 - wo.fern * .25;
    f.connect(g); g.connect(p); p.connect(sfx); setTimeout(() => p.disconnect(), 4000); return f;
  }
  // tiefes Motor-Brummen unter der Vibration (wie in Version 1)
  function brumm(ab, dauer, dumpf, laut, ziel) {
    const t = now() + ab; const v = (dumpf ? .1 : .2) * (laut == null ? 1 : laut);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .03); g.gain.setValueAtTime(v, t + dauer - .07); g.gain.linearRampToValueAtTime(0, t + dauer);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = dumpf ? 200 : 520;
    const o1 = ctx.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = 168;
    const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = 84; const m = ctx.createGain(); m.gain.value = .7;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 23; const lg = ctx.createGain(); lg.gain.value = v * .35; lfo.connect(lg); lg.connect(g.gain);
    o1.connect(f); o2.connect(m); m.connect(f); f.connect(g); g.connect(ziel || sfx);
    [o1, o2, lfo].forEach(o => { o.start(t); o.stop(t + dauer + .05); });
  }
  function tinnitus() { const t = now(); const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.02, t + .5); g.gain.exponentialRampToValueAtTime(.0001, t + 4); g.connect(rSfx); const o = ctx.createOscillator(); o.frequency.value = 7200; o.connect(g); o.start(t); o.stop(t + 4.2); }

  // ---------- Schleifen ----------
  const LOOPS = {
    wind: [['wind', { vol: .55 }]],
    raum_nacht: [['wind', { vol: .16, lp: 600 }]],
    raum_tag: [['raum_tag', { vol: .36, lp: 2200 }]],   // Patrick 25.11.: rauschte zu laut (vorher .6 ohne Filter)
    uhr: [['uhr', { vol: .32 }]],   // Patrick 26.11.: Uhrticken allgemein leiser
    herzschlag: [['herzschlag', { vol: .5 }]],   // Gemini-Prüfung 26.11.: −5 dB
    gemurmel: [['gemurmel', { vol: .45, lp: 900 }]],
    regen: [['regen_strasse', { vol: .75, lp: 2600 }]],   // Gemini-Prüfung 26.11.: +6 dB (war kaum hörbar; +10 wäre Rauschen)
    // oben / bass_fern / bass_leiser: eigener Bass-Kanal (bassNeu), siehe unten
       // V8.9 (Patrick 24.11.): Freitag zu Hause – irgendwo wird gefeiert, kaum hörbar
      // Gemini-Prüfung 26.11.: beide +5 dB, Tiefpass höher – war auf Laptops stumm   // ab ca. 23:30 noch leiser
    halle: [['halle', { vol: .75 }]],
    pruefung: 'pruefung',   // Raumton + Stifte in Schüben (schreiben, Pause, schreiben)
    pruefung_raum: [['raum_tag', { vol: .22, lp: 2200 }]],   // 24.12.: nur der Saal ohne Stifte – bei „Die Zeit ist um“ waren vorher 8 s völlig tonlos
    klingel: [['anruf', { vol: 1 }]],
    party_fern: [['muffled_party', { vol: .9 }]],   // Startbildschirm: Party hinter dem Fenster, gedämpft (Philips Datei)
    seminar: [['tippen_laptop', { vol: .2 }], ['gemurmel', { vol: .12, lp: 700 }]],   // Patrick 28.11.: Laptop-Tippen viel leiser
    // (vorher: tippen_laptop 1.2, gemurmel .25)   // Gemini-Prüfung 26.11.: +10 dB   // Rückblende Seminar
    restaurant: [['restaurant_lofi', { vol: .24, lp: 5200 }], ['gemurmel', { vol: .15, lp: 1500 }]],   // Gemini-Prüfung 26.11.: −5 dB (war lauter als die Party)   // Lynn-Ende
    lampe: 'lampe', rauschen: 'rauschen',
  };
  const AUSKLANG = { pruefung_raum: 1, seminar: .6, restaurant: 1.2, party_fern: 1.2, uhr: 1.2, herzschlag: .5, bass_fern: 1.5, halle: .7, wind: .4, gemurmel: .5 };
  let ausklingNr = 0;
  // W08 (Patrick 28.11., „Die Musik ist doppelt die ganze Zeit“): oben, bass_fern und bass_leiser sind alle dasselbe Lied (M1_party).
  // Laufen zwei davon gleichzeitig, hört man es zweimal versetzt. Deshalb: von dieser Gruppe spielt immer nur die lauteste.
  const BASS = ['oben', 'bass_fern', 'bass_leiser'], bassAn = new Set();
  function loop(name, an) {
    Lesen.schleife(name, an);   // PROBE lesen
    if (BASS.includes(name)) {
      if (an) bassAn.add(name); else bassAn.delete(name);
      return bassNeu();
    }
    return loopEcht(name, an);
  }
  // Läuft die Party-Musik selbst (@musik party, auch „fern“), ist der Bass von nebenan dasselbe Lied → dann schweigt er (W08, z1146).
  // W08 (28.11., zweite Ursache): Schleifen-Quellen, deren Datei erst nach dem Ausschalten fertig geladen war, liefen unabschaltbar
  // weiter. Deshalb hat der Partybass jetzt EINEN festen Kanal mit höchstens EINER Quelle: Stufenwechsel = nur lauter/leiser drehen,
  // aus = ausblenden (die Quelle läuft stumm weiter und wird beim nächsten „an“ wieder hochgedreht). Doppelt geht damit nicht mehr.
  const BASS_VOL = { oben: .5, bass_fern: .28, bass_leiser: .16 };
  const BASS_LP = { oben: 160, bass_fern: 160, bass_leiser: 140 };
  let bassG = null, bassF = null, bassQ = null, bassLaedt = false;
  function bassNeu(schnellAus) {
    if (!ctx) return;
    const ziel = musik && musik.art === 'party' ? null : BASS.find(b => bassAn.has(b));
    if (!bassG) { bassG = ctx.createGain(); bassG.gain.value = 0; bassF = ctx.createBiquadFilter(); bassF.type = 'lowpass'; bassF.Q.value = .7; bassF.frequency.value = 160; bassF.connect(bassG); bassG.connect(rBass); }
    const t = now(); bassG.gain.cancelScheduledValues(t); bassG.gain.setValueAtTime(bassG.gain.value, t);
    if (!ziel || gesperrt) { bassG.gain.setTargetAtTime(0, t, schnellAus || !ziel && musik ? .15 : .35); return; }
    bassF.frequency.setTargetAtTime(BASS_LP[ziel], t, .3);
    bassG.gain.setTargetAtTime(BASS_VOL[ziel] * (eintrag('M1_party').vol || 1), t, bassQ ? .6 : .15);
    if (bassQ || bassLaedt) return;
    const starte = () => { bassLaedt = false; if (bassQ || !P.M1_party) return; const s = ctx.createBufferSource(); s.buffer = P.M1_party; schleife(s); s.connect(bassF); s.start(0, Math.random() * 3); bassQ = s; };
    if (P.M1_party) starte(); else { bassLaedt = true; lade('M1_party').then(starte); }
  }
  function loopEcht(name, an) {
    if (!ctx) return;
    wach();
    if (an && loops[name]) return;
    if (loops[name]) { loops[name](); delete loops[name]; if (name === 'herzschlag') Herz.aus(); }   // PROBE herz
    if (!an || gesperrt) return;
    const g = ctx.createGain(); g.connect(rLoops); g.gain.setValueAtTime(0, now()); g.gain.linearRampToValueAtTime(1, now() + .4);
    const def = LOOPS[name]; if (!def) return;
    loopGain[name] = g; delete loopVol[name];
    let stops = [], lebt = true;   // W08 (28.11.): kam die Datei erst nach dem Ausschalten an, startete sie trotzdem – und lief dann für immer (nicht mehr abschaltbar) neben der neuen Schleife
    if (def === 'pruefung') {
      const raum = () => { const r = quelle('raum_tag', g, { loop: true, vol: .22, lp: 2200 }); if (r) stops.push(() => r.stop()); return r; };
      if (!raum()) lade('raum_tag').then(() => { if (lebt) raum(); });   // 24.12.: im Sparmodus evtl. noch nicht (oder nicht mehr) geladen → sonst fehlte der Raumton in der Prüfung
      let aktiv = true, q = null, t = null;
      const schub = () => { if (!aktiv) return; const d = .5 + Math.random() * 2.4; q = quelle('PR3_stift', g, { ab: Math.random() * 3.2, dauer: d, vol: .05 + Math.random() * .03, lp: 1500 }); t = setTimeout(() => { t = setTimeout(schub, 1500 + Math.random() * (Math.random() < .4 ? 6000 : 3000)); }, d * 1000); };   // Philip 29.11. nachts: die anderen schreiben nur noch leise und weit weg – sonst klingt es, als schreibe er selbst
      schub(); stops.push(() => { aktiv = false; clearTimeout(t); try { q && q.stop(); } catch (e) { } });
    }
    else if (def === 'lampe') stops.push(synthLampe(g));
    else if (def === 'rauschen') stops.push(synthRauschen(g));
    else def.forEach(([k, o]) => { const ab = Math.random() * 3, q = quelle(k, g, Object.assign({ loop: true, ab }, o)); if (q && k === 'herzschlag') Herz.an(ab); if (q) stops.push(() => q.stop()); else lade(k).then(() => { if (lebt && !q) { const q2 = quelle(k, g, Object.assign({ loop: true }, o)); if (q2) { stops.push(() => q2.stop()); if (k === 'herzschlag') Herz.an(0); } } }); });
    const tau = AUSKLANG[name] || .15;
    loops[name] = () => { lebt = false; try { g.gain.setTargetAtTime(0, now(), tau); setTimeout(() => { stops.forEach(s => { try { s(); } catch (e) { } }); g.disconnect(); }, tau * 4500 + 200); } catch (e) { } };
  }

  // ---------- Musik ----------
  const STUFEN = {
    laut: [1, 18000], mittel: [.7, 9000], leise: [.45, 2600], sanft: [.45, 14000], dumpf: [.6, 380], tuer: [.55, 650], fern: [.22, 300], hauch: [.09, 280], telefon: [.3, 1300],   /* hauch: ⚑8 (Philip 29.11.) Party im Flashback, ganz leise und weit weg */
    tueroffen: [.95, 7500],   // PROBE tuerauf
    still: [0, 18000], strasse2: [.32, 420], strasse3: [.48, 650], strasse4: [.7, 1100], aufnahme: [.8, 18000]
  };
  let stufe = '';
  function stelle(art, langsam) {
    if (!ctx) return; stufe = art;
    wach();
    const p = STUFEN[art] || STUFEN.laut; const t = now();
    musikGain.gain.cancelScheduledValues(t); musikGain.gain.setTargetAtTime(p[0] * .7, t, langsam ? 1.2 : .25);
    musikFilter.frequency.cancelScheduledValues(t); musikFilter.frequency.setTargetAtTime(p[1], t, .3);
  }
  // PROBE gehen: zwischen zwei Stufen, p = 0 bis 1 (Lautstärke gerade, Klang nach Gehör)
  function naeher(a, b, p) {
    if (!ctx || !musik) return; const [v1, f1] = STUFEN[a], [v2, f2] = STUFEN[b], t = now();
    musikGain.gain.cancelScheduledValues(t); musikGain.gain.setTargetAtTime((v1 + (v2 - v1) * p) * .7, t, .15); musikFilter.frequency.cancelScheduledValues(t); musikFilter.frequency.setTargetAtTime(f1 * Math.pow(f2 / f1, p), t, .15);
  }
  let miaAb = 21;
  function spurDazu(m, nr, k, o) {
    const starte = () => { if (nr !== musikNr || !musik || musik !== m || gesperrt) return; const q = quelle(k, musikBus, o); if (q) m.qs.push(q); };
    if (P[k]) starte(); else lade(k).then(starte);
  }
  function musikStart(welche) {
    if (musik && musik.art === welche) return;
    musikStopp(true);
    const nr = ++musikNr; const m = { art: welche, qs: [], nr, gesprungen: false }; musik = m;
    bassNeu();
    if (welche === 'party') { spurDazu(m, nr, 'M1_party', { loop: true }); [['gemurmel', .62], ['gemurmel2', .3], ['frauen', .34]].forEach(([k, v]) => spurDazu(m, nr, k, { loop: true, vol: v, ab: Math.random() * 8 })); }
    if (welche === 'spaet') { spurDazu(m, nr, 'tim_party', { loop: true, vol: .4 }); }
    if (welche === 'club') { spurDazu(m, nr, 'party_club2', { loop: true, vol: 1 }); [['gemurmel', .55], ['frauen', .3]].forEach(([k, v]) => spurDazu(m, nr, k, { loop: true, vol: v, ab: Math.random() * 8 })); }
    if (welche === 'flow') { spurDazu(m, nr, 'lernflow', { loop: true, vol: .5, einblenden: 7 }); }
    if (welche === 'lofi') { spurDazu(m, nr, 'lofi_melancholy', { loop: true, vol: 1.25, einblenden: 2.5 }); }
    if (welche === 'fern') { spurDazu(m, nr, 'party_fern', { loop: true }); }
    if (welche === 'mia') {
      const goMia = () => { if (nr !== musikNr || musik !== m || m.gesprungen || gesperrt) return; const a = quelle('mia', musikBus, { ab: miaAb }); if (a) { m.qs.push(a); m.t0 = now() - miaAb; } };
      if (P.mia) goMia(); else { m.t0 = now() - miaAb; lade('mia').then(goMia); }
    }
  }
  function musikStopp(sofort) {
    musikNr++;
    if (!musik) return; const m = musik; musik = null;
    if (m.art === 'party') setTimeout(bassNeu, sofort ? 0 : 1300);   // Bass von nebenan erst nach dem Ausklingen wieder
    if (sofort) { m.qs.forEach(q => q.stop()); return; }
    m.qs.forEach(q => q.stop(m.art === 'flow' ? 3.5 : 1.2));
  }
  function lied(modus) {
    liedStopp();
    const nr = ++liedNr;
    const lp = modus === 'dumpf' ? 700 : modus === 'telefon' ? 1500 : 0;
    const vol = modus === 'dumpf' ? .55 : modus === 'telefon' ? .3 : 1;
    const go = () => { if (nr !== liedNr || gesperrt) return; liedNode = quelle('lied', rMusikDirekt, { lp: lp || undefined, vol, ab: (eintrag('lied').start || 0), einblenden: .4 }); };
    if (P.lied) go(); else lade('lied').then(go);
  }
  function liedStopp() { liedNr++; if (liedNode) { liedNode.stop(1.2); liedNode = null; } }

  // Einzelne Schritte aus der Kies-Schleife (16 Schritte, ein Auftritt alle 0,6 s) für den Film: Der lauteste Punkt jedes Auftritts wird
  // in der dekodierten Datei gesucht (Browser hängen am MP3-Anfang unterschiedlich viel Stille an) und genau auf „in“ Sekunden gelegt.
  let schrittPunkte = null;
  const KLARE_SCHRITTE = [4, 5, 8, 13, 3, 7, 10, 12];   // nur Aufnahmen mit EINEM deutlichen Auftritt (die übrigen knirschen zweimal gleich laut und klängen wie zwei Schritte)
  function schrittSpitzen(b) {
    const d = b.getChannelData(0), sr = b.sampleRate, h = Math.round(sr * .005), takt = Math.round(sr * .6), aus = [];
    for (let k = 0; k * takt + takt * .5 < d.length; k++) {
      let best = 0, wo = 0;
      for (let i = k * takt; i < Math.min(d.length, k * takt + takt * .6) - h * 4; i += h) { let e = 0; for (let j = i; j < i + h * 4; j++) e += d[j] * d[j]; if (e > best) { best = e; wo = i + h * 2; } }
      aus.push({ t: wo / sr, pegel: Math.sqrt(best / (h * 4)) });
    }
    return aus;
  }
  function filmSchritt(nr, inSek, vol = 1) {
    if (!ctx || gesperrt || !P.schritte_lauf) return null;
    if (!schrittPunkte) schrittPunkte = schrittSpitzen(P.schritte_lauf);
    const p = schrittPunkte[KLARE_SCHRITTE[nr % KLARE_SCHRITTE.length]]; if (!p) return null;
    const vor = Math.min(.08, p.t), verz = Math.min(.25, ctx.outputLatency || ctx.baseLatency || 0);   // Bluetooth/Android: Ausgabeverzögerung abziehen
    const wann = now() + inSek - verz - vor, zuSpaet = Math.max(0, now() - wann); if (zuSpaet > .2) return null;
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = P.schritte_lauf;
    const start = Math.max(now(), wann), dauer = .5 - zuSpaet;
    g.gain.value = 0; g.gain.setValueAtTime(0, start); g.gain.linearRampToValueAtTime(vol * .85 * Math.min(1.5, .16 / (p.pegel || .16)), start + .015);
    g.gain.setValueAtTime(vol * .85 * Math.min(1.5, .16 / (p.pegel || .16)), start + dauer - .12); g.gain.linearRampToValueAtTime(0, start + dauer);
    s.connect(g); g.connect(sfx); s.start(start, p.t - vor + zuSpaet, dauer);
    return { nochNicht: () => now() < start, stop: () => { try { s.stop(); } catch (e) { } } };
  }

  let vibBis = 0;   // PROBE herz: so lange läuft die letzte Meldung noch
  function vibriere(m) { try { if (!Spiel.flug && m.length && navigator.vibrate) { navigator.vibrate(m); vibBis = performance.now() + m.reduce((a, x) => a + x, 0) + 150; } } catch (e) { } }

  return {
    init,
    // 24.12.: nacheinander statt alle gleichzeitig (bis zu 13 MB auf einmal nahmen bei langsamem Netz den Bildern die Leitung weg); was sofort gebraucht wird, lädt musikStart/loop selbst
    async vorladen(...namen) { if (!ctx) return; for (const k of namen) if (TOENE[k] && eintrag(k).datei && !P[k]) { await Spiel.leitungFrei(); await lade(k); } },
    bereitFuer(k) { if (!ctx || !TOENE[k] || !eintrag(k).datei) return Promise.resolve(); return P[k] ? Promise.resolve(P[k]) : lade(k); },
    get bereit() { return !!ctx; },
    // V8.5: ist ein Ton schon geladen und dekodiert? (Startbild: Web-Audio-Partymusik übernimmt vom Audio-Element)
    hat(k) { return !!P[k]; },
    get laeuftKontext() { return !!ctx && ctx.state === 'running'; },
    // Bass-Pegel der Partymusik (0..1), für Licht im Takt. Gibt den Ausschlag über dem gleitenden Mittel zurück.
    pegel() {
      if (!analyser) return 0; analyser.getByteFrequencyData(fftDaten);
      let s = 0; for (let i = 1; i < 7; i++) s += fftDaten[i]; s /= (6 * 255);
      pegelSchnitt = pegelSchnitt * .94 + s * .06;
      return Math.max(0, Math.min(1, (s - pegelSchnitt * .92) * 5 + s * .35));
    },
    // spielt einen Ton; gibt die Länge in Sekunden zurück (0, wenn es ihn nicht gibt)
    spiele(name, o = {}) {
      if (Spiel.flug) return 0;   // PROBE spielstand: beim Nachspielen stumm
      Lesen.ton(name, o);   // PROBE lesen: Geräusche als Text
      if (!ctx || gesperrt) return 0;
      if (name === 'tinnitus') { if (P.tinnitus) { const q = quelle('tinnitus', rSfx, { vol: .45 }); return q ? q.laenge : 4; } tinnitus(); return 4; }   // V8.8 (G36): Datei (7,4 kHz mit Unterton) statt reinem Sinus
      if (name === 'tipp' && P.tipp) { const i = Math.floor(Math.random() * 8); return (quelle('tipp', sfx, Object.assign({ ab: i * .25, dauer: .09 }, o)) || {}).laenge || 0; }
      const sp = eintrag(name).sprite; if (sp && P[name]) { const [ab, d] = sp[Math.floor(Math.random() * sp.length)]; return (quelle(name, sfx, Object.assign({ ab, dauer: d }, o)) || {}).laenge || 0; }
      if (name === 'bzzz') vibriere(o.dumpf ? [] : [300, 120, 300]);
      // 24.12.: noch nicht geladen (langsames Netz, Sparmodus) → nachladen und nachholen, wenn es höchstens 1,2 s dauert; sonst bleibt der Ton weg statt zu spät zu kommen
      if (!P[name] && eintrag(name).datei && !o.nachgeholt) { const t0 = performance.now(), nr = stilleNr, mein = nachholen[name] = {}; lade(name).then(b => { if (b && nr === stilleNr && nachholen[name] === mein && performance.now() - t0 < 1200) this.spiele(name, Object.assign({}, o, { nachgeholt: true })); }); return 0; }
      const q = quelle(name, o.ziel === 'master' ? rSfx : sfx, o);
      if (q && o.merke) gemerkt[name] = q;
      return q ? q.laenge : 0;
    },
    stoppe(name, weich = .2) { const q = gemerkt[name]; if (q) { q.stop(weich); delete gemerkt[name]; }
    },
    schlaf(an) { schlaeft = an; if (!ctx) return; if (an) ctx.suspend().catch(() => { }); else ctx.resume().catch(() => { }); },
    regler() { if (!ctx) return; const t = now(); [[rMusik, 'musik'], [rMusikDirekt, 'musik'], [rBass, 'musik'], [rLoops, 'geraeusche'], [rSfx, 'geraeusche']].forEach(([g, k]) => { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(Lesen.laut(k), t, .12); }); },   // PROBE einstellungen
    loop, filmSchritt, naeher,
    // Storycheck 3 (Patrick 24.11.): laufende Schleife weich lauter/leiser (1 = normal), z. B. Regen in der Sonntagspause minimal leiser
    loopLaut(name, v, sek = 1.5) { const g = loopGain[name]; if (!ctx || !g || !loops[name]) return; loopVol[name] = v; try { g.gain.cancelScheduledValues(now()); g.gain.setValueAtTime(g.gain.value, now()); g.gain.linearRampToValueAtTime(v, now() + sek); } catch (e) { } },
    musik(art, opt) {
      Lesen.musik(art, opt);   // PROBE lesen
      if (!ctx) return;
      if (art === 'aus') { liedStopp(); return musikStopp(false); }
      if (art === 'lied') { if (opt === 'aus') return liedStopp(); return lied(opt); }
      if (art === 'fern') { musikStart('fern'); stelle('aufnahme'); return; }
      if (art === 'spaet' || art === 'party' || art === 'club' || art === 'lofi' || art === 'flow') { musikStart(art); stelle(opt || 'laut'); return; }
      if (art === 'mia') { if (opt && /^\d/.test(opt)) { miaAb = +opt; if (musik && musik.art === 'mia') this.miaSpring(miaAb); else { musikStart('mia'); } stelle('laut'); } else stelle(opt || 'laut', true); return; }
    },
    musikStufe(art, langsam) { if (ctx) stelle(art, langsam); },
    // Mias Lied: Position im Song und Springen (für die Lichtshow im Takt)
    // Zwischenstand (engine.js standSichern/fortsetzen): was am Kapitelanfang schon läuft. 26.12.: Der Raumton beginnt vor dem Kapitel, nach „Weiter“ fehlte er bis zum nächsten Ortswechsel
    stand: () => ({ musik: musik ? musik.art : '', stufe, loops: Object.keys(loops).sort(), bass: [...bassAn].sort(), vol: Object.assign({}, loopVol) }),
    wieder(t) { if (!ctx || !t) return; t.loops.concat(t.bass).forEach(k => loop(k, true)); Object.keys(t.vol).forEach(k => this.loopLaut(k, t.vol[k], .1)); if (t.musik) { musikStart(t.musik); stelle(t.stufe); } },
    speicher() { const o = {}; Object.keys(P).forEach(k => { if (P[k]) o[k] = Math.round(P[k].length * P[k].numberOfChannels * 4 / 1e5) / 10; }); return { P: o, gross: GROSSE.slice(), spar: SPAR, aktiv: Object.keys(aktiv).filter(laeuft) }; },
    zeit: () => ctx ? now() : 0, steht: () => !ctx || ctx.state !== 'running',   // PROBE herz: Uhr des Tons
    miaPos() { return musik && musik.art === 'mia' && ctx ? now() - musik.t0 : -1; },
    miaSpring(ab) {
      if (!ctx || !musik || musik.art !== 'mia') return;
      musik.gesprungen = true;
      const alt = musik.qs.slice(); const a = quelle('mia', musikBus, { ab, einblenden: .25 });
      if (a) { musik.qs = [a]; musik.t0 = now() - ab; } alt.forEach(q => q.stop(.3));
    },
    crescendo(dauer, ziel = 'laut') {
      if (!ctx) return; const p = STUFEN[ziel] || STUFEN.laut; const t = now();
      musikGain.gain.cancelScheduledValues(t); musikGain.gain.setValueAtTime(musikGain.gain.value, t); musikGain.gain.linearRampToValueAtTime(p[0] * .7, t + dauer);
      musikFilter.frequency.cancelScheduledValues(t); musikFilter.frequency.setValueAtTime(musikFilter.frequency.value, t); musikFilter.frequency.exponentialRampToValueAtTime(p[1], t + dauer);
    },
    stille() { if (!ctx) return; stilleNr++; const t = now(); bassAn.clear(); bassNeu(true); Object.keys(loops).forEach(k => loopEcht(k, false)); musikStopp(true); liedStopp(); musikGain.gain.cancelScheduledValues(t); musikGain.gain.setValueAtTime(0, t); musikFilter.frequency.cancelScheduledValues(t); musikFilter.frequency.setValueAtTime(18000, t); },
    sperre(an) { gesperrt = an; if (an && ctx) this.stille(); },
    sog(an) {   // PROBE sog: der Raum wird langsam dumpf und leise, beim Weglegen schnell wieder klar
      if (!ctx || !raumFilter) return; const t = now(), f = raumFilter.frequency, g = raumLaut.gain; [f, g].forEach(p => { const v = p.value; p.cancelScheduledValues(t); p.setValueAtTime(v, t); });
      if (an) { f.setValueAtTime(f.value, t + 1.2); f.exponentialRampToValueAtTime(700, t + 10); g.setValueAtTime(g.value, t + 1.2); g.linearRampToValueAtTime(.55, t + 10); } else { f.exponentialRampToValueAtTime(20000, t + .7); g.linearRampToValueAtTime(1, t + .7); }
    },
    klangZurueck() { gesperrt = false; if (!ctx) return; wach(); ausklingNr++; const t = now(); master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(.9, t); [loopsBus, sfx].forEach(b => { b.gain.cancelScheduledValues(t); b.gain.setValueAtTime(1, t); }); },
    // V8.9 (Patrick 24.11.): am Ende Raumton, Vögel & Co. langsam ausblenden, bis alles weg ist (Musik bleibt Sache von outro/outroAus)
    ausklingen(sek = 5) {
      if (!ctx) return; const t = now(); const nr = ++ausklingNr;
      [loopsBus, sfx].forEach(b => { b.gain.cancelScheduledValues(t); b.gain.setValueAtTime(b.gain.value, t); b.gain.linearRampToValueAtTime(0.0001, t + sek); });
      setTimeout(() => { if (nr !== ausklingNr) return; bassAn.clear(); bassNeu(true); Object.keys(loops).forEach(k => loop(k, false)); setTimeout(() => { if (nr !== ausklingNr) return; const t2 = now(); [loopsBus, sfx].forEach(b => { b.gain.cancelScheduledValues(t2); b.gain.setValueAtTime(1, t2); }); }, 2500); }, sek * 1000 + 100);
    },
    daempfe(v, zeit = .15) { if (!ctx) return; const t = now(); dampf.gain.cancelScheduledValues(t); dampf.gain.setTargetAtTime(v, t, zeit); },   // PROBE vorspulen
    lautMaster(v, zeit = .3) { if (!ctx) return; const t = now(); master.gain.cancelScheduledValues(t); master.gain.setTargetAtTime(v, t, zeit); },
    vibriere,
    puls(m) { if (performance.now() > vibBis && navigator.vibrate) try { navigator.vibrate(m); } catch (e) { /* nicht erlaubt */ } },   // PROBE herz: überdeckt nie eine Meldung
    // Vibration je nach Ort: tisch (scheppert), bett (nah, voll), tasche (gedämpft), sonst normal
    vibration(ort, o = {}) {
      if (!ctx || gesperrt || Spiel.flug) return 0;
      const leise = o.leise ? .5 : 1; const dumpf = ort === 'tasche' || o.dumpf;
      Lesen.ton(dumpf ? 'bzzz_dumpf' : ort === 'tisch' ? 'bzzz_tisch' : 'bzzz');   // PROBE lesen
      let d = 0;
      // 24.12.: ein Handy hat nur einen Motor – das neue Vibrieren löst das alte ab (zwei übereinander übersteuerten, Spitze 1,05)
      if (motor) { const alt = motor; alt.gain.setTargetAtTime(0, now(), .015); setTimeout(() => alt.disconnect(), 200); }
      const m = motor = ctx.createGain(); m.connect(o.wo ? raumOrt(o.wo) : sfx);   // PROBE raumklang
      setTimeout(() => { if (motor === m) { motor = null; m.disconnect(); } }, 2500);
      if (ort === 'tisch') { const q = quelle('bzzz_tisch', m, { vol: 1.1 * leise }); quelle('bzzz', m, { vol: .45 * leise, ab: .2 }); d = q ? q.laenge : 0; brumm(.1, .62, false, leise, m); }
      else if (ort === 'bett') { const q = quelle('bzzz', m, { vol: 1.25 * leise, lp: 3400 }); d = q ? q.laenge : 0; brumm(.25, .4, false, leise, m); brumm(.7, .35, false, leise, m); }
      else { const q = quelle('bzzz', m, { vol: (dumpf ? .9 : 1.15) * leise, lp: dumpf ? 380 : undefined }); d = q ? q.laenge : 0; brumm(.25, .4, dumpf, leise, m); brumm(.7, .35, dumpf, leise, m); }
      vibriere(dumpf ? [180] : [350, 90, 350]); return d;
    },
    // Titelmusik im Hauptmenü: ab Sekunde 0, ohne Einblenden
    intro() { if (!ctx || introNode) return; introSoll = true; const go = () => { if (!introNode && introSoll) introNode = quelle('Outro', rMusikDirekt, { vol: .8 }); }; if (P.Outro) go(); else lade('Outro').then(go); },
    get introLaeuft() { return !!introNode; },
    introAus(weich = 2.4) { introSoll = false; if (introNode) { introNode.stop(weich); introNode = null; } },
    // echtes Tippen: Abschnitt der Aufnahme abspielen
    tippLauf(ab, dauer) { if (!ctx || gesperrt || !P.tipplauf) return null; return quelle('tipplauf', sfx, { ab, dauer }); },
    get anschlaege() { return (TOENE.tipplauf && TOENE.tipplauf.anschlaege) || []; },
    outro(welche) {
      if (!ctx) return; musikStopp(true); liedStopp(); this.introAus(); if (outroNode) { outroNode.stop(.8); outroNode = null; }
      const k = welche === 'warm' ? 'ende_warm' : 'Outro'; const nr = ++outroNr;
      const go = () => { if (nr !== outroNr || outroNode) return; outroNode = welche === 'warm' ? quelle('ende_warm', rMusikDirekt, { vol: .57, einblenden: 4, loop: true }) : quelle('Outro', rMusikDirekt, { vol: .85, ab: eintrag('Outro').endeAb || 65, einblenden: 1.5, loop: true }); };
      if (P[k]) go(); else lade(k).then(go);   // V8.8 (G6): Datei noch nicht geladen → nach dem Laden starten
    },
    // 28.11. (Patrick): der warme Endsong setzt nach dem „Ja.“ ganz leise ein und wird am Ende lauter
    outroLeise() {
      if (!ctx || outroNode) return; const nr = ++outroNr;
      const go = () => { if (nr !== outroNr || outroNode) return; outroNode = quelle('ende_warm', rMusikDirekt, { vol: .05, einblenden: 6, loop: true }); };
      if (P.ende_warm) go(); else lade('ende_warm').then(go);
    },
    outroLauter(vol = .57, sek = 4) { if (!ctx || !outroNode) return false; const g = outroNode.g, t = now(); g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime((eintrag('ende_warm').vol || 1) * vol, t + sek); return true; },
    outroAus() { outroNr++; if (outroNode) { outroNode.stop(3); outroNode = null; } },
    get outroLaeuft() { return !!outroNode; },
  };
})();

