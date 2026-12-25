// =====================================================================
//  FLUR (Probe flur): Montag, zwanzig Minuten vor der Prüfung. Aus den Heften der anderen steigen Stichworte in die Luft, jedes in einer anderen Handschrift.
//  Was er selbst gelernt hat, bekommt einen lila Haken (Lynns Stift) und löst sich auf. Was ihm fehlt, bleibt hängen und kommt langsam näher.
//  Wer am Sonntag gelernt hat, steht am Ende in einem leeren Gang. Wer nicht, steht in einer Wolke aus Wörtern. Bei „Bitte reinkommen“ fällt alles herunter.
//  Skript: @flur an | aus      Themen wie auf dem Lernplan vom Sonntag: 1 Schuldrecht AT, 2 BGB AT, 3 Deliktsrecht, 4 Bereicherungsrecht. Lage in Bildpunkten von N25V (1920 × 1080)
// =====================================================================
const Flur = (() => {
  // Heft im Bild (x, y) und die Handschrift dazu
  const HEFTE = [[462, 690, 'Caveat'], [668, 722, 'Patrick Hand'], [812, 626, 'Reenie Beanie'], [966, 636, 'Caveat'], [1030, 566, 'Patrick Hand'], [1392, 582, 'Caveat'], [1500, 770, 'Patrick Hand'], [1608, 812, 'Reenie Beanie'], [160, 536, 'Reenie Beanie']];
  // Wort, Thema, Heft, dann wo es am Ende hängt (Mitte) und wie groß: So verdeckt keins das andere, und unten bleibt Platz für den Text
  const WORTE = [['Saldotheorie', 4, 8, 440, 350, 96], ['§ 280 I', 1, 1, 560, 672, 92], ['Entreicherung', 4, 4, 1180, 240, 78], ['Anfechtung', 2, 2, 770, 562, 98], ['Verkehrssicherungspflicht', 3, 5, 1350, 346, 80], ['§ 818 III', 4, 4, 1085, 446, 76],
    ['Fristsetzung', 1, 7, 1520, 676, 104], ['Leistungskondiktion', 4, 0, 560, 236, 88], ['§ 831', 3, 3, 810, 346, 80], ['Schutzgesetz', 3, 6, 1490, 456, 88], ['§ 119 II', 2, 0, 350, 562, 92], ['Abstraktionsprinzip', 2, 3, 1010, 672, 84],
    ['§ 812 I 1 Alt. 1', 4, 1, 650, 452, 80], ['Unmöglichkeit', 1, 7, 1500, 566, 98], ['§ 823 II', 3, 5, 1130, 556, 82]];
  const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches, an = () => Probe.an('flur'); let el = null, nr = 0;
  function kann(V) { const b = V.typ === 'zuhause' && V.weg === 'B' || V.typ === 'afterparty'; return V.lernstand < V.LERN_MITTEL ? [1] : b ? [1, 2] : V.lp3 ? [1, 2, 3, 4] : [1, 2, 4]; }
  function wort(i, sitzt) {
    const [t, , h, x, y, g] = WORTE[i], [hx, hy, schrift] = HEFTE[h], s = document.createElement('span');
    s.className = 'fl-w' + (sitzt ? ' sitzt' : ''); s.style.cssText = `font-family:'${schrift}',cursive;font-size:${g}px;--x0:${hx}px;--y0:${hy}px;--x1:${Math.round(hx + (x - hx) * .62)}px;--y1:${Math.round(hy + (y - hy) * .62)}px;--x2:${x}px;--y2:${y}px;--d:${i % 2 ? 3 : -3}deg`;
    s.innerHTML = `<b>${t}${sitzt ? '<svg viewBox="0 0 40 34" aria-hidden="true"><path pathLength="1" d="M4 19l10 11L36 4"/></svg>' : ''}</b>`; return s;
  }
  return {
    lege(innen, code) { nr++; el = null; if (code !== 'N25V' || !an()) return; el = document.createElement('div'); el.className = 'pr-flur'; el.setAttribute('aria-hidden', 'true'); innen.appendChild(el); },
    async los(was, V) {
      if (!el || !an()) return; const e = el, n = ++nr;
      if (was === 'aus') { e.style.setProperty('--f', 0); e.querySelectorAll('.fl-w:not(.hak)').forEach((s, i) => { s.style.setProperty('--w', `${(i % 5) * 45}ms`); s.classList.add('faellt'); }); return; }
      const k = (e.parentNode.clientWidth || 1920) / 1920; e.style.transform = k === 1 ? '' : `scale(${k})`; const weiss = kann(V); let offen = 0;
      for (let i = 0; i < WORTE.length; i++) {
        const sitzt = weiss.includes(WORTE[i][1]), s = wort(i, sitzt); e.appendChild(s); if (!sitzt) e.style.setProperty('--f', Math.min(1, ++offen / 9));   // je mehr ihm fehlt, desto dunkler wird der Gang dahinter
        if (sitzt) Spiel.spielWarte(2500).then(() => { if (n === nr && s.isConnected) { s.classList.add('hak'); Ton.spiele('haken', { vol: .16 }); } });
        await Spiel.spielWarte(i < 2 ? 1700 : 1350); if (n !== nr || !e.isConnected) return;
      }
    },
    weg() { nr++; el = null; },
  };
})();
