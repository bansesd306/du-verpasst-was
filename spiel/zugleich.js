// =====================================================================
//  ZUGLEICH (Probe): „Zur selben Zeit“ – der Freitag als Regler, links dein Zimmer, rechts Lenas Party.
//  Auf der Seite, wo man war, laufen die Bilder des eigenen Durchgangs (V.spur), auf der anderen das, was man nicht gesehen hat.
//  Unten leuchtet auf, wer gerade aufs Handy schaut. Die Texte sind ein Entwurf, die Uhrzeiten stehen so im Skript.
// =====================================================================
const Zugleich = (() => {
  const VON = 1260, BIS = 1590, DAUER = 44;   // 21:00 bis Sa 02:30, von allein in 44 Sekunden
  // ab = Uhrzeit, b = Bild, x/y = Ausschnitt in Prozent, am = wer dabei am Handy ist
  const DORT = [
    { ab: 1260, b: 'N13', x: 22, t: 'Jonas wettet zehn Euro, dass du nicht kommst.', am: ['Jonas', 'Lynn'] },
    { ab: 1290, b: 'HB1', x: 34, t: 'Jonas schreibt in die Gruppe: „einer fehlt noch 👀“', am: ['Jonas'] },
    { ab: 1316, b: 'B07', x: 50, y: 8, t: 'Lena macht ein Selfie. Ganz hinten steht Lynn.', am: ['Lena'] },
    { ab: 1340, b: 'N32a', x: 60, t: 'Lena ist live. 23 Leute schauen zu, die meisten aus demselben Raum.', am: ['Lena'] },
    { ab: 1355, b: 'N32c', x: 48, t: 'Jonas steht auf dem Tisch. Mia filmt.', am: ['Mia'] },
    { ab: 1365, b: 'N32d', x: 50, t: 'Das Geburtstagslied. Lena weint ein bisschen. Drei Handys filmen mit.', am: ['Jonas', 'Mia', 'Tim'] },
    { ab: 1384, b: 'N32e', x: 50, t: 'Ein Foto, drei Handys. Auf jedem sieht es ein bisschen besser aus als in echt.', am: ['Jonas', 'Lena'] },
    { ab: 1417, b: 'FEUER', x: 70, t: 'Der Feuerlöscher. Alle filmen, keiner holt einen Lappen.', am: ['Jonas', 'Tim', 'Lena'] },
    { ab: 1428, b: 'N20', x: 62, t: 'Lynn geht. Im Flur dreht sie sich noch mal um.', am: [] },
    { ab: 1450, b: 'A1', x: 78, t: 'Voll, aber müde. Wer am Boden sitzt, schaut aufs Handy.', am: ['Jonas'] },
    { ab: 1496, b: 'MIA_HANDY', x: 56, t: 'Mia ist längst auf der nächsten Party. Und schaut nach, was sie auf dieser verpasst.', am: ['Mia'] },
    { ab: 1522, b: 'N33', x: 60, t: 'Fast alle sind weg. Lena fegt Konfetti.', am: ['Lena'] },
    { ab: 1562, b: 'HAUS_ruhig', x: 50, t: 'Im Haus ist es still.', am: [] },
  ];
  const ZIMMER = [
    { ab: 0, b: 'N09', aus: 1, x: 38, t: 'Licht aus. Der Stuhl ist noch warm.' },
    { ab: 1325, b: 'B05', aus: 1, x: 40, t: '§ 823 liegt aufgeschlagen da. Der läuft nicht weg.' },
    { ab: 1365, b: 'K12', x: 50, t: 'Vom Fenster aus hört man den Bass. Ganz leise.' },
    { ab: 1420, b: 'N1L', aus: 1, x: 60, t: 'Dein Bett. Sieben Stunden Schlaf würden jetzt noch passen.' },
    { ab: 1530, b: 'N09', aus: 1, x: 60, t: 'Sophie kommt heim. Sie hat viel zu erzählen.' },
  ];
  const HIER = { zuhause: 'Du bist zu Hause.', weg: 'Du bist unterwegs.', party: 'Du bist bei Lena.', balkon: 'Du bist auf dem Balkon.', tim: 'Du bist bei Tim.' };
  const ORT = { zuhause: 'Dein Zimmer', party: 'Bei Lena', balkon: 'Bei Lena', weg: 'Draußen', tim: 'Bei Tim' };
  const NAMEN = ['Du', 'Jonas', 'Lena', 'Lynn', 'Mia', 'Tim'];
  // Für die Vorführung und für Durchgänge von früher, in denen noch nichts mitgeschrieben wurde
  const BEISPIEL = { bild: [[1260, 'N31d', 'zuhause'], [1284, 'N08', 'zuhause'], [1288, 'B10', 'weg'], [1294, 'HAUS_WEIT', 'weg'], [1298, 'B16', 'weg'], [1301, 'B09', 'party'], [1306, 'N13', 'party'], [1322, 'N35b', 'party'], [1344, 'N14', 'balkon'], [1365, 'N32d', 'party'], [1380, 'N14b', 'balkon'], [1400, 'N16', 'party'], [1425, 'N17', 'party'], [1428, 'B14', 'weg'], [1437, 'N07', 'zuhause'], [1445, 'N02D', 'zuhause']], griff: [1264, 1268, 1303, 1402, 1441, 1448, 1455, 1470, 1500, 1540] };

  // ---------------- Mitschreiben (engine.js) ----------------
  const wo = (stimmung, szene) => /^AFTERPARTY/.test(szene || '') ? 'tim' : stimmung === 'strasse' ? 'weg' : stimmung === 'balkon' ? 'balkon' : ['party', 'flur', 'bad'].includes(stimmung) ? 'party' : ['foto', 'traum', 'pruefung'].includes(stimmung) ? null : 'zuhause';
  const spur = V => V.spur || (V.spur = { bild: [], griff: [] });
  function merke(V, code, e, szene) {
    if (!V || !(V.uhr < BIS + 20) || !e || !e.datei) return; const o = wo(e.stimmung, szene); if (!o) return;
    const b = spur(V).bild, l = b[b.length - 1], m = Math.max(VON, Math.round(V.uhr)); if (l && l[0] >= m) { if (l[0] === m) b[b.length - 1] = [m, code, o]; } else b.push([m, code, o]);   // eins pro Minute genügt
  }
  function griff(V) { if (!V || !(V.uhr >= VON && V.uhr < BIS)) return; const g = spur(V).griff, m = Math.round(V.uhr); if (g[g.length - 1] !== m) g.push(m); }

  // ---------------- Die Seite ----------------
  let el = null, daten = null, t = VON, laeuft = false, vorher = 0, bild = 0, anteil = .5, fertig = false, zieht = false, breite = 1920, lage = '';
  const $ = s => el.querySelector(s), klang = (n, vol) => { if (typeof Ton !== 'undefined' && Ton.bereit) Ton.spiele(n, { vol }); };
  const letzte = (liste, m, f) => { let r = liste[0]; for (const x of liste) { if (f(x) <= m) r = x; else break; } return r; };
  const uhr = m => { m = Math.round(m) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const reduziert = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function setzeBild(seite, code, x, y, aus) {
    const h = $('.zg-' + seite), k = code + (aus ? '-' : ''); if (h.dataset.b === k) return; h.dataset.b = k;
    const i = new Image(), e = BILDER[code]; i.alt = ''; i.style.objectPosition = `${x}% ${y === undefined ? 50 : y}%`; i.style.setProperty('--x', seite === 'l' ? x / 100 : 1 - x / 100); if (aus) i.className = 'aus'; const g = ++bild; i.dataset.n = g;
    i.onload = () => { if (h.dataset.b !== k) return; h.querySelector('.zg-b').appendChild(i); void i.offsetWidth; i.classList.add('an'); setTimeout(() => h.querySelectorAll('img').forEach(z => { if (+z.dataset.n < g) z.remove(); }), 700); };
    i.src = Probe.datei(code, e.datei);
  }
  const satz = (seite, wo, text, du) => { const h = $('.zg-' + seite + ' .zg-t'), k = wo + text; if (h.dataset.k === k) return; h.dataset.k = k; h.innerHTML = `<small>${wo}</small><span${du ? ' class="du"' : ''}>${text}</span>`; };
  function zeichne() {
    const ich = letzte(daten.bild, t, x => x[0]), daheim = ich[2] === 'zuhause', dort = letzte(DORT, t, x => x.ab), zi = letzte(ZIMMER, t, x => x.ab), figur = (BILDER[ich[1]] || {}).figur ? 56 : 50;
    if (daheim) { setzeBild('l', ich[1], figur); satz('l', ORT.zuhause, HIER.zuhause, 1); setzeBild('r', dort.b, dort.x, dort.y); satz('r', ORT.party, dort.t); }
    else { setzeBild('r', ich[1], figur); satz('r', ORT[ich[2]], HIER[ich[2]], 1); setzeBild('l', zi.b, zi.x, zi.y, zi.aus); satz('l', ORT.zuhause, zi.t); }
    el.classList.toggle('daheim', daheim);
    const da = new Set(dort.am); if (daten.griff.some(g => Math.abs(g - t) < 3.5)) da.add('Du');
    if (!daheim && ich[2] !== 'tim' && t > 1428) da.delete('Lynn');
    el.querySelectorAll('.zg-n').forEach(n => n.classList.toggle('an', da.has(n.dataset.n)));
    $('.zg-uhr').textContent = uhr(t); const p = (t - VON) / (BIS - VON) * 100; $('.zg-knopf').style.left = p + '%'; const r = $('input'); r.value = Math.round(t); r.setAttribute('aria-valuetext', uhr(t) + ' Uhr');
    const ziel = daheim ? .58 : .42; if (reduziert) anteil = ziel; const nx = (anteil * breite).toFixed(1); if (nx !== lage) { lage = nx; el.style.setProperty('--zn', nx + 'px'); el.style.setProperty('--dl', ((anteil - .58) * breite).toFixed(1) + 'px'); el.style.setProperty('--dr', ((anteil - .42) * breite).toFixed(1) + 'px'); }
    return ziel;
  }
  function takt(jetzt) {
    if (!laeuft) return; const dt = Math.min(.1, (jetzt - vorher) / 1000); vorher = jetzt;
    if (!zieht && !fertig && !el.classList.contains('halt')) { t += (BIS - VON) / DAUER * dt; if (t >= BIS) { t = BIS; schluss(); } }
    const ziel = zeichne(); anteil += (ziel - anteil) * Math.min(1, dt * 3.2); requestAnimationFrame(takt);
  }
  const messe = () => { if (el && el.clientWidth) { breite = el.clientWidth; lage = ''; } }; addEventListener('resize', () => { if (laeuft) setTimeout(messe, 300); });
  function schluss() { if (fertig) return; fertig = true; klang('lichtschalter', .4); $('.zg-ende').classList.add('an'); setTimeout(() => { if (fertig) $('.zg-noch').focus({ preventScroll: true }); }, 3000); }
  const wieder = () => { fertig = false; $('.zg-ende').classList.remove('an'); };
  function setze(m) { if (fertig) wieder(); t = Math.max(VON, Math.min(BIS, m)); el.classList.add('halt'); pause(); }
  const pause = () => { const b = $('.zg-pause'), h = el.classList.contains('halt'); b.textContent = h ? '▶' : '❚❚'; b.setAttribute('aria-label', h ? 'Weiterlaufen lassen' : 'Anhalten'); };
  function baue() {
    el.innerHTML = `<div class="zg-l"><div class="zg-i"><div class="zg-b"></div><p class="zg-t"></p></div></div><div class="zg-r"><div class="zg-i"><div class="zg-b"></div><p class="zg-t"></p></div></div><i class="zg-naht"></i><div class="zg-uhr"></div>
      <div class="zg-unten"><button class="knopf zg-zurueck" type="button">Zurück</button><button class="knopf zg-pause" type="button"></button>
      <div class="zg-leiste"><div class="zg-spur"></div><div class="zg-std"></div><i class="zg-knopf"></i><input type="range" min="${VON}" max="${BIS}" step="1" aria-label="Uhrzeit"></div>
      <div class="zg-namen"><small>Am Handy</small>${NAMEN.map(n => `<span class="zg-n" data-n="${n}">${n}</span>`).join('')}</div></div>
      <div class="zg-ende"><p>Eine Seite hast du gesehen.</p><p>Die andere lief auch ohne dich.</p><div><button class="knopf warm zg-noch" type="button">Noch mal</button><button class="knopf zg-alle" type="button">Und die anderen?</button><button class="knopf zg-zurueck" type="button">Zurück</button></div></div>`;
    const r = $('input'); r.addEventListener('input', () => setze(+r.value)); r.addEventListener('keydown', ev => ev.stopPropagation());
    r.addEventListener('pointerdown', () => { zieht = true; }); ['pointerup', 'pointercancel', 'change'].forEach(x => r.addEventListener(x, () => { zieht = false; }));
    $('.zg-pause').onclick = ev => { ev.stopPropagation(); if (fertig) { wieder(); t = VON; el.classList.remove('halt'); } else el.classList.toggle('halt'); pause(); };
    $('.zg-noch').onclick = ev => { ev.stopPropagation(); wieder(); t = VON; el.classList.remove('halt'); pause(); };
    // Auch direkt über die Bilder wischen: die halbe Breite sind etwa zwei Stunden
    let ab = null; const flaeche = [$('.zg-l'), $('.zg-r')];
    flaeche.forEach(f => { f.addEventListener('pointerdown', ev => { ab = { x: ev.clientX, t, weit: false }; f.setPointerCapture(ev.pointerId); });
      f.addEventListener('pointermove', ev => { if (!ab) return; const d = ev.clientX - ab.x; if (!ab.weit && Math.abs(d) < 8) return; ab.weit = zieht = true; setze(ab.t + d / innerWidth * 240); });
      ['pointerup', 'pointercancel'].forEach(x => f.addEventListener(x, () => { if (ab && !ab.weit) { el.classList.toggle('halt'); pause(); } ab = null; zieht = false; })); });
  }
  function leiste() {   // Farbe = wo du warst, Punkte = deine Griffe zum Handy
    const p = m => (Math.max(VON, Math.min(BIS, m)) - VON) / (BIS - VON) * 100, b = daten.bild; let h = '';
    for (let i = 0; i < b.length; i++) { let j = i; while (j + 1 < b.length && (b[j + 1][2] === 'zuhause') === (b[i][2] === 'zuhause')) j++; const bis = j + 1 < b.length ? b[j + 1][0] : BIS; h += `<i class="${b[i][2] === 'zuhause' ? 'z' : 'p'}" style="left:${i ? p(b[i][0]) : 0}%;right:${100 - p(bis)}%"></i>`; i = j; }
    $('.zg-spur').innerHTML = h + daten.griff.map(g => `<b style="left:${p(g)}%"></b>`).join('');
    $('.zg-std').innerHTML = [1260, 1320, 1380, 1440, 1500, 1560].map(m => `<span style="left:${p(m)}%">${Math.floor(m / 60) % 24} Uhr</span>`).join('');
  }
  return {
    merke, griff, BEISPIEL,
    oeffnen(ziel, spur) {
      el = ziel; if (!el.dataset.fertig) { el.dataset.fertig = 1; baue(); } daten = spur && spur.bild && spur.bild.length ? { bild: spur.bild.filter(x => BILDER[x[1]] && BILDER[x[1]].datei), griff: spur.griff || [] } : BEISPIEL;
      el.querySelectorAll('.zg-l,.zg-r').forEach(h => { delete h.dataset.b; h.querySelectorAll('img').forEach(i => i.remove()); }); wieder(); t = VON; anteil = .5; el.classList.toggle('halt', reduziert); pause(); leiste();
      DORT.concat(ZIMMER).forEach(x => { new Image().src = Probe.datei(x.b, BILDER[x.b].datei); }); messe(); laeuft = true; vorher = performance.now(); requestAnimationFrame(takt);
    },
    schliessen() { laeuft = false; },
  };
})();
