// Gruppe 6 P1 (2.12.2026): Pony-Paddockboxenstall im 2D (BAUTEN.ponypaddock, Boxgrößen P1–P3, Preis, Plan, Dialog mit echtem Klick, Nächte bis zur Fertigstellung). MOTOR=1 prüft den Motor.
const { chromium } = require('playwright'); const path = require('path');
const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
const R = [], ok = (n, v, d) => R.push((v ? '✓ ' : '✗ ') + n + (v || d == null ? '' : ' – ' + d));
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file:///' + datei.split(String.fromCharCode(92)).join('/')); await pg.waitForTimeout(800);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(300); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'H'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(500);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; speicherSperre = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.admin = false; spiel.geld = 400000; planAutoSetzen(); hofBereich = 'bauen'; zeigeHof('hof'); });
  await pg.waitForTimeout(300);
  const d = await pg.evaluate(() => ({ gr: ['p1', 'p2', 'p3'].map(k => BOX_GR[k].b + 'x' + BOX_GR[k].l).join(','), bau: !!BAUTEN.ponypaddock, typen: BOX_GR_TYPEN.ponypaddock.join(','), preis: ['p1', 'p2', 'p3'].map(g => bauPreis('ponypaddock', 1, { boxen: 4, gr: g })), plan: planMassTyp('ponypaddock', 4, 1, 'p2') }));
  ok('Boxgrößen P1 2,5 / P2 3 / P3 3,5 m', d.gr === '2.5x2.5,3x3,3.5x3.5', d.gr);
  ok('BAUTEN.ponypaddock mit Typen p1–p3', d.bau && d.typen === 'p1,p2,p3', d.typen);
  ok('Preis steigt mit der Boxgröße', d.preis[0] < d.preis[1] && d.preis[1] < d.preis[2], JSON.stringify(d.preis));
  ok('Plangröße (Kacheln) ist gesetzt', Array.isArray(d.plan) && d.plan[0] >= 2 && d.plan[1] >= 2, JSON.stringify(d.plan));
  ok('Kachel im Bauen-Fenster', (await pg.locator('[data-bau="ponypaddock"]').count()) > 0);
  await pg.click('[data-bau="ponypaddock"]'); await pg.waitForTimeout(300);
  ok('Bau-Fenster hat Boxgröße', (await pg.locator('#bauGr').count()) > 0);
  if (await pg.locator('#bauGr').count()) { const opt = await pg.evaluate(() => [...document.querySelectorAll('#bauGr option')].map(o => o.value).join(',')); ok('Boxgrößen-Auswahl nur P1–P3', opt === 'p1,p2,p3', opt); await pg.selectOption('#bauGr', 'p3'); await pg.waitForTimeout(200); }
  const vor = await pg.evaluate(() => ({ n: gebaeude().length, geld: spiel.geld }));
  await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const nach = await pg.evaluate(() => { const g = gebaeude().filter(x => x.typ === 'ponypaddock').pop(); return { n: gebaeude().length, geld: spiel.geld, gr: g && g.gr }; });
  ok('Gebaut in Auftrag: P3, Geld abgebucht', nach.n === vor.n + 1 && nach.gr === 'p3' && nach.geld < vor.geld, JSON.stringify(nach));
  R.forEach(l => console.log(l)); console.log(errs.length ? '✗ Seitenfehler: ' + errs.join(';') : '✓ keine Seitenfehler'); await b.close(); process.exit(R.some(l => l[0] === '✗') || errs.length ? 1 : 0); })();
