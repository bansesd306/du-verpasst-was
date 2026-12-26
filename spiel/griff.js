// =====================================================================
//  GRIFF (nur Testversion, 26.12.): Überspringen, ⚑ und „Probe“ lagen beim Spielen in jedem Bild am rechten Rand.
//  Jetzt fahren sie nach drei Sekunden zur Seite, übrig bleibt ein schmaler Strich. Ein Tipp darauf holt sie für fünf Sekunden zurück.
//  Im Menü und auf den Schlussseiten stehen sie immer da.
// =====================================================================
(() => {
  if (typeof TESTMODUS === 'undefined' || !TESTMODUS) return;
  const html = document.documentElement, zimmer = document.getElementById('zimmer'), griff = document.createElement('button'); let uhr = 0;
  griff.id = 'griff'; griff.type = 'button'; griff.setAttribute('aria-label', 'Test-Knöpfe zeigen'); document.body.appendChild(griff);
  const spielt = () => !zimmer.classList.contains('an'), offen = () => !!document.querySelector('#probemenue.an,#fehlerbox.an,#sprungmenue.an');
  function zeig(ms) { clearTimeout(uhr); html.classList.remove('griff-zu'); if (spielt()) uhr = setTimeout(() => { if (offen()) zeig(2000); else if (spielt()) html.classList.add('griff-zu'); }, ms); }
  new MutationObserver(() => zeig(3000)).observe(zimmer, { attributes: true, attributeFilter: ['class'] });
  ['pointerdown', 'pointerup', 'mousedown', 'touchend'].forEach(t => griff.addEventListener(t, e => e.stopPropagation()));
  griff.addEventListener('click', e => { e.stopPropagation(); zeig(5000); }); zeig(3000);
})();
