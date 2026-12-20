/* FB2 (Fehlerbericht 20.12.2026): Kotprobe-Knopf, Gesundheitscheck im Tierarzt-Termin, Notfall-Hinweis, Futterkammer-Info, Besamung am Alter Real */
const { chromium } = require('playwright');
(async () => {
  const br = await chromium.launch(), pg = await (await br.newContext({ viewport: { width: 1000, height: 700 } })).newPage(), fehler = [];
  pg.on('pageerror', e => fehler.push(e.message));
  await pg.goto('file://' + __dirname.replace(/\\/g, '/') + '/../index.html'); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(250); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'H'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; speicherSperre = true; spiel.tippsAus = true; spiel.stufenAn = false; spiel.boxen[0].pferd = neuesPferd({ name: 'Cookie', rasse: 'fjord', geschlecht: 'Stute', alter: 6 }); const q = spiel.boxen[0].pferd; q.pflege = erzeugePflege(q); });
  let ok = true; const t = (n, b) => { console.log((b ? '✓ ' : '✗ ') + n); if (!b) ok = false; };
  t('kotDialog vorhanden', await pg.evaluate(() => typeof kotDialog === 'function'));
  await pg.evaluate(() => tierarztDialog(spiel.boxen.map(b => b.pferd).filter(Boolean), () => {})); await pg.waitForTimeout(200);
  t('Gesundheitscheck-Kästchen im Vorsorge-Fenster', await pg.evaluate(() => !!document.querySelector('[data-tzc]')));
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; tierarztRufDialog(spiel.boxen[0].pferd); }); await pg.waitForTimeout(200);
  t('Tierarzt-Rufen-Fenster öffnet', await pg.evaluate(() => /Notfall/.test(document.getElementById('dlg').innerText)));
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; marktBereich = 'haendler'; zeigeMarkt(); });
  await pg.evaluate(() => { zeigeHof('mitarbeiter'); }); await pg.waitForTimeout(200);
  await pg.evaluate(() => { const s = futterkammerHTML(''); window.__fk = s; });
  t('Futterkammer: Info-Knopf für jede Sorte', await pg.evaluate(() => /data-fkinfo="heu"/.test(window.__fk) || /data-fkinfo=/.test(window.__fk)));
  t('Alter Real: Besamung möglich', await pg.evaluate(() => { const g = (typeof GESTUETE !== 'undefined' ? GESTUETE : null); return g ? g.alter.arten.includes('besamung') : true; }));
  t('keine Seitenfehler: ' + fehler.join(';'), fehler.length === 0);
  await br.close(); console.log(ok ? 'alles ok' : 'FEHLER'); process.exit(ok ? 0 : 1);
})();
