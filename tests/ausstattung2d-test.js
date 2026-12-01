// 2.12.2026 (E2, Dome): Boxen-Ausstattung im 2D – Dialog mit Vorschaubildern, Pakete, Teile mit Ziel-Auswahl, Trennwand-Assistent, Gasse anordnen; echte Klicks.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/ausstattung2d-test.js   (BILDER=<Ordner>, VIEW=390x844)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [vw, vh] = (process.env.VIEW || '1366x768').split('x').map(Number);
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: vw, height: vh } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => { out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || ''))); };
  const bild = async n => { if (process.env.BILDER) await pg.screenshot({ path: path.join(process.env.BILDER, n + '.png') }); };
  const dlg = () => pg.evaluate(() => document.getElementById('dlg').hidden ? '' : document.getElementById('dlgInhalt').innerText);
  await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; speicherSperre = true; spiel.geld = 200000; planAutoSetzen && planAutoSetzen(); zeigeHof(); });
  await pg.waitForTimeout(300);
  // 1. Regeln im Code: Boxgrößen, Pony-Stall, Preise
  const r = await pg.evaluate(() => ({ gr: Object.keys(BOX_GR).join(','), pony: !!BAUTEN.pony && !!BAUTEN.ponypaddock, preisA: bauPreis('stall', 1, { gr: 'a' }), preisC: bauPreis('stall', 1, { gr: 'c' }), mass: planMassTyp('stall', 6, 1, 'a'), massC: planMassTyp('stall', 6, 1, 'c') }));
  ok('Boxgrößen A–E und P1–P3, Pony-Ställe vorhanden', r.gr === 'a,b,c,d,e,p1,p2,p3' && r.pony, JSON.stringify(r));
  ok('Box C kostet mehr als Box A und braucht mehr Platz', r.preisC > r.preisA && (r.massC[0] > r.mass[0] || r.massC[1] > r.mass[1]), JSON.stringify(r));
  // 2. Bauen-Reiter: Knopf Ausstattung am Stall
  await pg.evaluate(() => { hofBereich = 'bauen'; zeigeHof('hof'); }); await pg.waitForTimeout(300);
  const kn = await pg.$('[data-ausst]'); ok('Knopf „Ausstattung“ am Stall in der Bauen-Liste', !!kn);
  if (kn) await kn.click(); await pg.waitForTimeout(400); await bild('ausst-paket');
  let t = await dlg(); ok('Dialog mit Stand, Reitern und Paketen', /Boxen-Ausstattung/.test(t) && /Komplette Box/.test(t) && /Holzbox Komfort/.test(t), t.slice(0, 200));
  ok('Vorschaubilder sind eingebunden', await pg.evaluate(() => document.querySelectorAll('#dlgInhalt .au-karte img').length >= 8));
  ok('Bilddateien laden (kein Fehlbild)', await pg.evaluate(async () => { const im = [...document.querySelectorAll('#dlgInhalt .au-karte img')].slice(0, 6); await Promise.all(im.map(i => i.complete ? 1 : new Promise(r => { i.onload = i.onerror = r; }))); return im.every(i => i.naturalWidth > 0); }));
  // 3. Paket antippen -> Zusammenfassung, Ja
  await pg.click('[data-aup="komfort"]'); await pg.waitForTimeout(300);
  t = await dlg(); ok('Paket zeigt Zeilen, Summe und Knopf', /Das wird eingebaut/.test(t) && /Zusammen/.test(t) && !!(await pg.$('[data-aupja]')), t.slice(-300));
  await bild('ausst-paket-wahl');
  const vorher = await pg.evaluate(() => ({ geld: spiel.geld, jobs: (gebaeude().find(g => g.typ === 'stall').ausstJobs || []).length }));
  const ja = await pg.$('[data-aupja]:not([disabled])'); if (ja) await ja.click(); await pg.waitForTimeout(400);
  const nach = await pg.evaluate(() => ({ geld: spiel.geld, jobs: (gebaeude().find(g => g.typ === 'stall').ausstJobs || []).length, A: ausstVon(gebaeude().find(g => g.typ === 'stall')) }));
  ok('Paket beauftragt: Geld abgebucht, Selbstbau-Aufträge entstehen oder alles eingebaut', nach.geld < vorher.geld, JSON.stringify({ vorher, nach: { geld: nach.geld, jobs: nach.jobs } }));
  ok('Meldung nach dem Kauf', /Beauftragt/.test(await dlg()));
  // 4. Teil Boden: Karten, Auswahl, Ja
  await pg.click('[data-aut="boden"]'); await pg.waitForTimeout(300);
  ok('Reiter Boden zeigt Karten mit Bildern', await pg.evaluate(() => document.querySelectorAll('#dlgInhalt [data-auw]').length >= 3));
  await pg.click('[data-auw="gummi"]'); await pg.waitForTimeout(300); t = await dlg(); await bild('ausst-boden');
  ok('Auswahl zeigt Preis und Bauweise', /Boden: /.test(t) && /€/.test(t), t.slice(-250));
  // 5. Teil Wand mit Ziel-Auswahl und Assistent
  await pg.evaluate(() => { gebaeude().forEach(g => { g.ausstJobs = []; }); ausstDialog(AU.gid); }); await pg.waitForTimeout(200); await pg.click('[data-aut="wand"]'); await pg.waitForTimeout(300);
  ok('Wand: Wand-Chips zur Ziel-Auswahl', await pg.evaluate(() => document.querySelectorAll('#dlgInhalt .au-chip[data-auz]').length >= 4));
  await pg.click('[data-auwm="wz"]'); await pg.waitForTimeout(300);
  ok('Assistent: 8 Formkarten', await pg.evaluate(() => document.querySelectorAll('#dlgInhalt [data-auwf]').length === 8));
  await pg.click('[data-auwf="s_klein"]'); await pg.waitForTimeout(300); await bild('ausst-assistent'); t = await dlg();
  ok('Assistent zeigt Rahmen, Oberteil, Front und Auftrag', /Rahmen/.test(t) && /Oberteil/.test(t) && /Passende Front/.test(t) && /Dein Auftrag/.test(t), t.slice(0, 200));
  await pg.click('[data-auwo="oben:quer"]'); await pg.waitForTimeout(250);
  ok('Auswahl im Assistenten ändert den Schlüssel', await pg.evaluate(() => AU.wz.oben === 'quer'));
  const wja = await pg.$('[data-auwja]:not([disabled])'); ok('Beauftragen im Assistenten freigeschaltet (Wände gewählt)', !!wja);
  // 6. Gasse anordnen
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; hofBereich = 'bauen'; zeigeHof('hof'); }); await pg.waitForTimeout(300);
  const fg = await pg.$('[data-flgasse]'); ok('Knopf „Gasse“ am Stall', !!fg);
  if (fg) { await fg.click(); await pg.waitForTimeout(300); ok('Gasse-Dialog mit Anordnung', /Gasse anordnen/.test(await dlg())); }
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
