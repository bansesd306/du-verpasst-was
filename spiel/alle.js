// =====================================================================
//  ALLE (Probe): „Der Freitag von allen“ – für Seminar, Schulklasse oder Freundeskreis.
//  Jeder Durchgang ergibt am Ende einen Code aus zehn Zeichen. Einer sammelt alle Codes, fügt sie ein und sieht den Abend von allen auf einmal:
//  jeder Punkt ein Mensch, fünf Orte, elf Uhrzeiten. Der Code enthält nur, wo man wann war und wann das Handy in der Hand war. Es gibt keinen Server.
//  Aufbau: 11 × Ort (Basis 5) · 11 × Handy ja/nein · 5 Bit Streuung (gleicher Code = derselbe Durchgang) · 6 Bit Prüfsumme = 48 Bit, geschrieben in Basis 32.
// =====================================================================
const Alle = (() => {
  const Z = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';   // ohne I, L, O, U: die verwechselt man beim Abschreiben
  const ORTE = ['zuhause', 'weg', 'party', 'balkon', 'tim'];
  const NAME = { zuhause: 'Zu Hause', weg: 'Unterwegs', party: 'Bei Lena', balkon: 'Balkon', tim: 'Bei Tim' };
  const BILD = { zuhause: ['N09', 40], weg: ['HAUS_WEIT', 50], party: ['N32a', 50], balkon: ['N34', 50], tim: ['TIM_FEIER_1', 50] };
  const BREIT = { zuhause: 25, weg: 14, party: 29, balkon: 17, tim: 15 };
  const viele = (n, eins, mehr) => n === 1 ? 'Einer ' + eins : n + ' ' + mehr;
  // Uhrzeiten, an denen etwas passiert (so stehen sie im Skript). Der Satz zählt mit.
  const HALT = [
    [1260, z => z.zuhause === z.n ? 'Alle sitzen am Schreibtisch.' : `${viele(z.zuhause, 'sitzt', 'sitzen')} noch am Schreibtisch.`],
    [1290, z => z.party ? 'Die Ersten klingeln bei Lena.' : 'Bei Lena klingelt es. Von euch ist noch keiner da.'],
    [1320, z => z.zuhause ? `Jonas wettet zehn Euro, dass ${z.zuhause === 1 ? 'einer' : z.zuhause} nicht mehr ${z.zuhause === 1 ? 'kommt' : 'kommen'}.` : 'Jonas verliert zehn Euro.'],
    [1342, z => 'Lena ist live.' + (z.zuhause ? ` ${viele(z.zuhause, 'könnte', 'könnten')} zuschauen.` : '')],
    [1366, z => 'Das Geburtstagslied.' + (z.party ? ` ${viele(z.party, 'singt', 'singen')} mit.` : ' Von euch singt keiner mit.') + (z.balkon ? ` ${viele(z.balkon, 'hört', 'hören')} es durch die Balkontür.` : '')],
    [1386, z => 'Das Gruppenfoto.' + (z.party ? ` ${viele(z.party, 'könnte', 'könnten')} drauf sein.` : ' Ohne euch.')],
    [1422, z => 'Der Feuerlöscher.' + (z.party ? ` ${viele(z.party, 'war', 'waren')} da.` : '') + (z.n - z.party ? ` ${viele(z.n - z.party, 'fragt', 'fragen')} morgen: „was für ein feuerlöscher“` : '')],
    [1440, z => 'Mitternacht.' + (z.balkon ? ` ${viele(z.balkon, 'merkt', 'merken')} es nicht.` : '')],
    [1470, z => z.zuhause ? `${viele(z.zuhause, 'liegt', 'liegen')} im Bett.` + (z.hand ? ` ${z.hand === z.zuhause ? 'Mit Handy' : (z.hand === 1 ? 'Einer' : z.hand) + ' davon mit Handy'}.` : '') : 'Im Bett liegt noch keiner.'],
    [1500, z => z.tim ? 'Bei Tim geht es weiter.' : 'Bei Tim geht es weiter. Ohne euch.'],
    [1560, z => z.zuhause === z.n ? 'Alle sind zu Hause.' : !z.zuhause ? 'Zu Hause ist noch keiner.' : `${viele(z.zuhause, 'ist', 'sind')} zu Hause. ${viele(z.n - z.zuhause, 'nicht', 'nicht')}.`],
  ];
  const N = HALT.length;

  // ---------------- Code ----------------
  const rund = x => { let h = 7; for (const c of JSON.stringify(x)) h = (h * 31 + c.charCodeAt(0)) % 100003; return h; };
  function teile(spur) {
    const wo = m => { let o = 'zuhause'; for (const b of spur.bild) { if (b[0] <= m) o = b[2]; else break; } return Math.max(0, ORTE.indexOf(o)); };
    return { ort: HALT.map(h => wo(h[0])), griff: HALT.map((h, i) => (spur.griff || []).some(g => g >= h[0] - 6 && g < (i + 1 < N ? HALT[i + 1][0] - 6 : h[0] + 30)) ? 1 : 0), salz: rund([spur.bild, spur.griff]) % 32 };
  }
  const summe = t => (t.ort.reduce((a, o, i) => a + o * (i * 7 + 3), 11) + t.griff.reduce((a, g, i) => a + g * (i * 5 + 2), 0) + t.salz * 13) % 64;
  function code(t) {   // zwei Hälften, damit alles in normale Zahlen passt
    let a = 0; t.ort.forEach(o => { a = a * 5 + o; });   // < 5^11 = 48 828 125 → 26 Bit
    let b = 0; t.griff.forEach(g => { b = b * 2 + g; }); b = (b * 32 + t.salz) * 64 + summe(t);   // 11 + 5 + 6 = 22 Bit
    let s = ''; let x = a * 2 ** 22 + b;   // 48 Bit, noch exakt
    for (let i = 0; i < 10; i++) { s = Z[x % 32] + s; x = Math.floor(x / 32); }
    return s.slice(0, 5) + '-' + s.slice(5);
  }
  function lies(s) {
    let x = 0; for (const c of s) { const i = Z.indexOf(c); if (i < 0) return null; x = x * 32 + i; }
    let b = x % 2 ** 22, a = Math.floor(x / 2 ** 22); if (a >= 5 ** N) return null; const pr = b % 64; b = Math.floor(b / 64); const salz = b % 32; b = Math.floor(b / 32);
    const griff = [], ort = []; for (let i = 0; i < N; i++) { griff.unshift(b % 2); b = Math.floor(b / 2); ort.unshift(a % 5); a = Math.floor(a / 5); }
    const t = { ort, griff, salz }; return summe(t) === pr ? t : null;
  }
  function finde(text) {   // Codes aus beliebigem Text fischen, z. B. einem kopierten Gruppenchat; doppelte zählen einmal
    const da = new Map(); for (const m of text.toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').matchAll(/(?:^|[^0-9A-Z])([0-9A-Z]{5})\s?[-–—]\s?([0-9A-Z]{5})(?![0-9A-Z])/g)) { const c = m[1] + m[2], t = lies(c); if (t) da.set(c, t); } return [...da.values()];
  }
  function beispiel() {   // 24 erfundene Abende
    let r = 5; const w = () => (r = (r * 1103 + 377) % 10007) / 10007, muster = ['00000000000', '00000000000', '00000000000', '00000000000', '00000000000', '00000000000', '01222222000', '01222222100', '01223222000', '01223233000', '01233333000', '01223332100', '00122222000', '00012222100', '00012222244', '01222222244', '01223222144', '00001222000', '00000012000', '00000012210', '01222221000', '01222222000', '00122322000', '01232222100'];
    return muster.map(m => ({ ort: [...m].map(Number), griff: [...m].map(o => w() < [.55, .3, .28, .1, .35][o] ? 1 : 0), salz: 0 }));
  }

  // ---------------- Die Seite ----------------
  let el = null, leute = [], punkte = [], mein = -1, i = 0, laeuft = 0, uhrJetzt = HALT[0][0], uhrLauf = 0, schluss = 0, bereich = {};
  const $ = s => el.querySelector(s), uhr = m => { m = Math.round(m) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const klang = (n, o) => { if (typeof Ton !== 'undefined' && Ton.bereit) Ton.spiele(n, o); };
  const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function baue() {
    let x = 0; const felder = ORTE.map(o => { const l = x; x += BREIT[o]; return `<div class="al-ort" data-o="${o}" style="--l:${l}%;--r:${100 - x}%"><img alt="" src="${Probe.datei(BILD[o][0], BILDER[BILD[o][0]].datei)}" style="object-position:${BILD[o][1]}% 50%"><i></i></div>`; }).join('');
    x = 0; const koepfe = ORTE.map(o => { const l = x; x += BREIT[o]; return `<div class="al-kopf" data-o="${o}" style="left:${l}%;width:${BREIT[o]}%"><b>0</b><span>${NAME[o]}</span></div>`; }).join('');
    el.innerHTML = `<div class="al-karte">${felder}${koepfe}<div class="al-leute"></div></div>
      <div class="al-unten"><div class="al-uhr">21:00</div><p class="al-satz" aria-live="polite"></p><div class="al-hand"><i></i><span></span></div></div>
      <div class="al-leiste"><button class="knopf al-zurueck" type="button">Zurück</button><button class="knopf al-pause" type="button"></button><div class="al-halte">${HALT.map((h, k) => `<button type="button" data-k="${k}"><i></i>${uhr(h[0])}</button>`).join('')}</div></div>
      <div class="al-ende"><p></p><p></p><p></p><div><button class="knopf warm al-noch" type="button">Noch mal</button><button class="knopf al-zurueck" type="button">Zurück</button></div></div>
      <div class="al-ein"><div class="al-mein"><h2>Dein Freitag als Code</h2><div class="al-code"></div><p></p><button class="knopf al-kopier" type="button">Code kopieren</button></div>
        <div class="al-alle"><h2>Der Freitag von allen</h2><p>Schickt euch eure Codes. Einer fügt sie hier ein, egal wie durcheinander, auch gleich den ganzen Chat.</p><textarea spellcheck="false" autocomplete="off" autocapitalize="characters" aria-label="Codes der anderen" placeholder="z. B. ${code(beispiel()[14])}"></textarea>
        <div class="al-knoepfe"><button class="knopf warm al-los" type="button">Ansehen</button><button class="knopf al-bsp" type="button">Beispiel ansehen</button><button class="knopf al-raus" type="button">Zurück</button></div></div>
        <small>Im Code steht nur, wo du wann warst und wann du am Handy warst. Kein Name. Er wird nirgends gespeichert.</small></div>`;
    const feld = $('textarea'); ['keydown', 'keyup', 'pointerdown', 'click'].forEach(x => feld.addEventListener(x, ev => ev.stopPropagation()));
    feld.addEventListener('input', zaehle);
    $('.al-los').onclick = ev => { ev.stopPropagation(); const l = sammle(); if (l.length > 1) starte(l); else { feld.focus(); feld.classList.remove('nein'); void feld.offsetWidth; feld.classList.add('nein'); } };
    $('.al-bsp').onclick = ev => { ev.stopPropagation(); const b = beispiel(); if (eigen) b.push(eigen); starte(b); };
    $('.al-kopier').onclick = async ev => { ev.stopPropagation(); const c = $('.al-code').textContent, k = ev.currentTarget; let ok = false;
      try { await navigator.clipboard.writeText('Mein Freitag: ' + c); ok = true; } catch (e) { const r = document.createRange(); r.selectNodeContents($('.al-code')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); try { ok = document.execCommand('copy'); } catch (f) { /* bleibt markiert */ } }
      k.textContent = ok ? 'Kopiert' : 'Lange drücken zum Kopieren'; setTimeout(() => { k.textContent = 'Code kopieren'; }, 2600); };
    $('.al-pause').onclick = ev => { ev.stopPropagation(); if (laeuft) halt(); else { if (i >= N - 1) gehe(0); weiter(); } };
    $('.al-noch').onclick = ev => { ev.stopPropagation(); $('.al-ende').classList.remove('an'); gehe(0); weiter(); };
    el.querySelectorAll('.al-halte button').forEach(b => { b.onclick = ev => { ev.stopPropagation(); $('.al-ende').classList.remove('an'); halt(); gehe(+b.dataset.k); }; });
  }
  let eigen = null;
  const sammle = () => { const l = finde($('textarea').value); if (eigen) { const c = code(eigen); if (!l.some(t => code(t) === c)) l.push(eigen); } return l; };
  function zaehle() { const n = sammle().length; $('.al-los').textContent = n > 1 ? `${n} Abende ansehen` : 'Ansehen'; }

  // Die Punkte stehen in jedem Feld in Reihen, von unten nach oben, dem schrägen Rand nach
  function plaetze(ort, n) {
    const b = bereich, w = b.w * BREIT[ort] / 100, l = b.x[ort], spalten = Math.max(2, Math.floor((w - 96) / b.d)), r = [];
    for (let k = 0; k < n; k++) { const reihe = Math.floor(k / spalten), inReihe = Math.min(spalten, n - reihe * spalten), y = b.h - 70 - reihe * b.d; r.push([l + w / 2 + ((k % spalten) - (inReihe - 1) / 2) * b.d + (.5 - y / b.h) * b.schraeg, y]); }
    return r;
  }
  function stelle(sofort) {
    const reihe = ORTE.map(() => []);
    // wer schon da war, behält möglichst seinen Platz (nach Ankunft geordnet), neue stellen sich oben an, man selbst steht immer ganz oben
    leute.map((t, k) => ({ k, o: t.ort[i], seit: (() => { let s = i; while (s > 0 && t.ort[s - 1] === t.ort[i]) s--; return s; })() })).sort((a, b) => (a.k === mein) - (b.k === mein) || a.seit - b.seit || a.k - b.k).forEach(x => reihe[x.o].push(x.k));
    reihe.forEach((l, o) => { const p = plaetze(ORTE[o], l.length); l.forEach((k, j) => { const s = punkte[k].style, neu = `translate(${p[j][0].toFixed(1)}px,${p[j][1].toFixed(1)}px)`; if (s.transform === neu) return; const wechselt = i > 0 && leute[k].ort[i] !== leute[k].ort[i - 1]; s.transitionDelay = sofort || ruhig ? '0s' : (wechselt ? .15 + (k * 37 % 100) / 140 : .1).toFixed(2) + 's'; s.transitionDuration = sofort || ruhig ? '0s' : wechselt ? '1.25s' : '.6s'; s.transform = neu; }); });
    let am = 0; punkte.forEach((p, k) => { const g = !!leute[k].griff[i]; am += g; p.classList.toggle('hand', g); });
    const z = { n: leute.length }; ORTE.forEach((o, k) => { z[o] = reihe[k].length; }); z.hand = reihe[0].filter(k => leute[k].griff[i]).length;   // hand = zu Hause und am Handy
    ORTE.forEach(o => { const a = z[o] / z.n; $(`.al-ort[data-o=${o}]`).style.setProperty('--hell', (z[o] ? .3 + Math.min(.45, a * .8) : .1).toFixed(2)); const f = $(`.al-kopf[data-o=${o}]`); f.classList.toggle('leer', !z[o]); const b = f.querySelector('b'); if (b.textContent !== String(z[o])) { b.textContent = z[o]; b.classList.remove('neu'); void b.offsetWidth; b.classList.add('neu'); } });
    const s = $('.al-satz'); s.classList.remove('neu'); void s.offsetWidth; s.textContent = HALT[i][1](z); s.classList.add('neu');
    $('.al-hand span').textContent = am === 0 ? 'Keiner am Handy' : am === 1 ? 'Einer am Handy' : am + ' am Handy';
    el.querySelectorAll('.al-halte button').forEach((b, k) => { b.classList.toggle('war', k < i); b.classList.toggle('jetzt', k === i); });
  }
  function dreheUhr(ziel) {
    cancelAnimationFrame(uhrLauf); const von = uhrJetzt, ab = performance.now(), d = ruhig ? 1 : 900;
    const f = t => { const p = Math.min(1, (t - ab) / d); uhrJetzt = von + (ziel - von) * (1 - (1 - p) ** 3); $('.al-uhr').textContent = uhr(uhrJetzt); if (p < 1) uhrLauf = requestAnimationFrame(f); }; uhrLauf = requestAnimationFrame(f);
  }
  function gehe(k, sofort) { i = Math.max(0, Math.min(N - 1, k)); dreheUhr(HALT[i][0]); stelle(sofort); if (!sofort) klang('klick', { vol: .25, rate: .9 + i * .02 }); }
  const zeigePause = () => { const b = $('.al-pause'); b.textContent = laeuft ? '❚❚' : '▶'; b.setAttribute('aria-label', laeuft ? 'Anhalten' : 'Weiterlaufen lassen'); };
  function halt() { clearTimeout(laeuft); laeuft = 0; clearTimeout(schluss); zeigePause(); }
  function weiter() { clearTimeout(laeuft); laeuft = setTimeout(() => { if (i < N - 1) { gehe(i + 1); weiter(); } else { laeuft = 0; zeigePause(); ende(); } }, i === 0 ? 3000 : 4600); zeigePause(); }
  function ende() {
    const da = (o, a, b) => leute.some(t => t.ort.slice(a, b + 1).includes(o)), fehlt = [];
    if (!da(2, 4, 4)) fehlt.push('das Lied'); if (!da(2, 6, 6)) fehlt.push('der Feuerlöscher'); if (!da(3, 0, 10)) fehlt.push('der Balkon'); if (!da(4, 0, 10)) fehlt.push('Tims Feier'); if (!leute.some(t => t.ort.every(o => !o))) fehlt.push('ein ruhiger Abend');
    const p = el.querySelectorAll('.al-ende p'); p[0].textContent = `${leute.length} Abende.`; p[1].textContent = 'Keiner hat alles gesehen.';
    p[2].textContent = fehlt.length ? 'Zusammen fehlt euch nur noch: ' + fehlt.join(', ').replace(/, ([^,]*)$/, ' und $1') + '.' : 'Zusammen habt ihr nichts verpasst.';
    klang('lichtschalter', { vol: .4 }); $('.al-ende').classList.add('an');
  }
  function starte(l) {
    leute = l; mein = eigen ? l.findIndex(t => code(t) === code(eigen)) : -1; el.classList.add('laeuft'); $('.al-ende').classList.remove('an');
    const k = $('.al-karte'), w = k.offsetWidth, h = k.offsetHeight, d = l.length > 60 ? 42 : l.length > 34 ? 52 : 64; bereich = { w, h, d, schraeg: h * .16, x: {} }; let x = 0; ORTE.forEach(o => { bereich.x[o] = x; x += w * BREIT[o] / 100; });
    const f = $('.al-leute'); f.style.setProperty('--g', Math.round(d * .66) + 'px'); f.innerHTML = l.map((t, n) => `<i class="${n === mein ? 'ich' : ''}">${n === mein ? '<b>Du</b>' : ''}</i>`).join(''); punkte = [...f.children];
    uhrJetzt = HALT[0][0]; gehe(0, true); halt(); weiter();
  }
  return {
    code: spur => spur && spur.bild && spur.bild.length ? code(teile(spur)) : '', finde, beispiel,
    oeffnen(ziel, spur, vor) {
      el = ziel; if (!el.dataset.fertig) { el.dataset.fertig = 1; baue(); } el.classList.remove('laeuft'); halt();
      eigen = spur && spur.bild && spur.bild.length ? teile(spur) : null; $('.al-code').textContent = eigen ? code(eigen) : '– – –'; $('.al-kopier').style.display = eigen ? '' : 'none';
      $('.al-mein p').textContent = eigen ? 'So lief dein Abend. Schick ihn in eure Gruppe.' : 'Spiel den Freitag einmal durch, dann steht hier dein Code.'; zaehle(); if (vor) { const b = beispiel(); if (eigen) b.push(eigen); starte(b); }
    },
    schliessen() { if (!el) return; halt(); cancelAnimationFrame(uhrLauf); },
    zurueck() { if (!el || !el.classList.contains('laeuft')) return false; halt(); $('.al-ende').classList.remove('an'); el.classList.remove('laeuft'); return true; },   // von der Karte zurück zum Einfügen
  };
})();
