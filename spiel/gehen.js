// =====================================================================
//  GEHEN (Probe): „Du gehst selbst.“ Der Weg zur Party (W0 bis W4) war viermal „Nach vorne gehen“ und dazwischen ein stehendes Bild.
//  Jetzt heißt Finger halten gehen: Die Kamera läuft in die Straße hinein, nahe Bäume und Autos ziehen schneller vorbei (Tiefenkarten, tiefe.js),
//  jeder Schritt ist zu hören, und die Musik wird mit jedem Meter klarer. Loslassen heißt stehen bleiben. Ein Tipp ist ein Schritt.
//  Am Ende eines Bildes drückt gehen.js den unsichtbaren Knopf „Nach vorne gehen“ – im Skript und im Verlauf ändert sich nichts. „Umdrehen“ bleibt ein Knopf.
//  Wer neun Sekunden nur dasteht, bekommt den normalen Knopf. Fällt weg bei „weniger Bewegung“ und im Schnelldurchlauf.
// =====================================================================
const Gehen = (() => {
  const RUHIG = matchMedia('(prefers-reduced-motion:reduce)').matches, SCHRITT = .56, RUHE = 9000, id = s => document.getElementById(s);
  // s: so viel größer ist das Haus im nächsten Bild · f: Punkt, auf den man zuläuft (Bühnen-Pixel; beides an der Haustür ausgemessen) · t: Sekunden · musik: Stufen aus audio.js · ab: Vergrößerung am Anfang · zoegert: so viel langsamer geht er (vor dem Haus wird er unsicher)
  const WEG = {
    W0: { ziel: 'W1', s: 1.97, f: [975, 569], t: 5.6 },
    B15: { ziel: 'W2', s: 1.66, f: [1018, 586], t: 5, musik: ['fern', 'strasse2'] },
    N11: { ziel: 'W3', s: 1.285, f: [937, 293], t: 4.6, zoegert: .88, musik: ['strasse2', 'strasse3'] },
    N12: { ziel: 'W4', s: 1.45, ab: 1.15, f: [888, 385], t: 5.2, zoegert: .76, musik: ['strasse3', 'strasse4'] },
    // PROBE umdrehen: der Heimweg, dieselbe Straße ohne Haus. merkt: So weit war er schon, wenn er sich umdreht und dann weitergeht
    B14: { ziel: 'HEIM_UM_ENDE', szene: /^HEIM_UM|^HEIMWEG$/, probe: 'umdrehen', merkt: 'heimw', s: 1.97, f: [975, 569], t: 10, musik: ['strasse3', 'fern'] },
  };
  let da = [], knopf = null, tipp = null, hin = null, druck = false, druckAb = 0, bis = 0, tempo = 0, phase = 0, gehoert = 0, letzte = 0, laeuft = false, still = 0, weiterAb = 0, musikAb = 0, kam = false, gekonnt = 0;
  const an = w => !RUHIG && !Spiel.schnell && Probe.an(w.probe || 'gehen');
  const vorn = () => da[da.length - 1], darf = () => !Spiel.steht && !Rahmen.sichtbar && !Handy.offen, bereit = () => !!vorn() && vorn().offen && vorn().el.isConnected && darf();
  function weg() { da.forEach(o => { o.el.style.transform = o.el.style.willChange = ''; }); da = []; ruhe(); kam = false; }
  function ruhe() { knopf = null; druck = false; tempo = bis = phase = gehoert = 0; if (hin) hin.classList.remove('an'); id('buehne').classList.remove('gehen', 'laeuft'); }

  function takt(t) {
    da = da.filter(o => o.el.isConnected); if (!da.length) { laeuft = false; ruhe(); return; } requestAnimationFrame(takt);
    const dt = Math.min(.05, (t - letzte) / 1000); letzte = t; const o = vorn(), frei = darf(); if (!frei) druck = false;   // zwischen zwei Bildern bleibt der Finger unten, man geht einfach weiter
    const will = frei && (druck || o.offen && phase < bis), bremst = !knopf && o.p > .7 ? Math.max(0, (.97 - o.p) * 3.7) : 1, soll = will ? (o.w.zoegert || 1) * bremst : 0;   // bremst: Steht noch ein Gedanke da, wird er langsamer und bleibt vor dem Ende stehen
    tempo += (soll - tempo) * Math.min(1, dt * (will ? 4 : 8)); if (soll < .05 && tempo < .04) tempo = 0;
    id('buehne').classList.toggle('laeuft', tempo > .3 && !!knopf);
    if (tempo) {
      phase += dt * tempo / SCHRITT; const n = Math.floor(phase) + 1, in_ = (n - phase) * SCHRITT / tempo;
      if (n !== gehoert && in_ < .13 && tempo > .3) { gehoert = n; Ton.filmSchritt(n, in_, .75); if (druck && navigator.vibrate) try { navigator.vibrate(6); } catch (e) { /* nicht erlaubt */ } }
      da.forEach(x => { x.p = Math.min(x === o ? 1.02 : 1.2, x.p + dt * tempo / x.w.t); x.auf = Math.max(x.auf, tempo); });   // das alte Bild läuft unter der Blende weiter
      if (o.w.merkt) o.V[o.w.merkt] = Math.round(Math.min(1, o.p) * 100);
      if (o.w.musik && t - musikAb > 120) { musikAb = t; Ton.naeher(o.w.musik[0], o.w.musik[1], Math.min(1, o.p)); }
      male();
    }
    // Wer weitergeht, liest im Gehen: Der Gedanke geht nach einer Lesezeit von selbst weiter
    const w = id('weiter').classList.contains('an'); if (!w || !druck) weiterAb = 0; else if (!weiterAb) weiterAb = t; else if (t - weiterAb > 700 + 38 * id('text').textContent.length * Lesen.faktor()) { weiterAb = 0; tipp(); }
    if (!knopf || !knopf.isConnected) { still = 0; if (hin) hin.classList.remove('an'); return; }
    if (o.p >= 1) { const k = knopf; knopf = null; o.offen = false; kam = true; gekonnt++; hin.classList.remove('an'); k.click(); return; }
    still = will || !frei ? 0 : still + dt * 1000; hin.classList.toggle('an', still > (gekonnt ? 2600 : 500) && still < RUHE); if (still > RUHE) knopf.classList.remove('geht');
  }
  function male() {
    const y = -Math.cos(phase * 2 * Math.PI) * 5.5 * tempo, x = Math.sin(phase * Math.PI) * 4.5 * tempo, r = Math.sin(phase * Math.PI) * .1 * tempo;   // Kopf: am tiefsten, wenn der Fuß aufsetzt
    da.forEach(o => {
      const q0 = (1 - 1 / (o.w.ab || 1)) / (1 - 1 / o.w.s), s = 1 / (1 - (q0 + (1 - q0) * o.p) * (1 - 1 / o.w.s)) * (1 + .016 * o.auf); o.el.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${r.toFixed(3)}deg) scale(${s.toFixed(4)})`;
      const z = .3 * Math.min(1.2, o.p) * Math.min(1, (o.w.s - 1) * 2); Tiefe.geh(o.el, z * (.5 - o.w.f[0] / 1920), z * (.5 - o.w.f[1] / 1080), z);
    });
  }

  addEventListener('pointerdown', e => { if (!bereit() || !e.target.closest('#buehne') || e.target.closest('button,input,select,a') || e.button) return; los(); }, true);
  function los() { druck = true; druckAb = performance.now(); bis = Math.floor(phase + .45) + 1; }
  function halt() { if (!druck) return; druck = false; bis = Math.max(Math.ceil(phase), performance.now() - druckAb < 350 ? bis : 0); }   // der angefangene Schritt wird zu Ende gegangen
  ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, halt, true)); addEventListener('blur', halt);
  const taste = e => ['ArrowUp', 'w', 'W', ' '].includes(e.key) && !(e.target.closest && e.target.closest('input,textarea,select,button'));
  addEventListener('keydown', e => { if (!taste(e) || !bereit()) return; if (e.key !== ' ' || e.repeat) e.preventDefault(); if (!e.repeat) los(); }, true);
  addEventListener('keyup', e => { if (taste(e)) halt(); }, true);

  return {
    weg,
    // engine.js zeigeBild: ein neues Bild hängt. szene: nur auf dem Hinweg (W0 bis W3), nicht in Rückblicken
    lege(el, code, szene, weiter, V) {
      if (!WEG[code] || !(WEG[code].szene || /^W[0-3]$/).test(szene) || !an(WEG[code])) { da.forEach(o => { o.offen = false; }); return; }
      if (!hin) { hin = document.createElement('div'); hin.id = 'gehhin'; hin.innerHTML = '<i></i><span>Halten, um zu gehen</span>'; id('textbox').after(hin); }
      const w = WEG[code]; knopf = null; tipp = weiter; el.style.transformOrigin = `${w.f[0]}px ${w.f[1]}px`; el.style.willChange = 'transform'; const p0 = w.merkt && szene !== 'HEIMWEG' ? (V[w.merkt] || 0) / 100 : 0; da.push({ el, w, p: p0, auf: p0 ? 1 : 0, offen: true, V }); if (da.length > 2) da.shift(); if (p0) { tempo = 0; druck = false; Ton.naeher(w.musik[0], w.musik[1], p0); }
      if (tempo || w.ab || p0) male(); id('buehne').classList.add('gehen'); if (!laeuft) { laeuft = true; letzte = performance.now(); requestAnimationFrame(takt); }
    },
    // engine.js knoepfe: „Nach vorne gehen“ wird unsichtbar (bleibt für Tastatur und Vorlesen), das Gehen drückt ihn
    wahl(liste, el) { const o = vorn(); if (!o || !o.offen || !an(o.w)) return; const i = liste.findIndex(x => x.ziel === o.w.ziel); if (i < 0) return; knopf = el.children[i]; knopf.classList.add('geht'); still = 0; },
    // engine.js @ton schritte: Wer selbst gegangen ist, hat seine Schritte schon gehört
    kam() { const k = kam; kam = false; return k; },
  };
})();
