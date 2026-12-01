// 2.12.2026 (Frage 178, Dome): Hofbuch als Buch im 2D (Handy → Hof → Hofbuch): Register, Lieblinge, Tagebuch-Notiz, Hof, Wissen, Erfolge. Echte Klicks. (BILDER=<Ordner> speichert Bilder)
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/hofbuch2d-test.js
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => { out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || ''))); };
  const bild = async n => { if (process.env.BILDER) { fs.mkdirSync(process.env.BILDER, { recursive: true }); await pg.screenshot({ path: path.join(process.env.BILDER, `hofbuch-${n}.png`) }); } };
  await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(300); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Plan'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; speicherSperre = true; spiel.tippsAus = true; spiel.stufenAn = false;
    for (const [i, n] of [[0, 'Rocco'], [1, 'Anna']]) { const P = neuesPferd({ rasse: i ? 'fjord' : 'hannoveraner', geschlecht: i ? 'Stute' : 'Wallach', alter: 8, name: n }); P.pflege = erzeugePflege(P); werteErgaenzen(P); if (spiel.boxen[i]) { spiel.boxen[i].pferd = P; spiel.boxen[i].tot = false; } }
    document.getElementById('hauptMenue').classList.remove('offen'); zeigeStall(); });
  await pg.waitForTimeout(400);
  await pg.click('#handyKnopf'); await pg.waitForTimeout(400);
  await pg.click('#handy [data-happ="s_hof"]'); await pg.waitForTimeout(400);
  const kn = pg.locator('#handy [data-happ="hofbuch"]').first(); ok('Hofbuch in der Hof-Sammel-App', (await kn.count()) > 0);
  await kn.click(); await pg.waitForTimeout(2500);
  const f = pg.frames().find(x => x !== pg.mainFrame() && x.parentFrame() === pg.mainFrame());
  ok('Buch (iframe) ist offen', !!f && await pg.evaluate(() => !!document.getElementById('hofbuchV')));
  if (!f) { console.log(out.join('\n')); await b.close(); process.exit(1); }
  const t = await f.evaluate(() => document.getElementById('links').innerText + ' | ' + document.getElementById('rechts').innerText);
  ok('Register zeigt beide Pferde', /Rocco/.test(t) && /Anna/.test(t), t.slice(0, 200));
  ok('Kopfbilder im Register', await f.evaluate(() => document.querySelectorAll('.regz .kopf svg').length >= 2));
  await bild('1-register');
  await f.click('.regz >> nth=0'); await pg.waitForTimeout(700);
  ok('Einzelseite (Polaroid, Tagebuch)', await f.evaluate(() => !!document.querySelector('.polaroid') && /Tagebuch/.test(document.getElementById('rechts').innerText)));
  await bild('2-einzel');
  await f.click('text=Liebling machen'); await pg.waitForTimeout(700);
  ok('Liebling gesetzt und gespeichert', await pg.evaluate(() => (spiel.hofbuch && spiel.hofbuch.lieb || []).length === 1));
  await f.fill('#neuNotiz', 'Heute schön geputzt'); await f.click('text=eintragen'); await pg.waitForTimeout(700);
  ok('Tagebuch-Notiz gespeichert', await pg.evaluate(() => Object.values((spiel.hofbuch || {}).notiz || {}).flat().some(n => /geputzt/.test(n.t))));
  await bild('3-tagebuch');
  for (const [tab, re] of [['Hof', /Bauland|Pläne/], ['Wissen', /frisst|Hufe/], ['Erfolge', /geschafft/]]) { await f.click(`#reiter button:has-text("${tab}")`); await pg.waitForTimeout(700); ok('Reiter ' + tab, re.test(await f.evaluate(() => document.getElementById('links').innerText + document.getElementById('rechts').innerText))); if (tab === 'Hof') await bild('4-hof'); }
  await pg.click('#hofbuchZu'); await pg.waitForTimeout(200); ok('Schließen entfernt das Buch', await pg.evaluate(() => !document.getElementById('hofbuchV')));
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
