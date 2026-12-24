// =====================================================================
//  STROM (Probe): Was der Durchgang den echten Akku gekostet hat (Android und Chrome). Nur, wenn das Gerät nie am Kabel hing und mindestens 1 % weg ist.
//  Die Zahl bleibt auf dem Gerät und wird nicht gespeichert.
// =====================================================================
const Strom = (() => {
  let akku = null, anfang = null;
  const holen = () => akku ? Promise.resolve(akku) : navigator.getBattery ? navigator.getBattery().then(a => { akku = a; a.addEventListener('chargingchange', () => { anfang = null; }); return a; }).catch(() => null) : Promise.resolve(null);
  return {
    start() { anfang = null; if (Probe.an('strom')) holen().then(a => { if (a && !a.charging) anfang = a.level; }); },
    weg: () => akku && anfang !== null && !akku.charging ? Math.max(0, Math.round((anfang - akku.level) * 100)) : 0,
  };
})();
