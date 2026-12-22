// 2.12.2026 (W1, Dome): Handy mit Apps im 2D – Symbol in der Kopfzeile, 11 Apps, Sammel-Apps mit Zurück, jede App öffnet ihr 2D-Fenster; echte Klicks.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/handy-test.js   (BILDER=<Ordner> für Screenshots, VIEW=390x844)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [vw, vh] = (process.env.VIEW || '1366x768').split('x').map(Number);
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: vw, height: vh } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => { out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || ''))); };
  const bild = async n => { if (process.env.BILDER) await pg.screenshot({ path: path.join(process.env.BILDER, n + '.png') }); };
  await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; speicherSperre = true; zeigeSchirm(null); });
  await pg.waitForTimeout(300);
  await pg.click('#handyKnopf'); await pg.waitForTimeout(300); await bild('handy-start');
  ok('Handy öffnet', await pg.evaluate(() => document.getElementById('handy').classList.contains('an')));
  ok('11 Apps + Heute-Kasten', (await pg.$$('#handy .happ')).length === 11 && !!(await pg.$('#handy .hwidget')));
  await pg.click('#handy [data-happ="s_hof"]'); await pg.waitForTimeout(200); await bild('handy-sammel');
  ok('Sammel-App Hof zeigt Unterseiten', (await pg.$$('#handy .hsub')).length >= 5);
  await pg.click('#hZurueck'); await pg.waitForTimeout(150); ok('Zurück führt ins Raster', (await pg.$$('#handy .happ')).length === 11); await pg.click('#hSchliessen'); ok('Schließen-Knopf schließt', !(await pg.evaluate(() => document.getElementById('handy').classList.contains('an'))));
  for (const a of ['geld', 'team', 'einstellungen', 'markt']) {   /* Kalender und Nachrichten öffnen seit 12/2026 eigene Ansichten (App-Kalender, Chat im Handy) */
    await pg.evaluate(() => { zeigeSchirm(null); document.getElementById('dlg').hidden = true; document.getElementById('auswahl').classList.remove('offen'); }); await pg.click('#handyKnopf'); await pg.waitForTimeout(150);
    await pg.click('#handy [data-happ="' + a + '"]'); await pg.waitForTimeout(400);
    const z = await pg.evaluate(() => ({ handy: document.getElementById('handy').classList.contains('an'), neben: document.getElementById('nebenSchirm').classList.contains('offen') }));
    ok('App ' + a + ' schließt das Handy und öffnet ein Fenster', !z.handy && z.neben, JSON.stringify(z)); if (a === 'geld') await bild('handy-geld'); }
  await pg.evaluate(() => { zeigeSchirm(null); }); await pg.click('#handyKnopf'); await pg.waitForTimeout(150); await pg.click('#handy [data-happ="post"]'); await pg.waitForTimeout(200); ok('Nachrichten öffnen den Chat im Handy', await pg.evaluate(() => /Nachrichten/.test(document.querySelector('#handy .hkopf').textContent))); await pg.click('#hSchliessen');
  for (const [s, a] of [['s_pferde', 'pferde'], ['s_hof', 'bauen'], ['s_wissen', 'wissen'], ['s_welt', 'zeitung'], ['s_zucht', 'gestuete']]) {
    await pg.evaluate(() => { zeigeSchirm(null); document.getElementById('dlg').hidden = true; document.getElementById('auswahl').classList.remove('offen'); }); await pg.click('#handyKnopf'); await pg.waitForTimeout(150);
    await pg.click('#handy [data-happ="' + s + '"]'); await pg.waitForTimeout(150); await pg.click('#handy [data-happ="' + a + '"]'); await pg.waitForTimeout(400);
    const z = await pg.evaluate(() => ({ handy: document.getElementById('handy').classList.contains('an'), neben: document.getElementById('nebenSchirm').classList.contains('offen') || document.getElementById('auswahl').classList.contains('offen'), dlg: !document.getElementById('dlg').hidden }));
    ok('Sammel ' + s + ' → ' + a, !z.handy && (z.neben || z.dlg), JSON.stringify(z)); }
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
