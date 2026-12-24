// =====================================================================
//  SPRACHI (Probe): zwei Dinge, die es im Chat bisher nicht gab.
//  sprachi  – eine Sprachnachricht mit echter Wellenform. Antippen spielt sie ab, das Tempo (1×, 1,5×, 2×) lässt sich umstellen. Ist sie zu Ende, wird das kleine Mikro blau.
//  reaktion – 😂 und ❤️ unter Nachrichten, die hochzählen, während man hinschaut. Antippen setzt die eigene dazu.
//  Skript: @handy sprachi NAME SEKUNDEN TON (setzt V.gehoert), @handy reaktion 😂 5 ❤️ 2 (an der letzten Nachricht im offenen Chat)
// =====================================================================
const Sprachi = (() => {
  // Lautstärke der Aufnahme in 46 Stufen, aus der Datei gemessen
  const WELLE = { sprachi_jonas: '2332222235667676869435344332577776655766446655' };
  const TEMPO = [1, 1.5, 2]; let lauf = null;
  const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  function wellen(m) {   // ohne Aufnahme (Flut, alte Nachrichten): aus Name und Länge erfunden, bleibt aber immer gleich
    if (WELLE[m.ton]) return [...WELLE[m.ton]].map(Number);
    let h = 7; for (const c of m.von + m.dauer) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return Array.from({ length: 46 }, (_, i) => { h = (h * 1103515245 + 12345) >>> 0; return 1 + Math.round(((h >>> 16) % 9) * (.45 + .55 * Math.abs(Math.sin(i / 5 + m.dauer)))); });
  }
  const MIK = '<svg class="sp-mik" viewBox="0 0 24 24"><path d="M12 15a3.4 3.4 0 0 0 3.4-3.4V5.4a3.4 3.4 0 0 0-6.8 0v6.2A3.4 3.4 0 0 0 12 15Zm6-3.4a6 6 0 0 1-12 0H4a8 8 0 0 0 7 7.9V22h2v-2.5a8 8 0 0 0 7-7.9Z"/></svg>';
  function html(m, avatar) {
    const kann = !!WELLE[m.ton], st = m.stelle || 0;
    return `<div class="sprachi${m.gehoert ? ' gehoert' : ''}${kann ? ' kann' : ''}"><span class="sp-av">${avatar}${MIK}</span><span class="sp-knopf">${kann ? '<i class="sp-play"></i>' : '<svg viewBox="0 0 24 24"><path d="M12 4v11m0 0 5-5m-5 5-5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'}</span>` +
      `<span class="sp-welle">${wellen(m).map(v => `<i style="height:${12 + v * 9.5}%"></i>`).join('')}<b style="left:${st * 100}%"></b></span><span class="sp-tempo">1×</span><span class="sp-zeit">${mmss(m.dauer)}</span></div>`;
  }
  function malen(m) {
    const e = m.el && m.el.querySelector('.sprachi'); if (!e) return; const st = m.stelle || 0, balken = e.querySelectorAll('.sp-welle i');
    e.querySelector('.sp-welle b').style.left = st * 100 + '%'; balken.forEach((b, i) => b.classList.toggle('durch', (i + .5) / balken.length <= st));
    e.classList.toggle('laeuft', !!lauf && lauf.m === m); e.classList.toggle('gehoert', !!m.gehoert); e.querySelector('.sp-tempo').textContent = String(TEMPO[m.tempo || 0]).replace('.', ',') + '×'; e.querySelector('.sp-zeit').textContent = mmss(st ? st * m.dauer : m.dauer);
  }
  function halt(zuEnde) {
    if (!lauf) return; const { m, fertig } = lauf; cancelAnimationFrame(lauf.raf); Ton.stoppe(m.ton, .12); lauf = null; if (zuEnde) { m.stelle = 0; m.gehoert = true; } malen(m);
    if (zuEnde && fertig) fertig();
  }
  function start(m, fertig) {
    halt(); if ((m.stelle || 0) > .985) m.stelle = 0;
    Ton.spiele(m.ton, { merke: true, ab: (m.stelle || 0) * m.dauer, rate: TEMPO[m.tempo || 0] });
    lauf = { m, fertig, t: Spiel.sichtZeit(), raf: 0 };
    const schritt = () => {
      if (!lauf || lauf.m !== m) return; if (!m.el || !m.el.isConnected || !Handy.offen) return halt();
      const j = Spiel.sichtZeit(); m.stelle = (m.stelle || 0) + (j - lauf.t) / 1000 * TEMPO[m.tempo || 0] / m.dauer; m.lang = (m.lang || 0) + (j - lauf.t) / 1000 * TEMPO[m.tempo || 0]; lauf.t = j;
      if (m.stelle >= 1) return halt(true); malen(m); lauf.raf = requestAnimationFrame(schritt);
    };
    m.gehoert = true; lauf.raf = requestAnimationFrame(schritt); malen(m);
  }
  // Tipp in die Blase: links Knopf und Welle, rechts das Tempo. Gibt true zurück, wenn der Tipp verbraucht ist
  function tipp(ziel, liste) {
    const bl = ziel.closest('.blase'), e = bl && bl.querySelector('.sprachi'); if (!e || ziel.closest('.reakt')) return false; const m = liste.find(x => x.el && x.el.contains(e)); if (!m || !WELLE[m.ton]) return false;
    if (ziel.closest('.sp-tempo')) { m.tempo = ((m.tempo || 0) + 1) % TEMPO.length; const war = lauf && lauf.m === m ? lauf.fertig : null; if (war !== null) start(m, war); else malen(m); return true; }
    if (lauf && lauf.m === m) { halt(); return true; }
    start(m, m.fertig); return true;
  }

  // ---------- Reaktionen ----------
  function pille(m) {
    if (!m.reakt || !m.reakt.length) return ''; const n = m.reakt.reduce((a, r) => a + r[1], 0) + (m.meine ? 1 : 0);
    return `<span class="reakt${m.meine ? ' meine' : ''}">${m.reakt.map(r => `<i>${r[0]}</i>`).join('')}${n > 1 ? `<b>${n}</b>` : ''}</span>`;
  }
  function pilleNeu(m, huepf) {
    const bl = m.el && m.el.querySelector('.blase'); if (!bl) return; const alt = bl.querySelector('.reakt'), kinder = alt ? alt.querySelectorAll('i').length : 0;
    if (alt) alt.remove(); bl.insertAdjacentHTML('beforeend', pille(m)); m.el.classList.toggle('hatreakt', !!(m.reakt && m.reakt.length)); const neu = bl.querySelector('.reakt'); if (!neu) return;
    if (!alt) neu.classList.add('neu'); else if (neu.querySelectorAll('i').length > kinder) neu.querySelector('i:last-of-type').classList.add('neu'); if (huepf && alt) neu.classList.add('huepf');
    const box = m.el.parentNode; if (box && !alt && box.scrollHeight - box.scrollTop - box.clientHeight < 90) box.scrollTop = box.scrollHeight;
  }
  // zählt im Hintergrund hoch; bricht ab, wenn neu gestartet wurde. Der Stand hängt an der Nachricht und bleibt beim Wiederöffnen
  async function reagiere(m, paare, gilt) {
    if (!m) return; m.reakt = []; const folge = []; const rest = paare.map(p => p[1]); let i = 0;
    while (rest.some(n => n > 0)) { if (rest[i % rest.length] > 0 && (i < rest.length || Math.random() < rest[i % rest.length] / 4 + .3)) { rest[i % rest.length]--; folge.push(paare[i % rest.length][0]); } i++; }
    const dazu = z => { const r = m.reakt.find(x => x[0] === z); if (r) r[1]++; else m.reakt.push([z, 1]); };
    if (Spiel.schnell) { folge.forEach(dazu); return pilleNeu(m); }
    for (let k = 0; k < folge.length; k++) { await Spiel.spielWarte(k ? 260 + Math.random() * 1100 : 900 + Math.random() * 500); if (!gilt()) return; dazu(folge[k]); pilleNeu(m, true); }
  }
  function eigene(ziel, liste) {
    const e = ziel.closest('.reakt'); if (!e) return false; const m = liste.find(x => x.el && x.el.contains(e)); if (!m) return false;
    m.meine = !m.meine; pilleNeu(m, true); return true;
  }
  return { html, tipp: (z, l) => tipp(z, l) || eigene(z, l), halt, laeuft: () => !!lauf, pille, reagiere, kennt: t => !!WELLE[t] };
})();
