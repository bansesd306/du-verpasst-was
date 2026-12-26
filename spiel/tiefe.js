// =====================================================================
//  PROBE tiefe (24.12.): Standbilder mit echter Tiefe. Zu jedem Szenenbild gibt es eine Tiefenkarte (proc/v105_tiefe.py, app/tiefe.json).
//  Ein kleines Grafikprogramm verschiebt damit nahe und ferne Bildteile verschieden weit: langsame Kamerafahrt, am Handy zusätzlich beim Neigen, am Laptop mit der Maus.
//  Die Ebene mit den Gesichtern steht still, darum passen Mund und Augen weiter genau. Ränder bewegen sich nie, es wird nichts vergrößert.
//  Fällt weg bei: kein WebGL, „weniger Bewegung“ im System, Schnelldurchlauf. Dann steht das normale Bild da.
// =====================================================================
const Tiefe = (() => {
  const RUHIG = matchMedia('(prefers-reduced-motion:reduce)').matches, SPAR = typeof SPARMODUS !== 'undefined' && SPARMODUS;
  const TAKT = SPAR ? 33 : 24; let BREITE = SPAR && !(navigator.deviceMemory >= 8) ? 1440 : 1920;   // 26.12.: Geräte mit viel Speicher rechnen in voller Breite (kaum sichtbar schärfer, Speicher und Tempo nachgemessen), wer nicht mitkommt, geht unten stufenweise zurück
  let karten = null, laeuft = false, tot = false, da = [], neigX = 0, neigY = 0, zielX = 0, zielY = 0, letzte = 0;
  // Safari und alle Browser auf dem iPhone verrechnen eine Grafikfläche mit „color-dodge“ falsch (das Bild stand riesig in der Ecke, nur noch als Lichtfleck). Dort rechnet die Lampe selbst Bild × L aus und wird nur dazugezählt
  const SUMME = /AppleWebKit/.test(navigator.userAgent) && !/Chrome\//.test(navigator.userAgent);
  const lampen = [], vorrat = [];   // höchstens drei Grafikflächen, reihum wiederverwendet (altes und neues Bild beim Überblenden + eine frei)
  const an = () => !tot && !RUHIG && Probe.an('tiefe');
  function holen() { if (karten) return karten; return karten = fetch('app/tiefe.json').then(r => r.ok ? r.json() : Promise.reject(r.status)).then(j => (karten.fertig = j)).catch(() => { karten = null; return null; }); }

  const VS = 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  // Von nah nach fern durch die Schichten: die erste, die nach dem Verschieben an dieser Stelle liegt, ist zu sehen
  const FS = `precision highp float;varying vec2 u;uniform sampler2D b,t;uniform vec3 k;uniform float f;
    float d(vec2 q){return texture2D(t,q).r;}
    void main(){
      vec2 r=min(u,1.-u);float rand=smoothstep(0.,.07,r.x)*smoothstep(0.,.1,r.y);
      vec2 v=(k.xy+(u-.5)*k.z)*rand;float s=1.,h=1./14.,vs=1.,vd=1.;vec2 q=u-v*(1.-f);
      for(int i=0;i<14;i++){q=u-v*(s-f);float w=d(q);if(w>=s)break;vs=s;vd=w;s-=h;}
      float w=d(q),a=(w-s),c=(vs-vd);float m=clamp(a/(a+c+1e-4),0.,1.);s=mix(s,vs,m);q=u-v*(s-f);
      gl_FragColor=vec4(texture2D(b,q).rgb,1.);}`;
  // Party: zwei farbige Scheinwerfer, die über Gesichter, Haare und Wände wandern (Richtung der Flächen aus der Tiefenkarte).
  // Eigene kleine Fläche über Mund und Augen, sonst blieben die unbeleuchtet. Ergebnis L/(1+L) mit „color-dodge“ = Bild × (1+L)
  const FS_LICHT = `precision highp float;varying vec2 u;uniform sampler2D b,t;uniform vec4 l1,l2,s4;uniform vec3 c1,c2;uniform vec2 rd;   // rd (PROBE breit): Neben dem Bild geht es weiter, also läuft das Licht zum Bildrand hin aus, sonst hört es dort wie abgeschnitten auf. s4 (PROBE tuerauf): Ort, Stärke und halbe Breite des Schattens, Breite des Lichtstreifens (0 = kein Tor)
    float d(vec2 q){return texture2D(t,q).r;}
    vec3 schein(vec4 l,vec3 c,vec2 q,float z,vec3 n){vec3 r=vec3((l.xy-q)*vec2(1.78,1.),l.z-z*.6);float a=dot(r,r);return c*l.w*max(dot(n,r/sqrt(a)),0.)/(.25+a*2.2);}
    void main(){vec2 e=vec2(1./240.,1./135.);float z=d(u);vec2 g=vec2(d(u-vec2(e.x,0.))-d(u+vec2(e.x,0.)),d(u-vec2(0.,e.y))-d(u+vec2(0.,e.y)));float s=1.-smoothstep(.03,.13,length(g));vec3 n=normalize(vec3(g*s,.16));   // s: an Umrissen flach beleuchten, sonst entsteht ein heller Saum
     
      vec3 l=schein(l1,c1,u,z,n)+schein(l2,c2,u,z,n);
      if(s4.w>0.){float x=u.x-z*.05,k=length(vec2((x-s4.x)*1.78,max(0.,.30-u.y))/s4.z);l*=(1.-s4.y*(1.-smoothstep(.62,1.35,k)))*smoothstep(s4.w,s4.w-.22,x+u.y*.06)*smoothstep(.30,.62,z);}
      vec2 rn=min(u,1.-u);l*=mix(1.,smoothstep(0.,.16,rn.x),rd.x)*mix(1.,smoothstep(0.,.16,rn.y),rd.y);
      gl_FragColor=${SUMME ? 'vec4(l*texture2D(b,u).rgb,0.)' : 'vec4(l/(1.+l),1.)'};}`;
  function flaeche(licht) {
    const c = document.createElement('canvas'); c.className = licht ? 'tiefenlicht' + (SUMME ? ' summe' : '') : 'tiefe'; c.width = licht ? 480 : 16; c.height = licht ? 270 : 9;
    const gl = c.getContext('webgl', { alpha: !!licht && SUMME, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', preserveDrawingBuffer: false }); if (!gl) return null;
    const teil = (art, q) => { const s = gl.createShader(art); gl.shaderSource(s, q); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const p = gl.createProgram(); gl.attachShader(p, teil(gl.VERTEX_SHADER, VS)); gl.attachShader(p, teil(gl.FRAGMENT_SHADER, licht ? FS_LICHT : FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link'); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    const tex = i => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b)); };
    tex(0); tex(1); const ort = n => gl.getUniformLocation(p, n); gl.uniform1i(ort('b'), 0); gl.uniform1i(ort('t'), 1);
    const o = { c, gl, k: ort('k'), f: ort('f'), l1: ort('l1'), l2: ort('l2'), c1: ort('c1'), c2: ort('c2'), s4: ort('s4'), rd: ort('rd'), frei: true, weg: false };
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); o.weg = true; c.remove(); [vorrat, lampen].forEach(v => { const i = v.indexOf(o); if (i >= 0) v.splice(i, 1); }); });
    return o;
  }
  function nimm() {
    let o = vorrat.find(x => !x.c.isConnected && !x.belegt); if (!o && vorrat.length < 3) { o = flaeche(); if (o) vorrat.push(o); else tot = true; }
    return o;
  }
  // Das Grafikprogramm einmal übersetzen lassen, solange noch das Menü steht: Beim ersten Bild stockte sonst die Blende
  function vorwaermen() { if (!an() || vorrat.length) return; try { const o = nimm(); if (o) { o.gl.viewport(0, 0, 16, 9); o.gl.drawArrays(o.gl.TRIANGLES, 0, 3); o.gl.flush(); } } catch (e) { tot = true; } }
  addEventListener('load', () => setTimeout(() => (window.requestIdleCallback || setTimeout)(vorwaermen), 1200));
  function lampe() { let o = lampen.find(x => !x.c.isConnected); if (!o && lampen.length < 2) { o = flaeche(true); if (o) lampen.push(o); } return o; }
  function anknipsen(o) {
    const l = o.lampe = lampe(); if (!l) return; const g = l.gl; if (SUMME && o.klein) { g.activeTexture(g.TEXTURE0); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, o.klein); } g.activeTexture(g.TEXTURE1); g.texImage2D(g.TEXTURE_2D, 0, g.LUMINANCE, g.LUMINANCE, g.UNSIGNED_BYTE, o.karteBild); g.viewport(0, 0, 480, 270); l.party = false; o.innen.appendChild(l.c);
  }
  // Bild und Tiefenkarte schon entschlüsselt bereitlegen, damit beim Bildwechsel nichts ruckelt
  const bereit = new Map();
  function vorbereiten(datei) {
    if (!an() || !datei || !window.createImageBitmap) return Promise.resolve(null); if (bereit.has(datei)) return bereit.get(datei);
    const w = (async () => {
      const j = await holen(); const e = j && j[datei]; if (!e) return null;
      const roh = Uint8Array.from(atob(e[1]), z => z.charCodeAt(0));
      const [b, t] = await Promise.all([fetch(datei).then(r => r.blob()).then(x => createImageBitmap(x)), createImageBitmap(new Blob([roh], { type: 'image/webp' }))]);
      return { b, t, f: e[0] };
    })().catch(() => null);
    bereit.set(datei, w); while (bereit.size > 2) { const [k, alt] = bereit.entries().next().value; bereit.delete(k); alt.then(x => { if (x && !x.benutzt) { x.b.close(); x.t.close(); } }); }
    return w;
  }
  const messer = document.createElement('canvas'); messer.width = 96; messer.height = 54;
  // engine.js: direkt bevor das neue Bild eingehängt wird
  async function lege(innen, datei, party) {
    if (!an()) return; const x = await Promise.race([vorbereiten(datei), new Promise(r => setTimeout(r, 350))]); if (!x) return;
    const img = innen.querySelector('img'), o = nimm(); if (!img || !o) return; o.belegt = true;
    try {
      const { gl, c } = o, B = Math.min(BREITE, x.b.width), H = Math.round(B * x.b.height / x.b.width); if (c.width !== B || c.height !== H) { c.width = B; c.height = H; gl.viewport(0, 0, B, H); }
      gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, x.b); gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, x.t); gl.uniform1f(o.f, x.f);
      const m = messer.getContext('2d', { willReadFrequently: true }); m.drawImage(x.t, 0, 0, 96, 54); o.karte = m.getImageData(0, 0, 96, 54).data; o.fokus = x.f;
      if (SUMME) { o.klein = o.klein || Object.assign(document.createElement('canvas'), { width: 480, height: 270 }); o.klein.getContext('2d').drawImage(x.b, 0, 0, 480, 270); }
      x.benutzt = true; bereit.delete(datei); x.b.close(); if (o.karteBild) o.karteBild.close(); o.karteBild = x.t; o.lampe = null;
    } catch (e) { o.belegt = false; return; }
    o.c.className = 'tiefe ' + img.className; o.c.style.cssText = img.style.cssText; img.after(o.c); o.innen = innen; if (party) { anknipsen(o); if (o.lampe) o.lampe.party = true; } else if (Tuerauf.licht(performance.now())) anknipsen(o); o.mit = o.geh = null; o.belegt = false; if (!da.includes(o)) da.push(o);
    wache = wache || setInterval(ruhen, 2000);
    fensterAb = 0; o.jung = performance.now(); male(o, performance.now()); if (!laeuft) { laeuft = true; requestAnimationFrame(takt); }
  }
  // Was sonst auf dem Bild liegt (Lichterkette, Funken, Tropfen), wandert mit seiner Stelle mit
  function mitlaufen(o) {
    const r = o.innen, w = r.clientWidth, h = r.clientHeight; o.mit = []; if (!w) return;
    r.querySelectorAll('.ov > i, .funken > i, .ov-v, .fw, .pr-regen, .pr-tv, .pr-geht, .pr-nebel, .pr-tuer, .pr-buch, .pr-spalt').forEach(e => {
      let x = e.offsetLeft + e.offsetWidth / 2, y = e.offsetTop + e.offsetHeight / 2; if (e.classList.contains('fw')) return;
      const i = (Math.min(53, Math.max(0, Math.round(y / h * 54))) * 96 + Math.min(95, Math.max(0, Math.round(x / w * 96)))) * 4, k = o.karte[i] / 255 - o.fokus; if (Math.abs(k) > .05 && !e.classList.contains('ov-v')) o.mit.push([e, k, x / w - .5, y / h - .5]);
    });
  }
  let kam = [0, 0, 0], kraft = 1, fest = null;
  function kamera(t) { if (fest) { kam = fest; return; } const s = t / 1000; kam = [(.0095 * Math.sin(s / 4.6) + .002 * Math.sin(s / 2.1) + neigX * .0125) * kraft, (.005 * Math.sin(s / 6.1 + 1) + neigY * .009) * kraft, .026 * Math.sin(s / 8.3 + .6) * kraft]; }
  const handy = { ab: 0, art: 'aus', x: .5, y: .5 };
  function leuchten(art, e) {   // engine.js: effekt handylicht
    const o = da[da.length - 1]; if (!o || !an() || !e) return; if (art === 'aus' && handy.art !== 'an') return;
    const p = e.handy ? [e.handy[0] + e.handy[2] / 2, e.handy[1] + e.handy[3] / 2] : [-.04, .58]; Object.assign(handy, { ab: performance.now(), art: art === 'an' || art === 'aus' ? art : 'kurz', x: p[0], y: p[1] });
    if (!o.lampe || !o.lampe.c.isConnected) anknipsen(o);
  }
  function tuer() { if (!an() || !da.length) return false; da.forEach(o => { if (o.c.isConnected && (!o.lampe || !o.lampe.c.isConnected)) anknipsen(o); }); return da.some(o => o.lampe && o.lampe.c.isConnected); }   // PROBE tuerauf: Lampe über das Bild legen; false = geht hier nicht
  // Farben wie die Lichtanlage auf der Party; Takt vom Lied (124 Schläge pro Minute), nie ein Blitz: höchstens zwei weiche Wellen pro Sekunde
  const FARBEN = [[1, .18, .75], [.25, .45, 1], [1, .5, .15], [.5, .2, 1]];
  function lichter(o, t) {
    const { gl } = o; if (o.weg || gl.isContextLost()) return; gl.uniform2f(o.rd, Breit.rx > 2 ? 1 : 0, Breit.ry > 2 ? 1 : 0); const tor = Tuerauf.licht(t);
    if (tor) { gl.uniform4fv(o.l1, tor.l1); gl.uniform4fv(o.l2, tor.l2); gl.uniform3fv(o.c1, tor.c1); gl.uniform3fv(o.c2, tor.c2); gl.uniform4fv(o.s4, tor.s); gl.drawArrays(gl.TRIANGLES, 0, 3); o.tor = true; return; }   // PROBE tuerauf
    if (o.tor) { o.tor = false; gl.uniform4f(o.s4, 0, 0, 0, 0); if (!o.party) { o.c.remove(); return; } }
    if (!o.party) {   // das Handy leuchtet auf: Das Licht fällt von dort auf Decke, Kissen, Wand
      const s = (t - handy.ab) / 1000, w = handy.art === 'an' ? Math.min(1, s / .5) : handy.art === 'aus' ? Math.max(0, 1 - s / .5) : s < .14 ? s / .14 : Math.max(0, 1 - Math.pow((s - .14) / 1.9, 2));
      gl.uniform4f(o.l1, handy.x, handy.y, .62, 1.5 * w); gl.uniform4f(o.l2, 0, 0, 1, 0); gl.uniform3f(o.c1, .42, .66, 1); gl.uniform3f(o.c2, 0, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); if (!w && s > .6) o.c.remove(); return;
    }
    const s = t / 1000, puls = .72 + .28 * Math.pow(.5 + .5 * Math.cos(s * 124 / 60 * Math.PI), 2), n = s / 7, i = Math.floor(n), m = Math.min(1, Math.max(0, (n - i - .7) / .3)), f = j => FARBEN[(i + j) % 4].map((x, q) => x + (FARBEN[(i + j + 1) % 4][q] - x) * m);
    gl.uniform4f(o.l1, .5 + .62 * Math.sin(s / 2.3), .22 + .16 * Math.sin(s / 1.7), 1.05, 1.15 * puls); gl.uniform4f(o.l2, .5 + .62 * Math.sin(s / 3.1 + 2.4), .3 + .2 * Math.cos(s / 2.2), 1, .95 * puls); gl.uniform3fv(o.c1, f(0)); gl.uniform3fv(o.c2, f(2)); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function male(o, t) {
    const { gl } = o; if (o.weg || gl.isContextLost()) return; if (t !== male.t) { male.t = t; kamera(t); }
    if (o.lampe && o.lampe.c.parentNode === o.innen) lichter(o.lampe, t); { const g = o.geh || [0, 0, 0]; gl.uniform3f(o.k, kam[0] + g[0], kam[1] + g[1], kam[2] + g[2]); } gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (o.mit) o.mit.forEach(([e, k, x, y]) => { e.style.translate = `${((kam[0] + x * kam[2]) * k * 1920).toFixed(1)}px ${((kam[1] + y * kam[2]) * k * 1080).toFixed(1)}px`; });
  }
  // Kommt das Gerät nicht mit (unter 22 Bilder je Sekunde, zweimal 3 s lang, oder unter 11 nach knapp zwei Sekunden), rechnet es erst gröber; reicht das nicht, läuft die Fahrt aus und das normale Bild bleibt stehen
  let fensterAb = 0, fensterN = 0, schlecht = 0, aus = 0, immer = false; document.addEventListener('visibilitychange', () => { fensterAb = 0; });
  function tempo(t) {
    if (immer || fest) return; if (aus) { kraft = Math.max(0, 1 - (t - aus) / 1200); if (!kraft) tot = true; return; }
    if (!fensterAb) { fensterAb = t; fensterN = 0; return; } fensterN++; const kriecht = t - fensterAb > 1800 && fensterN / (t - fensterAb) * 1000 < 11;   // kriecht: sofort handeln
    if (t - fensterAb < 3000 && !kriecht) return;
    schlecht = kriecht ? 2 : fensterN / (t - fensterAb) * 1000 < 22 ? schlecht + 1 : 0; fensterAb = 0; if (schlecht < 2) return; schlecht = 0;
    if (BREITE > 1024) { BREITE = BREITE > 1440 ? 1440 : 1024; da.forEach(o => { const H = Math.round(BREITE * o.c.height / o.c.width); o.c.width = BREITE; o.c.height = H; o.gl.viewport(0, 0, BREITE, H); }); } else aus = t;
  }
  // Eine Fläche, die gerade kein Bild zeigt, gibt nach vier Sekunden ihren Grafikspeicher zurück (rund 20 MB je Fläche; auf Handys knapp). Das nächste `lege` legt ihn neu an.
  // Eigener Zeitgeber, weil `takt` aufhört, sobald kein Bild mit Tiefe mehr da ist
  let wache = 0;
  function ruhen() {
    const t = performance.now(); let offen = false;
    vorrat.forEach(o => {
      if (o.weg || o.c.width === 16) return; offen = true; if (o.c.isConnected || o.belegt) { o.leerAb = 0; return; } o.leerAb = o.leerAb || t; if (t - o.leerAb < 4000) return;
      const { gl, c } = o; c.width = 16; c.height = 9; o.leerAb = 0; [gl.TEXTURE0, gl.TEXTURE1].forEach(x => { gl.activeTexture(x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 1, 1, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, new Uint8Array(1)); });
    });
    if (!offen) { clearInterval(wache); wache = 0; }
  }
  let verdecktAb = 0; const verdeckt = t => { if (!document.getElementById('schwarz').classList.contains('an')) { verdecktAb = 0; return false; } verdecktAb = verdecktAb || t; return t - verdecktAb > 3600; };   // hinter Schwarz nichts rechnen
  function takt(t) {
    da = da.filter(o => !o.weg && o.c.isConnected || t - o.jung < 1500 && !o.weg); if (!da.length) { laeuft = false; return; }
    requestAnimationFrame(takt); if (t - letzte < TAKT - 4 || document.hidden) return; letzte = t; if (verdeckt(t) || document.documentElement.classList.contains('ist-hoch')) { fensterAb = 0; return; }   // auch nicht, solange das Handy hochkant alles verdeckt: Ohne schnelle Grafikkarte staute sich das, beim Zurückdrehen stand das Bild bis zu 20 s
    tempo(t);
    neigX += (zielX - neigX) * .07; neigY += (zielY - neigY) * .07;
    if (!an()) { da.forEach(o => { if (o.mit) o.mit.forEach(([e]) => { e.style.translate = ''; }); o.c.remove(); if (o.lampe) o.lampe.c.remove(); }); da = []; return; }
    if (document.getElementById('buehne').classList.contains('einfrieren')) return;   // Verlauf/Handy-Blick: alles steht
    da.forEach(o => { if (!o.c.isConnected) return; if (!o.mit && t - o.jung > 60) mitlaufen(o); male(o, t); });
  }
  // Handy neigen (Android ohne Nachfrage; iPhones fragen erst um Erlaubnis, dort bleibt es bei der langsamen Fahrt). Ausgangslage = wie man das Handy gerade hält
  let ruheB = null, ruheG = null; const grenze = x => Math.max(-1, Math.min(1, x));
  addEventListener('deviceorientation', e => {
    if (e.beta == null || !an()) return; const w = (screen.orientation && screen.orientation.angle) || window.orientation || 0, quer = w === 90 ? 1 : w === 270 || w === -90 ? -1 : 0;
    const a = quer ? e.beta * quer : e.gamma, b = quer ? -e.gamma * quer : e.beta; if (ruheB === null || Math.abs(a - ruheB) > 60 || Math.abs(b - ruheG) > 60) { ruheB = a; ruheG = b; }
    ruheB += (a - ruheB) * .006; ruheG += (b - ruheG) * .006; zielX = grenze((a - ruheB) / 14); zielY = grenze((b - ruheG) / 14);
  });
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { zielX = -(e.clientX / innerWidth - .5) * 1.6; zielY = -(e.clientY / innerHeight - .5) * 1.6; } }, { passive: true });
  // PROBE gehen: zusätzliche Fahrt für das Bild in dieser Ebene (z: nahe Dinge wachsen schneller)
  function geh(el, x, y, z) { const o = da.find(q => q.innen && el.contains(q.innen)); if (o) o.geh = [x, y, z]; }
  return { lege, geh, leuchten, tuer, vorbereiten, holen, an, _dbg: () => ({ breiten: vorrat.map(o => o.c.width), da: da.length, vorrat: vorrat.length, kam, bereit: bereit.size, mit: da.map(o => o.mit && o.mit.length) }), _immer: () => { immer = true; }, stark: k => { kraft = k; }, _fest: (x, y, z = 0) => { fest = x === undefined ? null : [x * .012, y * .008, z]; } };
})();
