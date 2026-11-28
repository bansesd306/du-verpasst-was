const { chromium } = require('playwright');
const fs = require('fs');
const S = '/tmp/claude-0/-home-user/63329671-15b9-5bf8-8198-13df9daf7f87/scratchpad/run/';
const SZ = JSON.parse(fs.readFileSync(S + 'wege.json', 'utf8'));
const VERBOTEN = ['Umdrehen','Umdrehen.','„Umdrehen.“','„Doch bleiben.“','Doch bleiben.','Löschen.'];
const HOOK = `window.__LOG=[];window.__L=(k,x,u,pc)=>{window.__LOG.push([k,x,u,pc==null?null:pc])};
window.Protokoll={log:(t,x)=>{if(t==='text'||t==='karte'||t==='ende') window.__LOG.push(['T:'+t,x,Spiel.V.uhr,null])}};`;
function rng(seed){ let s=seed; return ()=>{ s=(s*1103515245+12345)%2147483648; return s/2147483648; }; }
async function spiel(pg, name, prefs) {
  prefs = [...prefs]; const r = rng(7); const log = [];
  await pg.evaluate(HOOK);
  await pg.evaluate('Spiel._debug.setSchnell(true)');
  await pg.evaluate('Spiel._debug.neustart()'); await pg.evaluate('Spiel._debug.nullTexte()');
  for (let t = 0; t < 9000; t++) {
    const st = await pg.evaluate(() => { const s=[...document.querySelectorAll('.schirm.an, #zimmer.an .schirm2.an')].map(x=>x.id); const b=[...document.querySelectorAll('#wahl button')].map(x=>x.textContent); return {s,b}; });
    if (st.s.includes('z-s-abz')) {
      const res = await pg.evaluate(() => ({punkte:Spiel.V.punkte, lern:Spiel.V.lernstand, typ:Spiel.V.typ, ankunft:Spiel.V.ankunft, lynn:Spiel.V.lynn, weg:Spiel.V.weg, pfad:Spiel.pfad.join(' → ')}));
      res.wahlen = log; res.rest = prefs; res.log = await pg.evaluate('window.__LOG'); return res;
    }
    if (st.s.length) { await pg.evaluate(() => { const s=document.querySelector('.schirm.an button, #zimmer.an .schirm2.an button'); if (s) s.click(); }); await pg.waitForTimeout(300); }
    else if (st.b.length) {
      const opts = st.b; let i = null;
      if (prefs.length && opts.includes(prefs[0])) i = opts.indexOf(prefs.shift());
      if (i === null) { const ok = opts.map((o,k)=>[o,k]).filter(([o])=>!VERBOTEN.includes(o)).map(x=>x[1]); i = ok.length ? ok[Math.floor(r()*ok.length)] : 0; }
      log.push(opts[i]);
      await pg.evaluate(([w]) => window.__LOG.push(['WAHL', w, Spiel.V.uhr, null]), [opts[i] + '   [' + opts.join(' / ') + ']']);
      await pg.evaluate((i) => { const b=document.querySelectorAll('#wahl button')[i]; if (b) b.click(); }, i);
      await pg.waitForTimeout(60);
    } else await pg.evaluate('Spiel._debug.tippen()');
    await pg.waitForTimeout(15);
  }
  return { pfad: 'TIMEOUT', akt: await pg.evaluate('JSON.stringify(Spiel._debug.aktuell)'), wahlen: log, log: await pg.evaluate('window.__LOG') };
}
async function lauf(b, namen, out) {
  const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; pg.on('pageerror', e => errs.push('PAGEERROR: ' + e));
  await pg.goto('http://localhost:8766/index.html'); await pg.waitForTimeout(500);
  await pg.mouse.click(640, 360); await pg.waitForTimeout(300);
  await pg.evaluate(() => document.querySelector('#z-menue .spielen').click()); await pg.waitForTimeout(1500);
  for (const n of namen) { const res = await spiel(pg, n, SZ[n]); out[n] = res; fs.writeFileSync(S + 'w/' + n + '.json', JSON.stringify(res)); console.log(n, res.pfad, res.ankunft, res.typ, res.lynn, 'rest', JSON.stringify(res.rest)); }
  out['_err_' + namen[0]] = errs;
}
(async () => {
  const sel = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(SZ);
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const k = +(process.env.K || 3); const out = {};
  const grp = [...Array(k)].map((_, i) => sel.filter((_, j) => j % k === i)).filter(g => g.length);
  await Promise.all(grp.map(g => lauf(b, g, out)));
  const pg = await b.newPage(); await pg.goto('http://localhost:8766/index.html'); await pg.waitForTimeout(300);
  out._labels = await pg.evaluate('Spiel.labels'); fs.writeFileSync(S + 'w/_labels.json', JSON.stringify(out._labels));
  await b.close();
  fs.writeFileSync(process.env.OUT || S + 'ergebnis.json', JSON.stringify(out));
})();
