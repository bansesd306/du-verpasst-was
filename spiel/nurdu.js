// =====================================================================
//  PROBE nurdu (25.12.): Am Schluss bleibt vom Titel nur „Du“.
//  „Du verpasst was“ (oder durchgestrichen) steht wie bisher. Dann gehen „verpasst was“ und der rote Strich aus, „Du“ rückt in die Mitte und wird leise.
//  Drumherum ist das Bild ganz schwarz (Körnung aus): Ein schwarzes Handy ist ein Spiegel, man sieht das eigene Gesicht um das „Du“.
//  Zum Schluss geht auch „Du“ aus. Ab dem zweiten Ende kürzer. Texteffekt allein, kein neuer Satz.
// =====================================================================
const NurDu = (() => {
  // zerlegt den fertigen (auch übersetzten) Titel: erstes Wort = „Du“/„You“, alles andere = Rest
  function teile(sp) {
    const erster = sp.firstChild, wort = erster.nodeValue, n = wort.match(/^[A-Za-z]+/)[0].length;
    const du = document.createElement('b'), rest = document.createElement('u'); du.textContent = wort.slice(0, n); rest.textContent = wort.slice(n);
    erster.remove(); while (sp.firstChild) rest.append(sp.firstChild); sp.append(du, rest); return du;
  }
  async function los(sp, warte, kurz) {
    if (!Probe.an('nurdu') || Spiel.schnell) return false;
    const du = teile(sp), mitte = sp.offsetWidth / 2 - du.offsetWidth / 2 - du.offsetLeft;
    document.getElementById('buehne').classList.add('nurdu'); sp.style.transition = ''; void sp.offsetWidth;
    sp.classList.add('nurdu'); await warte(1.3);
    du.style.transform = `translateX(${mitte}px)`; du.classList.add('leise');
    await warte(kurz ? 3.4 : 5.4); du.classList.add('aus'); await warte(kurz ? 1.6 : 2.6); return true;
  }
  function weg() { document.getElementById('buehne').classList.remove('nurdu'); const sp = document.querySelector('#titel span'); if (sp) sp.classList.remove('nurdu'); }
  return { los, weg };
})();
