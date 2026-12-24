// =====================================================================
//  SELBST (Probe): „Du tippst selbst.“ – @handy selbst vor @tippe oder @entwurf: jeder Tipp irgendwohin setzt die nächsten Buchstaben,
//  die nächste Taste leuchtet. Beim Entwurf leuchtet am Ende „Senden“: Man drückt, und es wird trotzdem gelöscht, auch das Tipp für Tipp.
//  Wer nichts tut, dem schreibt es sich nach fünf Sekunden langsam von allein. phone.js gibt sein Handwerkszeug (W) herein.
// =====================================================================
const Selbst = (() => {
  const LANG = 5200, HINWEIS = 1900;
  let bereit = false, laeuft = false, tipps = 0, gekonnt = false, hin = null;
  const reihe = t => Array.from(t);
  function hinweis(W, text) {
    if (!text) { if (hin) hin.classList.remove('an'); return; }
    if (!hin) { hin = document.createElement('div'); hin.className = 'selbst-hin'; W.chat.appendChild(hin); void hin.offsetWidth; }
    if (hin.textContent !== text) hin.textContent = text; hin.classList.add('an');
  }
  function leuchte(W, z) {   // die Taste, die als nächste drankommt
    W.tast.querySelectorAll('.dran').forEach(e => e.classList.remove('dran')); W.mic.classList.remove('dran'); if (!z) return;
    if (z === 'senden') { W.mic.classList.add('dran'); return; }
    const k = z.toLowerCase(), e = W.tast.querySelector(`[data-k="${CSS.escape(k)}"]`); if (e) e.classList.add('dran');
  }
  // wartet auf einen Tipp; true = getippt, false = Zeit um. schreib = Text des Hinweises, wenn jemand zögert
  async function aufTipp(W, ms, schreib) {
    let t = 0; while (!tipps && t < ms) { await W.warte(45); t += 45; if (schreib && !gekonnt && t > (schreib.sofort ? 300 : HINWEIS)) hinweis(W, schreib.t); }
    if (!tipps) return false; tipps = 0; if (navigator.vibrate) try { navigator.vibrate(7); } catch (e) { /* nicht erlaubt */ } return true;
  }
  const anfang = W => { bereit = false; laeuft = true; tipps = 0; W.tastatur(true); W.chat.classList.add('selbst'); };
  function aus(W) { laeuft = false; tipps = 0; hinweis(W, ''); leuchte(W, ''); W.chat.classList.remove('selbst'); W.mic.classList.remove('nein'); }
  return {
    bereit() { bereit = true; }, weg() { bereit = laeuft = false; tipps = 0; if (hin) hin.classList.remove('an'); },
    dran: () => bereit,
    // von engine.js bei jedem Tipp: true = der Tipp gehört der Tastatur
    tipp() { if (!laeuft) return false; tipps++; return true; },
    async tippe(text, W, senden) {
      anfang(W);
      try {
        await W.warte(450); W.eingabe(''); tipps = 0; const z = reihe(text), je = Math.max(1, Math.round(z.length / 11)); let i = 0, allein = false;
        while (i < z.length) {
          leuchte(W, z[i]); const da = await aufTipp(W, allein ? 420 : LANG, { t: 'Tippen zum Schreiben', sofort: !i }); if (da) { allein = false; hinweis(W, ''); } else allein = true;
          for (let n = 0; n < je && i < z.length; n++) { i++; W.eingabe(z.slice(0, i).join('')); W.taste(z[i - 1]); W.ton('tipp'); await W.warte(tipps ? 14 : 30 + Math.random() * 26); }
        }
        gekonnt = true; leuchte(W, 'senden'); await W.warte(260); tipps = 0; const da = await aufTipp(W, senden ? 3200 : 3600); leuchte(W, '');
        if (!senden && da) { W.mic.classList.remove('nein'); void W.mic.offsetWidth; W.mic.classList.add('nein'); W.ton('tipp', { rate: .6, vol: .5 }); }   // gedrückt, aber es geht nicht raus
        if (senden) aus(W);
      } catch (e) { aus(W); throw e; }
    },
    async loesche(W) {
      try {
        const z = reihe(W.text()), je = Math.max(1, Math.round(z.length / 7)); let allein = false; await W.warte(1000); tipps = 0;
        while (z.length) {
          leuchte(W, '⌫'); allein = !(await aufTipp(W, allein ? 150 : 1500));
          for (let n = 0; n < je && z.length; n++) { z.pop(); W.eingabe(z.join(''), true); W.taste('⌫'); W.ton('tipp', { rate: .8, vol: .55 }); await W.warte(36); }
        }
      } finally { aus(W); }
    },
  };
})();
