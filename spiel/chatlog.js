// =====================================================================
//  CHATLOG (Probe chatlog): Der Verlauf sieht aus wie ein Gruppenchat. Was er sagt, steht rechts; was er nur denkt, bleibt ein Entwurf;
//  was du bei einer Wahl nicht genommen hast, steht da als gelöschte Nachricht (antippen zeigt, was es gewesen wäre).
//  Nachrichten vom Handy stehen dazwischen, mit kleinem Handy-Zeichen neben der Uhrzeit.
//  engine.js: merke() ergänzt beim Mitschreiben Uhrzeit und Bild, wahl() schreibt die Entscheidung mit, der Verlaufsknopf baut damit die Liste.
// =====================================================================
const Chatlog = (() => {
  const TAG = ['Freitag', 'Samstag', 'Sonntag', 'Montag'], an = () => Probe.an('chatlog');
  const esc = t => String(t).replace(/[&<>"]/g, z => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[z]);
  const uhr = u => u == null ? '' : `${String(Math.floor(u / 60) % 24).padStart(2, '0')}:${String(u % 60).padStart(2, '0')}`;
  const ohne = t => { const m = t.match(/^[„“]([^„“”]*)[“”]$/); return m ? m[1] : t; };   // ganze Zeile in Anführungszeichen: im Chat stehen keine
  const farbe = n => (typeof GRUPPENFARBE !== 'undefined' && GRUPPENFARBE[n]) || '#c9d4ff';
  const kreis = n => `<span class="vc-av" style="background:${(typeof KONTAKTE !== 'undefined' && KONTAKTE[n] || { farbe: '#4a5570' }).farbe}">${esc(n[0])}</span>`;
  const nichts = z => !z.w && !z.n && /^[….\s]*$/.test(z.t);   // reine Pausen („…“ ohne Sprecher) fehlen im Chat
  const HAKEN = '<svg viewBox="0 0 18 11" class="vc-ok" aria-hidden="true"><path d="M1 6l3.5 3.5L11 2M7 8.5l1 1L15.5 2"/></svg>';
  const HANDY = '<svg viewBox="0 0 12 20" class="vc-h" aria-label="am Handy"><rect x="1" y="1" width="10" height="18" rx="2.4"/><path d="M4.6 16.2h2.8"/></svg>';
  const WEG = '<svg viewBox="0 0 24 24" class="vc-weg" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M5.7 5.7l12.6 12.6"/></svg>';
  function liste(verlauf, bild) {
    const Z = []; let tag = null, vorBild = '', seit = 9, vorher = '';
    const alle = verlauf.filter(z => !nichts(z));
    alle.forEach((z, i) => {
      const wer = z.w ? 'Ich' : z.k || !z.n && !z.g ? '' : z.g ? 'Entwurf' : z.n, nach = alle[i + 1], nw = nach && (nach.w ? 'Ich' : nach.k || !nach.n && !nach.g ? '' : nach.g ? 'Entwurf' : nach.n);
      const zt = uhr(z.u), t = z.u == null ? null : TAG[Math.floor(z.u / 1440)] || null, ende = nw !== wer || nach && uhr(nach.u) !== zt;
      if (z.k) { Z.push(`<div class="vc-tag">${esc(z.t.replace(/\.$/, '').replace(/\.\s+/g, ' · '))}</div>`); tag = t; vorher = ''; seit = 9; return; }
      if (t && t !== tag) { Z.push(`<div class="vc-tag">${t}</div>`); vorher = ''; } if (t) tag = t;
      seit++; const datei = z.b && z.b !== vorBild && (seit > 13 || seit > 5 && (!alle[i - 1] || alle[i - 1].b !== z.b)) && bild(z.b);   // ein Foto, wenn ein neues Bild kommt, aber nicht öfter als alle sechs Zeilen
      if (datei) { Z.push(`<div class="vc-z ich"><div class="vc-b vc-foto"><img src="${datei}" alt="" loading="lazy" draggable="false">${zt ? `<small>${zt}${HAKEN}</small>` : ''}</div></div>`); vorBild = z.b; seit = 0; vorher = ''; }
      const fuss = (ende || z.h) && zt ? `<small>${z.h ? HANDY : ''}${zt}${wer === 'Ich' ? HAKEN : ''}</small>` : '', folge = vorher === wer ? ' folge' : '';
      if (z.w) z.w.forEach((o, j) => { Z.push(j === z.i ? `<div class="vc-z ich"><div class="vc-b">${esc(ohne(o))}${fuss}</div></div>` : `<div class="vc-z ich"><button type="button" class="vc-b vc-nicht" data-t="${esc(ohne(o))}">${WEG}<span>Du hast diese Nachricht gelöscht.</span></button></div>`); });
      else if (!wer) Z.push(`<div class="vc-z mitte${folge}"><div class="vc-e">${esc(z.t)}</div></div>`);
      else if (wer === 'Entwurf') Z.push(`<div class="vc-z ich denkt${folge}"><div class="vc-b">${folge ? '' : '<b>Entwurf</b>'}${esc(ohne(z.t))}</div></div>`);
      else if (wer === 'Ich') Z.push(`<div class="vc-z ich${folge}"><div class="vc-b">${esc(ohne(z.t))}${fuss}</div></div>`);
      else Z.push(`<div class="vc-z du${folge}">${folge ? '<span class="vc-av leer"></span>' : kreis(z.n)}<div class="vc-b">${folge ? '' : `<b style="color:${farbe(z.n)}">${esc(z.n)}</b>`}${esc(ohne(z.t))}${fuss}</div></div>`);
      vorher = z.w ? '' : wer;
    });
    return Z.join('');
  }
  return {
    an, max: () => an() ? 240 : 60,
    html(verlauf, bild, naechster) {
      const da = []; verlauf.forEach(z => { if (z.n && z.n !== 'Ich' && !da.includes(z.n)) da.push(z.n); }); const wer = da.slice(-3);
      return `<div class="vc-kopf"><span class="vc-avs">${wer.map(kreis).join('') || kreis('Du')}</span><span class="vc-wer"><b>Dein Wochenende</b><small>${esc([...da, 'Du'].join(', '))}</small></span></div>` + `<div class="vc-liste">${liste(verlauf, bild)}` +
        (naechster && naechster !== 'Ich' ? `<div class="vc-z du vc-tippt">${kreis(naechster)}<div class="vc-b" role="img" aria-label="${esc(naechster)} schreibt"><i></i><i></i><i></i></div></div>` : '') + '</div>';
    },
    // antippen: was die gelöschte Nachricht gewesen wäre, noch einmal antippen: wieder weg
    tipp(v) { v.querySelectorAll('.vc-nicht').forEach(b => { b.onclick = ev => { ev.stopPropagation(); const s = b.querySelector('span'), auf = b.classList.toggle('auf'); s.textContent = auf ? b.dataset.t : 'Du hast diese Nachricht gelöscht.'; }; }); },
  };
})();
