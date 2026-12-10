// Rheinisch-Deutsches Kaltblut in der Enzyklopädie mit echten Klicks: Menü → Enzyklopädie → Rassen-Kachel → Rassenansicht; Pferdewissen „Gefährdete Rassen“ (10.12.2026)
// Start: $env:NODE_PATH = "C:\Users\dome_\werkzeug-node\pw\node_modules"; node tests/rdk-enz-klick-test.js [Bilderordner]   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path'); const ORD = process.argv[2];
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (x != null ? ' – ' + x : ''));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; });
  await pg.click('#menueKnopf'); await pg.waitForTimeout(150); await pg.click('#mEnzy'); await pg.waitForTimeout(400);
  const kachel = await pg.$('[data-rasse="rdk"]'); ok('Kachel Rheinisch-Deutsches Kaltblut da', !!kachel);
  if (kachel) { await kachel.scrollIntoViewIfNeeded(); await kachel.click(); await pg.waitForTimeout(600); }
  if (ORD) await pg.screenshot({ path: ORD + '/rdk-ansicht.png' });
  const t = await pg.evaluate(() => document.body.innerText);
  ok('Rassenansicht zeigt den Namen', /Rheinisch-Deutsches Kaltblut/.test(t));
  ok('Stockmaß steht da', /Stockma(ß|ss)/.test(t));
  ok('Zuchtverband genannt', /Rheinisches Pferdestammbuch|Pferdestammbuch|Zuchtverband/i.test(t), (t.match(/[^\n]*(Pferdestammbuch|Zuchtverband)[^\n]*/) || [''])[0].slice(0, 100));
  /* Pferdewissen-Reiter, Karte über gefährdete Rassen */
  await pg.evaluate(() => { const z = document.getElementById("zu"); if (z) z.click(); }); await pg.waitForTimeout(200); await pg.click("#menueKnopf"); await pg.waitForTimeout(150); await pg.click("#mEnzy"); await pg.waitForTimeout(400);
  const tabs = await pg.$$eval('.enz-tabs button', bs => bs.map(x => x.dataset.kat + ':' + x.textContent));
  const wk = tabs.find(x => /wissen/i.test(x)); ok('Reiter Pferdewissen da', !!wk, tabs.join(' | '));
  if (wk) { await pg.click(`.enz-tabs button[data-kat="${wk.split(':')[0]}"]`); await pg.waitForTimeout(400); }
  const t2 = await pg.evaluate(() => document.body.innerText); if (ORD) await pg.screenshot({ path: ORD + "/rdk-wissen.png" });
  ok('Pferdewissen nennt das Rheinisch-Deutsche Kaltblut', /Rheinisch-Deutsche/.test(t2));
  ok('keine Seitenfehler', !errs.length, errs.join('|')); console.log(out.join('\n')); await b.close(); process.exit(out.some(l => l[0] === '✗') ? 1 : 0);
})();
