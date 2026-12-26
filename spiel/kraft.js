// =====================================================================
//  KRAFT (Probe): „Weglegen kostet Kraft.“ – @handy wehrt vor @handy zu: Man zieht das Handy selbst nach unten aus dem Bild, und es zieht zurück wie ein
//  Gummiband. Je mehr Handy-Punkte der Abend gebracht hat, desto fester. @handy wehrt zurueck: Es ist fast weg und rutscht wieder hoch (Sonntagnacht im Feed).
//  Tippen statt Ziehen ruckt daran, der zweite Tipp legt es weg. Wer nichts tut, dem rutscht es nach fünf Sekunden von allein weg, spätestens nach neun.
// =====================================================================
const Kraft = (() => {
  const RAUS = 250, RUHE = 5200, id = s => document.getElementById(s);   // RAUS: so weit (Bühnen-Pixel) muss das Handy nachgeben, dann lässt es los
  let an = false, el = null, hin = null, fertig = null, zurueck = false, halt = .8, druck = null, y = 0, rucke = 0, takt = 0, stille = 0, gesamt = 0, versuche = 0, stufe = 0, gekonnt = false, lauf = 0;
  const pause = ms => new Promise(r => setTimeout(r, ms)), brumm = ms => { if (navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { /* nicht erlaubt */ } };
  function setze(n, ms = 0, kurve = 'cubic-bezier(.2,1.5,.4,1)') {
    y = n; el.style.transition = ms ? `translate ${ms}ms ${kurve},rotate ${ms}ms ${kurve}` : 'none';
    el.style.translate = `${(n * .06).toFixed(1)}px ${n.toFixed(1)}px`; el.style.rotate = `${(n * .011).toFixed(2)}deg`; id('buehne').style.setProperty('--zug', Math.max(0, Math.min(1, n / RAUS)).toFixed(2));
  }
  function raeumeAuf() { an = false; druck = null; clearInterval(takt); if (hin) hin.classList.remove('an'); id('buehne').classList.remove('kraft'); id('buehne').style.removeProperty('--zug'); if (el) el.style.transition = el.style.translate = el.style.rotate = ''; }
  function schluss() { lauf++; raeumeAuf(); if (fertig) { const f = fertig; fertig = null; f(); } }
  async function gibtNach() {   // weit genug gezogen: es lässt los
    if (!an) return; an = false; druck = null; gekonnt = true; clearInterval(takt); hin.classList.remove('an'); const l = lauf; brumm(18);
    if (zurueck) {
      setze(840, 280, 'cubic-bezier(.3,.6,.5,1)'); await pause(950); if (l !== lauf) return;
      Ton.spiele('whoosh_kurz', { vol: .16, rate: .8 }); setze(0, 520); brumm([12, 60, 12]); for (let i = 0; i < 14; i++) { await pause(26); if (l !== lauf) return; Handy.feedZiehen(-26); } await pause(220);
    } else {
      setze(1300, 300, 'cubic-bezier(.5,0,.9,.6)'); await pause(300); if (l !== lauf) return; Handy.zu(); await pause(460);
    }
    if (l === lauf) schluss();
  }
  async function ruck() { if (!an) return; stille = 0; rucke++; if (rucke > 1) return gibtNach(); setze(80, 110, 'ease-out'); brumm(8); const l = lauf; await pause(130); if (an && l === lauf && !druck) setze(0, 420); }
  const mass = () => 1080 / (id('buehne').getBoundingClientRect().height || 1080);
  addEventListener('pointerdown', e => {
    if (!an || Spiel.steht || Rahmen.sichtbar || !e.target.closest('#buehne') || e.target.closest('button,input,select,a')) return;
    e.preventDefault(); e.stopPropagation(); druck = { id: e.pointerId, y0: e.clientY, weit: 0 }; stille = stufe = 0;
  }, true);
  addEventListener('pointermove', e => {
    if (!druck || e.pointerId !== druck.id) return; e.preventDefault(); e.stopPropagation(); if (!an) return; const d = (e.clientY - druck.y0) * mass(); druck.weit = Math.max(druck.weit, Math.abs(d));
    setze(d > 0 ? d * halt : d * .12); const s = Math.floor(y / 62); if (s > stufe) brumm(5); stufe = s; if (y > 30) hin.classList.remove('an'); if (y >= RAUS) gibtNach();
  }, true);
  const lass = e => { if (!druck || e.pointerId !== druck.id) return; e.stopPropagation(); const w = druck.weit; druck = null; stille = 0; if (!an) return; if (w < 14 && e.type === 'pointerup') ruck(); else if (++versuche >= 3) gibtNach(); else { if (y > 90) brumm([8, 40, 8]); setze(0, 460); } };   // N47: beim dritten Versuch gibt es nach, egal wie weit
  addEventListener('pointerup', lass, true); addEventListener('pointercancel', lass, true);
  return {
    weg() { if (an || fertig) schluss(); },
    tipp() { if (!an) return !!fertig; ruck(); return true; },   // Leertaste
    // wieder: rutscht zurück · punkte: Handy-Punkte bisher
    los(wieder, punkte) {
      el = id('handy'); if (!hin) { hin = document.createElement('div'); hin.id = 'krafthin'; hin.innerHTML = '<i></i><i></i><i></i><span>Runterziehen</span>'; el.after(hin); }
      schluss(); an = true; zurueck = wieder; halt = .82 - .3 * Math.min(1, punkte / 14); rucke = stille = gesamt = versuche = stufe = 0; id('buehne').classList.add('kraft'); setze(0);
      const zeigen = gekonnt ? 1900 : 450; let t = 0;
      takt = setInterval(() => { if (Spiel.steht || Rahmen.sichtbar || druck) return; t += 100; stille += 100; gesamt += 100; if (t >= zeigen && !rucke && y < 30) hin.classList.add('an'); if (stille >= RUHE || gesamt >= 9000) gibtNach(); }, 100);
      return new Promise(r => { fertig = r; });
    },
  };
})();
