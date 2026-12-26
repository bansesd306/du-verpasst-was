// =====================================================================
//  ALBUM (Probe): die Fotowand. Alle Szenenbilder hängen als kleine Fotos an drei Leinen, in der Reihenfolge der Geschichte. Was man gesehen hat, ist zu sehen,
//  der Rest bleibt schwarz. Die Wand lässt sich ziehen, die Fotos schwingen mit. Antippen macht ein Foto groß, dort geht es mit den Pfeilen weiter.
//  Vorschaubogen und Liste (ALBUM) erzeugt proc/v105_album.py. S.bilder = gesehene Bild-Codes.
// =====================================================================
const Album = (() => {
  const REIHEN = 3, SPALTE = 322, RAND = 150, BOGEN = 10, ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const zufall = n => { const x = Math.sin(n * 91.7) * 43758.5; return x - Math.floor(x); };
  let el = null, S = null, danach = null, x = 0, v = 0, zug = null, lauf = 0, gross = -1, weit = 0, schwung = 0, sagt = 0;
  const $ = s => el.querySelector(s), codes = n => ALBUM[n].split(' '), gesehen = n => codes(n).some(c => S.bilder && S.bilder[c]);
  const massstab = () => el.getBoundingClientRect().width / el.offsetWidth || 1;
  function baue() {
    el = document.createElement('div'); el.id = 'album'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Fotowand');
    const spalten = Math.ceil(ALBUM.length / REIHEN); weit = spalten * SPALTE;
    el.innerHTML = `<div class="fw-wand">${Array.from({ length: REIHEN }, (_, r) => `<div class="fw-reihe"><svg viewBox="0 0 ${weit} 60" preserveAspectRatio="none"><path d="M0 8${Array.from({ length: Math.ceil(spalten / 4) }, () => `q${SPALTE * 2} 34 ${SPALTE * 4} 0`).join('')}"/></svg></div>`).join('')}</div>
      <div class="fw-kopf"><h2>Dein Wochenende</h2><p aria-live="polite"></p><button type="button" class="knopf fw-zu">Zurück</button></div>
      <div class="fw-gross"><div class="fw-bild"><img alt=""></div><button type="button" class="fw-vor" aria-label="Voriges Foto"></button><button type="button" class="fw-nach" aria-label="Nächstes Foto"></button></div>`;
    const reihen = [...el.querySelectorAll('.fw-reihe')];
    ALBUM.forEach((_, n) => {
      const sp = Math.floor(n / REIHEN), f = document.createElement('button'), u = (sp % 4 + .5) / 4; f.type = 'button'; f.className = 'fw-foto'; f.dataset.n = n;
      f.style.cssText = `left:${sp * SPALTE + 14 + (zufall(n) - .5) * 14}px;top:${8 + 34 * 2 * u * (1 - u)}px;--w:${((zufall(n + 40) - .5) * 5).toFixed(1)}deg`;
      f.innerHTML = `<i style="background-position:${n % BOGEN * 100 / (BOGEN - 1)}% ${Math.floor(n / BOGEN) * 100 / (Math.ceil(ALBUM.length / BOGEN) - 1)}%"></i>`; reihen[n % REIHEN].appendChild(f);
    });
    document.getElementById('zimmer').appendChild(el);
    el.addEventListener('click', e => e.stopPropagation());
    const w = $('.fw-wand');
    w.addEventListener('pointerdown', e => { zug = { x: e.clientX, von: x, weg: 0, t: e.timeStamp, m: massstab(), foto: e.target.closest('.fw-foto') }; v = 0; w.setPointerCapture(e.pointerId); starte(); });
    w.addEventListener('pointermove', e => { if (!zug) return; const d = (e.clientX - zug.x) / zug.m, neu = zug.von + d, dt = Math.max(1, e.timeStamp - zug.t); zug.weg = Math.max(zug.weg, Math.abs(d)); v = v * .5 + (neu - x) / dt * 8; x = neu; zug.t = e.timeStamp; });
    const los = e => { if (!zug) return; const z = zug; zug = null; if (e.timeStamp - z.t > 90) v = 0; if (e.type === 'pointerup' && z.weg < 12 && z.foto) tippe(+z.foto.dataset.n); };
    w.addEventListener('pointerup', los); w.addEventListener('pointercancel', los);
    w.addEventListener('click', e => { if (!e.detail && e.target.closest('.fw-foto')) tippe(+e.target.closest('.fw-foto').dataset.n); });   // nur Tastatur (Leertaste, Enter); Finger und Maus laufen über pointerup
    w.addEventListener('focusin', e => { const f = e.target.closest('.fw-foto'); if (f && f.matches(':focus-visible')) { x = 960 - RAND - Math.floor(f.dataset.n / REIHEN) * SPALTE; w.scrollLeft = 0; starte(); } });
    el.addEventListener('wheel', e => { e.preventDefault(); if (gross < 0) { v -= (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * .14; starte(); } }, { passive: false });
    $('.fw-zu').addEventListener('click', schliessen); $('.fw-vor').addEventListener('click', () => blaettere(-1)); $('.fw-nach').addEventListener('click', () => blaettere(1)); $('.fw-bild').addEventListener('click', e => { if (!e.detail || performance.now() - auf > 400) klein(); });
  }
  function taste(e) {
    if (e.code === 'Escape') zurueck(); else if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { const r = e.code === 'ArrowLeft' ? -1 : 1; if (gross > -1) blaettere(r); else { v -= r * 34; starte(); } } else return;
    e.preventDefault(); e.stopPropagation();
  }
  // Ziehen, Ausrollen, Schwingen: die drei Leinen sind je eine Ebene, die Fotos selbst werden nicht einzeln bewegt
  let zuletzt = 0;   // k: vergangene Zeit in 60stel Sekunden (N44)
  function starte() { if (!lauf) lauf = requestAnimationFrame(schritt); }
  function schritt(jetzt) {
    lauf = 0; const dt = jetzt - zuletzt, k = dt > 250 ? 1 : Math.min(3, dt / 16.67); zuletzt = jetzt; if (!el.classList.contains('an')) return; const links = Math.min(0, 1920 - 2 * RAND - weit);
    if (!zug) { x += v * k; v *= .94 ** k; if (x > 0) { x *= .82 ** k; v *= .6 ** k; } else if (x < links) { x = links + (x - links) * .82 ** k; v *= .6 ** k; } }
    schwung += (Math.max(-7, Math.min(7, -v * .22)) - schwung) * (1 - .88 ** k);
    el.querySelectorAll('.fw-reihe').forEach((r, i) => { r.style.transform = `translate3d(${(x + RAND + [0, -90, -30][i]).toFixed(1)}px,0,0)${ruhig ? '' : ` skewX(${(schwung * [1, .8, 1.15][i]).toFixed(2)}deg)`}`; });
    if (zug || Math.abs(v) > .05 || Math.abs(schwung) > .02 || x > .5 || x < links - .5) starte();
  }
  const zeile = t => { $('.fw-kopf p').textContent = t; };
  function stand() { const n = ALBUM.filter((_, i) => gesehen(i)).length; zeile(n === ALBUM.length ? `Alle ${n} Bilder. Du hast nichts verpasst.` : n ? `${n} von ${ALBUM.length} Bildern. Den Rest hast du verpasst.` : 'Noch nichts erlebt.'); }
  const datei = n => { const c = codes(n).filter(k => S.bilder && S.bilder[k]); return BILDER[c[c.length - 1]].datei; };
  function lage(n) { const f = $(`.fw-foto[data-n="${n}"] i`).getBoundingClientRect(), b = el.getBoundingClientRect(), m = b.width / el.offsetWidth; const s = f.width / m / 1920; return `translate(${(f.left - b.left) / m - $('.fw-bild').offsetLeft}px,${(f.top - b.top) / m - $('.fw-bild').offsetTop}px) scale(${s})`; }
  let auf = 0;   // N49: Nach dem Loslassen schickt der Finger noch einen Klick hinterher. Der traf schon das große Foto und machte es sofort wieder zu
  function tippe(n) {
    const f = $(`.fw-foto[data-n="${n}"]`);
    if (!gesehen(n)) { f.classList.remove('nein'); void f.offsetWidth; f.classList.add('nein'); zeile('Da warst du nicht.'); clearTimeout(sagt); sagt = setTimeout(stand, 1900); return; }
    gross = n; auf = performance.now(); const i = $('.fw-gross img'); i.src = datei(n); el.classList.add('gross'); pfeile();
    if (!ruhig) $('.fw-bild').animate([{ transform: lage(n) }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
  function nachbar(r) { for (let n = gross + r; n >= 0 && n < ALBUM.length; n += r) if (gesehen(n)) return n; return -1; }
  function pfeile() { $('.fw-vor').hidden = nachbar(-1) < 0; $('.fw-nach').hidden = nachbar(1) < 0; }
  function blaettere(r) {
    const n = nachbar(r); if (n < 0) return; gross = n; const i = $('.fw-gross img'); i.src = datei(n); pfeile(); if (!ruhig) i.animate([{ opacity: 0, transform: `translateX(${r * 90}px)` }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' });
    x = Math.max(Math.min(0, 1920 - 2 * RAND - weit), Math.min(0, 960 - RAND - Math.floor(n / REIHEN) * SPALTE)); v = 0; starte();
  }
  function klein() { if (gross < 0) return; const n = gross; gross = -1; if (ruhig) { el.classList.remove('gross'); return; } $('.fw-bild').animate([{ transform: 'none' }, { transform: lage(n) }], { duration: 340, easing: 'cubic-bezier(.4,0,.2,1)' }).onfinish = () => { if (gross < 0) el.classList.remove('gross'); }; }
  function schliessen() { if (!el || !el.classList.contains('an')) return; removeEventListener('keydown', taste, true); el.classList.remove('an', 'gross'); gross = -1; clearTimeout(sagt); const d = danach; danach = null; if (d) d(); }
  function zurueck() { if (!el || !el.classList.contains('an')) return false; if (gross > -1) klein(); else schliessen(); return true; }
  return {
    merke(s, code) { if (Probe.an('album')) (s.bilder || (s.bilder = {}))[code] = 1; },
    oeffnen(s, fertig) {
      S = s; danach = fertig || null; if (!el) baue(); el.querySelectorAll('.fw-foto').forEach(f => { const n = +f.dataset.n, da = gesehen(n); f.classList.toggle('da', da); f.setAttribute('aria-label', da ? `Foto ${n + 1}` : `Foto ${n + 1}, nicht gesehen`); });
      stand(); v = schwung = 0; const erstes = ALBUM.findIndex((_, n) => gesehen(n)); x = 0; el.classList.remove('gross'); el.classList.add('an'); addEventListener('keydown', taste, true); starte();
      if (!ruhig && erstes > -1) { x = -520; v = 31; }   // die Wand rollt beim Öffnen einmal an den Anfang
    },
    schliessen, zurueck, offen: () => !!el && el.classList.contains('an'),
    vor: () => ({ bilder: Object.fromEntries(ALBUM.flatMap((g, n) => zufall(n + 7) < .62 ? [[g.split(' ')[0], 1]] : [])) }),   // Vorführung: gut die Hälfte gesehen
  };
})();
