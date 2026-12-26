// =====================================================================
//  PROBE spuren, glanz, sog (24.12.): alles, was mit dem Glas des Handys zu tun hat.
//  spuren = am Ende die eigenen Fingerabdrücke (jeder Tipp dieses Durchgangs, genau dort, wo er war)
//  glanz  = Abzeichen schimmern beim Neigen bzw. unter der Maus
//  sog    = je länger eine Story offen ist, desto dunkler und dumpfer wird der Raum um das Handy
// =====================================================================
const Glas = (() => {
  const RUHIG = matchMedia('(prefers-reduced-motion:reduce)').matches, FACH = 'duverpasstwas_spuren', MEHR = 900;
  const $ = id => document.getElementById(id);

  // ---------------- Neigung (Handy) oder Maus, weich nachgezogen; ohne beides wandert das Licht von selbst ----------------
  let ziel = null, x = 0, y = 0, hoerer = null, bild = 0, ruhe = null;
  const grenze = v => Math.max(-1, Math.min(1, v));
  function lage(e) {
    if (e.beta == null) return; const w = (screen.orientation && screen.orientation.angle) || window.orientation || 0, q = w === 90 ? 1 : w === 270 || w === -90 ? -1 : 0;
    const a = q ? e.beta * q : e.gamma, b = q ? -e.gamma * q : e.beta; ruhe = ruhe || [a, b]; ziel = [grenze((a - ruhe[0]) / 18), grenze((b - ruhe[1]) / 18)];
  }
  const maus = e => { if (e.pointerType === 'mouse') ziel = [grenze(e.clientX / innerWidth * 2 - 1), grenze(e.clientY / innerHeight * 2 - 1)]; };
  function folge(fn) {   // fn(x, y) je Bild, x und y von -1 bis 1; Rückgabe = aufhören
    halt(); ziel = ruhe = null; hoerer = true; addEventListener('deviceorientation', lage); addEventListener('pointermove', maus, { passive: true });
    let vor = 0; const lauf = t => { bild = requestAnimationFrame(lauf); if (document.hidden) return; const f = 1 - .92 ** Math.min(6, (t - vor) / 16.67); vor = t; const z = ziel || [Math.sin(t / 2100) * .8, Math.sin(t / 3300) * .5]; x += (z[0] - x) * f; y += (z[1] - y) * f; fn(x, y); };
    if (RUHIG) fn(0, 0); else bild = requestAnimationFrame(lauf); return halt;
  }
  function halt() { if (!hoerer) return; hoerer = null; cancelAnimationFrame(bild); removeEventListener('deviceorientation', lage); removeEventListener('pointermove', maus); }

  // ---------------- Fingerabdrücke sammeln ----------------
  let tipps = [], finger = 0; try { const s = JSON.parse(localStorage.getItem(FACH) || 'null'); if (s) { tipps = s.t || []; finger = s.f || 0; } } catch (e) { }
  const merke = () => { try { localStorage.setItem(FACH, JSON.stringify({ t: tipps, f: finger })); } catch (e) { } };
  addEventListener('pagehide', merke); document.addEventListener('visibilitychange', () => { if (document.hidden) merke(); });
  addEventListener('pointerdown', e => {
    if (!e.isTrusted || !Probe.an('spuren')) return; const zimmer = $('zimmer'), b = $('buehne'); if (!b || !zimmer || zimmer.classList.contains('an') || e.target.closest && e.target.closest('#probemenue,#probeknopf')) return;
    const r = b.getBoundingClientRect(), m = r.width / 1920; if (!m) return; tipps.push([Math.round((e.clientX - r.left) / m), Math.round((e.clientY - r.top) / m)]); if (tipps.length > MEHR) tipps.shift(); if (e.pointerType !== 'mouse') finger++;
  }, { capture: true, passive: true });
  const neu = () => { tipps = []; finger = 0; merke(); };

  // ---------------- Fingerabdrücke zeichnen: drei gezeichnete Muster, je Tipp gedreht und leicht anders groß ----------------
  const wuerfel = n => { let s = n * 7919 + 13; return () => (s = (s * 48271) % 2147483647) / 2147483647; };
  function muster(nr) {
    const c = document.createElement('canvas'); c.width = 150; c.height = 200; const g = c.getContext('2d'), z = wuerfel(nr + 1); g.translate(75, 100); g.lineWidth = 3.1; g.lineCap = 'round'; g.strokeStyle = '#cfdcff';
    const vx = (z() - .5) * 16, vy = 14 + z() * 12, schief = (z() - .5) * .5;
    for (let r = 5; r < 100; r += 6.4) {   // Bögen um einen Wirbel, nach unten hin offen, mit kleinen Lücken
      g.beginPath(); let an = false;
      for (let w = -Math.PI * 1.12; w <= Math.PI * .12 + (r < 26 ? 3 : 0); w += .09) {
        const u = 1 + .05 * Math.sin(w * 3 + r * .11 + nr), px = vx + Math.cos(w + schief) * r * .74 * u, py = vy + Math.sin(w + schief) * r * 1.02 * u;
        if (z() < .05) { an = false; continue; } if (an) g.lineTo(px, py); else { g.moveTo(px, py); an = true; }
      } g.stroke();
      if (r > 26) { g.beginPath(); g.moveTo(vx - r * .74, vy + 8 + r * .1); g.quadraticCurveTo(vx, vy + 26 + r * .62, vx + r * .74, vy + 8 + r * .1); g.stroke(); }
    }
    g.globalCompositeOperation = 'destination-in'; const v = g.createRadialGradient(0, 0, 30, 0, 0, 92); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(.62, 'rgba(0,0,0,.8)'); v.addColorStop(1, 'rgba(0,0,0,0)'); g.scale(.78, 1); g.fillStyle = v; g.fillRect(-120, -120, 240, 240);
    g.globalCompositeOperation = 'destination-over'; g.fillStyle = (() => { const h = g.createRadialGradient(0, 0, 10, 0, 0, 90); h.addColorStop(0, 'rgba(150,170,220,.09)'); h.addColorStop(1, 'rgba(150,170,220,0)'); return h; })(); g.fillRect(-120, -120, 240, 240);
    return c;
  }
  function male(c) {
    const b = $('buehne'), s = getComputedStyle(b), rx = parseFloat(s.getPropertyValue('--rx')) || 0, ry = parseFloat(s.getPropertyValue('--ry')) || 0, m = b.getBoundingClientRect().width / 1920 || .5;
    const f = Math.min(1, m * Math.min(2, devicePixelRatio || 1)); c.width = Math.round((1920 + 2 * rx) * f); c.height = Math.round((1080 + 2 * ry) * f); const g = c.getContext('2d'); g.scale(f, f); g.translate(rx, ry);
    const wisch = document.createElement('canvas'); wisch.width = 75; wisch.height = 100; { const w = wisch.getContext('2d'); w.scale(.75, 1); const v = w.createRadialGradient(50, 50, 20, 50, 50, 50); v.addColorStop(0, '#000'); v.addColorStop(1, 'rgba(0,0,0,0)'); w.fillStyle = v; w.fillRect(0, 0, 100, 100); }
    const hoch = Math.min(170, Math.max(96, 46 / m)), bilder = finger > tipps.length / 2 ? [0, 1, 2].map(muster) : null, z = wuerfel(4);   // ein Fingertipp ist rund 46 Bildschirm-Punkte hoch
    tipps.forEach(([px, py], i) => {
      const a = .3 + z() * z() * .6; g.save(); g.translate(px, py);
      if (bilder) { const h = hoch * (.86 + z() * .28); g.rotate((px < 960 ? .35 : -.35) + (z() - .5) * .5); const kasten = [-h * .375, -h * .5, h * .75, h];
        g.globalCompositeOperation = 'destination-out'; g.globalAlpha = .7; g.drawImage(wisch, ...kasten); g.globalCompositeOperation = 'source-over'; g.globalAlpha = a; g.drawImage(bilder[i % 3], ...kasten); }   // der neueste Abdruck verwischt die darunter
      else { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; const v = g.createRadialGradient(0, 0, 2, 0, 0, 34); v.addColorStop(0, 'rgba(207,220,255,.9)'); v.addColorStop(.25, 'rgba(207,220,255,.25)'); v.addColorStop(1, 'rgba(207,220,255,0)'); g.fillStyle = v; g.fillRect(-34, -34, 68, 68); }
      g.restore();
    });
  }

  // ---------------- Abzeichen ----------------
  function glanz(raster) { if (!Probe.an('glanz')) { raster.classList.remove('glanz'); return; } raster.classList.add('glanz'); const seite = raster.closest('.schirm2'), ab = performance.now(); folge((a, b) => { raster.style.setProperty('--nx', a.toFixed(3)); raster.style.setProperty('--ny', b.toFixed(3)); if (performance.now() - ab > 1500 && !(raster.offsetParent && seite.classList.contains('an'))) halt(); }); }

  // ---------------- Sog: nur wenn wirklich eine Story, der Feed oder ein Video offen ist ----------------
  let sogAn = false;
  function sog(app) { const soll = !!app && /^(story|feed|video)$/.test(app) && !Spiel.schnell && Probe.an('sog'); if (soll === sogAn) return; sogAn = soll; $('buehne').classList.toggle('sogt', soll); if (typeof Ton !== 'undefined' && Ton.sog) Ton.sog(soll); }

  return { neu, male, folge, halt, glanz, sog, zahl: () => tipps.length, mitFinger: () => finger > tipps.length / 2, _setze: (t, f) => { tipps = t; finger = f === undefined ? t.length : f; } };
})();
