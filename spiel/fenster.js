// =====================================================================
//  FENSTER (Probe): ein Haus bei Nacht, jedes Fenster ist ein Moment des Wochenendes. Wo man war, brennt Licht. Der Rest ist verpasst.
//  Texte sind ein Entwurf. s = Szene im Skript, b = Bild, wo = Ausschnitt (background-position), t = Zeile bei Licht, u = Uhrzeit, h = Hinweis bei Dunkelheit.
// =====================================================================
const Fenster = (() => {
  const HAUS = [
    { stock: 'Freitag<br>zu Hause', f: [
      { s: 'SEMINAR_FLASHBACK', b: 'N38a', t: '„Behalt ihn.“', u: 'Irgendwann im Seminar', h: 'Fang einfach an zu spielen.' },
      { s: 'S2_SCHLUMMER', b: 'N02', t: '„einer fehlt noch 👀“', u: 'Freitag, 21:30 Uhr', h: 'Leg dich hin. Nur fünf Minuten.' },
      { s: 'L4B_FENSTER', b: 'L4b', t: 'Irgendwo weit weg Bässe.', u: 'Freitag, 22:38 Uhr', h: 'Lern weiter. Und lass mal Luft rein.' },
      { s: 'ANRUF_FLOW', b: 'K10P', t: '„So fühlt sich das also an.“', u: 'Freitag, 23:38 Uhr', h: 'Fang an zu lernen. Und wenn es brummt: Lass es.' },
      { s: 'B_UEBER', b: 'N1', t: '„WO SEID IHR“', u: 'Freitag, 22:45 Uhr', h: 'Bleib liegen, bis es nicht mehr aufhört.' },
      { s: 'UMDREHEN', b: 'B14', t: '„Das war eigentlich ein Witz.“', u: 'Freitag, unterwegs', h: 'Geh los. Und dreh dich um.' },
    ] },
    { stock: 'Freitag<br>bei Lena', f: [
      { s: 'KUECHE', b: 'N13', t: '„Schön, dass du da bist. Glaub mir.“', u: 'Freitag, in der Küche', h: 'Geh hin. Jonas steht in der Küche.' },
      { s: 'TANZ', b: 'N35b', t: '„Ich geh halt immer zuerst.“', u: 'Freitag, auf der Tanzfläche', h: 'Geh hin. Und trau dich auf die Tanzfläche.' },
      { s: 'BALKON', b: 'N14', t: '„Du bist ja doch gekommen.“', u: 'Freitag, auf dem Balkon', h: 'Geh hin. Draußen ist es leiser.' },
      { s: 'GM_STECKEN', b: 'N34S5', t: '„Montagabend?“', u: 'Samstag, kurz vor zwei', h: 'Balkon. Egal wie oft es vibriert.' },
      { s: 'BAD', b: 'N28', t: 'Ein anderes Wohnzimmer. Andere Leute.', u: 'Freitag, im Bad', h: 'Geh hin. Und lass den Balkon aus.' },
      { s: 'SP1', b: 'FEUER', t: '„Du hast ALLES verpasst.“', u: 'Freitag, nach halb zwölf', h: 'Geh hin. Aber viel zu spät.' },
    ] },
    { stock: 'Nacht und<br>Samstag', f: [
      { s: 'AFTERPARTY', b: 'TIM_FEIER_2', t: 'Eine Stunde ist keine Stunde.', u: 'Samstag, bei Tim', h: 'Alle Wege führen zu Tim.' },
      { s: 'NACHT_ZUHAUSE', b: 'N1L', t: 'Ich schlafe nicht. Ich warte.', u: 'Samstag, nach Mitternacht', h: 'Bleib den ganzen Abend zu Hause.' },
      { s: 'MONOLOG', b: 'N02D', t: '„Ach, Lynn …“', u: 'Samstag, mitten in der Nacht', h: 'Geh hin. Und danach nach Hause.' },
      { s: 'M4_ANSCHAUEN', b: 'N29', t: 'Lynns Story. Vor einer Minute.', u: 'Samstag, am Vormittag', h: 'Am Morgen danach postet Lynn etwas.' },
      { s: 'SAMSTAG_1420', b: 'SO_ICH', t: '„… mein Kopf …“', u: 'Samstag, 14:20 Uhr', h: 'Geh mit zu Tim. Und wach auf.' },
      { s: 'SA_STORY', b: 'SA2', t: '„party nummer 5“', u: 'Samstag, 23:10 Uhr', h: 'Mia feiert am Samstag weiter.' },
    ] },
    { stock: 'Sonntag und<br>Montag', f: [
      { s: 'SO4_STORYS', b: 'N32a', t: 'Lena hat etwas hinzugefügt.', u: 'Sonntag, am Abend', h: 'Lern am Sonntag. Und dreh dann das Handy um.' },
      { s: 'SB', b: 'SO1a', t: '„Kommt eh nicht dran.“', u: 'Sonntag, 9:00 Uhr', h: 'Freitag im Bett oder bei Tim. Dann kommt der Sonntag.' },
      { s: 'SN_FICK', b: 'N09D', t: '„fickt euch einfach“', u: 'Sonntag, 22:40 Uhr', h: 'Sonntagnacht. Die Lerngruppe. Kein Plan vom Stoff.' },
      { s: 'TWIST_SCHLUSS', b: 'N09T', t: '„du verpasst was.“', u: 'Montag, nach der Prüfung', h: 'Schau aufs Handy. Oft.' },
      { s: 'ENDE_PIZZA', b: 'N37', t: '„Für alle Fälle.“', u: 'Montag, vor der Tür', h: 'Lass das Handy meistens liegen.' },
      { s: 'ENDE_LYNN', b: 'N34Z3', t: '„Traust du dich nächstes Mal?“', u: 'Montag, 19:30 Uhr', h: 'Es gibt einen Montagabend. Frag Lynn.' },
    ] },
  ];
  const ALLE = HAUS.flatMap(r => r.f), SZENEN = new Set(ALLE.map(f => f.s));
  let el = null, api = null, zeit = [];
  const gesehen = f => !!(api.S().szenen || {})[f.s], klang = (n, vol) => { if (typeof Ton !== 'undefined' && Ton.bereit) Ton.spiele(n, { vol }); };
  const spaeter = (fn, ms) => zeit.push(setTimeout(fn, ms));
  function zahl(n) { el.querySelector('.fe-zahl').innerHTML = `<b>${n}</b> von ${ALLE.length} Fenstern hell`; }
  function sag(f) {
    const z = el.querySelector('.fe-sag'); if (!f) { z.innerHTML = '<span class="fe-leise">Wo Licht brennt, warst du.</span>'; return; }
    z.innerHTML = gesehen(f) ? `<b>${f.t}</b><span class="fe-leise">${f.u}</span>` : `<b>Verpasst.</b><span>${f.h}</span>`;
  }
  function gross(f) {
    const g = el.querySelector('.fe-gross'); g.querySelector('.fe-bild').style.backgroundImage = `url(${BILDER[f.b].datei})`; g.querySelector('.fe-text').innerHTML = `<b>${f.t}</b><span>${f.u}</span>`;
    g.classList.add('an'); klang('klick', .5); g.querySelector('button').focus({ preventScroll: true });
  }
  const zu = () => { const g = el.querySelector('.fe-gross'); if (!g.classList.contains('an')) return false; g.classList.remove('an'); return true; };
  function baue() {
    const h = el.querySelector('.fe-haus');
    h.innerHTML = HAUS.map((r, i) => `<div class="fe-reihe"><div class="fe-stock">${r.stock}</div>${r.f.map((f, j) => `<button type="button" class="fe-f" data-i="${i * 6 + j}"><i style="background-image:url(${BILDER[f.b].datei})"></i></button>`).join('')}</div>`).join('');
    h.querySelectorAll('.fe-f').forEach(b => {
      const f = ALLE[+b.dataset.i], tipp = ev => { ev.stopPropagation(); if (b.classList.contains('hell')) gross(f); else { sag(f); b.classList.remove('fe-wackel'); void b.offsetWidth; b.classList.add('fe-wackel'); } markiere(b); };
      b.onclick = tipp; b.onmouseenter = b.onfocus = () => { if (!b.classList.contains('an')) sag(f); };
    });
    el.querySelector('.fe-gross').addEventListener('click', ev => { ev.stopPropagation(); zu(); });
    addEventListener('keydown', ev => {
      if (!el.classList.contains('an')) return;
      if (ev.key === 'Escape' && zu()) return;
      const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 6, ArrowUp: -6 }[ev.key]; if (!d || el.querySelector('.fe-gross.an')) return;
      const a = document.activeElement, i = a && a.classList.contains('fe-f') ? +a.dataset.i + d : 0, z = el.querySelectorAll('.fe-f')[i]; if (z) { ev.preventDefault(); z.focus({ preventScroll: true }); }
    });
  }
  const markiere = b => { el.querySelectorAll('.fe-f.wahl').forEach(x => x.classList.remove('wahl')); if (b) b.classList.add('wahl'); };
  return {
    SZENEN,
    oeffnen(ziel, schnitt) {   // was seit dem letzten Mal dazugekommen ist, geht eins nach dem anderen an
      el = ziel; api = schnitt; zeit.forEach(clearTimeout); zeit = []; if (!el.dataset.fertig) { el.dataset.fertig = 1; baue(); }
      zu(); markiere(null); sag(null); const alt = new Set(api.S().fenster || []), knoepfe = [...el.querySelectorAll('.fe-f')], neu = []; let n = 0;
      knoepfe.forEach((b, i) => { const f = ALLE[i], da = gesehen(f), war = da && alt.has(f.s); b.classList.toggle('hell', war); if (war) n++; else if (da) neu.push(b); b.setAttribute('aria-label', da ? f.t : 'Verpasst'); });
      zahl(n); const takt = neu.length > 12 ? 170 : 300;
      neu.forEach((b, i) => spaeter(() => { b.classList.add('hell'); zahl(++n); klang('lichtschalter', .35); }, 900 + i * takt));
      api.S().fenster = ALLE.filter(gesehen).map(f => f.s); api.sichern && api.sichern();
    },
    schliessen() { zeit.forEach(clearTimeout); zeit = []; },
    zahl: () => ALLE.filter(gesehen).length, von: ALLE.length,
  };
})();
