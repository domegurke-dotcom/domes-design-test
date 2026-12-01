// 2.12.2026 (Frage 178, Dome): Fenster „Weide & Training“ im 2D (Orte → Weide & Training): Energie, Raus (Koppel), Training je Ort mit Schnell/Selbst. Echte Klicks. (BILDER=<Ordner> speichert ein Bild)
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/weide-training2d-test.js
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { localStorage.setItem('zs-longe', '1'); });
  const out = [], ok = (n, c, x) => { out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || ''))); };
  await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(300); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Plan'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 90000; speicherSperre = true; spiel.anlage = spiel.anlage || {}; spiel.anlage.roundpen = 1; window.__longeZeit = 8;
    const P = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Wallach', alter: 9, name: 'Rocco' }); P.pflege = erzeugePflege(P); werteErgaenzen(P); P.reheOk = spiel.tag; P.beschlag = true; P.anbindTag = spiel.tag; spiel.boxen[0].pferd = P; spiel.boxen[0].tot = false; P.energie = energieMax(P); document.getElementById('hauptMenue').classList.remove('offen'); zeigeStall(); });
  await pg.waitForTimeout(400);
  for (let k = 0; k < 4; k++) { const v = pg.locator('#dlgKnoepfe button:visible').filter({ hasText: /Verstanden|OK|Weiter/ }).first(); if (!(await v.count())) break; await v.click(); await pg.waitForTimeout(300); }
  await pg.locator('[data-m="pflege"]:visible').first().click(); await pg.waitForTimeout(300);
  await pg.locator('[data-r="platz"]:visible').first().click(); await pg.waitForTimeout(400);
  const wt = pg.locator('[data-ort="wt"]:visible').first(); ok('Kachel „Weide & Training“ in den Orten', (await wt.count()) > 0);
  await wt.click(); await pg.waitForTimeout(400);
  let t = await pg.innerText('#dlg'); ok('Fenster zeigt Name, Energie, Raus und Training', /Weide & Training/.test(t) && /Rocco/.test(t) && /Energie/.test(t) && /Raus/.test(t) && /Roundpen/.test(t), t.slice(0, 200));
  if (process.env.BILDER) { fs.mkdirSync(process.env.BILDER, { recursive: true }); await pg.screenshot({ path: path.join(process.env.BILDER, 'weide-training.png') }); }
  // Schnell: Bodenarbeit
  const e0 = await pg.evaluate(() => energie(spiel.boxen[0].pferd));
  await pg.locator('#dlg [data-wu*="|bodenarbeit|s"]').first().click(); await pg.waitForTimeout(600);
  ok('Schnell trainiert: Energie sinkt, Bericht vorhanden', await pg.evaluate((e0) => energie(spiel.boxen[0].pferd) < e0 && !!(spiel.boxen[0].pferd.trainHeute && spiel.boxen[0].pferd.trainHeute.liste.length), e0));
  // Selbst: Longieren im Roundpen → Seitenansicht
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; weideTrainingDialog(spiel.boxen[0].pferd, spiel.boxen[0]); }); await pg.waitForTimeout(400);
  await pg.locator('#dlg [data-wu="roundpen|longieren|g"]').first().click(); await pg.waitForTimeout(500);
  ok('„Selbst“ öffnet die Longe-Ansicht', await pg.evaluate(() => !!document.getElementById('longe')));
  await pg.click('#longeFertig'); await pg.waitForTimeout(500); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(200);
  // Raus: Koppel
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; weideTrainingDialog(spiel.boxen[0].pferd, spiel.boxen[0]); }); await pg.waitForTimeout(400);
  await pg.locator('#dlg [data-wu="koppel||k"]').first().click(); await pg.waitForTimeout(500);
  ok('Raus öffnet die Koppel-Ansicht (Weide/Sandpaddock)', await pg.evaluate(() => ortModus === 'koppel'), await pg.evaluate(() => String(ortModus)));
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
