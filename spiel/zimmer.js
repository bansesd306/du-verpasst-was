// =====================================================================
//  ZIMMER (Probe): Das Zimmer im Hauptmenü merkt sich, was man erlebt hat.
//  Je Ende hängt ein Foto an der Wand, ein neues entwickelt sich vor den Augen. Dazu bleiben kleine Dinge liegen: Lynns Stift, ein Becher
//  von der Party (zwei, wenn man auf dem Balkon geblieben ist), Jonas’ Pizzakarton. Fehlende Enden bleiben dunkle Fotos.
// =====================================================================
const Zimmer = (() => {
  const FOTOS = [
    ['Leiser', 'N37', 'Montag, 12:35', '58% 50%', 104], ['Blaues Licht', 'N09T', 'Montag, 12:35', '50% 60%', 118], ['Montagabend', 'LD1', 'Montag, 19:30', '51% 34%', 200],
  ];
  const neu = (cls, html) => { const d = document.createElement('div'); d.className = cls; if (html) d.innerHTML = html; return d; };
  const zimmer = document.getElementById('zimmer'); let gebaut = null, schau = null;
  function bauen() {
    if (gebaut) return gebaut;
    const wand = neu('zi-wand', FOTOS.map(([ende, bild, wann, wo, gross]) => `<figure data-ende="${ende}"><i style="background-image:url(${BILDER[bild].datei});background-position:${wo};background-size:auto ${gross}%"></i><figcaption>${wann}</figcaption></figure>`).join(''));
    zimmer.insertBefore(wand, document.getElementById('z-lichtfall'));
    if (Probe.an('album')) { wand.classList.add('fuehrt'); wand.addEventListener('click', e => { e.stopPropagation(); if (!schau) Rahmen.fotowand(); }); }   // PROBE album: von den Fotos am Schreibtisch zur ganzen Wand
    const karton = neu('zi-karton', '<svg viewBox="0 0 250 74"><polygon points="26,0 224,0 250,42 0,42" fill="#6f563a"/><polygon points="30,3 220,3 243,39 7,39" fill="#7b6143"/><path d="M96 12 q24 -7 52 1 q12 12 -14 16 q-40 4 -44 -6 z" fill="#5e4629" opacity=".45"/><rect x="0" y="42" width="250" height="28" fill="#4c3a27"/><path d="M0 43.5h250" stroke="#8d714f" stroke-width="2"/><path d="M92 42v11h66v-11" fill="none" stroke="#35281a" stroke-width="2.5"/></svg>');
    const tisch = document.getElementById('z-tisch'); zimmer.insertBefore(karton, tisch); const stift = neu('zi-stift'); tisch.insertBefore(stift, tisch.querySelector('.marker'));
    const f3d = document.getElementById('z-f3d'), becher = [neu('zi-becher b1'), neu('zi-becher b2')]; becher.forEach(b => f3d.appendChild(b));
    return gebaut = { wand, karton, stift, becher };
  }
  return {
    enden: S => (schau || S).enden.length,   // in der Vorführung zählen die gezeigten Fotos
    vor() { schau = { enden: FOTOS.map(f => f[0]), wand: ['Leiser', 'Blaues Licht'], szenen: { SEMINAR_FLASHBACK: 1, KUECHE: 1, GM_STECKEN: 1 } }; },   // Vorführung: alles da, ein Foto entwickelt sich gerade
    einrichten(S) {
      S = schau || S;
      if (!Probe.an('zimmer')) { if (gebaut) zimmer.classList.remove('zi-an'); return; }
      const g = bauen(), war = s => !!(S.szenen || {})[s], hat = e => S.enden.includes(e), alt = S.wand || []; zimmer.classList.add('zi-an');
      g.wand.style.display = S.enden.length ? '' : 'none';   // vor dem ersten Ende verrät die Wand nichts
      g.wand.querySelectorAll('figure').forEach(f => { f.classList.toggle('da', alt.includes(f.dataset.ende) && hat(f.dataset.ende)); });
      g.karton.style.display = hat('Leiser') ? '' : 'none'; g.stift.style.display = war('SEMINAR_FLASHBACK') ? '' : 'none';
      g.becher[0].style.display = war('KUECHE') ? '' : 'none'; g.becher[1].style.display = war('GM_STECKEN') ? '' : 'none';
    },
    entwickeln(S, sichern) {   // neue Fotos: erst schwarz, dann kommt langsam das Bild
      const probe = schau; if (probe) { S = probe; schau = null; }
      if (!Probe.an('zimmer') || !gebaut) return; const offen = S.enden.filter(e => !(S.wand || []).includes(e)); if (!offen.length) return;
      gebaut.wand.querySelectorAll('figure').forEach(f => { if (offen.includes(f.dataset.ende)) { f.classList.add('neu'); void f.offsetWidth; f.classList.add('da'); } });
      S.wand = [...S.enden]; if (!probe) sichern();
    },
  };
})();
