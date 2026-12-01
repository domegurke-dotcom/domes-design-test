// 2.12.2026 (Dome, Nr. 5 Etappe F): Stallkamera im 2D – Symbol „Kamera“ in der Box (nur mit Boxenkamera), Blick aus der Ecke, REC/Uhrzeit, Schließen. Echte Klicks. (BILDER=<Ordner> speichert Bilder)
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/stallkamera2d-test.js
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const out = [], ok = (n, c, x) => { out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || ''))); };
  for (const [w, h, nm] of [[1366, 768, 'pc'], [844, 390, 'quer'], [390, 844, 'hoch']]) {
    const pg = await b.newPage({ viewport: { width: w, height: h }, hasTouch: w < 1000 }); const errs = []; pg.on('pageerror', e => errs.push(e.message + ' @ ' + String(e.stack).slice(0, 200)));
    await pg.addInitScript(() => { localStorage.setItem('zuchtstall-boxfenster', '1'); });
    const bild = async n => { if (process.env.BILDER) { fs.mkdirSync(process.env.BILDER, { recursive: true }); await pg.screenshot({ path: path.join(process.env.BILDER, `kamera-${nm}-${n}.png`) }); } };
    await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await pg.waitForTimeout(700);
    await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(300); await pg.click('#dlgKnoepfe button');
    await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Plan'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
    await pg.evaluate(() => { document.getElementById('dlg').hidden = true; speicherSperre = true; spiel.tippsAus = true; spiel.stufenAn = false;
      for (const [i, n, r] of [[0, 'Rocco', 'hannoveraner'], [1, 'Anna', 'fjord']]) { const P = neuesPferd({ rasse: r, geschlecht: i ? 'Stute' : 'Wallach', alter: 8, name: n }); P.pflege = erzeugePflege(P); werteErgaenzen(P); spiel.boxen[i].pferd = P; spiel.boxen[i].tot = false; }
      const g = (spiel.gebaeude || []).find(x => x.gid === spiel.boxen[0].geb); if (g) { ausstVon(g); g.ausstattung.kamera = "ja"; g.ausstBox = g.ausstBox || {}; g.ausstBox[1] = Object.assign({}, g.ausstBox[1], { kamera: "nein" }); } document.getElementById('hauptMenue').classList.remove('offen'); zeigeStall(); });
    await pg.waitForTimeout(500);
    ok(nm + ' Box 1 hat eine Kamera, Box 2 nicht', await pg.evaluate(() => hatKamera(spiel.boxen[0]) && !hatKamera(spiel.boxen[1])));
    await pg.evaluate(() => { aktBox = 0; zeigeStall(); }); await pg.waitForTimeout(300);
    await pg.evaluate(() => { aktBox = 0; zeigeAkte(); }); await pg.waitForTimeout(600);
    const sym = pg.locator('[data-bx="kamera"]'); ok(nm + ' Symbol „Kamera“ in Box 1', (await sym.count()) > 0);
    await bild('0-box');
    if (!(await sym.count())) { console.log(out.join('\n')); await b.close(); process.exit(1); }
    await sym.first().scrollIntoViewIfNeeded(); await sym.first().click(); await pg.waitForTimeout(700);
    ok(nm + ' Kamerabild offen', await pg.evaluate(() => !!document.querySelector('#kamAuf .kam-svg')));
    ok(nm + ' REC und Uhrzeit', await pg.evaluate(() => /Tag \d+ · \d\d:\d\d:\d\d/.test((document.getElementById('kamZeit') || {}).innerText || '') && !!document.querySelector('#kamAuf .kam-rec')));
    ok(nm + ' Pferd im Bild', await pg.evaluate(() => document.querySelectorAll('#kamAuf .kam-svg svg').length >= 1));
    await bild('1-kamera');
    await pg.click('#kamX'); await pg.waitForTimeout(300); ok(nm + ' Schließen', await pg.evaluate(() => !document.getElementById('kamAuf')));
    await pg.evaluate(() => { aktBox = 1; zeigeAkte(); }); await pg.waitForTimeout(500);
    ok(nm + ' Box 2 ohne Kamera: kein Symbol', (await pg.locator('[data-bx="kamera"]').count()) === 0);
    ok(nm + ' keine Seitenfehler', errs.length === 0, errs.join(' | ')); await pg.close();
  }
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
