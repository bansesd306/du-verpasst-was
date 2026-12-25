// =====================================================================
//  SPALT (Probe spalt): Der Feuerlöscher auf der Party. Er sitzt im Bad, hört alles und sieht nur den Spalt unter der Tür.
//  Die Kamera fährt zur Tür. Füße rennen vorbei, Löschnebel drückt durch den Spalt und kriecht über die Fliesen, die Füße draußen hüpfen vor Lachen.
//  Skript: @spalt hin | loeschen | rennen | lachen | zurueck      Das Licht im Spalt lebt immer, solange N16 zu sehen ist.
//  Lage in Bildpunkten von N16 (1920 × 1080): Spalt von A nach B, Leinwand darüber X, Y, W, H
// =====================================================================
const Spalt = (() => {
  const A = [1139, 938], B = [1441, 1001], X = 1010, Y = 640, W = 560, H = 440, ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const LQ = .62, NQ = .25;   // Rechengröße von Licht und Nebel: beides ist weich, volle Auflösung kostet auf schwachen Handys nur Tempo
  const FARBEN = ['#7a3cff', '#ff2f86', '#ff9a3c', '#ff3cc4', '#6f55ff'];
  let el = null, x = null, nebel = null, n = null, nr = 0, vor = 0, zeit = 0, wolken = [], fuesse = [], druck = 0, hell = 0, hellZiel = 0, lachen = false, naechst = 3, gefahren = false;
  const an = () => Probe.an('spalt'), zufall = (a, b) => a + Math.random() * (b - a);
  const punkt = u => [A[0] + (B[0] - A[0]) * u - X, A[1] + (B[1] - A[1]) * u - Y], weg = u => [-.62 + 1.05 * u, 1];   // Stelle im Spalt; wohin das Licht von dort über den Boden fällt
  // Schatten: im Spalt schwarz, auf den Fliesen nach vorn breiter und blasser
  function schatten(u, br, stark, hoch) {
    if (u < -.12 || u > 1.12 || stark <= 0) return; const [ax, ay] = punkt(Math.max(0, u - br)), [bx, by] = punkt(Math.min(1, u + br)), l = weg(u - br), r = weg(u + br), lang = 130 * (1 - hoch * .5), g = x.createLinearGradient(0, ay, 0, ay + lang);
    g.addColorStop(0, `rgba(30,18,16,${.86 * stark * (1 - hoch * .6)})`); g.addColorStop(.35, `rgba(30,18,16,${.5 * stark})`); g.addColorStop(1, 'rgba(30,18,16,0)'); x.fillStyle = g;
    for (const k of [1, 9]) { x.globalAlpha = .6; x.beginPath(); x.moveTo(ax - k * .3, ay - 2 + hoch * 6); x.lineTo(bx + k * .3, by - 2 + hoch * 6); x.lineTo(bx + r[0] * lang + k, by + lang); x.lineTo(ax + l[0] * lang - k, ay + lang); x.closePath(); x.fill(); }
    x.globalAlpha = 1;
  }
  function licht(t) {
    const puls = Math.pow(.5 + .5 * Math.cos(t * 124 / 60 * Math.PI), 2), k = .16 + .34 * puls;   // weich im Takt, gut eine Welle je Sekunde
    const g = x.createLinearGradient(A[0] - X, 0, B[0] - X, 0), v = t * .22; FARBEN.forEach((f, i) => g.addColorStop(((i / 5 + v) % 1), f)); x.save(); x.beginPath(); const a = punkt(0), b = punkt(1);
    x.moveTo(a[0], a[1] - 3); x.lineTo(b[0], b[1] - 3); x.lineTo(b[0] + 60, H); x.lineTo(a[0] - 100, H); x.closePath(); x.clip();
    const strahl = (staerke, weiss) => { for (let i = 0; i < 6; i++) { const u = (i + .5) / 6, p = punkt(u), d = weg(u), q = x.createLinearGradient(p[0], p[1], p[0] + d[0] * 120, p[1] + 120), f = weiss ? '236,240,255' : [[122, 60, 255], [255, 47, 134], [255, 154, 60], [255, 60, 196], [111, 85, 255]][Math.floor(i * 5 / 6 + v * 5) % 5].join(',');
      const s = staerke * (.7 + .3 * Math.sin(t * 1.7 + i * 2)) * .62; q.addColorStop(0, `rgba(${f},${s})`); q.addColorStop(.4, `rgba(${f},${s * .5})`); q.addColorStop(1, `rgba(${f},0)`); x.fillStyle = q;
      for (const b of [13, 31]) { x.beginPath(); x.moveTo(p[0] - b, p[1] - b * .21); x.lineTo(p[0] + b, p[1] + b * .21); x.lineTo(p[0] + d[0] * 130 + b * 1.7, p[1] + 130); x.lineTo(p[0] + d[0] * 130 - b * 1.7, p[1] + 130); x.closePath(); x.fill(); } } };
    strahl(k * .55, false); if (hell > .01) strahl(hell * .5, true); x.restore();
    x.lineWidth = 5; x.lineCap = 'round'; x.strokeStyle = g; x.globalAlpha = .4 + .5 * puls; x.beginPath(); x.moveTo(a[0] + 2, a[1]); x.lineTo(b[0] - 2, b[1]); x.stroke(); if (hell > .01) { x.strokeStyle = '#f4f6ff'; x.globalAlpha = hell; x.stroke(); } x.globalAlpha = 1;
  }
  function puste(dt) {
    const bilder = Atem.wolken(); druck = Math.max(0, druck - dt); const rate = druck > 0 ? 14 : 0; puste.rest = (puste.rest || 0) + rate * dt;
    while (puste.rest > 1 && wolken.length < 38) { puste.rest--; const u = Math.random(), p = punkt(u), d = weg(u), v = zufall(90, 230); wolken.push({ x: p[0], y: p[1] + 4, vx: d[0] * v + zufall(-26, 26), vy: v * .62, g: zufall(.95, 1.4), t: 0, dauer: zufall(6.5, 11.5), b: Math.floor(Math.random() * 3), w: zufall(0, 6.3), d: zufall(-.25, .25), a: zufall(.5, .8) }); }
    if (!wolken.length) { if (puste.voll) { n.clearRect(0, 0, W, H); puste.voll = false; } return; } n.clearRect(0, 0, W, H); puste.voll = true;
    wolken = wolken.filter(w => {
      w.t += dt; const f = w.t / w.dauer; if (f >= 1) return false; const z = Math.exp(-1.5 * dt); w.vx *= z; w.vy = w.vy * z - 7 * dt; w.x += w.vx * dt; w.y += w.vy * dt; w.w += w.d * dt;   // erst flach über den Boden, dann steigt es langsam
      const r = (22 + 128 * Math.pow(f, .5)) * w.g; n.save(); n.globalAlpha = w.a * Math.min(1, w.t / .25) * Math.pow(1 - f, 1.2); n.translate(w.x, w.y - r * .16); n.scale(1, .62); n.rotate(w.w); n.drawImage(bilder[w.b], -r, -r, 2 * r, 2 * r); n.restore(); return true;
    });
    // vorn am Spalt färbt das Partylicht den Nebel
    const m = punkt(.5), g = n.createRadialGradient(m[0], m[1], 10, m[0], m[1], 210), q = .5 + .5 * Math.sin(zeit * 1.4); n.globalCompositeOperation = 'source-atop'; g.addColorStop(0, `rgba(255,${90 + 70 * q},${200 - 60 * q},.55)`); g.addColorStop(1, 'rgba(255,120,220,0)'); n.fillStyle = g; n.fillRect(0, 0, W, H);
    // Waschtisch links und Wanne rechts stehen davor
    n.globalCompositeOperation = 'destination-in'; const s = n.createLinearGradient(0, 0, W, 0); s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(.012, 'rgba(0,0,0,0)'); s.addColorStop(.03, '#000'); s.addColorStop(.86, '#000'); s.addColorStop(.97, 'rgba(0,0,0,0)'); n.fillStyle = s; n.fillRect(0, 0, W, H); n.globalCompositeOperation = 'source-over';
  }
  // Wer läuft: u wandert, die zwei Füße wechseln sich ab. Wer lacht: steht da und wippt
  function gehen(dt) {
    fuesse = fuesse.filter(p => {
      p.t += dt; if (p.t < 0) return true; if (p.lacht) { const k = Math.min(1, p.t / .5) * Math.min(1, Math.max(0, (p.bis - p.t) / .6)), h = Math.pow(Math.abs(Math.sin(p.t * p.takt + p.ph)), 3) * p.hoch, r = Math.sin(p.t * 1.1 + p.ph) * .02; schatten(p.u + r - .062, .04, k, h); schatten(p.u + r + .062, .04, k, h * .7); return p.t < p.bis; }
      const u = p.von + p.v * p.t, s = Math.sin(p.t * p.takt); schatten(u - .05 + s * .055, .042, .9, Math.max(0, Math.cos(p.t * p.takt)) * .8); schatten(u + .05 - s * .055, .042, .9, Math.max(0, -Math.cos(p.t * p.takt)) * .8); return p.v > 0 ? u < 1.25 : u > -.25;
    });
  }
  const laeufer = (ab, tempo, rechts) => fuesse.push({ t: -ab, von: rechts ? -.25 : 1.25, v: (rechts ? 1 : -1) * tempo, takt: 7 + tempo * 6 });
  function bild(ich) {
    if (ich !== nr || !el) return; if (!el.isConnected) { if (++bild.leer > 90) { nr++; el = null; return; } } else bild.leer = 0;
    requestAnimationFrame(() => bild(ich)); const jetzt = Spiel.spielZeit(); if (jetzt - vor < (wolken.length || fuesse.length || druck > 0 ? 38 : 70) || document.hidden) return; const dt = Math.min(.1, (jetzt - vor) / 1000); vor = jetzt; zeit += dt;
    hell += (hellZiel - hell) * Math.min(1, dt * 3.2); if (druck <= 0) hellZiel = 0;
    if (!ruhig && zeit > naechst && !fuesse.length) { laeufer(0, zufall(.42, .6), Math.random() < .5); naechst = zeit + zufall(5, 9); }   // ab und zu geht jemand vorbei
    x.clearRect(0, 0, W, H); licht(zeit); gehen(dt); puste(dt);
  }
  bild.leer = 0;
  function fahre(hin) {
    const w = document.getElementById('welt'), b = w && [...w.querySelectorAll('.ebene.an img')].pop(); if (!w) return; if (!hin) { if (gefahren) { w.style.transition = 'filter 1.5s ease,transform 2.6s cubic-bezier(.45,0,.3,1)'; w.style.transform = ''; gefahren = false; } return; }
    if (!b || ruhig || w.style.transform) return; const o = w.getBoundingClientRect(), r = b.getBoundingClientRect(), m = o.width / w.offsetWidth, S = document.getElementById('buehne').classList.contains('breit') ? { l: 0, t: 0, r: innerWidth, b: innerHeight } : { l: o.left, t: o.top, r: o.right, b: o.bottom }, z = 1.72;
    // Der Spalt soll in die Mitte, so hoch es geht; der Bildrand darf nie hereinkommen (#welt wächst von der Mitte oben aus, siehe probe.css)
    const gx = r.left + r.width * (A[0] + B[0]) / 2 / 1920, gy = r.top + r.height * (A[1] + B[1]) / 2 / 1080, mx = o.left + o.width / 2, my = o.top, ort = (p, c) => c + (p - c) * z;
    let dx = (S.l + S.r) / 2 - ort(gx, mx), dy = S.t + (S.b - S.t) * .62 - ort(gy, my); dx = Math.min(S.l - ort(r.left, mx), Math.max(S.r - ort(r.right, mx), dx)); dy = Math.min(S.t - ort(r.top, my), Math.max(S.b - ort(r.bottom, my), dy));
    w.style.transition = 'filter 1.5s ease,transform 3.4s cubic-bezier(.4,0,.25,1)'; w.style.transform = `translate(${(dx / m).toFixed(1)}px,${(dy / m).toFixed(1)}px) scale(${z})`; gefahren = true;
  }
  return {
    an,
    lege(innen, code) {
      if (code !== 'N16') { if (gefahren) this.weg(); return; } if (!an()) return;
      const e = document.createElement('div'); e.className = 'pr-spalt'; e.innerHTML = `<canvas width="${Math.round(W * LQ)}" height="${Math.round(H * LQ)}"></canvas><canvas width="${Math.round(W * NQ)}" height="${Math.round(H * NQ)}"></canvas>`; innen.appendChild(e); el = e; x = e.children[0].getContext('2d'); x.scale(LQ, LQ); nebel = e.children[1]; n = nebel.getContext('2d'); n.scale(NQ, NQ); vor = Spiel.spielZeit(); const ich = ++nr; bild.leer = 0; requestAnimationFrame(() => bild(ich));
    },
    los(was) {
      if (!an() || !el) return;
      if (was === 'hin') { fahre(true); laeufer(.9, .8, true); laeufer(1.5, .95, true); naechst = zeit + 60; }
      if (was === 'loeschen') { druck = 2.6; hellZiel = .9; laeufer(.5, 1.25, false); laeufer(1.1, 1.05, false); }
      if (was === 'rennen') { laeufer(0, 1.2, false); laeufer(.45, 1.4, true); druck = Math.max(druck, .6); }
      if (was === 'lachen') { [[.24, .3, 8], [.72, 1.1, 10]].forEach(([u, ab, bis], i) => fuesse.push({ t: -ab, lacht: true, u, bis, takt: 7.4 + i * 1.3, ph: i * 1.7, hoch: .75 - i * .2 })); laeufer(.1, .9, true); }
      if (was === 'zurueck') { fahre(false); naechst = zeit + 9; }
    },
    weg() { nr++; el = null; wolken = []; fuesse = []; druck = hell = hellZiel = 0; zeit = 0; naechst = 3; gefahren = false; const w = document.getElementById('welt'); if (w) { w.style.transform = ''; w.style.transition = ''; } },
  };
})();
