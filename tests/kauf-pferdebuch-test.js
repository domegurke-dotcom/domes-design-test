// 1.12.2026 (E2 klein, Dome): Kaufdialoge im 2D haben „Pferdebuch ansehen“ (ganzer Steckbrief nur zum Lesen) und führen danach zurück; echte Klicks.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/kauf-pferdebuch-test.js
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => { out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || ''))); };
  await pg.addInitScript(() => { window.__altesBuch = true; }); await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const names = await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; speicherSperre = true;
    const M = marktNeu(), h = M.privat[0]; delete h.anzOrt; privatKaufen(h); return { privat: h.name, auktion: M.auktion[0].pferd.name }; });
  await pg.waitForTimeout(300);
  let kn = await pg.$('#dlgKnoepfe button:has-text("Pferdebuch ansehen")'); ok('Privat-Kaufdialog hat „Pferdebuch ansehen“', !!kn);
  if (kn) { await kn.click(); await pg.waitForTimeout(500);
    const l = await pg.evaluate(() => ({ offen: !document.getElementById('lese').hidden, titel: document.getElementById('leseTitel').textContent, text: document.getElementById('leseInfo').innerText.slice(0, 300) }));
    ok('Pferdebuch (Lesemodus) öffnet mit dem Namen', l.offen && l.titel.includes(names.privat), JSON.stringify(l.titel));
    await pg.screenshot({ path: process.env.BILD || require('path').join(require('os').tmpdir(), 'kauf-buch.png') });
    await pg.click('#leseZu'); await pg.waitForTimeout(400);
    const d = await pg.evaluate(() => ({ lese: !document.getElementById('lese').hidden, dlg: !document.getElementById('dlg').hidden, txt: document.getElementById('dlg').innerText.slice(0, 80) }));
    ok('Schließen führt zurück in den Kaufdialog', !d.lese && d.dlg && d.txt.includes(names.privat), JSON.stringify(d)); }
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; const a = marktNeu().auktion[0]; bieten(a, null); }); await pg.waitForTimeout(300);
  ok('Auktions-Bietdialog hat „Pferdebuch ansehen“', !!(await pg.$('#dlgKnoepfe button:has-text("Pferdebuch ansehen")')));
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
