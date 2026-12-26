// =====================================================================
//  NACHBILD (Probe nachbild): Wer im Dunkeln vom Handy wegschaut, sieht es noch. Legt er es nachts im Bett weg, bleibt das Display auf der Netzhaut:
//  erst grünlich, dann violett, es springt mit dem Blick mit und verblasst. Auch unter geschlossenen Lidern.
//  Handy.zu ruft knips auf, bevor das Display ausgeht. Nur in Bildern ohne Licht (DUNKEL). Klein gerechnet (1/5), dadurch weich ohne Filter.
// =====================================================================
const Nachbild = (() => {
  const DUNKEL = { N02D: 1 }, Q = 1 / 5, ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches; let el = null, code = '', ab = 0, nr = 0, aus = 0;
  const an = () => Probe.an('nachbild');
  // Was gerade hell auf dem Display steht: Schrift, Blasen, Bilder
  function male(x, handy) {
    const r = handy.getBoundingClientRect(), m = 570 / (r.width || 1), kasten = [], W = 570, H = 1052; let n = 0;
    const lage = e => { const b = e.getBoundingClientRect(); return [(b.left - r.left) * m, (b.top - r.top) * m, b.width * m, b.height * m]; }, hell = c => { const z = (c.match(/[\d.]+/g) || []).map(Number); return z.length < 3 ? 0 : (z[0] * .3 + z[1] * .59 + z[2] * .11) / 255 * (z[3] === undefined ? 1 : z[3]); };
    x.fillStyle = 'rgba(190,255,215,.045)'; for (const i of [4, 12, 21, 31, 43, 58, 76]) { x.beginPath(); x.roundRect ? x.roundRect(i, i, W - 2 * i, H - 2 * i, 64) : x.rect(i, i, W - 2 * i, H - 2 * i); x.fill(); }   // das ganze Display schimmert, am Rand läuft es aus
    const zeichne = e => {   // ein Teil und alles darin; Unsichtbares mitsamt Inhalt weglassen
      const s = getComputedStyle(e); if (n > 90 || s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .3) return;
      const [l, t, b, h] = lage(e); if (t > H || t + h < 0 && h > 0) return;
      if (e.tagName === 'IMG' || e.tagName === 'VIDEO') {
        const bw = e.naturalWidth || e.videoWidth, bh = e.naturalHeight || e.videoHeight; if (!bw || b < 4 || h < 4) return; const f = s.objectFit === 'cover' ? Math.max(b / bw, h / bh) : Math.min(b / bw, h / bh);
        x.save(); x.beginPath(); x.rect(l, t, b, h); x.clip(); try { x.drawImage(e, l + (b - bw * f) / 2, t + (h - bh * f) / 2, bw * f, bh * f); n++; } catch (k) {} x.restore(); return;
      }
      const g = hell(s.backgroundColor); if (g > .16 && b > 4 && h > 4 && b * h < W * H * .8) { x.fillStyle = `rgba(215,255,228,${Math.min(.85, g).toFixed(2)})`; const q = Math.min(28, h / 2, b / 2); x.beginPath(); x.roundRect ? x.roundRect(l, t, b, h, q) : x.rect(l, t, b, h); x.fill(); n++; }
      const text = [...e.childNodes].filter(k => k.nodeType === 3).map(k => k.data).join(' ').trim(), hs = text ? hell(s.color) : 0;
      if (hs > .3) { const px = parseFloat(s.fontSize), mitte = s.textAlign === 'center'; x.fillStyle = `rgba(235,255,240,${hs.toFixed(2)})`; x.font = `${s.fontWeight} ${px}px ${s.fontFamily}`; x.textBaseline = 'middle'; x.textAlign = mitte ? 'center' : 'left'; x.fillText(text.slice(0, 40), mitte ? l + b / 2 : l, t + Math.min(h / 2, px), b + 4); n++; }
      [...e.children].forEach(zeichne);
    };
    x.save(); x.beginPath(); x.rect(22, 22, W - 44, H - 44); x.clip(); zeichne(handy.querySelector(`[data-app="${Handy.app}"]`) || handy);
    x.restore(); return n;
  }
  // Nur das Helle bleibt hängen: die Helligkeit wird zur Deckkraft. Einmal für das ganze kleine Bild, einzeln je Foto dauerte es zu lange
  function hellesNur(c, x) {
    try { const d = x.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 0; i < p.length; i += 4) if (p[i + 3]) p[i + 3] *= 1.35 * (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) / 255; x.putImageData(d, 0, 0); } catch (f) {}   // vom Datenträger geöffnet: dann bleibt es, wie es ist
  }
  function weg() { nr++; if (el) el.remove(); el = null; aus = 0; }
  return {
    an, lege(innen, c) { code = c; if (el && !DUNKEL[c] && !aus) aus = Spiel.spielZeit(); }, weg,   // N50 (26.12.): Im Hellen gibt es kein Nachbild. Bisher lag es am Montagmorgen vier Sekunden über der Küche

    neu() { code = ''; weg(); },   // Neustart: Das Handy geht erst danach zu, sonst hinge sein Bild über der nächsten Szene
    auf() { ab = Spiel.spielZeit(); weg(); },   // Handy geht auf
    knips() {
      const h = document.getElementById('handy'); if (!an() || !DUNKEL[code] || !h.classList.contains('an') || h.classList.contains('weg') || Spiel.spielZeit() - ab < 1100) return;   // erst wer hinschaut, dem brennt es sich ein
      weg(); const c = document.createElement('canvas'); c.width = 570 * Q; c.height = 1052 * Q; const x = c.getContext('2d'); x.scale(Q, Q); if (!male(x, h)) return; hellesNur(c, x);
      const faerben = f => { const k = document.createElement('canvas'); k.width = c.width; k.height = c.height; const y = k.getContext('2d'); y.drawImage(c, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = f; y.fillRect(0, 0, k.width, k.height); return k; };
      el = document.createElement('div'); el.id = 'nachbild'; el.append(faerben('#b9ffd2'), faerben('#8f5cff')); const mein = el, ich = nr, l = document.getElementById('lider'); l.parentNode.insertBefore(el, l.nextSibling);
      const start = Spiel.spielZeit(), D = 7.5, blicke = [[.8, 70, 26], [1.9, -120, 58], [3.2, 46, 14], [4.7, -64, 70]]; let ort = [0, 0];
      (function bild() {   // Das Auge springt, das Nachbild springt mit
        if (ich !== nr || mein !== el) return; const t = (Spiel.spielZeit() - start) / 1000, rest = aus ? 1 - (Spiel.spielZeit() - aus) / 400 : 1; if (t > D || rest <= 0) { weg(); return; } requestAnimationFrame(bild);
        const z = ruhig ? [0, 0] : (blicke.filter(b => t > b[0]).pop() || [0, 0, 0]).slice(-2); ort = [ort[0] + (z[0] - ort[0]) * .3, ort[1] + (z[1] - ort[1]) * .3];
        const k = rest * Math.min(1, t / .25) * Math.pow(1 - t / D, 1.35), g = Math.max(0, 1 - t / 1.8), puls = .88 + .12 * Math.sin(t * 5);
        mein.style.transform = `translate(${ort[0].toFixed(1)}px,${(ort[1] + t * 5).toFixed(1)}px)`; mein.children[0].style.opacity = (.85 * g * k).toFixed(3); mein.children[1].style.opacity = (.95 * (1 - g) * k * puls).toFixed(3);
      })();
    },
  };
})();
