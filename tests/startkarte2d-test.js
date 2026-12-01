// 2.12.2026 (Dome, Nr. 5 Etappe D): Spielstart mit Deutschlandkarte im 2D – Immobilien → alter Pensionsstall → Karte: Bundesland, Pinnadel, Hofname, kaufen; Hof liegt am gewählten Ort. Auch Azubi-Weg. Echte Klicks. (BILDER=<Ordner> speichert Bilder)
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/startkarte2d-test.js
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const out = [], ok = (n, c, x) => { out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || ''))); };
  for (const [w, h, nm] of [[1366, 768, 'pc'], [844, 390, 'quer'], [390, 844, 'hoch']]) for (const azubi of [false, true]) {
    if (azubi && nm !== 'pc') continue; const tag = nm + (azubi ? '-azubi' : '');
    const pg = await b.newPage({ viewport: { width: w, height: h }, hasTouch: w < 1000 }); const errs = []; pg.on('pageerror', e => errs.push(e.message + ' @ ' + String(e.stack).slice(0, 200)));
    await pg.addInitScript(() => { localStorage.setItem('zs-startkarte', '1'); });
    const bild = async n => { if (process.env.BILDER) { fs.mkdirSync(process.env.BILDER, { recursive: true }); await pg.screenshot({ path: path.join(process.env.BILDER, `startkarte-${tag}-${n}.png`) }); } };
    await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await pg.waitForTimeout(700);
    await pg.click('#smNeu'); await pg.fill('#chName', 'Dome'); await pg.click('#chLos'); await pg.waitForTimeout(400);
    if (azubi) { await pg.evaluate(() => { const b = document.querySelector('#dlgKnoepfe button'); if (b) b.click(); }); await pg.waitForTimeout(300); await pg.click('#imAzubi'); }
    else { await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(200); await pg.click('[data-immo="pension"]'); }
    await pg.waitForSelector('#startKarteV .stLand', { timeout: 8000 }).catch(() => { });
    ok(tag + ' Deutschlandkarte mit 16 Ländern', (await pg.locator('#startKarteV .stLand').count()) === 16, String(await pg.locator('#startKarteV .stLand').count()));
    ok(tag + ' Landeshauptstädte als Orientierung', (await pg.locator('#startKarteV .stHaupt circle').count()) >= 16);
    await bild('1-deutschland');
    await pg.locator('#startKarteV .stLand[data-ars="09"]').dispatchEvent('click'); await pg.waitForTimeout(500);
    const pins = await pg.locator('#startKarteV .stPin').count(); ok(tag + ' Bayern: Pinnadeln mit Höfen', pins >= 3, String(pins));
    await bild('2-bayern');
    await pg.locator('#startKarteV .stPin').first().dispatchEvent('click'); await pg.waitForTimeout(400);
    ok(tag + ' Hof-Infokasten mit Namensfeld und Kaufknopf', await pg.evaluate(() => !!document.getElementById('stHofName') && !!document.getElementById('stKaufen')));
    await bild('3-hof');
    await pg.fill('#stHofName', 'Karten-Hof'); await pg.click('#stKaufen'); await pg.waitForTimeout(1500);
    const r = await pg.evaluate(() => ({ name: spiel.hof && spiel.hof.name, bl: spiel.hof && spiel.hof.bundesland, ort: spiel.hof && spiel.hof.ort, azubi: !!spiel.azubi, karte: !!document.getElementById('startKarteV') }));
    ok(tag + ' Hof „Karten-Hof“ in Bayern angelegt', r.name === 'Karten-Hof' && r.bl === '09' && !!r.ort, JSON.stringify(r));
    ok(tag + ' Karte ist zu', !r.karte);
    if (azubi) ok(tag + ' Azubi-Start', r.azubi, JSON.stringify(r));
    ok(tag + ' keine Seitenfehler', errs.length === 0, errs.join(' | ')); await pg.close();
  }
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
