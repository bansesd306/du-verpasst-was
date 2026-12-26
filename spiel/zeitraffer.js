// =====================================================================
//  ZEITRAFFER (Probe spielstand): Ein Spielstand merkt sich nicht jedes Bild, jeden Ton und jede Meldung, sondern den letzten Kapitelanfang und was der Spieler
//  seitdem getan hat. Beim Laden spielt engine.js das Stück unsichtbar noch einmal. Damit das keine Minuten dauert, gilt währenddessen eine eigene Uhr:
//  Alles, was mit setTimeout wartet, kommt sofort dran, aber in genau der Reihenfolge wie im Spiel. Danach laufen offene Wecker mit ihrer Restzeit normal weiter.
// =====================================================================
const Zeitraffer = (() => {
  const W = window, echt = { st: W.setTimeout, ct: W.clearTimeout, si: W.setInterval, ci: W.clearInterval }, AB = 1e9;   // Nummern ab AB gehören dieser Uhr
  let an = false, jetzt = 0, nr = AB, plan = new Map(); const danach = new Map(); let umgebaut = false;
  function weg(id) { if (!(id >= AB)) return false; plan.delete(id); if (danach.has(id)) { const [art, e] = danach.get(id); echt[art].call(W, e); danach.delete(id); } return true; }
  const stelle = (alle) => (f, ms, ...a) => { if (!an) return echt[alle ? 'si' : 'st'].call(W, f, ms, ...a); const d = Math.max(0, +ms || 0); plan.set(++nr, { f, a, um: jetzt + d, alle: alle ? Math.max(4, d) : 0 }); return nr; };
  function umbau() {
    if (umgebaut) return; umgebaut = true; W.setTimeout = stelle(false); W.setInterval = stelle(true);
    W.clearTimeout = id => { if (!weg(id)) echt.ct.call(W, id); }; W.clearInterval = id => { if (!weg(id)) echt.ci.call(W, id); };
  }
  // läuft, bis fertig() etwas Wahres sagt. Rückgabe: true = fertig, false = nach „frist“ Millisekunden (echte Zeit) aufgegeben
  async function lauf(fertig, frist) {
    umbau(); const k = new MessageChannel(), bis = performance.now() + frist; let r = null; k.port1.onmessage = () => { const x = r; r = null; if (x) x(); };
    const luft = () => new Promise(x => { r = x; k.port2.postMessage(0); });   // Pause für alles, was gerade weiterkann; ohne die 4 ms, die Browser bei setTimeout drauflegen
    try {
      while (true) {
        await luft(); if (fertig()) return true; if (performance.now() > bis) return false;
        let id = 0, n = null; plan.forEach((x, i) => { if (!n || x.um < n.um) { n = x; id = i; } });
        if (!n) { await new Promise(x => echt.st.call(W, x, 4)); continue; }
        jetzt = Math.max(jetzt, n.um); if (n.alle) n.um = jetzt + n.alle; else plan.delete(id);
        try { typeof n.f === 'function' && n.f(...n.a); } catch (e) { console.error(e); }
      }
    } finally { k.port1.close(); }
  }
  return {
    lauf, get an() { return an; },
    start() { umbau(); plan.clear(); an = true; },
    // offene Wecker bekommen ihre Restzeit in echter Zeit
    ende() {
      if (!an) return; an = false;
      plan.forEach((x, id) => {
        const rest = Math.max(0, x.um - jetzt);
        if (x.alle) danach.set(id, ['ci', echt.si.call(W, x.f, x.alle, ...x.a)]); else danach.set(id, ['ct', echt.st.call(W, () => { danach.delete(id); x.f(...x.a); }, rest)]);
      }); plan.clear();
    },
    verwerfen() { an = false; plan.clear(); },
  };
})();
