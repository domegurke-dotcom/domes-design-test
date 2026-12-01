// 30.11.2026 (Aufnahme 6, Dome): Putzkiste im 2D mit 7 Werkzeugen wie in der App (gleiche Funktion/Wirkung) + Herzchen. MOTOR=1 prüft den Motor.
const { chromium } = require('playwright'); const path = require('path');
const [W, H] = (process.argv[2] || '390x844').split('x').map(Number), BILD = process.argv[3] || null;
const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
const R = [], ok = (n, v, d) => R.push((v ? '✓ ' : '✗ ') + n + (v || d == null ? '' : ' – ' + d));
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H }, hasTouch: W < 1000 });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => localStorage.setItem('zuchtstall-boxfenster', '1'));
  await pg.goto('file:///' + datei.split(String.fromCharCode(92)).join('/')); await pg.waitForTimeout(800);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(300); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'H'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(500);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; speicherSperre = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 100000; futterkammer().lager.moehren = 5; futterkammer().lager.leckerli = 2;
    const p = neuesPferd({ rein: true, rasse: 'hannoveraner', geschlecht: 'Wallach', alter: 8, name: 'Ronja' }); p.pflege = erzeugePflege(p); p.dreck = { fell: 60, maehne: 40 }; spiel.boxen[0].pferd = p; aktBox = 0; spiel.aktBox = 0; zeigeSchirm(null); aktenModus = 'pflege'; aktenReiter = 'ausruestung'; putzModus = true; zeigeStall(); zeigeTag(); try { zeigeAkte(); } catch (e) { } });
  await pg.waitForTimeout(500);
  const ids = await pg.evaluate(() => [...document.querySelectorAll('#info [data-putz]')].map(e => e.dataset.putz));
  ok('Putzkiste hat die Werkzeuge der App (ohne Schwamm) + Streicheln', ['striegel', 'kard', 'kamm', 'huf', 'spray', 'leckerli', 'streicheln'].every(x => ids.includes(x)), ids.join(','));
  if (BILD) await pg.screenshot({ path: path.join(BILD, `putzkiste-${process.env.MOTOR ? 'motor-' : ''}${W}x${H}.png`) });
  // Striegel = Fell putzen (startet das Wischen wie die Bürste)
  await pg.evaluate(() => document.querySelector('#info [data-putz="striegel"]').click()); await pg.waitForTimeout(300);
  ok('Gummistriegel startet das Fell-Putzen', await pg.evaluate(() => !!wisch && wisch.tool === 'buerste'));
  await pg.evaluate(() => wischEnde(false)); await pg.waitForTimeout(200);
  await pg.evaluate(() => { putzModus = true; aktenReiter = 'ausruestung'; zeigeAkte(); }); await pg.waitForTimeout(300);
  // Streicheln (die weiche Bürste gibt es nicht mehr)
  await pg.evaluate(() => document.querySelector('#info [data-putz="streicheln"]').click()); await pg.waitForTimeout(300);
  ok('Streicheln startet das Pflegen von Kopf und Hals, keine weiche Bürste mehr', await pg.evaluate(() => !!wisch && wisch.tool === 'streicheln'));
  ok('Putzkiste hat 7 Werkzeuge, kein data-putz="kopf"', await pg.evaluate(() => PUTZ_WZ_F().length === 7 && !PUTZ_WZ_F().some(w => w[0] === 'kopf')));
  await pg.evaluate(() => wischEnde(true)); await pg.waitForTimeout(300);
  ok('Herzchen steigen nach dem Streicheln auf', await pg.evaluate(() => [...document.querySelectorAll('body > div')].some(d => d.textContent === '💛')));
  await pg.evaluate(() => { putzModus = true; aktenReiter = 'ausruestung'; zeigeAkte(); }); await pg.waitForTimeout(300);
  // Fliegenspray: erst erschrocken, dann ruhig
  await pg.evaluate(() => document.querySelector('#info [data-putz="spray"]').click()); await pg.waitForTimeout(300);
  ok('Fliegenspray: erstes Mal erschrickt das Pferd', await pg.evaluate(() => /erschrickt|Zischen/.test(document.body.innerText)));
  await pg.evaluate(() => { putzModus = true; aktenReiter = 'ausruestung'; zeigeAkte(); }); await pg.waitForTimeout(300);
  await pg.evaluate(() => document.querySelector('#info [data-putz="spray"]').click()); await pg.waitForTimeout(300);
  ok('Fliegenspray: zweites Mal ruhig', await pg.evaluate(() => /ruhig/.test(document.body.innerText)));
  // Leckerli: öffnet das Leckerli-Fenster (bis 3 am Tag), Herzchen
  await pg.evaluate(() => { putzModus = true; aktenReiter = 'ausruestung'; zeigeAkte(); }); await pg.waitForTimeout(300);
  await pg.evaluate(() => document.querySelector('#info [data-putz="leckerli"]').click()); await pg.waitForTimeout(400);
  ok('Leckerli öffnet das Leckerli-Fenster', await pg.evaluate(() => /Leckerli für Ronja/.test(document.getElementById('dlgInhalt').innerText)));
  await pg.evaluate(() => document.querySelector('[data-leckd="moehren"]').click()); await pg.waitForTimeout(300);
  ok('Leckerli wirkt (Vertrauen/Zähler) und Herzchen', await pg.evaluate(() => spiel.boxen[0].pferd.leckHeute && spiel.boxen[0].pferd.leckHeute.n === 1 && [...document.querySelectorAll('body > div')].some(d => d.textContent === '💛')));
  R.forEach(l => console.log(l)); console.log(errs.length ? '✗ Seitenfehler: ' + errs.join(';') : '✓ keine Seitenfehler'); await b.close(); process.exit(R.some(l => l[0] === '✗') || errs.length ? 1 : 0); })();
