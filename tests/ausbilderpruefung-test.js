// 30.11.2026 (Aufnahme 6, Dome): Ausbilderschein nur mit Erfahrung, Lehrgängen und bestandener Prüfung mit Termin. MOTOR=1 prüft den Motor.
const { chromium } = require('playwright'); const path = require('path');
const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
const R = [], ok = (n, v, d) => R.push((v ? '✓ ' : '✗ ') + n + (v || d == null ? '' : ' – ' + d));
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file:///' + datei.split(String.fromCharCode(92)).join('/')); await pg.waitForTimeout(800);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(300); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'H'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(500);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; speicherSperre = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.admin = false; spiel.geld = 50000; spiel.ausbilderschein = false; });
  ok('Ohne Voraussetzungen (nur 1 Tag gespielt) ist keine Anmeldung möglich', await pg.evaluate(() => { const S = ausbStatus(); return !S.ok && ausbAnmelden() === 'Es fehlen noch Voraussetzungen.'; }));
  await pg.evaluate(() => { zeigeHof('mitarbeiter'); }); await pg.waitForTimeout(300);
  ok('Mitarbeiter-Seite nennt Erfahrung, Lehrgänge und Prüfung (kein Direktkauf)', await pg.evaluate(() => { const t = document.body.innerText; return /Erfahrung: mindestens/.test(t) && /Lehrgänge besucht/.test(t) && !document.getElementById('ausbilderschein'); }));
  await pg.evaluate(() => { spiel.kursAnz = 2; spiel.wissen = { a: 40, b: 35, c: 10 }; /* 2 Jahre auf dem Hof */ spiel.tag = 2 * 4 * tpj() + 5; });
  ok('Mit Erfahrung + 2 Lehrgängen ist die Prüfung freigeschaltet', await pg.evaluate(() => ausbStatus().ok));
  await pg.evaluate(() => { zeigeHof('mitarbeiter'); }); await pg.waitForTimeout(300);
  ok('Knopf „Zur Prüfung anmelden“ da', (await pg.locator('#ausbilderschein').count()) === 1);
  await pg.evaluate(() => document.getElementById('ausbilderschein').click()); await pg.waitForTimeout(200);
  const g0 = await pg.evaluate(() => spiel.geld);
  await pg.evaluate(() => [...document.querySelectorAll('#dlgKnoepfe button')].find(x => /Anmelden/.test(x.textContent)).click()); await pg.waitForTimeout(300);
  const g1 = await pg.evaluate(() => spiel.geld);
  ok('Anmeldung kostet 220 € und setzt einen Termin', g0 - g1 === 220 && await pg.evaluate(() => !!spiel.ausbPruef && spiel.ausbPruef.tag > spiel.tag), `Geld ${g0}→${g1}`);
  ok('Termin steht im Kalender', await pg.evaluate(() => { const jz = spiel.ausbPruef.jz; return kalTermine(jz).some(t => /Ausbildereignungsprüfung/.test(t.text)); }));
  ok('vor dem Termin: noch kein Schein', await pg.evaluate(() => { ausbPruefTag(); return !spiel.ausbilderschein && !!spiel.ausbPruef; }));
  /* Prüfungstag: bestanden (Zufall auf 0 zwingen) */
  const bestanden = await pg.evaluate(() => { const alt = Math.random; Math.random = () => 0; spiel.tag = spiel.ausbPruef.tag; ausbPruefTag(); Math.random = alt; return spiel.ausbilderschein === true && !spiel.ausbPruef; });
  ok('Prüfungstag: bestanden → Ausbilderschein', bestanden);
  /* Durchgefallen */
  const durch = await pg.evaluate(() => { spiel.ausbilderschein = false; spiel.ausbPruef = { jz: jzJetzt() + 1, tag: spiel.tag + 1 }; const alt = Math.random; Math.random = () => 0.999; spiel.tag = spiel.ausbPruef.tag; ausbPruefTag(); Math.random = alt; return !spiel.ausbilderschein && !spiel.ausbPruef && spiel.ausbVers === 1 && ausbStatus().preis === 110; });
  ok('Durchgefallen → Wiederholung für 110 €', durch);
  R.forEach(l => console.log(l)); console.log(errs.length ? '✗ Seitenfehler: ' + errs.join(';') : '✓ keine Seitenfehler'); await b.close(); process.exit(R.some(l => l[0] === '✗') || errs.length ? 1 : 0); })();
