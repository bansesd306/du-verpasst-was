// =====================================================================
//  PROBE „Hinter der Geschichte“ (24.12.): Szenen aus dem Spiel, was die Forschung dazu sagt, vier Fragen und fünf zum Weiterreden.
//  Im Menü zu sehen, sobald man ein Ende gefunden hat. Texte sind ein ENTWURF; Quellen aus docs/video/QUELLEN.md,
//  am 24.12. noch einmal im Netz nachgeprüft (Milyavskaya nur über Sekundärquellen, die Verlagsseite war nicht lesbar).
//  szene = Label in story.txt: Wer die Szene nie gespielt hat, sieht das Bild nur im Dunkeln („Diese Szene hast du verpasst.“).
// =====================================================================
const Hinter = (() => {
  const KARTEN = [
    { szene: 'PROLOG', bild: 'B05', zitat: '„Alles hängt an Montag.“', text: 'Studierende spüren FoMO vor allem spät am Tag, gegen Ende der Woche und wenn sie etwas tun müssen. Lernen zum Beispiel. An einem Freitagabend.', quelle: 'Milyavskaya et al., 2018' },
    { szene: 'K1', bild: 'N26', zitat: '„alle kommen. echt alle“', text: 'Das ist die Definition in vier Wörtern. FoMO heißt: ständig befürchten, dass andere gerade etwas Schönes erleben und man selbst fehlt.', quelle: 'Przybylski et al., 2013' },
    { szene: 'L3_SCHEMA', bild: 'K10P', zitat: '„… Wo war ich?“', text: 'Ein typischer Blick aufs Handy dauert keine 30 Sekunden und gilt einer einzigen App. Er kommt aus Gewohnheit, immer in denselben Momenten. Langeweile reicht.', quelle: 'Oulasvirta et al., 2012' },
    // Seminartext der Hochschule (docs/video/ELHAI_ABGLEICH.md)
    { szene: 'B_SCHLUSS', bild: 'N02', zitat: '„Noch fünf Minuten.“', text: 'Oft am Handy heißt nicht automatisch zu viel. Bei 308 befragten Erwachsenen hing FoMO nicht damit zusammen, wie oft jemand das Handy nutzt. Sondern damit, ob es den Alltag stört und man schwer davon loskommt. Es waren übrigens fast drei Stunden.', quelle: 'Elhai et al., 2016' },
    { szene: 'ANRUF_FLOW', bild: 'K10H', zitat: '„So fühlt sich das also an.“', text: 'Das nennt man Flow: Die Aufgabe ist genau schwer genug, und die Zeit ist weg. Der Kaffee ist kalt. Wer sich fähig, frei und verbunden fühlt, berichtet auch von weniger FoMO. Was davon zuerst kommt, weiß man nicht.', quelle: 'Csikszentmihalyi, 1990; Przybylski et al., 2013' },
    { szene: 'BALKON_SCHAUEN', bild: 'N14dw', zitat: '„Nur kurz schauen.“', text: '2013 hieß es: Schon ein Handy, das nur daliegt, macht ein Gespräch weniger nah. 2021 haben Forschende das mit 356 Leuten wiederholt und nichts gefunden. Also umstritten. Lynn ist trotzdem reingegangen.', quelle: 'Przybylski & Weinstein, 2013; Linares & Sellier, 2021' },
    { szene: 'BAD', bild: 'N28', zitat: '„Sieht voller aus.“', text: 'Menschen messen sich an anderen, und auf Social Media sieht man vor allem ihre besten Momente. Wer dort viel unterwegs war, verglich sich öfter nach oben und dachte im Schnitt schlechter über sich.', quelle: 'Festinger, 1954; Vogel et al., 2014' },
    { szene: 'NACHT_ZUHAUSE', bild: 'N02D', zitat: '„Ich hab doch …“', text: 'Phantomvibration. 89 Prozent von 290 befragten Studierenden kannten das: Es brummt, aber da ist nichts. Im Schnitt alle zwei Wochen. Die wenigsten hat es gestört.', quelle: 'Drouin et al., 2012' },
    { szene: 'NACHT_ZUHAUSE', bild: 'N1L', zitat: '„Stumm.“', text: 'Hilft das? Ein Versuch mit 237 Leuten: Gebündelt dreimal am Tag tat gut. Ganz ohne Benachrichtigungen wurden Unruhe und FoMO größer. Er schläft ja auch nicht. Er wartet.', quelle: 'Fitz et al., 2019' },
    { szene: 'BAD_ENDE', bild: 'FEUER', zitat: '„Ich war da. … Im Bad.“', text: 'Dazuzugehören ist ein Grundbedürfnis, fast wie Essen. Im selben Raum zu sein reicht dafür nicht. Es braucht Leute, bei denen man zählt, und zwar öfter als einmal.', quelle: 'Baumeister & Leary, 1995' },
    { szene: 'SN_BETT', bild: 'N1', zitat: '„Ich schau nur, wie spät es ist.“', text: 'Mehr FoMO, mehr Grübeln, später ins Bett, schlechter geschlafen: Diese Kette zeigte sich bei 213 jungen Erwachsenen. Es war 1:47 Uhr.', quelle: 'Flores et al., 2023' },
    { szene: 'GM_UHR', bild: 'N14', zitat: '„Man verpasst immer irgendwas.“', text: 'Dazu gibt es keine Studie. Muss es auch nicht.', quelle: 'Lynn, Freitagnacht' },
  ];
  // eigene Sätze, angelehnt an die Skala von Przybylski et al. (2013), nicht übernommen
  const FRAGEN = ['Ich will wissen, was die anderen gerade machen. Auch wenn mein eigener Abend gut ist.', 'Wenn die anderen ohne mich feiern, denke ich länger daran, als ich will.', 'Ich schaue aufs Handy, obwohl es gar nicht geklingelt hat.', 'Ich sage zu, obwohl ich eigentlich etwas anderes tun müsste.'];
  const ANTWORTEN = ['Kenn ich nicht', 'Manchmal', 'Kenn ich'];
  // Zum Weiterreden: für zwei, für eine Gruppe oder fürs Seminar (nach docs/video/HINWEIS_LYNN_WEG.md, in eigenen Worten)
  const REDEN = ['Am Ende steht, was du alles verpasst hast. Was hast du da gespürt? Wolltest du sofort noch mal?', 'Wann war dir das Handy im Spiel egal? Und wann ist es dir sonst egal?', 'Im Bad ist er auf der Party und trotzdem nicht dabei. Kennst du das?', 'Auf dem Balkon reicht ein Blick, und Lynn ist weg. Was hat dich so ein Blick schon gekostet?', 'Hingehen oder lernen: Was hättest du ihm geraten? Und warum fühlt sich beides nach Verpassen an?'];
  const QUELLEN = [
    'Baumeister, R. F., & Leary, M. R. (1995). The need to belong. <i>Psychological Bulletin, 117</i>(3), 497–529. doi.org/10.1037/0033-2909.117.3.497',
    'Csikszentmihalyi, M. (1990). <i>Flow: The psychology of optimal experience</i>. Harper & Row.',
    'Drouin, M., Kaiser, D. H., & Miller, D. A. (2012). Phantom vibrations among undergraduates. <i>Computers in Human Behavior, 28</i>(4), 1490–1496. doi.org/10.1016/j.chb.2012.03.013',
    'Elhai, J. D., Levine, J. C., Dvorak, R. D., & Hall, B. J. (2016). Fear of missing out, need for touch, anxiety and depression are related to problematic smartphone use. <i>Computers in Human Behavior, 63</i>, 509–516. doi.org/10.1016/j.chb.2016.05.079',
    'Festinger, L. (1954). A theory of social comparison processes. <i>Human Relations, 7</i>(2), 117–140. doi.org/10.1177/001872675400700202',
    'Fitz, N., Kushlev, K., Jagannathan, R., Lewis, T., Paliwal, D., & Ariely, D. (2019). Batching smartphone notifications can improve well-being. <i>Computers in Human Behavior, 101</i>, 84–94. doi.org/10.1016/j.chb.2019.07.016',
    'Flores, J. G. S., Ho, V. A. L.-M., Kok, S. A.-L., & Teoh, A. N. (2023). FOMO predicts bedtime procrastination and poorer sleep quality via rumination. <i>American Journal of Health Behavior, 47</i>(6), 1221–1230. doi.org/10.5993/AJHB.47.6.15',
    'Linares, C., & Sellier, A.-L. (2021). How bad is the mere presence of a phone? A replication of Przybylski and Weinstein (2013) and an extension to creativity. <i>PLoS ONE, 16</i>(6), e0251451. doi.org/10.1371/journal.pone.0251451',
    'Milyavskaya, M., Saffran, M., Hope, N., & Koestner, R. (2018). Fear of missing out: Prevalence, dynamics, and consequences of experiencing FOMO. <i>Motivation and Emotion, 42</i>(5), 725–737. doi.org/10.1007/s11031-018-9683-5',
    'Oulasvirta, A., Rattenbury, T., Ma, L., & Raita, E. (2012). Habits make smartphone use more pervasive. <i>Personal and Ubiquitous Computing, 16</i>(1), 105–114. doi.org/10.1007/s00779-011-0412-2',
    'Przybylski, A. K., Murayama, K., DeHaan, C. R., & Gladwell, V. (2013). Motivational, emotional, and behavioral correlates of fear of missing out. <i>Computers in Human Behavior, 29</i>(4), 1841–1848. doi.org/10.1016/j.chb.2013.02.014',
    'Przybylski, A. K., & Weinstein, N. (2013). Can you connect with me now? <i>Journal of Social and Personal Relationships, 30</i>(3), 237–246. doi.org/10.1177/0265407512453827',
    'Vogel, E. A., Rose, J. P., Roberts, L. R., & Eckles, K. (2014). Social comparison, social media, and self-esteem. <i>Psychology of Popular Media Culture, 3</i>(4), 206–222. doi.org/10.1037/ppm0000047',
  ];
  const SZENEN = new Set(KARTEN.map(k => k.szene));
  const mal = n => n === 1 ? 'einmal' : n + '-mal';
  const SEITEN = KARTEN.length + 4;   // Karten, vier Fragen (eine Seite), Ergebnis, Weiterreden, Quellen
  let el = null, api = null, nr = 0, offen = new Set(), antw = [];

  function ergebnis() {
    const kenn = antw.filter(a => a === 2).length, nie = antw.filter(a => a === 0).length, b = api.S().blicke;
    const satz = nie === 4 ? 'Viermal „Kenn ich nicht“. Entweder geht es dir gut, oder du hast geschummelt.' : kenn >= 3 ? 'Willkommen im Club. Er wäre auch dabei.' : 'Ein bisschen. Wie bei den meisten.';
    let vergleich = '';
    if (b) vergleich = b.zahl === 0 ? 'Im Spiel hast du kein einziges Mal von dir aus aufs Handy geschaut.' + (antw[2] === 2 ? ' Da war wohl keins in deiner Hosentasche.' : ' Das passt.')
      : `Im letzten Durchgang hast du <b>${mal(b.zahl)}</b> von dir aus aufs Handy geschaut` + (b.leer ? `, <b>${mal(b.leer)}</b>, obwohl nichts Neues da war.` : '.') + (antw[2] === 0 ? ' Nur so als Hinweis zu Frage drei.' : '');
    return `<div class="hi-klein">Und du?</div><h2>${satz}</h2>${vergleich ? `<p>${vergleich}</p>` : ''}<p class="hi-leise">Das ist kein Test und keine Diagnose, nur vier Sätze. Die echte Skala hat zehn (Przybylski et al., 2013).</p>`;
  }
  function zeichne() {
    const k = KARTEN[nr], bild = el.querySelector('.hi-bild'), t = el.querySelector('.hi-text');
    el.classList.toggle('hi-voll', !k);
    if (k) {
      const e = BILDER[k.bild], da = offen.has(nr) || !!(api.S().szenen || {})[k.szene];
      bild.style.backgroundImage = `url(${e.datei})`; el.classList.toggle('hi-zu', !da);
      t.innerHTML = `<div class="hi-klein">${nr + 1} von ${KARTEN.length}</div>` + (da ? `<h2>${k.zitat}</h2><p>${k.text}</p><div class="hi-quelle">${k.quelle}</div>`
        : '<h2>Diese Szene hast du verpasst.</h2><p>Sie liegt auf einem Weg, den du noch nicht gegangen bist.</p><button class="knopf hi-doch" type="button">Trotzdem zeigen</button>');
      const d = t.querySelector('.hi-doch'); if (d) d.onclick = ev => { ev.stopPropagation(); offen.add(nr); zeichne(); };
    } else if (nr === KARTEN.length) {
      t.innerHTML = '<div class="hi-klein">Und du?</div><div class="hi-fragen">' + FRAGEN.map((f, i) => `<div class="hi-frage"><span>${f}</span><div>${ANTWORTEN.map((a, j) => `<button type="button" data-f="${i}" data-a="${j}" class="${antw[i] === j ? 'an' : ''}">${a}</button>`).join('')}</div></div>`).join('') + '</div>';
      t.querySelectorAll('[data-f]').forEach(b => b.onclick = ev => { ev.stopPropagation(); antw[+b.dataset.f] = +b.dataset.a; b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('an', x === b)); knoepfe(); });
    } else if (nr === KARTEN.length + 1) t.innerHTML = ergebnis();
    else if (nr === KARTEN.length + 2) t.innerHTML = '<div class="hi-klein">Zum Weiterreden</div><p class="hi-leise">Zu zweit, in einer Gruppe oder im Seminar.</p><ol class="hi-reden">' + REDEN.map(f => `<li>${f}</li>`).join('') + '</ol>' + (Probe.an('alle') ? '<button class="knopf hi-alle" type="button">Der Freitag von allen</button>' : '');   // PROBE alle
    else t.innerHTML = '<div class="hi-klein">Quellen</div><div class="hi-quellen">' + QUELLEN.map(q => `<p>${q.replace(/ & /g, ' &amp; ')}</p>`).join('') + '</div>';
    t.classList.remove('hi-neu'); void t.offsetWidth; t.classList.add('hi-neu'); knoepfe();
  }
  const fertigGefragt = () => FRAGEN.every((_, i) => antw[i] != null);
  function knoepfe() {
    el.querySelector('.hi-vor').disabled = nr === SEITEN - 1 || nr === KARTEN.length && !fertigGefragt(); el.querySelector('.hi-rueck').disabled = nr === 0;
    el.querySelectorAll('.hi-punkte i').forEach((p, i) => p.classList.toggle('an', i === nr));
  }
  function geh(d) { const z = nr + d; if (z < 0 || z >= SEITEN || d > 0 && el.querySelector('.hi-vor').disabled) return; nr = z; if (typeof Ton !== 'undefined' && Ton.bereit) Ton.spiele('blaettern', { vol: .4 }); zeichne(); [nr + 1].forEach(i => { if (KARTEN[i]) new Image().src = BILDER[KARTEN[i].bild].datei; }); }

  return {
    SZENEN,
    oeffnen(ziel, schnitt) { el = ziel; api = schnitt; nr = 0; antw = []; offen = new Set();
      if (!el.dataset.fertig) {
        el.dataset.fertig = 1; el.querySelector('.hi-punkte').innerHTML = Array.from({ length: SEITEN }, () => '<i></i>').join('');
        el.querySelector('.hi-vor').onclick = ev => { ev.stopPropagation(); geh(1); }; el.querySelector('.hi-rueck').onclick = ev => { ev.stopPropagation(); geh(-1); };
        addEventListener('keydown', ev => { if (!el.classList.contains('an')) return; if (ev.key === 'ArrowRight') geh(1); else if (ev.key === 'ArrowLeft') geh(-1); });
        let x0 = null; el.addEventListener('pointerdown', ev => { x0 = ev.clientX; }); el.addEventListener('pointerup', ev => { if (x0 !== null && Math.abs(ev.clientX - x0) > 60) geh(ev.clientX < x0 ? 1 : -1); x0 = null; });   // wischen
      }
      zeichne(); },
    _geh: geh,
  };
})();
