// =====================================================================
//  VOLUMEN (Probe volumen): Freitagabend meldet das Handy zweimal, dass das Datenvolumen fast weg ist. Nachts ist es weg.
//  Das Gruppenfoto steht als grobe Klötzchen auf der Bühne und lädt von links nach rechts, ein Gesicht nach dem anderen. Kurz vor Lynn bleibt es stehen.
//  Wer wartet, muss das Display mit Tippen wach halten: Geht es aus, lädt nichts. Der Rest kommt von außen herein, Lynns Gesicht ganz zuletzt.
//  Skript: @foto N27 Lena klotz   (kommt im Chat grob an)
//          @volumen an N27 … @volumen bis 64 13 (läuft weiter) … @volumen halt (wartet darauf) … @volumen warten 24 (Minuten im Spiel) … @volumen aus
// =====================================================================
const Volumen = (() => {
  const B0 = 1920, H0 = 1080, SP = 16, ZE = 9, ENDE1 = .66, GESICHT = [.715, .33], STUFEN = [16, 32, 64, 128];   // Stufen: Klötzchen je Bildbreite, danach scharf
  const LADEZEIT = 17, WACH = 3600, AUS = 6200, VONSELBST = 10000;   // Sekunden bis zum fertigen Bild; Millisekunden ohne Tipp, bis es dunkler wird, ausgeht und er selbst drauftippt
  let el = null, ctx = null, klein = [], zellen = [], p = 0, nr = 0, fertig = null, tippen = null;
  const an = () => Probe.an('volumen'), klemm = (v, a, b) => Math.min(b, Math.max(a, v)), jetzt = () => Spiel.spielZeit();
  const streu = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const holen = async code => { const b = new Image(); b.src = BILDER[code].datei; await Promise.race([b.decode().catch(() => { }), Spiel.sichtWarte(4000)]); return b.naturalWidth ? b : null; };
  // immer halbieren, damit jedes Klötzchen der echte Mittelwert seiner Fläche ist
  function stufen(bild) {
    const aus = {}; let q = bild, b = B0, h = H0;
    for (const ziel of [1024, 512, 256, 128, 64, 32, 16]) { const c = document.createElement('canvas'); b = ziel; h = ziel * ZE / SP; c.width = b; c.height = h; const k = c.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(q, 0, 0, b, h); aus[ziel] = q = c; }
    return STUFEN.map(s => aus[s]);
  }
  async function klotz(code) { const b = await holen(code); return b ? stufen(b)[0].toDataURL() : ''; }   // das grobe Bild für die Blase im Chat
  function raster() {
    zellen = []; let weit = 0; const d = (x, y) => Math.hypot((x - GESICHT[0]) * SP / ZE, y - GESICHT[1]);
    for (let y = 0; y < ZE; y++) for (let x = 0; x < SP; x++) { const m = (x + .5) / SP; zellen.push({ x, y, m, mj: m + (streu(x, y) - .5) * .035, d: d(m, (y + .5) / ZE), stufe: -1 }); if (m > ENDE1) weit = Math.max(weit, zellen[zellen.length - 1].d); }
    zellen.forEach(z => { if (z.m > ENDE1) z.c = .75 + .25 * Math.pow(1 - z.d / weit, .8) + (streu(z.y, z.x) - .5) * .02; });
    const letzte = zellen.filter(z => z.c).sort((a, b) => b.d - a.d); letzte.slice(-4).forEach((z, i) => { z.c = .985 + i * .005; });
  }
  function stufe(z) {
    if (!z.c) return klemm(Math.floor((p - z.mj) / .022) + 4, 0, 4);
    const s = Math.floor((p - z.c) / .02) + 4; return klemm(Math.max(s, p > .5 + (z.m - ENDE1) * .4 ? 1 : 0), 0, 4);   // rechts vom Halt: nur Farben, keine Gesichter
  }
  function male() {
    const w = B0 / SP, h = H0 / ZE;
    zellen.forEach(z => {
      const s = p >= 1 ? 4 : stufe(z); if (s === z.stufe) return; z.stufe = s; const x = z.x * w, y = z.y * h;
      if (s === 4) { ctx.imageSmoothingEnabled = true; ctx.drawImage(el.bild, x * el.bild.naturalWidth / B0, y * el.bild.naturalHeight / H0, w * el.bild.naturalWidth / B0, h * el.bild.naturalHeight / H0, x, y, w, h); }
      else { const q = klein[s], k = q.width / SP; ctx.imageSmoothingEnabled = false; ctx.drawImage(q, z.x * k, z.y * k, k, k, x, y, w, h); }
    });
    if (p >= 1) ctx.drawImage(el.bild, 0, 0, B0, H0);
    const proz = Math.min(p >= 1 ? 100 : 99, Math.round((p <= ENDE1 ? p / ENDE1 * el.halt : el.halt + (p - ENDE1) / (1 - ENDE1) * (100 - el.halt))));
    if (proz !== el.proz) { el.proz = proz; el.querySelector('b').textContent = proz + ' %'; el.querySelector('.vo-voll').style.strokeDashoffset = 100 - proz; }
  }
  // ruft schritt(ms seit dem letzten Bild), bis der true liefert oder das Foto weg ist
  function laufe(schritt) {
    const ich = ++nr; let alt = jetzt();
    return new Promise(r => { (function bild() { if (ich !== nr || !el) return r(false); const t = jetzt(), ende = schritt(Math.min(100, t - alt)); alt = t; male(); if (ende) return r(true); requestAnimationFrame(bild); })(); });
  }
  return {
    an, klotz, get offen() { return !!el; },
    tipp() { if (!tippen) return false; tippen(); return true; },   // solange er wartet, hält jeder Tipp nur das Display wach
    async zeige(code) {
      this.weg(); const ich = nr, bild = await holen(code); if (ich !== nr || !bild) return;
      const e = el = document.createElement('div'); e.id = 'volumen'; e.className = 'ov'; e.bild = bild; e.halt = 64; e.proz = -1;
      e.innerHTML = '<canvas width="1920" height="1080"></canvas><div class="vo-saum"></div><div class="vo-kopf"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15.9155"/><circle class="vo-voll" cx="20" cy="20" r="15.9155" pathLength="100"/><path d="M20 12.5v13M14.5 20.5l5.5 5.5 5.5-5.5"/></svg><b>0 %</b><span>Mobile Daten · 32 kbit/s</span></div>';
      ctx = e.firstChild.getContext('2d', { alpha: false }); Breit.saeume(e.firstChild.nextSibling, bild.src); klein = stufen(bild); p = 0; raster(); male();
      { const v = document.getElementById('vignette'); v.parentNode.insertBefore(e, v); } void e.offsetWidth; e.classList.add('an'); await Spiel.spielWarte(500);
    },
    // lädt mit Stocken bis kurz vor Lynn; kommt sofort zurück, @volumen halt wartet auf das Ende
    bis(proz, sek) {
      if (!el) return; el.halt = proz; let t = 0; const N = 7, A = .96 / (2 * Math.PI * N);
      fertig = laufe(ms => { t = Math.min(1, t + ms / 1000 / sek); p = ENDE1 * (t - A * Math.sin(2 * Math.PI * N * t)); return t >= 1; });
    },
    async halt() { if (fertig) await fertig; if (el) el.classList.add('steht'); },
    async warten(minuten, uhr) {
      if (!el) return; const e = el; let t = 0, ruhe = 0, war = -1, zustand = ''; e.classList.remove('steht');
      const setze = z => { if (z === zustand) return; zustand = z; e.classList.toggle('dimmt', z === 'dimmt'); e.classList.toggle('aus', z === 'aus'); };
      tippen = () => { if (zustand === 'aus') Ton.spiele('display_klick', { vol: .35 }); ruhe = 0; setze(''); };
      await laufe(ms => {
        ruhe += ms; if (ruhe > VONSELBST) tippen(); else setze(ruhe > AUS ? 'aus' : ruhe > WACH ? 'dimmt' : '');
        if (zustand !== 'aus') t = Math.min(1, t + ms / 1000 / LADEZEIT); p = ENDE1 + (1 - ENDE1) * t; const m = Math.round(minuten * t); if (m !== war) { war = m; uhr(m); } return t >= 1;
      });
      tippen = null; if (el !== e) return; setze(''); Handy.geladen(); e.classList.add('da'); await Spiel.spielWarte(900);
    },
    async zu() { if (!el) return; const e = el; e.classList.remove('an'); await Spiel.spielWarte(1100); if (el === e) this.weg(); },
    weg() { nr++; if (el) el.remove(); el = null; ctx = null; klein = []; zellen = []; fertig = null; tippen = null; },
  };
})();
