// 2.12.2026 (Dome: „die Hofkarte vom 3D-Spiel statt des Hauptmenüs, nicht Hofplan“): Hofkarte im 2D = Seitenansicht der 3D-App (iframe, Daten aus HB2D.hof), Gebäude antippbar, Schilder-Zeile mit den alten Ids; echte Klicks.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/hofkarte-test.js   (BILDER=<Ordner>, VIEW=390x844)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [vw, vh] = (process.env.VIEW || '1366x768').split('x').map(Number);
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: vw, height: vh } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => { out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || ''))); };
  const bild = async n => { if (process.env.BILDER) await pg.screenshot({ path: path.join(process.env.BILDER, n + '.png') }); };
  await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; speicherSperre = true; planAutoSetzen && planAutoSetzen(); zeigeHaupt(); });
  await pg.waitForTimeout(800); await pg.frames().find(x => x !== pg.mainFrame()).waitForFunction(() => document.querySelectorAll('.gebaeude').length > 0, null, { timeout: 8000 }).catch(() => {}); await bild('hofkarte');
  const f = pg.frames().find(x => x !== pg.mainFrame() && x.parentFrame() === pg.mainFrame());
  const a = await pg.evaluate(() => ({ h1: document.querySelector('#hauptMenue .hm-umschalter button.an').textContent.replace(/^\S+\s/, ''), frame: !!document.querySelector('#hkKarte iframe'), ids: ['hmImmo', 'hmStall', 'hmMarkt', 'hmHof', 'hmEnzy', 'hmAnh', 'hmGnade', 'hmFried', 'hmEnde'].every(i => document.getElementById(i)) }));
  ok('Titel „Hofkarte“, Karte als Seitenansicht (iframe)', a.h1 === 'Hofkarte' && a.frame, JSON.stringify(a));
  ok('alte Kachel-Ids (Tutorial) bleiben', a.ids, JSON.stringify(a));
  const g = f ? await f.evaluate(() => ({ geb: document.querySelectorAll('.gebaeude').length, svg: !!document.getElementById('karte') && document.getElementById('karte').children.length > 3 })) : null;
  ok('Karte zeigt Gebäude (Vorderwand + Dach)', !!g && g.geb > 0 && g.svg, JSON.stringify(g));
  const stall = f && await f.$('.gebaeude[data-geh="stall"]'); ok('Stall-Gebäude vorhanden', !!stall);
  if (stall) { await stall.click({ force: true }); await pg.waitForTimeout(600); ok('Klick auf den Stall öffnet das Whiteboard/Stall', await pg.evaluate(() => !document.getElementById('hauptMenue').classList.contains('offen'))); }
  await pg.evaluate(() => zeigeHaupt()); await pg.waitForTimeout(800); await pg.frames().find(x => x !== pg.mainFrame()).waitForFunction(() => document.querySelectorAll('.gebaeude').length > 0, null, { timeout: 8000 }).catch(() => {});
  const f2 = pg.frames().find(x => x !== pg.mainFrame() && x.parentFrame() === pg.mainFrame()), w = f2 && await f2.$('.gebaeude[data-geh="weide"]');
  if (w) { await w.evaluate(el => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))); await pg.waitForTimeout(500); ok('Klick auf eine Weide öffnet den Weiden-Dialog', await pg.evaluate(() => !document.getElementById('dlg').hidden && /Weide|Wiese/.test(document.getElementById('dlg').innerText)), await pg.evaluate(() => document.getElementById('dlg').hidden + ' / ' + document.getElementById('dlg').innerText.slice(0, 100))); }
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; zeigeHaupt(); }); await pg.waitForTimeout(500);
  await pg.click('[data-hmans="kacheln"]'); await pg.click('#hmHof'); await pg.waitForTimeout(400); ok('Schild „Hofverwaltung“ geht noch', await pg.evaluate(() => document.getElementById('nebenSchirm').classList.contains('offen')));
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
