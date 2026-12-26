// =====================================================================
//  BREIT (Probe): Statt der schwarzen Streifen neben dem Spiel geht das Bild weich weiter.
//  Philip, 25.12.: Bilder bleiben genau so groß und genau da, nur die Ränder werden passend gefüllt. Vergrößern (Fassung vom 24.12.) „sieht kacke aus“, nie wieder einbauen.
//  Die Bühne bleibt 1920 × 1080. Rand = schmales Stück der Bildkante, gespiegelt und breit gezogen, sofort weich, nach außen dunkler; hängt am Bild und bewegt sich mit ihm.
// =====================================================================
const Breit = (() => {
  let rx = 0, ry = 0, meta = false, mehr = 0; const an = () => Probe.an('breit');
  // Nur ein schmales Stück der Kante, in die Breite gezogen: Beim einfachen Spiegeln stand neben Lynn am Bildrand ein Zwilling
  const DEHNUNG = .3;
  // Viele Bilder haben vom Hochrechnen außen drei Spalten, die ein wenig heller sind. Am schwarzen Rand fiel das nicht auf, mitten im Bild wäre es ein Strich. Also liegt der Rand so weit über dem Bild
  const SAUM = 5;
  // Rand: Spiegelbild der Kante, nach außen weicher
  function rand(bild, seite, breite, dunkel, alt, f = 1) {   // alt: diese Fläche neu bemalen (Film); f: Der Verlauf ist schon nach diesem Teil der Breite am Ende (extrabreiter Rand)
    const quer = seite === 'l' || seite === 'r', W = quer ? breite : 1920, H = quer ? 1080 : breite, m = .4, c = alt || document.createElement('canvas'), w = c.width = Math.max(2, Math.round(W * m)), h = c.height = Math.max(2, Math.round(H * m)), x = c.getContext('2d');
    c.className = 'rand'; c.style.cssText = `width:${W}px;height:${H}px;` + (seite === 'l' ? `left:${-W + SAUM}px;top:0` : seite === 'r' ? `left:${1920 - SAUM}px;top:0` : seite === 'o' ? `left:0;top:${-H + SAUM}px` : `left:0;top:${1080 - SAUM}px`);
    const nw = bild.naturalWidth || bild.videoWidth, nh = bild.naturalHeight || bild.videoHeight, zeichne = (z, w, h) => {
      z.save(); z.imageSmoothingQuality = 'high'; if (quer) { z.translate(w, 0); z.scale(-1, 1); const t = nw * W / 1920 * DEHNUNG, e = nw * SAUM / 1920; z.drawImage(bild, seite === 'l' ? e : nw - t - e, 0, t, nh, 0, 0, w, h); } else { z.translate(0, h); z.scale(1, -1); const t = nh * H / 1080 * DEHNUNG, e = nh * SAUM / 1080; z.drawImage(bild, 0, seite === 'o' ? e : nh - t - e, nw, t, 0, 0, w, h); } z.restore();
    };
    zeichne(x, w, h);
    const lauf = (z, w, h, a, b, fa, fb) => { a *= f; b *= f; const g = seite === 'l' ? z.createLinearGradient(w * (1 - a), 0, w * (1 - b), 0) : seite === 'r' ? z.createLinearGradient(w * a, 0, w * b, 0) : seite === 'o' ? z.createLinearGradient(0, h * (1 - a), 0, h * (1 - b)) : z.createLinearGradient(0, h * a, 0, h * b); g.addColorStop(0, fa); g.addColorStop(1, fb); return g; };
    for (const [teil, a, b] of [[6, 0, .2], [20, .1, .5]]) {   // sofort weich, dann stark: Man soll Farbe und Muster sehen, keine gespiegelten Leute
      const k = document.createElement('canvas'); k.width = Math.max(2, Math.round(w / teil)); k.height = Math.max(2, Math.round(h / teil)); zeichne(k.getContext('2d'), k.width, k.height);
      const z = document.createElement('canvas'); z.width = w; z.height = h; const q = z.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(k, 0, 0, w, h); q.globalCompositeOperation = 'destination-in'; q.fillStyle = lauf(q, w, h, a, b, 'rgba(0,0,0,0)', '#000'); q.fillRect(0, 0, w, h); x.drawImage(z, 0, 0);
    }
    x.fillStyle = lauf(x, w, h, .05, 1, 'rgba(0,0,0,0)', 'rgba(0,0,0,.42)'); x.fillRect(0, 0, w, h);
    if (dunkel) for (const bis of [.45, .7]) { x.fillStyle = lauf(x, w, h, 0, bis, 'rgba(0,0,0,0)', '#000'); x.fillRect(0, 0, w, h); }   // Tablet: Reicht ein Kopf bis an die Oberkante, stünde sein Spiegelbild wie ein Hut darauf. Dann geht es dort schnell ins Dunkle.
    return c;
  }
  function saum(ziel, bild, datei) {
    let vor = null; if (bild.parentNode === ziel) { vor = bild.nextSibling; while (vor && vor.nodeType === 1 && vor.matches('video,canvas.tiefe')) vor = vor.nextSibling; }   // über Bild und Tiefenbild, unter allem, was darauf liegt
    try { (rx > 2 ? ['l', 'r'] : mehr ? ['l'] : []).concat(ry > 2 ? ['o', 'u'] : []).forEach(s => { const extra = s === 'l' ? mehr : 0, g = (s === 'l' || s === 'r' ? rx : ry) + 14; const c = rand(bild, s, g + extra, s === 'o' ? (BREIT_KOEPFE[datei] || [1])[0] < .05 : s === 'l' && /N14g3/.test(datei)   /* Lynn geht links aus dem Bild: Ihr Gesicht soll nicht verschmiert weitergehen */, null, extra ? Math.max(g, 110) / (g + extra) : 1); c.className += ' ' + bild.className; if (bild.style.filter) c.style.filter = bild.style.filter; ziel.insertBefore(c, vor); }); } catch (_) { }
  }
  const api = {
    an, get rx() { return rx; }, get ry() { return ry; },
    passe(b, w, h, s) {
      const ja = an(); rx = ja ? Math.max(0, w / s - 1920) / 2 : 0; ry = ja ? Math.max(0, h / s - 1080) / 2 : 0; if (rx < 3) rx = 0; if (ry < 3) ry = 0;
      if (ja && !meta) { meta = true; const m = document.querySelector('meta[name=viewport]'); if (m) m.content += ',viewport-fit=cover'; const l = document.createElement('link'); l.rel = 'apple-touch-icon'; l.href = 'app/icon-192.png'; document.head.appendChild(l); }   // iPhone: ganz ohne Leisten geht nur vom Home-Bildschirm, dort mit diesem Symbol
      b.classList.toggle('breit', !!(rx || ry)); b.style.setProperty('--rx', rx.toFixed(1) + 'px'); b.style.setProperty('--ry', ry.toFixed(1) + 'px');
      const p = document.getElementById('partikel'); if (p) { const pw = Math.round(960 * (1920 + 2 * rx) / 1920), ph = Math.round(540 * (1080 + 2 * ry) / 1080); if (p.width !== pw) p.width = pw; if (p.height !== ph) p.height = ph; }
      document.querySelectorAll('[data-breit]').forEach(el => api.lege(el, el.dataset.breit, true)); document.querySelectorAll('[data-saum]').forEach(el => api.saeume(el, el.dataset.saum));
    },
    // ebene: Bildebene; innen: wohin die Ränder kommen; bild: geladenes Bild
    lege(ebene, datei, neu) {
      if (!an() && !neu) return; ebene.dataset.breit = datei; const innen = ebene.querySelector('.innen .innen') || ebene;
      innen.querySelectorAll('canvas.rand').forEach(x => x.remove());
      const bild = innen.querySelector('img,video'); if (!bild) return;
      if (!(bild.naturalWidth || bild.videoWidth)) { if (bild.tagName === 'IMG' && !bild.dataset.wartet) { bild.dataset.wartet = 1; bild.addEventListener('load', () => { if (ebene.isConnected) api.lege(ebene, datei, true); }, { once: true }); } return; }   // langsames Netz: Bild kommt erst nach dem Einblenden, dann den Rand nachholen (sonst blieb es links und rechts schwarz)
      saum(innen, bild, datei);
    },
    // Das Bild rückt gleich um px nach rechts (daneben.js): links so viel mehr Rand. Geht nicht, wenn oben und unten Platz ist (Tablet), dann sagt es nein
    verschiebbar() { return an() && ry < 3; },
    mehr(px) { if (px === mehr) return; mehr = px; document.querySelectorAll('#welt [data-breit]').forEach(el => api.lege(el, el.dataset.breit, true)); },
    // Film: Der Rand geht mit, zehnmal pro Sekunde. So weich, wie er ist, sieht man die Stufen nicht (26.12.: Beim Weg zur Party blieb er schwarz, weil der Film beim Anlegen noch nicht geladen war)
    film(innen, v) {
      if (!an()) return; const alt = {}, male = () => {
        if (!v.isConnected) return;
        if (v.videoWidth && !document.hidden) try { ['l', 'r', 'o', 'u'].forEach(s => { const b = s === 'l' || s === 'r' ? rx : ry; if (b > 2) { const c = rand(v, s, b + 14, false, alt[s]); if (!alt[s]) { alt[s] = c; innen.appendChild(c); } } else if (alt[s]) { alt[s].remove(); delete alt[s]; } }); } catch (_) { }
        setTimeout(male, v.paused ? 300 : 100);
      };
      if (v.readyState > 1) male(); else v.addEventListener('loadeddata', male, { once: true });
    },
    // Seiten, die ein Bild selbst zeigen (Titelkarte, Bild lädt): kasten ist genau so groß wie das Bild, die Ränder kommen daneben
    async saeume(kasten, datei) {
      kasten.querySelectorAll('.saum').forEach(x => x.remove()); kasten.dataset.saum = datei || ''; if (!datei || !an() || !(rx || ry)) return;
      const s = document.createElement('div'), b = new Image(); s.className = 'saum'; kasten.appendChild(s); b.src = datei; try { await b.decode(); } catch (_) { return; } if (s.isConnected) saum(s, b, datei);
    },
  };
  return api;
})();
