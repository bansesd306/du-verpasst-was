// =====================================================================
//  PROBE-MENÜ (nur Testversion): jeder Vorschlag und jede Idee mit Schalter und „Ansehen“ (springt direkt zur Stelle).
//  „Nehmen“/„Weglassen“ schreibt Philips Entscheidung in die Datenbank des Test-Links (entscheidung/<kürzel>, dazu entscheidung/notiz) und aufs Gerät.
//  Lesen: db_list, Sammlung „entscheidung“; bauen mit PROBE_FEST (docs/PROBE.md).
// =====================================================================
(() => {
  if (typeof TESTMODUS === 'undefined' || !TESTMODUS) return;
  const knopf = document.createElement('button'), panel = document.createElement('div');
  knopf.id = 'probeknopf'; knopf.type = 'button'; knopf.textContent = 'Probe'; knopf.title = 'Vorschläge und Ideen an- und ausschalten';
  panel.id = 'probemenue'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Probe');
  const mitText = x => `Man sieht es nur zusammen mit „${Probe.LISTE.find(y => y.k === x.mit).t}“.`;   // mit: ohne diesen anderen Punkt bleibt er unsichtbar
  const zeile = x => `<div class="pm-z${x.bild ? ' pm-fest' : ''}" data-k="${x.k}"><div class="pm-o"><label class="pm-s">${x.bild ? '' : `<input type="checkbox"${Probe.an(x.k) ? ' checked' : ''}><i></i>`}<span><b>${x.t}${x.rat ? ' <em>empfohlen</em>' : ''}</b><small>${x.i}</small>${x.mit ? `<small class="pm-mit">${mitText(x)}</small>` : ''}</span></label>${x.los ? '<button type="button" class="pm-los">Ansehen</button>' : ''}</div>${x.bild ? `<img class="pm-bild" src="${x.bild}" alt="Vorschaubild" loading="lazy" width="300" height="158">` : ''}
    <div class="pm-e" role="group" aria-label="${x.t}: Entscheidung"><button type="button" data-w="ja" aria-pressed="false">Nehmen</button><button type="button" data-w="nein" aria-pressed="false">Weglassen</button></div></div>`;
  const liste = art => Probe.LISTE.filter(x => x.art === art).map(zeile).join('');
  panel.innerHTML = `<div class="pm-kopf"><b>Probe</b><button type="button" class="pm-zu" aria-label="Schließen">✕</button></div>
    <p class="pm-info">Das hier ist nur zum Ausprobieren. Das Spiel selbst ist unverändert. Mit „Nehmen“ oder „Weglassen“ entscheidest du, was fest ins Spiel kommt. Umentscheiden geht jederzeit.</p><div class="pm-rund"><button type="button" class="pm-los2 pm-kurz" data-tour="zwoelf">Die zwölf stärksten</button><button type="button" class="pm-los2 pm-kurz" data-tour="neu">Die zehn neuen</button><button type="button" class="pm-los2 pm-kurz" data-tour="danach">Neu seit dem Film</button><button type="button" class="pm-los2 pm-lang">Alles</button><span>Rundgang: ein Punkt nach dem anderen. Du nimmst es oder lässt es weg, aufhören geht jederzeit.</span></div><div class="pm-rat"><p class="pm-stand" role="status"></p><button type="button" class="pm-ja">Alle empfohlenen nehmen</button></div>
    <div class="pm-fass" role="group" aria-label="So spielt das Spiel gerade"><b>So spielt es gerade:</b><button type="button" data-f="aus">Wie bisher</button><button type="button" data-f="fuenf">Mit den fünf wichtigsten</button><button type="button" data-f="rat">Mit den empfohlenen</button><button type="button" data-f="alles">Mit allem</button><button type="button" data-f="ich">Mit meiner Auswahl</button></div>
    <h3>Vorschläge aus dem Bericht</h3>${liste('Vorschlag')}<h3>Neue Ideen</h3>${liste('Idee')}<h3>Neue Szenen</h3><p class="pm-info">Die Texte sind Entwürfe. Diese Punkte nimmst du einzeln, der Knopf oben lässt sie aus.</p>${liste('Inhalt')}
    <h3>Noch etwas?</h3><textarea class="pm-notiz" rows="4" aria-label="Notiz" placeholder="Was soll anders sein? Tippen oder sprechen."></textarea>`;
  document.body.appendChild(knopf); document.body.appendChild(panel);
  const halt = e => e.stopPropagation();
  [knopf, panel].forEach(el => ['pointerdown', 'pointerup', 'mousedown', 'touchend', 'click'].forEach(t => el.addEventListener(t, halt)));
  let e = {};
  // Fünf fertige Fassungen auf einen Tipp. „Mit meiner Auswahl“ ist das Spiel, wie es mit Philips „Nehmen“ gebaut würde.
  const schaltbar = Probe.LISTE.filter(x => !x.bild), FASSUNG = { aus: () => false, fuenf: x => ['breit', 'kraft', 'jonashandy', 'freitag', 'band'].includes(x.k), rat: x => x.rat && x.art !== 'Inhalt', alles: () => true, ich: x => (e[x.k] || {}).w === 'ja' };
  const beschrifte = () => { const meine = schaltbar.some(FASSUNG.ich); let schon = false;   // gleichen sich zwei Fassungen, ist nur eine markiert
    ['ich', 'aus', 'fuenf', 'rat', 'alles'].forEach(f => { const b = panel.querySelector(`[data-f="${f}"]`), jetzt = !schon && (f !== 'ich' || meine) && schaltbar.every(x => Probe.an(x.k) === !!FASSUNG[f](x)); schon = schon || jetzt; b.setAttribute('aria-pressed', String(jetzt)); if (f === 'ich') b.disabled = !meine; }); };
  const zu = () => { panel.classList.remove('an'); knopf.focus({ preventScroll: true }); };
  knopf.onclick = () => panel.classList.toggle('an');
  panel.querySelector('.pm-zu').onclick = zu;
  addEventListener('keydown', e => { if (e.key === 'Escape' && panel.classList.contains('an')) zu(); });
  function setze(k, an) {
    const mit = an && (Probe.LISTE.find(x => x.k === k) || {}).mit; if (mit && !Probe.an(mit)) { Probe.setze(mit, true); panel.querySelector(`.pm-z[data-k="${mit}"] input`).checked = true; }
    Probe.setze(k, an); Rahmen.probeKnoepfe(); beschrifte(); }
  panel.querySelector('.pm-fass').addEventListener('click', ev => { if (ev.target.dataset.f) fassung(ev.target.dataset.f); });
  function fassung(f) {
    schaltbar.forEach(x => { const an = !!FASSUNG[f](x); panel.querySelector(`.pm-z[data-k="${x.k}"] input`).checked = an; if (Probe.an(x.k) !== an) Probe.setze(x.k, an); }); Rahmen.probeKnoepfe(); beschrifte();
  }
  panel.addEventListener('change', e => { const z = e.target.matches('input') && e.target.closest('.pm-z'); if (z) setze(z.dataset.k, e.target.checked); });
  // ---------------- Entscheidungen ----------------
  const MERK = 'duverpasstwas_entscheidung', stand = panel.querySelector('.pm-stand'), notiz = panel.querySelector('.pm-notiz');
  let db = null, laeuft = false; try { e = JSON.parse(localStorage.getItem(MERK)) || {}; } catch (x) { }   // e[kürzel] = { w: 'ja' | 'nein' | '', wann, da: schon in der Datenbank }
  const jaKnopf = panel.querySelector('.pm-ja'); let eben = null;   // eben = gerade gemeinsam genommene Kürzel, solange „Rückgängig“ möglich ist
  const merke = () => { try { localStorage.setItem(MERK, JSON.stringify(e)); } catch (x) { } };
  function zeige(hinweis) {
    panel.querySelectorAll('.pm-e button').forEach(b => b.setAttribute('aria-pressed', String(((e[b.closest('.pm-z').dataset.k] || {}).w || '') === b.dataset.w)));
    panel.querySelectorAll('.pm-mit').forEach(m => { const x = Probe.LISTE.find(y => y.k === m.closest('.pm-z').dataset.k), w = k => (e[k] || {}).w; m.classList.toggle('fehlt', w(x.k) === 'ja' && w(x.mit) !== 'ja'); });
    if (document.activeElement !== notiz) notiz.value = (e.notiz || {}).w || '';
    const n = Probe.LISTE.filter(x => (e[x.k] || {}).w).length; jaKnopf.textContent = eben ? 'Rückgängig machen' : 'Alle empfohlenen nehmen'; jaKnopf.hidden = !eben && !Probe.LISTE.some(x => x.rat && x.art !== 'Inhalt' && !(e[x.k] || {}).w); stand.textContent = `${n} von ${Probe.LISTE.length} entschieden.` + (hinweis ? ' ' + hinweis : ''); beschrifte();
  }
  async function schicke() {   // alles, was noch nicht in der Datenbank steht, nacheinander
    if (laeuft) return; laeuft = true; let ok = true;
    try {
      if (!db && window.claude && claude.use) db = await claude.use('db');
      for (const k of Object.keys(e)) { const x = e[k]; if (x.da) continue; if (!db) { ok = false; break; }
        const wann = x.wann; await db.doc('entscheidung/' + k).set({ k, titel: (Probe.LISTE.find(y => y.k === k) || { t: 'Notiz' }).t, wahl: x.w, wann }); if (e[k].wann === wann) { e[k].da = true; merke(); } }
    } catch (x) { ok = false; db = null; }
    laeuft = false; const offen = Object.values(e).some(x => !x.da);
    if (ok && offen) return schicke(); zeige(offen ? 'Auf diesem Gerät gemerkt.' : Object.keys(e).length ? 'Gespeichert.' : '');
  }
  function entscheide(k, w) { if (k !== 'notiz') eben = null; e[k] = { w, wann: Date.now() }; merke(); zeige('Wird gespeichert …'); schicke(); }
  async function hole() {   // Entscheidungen von einem anderen Gerät: das Neuere gilt
    try { if (!db && window.claude && claude.use) db = await claude.use('db'); if (!db) return; const s = await db.collection('entscheidung').get();
      s.docs.forEach(d => { const x = d.data(); if (x && x.k && x.wann > ((e[x.k] || {}).wann || 0)) e[x.k] = { w: x.wahl, wann: x.wann, da: true }; }); merke(); } catch (x) { db = null; }
    schicke();
  }
  let geholt = false; knopf.addEventListener('click', () => { if (!geholt) { geholt = true; hole(); } else if (Object.values(e).some(x => !x.da)) schicke(); }); zeige('');
  panel.addEventListener('click', ev => { const b = ev.target.closest('.pm-e button'); if (!b) return; const k = b.closest('.pm-z').dataset.k; entscheide(k, (e[k] || {}).w === b.dataset.w ? '' : b.dataset.w); });
  jaKnopf.addEventListener('click', () => {   // nimmt nur, wozu noch nichts entschieden ist
    const wann = Date.now(), alle = eben || Probe.LISTE.filter(x => x.rat && x.art !== 'Inhalt' && !(e[x.k] || {}).w).map(x => x.k), w = eben ? '' : 'ja'; eben = eben ? null : alle;
    alle.forEach(k => { e[k] = { w, wann }; }); merke(); zeige('Wird gespeichert …'); schicke();
  });
  let tippt = 0; notiz.addEventListener('input', () => { clearTimeout(tippt); tippt = setTimeout(() => entscheide('notiz', notiz.value.trim()), 900); });
  notiz.addEventListener('blur', () => { if (notiz.value.trim() !== ((e.notiz || {}).w || '')) { clearTimeout(tippt); entscheide('notiz', notiz.value.trim()); } });
  panel.addEventListener('keydown', ev => { if (ev.key !== 'Escape') ev.stopPropagation(); });   // Leertaste in der Notiz soll das Spiel nicht weiterschalten
  // Vorführungen, für die es keine passende Szene zum Hinspringen gibt
  // Verzögerte Schritte einer Vorführung (dann statt setTimeout) verfallen, sobald die nächste anfängt oder das Spiel neu startet. Sonst ging z. B. der Verlauf mitten in der nächsten auf
  let schritte = []; const dann = (f, ms) => { const nr = Spiel._debug.verlauf(); schritte.push(setTimeout(() => { if (nr === Spiel._debug.verlauf()) f(); }, ms)); }, vorfuehren = k => { schritte.forEach(clearTimeout); schritte = []; Aufhoeren.zu(); Lesen.zu(); Rahmen.vorRaeumen(); VOR[k](); };   // offene Kästen und angefangene Seiten lagen sonst über der nächsten Vorführung
  const zehnVon = [6, 3, 1]; let zehnNr = 0, balkenNr = 0;
  const VOR = {
    name: () => Spiel._debug.neustart('PROBE_NAME', null, true),
    wegnicken: () => Spiel._debug.neustart('PROBE_WEGNICKEN', null, true),
    mund: () => Spiel._debug.neustart('PROBE_MUND', null, true),
    blinzeln: () => Spiel._debug.neustart('PROBE_BLINZELN', null, true),
    zittern: () => Spiel._debug.neustart('PROBE_ZITTERN', null, true),
    schnitt: () => Spiel._debug.neustart('PROBE_SCHNITT', null, true),
    ort: () => Spiel._debug.neustart('PROBE_ORT', null, true),
    fenster: () => Spiel._debug.neustart('PROBE_FENSTER', null, true),
    regen: () => Spiel._debug.neustart('PROBE_REGEN', null, true),
    vorspann: () => { try { sessionStorage.setItem('dvw-vorspann', 1); } catch (e) { } location.reload(); },
    tiefe: () => Spiel._debug.neustart('PROBE_TIEFE', null, true),
    spuren: () => Rahmen.spurenVor(),
    glanz: () => Rahmen.glanzVor(),
    hochkant: () => { Hochkant.vergiss(); Spiel._debug.neustart('PROBE_HOCHKANT', null, true); },
    schein: () => Spiel._debug.neustart('PROBE_SCHEIN', null, true),
    nurdu: () => Spiel._debug.neustart('PROBE_NURDU', null, true),
    tuerauf: () => Spiel._debug.neustart('PROBE_TUERAUF', null, true),
    sog: () => Spiel._debug.neustart('PROBE_SOG', null, true),
    eilig: () => Spiel._debug.neustart('PROBE_EILIG', null, true),
    keiner: () => Spiel._debug.neustart('PROBE_KEINER', null, true),
    zuletzt: () => Spiel._debug.neustart('PROBE_ZULETZT', null, true),
    nudeln: () => Spiel._debug.neustart('PROBE_NUDELN', null, true),
    ergebnis: () => Spiel._debug.neustart('ERGEBNIS', null, true),
    zuspaet: () => Spiel._debug.neustart('PROBE_ZUSPAET', null, true),
    erinnerung: () => Spiel._debug.neustart('PROBE_ERINNERUNG', null, true),
    breit: () => Spiel._debug.neustart('PROBE_BREIT', null, true),
    doppelpunkt: () => Spiel._debug.neustart('PROLOG', null, true),
    uhrwerk: () => Spiel._debug.neustart('PROBE_UHRWERK', null, true),
    zerfall: () => Spiel._debug.neustart('PROBE_ZERFALL', null, true),
    textspiel: () => Spiel._debug.neustart('PROBE_TEXT', null, true),
    folgen: () => Spiel._debug.neustart('PROBE_FOLGEN', null, true),
    kreis: () => Spiel._debug.neustart('PROBE_KREIS', null, true),
    nachhall: () => Spiel._debug.neustart('PROBE_NACHHALL', null, true),
    feed: () => Spiel._debug.neustart('PROBE_FEED', null, true),
    live: () => Spiel._debug.neustart('PROBE_LIVE', null, true),
    abspann: () => { Rahmen.start(false); dann(() => document.querySelector('#z-menue [data-t="Mitwirkende"]').click(), 900); },
    uhrzeit: () => Rahmen.echtzeitVor(),
    woanders: () => Rahmen.echtzeitVor({ woanders: 3 }),
    hinter: () => { Rahmen.start(false); Rahmen.hinterZeigen(); },
    storykarte: () => { Rahmen.start(false); Rahmen.storyZeigen({ ende: 'Montagabend', enden: 2, zahl: 14, leer: 9, verpasst: ['Lena heult bei Happy Birthday', 'Die Feuerlöscher-Eskalation', 'Mias Crashout auf der Tanzfläche'], lynn: false }); },
    zugleich: () => { Rahmen.start(false); Rahmen.zugleichZeigen('vor'); },
    alle: () => { Rahmen.start(false); Rahmen.alleZeigen('vor'); },
    falle: () => Rahmen.falleVor(),
    haus: () => { Rahmen.start(false); Rahmen.fensterZeigen(true); },
    vorspulen: () => { Spiel._debug.spulKennen('K1', 'S18_A'); Spiel._debug.neustart('K1', null, true); },
    lesen: () => { Rahmen.start(false); dann(Lesen.oeffnen, 900); },
    atem: () => Spiel._debug.neustart('PROBE_ATEM', null, true),
    lenahandy: () => { Rahmen.start(false); Rahmen.handysZeigen('alle'); },   // erst die Handys auf dem Tisch, dort eins antippen
    jonashandy: () => Spiel._debug.neustart('EPILOG_JONAS', null, true),
    miahandy: () => Spiel._debug.neustart('EPILOG_MIA', null, true),
    hinein: () => Spiel._debug.neustart('PROBE_HINEIN', null, true),
    band: () => Rahmen.bandVor(),
    zimmer: () => Rahmen.zimmerVor(),
    album: () => Rahmen.albumVor(),
    freitag: () => Spiel._debug.neustart('FREITAG_NEU', null, true),
    kraft: () => Spiel._debug.neustart('PROBE_KRAFT', null, true),
    umdrehen: () => Spiel._debug.neustart('HEIMWEG', V => { V.uhr = 1480; V.uhr_zeigen = true; V.typ = 'party'; V.lynn = 'geschaut'; V.treppe = true; }, true),
    gehen: () => Spiel._debug.neustart('W0', V => { V.uhr = 1330; V.uhr_zeigen = true; V.abmarsch = 1325; V.weg = 'A'; }, true),
    aufhoeren: () => { Spiel._debug.neustart('PROBE_LICHT', null, true); dann(() => { document.getElementById('verlaufknopf').click(); dann(() => { const b = document.querySelector('#verlauf .v-auf'); if (b) b.click(); }, 1900); }, 4200); },
    spielstand: () => { Spiel._debug.neustart('K1', null, true); dann(() => { document.getElementById('verlaufknopf').click(); dann(() => { const b = document.querySelector('#verlauf .v-platz'); if (b) b.click(); }, 1500); }, 5200); },
    ueberlauf: () => Spiel._debug.neustart('B_UEBER', V => { V.weg = 'B'; V.uhr = 1365; V.uhr_zeigen = true; }, true),
    buch: () => Spiel._debug.neustart('PROBE_BUCH', V => { V.uhr = 1290; V.uhr_zeigen = true; }, true),
    daneben: () => Spiel._debug.neustart('PROBE_DANEBEN', V => { V.uhr = 1355; V.uhr_zeigen = true; V.typ = 'party'; V.balkon = true; V.ankunft = 1300; }, true),
    chatlog: () => {
      Spiel._debug.neustart('PROBE_CHATLOG', V => { V.uhr = 1408; V.uhr_zeigen = true; V.typ = 'party'; }, true);
      const n = (n, t, u, b) => ({ n, t, u, b }), nr = Spiel._debug.verlauf([
        { n: '', t: 'Freitag. 22:46. Noch 58 Stunden.', k: 1, u: 1366 }, n('Jonas', '„Schön, dass du da bist. Glaub mir.“', 1370, 'N13'), n('Ich', '„Du bist so hacke.“', 1370, 'N13'), n('Jonas', '„Ich mein’s ernst.“', 1370, 'N13'), n('Ich', '„… Ich weiß.“', 1370, 'N13'),
        n('', 'Tim lässt sein Bier auf Lenas Teppich fallen.', 1380, 'N30'), n('Jonas', '„Der ist so dicht, der kann nix dafür.“', 1380, 'N30'), { n: '', t: '… doch. § 827 Satz 2.', g: true, u: 1381, b: 'N30' }, { n: '', t: 'Ich sag doch, ich versteh’s.', g: true, u: 1381, b: 'N30' },
        n('Lynn', '„Na, der Stift.“', 1404, 'N14'), n('Ich', '„Ach so. Klar hab ich den noch.“', 1404, 'N14'), n('Lynn', '„Und? Schon alle vier Farben durch?“', 1405, 'N14'), n('Ich', '„Rot ist fast leer.“', 1405, 'N14'), { w: ['„Ignorieren.“', '„Nur kurz schauen.“'], i: 1, u: 1406, b: 'N14' }]);
      const w = setInterval(() => { if (nr !== Spiel._debug.verlauf()) return clearInterval(w); if (!document.querySelector('#weiter.an')) return; clearInterval(w); document.getElementById('verlaufknopf').click(); }, 200);
    },
    englisch: () => Sprache.setze(Sprache.en ? 'de' : 'en', !Sprache.en),
    dran: () => Spiel._debug.neustart('PROBE_DRAN', V => { V.uhr = 4865; V.uhr_zeigen = true; V.typ = 'party'; }, true),
    endlos: () => Spiel._debug.neustart('PROBE_ENDLOS', V => { V.uhr = 1518; V.uhr_zeigen = true; V.typ = 'party'; }, true),
    nachbild: () => Spiel._debug.neustart('PROBE_NACHBILD', V => { V.uhr = 4427; V.uhr_zeigen = true; V.typ = 'party'; }, true),
    neid: () => Spiel._debug.neustart('PROBE_NEID', V => { V.uhr = 1418; V.uhr_zeigen = true; V.typ = 'party'; }, true),
    volumen: () => Spiel._debug.neustart('PROBE_VOLUMEN', V => { V.uhr = 1580; V.uhr_zeigen = true; V.typ = 'zuhause'; V.weg = 'B'; }, true),
    zwei: () => Spiel._debug.neustart('PROBE_ZWEI', V => { V.uhr = 1296; V.uhr_zeigen = true; V.typ = 'party'; V.mama = true; }, true),
    balken: () => { const f = [['zuhause', 'B', 7, 0], ['gluecklich', 'A', 1, 6], ['party', 'A', 5, 3], ['zuhause', 'A', 3, 6], ['afterparty', 'A', 2, 3]][balkenNr++ % 5]; Spiel._debug.neustart('PROBE_BALKEN', V => { [V.typ, V.weg, V.punkte, V.lernstand] = f; }, true); },
    zehn: () => { const l = zehnVon[zehnNr++ % 3]; Spiel._debug.neustart('PROBE_ZEHN', V => { V.uhr = 5030; V.uhr_zeigen = true; V.typ = 'zuhause'; V.weg = l > 3 ? 'A' : 'B'; V.lernstand = l; }, true); },   // jedes Mal die nächste Fassung: viel, mittel, wenig gelernt
    dienstag: () => Spiel._debug.neustart('PROBE_DIENSTAG', V => { V.uhr = 5490; V.uhr_zeigen = true; V.typ = 'gluecklich'; }, true),
    spalt: () => Spiel._debug.neustart('PROBE_SPALT', V => { V.uhr = 1415; V.uhr_zeigen = true; V.typ = 'party'; }, true),
    beide: () => Spiel._debug.neustart('PROBE_BEIDE', V => { V.uhr = 1415; V.uhr_zeigen = true; V.typ = 'party'; }, true),
    suche: () => Spiel._debug.neustart('PROBE_SUCHE', V => { V.uhr = 1514; V.uhr_zeigen = true; V.typ = 'party'; }, true),
    hinterdir: () => Spiel._debug.neustart('PROBE_HINTERDIR', null, true),
    flur: () => Spiel._debug.neustart('PROBE_FLUR', V => { V.uhr = 4840; V.uhr_zeigen = true; V.typ = 'zuhause'; V.weg = 'B'; V.lernstand = V.LERN_MITTEL; }, true),
    saal: () => Spiel._debug.neustart('PROBE_SAAL', V => { V.uhr = 4860; V.uhr_zeigen = true; }, true),
    tuerlicht: () => Spiel._debug.neustart('PROBE_TUER', null, true),
    vormittag: () => Spiel._debug.neustart('PROBE_VORMITTAG', V => { V.uhr_zeigen = true; }, true),
    schon: () => Spiel._debug.neustart('PROBE_SCHON', V => { V.uhr = 1310; V.uhr_zeigen = true; V.typ = 'party'; V.vorSchon = '01'; }, true),
    groesser: () => Spiel._debug.neustart('PROBE_GROESSER', V => { V.uhr = 3480; V.uhr_zeigen = true; V.mehr = { n: 8, ja: 5, vor: 1 }; }, true),
    herz: () => Spiel._debug.neustart('PROBE_HERZ', null, true),
    bescheid: () => Rahmen.echtzeitVor({ bescheid: 1 }),
    hinlegen: () => Spiel._debug.neustart('PROBE_HINLEGEN', null, true),
    tanzen: () => Spiel._debug.neustart('PROBE_TANZEN', null, true),
    serie: () => Spiel._debug.neustart('PROBE_SERIE', null, true),
    akku: () => Spiel._debug.neustart('PROBE_AKKU', null, true),
    licht: () => Spiel._debug.neustart('PROBE_LICHT', null, true),
    selbst: () => Spiel._debug.neustart('PROBE_SELBST', null, true),
    ganzda: () => Spiel._debug.neustart('PROBE_GANZDA', null, true),
    sprachi: () => Spiel._debug.neustart('PROBE_SPRACHI', null, true),
    reaktion: () => Spiel._debug.neustart('PROBE_REAKTION', null, true),
    lynnhandy: () => Spiel._debug.neustart('EPILOG_LYNN', null, true),
  };
  panel.addEventListener('click', e => {
    const b = e.target.closest('.pm-los'); if (!b) return; const k = b.closest('.pm-z').dataset.k, x = Probe.LISTE.find(y => y.k === k);
    Ton.init(); panel.classList.remove('an'); if (x.los !== 'englisch' && Sprache.nurKurz()) { try { sessionStorage.setItem('dvw-danach', x.los); } catch (f) { } Sprache.setze('de'); return; } vorfuehren(x.los);
  });
  // Nach der Vorführung „Auf Englisch“ geht es mit der nächsten wieder auf Deutsch weiter; dafür lädt die Seite neu (N58)
  try { const d = sessionStorage.getItem('dvw-danach'); sessionStorage.removeItem('dvw-danach'); if (d && VOR[d]) { const u = setInterval(() => { if (Rahmen.imMenue()) { clearInterval(u); vorfuehren(d); } }, 200); } } catch (f) { }
  // ---------------- Rundgang: Karte lesen → ansehen (mit Vorher/Nachher) → nehmen oder weglassen → nächste Karte ----------------
  // Der Stand liegt in sessionStorage, weil manche Vorführungen die Seite neu laden (vorspann).
  const RUND = 'dvw-rundgang', VERGLEICH = new Set('gehen umdrehen chatlog licht hinein reaktion breit regen name weich mund blinzeln zittern rascheln blitzhinweis texte folgen kreis nachhall feed live abspann tiefe uhrwerk zerfall textspiel sog schein nurdu tuerauf glanz raumklang leben atem'.split(' '));
  const karte = document.createElement('div'), spalte = document.createElement('div'), html = document.documentElement;
  karte.id = 'rundkarte'; karte.setAttribute('role', 'dialog'); karte.setAttribute('aria-label', 'Rundgang'); spalte.id = 'rundspalte'; spalte.setAttribute('role', 'group'); spalte.setAttribute('aria-label', 'Rundgang');
  document.body.append(karte, spalte); [karte, spalte].forEach(el => { ['pointerdown', 'pointerup', 'mousedown', 'touchend', 'click'].forEach(t => el.addEventListener(t, halt)); el.addEventListener('keydown', halt); });
  let rund = null;   // { liste: Kürzel, i, schau: läuft gerade die Vorführung, war: Schalter vor dem Vergleich (nur solange „Vorher“ läuft) }
  const rundMerke = () => { try { rund ? sessionStorage.setItem(RUND, JSON.stringify(rund)) : sessionStorage.removeItem(RUND); } catch (x) { } };
  const ding = () => Probe.LISTE.find(x => x.k === rund.liste[rund.i]);
  const vergleichEnde = () => { if (rund && rund.war !== undefined) { setze(ding().k, rund.war); const z = panel.querySelector(`.pm-z[data-k="${ding().k}"] input`); if (z) z.checked = rund.war; delete rund.war; } };
  function rundZeigen() {
    html.classList.toggle('rundgang', !!rund); karte.classList.toggle('an', !!rund && !rund.schau); spalte.classList.toggle('an', !!rund && rund.schau); rundMerke(); if (!rund) return;
    const x = ding(), n = `${rund.i + 1} von ${rund.liste.length}`;
    if (!x) {
      const ja = Probe.LISTE.filter(y => (e[y.k] || {}).w === 'ja').length, nein = Probe.LISTE.filter(y => (e[y.k] || {}).w === 'nein').length;
      karte.innerHTML = `<div><h2>${rund.kurz ? `Das waren ${TOUR[rund.kurz][0]}.` : 'Das war alles.'}</h2><p>${ja} genommen, ${nein} weggelassen, ${Probe.LISTE.length - ja - nein} noch offen. Im Menü „Probe“ kannst du alles noch ändern.</p><nav>${rund.kurz && ja + nein < Probe.LISTE.length ? '<button type="button" data-r="rest">Den Rest auch ansehen</button>' : ''}<button type="button" data-r="ende"${ja ? '' : ' class="haupt"'}>Zurück ins Spiel</button>${ja ? '<button type="button" data-r="meine" class="haupt">Mit meiner Auswahl spielen</button>' : ''}</nav></div>`;
    } else if (!rund.schau) karte.innerHTML = `<div><span class="rk-n">${n}</span><button type="button" data-r="ende" class="rk-zu" aria-label="Rundgang beenden">✕</button><h2>${x.t}${x.rat ? ' <em>empfohlen</em>' : ''}</h2><p>${x.i}${x.mit ? ' ' + mitText(x) : ''}</p>${x.bild ? `<img src="${x.bild}" alt="Vorschaubild">` : ''}<nav>${x.los ? `<button type="button" data-r="schau"${rund.fertig ? '' : ' class="haupt"'}>${rund.fertig ? 'Noch mal ansehen' : 'Ansehen'}</button>` : ''}<button type="button" data-r="ja"${rund.fertig ? ' class="haupt"' : ''}>Nehmen</button><button type="button" data-r="nein">Weglassen</button><button type="button" data-r="spaeter" class="leise">Später</button></nav></div>`;
    else spalte.innerHTML = `<b>${x.t}</b>${VERGLEICH.has(x.k) ? `<div class="rs-v"><button type="button" data-r="vorher" aria-pressed="${rund.war !== undefined}">Vorher</button><button type="button" data-r="neu" aria-pressed="${rund.war === undefined}">Neu</button></div>` : '<button type="button" data-r="schau">Noch mal</button>'}<button type="button" data-r="ja" class="ja">Nehmen</button><button type="button" data-r="nein">Weglassen</button><button type="button" data-r="spaeter">Später</button><button type="button" data-r="ende" class="leise">Beenden</button>`;
    const h = karte.querySelector('.haupt'); if (!rund.schau && h) h.focus({ preventScroll: true });
  }
  const gibZurueck = () => { if (rund && rund.geliehen) { setze(rund.geliehen, false); const z = panel.querySelector(`.pm-z[data-k="${rund.geliehen}"] input`); if (z) z.checked = false; delete rund.geliehen; } };   // war der Punkt ausgeschaltet, ist er nur für die Vorführung an
  const schau = () => { const k = ding().k; if (rund.war === undefined && !Probe.an(k)) { rund.geliehen = k; setze(k, true); } Ton.init(); rund.schau = true; rundZeigen(); vorfuehren(ding().los); };
  function weiter() { vergleichEnde(); gibZurueck(); const lief = rund.schau; rund.i++; rund.schau = rund.fertig = false; rundZeigen(); if (Sprache.nurKurz()) return Sprache.setze('de'); if (lief) Spiel._debug.neustart('PROBE_LEER', null, true); }   // PROBE_LEER räumt die Vorführung weg, dahinter bleibt Schwarz
  const TUN = {
    schau, ja() { entscheide(ding().k, 'ja'); weiter(); }, nein() { entscheide(ding().k, 'nein'); weiter(); }, spaeter: weiter,
    vorher() { if (rund.war === undefined) { rund.war = Probe.an(ding().k); setze(ding().k, false); } schau(); }, neu() { vergleichEnde(); setze(ding().k, true); schau(); },
    meine() { fassung('ich'); TUN.ende(); },
    ende() { vergleichEnde(); gibZurueck(); rund = null; rundZeigen(); if (Sprache.nurKurz()) return Sprache.setze('de'); Rahmen.menue(); },
  };
  // Ist die Vorführung zu Ende (@zum_menue), kommt statt des Hauptmenüs wieder die Karte: jetzt nehmen oder weglassen
  const insMenue = Rahmen.menue; Rahmen.menue = function (ruhe) { if (!rund || !rund.schau) return insMenue.call(Rahmen, ruhe); vergleichEnde(); rund.schau = false; rund.fertig = true; rundZeigen(); };
  [karte, spalte].forEach(el => el.addEventListener('click', ev => { const b = ev.target.closest('[data-r]'); if (b && rund) TUN[b.dataset.r](); }));
  // Die beiden kurzen Rundgänge zeigen dasselbe wie die zwei Ideenfilme
  const TOUR = { zwoelf: ['die zwölf stärksten', 'breit hinein selbst kraft hinlegen tanzen bescheid band zugleich spuren jonashandy freitag'.split(' ')], neu: ['die zehn neuen', 'ueberlauf daneben spalt beide hinterdir suche nachbild chatlog flur saal'.split(' ')], danach: ['die neuen seit dem Film', 'hochkant nurdu tuerauf balken gehen schein volumen zwei zehn dienstag neid umdrehen endlos groesser dran schon eilig'.split(' ')] };
  const los = kurz => {   // das Sehenswerte zuerst, nur was noch nicht entschieden ist (ist alles entschieden: alles noch mal)
    const alle = (kurz ? TOUR[kurz][1].map(k => Probe.LISTE.find(x => x.k === k)) : ['Idee', 'Inhalt', 'Vorschlag'].flatMap(a => Probe.LISTE.filter(x => x.art === a)).sort((a, b) => (b.k === 'breit') - (a.k === 'breit'))), offen = alle.filter(x => !(e[x.k] || {}).w);
    if (!geholt) { geholt = true; hole(); }
    rund = { liste: (offen.length ? offen : alle).map(x => x.k), i: 0, schau: false, kurz }; panel.classList.remove('an'); rundZeigen(); Spiel._debug.neustart('PROBE_LEER', null, true);
  };
  panel.querySelectorAll('.pm-kurz').forEach(b => { b.onclick = () => los(b.dataset.tour); }); panel.querySelector('.pm-lang').onclick = TUN.rest = () => los('');
  try { rund = JSON.parse(sessionStorage.getItem(RUND)); if (rund && rund.kurz && !TOUR[rund.kurz]) rund.kurz = 'zwoelf'; } catch (x) { } if (rund) rundZeigen();
})();
