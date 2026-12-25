// =====================================================================
//  DRAN (Probe dran): „Jetzt bist du dran.“ – @schema N dran in der Prüfung: Die fünf Zeilen sind leer, und der Spieler legt die Punkte selbst in die richtige
//  Reihenfolge. Zwei Zettel gehören nicht dazu. Wer am Freitag gelernt hat, hat das Schema gesehen; wer am Handy war, muss raten. Falsch = Zettel wackelt,
//  nach zwei Fehlern in derselben Zeile leuchtet der richtige. Beim eingebildeten Vibrieren (phantom) ist alles wieder weg, und man fängt von vorne an.
// =====================================================================
const Dran = (() => {
  const FALSCH = ['Irrtum', 'Frist gesetzt'], PLATZ = [3, 0, 5, 1, 6, 2, 4];   // PLATZ: wo die Zettel liegen (fünf richtige, dann zwei falsche), immer gleich
  let feld = null, lauf = 0, frei = null, alles = false;
  const id = s => document.getElementById(s);
  function weg() { lauf++; frei = null; alles = false; if (feld) feld.remove(); feld = null; const el = id('schema'); el.classList.remove('dran'); el.querySelectorAll('li').forEach(l => l.classList.remove('jetzt', 'neu')); }
  return {
    weg,
    // Vorspulen: der Rest füllt sich von selbst
    alles() { if (feld) { alles = true; if (frei) frei(); } },
    // n Zeilen ausfüllen · warte = Pause in Sekunden, die beim Szenenwechsel abbricht · gibt die Zahl der Fehler zurück
    async los(n, warte) {
      const el = id('schema'), lis = [...el.querySelectorAll('li')], worte = [...lis.map(l => l.textContent), ...FALSCH]; weg(); const l0 = lauf; let fehler = 0; lis.forEach(l => { if (!l.firstElementChild) { const x = document.createElement('span'); x.textContent = l.textContent; l.replaceChildren(x); } });
      feld = document.createElement('div'); feld.id = 'drankarten'; feld.setAttribute('role', 'group'); feld.setAttribute('aria-label', '§ 823 I BGB: Was kommt als Nächstes?');
      const b = worte.map((w, i) => { const k = document.createElement('button'); k.type = 'button'; k.textContent = w; k.style.order = PLATZ[i]; k.style.setProperty('--dreh', [-1.6, 1.1, -.7, 1.8, -1.2, .8, -1.9][i] + 'deg'); return k; });
      const frage = document.createElement('p'); frage.textContent = 'Was kommt zuerst?'; feld.append(frage, ...b); el.after(feld); el.classList.add('dran', 'an'); await warte(.5); if (l0 !== lauf) return fehler; feld.classList.add('da');
      for (let i = 0; i < n; i++) {
        let hier = 0; lis[i].classList.add('jetzt'); Spiel.sichtWarte(14000).then(() => { if (l0 === lauf && lis[i].classList.contains('jetzt')) b[i].classList.add('tipp'); });   // wer gar nicht weiterweiß, bekommt nach 14 s den Hinweis
        if (!alles) await new Promise(r => { frei = r; feld.onclick = ev => {
          const k = ev.target.closest('button'); if (!k || k.classList.contains('weg')) return; ev.stopPropagation(); const w = b.indexOf(k);
          if (w === i) { k.classList.remove('tipp'); r(); return; }
          fehler++; hier++; k.classList.remove('nein'); void k.offsetWidth; k.classList.add('nein'); Ton.spiele('klick', { vol: .5, rate: .7 }); if (hier >= 2) b[i].classList.add('tipp');
        }; });
        if (l0 !== lauf) return fehler; feld.onclick = frei = null; b[i].classList.add('weg'); if (!i) frage.textContent = 'Und dann?';
        lis[i].classList.remove('jetzt'); lis[i].classList.add('neu'); Ton.spiele('PR3_stift', { dauer: .5, vol: .9 }); await warte(.5); if (l0 !== lauf) return fehler;
        lis[i].classList.add('ok'); Ton.spiele('haken'); if (/Kausal|Causation/.test(lis[i].textContent)) { lis[i].classList.add('dick'); await warte(.16); Ton.spiele('haken'); } await warte(.25);
      }
      if (feld && l0 === lauf) feld.classList.remove('da'); return fehler;
    },
    // eingebildetes Vibrieren: alles wieder leer
    leeren() { id('schema').querySelectorAll('li').forEach(l => l.classList.remove('ok', 'dick', 'blass', 'neu')); },
  };
})();
