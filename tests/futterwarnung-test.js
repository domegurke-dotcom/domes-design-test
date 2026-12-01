// 1.12.2026 (E1, Dome „beide“): Futterwarnung einstellbar 1–10 Tage in den Hof-Einstellungen (2D und Motor), Standard 4, echter Klick.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/futterwarnung-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => { out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || ''))); };
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const a = await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; const o = { std: futterWarnTage() }; spiel.futterWarnTage = 7; o.sieben = futterWarnTage(); spiel.futterWarnTage = 99; o.zuHoch = futterWarnTage(); spiel.futterWarnTage = 0; o.null = futterWarnTage(); delete spiel.futterWarnTage; return o; });
  ok('Standard 4, ungültige Werte fallen auf 4 zurück, 7 gilt', a.std === 4 && a.sieben === 7 && a.zuHoch === 4 && a.null === 4, JSON.stringify(a));
  /* echter Klick in den Hof-Einstellungen */
  await pg.evaluate(() => { const h = document.getElementById('hauptMenue'); if (h) h.classList.remove('offen'); zeigeHof('einst'); }); await pg.waitForTimeout(300);
  const knopf = await pg.$('#hfFutterWarn'); ok('Schalter „Futterwarnung“ in den Hof-Einstellungen vorhanden', !!knopf);
  if (knopf) {
    const t0 = await knopf.innerText(); await knopf.scrollIntoViewIfNeeded(); await knopf.click(); await pg.waitForTimeout(300);
    const t1 = await (await pg.$('#hfFutterWarn')).innerText(), wert = await pg.evaluate(() => futterWarnTage());
    ok('Klick zählt von 4 auf 5 hoch und zeigt es an', wert === 5 && /5 Tagen/.test(t1) && /4 Tagen/.test(t0), JSON.stringify([t0.slice(0, 40), t1.slice(0, 40), wert]));
    await pg.evaluate(() => { spiel.futterWarnTage = 10; zeigeHof('einst'); }); await pg.waitForTimeout(200); await (await pg.$('#hfFutterWarn')).click(); await pg.waitForTimeout(300);
    ok('nach 10 wieder 1 („1 Tag“)', (await pg.evaluate(() => futterWarnTage())) === 1 && /1 Tag /.test(await (await pg.$('#hfFutterWarn')).innerText()));
  }
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
