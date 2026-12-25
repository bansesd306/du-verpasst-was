// =====================================================================
//  ENDLOS (Probe endlos): „Es hört nicht auf.“ – @endlos nach „Weiterscrollen.“ Der Feed gehört dem Spieler: Jeder Wisch (oder Tipp, Mausrad, Leertaste) ist ein Beitrag
//  und kostet ein bis drei Minuten. Nach ein paar steht rechts „Handy weglegen.“, und nur damit geht die Geschichte weiter. Mittendrin kommt der Haken
//  „Du bist auf dem neuesten Stand“, wie in der echten App, und darunter geht es einfach weiter: „Vorgeschlagene Beiträge“.
// =====================================================================
const Endlos = (() => {
  const KNOPF_AB = 3, HAKEN = 13, SCHLUSS = 40, WART = 6000, id = s => document.getElementById(s), ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const SAGT = { 5: 'Noch einer.', 9: 'Der letzte.', 14: '… Oh. Geht weiter.', 20: 'Der letzte. Wirklich.', 29: 'Warum bin ich eigentlich noch wach?' }; SAGT[HAKEN] = 'Fertig.';
  let an = false, api = null, fertig = null, hin = null, takt = 0, n = 0, rolle = null, halte = [], druck = null, still = 0, sperre = 0, rad = 0;
  const mass = () => { const h = id('handy'); return h.getBoundingClientRect().height / (h.offsetHeight || 1) || 1; };
  const lage = i => -halte[Math.min(i, halte.length - 1)].offsetTop;
  function fahre(y, ms) { rolle.style.transition = ms && !ruhig ? `transform ${ms}ms cubic-bezier(.16,.84,.3,1)` : 'none'; rolle.style.transform = `translateY(${y.toFixed(1)}px)`; }
  function baue() {   // Haltepunkte: Beitrag für Beitrag, dann der Haken, danach nur noch Fremde
    const alle = [...rolle.querySelectorAll('.ig-post')], d = document.createElement('div'), v = document.createElement('div'); d.className = 'ig-stand'; v.className = 'ig-vor';
    d.innerHTML = '<svg viewBox="0 0 96 96"><defs><linearGradient id="igst" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#f9a33f"/><stop offset=".5" stop-color="#e8406f"/><stop offset="1" stop-color="#9b3fd0"/></linearGradient></defs><circle cx="48" cy="48" r="43"/><path d="M30 49l13 13 24-27"/></svg><b>Du bist auf dem neuesten Stand</b><span>Du hast alle neuen Beiträge der letzten 3 Tage gesehen.</span>';
    d.style.minHeight = rolle.parentNode.clientHeight + 'px'; v.textContent = 'Vorgeschlagene Beiträge'; const danach = alle.slice(HAKEN); if (!danach.length) { halte = alle; return; }
    danach.forEach(p => { if (p.querySelector('.grau')) p.remove(); }); const erster = danach.find(p => p.isConnected); erster.before(d, v); halte = [...alle.slice(0, HAKEN), d, v, ...danach.filter(p => p.isConnected && p !== erster)];
  }
  function weiter() {
    const j = performance.now(); if (j < sperre || n >= SCHLUSS) return; sperre = j + 230; still = 0; n++; fahre(lage(n), 460); hin.classList.remove('an'); Ton.spiele('tipp', { vol: .16, rate: .62 }); if (navigator.vibrate) try { navigator.vibrate(4); } catch (e) { /* nicht erlaubt */ }
    if (n !== HAKEN) api.minuten([1, 2, 2, 1, 3, 2, 1, 2][n % 8]); if (SAGT[n]) api.sag(SAGT[n]); if (n === KNOPF_AB) api.knopf(schluss);
    if (n >= SCHLUSS) { api.sag('Mir fallen die Augen zu.'); const f = fertig; Spiel.spielWarte(2600).then(() => { if (an && f === fertig) schluss(); }); }
  }
  function schluss() { if (!an) return; an = false; druck = null; clearInterval(takt); hin.classList.remove('an'); id('buehne').classList.remove('endlos'); const f = fertig; fertig = null; if (f) f(n); }
  const frei = e => an && !Spiel.steht && !Rahmen.sichtbar && e.target.closest('#buehne') && !e.target.closest('button,input,select,a');
  addEventListener('pointerdown', e => { if (!frei(e)) return; e.preventDefault(); e.stopPropagation(); druck = { id: e.pointerId, y0: e.clientY, d: 0, t: performance.now() }; still = 0; }, true);
  addEventListener('pointermove', e => { if (!druck || e.pointerId !== druck.id || !an) return; e.preventDefault(); e.stopPropagation(); druck.d = (e.clientY - druck.y0) / mass(); fahre(lage(n) + (druck.d > 0 ? druck.d * .3 : druck.d), 0); }, true);
  const lass = e => { if (!druck || e.pointerId !== druck.id) return; e.stopPropagation(); const d = druck.d; druck = null; if (!an) return; if (Math.abs(d) < 8 && e.type === 'pointerup' || d < -46) { sperre = 0; weiter(); } else fahre(lage(n), 300); };
  addEventListener('pointerup', lass, true); addEventListener('pointercancel', lass, true);
  addEventListener('wheel', e => { if (!frei(e)) return; e.preventDefault(); e.stopPropagation(); const j = performance.now(); if (e.deltaY < 12 || j < rad) return; rad = j + 420; weiter(); }, { passive: false, capture: true });
  return {
    weg() { if (!an) return; fertig = null; schluss(); },
    tipp() { if (!an) return false; weiter(); return true; },   // Leertaste
    get an() { return an; }, get zahl() { return n; },
    // a: { minuten(n), sag(text), knopf(fertig) } · gibt die Zahl der Beiträge zurück
    los(a) {
      this.weg(); api = a; n = still = 0; rolle = document.querySelector('#handy .f-rolle'); baue(); an = true; fahre(0, 0); id('buehne').classList.add('endlos');
      if (!hin) { hin = document.createElement('div'); hin.id = 'endloshin'; hin.innerHTML = '<i></i><i></i><i></i><span>Weiterwischen</span>'; id('handy').after(hin); }
      // wer nichts tut, sieht erst den Hinweis, dann rutscht es von allein weiter, bis man weglegen kann
      takt = setInterval(() => { if (Spiel.steht || Rahmen.sichtbar || druck) return; still += 100; if (still >= (n ? 3200 : 900) && n < KNOPF_AB) hin.classList.add('an'); if (still >= WART && n < KNOPF_AB) weiter(); }, 100);
      return new Promise(r => { fertig = r; });
    },
  };
})();
