// Gemeinsamer Start der Mustang-Tests (23.12.2026). MOTOR=1 = App-Motor, BILD=<Ordner> = Bilder (2D)
const { chromium } = require('playwright'); const path = require('path');
module.exports = async fn => {
  const M = !!process.env.MOTOR, b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); pg.setDefaultTimeout(8000); const errs = [];
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load|Fetch API/.test(m.text())) errs.push(m.text()); });
  let rot = 0; const ok = (n, c, x) => { if (!c) rot++; console.log((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + JSON.stringify(x))); };
  await pg.goto('file://' + (M ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html'))); await pg.waitForTimeout(800);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos', { position: { x: 30, y: 20 } }); await pg.waitForTimeout(400); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(200);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; spiel.geld = 200000; while (spiel.boxen.length < 9) spiel.boxen.push(JSON.parse(JSON.stringify({ ...spiel.boxen[0], pferd: null })));
    window.T = { neu(name, jahre, punkte, extra) { const p = muPferdNeu(name, zufall('t-' + name), jahre, 'Wallach', punkte, 'import'); p.id = name; p.name = name; p.pflege = erzeugePflege(p); p.maehneSeit = p.schopfSeit = spiel.tag; p.werte.charakter.mut = p.werte.charakter.nerven = 50; p.befunde = []; p.wild.da = spiel.tag; Object.assign(p, extra || {}); const b = spiel.boxen.find(x => !x.pferd); Object.assign(b, { pferd: p, krippeVoll: true, mistig: false, mistStufe: 0, tot: false }); return p; },
      pf: n => (alleEigenenPferde().find(x => x.p.id === n) || {}).p, ueben(n, q) { let R; for (let i = 0; i < 3; i++) R = muAkt('antwort', n, q); return R; },
      datum(s, t) { const d = datum(); let n = 0; while ((datum(spiel.tag).s !== s || datum(spiel.tag).t !== t) && n++ < 60) spiel.tag++; return datum(); },
      gesund() { spiel.boxen.forEach(b => { if (b.pferd) { b.pferd.pflege.gesundheit = 95; b.pferd.pflege.wohl = 85; b.pferd.befunde = []; delete b.pferd.klinik; delete b.pferd.quarantaene; b.krippeVoll = true; b.mistig = false; } }); } }; });
  const F = async () => { await pg.waitForSelector('#appSeiteF'); await pg.waitForTimeout(1100); return (await pg.$('#appSeiteF')).contentFrame(); };
  const bild = async n => { if (process.env.BILD) await pg.screenshot({ path: process.env.BILD + '/' + n + '.png' }); };
  try { await fn({ pg, M, ok, F, bild }); } catch (e) { rot++; console.log('✗ ABBRUCH', String(e.stack || e).slice(0, 700)); }
  ok('keine Seitenfehler', !errs.length, errs.slice(0, 5)); console.log(rot ? `${rot} rot` : 'alles grün'); await b.close(); process.exit(rot ? 1 : 0);
};
