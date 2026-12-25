// =====================================================================
//  HINEIN (Probe): zwischen Handybild und Szene gibt es keinen Schnitt mehr.
//  hinein  Das Foto (oder die Story) löst sich aus dem Handy, wächst auf die ganze Bühne und wird zur Szene. Skript: @handy hinein vor @handy zu; @handy hinein lang vor @handy weg (Fahrt ins Schwarz).
//  sucher  Andersherum: Wer beim Lied „Filmen.“ wählt, sieht die Küche nur noch im Sucher. Der rote Knopf hält an, nach elf Sekunden hört es von selbst auf. Skript: @effekt sucher (wartet, setzt V.film)
// =====================================================================
const Hinein = (() => {
  const RUHIG = matchMedia('(prefers-reduced-motion:reduce)').matches; let box = null, film = null;
  const buehne = () => document.getElementById('buehne');
  function lokal(el) {   // Rechteck in Bühnenmaßen (1920 × 1080)
    const b = buehne().getBoundingClientRect(), k = 1920 / b.width, r = el.getBoundingClientRect(); return { x: (r.left - b.left) * k, y: (r.top - b.top) * k, w: r.width * k, h: r.height * k };
  }
  const schnitt = (a, b) => { const x = Math.max(a.x, b.x), y = Math.max(a.y, b.y); return { x, y, w: Math.min(a.x + a.w, b.x + b.w) - x, h: Math.min(a.y + a.h, b.y + b.h) - y }; };
  function quelle() {   // was gerade auf dem Display zu sehen ist: großes Foto, Story oder das letzte Foto im Chat
    const s = document.querySelector('#handy .screen'); if (!s) return null;
    const gross = [...s.querySelectorAll('.fotogross img')].filter(i => getComputedStyle(i).opacity > .5).pop(), app = s.querySelector('.app.an');
    const img = gross || (app && ([...app.querySelectorAll('.st-bild img')].pop() || [...app.querySelectorAll('.mfoto img')].pop())); if (!img || !img.naturalWidth) return null;
    const rahmen = img.closest('.mfoto,.st-bild,.fotogross'); return { img, sicht: schnitt(schnitt(lokal(img), lokal(rahmen)), lokal(s)) };
  }
  // gibt nach gut der halben Strecke zurück: dann kommt darunter schon die Szene, das Foto wächst weiter und wird dabei durchsichtig
  async function los(lang) {
    weg(); const q = !RUHIG && !Spiel.schnell && Probe.an('hinein') && quelle(); if (!q || q.sicht.w < 40 || q.sicht.h < 40) return false;
    const { img, sicht } = q, r = lokal(img), iw = img.naturalWidth, ih = img.naturalHeight, [px, py] = getComputedStyle(img).objectPosition.split(' ').map(v => parseFloat(v) / 100);
    const c = Math.max(r.w / iw, r.h / ih), ox = r.x + (r.w - iw * c) * px, oy = r.y + (r.h - ih * c) * py;   // so liegt das ganze Bild gerade auf dem Display
    const st = getComputedStyle(buehne()), rx = parseFloat(st.getPropertyValue('--rx')) || 0, ry = parseFloat(st.getPropertyValue('--ry')) || 0;
    const mx = (sicht.x + sicht.w / 2 - ox) / (iw * c);   // Mitte des sichtbaren Ausschnitts, darauf fährt die Kamera zu
    // oben bündig: was nicht passt, fällt unten weg, nie an den Köpfen
    const F = Math.max((1920 + 2 * rx) / iw, (1080 + 2 * ry) / ih) * (lang ? 1.42 : 1), w = iw * F, h = ih * F, grenze = (v, von, bis) => Math.min(bis, Math.max(von, v));
    const fx = grenze(960 - mx * w, 1920 + rx - w, -rx), fy = -ry, k = c / F, P = v => v.toFixed(1) + 'px';
    box = document.createElement('div'); box.className = 'hinein'; box.style.cssText = `left:${P(fx)};top:${P(fy)};width:${P(w)};height:${P(h)}`; const bild = document.createElement('img'); bild.alt = ''; bild.src = img.currentSrc || img.src; if (img.classList.contains('klotz')) bild.className = 'klotz'; box.appendChild(bild);
    try { await bild.decode(); } catch (e) { } if (!box) return false; document.getElementById('handy').after(box);
    const ein = `inset(${P((sicht.y - oy) / k)} ${P((ox + iw * c - sicht.x - sicht.w) / k)} ${P((oy + ih * c - sicht.y - sicht.h) / k)} ${P((sicht.x - ox) / k)} round ${P((img.closest('.mfoto') ? 13 : 40) / k)})`;
    const dauer = lang ? 2600 : 1700, mein = box, kurve = lang ? 'cubic-bezier(.55,0,.6,1)' : 'cubic-bezier(.6,0,.15,1)';
    box.animate([{ transform: `translate(${P(ox - fx)},${P(oy - fy)}) scale(${k})`, clipPath: ein }, { transform: 'none', clipPath: 'inset(0 0 0 0 round 0px)' }], { duration: dauer, easing: kurve, fill: 'both' });
    box.animate(lang ? [{ opacity: 1, offset: 0 }, { opacity: 1, offset: .38 }, { opacity: 0, offset: 1 }] : [{ opacity: 1, offset: 0 }, { opacity: 1, offset: .6 }, { opacity: 0, offset: 1 }], { duration: dauer, fill: 'both' }).finished.then(() => { if (box === mein) weg(); }, () => { });
    await Spiel.spielWarte(lang ? 700 : 620); return true;
  }
  function weg() { if (box) { box.remove(); box = null; } }

  // ---------- Sucher ----------
  function sucherAuf() {
    sucherWeg(); film = document.createElement('div'); film.className = 'sucher'; film.innerHTML = '<div class="su-rahmen"><i></i><i></i><i></i><i></i><span class="su-zeit"><u></u>0:00</span><button type="button" class="su-stopp" aria-label="Aufnahme beenden"><b></b></button></div>';
    document.getElementById('handy').before(film); void film.offsetWidth; film.classList.add('an');
  }
  // wartet, bis der rote Knopf gedrückt wird oder elf Sekunden um sind; gibt die Sekunden zurück
  async function filmen(max = 11) {
    if (Spiel.schnell) return max; sucherAuf(); const f = film, z = f.querySelector('.su-zeit'); let sek = 0, halt = false; Ton.spiele('klick', { vol: .5 });
    f.querySelector('.su-stopp').addEventListener('pointerdown', e => { e.stopPropagation(); if (sek >= 1) halt = true; });
    while (sek < max && !halt) { for (let i = 0; i < 10 && !halt; i++) await Spiel.spielWarte(100); if (film !== f) return max; if (!halt) z.lastChild.textContent = '0:' + String(++sek).padStart(2, '0'); }
    f.classList.add('fertig'); Ton.spiele('klick', { vol: .5 }); return sek;
  }
  function sucherWeg() { if (!film) return; const f = film; film = null; f.classList.remove('an'); setTimeout(() => f.remove(), 700); }
  return { los, weg() { weg(); sucherWeg(); }, filmen, sucherWeg };
})();
