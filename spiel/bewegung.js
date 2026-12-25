// =====================================================================
//  BEWEGUNG (Probe, 24.12.): drei Bewegungen in der Oberfläche, jede mit eigenem Schalter.
//  uhrwerk   Kapitelkarte: Die Uhr rollt vom letzten Zeitpunkt zum neuen, „Noch … Stunden“ läuft mit, darunter schrumpft das Wochenende bis zur Prüfung.
//  zerfall   Entscheidungen: Was man nicht nimmt, zerfällt in Buchstaben.
//  textspiel Text: GROSSES wird laut, laaange Wörter schwingen, Gedanken tauchen auf statt getippt zu werden. Der Satz springt beim Tippen nicht mehr in die nächste Zeile.
//  Alles aus bei „weniger Bewegung“ im System.
// =====================================================================
const Bewegung = (() => {
  const RUHIG = matchMedia('(prefers-reduced-motion:reduce)').matches, an = k => !RUHIG && Probe.an(k);
  const zufall = (a, b) => a + Math.random() * (b - a);

  // ---------------- Kapitelkarte ----------------
  const ANFANG = 20 * 60 + 4, PRUEFUNG = 3 * 1440 + 540, ZIFFERN = '01234567890', TAGNAME = ['Freitag', 'Samstag', 'Sonntag', 'Montag'];
  const rest = t => { const m = PRUEFUNG - t; return m < 60 ? `Noch ${Math.max(0, Math.round(m))} Minuten` : `Noch ${Math.floor(m / 60)} Stunden`; };
  function stellen(spalten, t) {   // Zählwerk: die nächste Stelle nimmt die letzte Minute mit
    t = ((t % 1440) + 1440) % 1440; const e = t % 10, z = Math.floor(t % 60 / 10), std = Math.floor(t / 60), mit = Math.max(0, e - 9), mz = z === 5 ? mit : 0, ns = (std + 1) % 24, misch = (a, b, f) => a + (b - a) * f;
    [misch(Math.floor(std / 10), Math.floor(ns / 10), mz), misch(std % 10, std % 10 === 9 ? 10 : ns % 10, mz), z === 5 ? misch(5, 6, mit) : z + mit, e].forEach((p, i) => { spalten[i].style.transform = `translateY(${-p}em)`; });
  }
  function leiste(karte) {
    let l = karte.querySelector('.k-leiste'); if (l) return l; l = document.createElement('div'); l.className = 'k-leiste'; const ort = t => (t - ANFANG) / (PRUEFUNG - ANFANG) * 100;
    l.innerHTML = '<div class="kl-bahn"></div><div class="kl-weg"></div><div class="kl-punkt"></div>' + [0, 1, 2].map(d => `<i style="left:${ort((d + 1) * 1440)}%"></i>`).join('') + [['Fr', ANFANG, 1440], ['Sa', 1440, 2880], ['So', 2880, 4320], ['Mo', 4320, PRUEFUNG]].map(([n, a, b]) => `<span style="left:${ort((a + b) / 2)}%">${n}</span>`).join('');
    karte.querySelector('.k-inhalt').appendChild(l); l.ort = ort; return l;
  }
  const uhrwerk = {
    an: () => an('uhrwerk'),
    // vor dem Einblenden: alles steht auf dem alten Zeitpunkt
    stelle(karte, uhr, noch, von, zielTag) {
      const tag = karte.querySelector('.k-tag'), voll = tag.textContent; karte.tagText = t => { const d = Math.floor(t / 1440), n = d === zielTag ? voll : TAGNAME[d]; if (tag.textContent !== n) tag.textContent = n; }; karte.tagText(von);
      uhr.innerHTML = [0, 1, 2, 3].map(i => `${i === 2 ? '<b>:</b>' : ''}<span class="kw"><i>${(i === 2 ? '01234560' : ZIFFERN).split('').map(z => `<u>${z}</u>`).join('')}</i></span>`).join('');
      stellen(uhr.querySelectorAll('.kw > i'), von); noch.textContent = rest(von); const l = leiste(karte), p = Math.max(0, Math.min(100, l.ort(von))); l.style.setProperty('--weg', p + '%'); l.style.setProperty('--alt', p + '%'); l.hidden = false;
    },
    // rollt; ticke() bei jeder vollen Stunde, lebt() = false bricht ab
    rolle(karte, uhr, noch, von, nach, ticke, lebt) {
      const spalten = uhr.querySelectorAll('.kw > i'), l = leiste(karte), dauer = Math.min(2700, 900 + (nach - von) * 2.6), t0 = performance.now(); let std = Math.floor(von / 60), letzterTick = 0;
      return new Promise(fertig => {
        const schritt = () => {
          if (!lebt()) return fertig(); const x = Math.min(1, (performance.now() - t0) / dauer), w = x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, t = von + (nach - von) * w;
          stellen(spalten, x === 1 ? nach : t); karte.tagText(x === 1 ? nach : t); l.style.setProperty('--weg', Math.max(0, l.ort(t)) + '%'); const r = rest(t); if (noch.textContent !== r) noch.textContent = r;
          const s = Math.floor(t / 60); if (s !== std) { std = s; if (performance.now() - letzterTick > 85) { letzterTick = performance.now(); ticke(); } }
          if (x < 1) requestAnimationFrame(schritt); else { noch.classList.remove('tick'); void noch.offsetWidth; noch.classList.add('tick'); fertig(); }
        }; requestAnimationFrame(schritt);
      });
    },
    weg(karte) { const l = karte.querySelector('.k-leiste'); if (l) l.hidden = true; },
  };

  // Vor der allerersten Karte läuft nur der Song. Eine Kopie des Kartentexts liegt genau über dem echten, davon ist nur der Doppelpunkt der Uhr zu sehen.
  const doppelpunkt = {
    an(karte) {
      this.weg(karte); if (!an('doppelpunkt')) return;
      const d = karte.querySelector('.k-inhalt').cloneNode(true); d.classList.add('k-dp'); d.setAttribute('aria-hidden', 'true');
      const p = [...d.querySelectorAll('.k-uhr > *')].find(e => e.textContent === ':'); if (!p) return; p.className = 'dp'; p.style.animationDelay = ''; karte.appendChild(d);
    },
    weg(karte) { karte.querySelectorAll('.k-dp').forEach(e => e.remove()); },
  };

  // ---------------- Entscheidungen ----------------
  function zerfall(knoepfe, gewaehlt, immer) {
    if (RUHIG || !immer && (!Probe.an('zerfall') || knoepfe.length < 2)) return; const buehne = document.getElementById('buehne'), br = buehne.getBoundingClientRect(), m = br.width / 1920; if (!m) return;
    const geist = document.createElement('div'); geist.id = 'wahlgeist'; geist.setAttribute('aria-hidden', 'true'); let zeichen = 0; knoepfe.forEach(b => { if (b !== gewaehlt) zeichen += b.textContent.length; });
    knoepfe.forEach(b => {
      const r = b.getBoundingClientRect(), s = getComputedStyle(b), d = document.createElement('div'), genommen = b === gewaehlt;
      d.className = genommen ? 'wg-ja' : 'wg-nein';
      d.style.cssText = `left:${(r.left - br.left) / m}px;top:${(r.top - br.top) / m}px;width:${r.width / m}px;height:${r.height / m}px;font:${s.font};font-stretch:${s.fontStretch};color:${s.color};border-radius:${s.borderRadius};letter-spacing:${s.letterSpacing};padding:0 ${s.paddingRight} 0 ${s.paddingLeft};text-align:${s.textAlign}`;
      const kasten = document.createElement('div'); kasten.className = 'wg-kasten'; kasten.style.cssText = `background:${s.background};border:${s.border};border-radius:${s.borderRadius}`; d.appendChild(kasten);
      const satz = document.createElement('div'); d.appendChild(satz);
      if (genommen) satz.textContent = b.textContent;
      else b.textContent.split(/(\s+)/).forEach(w => {
        if (/^\s*$/.test(w)) { satz.append(' '); return; } const e = document.createElement('span'); e.className = 'wg-wort'; satz.appendChild(e);
        (zeichen > 110 ? [w] : [...w]).forEach(z => { const i = document.createElement('i'); i.textContent = z; e.appendChild(i); });
      });
      if (!genommen) d.style.opacity = s.opacity;
      geist.appendChild(d);
      if (genommen) { d.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.035)', opacity: 1, offset: .3 }, { transform: 'scale(1.05)', opacity: 0 }], { duration: 620, easing: 'ease-out', fill: 'forwards' }); return; }
      kasten.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-out', fill: 'forwards' });
      satz.querySelectorAll('i').forEach(i => i.animate([{ transform: 'none', opacity: 1, color: '#fff' }, { transform: `translate(${zufall(-10, 10)}px,${zufall(2, 14)}px) rotate(${zufall(-12, 12)}deg)`, opacity: .9, color: '#8f9bb8', offset: .3 }, { transform: `translate(${zufall(-70, 70)}px,${zufall(90, 230)}px) rotate(${zufall(-80, 80)}deg)`, opacity: 0, color: '#5d6883' }], { duration: zufall(900, 1500), delay: zufall(60, 380), easing: 'cubic-bezier(.4,0,.9,.6)', fill: 'both' }));
    });
    document.querySelectorAll('#wahlgeist').forEach(x => x.remove()); buehne.appendChild(geist); setTimeout(() => geist.remove(), 2000);
  }

  // ---------------- Text ----------------
  // Der ganze Satz liegt sofort unsichtbar an seinem Platz, sichtbar wird er Zeichen für Zeichen
  const LEISE = /^(BGB|StGB|ZPO|WG|DJ|USB|OK|AT|BT|PDF|KSH|LKW|TV|FOMO|II+|IV)$/;
  function satz(el, voll, gedanke) {
    if (!an('textspiel')) return null; el.textContent = ''; const huelle = document.createElement('span'); huelle.className = 'ts'; const z = [];
    voll.split(/(\s+)/).forEach(w => {
      if (/^\s+$/.test(w)) { const n = document.createElement('i'); n.textContent = w; huelle.appendChild(n); [...w].forEach((_, i) => z.push(i ? null : { e: n })); return; } if (!w) return;
      const kern = w.replace(/[^\p{L}]/gu, ''), laut = kern.length > 2 && kern === kern.toUpperCase() && kern !== kern.toLowerCase() && !LEISE.test(kern), lang = /(\p{L})\1\1/iu.test(kern);
      const e = document.createElement('span'); e.className = 'ts-w' + (laut ? ' ts-laut' : '') + (lang ? ' ts-lang' : ''); huelle.appendChild(e); const zeichen = [...w];
      zeichen.forEach((c, i) => { const n = document.createElement('i'); n.textContent = c; if (lang) n.style.setProperty('--i', i); e.appendChild(n); z.push({ e: n, wort: i === zeichen.length - 1 ? e : null }); });
    });
    if (gedanke) huelle.classList.add('ts-denk'); el.appendChild(huelle); let da = 0;
    return { zeige(n) { for (; da < n && da < z.length; da++) { const x = z[da]; if (!x) continue; x.e.classList.add('da'); if (x.wort) x.wort.classList.add('fertig'); } }, alles() { huelle.classList.add('ts-alle'); this.zeige(z.length); } };
  }
  return { uhrwerk, doppelpunkt, zerfall, satz };
})();
