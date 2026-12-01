// 2.12.2026 (W2, Dome): Hofkarte statt Kachel-Hauptmenü im 2D – Karte mit klickbaren Gebäuden, Weiden-Schilder, Schilder-Zeile mit den alten Ids; echte Klicks.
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
  await pg.waitForTimeout(400); await bild('hofkarte');
  const a = await pg.evaluate(() => ({ h1: document.querySelector('#hauptMenue h1').textContent, karte: !!document.querySelector('#hkKarte svg'), geb: document.querySelectorAll('#hkKarte .pl-geb').length, klick: document.querySelectorAll('#hkKarte [data-ort]').length, ids: ['hmStall', 'hmMarkt', 'hmHof', 'hmEnzy', 'hmImmo', 'hmEnde'].every(i => !!document.getElementById(i)), weiden: document.querySelectorAll('.hk-weide').length }));
  ok('Titel „Hofkarte“ und Plan mit Gebäuden', a.h1 === 'Hofkarte' && a.karte && a.geb > 0, JSON.stringify(a));
  ok('Gebäude sind antippbar, alte Kachel-Ids (Tutorial) bleiben', a.klick > 0 && a.ids, JSON.stringify(a));
  ok('Weiden-Schilder vorhanden', a.weiden >= 1, JSON.stringify(a));
  await pg.click('#hkKarte [data-ptyp="stall"]'); await pg.waitForTimeout(500);
  ok('Klick auf den Stall öffnet das Whiteboard/Stall', await pg.evaluate(() => !document.getElementById('hauptMenue').classList.contains('offen')));
  await pg.evaluate(() => zeigeHaupt()); await pg.waitForTimeout(300);
  await pg.click('.hk-weide'); await pg.waitForTimeout(400);
  ok('Klick auf ein Weiden-Schild öffnet den Weiden-Dialog', await pg.evaluate(() => !document.getElementById('dlg').hidden && /Weide|Wiese/.test(document.getElementById('dlg').innerText)));
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; zeigeHaupt(); }); await pg.waitForTimeout(300);
  await pg.click('#hmHof'); await pg.waitForTimeout(400); ok('Schild „Hofverwaltung“ geht noch', await pg.evaluate(() => document.getElementById('nebenSchirm').classList.contains('offen')));
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
