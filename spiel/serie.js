// =====================================================================
//  SERIE (Probe): „Sechzig Tage in Folge.“ – das Spiel, von dem Jonas am Donnerstag schreibt („bist du immer noch jede nacht in dem game drin“), meldet sich
//  am Sonntagabend: Die Serie reißt um Mitternacht. Wer sich einloggt, bekommt die Truhe von Tag 61. Texte sind ein Entwurf, das Spiel „Nebelreich“ ist erfunden.
//  phone.js baut HTML ein und ruft zeige()/auf(); engine.js: @handy bonus, @handy bonusauf.
// =====================================================================
const Serie = (() => {
  const FLAMME = '<svg viewBox="0 0 48 60"><path d="M25 2c3 11-9 15-12 26-2 6 1 11 4 13-1-6 2-10 6-13 0 8 9 9 8 17 5-3 7-8 6-14 5 5 7 10 6 16-2 8-9 12-18 12C12 59 4 52 4 41 4 24 21 20 25 2z" fill="#ff9f3f"/><path d="M24 58c-7 0-11-5-11-10 0-6 6-8 8-14 5 4 5 8 9 10 3 2 5 4 4 7-1 5-5 7-10 7z" fill="#ffe08a"/></svg>';
  const TRUHE = '<svg viewBox="0 0 120 100" class="se-truhe"><g class="se-deckel"><path d="M12 44c0-22 14-34 48-34s48 12 48 34z" fill="#a4622c"/><path d="M12 44c0-22 14-34 48-34s48 12 48 34" fill="none" stroke="#ffd06b" stroke-width="6"/></g><rect x="10" y="44" width="100" height="48" rx="7" fill="#7f4720"/><path d="M10 47h100M28 44v48M92 44v48" stroke="#ffd06b" stroke-width="6" fill="none"/><rect x="50" y="38" width="20" height="24" rx="5" fill="#ffd06b"/><circle cx="60" cy="50" r="4" fill="#5a3010"/></svg>';
  let uhr = null, ende = 0;
  const zwei = n => String(n).padStart(2, '0'), rest = () => { const s = Math.max(0, Math.round((ende - Date.now()) / 1000)); return `${zwei(Math.floor(s / 3600))}:${zwei(Math.floor(s / 60) % 60)}:${zwei(s % 60)}`; };
  const takt = el => { const z = el.querySelector('.se-zeit b'); if (z) z.textContent = rest(); };
  return {
    ICON: ['#35246b', '<svg viewBox="0 0 24 24"><path d="M12 3.2c1.2 4.2-4 5.6-4.6 10-.4 3.4 2 6.6 5 6.9 3.4.2 5.9-2.4 5.6-5.8-.2-2.3-1.6-3.6-2.2-5.1-.7 1.1-1 1.7-1.1 2.9-1.4-2-1.2-6.4-2.7-8.9z" fill="#ffb35c"/></svg>'],
    html: `<div class="app" data-app="bonus"><div class="se-nebel"></div><div class="se-oben"><b>NEBELREICH</b><span class="se-muenzen"><i></i><em>4.260</em></span></div>
      <div class="se-serie">${FLAMME}<b>60</b><span>Tage in Folge</span></div><div class="se-reihe">${[56, 57, 58, 59, 60].map(t => `<span class="se-tag da"><small>${t}</small>✓</span>`).join('')}</div>
      <div class="se-heute"><small>Tag 61</small>${TRUHE}<div class="se-funken">${Array.from({ length: 14 }, (_, i) => `<i style="--w:${(i * 137) % 360}deg;--v:${i * 28}ms"></i>`).join('')}</div><strong>+50</strong></div>
      <div class="se-knopf">Einsammeln</div><div class="se-zeit"><span>Deine Serie endet in</span> <b></b></div></div>`,
    zeige(el, minuten) {
      const a = el.querySelector('[data-app=bonus]'); a.classList.remove('offen'); a.querySelector('.se-serie b').textContent = '60'; a.querySelector('.se-muenzen em').textContent = '4.260'; a.querySelector('.se-knopf').textContent = 'Einsammeln'; a.querySelector('.se-zeit span').textContent = 'Deine Serie endet in';
      ende = Date.now() + minuten * 60000 - 17000; clearInterval(uhr); uhr = setInterval(() => takt(a), 1000); takt(a);
    },
    async auf(el, warte) {
      const a = el.querySelector('[data-app=bonus]'), m = a.querySelector('.se-muenzen em'); a.classList.add('gedrueckt'); await warte(160); a.classList.remove('gedrueckt'); a.classList.add('offen'); Ton.spiele('abzeichen', { vol: .45, rate: 1.25 }); await warte(650);
      a.querySelector('.se-serie b').textContent = '61'; for (let i = 1; i <= 10; i++) { m.textContent = '4.' + (260 + i * 5); await warte(55); }
      a.querySelector('.se-knopf').textContent = 'Eingesammelt'; a.querySelector('.se-zeit span').textContent = 'Nächste Belohnung in'; await warte(900);
    },
    zu() { clearInterval(uhr); uhr = null; },
  };
})();
