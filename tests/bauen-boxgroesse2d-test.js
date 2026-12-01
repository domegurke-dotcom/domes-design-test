// 2.12.2026 (E2, Dome): Neu bauen im 2D – Boxgröße A–C, Pony-Stall P1–P3, Winkel-Anordnung, leerer neuer Stall (ohne Ausstattung kein Einzug), Selbstbau läuft über die Nächte; Gasse anordnen; echte Klicks.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/bauen-boxgroesse2d-test.js   (BILDER=<Ordner>)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => { out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || ''))); };
  const bild = async n => { if (process.env.BILDER) await pg.screenshot({ path: path.join(process.env.BILDER, n + '.png') }); };
  const dlg = () => pg.evaluate(() => document.getElementById('dlg').hidden ? '' : document.getElementById('dlgInhalt').innerText);
  await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; speicherSperre = true; spiel.geld = 400000; planAutoSetzen(); hofBereich = 'bauen'; zeigeHof('hof'); });
  await pg.waitForTimeout(300);
  // Boxenstall Box C, Winkel
  await pg.click('[data-bau="stall"]'); await pg.waitForTimeout(300);
  ok('Bau-Fenster hat Boxgröße und Anordnung', !!(await pg.$('#bauGr')) && !!(await pg.$('#bauRe')));
  await pg.selectOption('#bauGr', 'c'); await pg.waitForTimeout(250);
  const t1 = await dlg(); ok('Box C gewählt: Größe im Text', /Box C \(4 × 4 m\)/.test(t1), t1.slice(0, 300));
  const preise = await pg.evaluate(() => [bauPreis('stall', 1, { boxen: 6, gr: 'a' }), bauPreis('stall', 1, { boxen: 6, gr: 'c' })]);
  ok('Box C teurer als Box A', preise[1] > preise[0], JSON.stringify(preise));
  await pg.selectOption('#bauRe', '3'); await pg.waitForTimeout(250); await bild('bau-winkel'); const t2 = await dlg();
  ok('Anordnung Winkel zeigt Skizze/Hinweis', await pg.evaluate(() => !!document.querySelector('#dlgInhalt svg')) || /Winkel|Flügel/.test(t2));
  const vor = await pg.evaluate(() => ({ n: gebaeude().length, geld: spiel.geld }));
  await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const nach = await pg.evaluate(() => { const g = gebaeude().filter(x => x.typ === 'stall').pop(); return { n: gebaeude().length, geld: spiel.geld, gr: g.gr, fl: g.fl || null, leer: !!g.bau }; });
  ok('Stall in Auftrag: Box C, Winkel, Geld abgebucht', nach.n === vor.n + 1 && nach.gr === 'c' && !!nach.fl && nach.geld < vor.geld, JSON.stringify(nach));
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; planAutoSetzen(); });
  // Pony-Stall
  const pony = await pg.evaluate(() => { const g = bauStarten('pony', 1, { boxen: 4, gr: 'p1' }); planAutoSetzen(); const x = gebaeude().filter(q => q.typ === 'pony').pop(); return { ok: !!g, gr: x && x.gr, mass: planMassTyp('pony', 4, 1, 'p1') }; });
  ok('Ponystall P1 baubar', pony.ok && pony.gr === 'p1', JSON.stringify(pony));
  // Bau fertigstellen: Nächte durchlaufen
  const fertig = await pg.evaluate(() => { for (let i = 0; i < 60 && gebaeude().some(g => g.bau); i++) naechsteNacht(); const g = gebaeude().filter(x => x.typ === 'stall').pop(); const bx = spiel.boxen.filter(b => b.geb === g.gid); return { gebaut: !g.bau, boxen: bx.length, unfertig: bx.filter(b => boxUnfertig(b)).length, frei: bx.filter(b => boxFrei(b)).length, stallFertig: stallFertig(g) }; });
  ok('Neuer Stall ist gebaut, aber leer: Boxen unfertig, kein Einzug', fertig.gebaut && fertig.boxen > 0 && fertig.unfertig === fertig.boxen && fertig.frei === 0 && !fertig.stallFertig, JSON.stringify(fertig));
  // Ausstattung: Paket kaufen (Stall wird nach den Nächten bewohnbar)
  const au = await pg.evaluate(() => { const g = gebaeude().filter(x => x.typ === 'stall').pop(); const f = ausstPaketKaufen(g.gid, 'einfach'); const jobs = (g.ausstJobs || []).length; for (let i = 0; i < 60 && (g.ausstJobs || []).length; i++) naechsteNacht(); const bx = spiel.boxen.filter(b => b.geb === g.gid); return { f, jobs, rest: (g.ausstJobs || []).length, fertig: stallFertig(g), frei: bx.filter(b => boxFrei(b)).length }; });
  ok('Paket „Holzbox einfach“: Aufträge laufen über die Nächte, danach Einzug möglich', !au.f && au.jobs > 0 && au.rest === 0 && au.fertig && au.frei > 0, JSON.stringify(au));
  await pg.evaluate(() => { hofBereich = 'bauen'; zeigeHof('hof'); }); await pg.waitForTimeout(300);
  const kn = await pg.$$('[data-flgasse]'); ok('Gasse-Knöpfe da', kn.length >= 1);
  ok('Kein einreihiger Stall wählbar (Boxen liegen gegenüber)', await pg.evaluate(() => { bauDialog('stall'); const o = [...document.querySelectorAll('#bauRe option')].map(x => x.textContent); document.getElementById('dlg').hidden = true; return o.length > 0 && !o.some(t => /Eine Reihe|einreihig/i.test(t)); }));
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
