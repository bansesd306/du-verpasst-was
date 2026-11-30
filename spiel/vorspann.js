// =====================================================================
//  VORSPANN (30.11.): schwarzer Hinweisbildschirm → „Bitte kurz warten“ mit Ladebalken → „Fertig.“ → Homescreen.
//  Ohne Musik. Der Tipp auf „Verstanden“ ist die Nutzergeste (Ton freischalten). Geladen wird in engine.js (vorladenAlle);
//  hier wird nur der Stand angezeigt. Wer nicht warten will, kann nach 45 s trotzdem starten.
// =====================================================================
const Vorspann = (() => {
  const el = document.getElementById('vorspann');
  const $ = s => el.querySelector(s);
  let a = null, phase = 0, balken = 0, takt = null, t0 = 0, fertig = false;
  const nachher = () => { el.classList.add('weg'); setTimeout(() => { el.style.display = 'none'; }, 800); };
  function los() {
    if (fertig) return; fertig = true; clearInterval(takt);
    a.los(); nachher();
  }
  function tick() {
    const ziel = a.ende() ? 1 : a.stand();
    balken += (ziel - balken) * .18 + (ziel > balken ? .002 : 0); if (ziel - balken < .004) balken = ziel;
    $('.vs-fuell').style.transform = 'scaleX(' + balken.toFixed(3) + ')';
    $('.vs-prozent').textContent = Math.round(balken * 100) + ' %';
    if (balken >= 1 && a.ende() && phase === 2) { phase = 3; el.classList.add('bereit'); $('.vs-titel2').textContent = 'Fertig.'; $('.vs-sub').textContent = 'Alles geladen.'; $('.vs-los').focus({ preventScroll: true }); }
    if (phase === 2 && Date.now() - t0 > 45000) el.classList.add('lang');
  }
  function weiter() {
    if (phase !== 1) return; phase = 2; t0 = Date.now();
    a.ton();
    el.classList.add('laden');
    takt = setInterval(tick, 120); tick();
  }
  return {
    zeigen(arg) {
      a = arg; el.classList.add('an'); phase = 1;
      $('.vs-ok').addEventListener('click', weiter);
      $('.vs-los').addEventListener('click', los);
      $('.vs-spaeter').addEventListener('click', los);
    },
  };
})();
