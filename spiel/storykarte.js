// =====================================================================
//  STORYKARTE (Probe): am Ende ein Bild fürs eigene Handy, im Format einer Story (1080 × 1920). Wird auf dem Gerät gezeichnet, nichts wird verschickt.
//  Texte sind ein Entwurf. Schlusszeile und Bild richten sich nach dem Ende.
// =====================================================================
const Storykarte = (() => {
  const W = 1080, H = 1920, SCHRIFT = '"Bricolage Grotesque",system-ui,sans-serif';
  const ENDE = {
    Montagabend: { b: 'N34Z3', x: .36, t: 'Montagabend hab ich was vor.' },
    Leiser: { b: 'N37', x: .5, y: 130, t: 'Montag gab’s Pizza.' },
    'Blaues Licht': { b: 'N1', x: .55, t: 'Jonas: „du verpasst was.“' },
  };
  const lade = url => new Promise((r, f) => { const i = new Image(); i.onload = () => r(i); i.onerror = f; i.src = url; });
  function zeilen(c, text, breite) { const w = text.split(' '), L = []; let z = ''; w.forEach(x => { const p = z ? z + ' ' + x : x; if (z && c.measureText(p).width > breite) { L.push(z); z = x; } else z = p; }); if (z) L.push(z); return L; }
  async function male(d) {   // d = { ende, zahl, leer, verpasst:[…], lynn }
    const e = ENDE[d.ende] || ENDE['Blaues Licht'], k = document.createElement('canvas'); k.width = W; k.height = H; const c = k.getContext('2d'); c.textBaseline = 'alphabetic';
    await Promise.all(['800 200px', '700 60px', '500 46px'].map(f => document.fonts.load(f + ' "Bricolage Grotesque"').catch(() => { })));
    c.fillStyle = '#0a0d18'; c.fillRect(0, 0, W, H);
    try { const i = await lade(BILDER[e.b].datei), h = 1060 - (e.y || 0), s = h / i.height, b = i.width * s; c.drawImage(i, -(b - W) * e.x, e.y || 0, b, h); } catch (f) { }
    let g = c.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, 'rgba(10,13,24,.72)'); g.addColorStop(.24, 'rgba(10,13,24,.12)'); g.addColorStop(.55, 'rgba(10,13,24,.12)'); g.addColorStop(.98, 'rgba(10,13,24,1)'); c.fillStyle = g; c.fillRect(0, 0, W, 1080);
    if (e.y) { g = c.createLinearGradient(0, e.y, 0, e.y + 170); g.addColorStop(0, '#0a0d18'); g.addColorStop(1, 'rgba(10,13,24,0)'); c.fillStyle = g; c.fillRect(0, 0, W, e.y + 170); }
    // oben wie bei einer Story: drei Balken (gefundene Enden sind voll), darunter das Spiel
    const x0 = 70; for (let i = 0; i < 3; i++) { c.fillStyle = i < d.enden ? '#fff' : 'rgba(255,255,255,.32)'; c.beginPath(); if (c.roundRect) c.roundRect(x0 + i * 317, 56, 303, 7, 4); else c.rect(x0 + i * 317, 56, 303, 7); c.fill(); }   // iPhones vor iOS 16 kennen roundRect nicht
    if ('fontStretch' in c) c.fontStretch = 'condensed'; c.fillStyle = '#fff'; c.font = `800 62px ${SCHRIFT}`; let tx = x0; (Sprache.en ? [['YOU’RE ', ''], ['MISSING', 'italic '], [' OUT', '']] : [['DU ', ''], ['VERPASST', 'italic '], [' WAS', '']]).forEach(([t, k2]) => { c.font = `${k2}800 62px ${SCHRIFT}`; c.fillText(t, tx, 148); tx += c.measureText(t).width + (k2 ? 10 : 0); }); if ('fontStretch' in c) c.fontStretch = 'normal';
    c.font = `500 38px ${SCHRIFT}`; c.fillStyle = 'rgba(255,255,255,.75)'; c.fillText(`${d.enden} von 3 Enden`, x0, 200);
    let y = 1080;
    if ('fontStretch' in c) c.fontStretch = 'condensed'; c.fillStyle = '#fff'; const n = d.zahl === 0 ? 'Null' : String(d.zahl); c.font = `800 ${n.length > 2 ? 250 : 300}px ${SCHRIFT}`; let nb = c.measureText(n).width; const nmax = 500; if (nb > nmax) { c.font = `800 ${Math.floor((n.length > 2 ? 250 : 300) * nmax / nb)}px ${SCHRIFT}`; nb = c.measureText(n).width; }   // Safari kann die schmale Schrift hier nicht: dann kleiner statt aus dem Bild
    c.fillText(n, x0 - 8, y + 60); if ('fontStretch' in c) c.fontStretch = 'normal';
    c.font = `700 62px ${SCHRIFT}`; c.fillText('Mal aufs Handy', x0 + nb + 30, y - 24); c.fillText('geschaut.', x0 + nb + 30, y + 48);
    y += 146; c.font = `500 48px ${SCHRIFT}`; c.fillStyle = '#ffb469'; c.fillText(d.zahl === 0 ? 'Geschaut hat er trotzdem.' : d.leer ? `${d.leer === d.zahl ? (d.zahl === 1 ? 'Da' : 'Jedes Mal') : d.leer + '-mal'} war gar nichts.` : 'Es war jedes Mal was.', x0, y);
    y += 100; if (d.verpasst.length || d.lynn) {
      c.font = `500 40px ${SCHRIFT}`; c.fillStyle = 'rgba(255,255,255,.6)'; c.fillText('Verpasst:', x0, y); y += 62; c.font = `700 48px ${SCHRIFT}`; c.fillStyle = '#fff';
      const L = d.verpasst.slice(0, d.lynn ? 3 : 4); L.forEach(t => { c.fillText(zeilen(c, Sprache.wort(t), W - 2 * x0)[0], x0, y); y += 62; });
      const rest = d.verpasst.length - L.length; if (d.lynn || rest) { c.fillStyle = 'rgba(255,255,255,.75)'; c.font = `500 48px ${SCHRIFT}`; c.fillText(d.lynn ? '… und Lynn.' : `… und noch ${rest}.`, x0, y); y += 62; }
    }
    c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(x0, 1690, W - 2 * x0, 2);
    c.font = `700 54px ${SCHRIFT}`; c.fillStyle = '#fff'; c.fillText(e.t, x0, 1770);
    c.font = `500 38px ${SCHRIFT}`; c.fillStyle = 'rgba(255,255,255,.6)'; c.fillText(/github\.io$/.test(location.hostname) ? (location.host + location.pathname).replace(/index\.html$|\/$/g, '') : 'Ein Spiel über FoMO', x0, 1832);
    return k;
  }
  let el = null, datei = null, seite = null;   // seite = Speichern-Funktion der Test-Seite (dort sind Downloads sonst gesperrt)
  const holeSeite = () => { if (!seite && window.claude && window.claude.use) try { window.claude.use('downloads').then(d => { seite = d; }, () => { }); } catch (e) { } };
  holeSeite();
  const kann = () => { try { return !!(navigator.canShare && datei && navigator.canShare({ files: [datei] })); } catch (e) { return false; } };
  async function oeffnen(ziel, d) {
    el = ziel; el.classList.add('an'); const img = el.querySelector('img'), teilen = el.querySelector('.sk-teilen'), sichern = el.querySelector('.sk-sichern'); img.removeAttribute('src'); datei = null; teilen.style.display = 'none';
    holeSeite(); const hinweis = el.querySelector('.sk-leise'), sag = t => { hinweis.textContent = t; }; sag('Klappt das Speichern nicht? Bild lange drücken.');
    const k = await male(d), url = k.toDataURL('image/jpeg', .92); img.src = url; sichern.href = url; sichern.download = 'du-verpasst-was.jpg';
    await new Promise(r => k.toBlob(b => { if (b) datei = new File([b], 'du-verpasst-was.jpg', { type: 'image/jpeg' }); r(); }, 'image/jpeg', .92));
    teilen.style.display = kann() ? '' : 'none';
    teilen.onclick = ev => { ev.stopPropagation(); navigator.share({ files: [datei] }).catch(() => { }); };
    sichern.onclick = ev => {
      ev.stopPropagation(); if (!seite || !datei) return;
      ev.preventDefault(); seite.save({ filename: 'du-verpasst-was.jpg', data: datei }).then(() => sag('Gespeichert.'), e => { if (!e || e.code !== 'declined') sag('Speichern geht hier nicht. Bild lange drücken.'); });
    }; el.querySelector('.sk-zu').onclick = ev => { ev.stopPropagation(); el.classList.remove('an'); };
  }
  return { oeffnen, male, zu() { if (el) el.classList.remove('an'); } };
})();
