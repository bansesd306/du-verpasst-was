// =====================================================================
//  HERZ (Probe): Läuft der Herzschlag, spürt man ihn in der Hand (Android) und das Bild pocht mit. Es ist derselbe Motor, der sonst Nachrichten meldet.
//  Kommt eine Nachricht, setzt das Herz kurz aus. audio.js sagt, wann die Schleife an welcher Stelle begonnen hat.
// =====================================================================
const Herz = (() => {
  const ERSTER = .27, ABSTAND = 1.1247, ZWEITER = .36;   // gemessen in ton/herzschlag.mp3, Sekunden; die Schleife (.25 bis 10.372) ist genau neun Schläge lang
  let t = 0, seit = 0, ab = 0, el = null;
  const RUHIG = matchMedia('(prefers-reduced-motion:reduce)').matches, jetzt = () => performance.now() / 1000;
  function schlag() {
    if (!document.hidden && !Rahmen.sichtbar) {
      Ton.puls([24, Math.round(ZWEITER * 1000) - 24, 13]);
      if (!el) { el = document.createElement('div'); el.id = 'herzrand'; el.className = 'ov'; document.getElementById('sogrand').after(el); }
      const a = el.getAnimations()[0]; if (a) a.cancel();
      el.animate([{ opacity: .1 }, { opacity: .85, offset: .07 }, { opacity: .35, offset: .27 }, { opacity: .7, offset: .37 }, { opacity: 0 }], { duration: 1080, easing: 'ease-out' });
      if (!RUHIG) document.getElementById('welt').animate([{ scale: 1 }, { scale: 1.014, offset: .09 }, { scale: 1.004, offset: .28 }, { scale: 1.01, offset: .39 }, { scale: 1 }], { duration: 1080, easing: 'ease-out' });   // das Bild klopft mit
    }
    naechster();
  }
  function naechster() { const p = ab + jetzt() - seit - ERSTER, rest = ABSTAND - ((p % ABSTAND) + ABSTAND) % ABSTAND; t = setTimeout(schlag, (rest < .2 ? rest + ABSTAND : rest) * 1000); }
  return {
    an(stelle) { clearTimeout(t); if (!Probe.an('herz') || Spiel.schnell) return; ab = stelle; seit = jetzt(); naechster(); },
    aus() { clearTimeout(t); },
  };
})();
