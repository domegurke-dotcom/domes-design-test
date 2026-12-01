// 2.12.2026 (Frage 178, Dome): Rücksprung als Stapel – Brief → Pferd ansehen → Pferdebuch → zurück zum Pferd → zurück zum Brief; ohne Brief endet es sauber. Echte Klicks.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/ruecksprung-stapel-test.js
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => { out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || ''))); };
  await pg.addInitScript(() => { window.__altesBuch = true; }); await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(300); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Plan'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const bid = await pg.evaluate(() => { document.getElementById('dlg').hidden = true; speicherSperre = true; spiel.tippsAus = true;
    const P = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Wallach', alter: 9, name: 'Rocco' }); P.pflege = erzeugePflege(P); werteErgaenzen(P); spiel.boxen[0].pferd = P; spiel.boxen[0].tot = false;
    brief('Tester', 'Zum Pferd', 'Schauen Sie sich <b>' + P.name + '</b> an.', { pferde: [P] }); const br = spiel.post[0]; document.getElementById('hauptMenue').classList.remove('offen'); zeigeStall(); briefFenster(br.id); return br.id; });
  await pg.waitForTimeout(400);
  ok('Brief ist offen', await pg.evaluate(() => !!document.querySelector('#dlg .brief-nav') || /Zum Pferd/.test(document.getElementById('dlg').innerText)));
  const link = pg.locator('#dlg [data-ansehen]').first(); ok('Pferdename im Brief ist ein Link', (await link.count()) > 0);
  await link.click(); await pg.waitForTimeout(400);
  ok('Klick öffnet die Pferde-Ansicht', await pg.evaluate(() => /Rocco/.test(document.getElementById('dlg').innerText) && !!document.getElementById('sbGanz')));
  ok('Stapel hat 1 Eintrag (Brief)', await pg.evaluate(() => RS.length === 1), await pg.evaluate(() => RS.length));
  await pg.click('#sbGanz'); await pg.waitForTimeout(400);
  ok('Pferdebuch ist offen, Stapel hat 2 Einträge', await pg.evaluate(() => !document.getElementById('lese').hidden && RS.length === 2), await pg.evaluate(() => RS.length));
  await pg.click('#leseZu'); await pg.waitForTimeout(400);
  ok('Pferdebuch zu → zurück bei der Pferde-Ansicht (Stapel 1)', await pg.evaluate(() => document.getElementById('lese').hidden && !!document.getElementById('sbGanz') && RS.length === 1), await pg.evaluate(() => RS.length));
  const zu = pg.locator('#dlgKnoepfe button').filter({ hasText: /^(OK|Schließen)$/ }).first(); await zu.click(); await pg.waitForTimeout(400);
  ok('Schließen → zurück im Brief (Stapel leer)', await pg.evaluate(() => /Zum Pferd/.test(document.getElementById('dlg').innerText) && RS.length === 0), await pg.evaluate(() => document.getElementById('dlg').innerText.slice(0, 80) + ' / ' + RS.length));
  // ohne Brief: Pferde-Ansicht direkt, Schließen bleibt zu
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; rsLeer(); const a = Object.values(ANSICHT)[0]; if (a) pferdAnsehen(a); else pferdAnsehen({ p: spiel.boxen[0].pferd, ort: 'Test' }); });
  await pg.waitForTimeout(300); await pg.locator('#dlgKnoepfe button').filter({ hasText: /^(OK|Schließen)$/ }).first().click(); await pg.waitForTimeout(300);
  ok('Ohne Brief: Schließen schließt, kein falscher Rücksprung', await pg.evaluate(() => document.getElementById('dlg').hidden && RS.length === 0));
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
