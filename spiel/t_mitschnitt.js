// Mitschreiber für t_mitschnitt.py (Echtzeit-Durchlauf): Pegel am Lautsprecher alle 50 ms, jeder gestartete Ton mit Name und Lautstärke,
// alles, was das Test-Protokoll meldet (Bild, Text, Wahl, Karte, Handy …), Aussetzer (> 150 ms ohne neues Bild). Alles in window.__M.
(() => {
  const M = window.__M = { t0: performance.now(), pegel: [], toene: [], ev: [], aussetzer: [], fehler: [] };
  const jetzt = () => Math.round(performance.now() - M.t0);
  const abUrl = new WeakMap(), oFetch = window.fetch;
  window.fetch = function (u, ...a) { return oFetch.call(this, u, ...a).then(r => { const oab = r.arrayBuffer.bind(r); r.arrayBuffer = () => oab().then(b => { try { abUrl.set(b, String(u)); } catch (e) { } return b; }); return r; }); };
  const oDec = BaseAudioContext.prototype.decodeAudioData;
  BaseAudioContext.prototype.decodeAudioData = function (b, ok, f) { const url = abUrl.get(b) || ''; const p = oDec.call(this, b, buf => { if (buf) buf.__url = url; ok && ok(buf); }, f); if (p && p.then) p.then(buf => { if (buf) buf.__url = url; }).catch(() => { }); return p; };
  const oCon = AudioNode.prototype.connect; let an = null;
  AudioNode.prototype.connect = function (z, ...a) {
    (this.__out = this.__out || new Set()).add(z);
    if (z instanceof AudioDestinationNode && z.context instanceof AudioContext && !(this instanceof AnalyserNode)) {
      if (!an) { an = z.context.createAnalyser(); an.fftSize = 2048; const d = new Float32Array(2048);
        setInterval(() => { an.getFloatTimeDomainData(d); let p = 0, s = 0; for (let i = 0; i < d.length; i++) { const x = Math.abs(d[i]); if (x > p) p = x; s += x * x; } M.pegel.push([jetzt(), +p.toFixed(3), +Math.sqrt(s / d.length).toFixed(5)]); }, 50); }
      oCon.call(this, an);
    }
    return oCon.call(this, z, ...a);
  };
  function verst(n, tiefe = 0) { if (!n || tiefe > 12) return 0; if (n instanceof AudioDestinationNode) return 1; let g = 1; if (n instanceof GainNode) g = Math.abs(n.gain.value); let m = 0; if (n.__out) for (const z of n.__out) { if (z instanceof AudioParam || z instanceof AnalyserNode) continue; m = Math.max(m, verst(z, tiefe + 1)); } return g * m; }
  const oStart = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (wann, ab, dauer) {
    const e = { t: jetzt(), n: ((this.buffer && this.buffer.__url) || '?').replace(/^.*\/|\.mp3$/g, ''), loop: this.loop, d: +(dauer || (this.buffer ? this.buffer.duration - (ab || 0) : 0)).toFixed(2), ende: null };
    if (wann && this.context) e.t += Math.max(0, Math.round((wann - this.context.currentTime) * 1000));
    M.toene.push(e); setTimeout(() => { e.v = +verst(this).toFixed(3); }, 400);
    this.addEventListener('ended', () => { e.ende = jetzt(); });
    return oStart.apply(this, arguments);
  };
  function hook() {
    if (!window.Protokoll || typeof Spiel === 'undefined') return setTimeout(hook, 50);
    const ol = Protokoll.log;
    Protokoll.log = function (typ, x) { try { const a = Spiel._debug.aktuell; M.ev.push([jetzt(), typ, String(x).slice(0, 120), a ? a.nr + 1 : 0, Spiel.uhrText()]); } catch (e) { } return ol.apply(this, arguments); };
  }
  hook();
  let letzt = performance.now(); const f = t => { const j = performance.now(); if (j - letzt > 150) M.aussetzer.push([Math.round(letzt - M.t0), Math.round(j - letzt)]); letzt = j; requestAnimationFrame(f); }; requestAnimationFrame(f);
  addEventListener('error', e => M.fehler.push(String(e.message)));
})();
