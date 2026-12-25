// =====================================================================
//  BUCH (Probe buch): Was er lernt, sieht man im Buch auf dem Schreibtisch. Mit jedem Lernschritt (lernstand) zieht sich ein Textmarker über die Zeilen,
//  Haken und Randnotizen kommen dazu, in Lila: Er schreibt mit Lynns Stift. Angestrichenes bleibt bis zur Prüfung stehen.
//  Im Flow (Weg A, 22:45) wird alles um das Buch herum dunkel, auch das Handy. Erst das Vibrieren holt das Zimmer zurück.
//  Skript: @buch flow an | aus, @buch mehr ANZAHL SEKUNDEN      Stand: V.buch (höchster lernstand), V.buchPlus, V.buchDa (schon gezeichnet), V.imFlow
//  Alle Lagen in Bildpunkten der gemalten Bilder (1920 × 1080). K10P, K10H, K10O, TAG1 und L7 zeigen denselben Tisch aus derselben Sicht
// =====================================================================
const Buch = (() => {
  const BILD = { K10P: 'nacht', K10H: 'nacht', K10O: 'nacht', TAG1: 'tag', L7: 'dunkel' }, ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const M = 'marker', H = 'haken', N = 'notiz', F = 'fahne';
  // links = 1: auf der linken Seite (dort liegt in L7 das Handy)
  const STRICHE = [
    [M, 'M753 797Q808 793 863 784', 1], [M, 'M871 779Q941 764 981 781', 1], [H, 'M731 795l5 8 11-19', 1],
    [M, 'M752 820Q806 816 857 806', 1], [M, 'M1010 805Q1040 791 1098 794'],
    [M, 'M869 815Q941 800 980 818', 1], [H, 'M1236 756l6 9 13-21'], [M, 'M1161 764Q1191 763 1219 766'],
    [F, 'M1247 714l27-2 6 13-27 2z', 0, '#e8c437'], [M, 'M749 843Q803 838 853 827', 1], [M, 'M1012 779Q1040 768 1086 770'],
    [N, 'M1229 781q4-7 7 0t7 0 7-1 7 1 7-1M1233 791q4-6 7 0t7 0 7 0 7-1'], [M, 'M1137 818Q1160 820 1186 825'],
    [H, 'M729 832l5 8 12-20', 1], [M, 'M892 742Q935 735 968 745', 1], [M, 'M1017 831Q1050 824 1104 829'], [F, 'M1267 756l28-2 6 14-28 2z', 0, '#dc6f98'],
    [M, 'M761 761Q815 757 865 747', 1], [H, 'M1106 806l5 8 11-18'], [M, 'M1156 688Q1180 687 1200 690'], [N, 'M736 760q3-6 6 0t6 0 6-1', 1], [M, 'M893 712Q930 706 958 711', 1],
    [F, 'M1287 799l29-2 6 15-29 2z', 0, '#5fae7c'], [M, 'M1138 838Q1170 842 1204 848'], [H, 'M1218 727l5 8 11-18'],
  ], STUFE = [0, 3, 5, 8, 10, 13, 15, 17, 18];
  const an = () => Probe.an('buch'); let nr = 0;
  const soll = V => Math.min(STRICHE.length, STUFE[Math.min(STUFE.length - 1, Math.max(0, V.buch || 0))] + (V.buchPlus || 0));
  function strich(i) {
    const [art, d, , farbe] = STRICHE[i];
    return art === F ? `<path class="bu-${art}" data-i="${i}" d="${d}" style="fill:${farbe}"/>` : `<path class="bu-${art}" data-i="${i}" d="${d}" pathLength="1"/>`;
  }
  function zeichne(p, dauer, nach) {
    if (p.classList.contains('bu-fahne')) p.animate([{ opacity: 0, transform: 'translateX(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: nach, easing: 'ease-out', fill: 'backwards' });
    else if (ruhig) p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: nach, fill: 'backwards' });
    else p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: dauer, delay: nach, easing: p.classList.contains('bu-marker') ? 'cubic-bezier(.4,.1,.5,1)' : 'linear', fill: 'backwards' });
  }
  // die noch fehlenden Striche nacheinander ziehen; gesamt = über so viele ms verteilt (sonst in Lesetempo)
  function ergaenze(e, V, gesamt, nach) {
    const g = e.querySelector('g'), da = g.children.length ? 1 + Math.max(...[...g.children].map(x => +x.dataset.i)) : 0, ziel = soll(V); if (ziel <= da) { V.buchDa = Math.max(V.buchDa || 0, ziel); return; }
    const schritt = gesamt ? gesamt / (ziel - da) : 900; g.insertAdjacentHTML('beforeend', STRICHE.slice(da, ziel).map((s, j) => e.dataset.licht === 'dunkel' && s[2] ? '' : strich(da + j)).join(''));
    [...g.children].filter(p => +p.dataset.i >= da).forEach(p => zeichne(p, Math.min(640, schritt * .85), nach + (+p.dataset.i - da) * schritt)); V.buchDa = ziel;
  }
  const da = () => [...document.querySelectorAll('.ebene.an .pr-buch')].pop();
  return {
    an,
    lege(innen, code, V) {
      const licht = an() && BILD[code]; if (!licht) return; V.buch = Math.max(V.buch || 0, V.lernstand || 0);
      const f = document.createElement('div'); f.className = 'pr-buchfokus' + (V.imFlow ? ' an' : ''); innen.appendChild(f);
      const i = ++nr, e = document.createElement('div'), schon = Math.min(V.buchDa || 0, soll(V)); e.className = 'pr-buch ' + licht; e.dataset.licht = licht;
      // Der Stift liegt auf der rechten Seite: Da geht kein Strich drüber
      e.innerHTML = `<svg viewBox="700 660 660 230" preserveAspectRatio="none"><defs><clipPath id="bu${i}"><path clip-rule="evenodd" d="M700 660H1360V890H700ZM1048 688L1084 685L1106 716L1198 787L1254 852L1238 857L1184 819L1100 757L1049 709Z"/></clipPath></defs><g clip-path="url(#bu${i})">${STRICHE.slice(0, schon).map((s, j) => licht === 'dunkel' && s[2] ? '' : strich(j)).join('')}</g></svg>`;
      innen.appendChild(e); ergaenze(e, V, 0, 1300);
    },
    // engine.js: nach @setze lernstand, wenn das Buch schon zu sehen ist
    stand(V) { if (!an()) return; V.buch = Math.max(V.buch || 0, V.lernstand || 0); const e = da(); if (e) ergaenze(e, V, 0, 500); },
    los(was, x, sek, V) {
      if (!an()) return;
      if (was === 'flow') { V.imFlow = x === 'aus' ? 0 : 1; document.querySelectorAll('.pr-buchfokus').forEach(f => f.classList.toggle('an', !!V.imFlow)); return; }
      if (was === 'mehr') { V.buchPlus = (V.buchPlus || 0) + (+x || 1); const e = da(); if (e) ergaenze(e, V, (+sek || 3) * 1000, 200); }
    },
  };
})();
