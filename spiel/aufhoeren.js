// =====================================================================
//  AUFHÖREN (Probe aufhoeren): Mitten im Spiel gab es keinen Weg ins Hauptmenü, nur Neuladen. Jetzt steht oben im Verlauf (die drei Striche) „Aufhören“.
//  Das Spiel hält einen nicht fest, das ist der Witz daran: „Klar. Leg’s weg.“ Der Zwischenstand ist ohnehin gesichert (engine.js standSichern), im Menü steht dann „Weiter: …“.
// =====================================================================
const Aufhoeren = (() => {
  let el = null, api = null, vorher = null;
  const an = () => Probe.an('aufhoeren'), offen = () => !!el && el.classList.contains('an');
  const ab = t => t === 'Party' ? 'der Party' : t;
  function zu() { if (!offen()) return; el.classList.remove('an'); if (vorher && vorher.isConnected) vorher.focus({ preventScroll: true }); }
  function baue() {
    el = document.createElement('div'); el.id = 'aufhoeren'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'ah-h');
    el.innerHTML = '<div class="ah-karte"><h2 id="ah-h">Klar. Leg’s weg.</h2><p></p><div><button type="button" class="ah-weiter">Doch weiter</button><button type="button" class="ah-weg">Zum Menü</button></div></div>'; document.getElementById('lesen').after(el);
    el.addEventListener('click', e => { e.stopPropagation(); if (e.target.closest('.ah-weg')) { el.classList.remove('an'); api.weg(); } else if (e.target === el) zu(); else if (e.target.closest('.ah-weiter')) { zu(); api.weiter(); } });
    addEventListener('keydown', e => {
      if (!offen()) return; const k = [...el.querySelectorAll('button')]; if (e.key === 'Escape') { e.preventDefault(); zu(); } else if (e.key === 'Tab') { e.preventDefault(); k[k.indexOf(document.activeElement) === 0 ? 1 : 0].focus(); }
      e.stopImmediatePropagation();
    }, true);
  }
  return {
    offen, zu, knopf: () => an() ? '<button class="v-lesen v-auf" type="button">Aufhören</button>' : '',
    // schnitt: { hier, stand, vorn, weiter, weg } – hier = PROBE spielstand, die Stelle selbst wird gesichert; stand = Zwischenstand oder nichts, vorn = im Spiel vor dem ersten Zwischenstand
    frage(schnitt) {
      api = schnitt; if (!el) baue(); vorher = document.activeElement;
      el.querySelector('p').textContent = api.hier ? 'Du verpasst nichts. Später geht es genau hier weiter.' : api.stand ? `Du verpasst nichts. Später geht es weiter ab ${ab(api.stand.titel)}.` : api.vorn ? 'Du hast erst angefangen. Nächstes Mal geht es von vorn los.' : 'Du verpasst nichts.';
      el.classList.add('an'); el.querySelector('.ah-weg').focus({ preventScroll: true });
    },
  };
})();
