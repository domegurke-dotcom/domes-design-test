// 1.12.2026 (E2 klein, Dome): Weiden-Dialog im 2D zeigt die Pferde auf der Weide mit Knopf „Holen“ (wie das Fenster Weidepferde der App); echter Klick.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/weidepferde-dialog-test.js
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => { out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || ''))); };
  await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const a = await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; speicherSperre = true;
    const p0 = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 8, name: 'Zeig' }); p0.pflege = erzeugePflege(p0); p0.werte = p0.werte || erzeugeWerte(p0); spiel.boxen[0].pferd = p0; const bx = spiel.boxen[0];
    let w = weiden()[0]; if (!w) { w = { wid: 'wt', name: 'Testweide', ha: 3, gras: 80, matsch: 0 }; weiden().push(w); }
    aufWeide(bx.pferd, bx, null, w.wid); weideDialog(w.wid);
    return { wid: w.wid, name: bx.pferd.name, i: spiel.boxen.indexOf(bx), da: weidePferde(w).length }; });
  ok('Testpferd steht auf der Weide', !a.fehler && a.da >= 1, JSON.stringify(a));
  await pg.waitForTimeout(300);
  const txt = await pg.innerText('#dlg'); ok('Dialog nennt das Pferd und fragt, wen man holen möchte', txt.includes(a.name) && /holen/i.test(txt), txt.slice(0, 200));
  const kn = await pg.$('#dlg [data-wholen]'); ok('Knopf „Holen“ vorhanden', !!kn);
  if (kn) { await kn.click(); await pg.waitForTimeout(400);
    const r = await pg.evaluate((i) => ({ weide: !!spiel.boxen[i].pferd.weide, nochKnopf: !!document.querySelector('#dlg [data-wholen]') }), a.i);
    ok('Klick holt das Pferd von der Weide, Dialog zeigt keinen Holen-Knopf mehr', !r.weide && !r.nochKnopf, JSON.stringify(r)); }
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
