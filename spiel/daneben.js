// =====================================================================
//  DANEBEN (Probe daneben): Wer mit Lynn redet und aufs Handy schaut, sieht sie neben dem Handy stehen.
//  Skript: @daneben an … aus (BALKON_SCHAUEN: Sie hört auf zu lächeln und geht hinter dem Handy vorbei)
//  Und immer, wenn man im Gespräch auf dem Balkon selbst auf den Handy-Knopf drückt: Erst schaut sie runter, dann dreht sie sich weg. Handy weg = sie schaut wieder her.
// =====================================================================
const Daneben = (() => {
  const POSEN = /^N14(s|k|h|m|t|b|la|lb|gr|r|rz|hh)?$/;   // alle Bilder mit Lynn an derselben Stelle
  const an = () => Probe.an('daneben'), buehne = () => document.getElementById('buehne'); let nr = 0, platz = null, code = '', uhr = 0;
  function blende(neu) { if (!platz || !platz.isConnected) return; const b = new Image(); b.className = 'pr-neben'; b.alt = ''; b.src = BILDER[neu].datei; const mein = nr; b.decode().then(() => { if (mein !== nr) return; platz.appendChild(b); void b.offsetWidth; b.classList.add('an'); }).catch(() => {}); }
  function weg() { document.querySelectorAll('.pr-neben').forEach(b => { b.classList.remove('an'); setTimeout(() => b.remove(), 700); }); }
  return {
    an,
    // 26.12.: Das Bild rückt nur, es wird nicht größer (Philip: keine vergrößerten Bilder). Was links frei wird, füllt ein breiterer Rand
    stelle(ja) {
      const neu = !!ja && an(), l = buehne().classList; if (neu === l.contains('pr-daneben')) return; clearTimeout(uhr);
      if (neu) { const geht = Breit.verschiebbar(); l.toggle('pr-nurschieben', geht); if (geht) Breit.mehr(264); } else uhr = setTimeout(() => Breit.mehr(0), 1500);   // der Rand bleibt, bis das Bild wieder zurück ist
      l.toggle('pr-daneben', neu); Atem.leer();
    },   // schwebende Atemwolken blieben sonst an der alten Stelle
    lege(innen, c) { platz = innen; code = c; },
    async auf() {   // eigener Blick aufs Handy
      if (!an() || !POSEN.test(code) || !platz || !platz.isConnected || buehne().classList.contains('traum')) return; const mein = ++nr; this.stelle(true);
      await Spiel.sichtWarte(1900); if (mein !== nr) return; blende('N14ru'); await Spiel.sichtWarte(4200); if (mein === nr) blende('N14dw');
    },
    zu() { nr++; weg(); this.stelle(false); },
  };
})();
