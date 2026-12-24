// Spieluhr zum Anhalten: ersetzt Zeit, Wecker und Bildtakt der Seite. Erst läuft sie mit der echten Zeit mit (Laden), dann stellt der Film sie Bild für Bild weiter.
(() => {
  const echt = { st: setTimeout.bind(window), si: setInterval.bind(window), ci: clearInterval.bind(window), now: performance.now.bind(performance), raf: requestAnimationFrame.bind(window), D: Date };
  const D0 = echt.D.now(); let t = echt.now(), id = 1, T = new Map(), R = new Map(); const kanal = new MessageChannel(), warter = []; kanal.port1.onmessage = () => warter.shift()();
  const luft = () => new Promise(r => { warter.push(r); kanal.port2.postMessage(0); });
  performance.now = () => t;
  window.Date = class extends echt.D { constructor(...a) { if (a.length) super(...a); else super(D0 + t); } static now() { return D0 + t; } };
  window.setTimeout = (f, ms, ...a) => { T.set(id, { z: t + Math.max(0, +ms || 0), f, a }); return id++; };
  window.setInterval = (f, ms, ...a) => { ms = Math.max(1, +ms || 0); T.set(id, { z: t + ms, f, a, i: ms }); return id++; };
  window.clearTimeout = window.clearInterval = i => { T.delete(i); };
  window.requestAnimationFrame = f => { R.set(id, f); return id++; }; window.cancelAnimationFrame = i => { R.delete(i); };
  const ruf = (f, a) => { try { typeof f === 'function' ? f(...a) : 0; } catch (e) { console.error('uhr', e); echt.st(() => { throw e; }); } };
  async function wecker(ziel) {
    for (let k = 0; k < 4000; k++) {
      let n = null, ni = 0; for (const [i, x] of T) if (x.z <= ziel && (!n || x.z < n.z)) { n = x; ni = i; }
      if (!n) break; t = Math.max(t, n.z); if (n.i) n.z += n.i; else T.delete(ni); ruf(n.f, n.a); await luft();
    }
    t = ziel;
  }
  const takt = () => { const r = R; R = new Map(); for (const f of r.values()) ruf(f, [t]); };
  // ---- Bewegungen (CSS und Web Animations) von Hand weiterstellen
  const meine = new WeakMap(); let frei = true;
  function bewegen(dt) {
    for (const a of document.getAnimations()) {
      let m = meine.get(a);
      if (!m) { if (a.playState === 'paused') continue; m = { ct: a.__alt ? +a.currentTime || 0 : 0 }; meine.set(a, m); a.pause(); }
      else if (a.playState === 'running') a.pause();
      m.ct += dt * a.playbackRate; const e = a.effect && a.effect.getComputedTiming().endTime;
      if (e !== undefined && isFinite(e) && m.ct >= e) { try { a.finish(); } catch (x) { } } else a.currentTime = m.ct;
    }
  }
  const pumpe = echt.si(async () => { if (!frei || pumpe.busy) return; pumpe.busy = 1; await wecker(echt.now()); if (frei) takt(); pumpe.busy = 0; }, 8);
  window.__uhr = {
    halt() { frei = false; document.getAnimations().forEach(a => { a.__alt = 1; }); },
    async schritt(dt) { await wecker(t + dt); takt(); await luft(); bewegen(dt); for (const v of document.querySelectorAll('video')) if (!v.paused || v.__meins) { v.__meins = 1; v.pause(); if (v.duration) v.currentTime = (v.currentTime + dt / 1000) % v.duration; } },
    async vor(ms) { for (let i = 0; i < ms; i += 40) { await __uhr.schritt(40); if (i % 400 === 0) await new Promise(r => echt.st(r, 15)); } },
    jetzt: () => t, luft: ms => new Promise(r => echt.st(r, ms)),
  };
})();
