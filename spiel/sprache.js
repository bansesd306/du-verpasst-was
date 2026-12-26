// =====================================================================
//  SPRACHE (Probe englisch): das Spiel auf Englisch. Deutsch bleibt, wie es ist: Ist Deutsch gewählt, tut diese Datei nichts.
//  Erzähltext, Dialoge, Nachrichten: englisch.txt ersetzt beim Einlesen ganze Zeilen von story.txt (Zeilennummern bleiben gleich).
//  Alles andere (Handy, Feed, Menü, Endseiten): englisch_ui.txt und die Regeln unten, angewandt auf jeden Text, sobald er auf der Seite steht (noch vor dem Zeichnen).
//  Wahl: Knopf im Menü oder ?sprache=en|de. Gespeichert auf dem Gerät. Umschalten lädt die Seite neu.
// =====================================================================
const Sprache = (() => {
  const SPEICHER = 'duverpasstwas_sprache', url = (location.search.match(/[?&]sprache=(en|de)/) || [])[1];
  let wahl = url; if (!wahl) try { wahl = localStorage.getItem(SPEICHER); } catch (e) { /* kein Speicher */ }
  const en = wahl === 'en' && Probe.an('englisch');
  const ZEILEN = /*EN_ZEILEN*/{}, UI = /*EN_UI*/{};
  const TAG = { Montag: 'Monday', Dienstag: 'Tuesday', Mittwoch: 'Wednesday', Donnerstag: 'Thursday', Freitag: 'Friday', Samstag: 'Saturday', Sonntag: 'Sunday' }, T = '(' + Object.keys(TAG).join('|') + ')';
  const TK = { Mo: 'Mon', Di: 'Tue', Mi: 'Wed', Do: 'Thu', Fr: 'Fri', Sa: 'Sat', So: 'Sun' }, MONAT = { Januar: 'January', Februar: 'February', Dezember: 'December' };
  const mz = (n, eins, viele) => n + ' ' + (n === '1' ? eins : viele);
  const wer = (n, eins, viele) => n === 'Einer' || n === '1' ? 'One of you ' + eins : n + ' of you ' + viele;
  // Reihenfolge zählt: erst die ganzen Sätze, dann Bausteine wie Tage und Uhrzeiten
  const REGELN = [
    [/\bNoch (\d+) Stunden?\b/g, (m, n) => mz(n, 'hour', 'hours') + ' left'], [/\bNoch (\d+) Minuten?\b/g, (m, n) => mz(n, 'minute', 'minutes') + ' left'],
    [/^Vor (\d+) (h|min)$/, '$1 $2 ago'], [/^(.+) schreibt …$/, '$1 is typing …'], [/^Gefällt ([\d.,]+) Mal$/, (m, n) => n.replace(/\./g, ',') + ' likes'],
    [/\bvor (\d+) Min\.?/g, '$1 min ago'], [/\bvor (\d+) Std\.?/g, '$1 h ago'], [/\bvor (\d+) Stunden?\b/g, (m, n) => mz(n, 'hour', 'hours') + ' ago'], [/\b(\d+) Std\. (\d+) Min\./g, '$1 h $2 min'],
    [/^(\d+) Std\. Bildschirmzeit$/, '$1 h of screen time'],   // PROBE balken
    [/\b(\d+) Min\./g, '$1 min'], [/\b(\d+) Std\./g, '$1 h'], [/\b(\d+) Aufrufe?\b/g, (m, n) => mz(n, 'view', 'views')], [/\b(\d+) neue Nachricht(?:en)?\b/g, (m, n) => mz(n, 'new message', 'new messages')],
    [/^You spent 1 minutes/, 'You spent one minute'], [/^Alle (\d+) Bilder\. Du hast nichts verpasst\.$/, 'All $1 pictures. You didn’t miss anything.'], [/^(\d+) von (\d+) Bildern\. Den Rest hast du verpasst\.$/, '$1 of $2 pictures. You missed the rest.'],
    [/^Foto (\d+), nicht gesehen$/, 'Photo $1, not seen'], [/^Foto (\d+)$/, 'Photo $1'], [/^Du verpasst nichts\. Später geht es weiter ab (.+)\.$/, (m, w) => 'You’re not missing anything. Later you’ll continue from ' + (w === 'der Party' ? 'the party' : TAG[w] || w) + '.'],
    [/^(Weiter|Continue): der Party$|^(Weiter|Continue): Party$/, 'Continue: party'], [/^Weiter: /, 'Continue: '], [/^Noch mal ab /, 'Again from '],
    [/^(Einer|\d+) (?:sitzt|sitzen) noch am Schreibtisch\.$/, (m, n) => wer(n, 'is', 'are') + ' still at the desk.'], [/^Jonas wettet zehn Euro, dass (einer|\d+) nicht mehr komm(?:t|en)\.$/, (m, n) => 'Jonas bets ten euros that ' + (n === 'einer' ? 'one of you won’t' : n + ' of you won’t') + ' come.'],
    [/^Lena ist live\. (Einer|\d+) könnten? zuschauen\.$/, (m, n) => 'Lena is live. ' + wer(n, '', '').trim() + ' could be watching.'], [/^Lena ist live\.$/, 'Lena is live.'],
    [/(Einer|\d+) sing(?:t|en) mit\./, (m, n) => wer(n, 'sings', 'sing') + ' along.'], [/(Einer|\d+) hör(?:t|en) es durch die Balkontür\./, (m, n) => wer(n, 'hears', 'hear') + ' it through the balcony door.'],
    [/(Einer|\d+) könnten? drauf sein\./, (m, n) => wer(n, '', '').trim() + ' could be in it.'], [/^Der Feuerlöscher\./, 'The fire extinguisher.'], [/(Einer|\d+) waren? da\./, (m, n) => wer(n, 'was', 'were') + ' there.'],
    [/(Einer|\d+) frag(?:t|en) morgen: „was für ein feuerlöscher“/, (m, n) => wer(n, 'asks', 'ask') + ' tomorrow: “what fire extinguisher”'], [/^Das Geburtstagslied\./, 'The birthday song.'], [/^Das Gruppenfoto\./, 'The group photo.'], [/^Mitternacht\./, 'Midnight.'],
    [/Von euch singt keiner mit\./, 'None of you sings along.'], [/ Ohne euch\.$/, ' Without you.'], [/(Einer|\d+) merk(?:t|en) es nicht\./, (m, n) => wer(n, 'doesn’t', 'don’t') + ' notice.'], [/(Einer|\d+) lieg(?:t|en) im Bett\./, (m, n) => wer(n, 'is', 'are') + ' in bed.'],
    [/Mit Handy\.$/, 'With a phone.'], [/(Einer|\d+) davon mit Handy\.$/, (m, n) => (n === 'Einer' ? 'One' : n) + ' of them with a phone.'], [/(Einer|\d+) (?:ist|sind) zu Hause\./, (m, n) => wer(n, 'is', 'are') + ' home.'], [/(Einer|\d+) nicht\.$/, (m, n) => (n === 'Einer' ? 'One' : n) + ' not.'],
    [/^(\d+) Abende ansehen$/, 'View $1 evenings'], [/^(\d+) Abende\.$/, '$1 evenings.'], [/^Zusammen fehlt euch nur noch: (.+)\.$/, (m, l) => 'Together you’re only missing: ' + l.split(/, | und /).map(x => UI[x] || x).join(', ') + '.'], [/^Mein Freitag:/, 'My Friday:'],
    [/^Du hast (eine Sekunde|(\d+) Sekunden) gebraucht\.$/, (m, a, n) => 'It took you ' + (n ? n + ' seconds' : 'one second') + '.'], [/^(Eine Minute|(\d+) Minuten) lang hast du widerstanden\. Dann doch\.$/, (m, a, n) => 'You resisted for ' + (n ? n + ' minutes' : 'one minute') + '. Then you gave in.'],
    [/^von (\d+) Fenstern hell$/, 'of $1 windows lit'], [/, noch dunkel$/, ', still dark'], [/^(\d+) Sekunden?\.$/, (m, n) => mz(n, 'second', 'seconds') + '.'], [/^(\S+) (Sekunden?)\. (Einmal|Zweimal|Dreimal|Viermal) hat es gebrummt\.$/, (m, n, s, z) => n + (n === '1' ? ' second. ' : ' seconds. ') + 'It buzzed ' + UI[z].toLowerCase() + '.'],
    [/^Sekunden\. (Einmal|Zweimal|Dreimal|Viermal) hat es gebrummt\.$/, (m, z) => 'seconds. It buzzed ' + UI[z].toLowerCase() + '.'], [/^(\d+) von$/, '$1 of'], [/\bvon (\d+)$/, 'of $1'],
    [/^(\d+)-mal war gar nichts\.$/, (m, n) => mz(n, 'time', 'times') + ' there was nothing.'], [/^(\d+) am Handy$/, '$1 on their phones'], [/^Wird gespeichert … (\d+) %$/, 'Saving … $1%'], [/^Offline speichern \((\d+) MB\)$/, 'Save offline ($1 MB)'], [/^(\d+) Seiten • ([\d,]+) MB • PDF$/, '$1 pages • 2.1 MB • PDF'], [/^(\d+) ungelesene Nachricht(?:en)?$/, (m, n) => mz(n, 'unread message', 'unread messages')],
    [/🎤 Sprachnachricht/, '🎤 Voice message'], [/📷 Foto\b/, '📷 Photo'], [/^Zuletzt geschaut: gerade eben$/, 'Last checked: just now'], [/^Zuletzt geschaut:/, 'Last checked:'], [/^Zuletzt online/, 'Last seen'], [/\bvor (\d+) Minuten?\b/g, (m, n) => mz(n, 'minute', 'minutes') + ' ago'],
    [/^(.+) hat eine Story gepostet$/, '$1 added to their story'], [/^(\d+) von 3 Enden$/, '$1 of 3 endings'], [/^(\d+)-mal$/, (m, n) => mz(n, 'time', 'times')], [/^… und noch (\d+)\.$/, '… and $1 more.'],
    [/^Alle ([\d.,]+) Kommentare ansehen$/, 'View all $1 comments'],
    [/^§ (\d+)$/, 'Section $1'], [/\b(\d{1,2})\. (Januar|Februar|Dezember)\b/g, (m, d, mo) => d + ' ' + MONAT[mo]], [new RegExp('\\b' + T + '(?=\\b|$)', 'g'), (m, d) => TAG[d]],
    [/\b(Mo|Di|Mi|Do|Fr|Sa|So)(?:\.,|\.|,)? (?=\d)/g, (m, d) => TK[d] + ' '], [/(\d{1,2}:\d{2}) Uhr\b/g, '$1'], [/\b(\d{1,2}) Uhr\b/g, '$1:00'],
  ];
  const AUSSEN = '#z-sprachek,#probemenue,#probeknopf,#rundkarte,#rundspalte,#sprungmenue,#sprungknopf,#debug,#fehlerknopf,#fehlerbox,#stoppuhr,script,style';
  const offen = new Set();   // zum Prüfen: was noch deutsch aussieht (t_englisch.py)
  const DEUTSCH = /[äöüßÄÖÜ„]|\b(der|die|das|und|ist|nicht|ein|eine|einen|mit|auf|für|von|du|ich|wie|noch|war|hat|dein|deine|kein|keine|mehr|nur|zum|zur|bei|nach|vor|am|im|es|sie|wir|Uhr|Zurück|Weiter|Heute|Gestern)\b/;
  function wort(s) {
    const k = s.trim(); if (!k) return s; let n = UI[k];
    if (n === undefined) { n = k; for (const [rx, zu] of REGELN) n = n.replace(rx, zu); }
    n = n.replace(/„([^“„]*)“/g, '“$1”').replace(/„/g, '“').replace(/‚([^‘‚]*)‘/g, '‘$1’');
    if (n === k) { if (offen.size < 9000 && (navigator.webdriver || DEUTSCH.test(k))) offen.add(k); return s; }
    return s.replace(k, () => n);
  }
  function text(n) { const p = n.parentElement; if (!p || p.closest(AUSSEN)) return; const neu = wort(n.nodeValue); if (neu !== n.nodeValue) n.nodeValue = neu; }
  const istTitel = e => e.childElementCount === 1 && e.childNodes.length === 3 && e.textContent === 'Du verpasst was';
  function titel(e) {   // Du <i>verpasst</i> was
    const [a, k, z] = e.childNodes; a.nodeValue = 'You’re '; k.textContent = 'missing'; if (k.dataset.t) k.dataset.t = 'missing'; z.nodeValue = ' out';
  }
  function geh(w) {
    if (w.nodeType === 3) return text(w); if (w.nodeType !== 1 || w.closest(AUSSEN)) return;
    const l = document.createTreeWalker(w, 5); let n = w;
    while (n) {
      if (n.nodeType === 3) text(n);
      else {
        if (istTitel(n)) titel(n);
        for (const a of ['aria-label', 'placeholder', 'alt', 'title']) if (n.hasAttribute(a)) { const v = n.getAttribute(a), u = wort(v); if (u !== v) n.setAttribute(a, u); }
      }
      n = l.nextNode();
    }
  }
  if (en) {
    ['fillText', 'strokeText', 'measureText'].forEach(n => { const p = CanvasRenderingContext2D.prototype, alt = p[n]; p[n] = function (t, ...r) { return alt.call(this, wort(String(t)), ...r); }; });   // Wochenende als Bild
    document.documentElement.lang = 'en'; document.title = 'You’re missing out.'; geh(document.body);
    new MutationObserver(l => l.forEach(m => { if (m.type === 'characterData') text(m.target); else if (istTitel(m.target)) titel(m.target); else m.addedNodes.forEach(n => { if (n.isConnected) geh(n); }); })).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  return {
    en, offen, wort: s => en ? wort(s) : s,
    // story.txt vor dem Einlesen
    story: t => !en ? t : t.split('\n').map((z, i) => ZEILEN[i] || z).join('\n'),
    // im englischen Text stehen beim Einlesen noch „ “ (daran erkennt das Skript wörtliche Rede), gezeigt werden die englischen Zeichen
    zeichen: t => !en || !t ? t : t.replace(/„([^“„]*)“/g, '“$1”').replace(/„/g, '“').replace(/‚([^‘‚]*)‘/g, '‘$1’'),
    nurKurz() { try { return en && !!sessionStorage.getItem('dvw-nurkurz'); } catch (e) { return false; } },   // Englisch nur wegen der Vorführung, danach wieder Deutsch
    setze(s, kurz) {
      try { kurz ? sessionStorage.setItem('dvw-nurkurz', '1') : sessionStorage.removeItem('dvw-nurkurz'); } catch (e) { }
      let ok = false; try { localStorage.setItem(SPEICHER, s); ok = localStorage.getItem(SPEICHER) === s; } catch (e) { /* kein Speicher */ }
      if (ok && !url) return location.reload();
      const p = new URLSearchParams(location.search); p.set('sprache', s); location.search = p;   // ohne Speicher (oder mit Sprache im Link) steht die Wahl in der Adresse
    },
  };
})();
