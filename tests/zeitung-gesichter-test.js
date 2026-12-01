// 2.12.2026: Stellengesuche in der Lokalzeitung (Pferdemarkt → Lokalzeitung) zeigen die Gesichter der Bewerber (maAva), nicht nur 👤; echter Klick.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/zeitung-gesichter-test.js   (BILD=<Datei.png>)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => { out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || ''))); };
  await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const r = await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; speicherSperre = true;
    try { const Z = zeitungDaten(); Z.abo = true; if (typeof hofOrtSetzen === 'function' && !hofPos()) hofOrtSetzen('03', 0); } catch (e) { return { fehler: String(e) }; }
    zeigeMarkt('zeitung'); return { pos: !!hofPos() }; });
  await pg.waitForTimeout(500);
  const a = await pg.evaluate(() => ({ posten: [...document.querySelectorAll('#nebenSchirm .fin-posten')].filter(e => /sucht eine Stelle/.test(e.textContent)).length, ava: document.querySelectorAll('#nebenSchirm .fin-posten .ma-ava').length, text: document.getElementById('nebenSchirm').innerText.slice(0, 120) }));
  ok('Stellengesuche vorhanden', a.posten > 0, JSON.stringify([r, a]));
  ok('jedes Stellengesuch hat ein gezeichnetes Gesicht', a.posten > 0 && a.ava === a.posten, JSON.stringify(a));
  if (process.env.BILD) await pg.screenshot({ path: process.env.BILD });
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
