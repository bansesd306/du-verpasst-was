// =====================================================================
//  HINTER DIR (Probe hinterdir): Auf Tims Feier scrollt er weiter, während hinter ihm alle lachen. Das Display wird dunkel und geht aus.
//  Im schwarzen Glas sieht man, was hinter ihm passiert: Tim trägt Mia kopfüber, einer blitzt ein Foto. Vorne im Glas ist nur sein eigener Umriss.
//  Er müsste sich nur umdrehen. Ein Tipp macht das Display wieder an, sonst geht es von selbst an, und er scrollt weiter.
//  Wer sein echtes Handy neigt, verschiebt das Spiegelbild (Glas.folge).
//  Skript: @hinterdir     (Handy mit Feed muss offen sein)
// =====================================================================
const Hinterdir = (() => {
  const BILD = 'TIM_FEIER_2'; let el = null, wach = null, nr = 0, halt = null;
  const an = () => Probe.an('hinterdir'), klasse = (k, ja = true) => { if (el) el.classList.toggle(k, ja); };
  function weg() { nr++; if (halt) halt(); halt = null; if (el) el.remove(); el = null; wach = null; const h = document.getElementById('handy'); if (h) h.classList.remove('glasaus'); }
  return {
    an, weg,
    tipp() { if (!el) return false; if (wach) wach(); return true; },   // solange das Glas schwarz ist, macht jeder Tipp nur das Display an
    async los() {
      const h = document.getElementById('handy'), sc = h && h.querySelector('.screen'); if (!an() || !sc || !h.classList.contains('an')) return;
      weg(); const n = nr, warte = ms => Spiel.spielWarte(ms); let e = el = document.createElement('div'); e.className = 'pr-hd'; e.setAttribute('aria-hidden', 'true');
      e.innerHTML = `<div class="hd-raum"><div class="hd-party"><img src="${BILDER[BILD].datei}" alt=""></div><div class="hd-licht"></div><div class="hd-licht zwei"></div></div><svg class="hd-ich" viewBox="0 0 630 760"><defs><linearGradient id="hdr" x1="0" x2=".25" y1="0" y2="1"><stop offset="0" stop-color="#c79bff"/><stop offset=".55" stop-color="#6f8cff" stop-opacity=".5"/><stop offset="1" stop-color="#6f8cff" stop-opacity="0"/></linearGradient></defs><path d="M-10 770V640C20 560 110 520 205 486C238 473 246 452 243 420C226 398 214 372 207 340C196 338 188 322 187 304C186 288 192 278 200 277C193 240 196 214 204 196C198 176 206 150 226 138L216 121C236 124 244 114 262 106L257 88C276 97 292 92 306 88C322 78 346 82 356 91L374 82C374 96 388 104 400 112L420 111C414 124 424 138 428 152C436 170 434 190 428 204C434 226 436 250 430 277C438 278 444 288 443 304C442 322 434 338 423 340C416 372 404 398 387 420C384 452 392 473 425 486C520 520 610 560 640 640V770Z" stroke-width="22" stroke-opacity="0.05"/><path d="M-10 770V640C20 560 110 520 205 486C238 473 246 452 243 420C226 398 214 372 207 340C196 338 188 322 187 304C186 288 192 278 200 277C193 240 196 214 204 196C198 176 206 150 226 138L216 121C236 124 244 114 262 106L257 88C276 97 292 92 306 88C322 78 346 82 356 91L374 82C374 96 388 104 400 112L420 111C414 124 424 138 428 152C436 170 434 190 428 204C434 226 436 250 430 277C438 278 444 288 443 304C442 322 434 338 423 340C416 372 404 398 387 420C384 452 392 473 425 486C520 520 610 560 640 640V770Z" stroke-width="12" stroke-opacity="0.07"/><path d="M-10 770V640C20 560 110 520 205 486C238 473 246 452 243 420C226 398 214 372 207 340C196 338 188 322 187 304C186 288 192 278 200 277C193 240 196 214 204 196C198 176 206 150 226 138L216 121C236 124 244 114 262 106L257 88C276 97 292 92 306 88C322 78 346 82 356 91L374 82C374 96 388 104 400 112L420 111C414 124 424 138 428 152C436 170 434 190 428 204C434 226 436 250 430 277C438 278 444 288 443 304C442 322 434 338 423 340C416 372 404 398 387 420C384 452 392 473 425 486C520 520 610 560 640 640V770Z" stroke-width="5" stroke-opacity="0.12"/><path class="voll" d="M-10 770V640C20 560 110 520 205 486C238 473 246 452 243 420C226 398 214 372 207 340C196 338 188 322 187 304C186 288 192 278 200 277C193 240 196 214 204 196C198 176 206 150 226 138L216 121C236 124 244 114 262 106L257 88C276 97 292 92 306 88C322 78 346 82 356 91L374 82C374 96 388 104 400 112L420 111C414 124 424 138 428 152C436 170 434 190 428 204C434 226 436 250 430 277C438 278 444 288 443 304C442 322 434 338 423 340C416 372 404 398 387 420C384 452 392 473 425 486C520 520 610 560 640 640V770Z"/></svg><i class="hd-blitz"></i><i class="hd-glanz"></i>`;
      sc.appendChild(e); await e.querySelector('img').decode().catch(() => {}); if (n !== nr) return;
      await warte(900); if (n !== nr) return; klasse('dimmt');   // wie jedes Handy: erst wird es dunkler, dann geht es aus
      await warte(1500); if (n !== nr) return; klasse('aus'); h.classList.add('glasaus'); Glas.sog(null);
      const raum = e.querySelector('.hd-raum'), ich = e.querySelector('.hd-ich'); halt = Glas.folge((x, y) => { raum.style.transform = `translate(${(x * 20).toFixed(1)}px,${(y * 12).toFixed(1)}px)`; ich.style.transform = `translate(${(x * -7).toFixed(1)}px,${(y * -5).toFixed(1)}px)`; });
      await warte(700); if (n !== nr) return; klasse('spiegelt'); Ton.spiele('gelaechter', { vol: .3 });
      const tipp = new Promise(r => { wach = () => { wach = null; r(); }; });
      warte(3400).then(() => { if (n === nr && wach) { klasse('blitz'); } });   // das Foto, das er später im Handy findet
      await Promise.race([tipp, warte(8200)]); if (n !== nr) return; wach = null;
      klasse('an'); h.classList.remove('glasaus'); Ton.spiele('display_klick', { vol: .4 }); Glas.sog('feed');
      await warte(260); if (n !== nr) return; weg(); await warte(500);
    },
  };
})();
