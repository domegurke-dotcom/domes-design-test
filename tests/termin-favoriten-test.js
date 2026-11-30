// 30.11.2026 (Dome): Veranstaltungen als Favoriten (⭐) in Termine/Zeitung merken → jedes Jahr im Kalender, Liste „Meine Veranstaltungen“. MOTOR=1 prüft den Motor.
const { chromium } = require('playwright'); const path = require('path');
const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
const R = [], ok = (n, v, d) => R.push((v ? '✓ ' : '✗ ') + n + (v || d == null ? '' : ' – ' + d));
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file:///' + datei.split(String.fromCharCode(92)).join('/')); await pg.waitForTimeout(800);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(300); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'H'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(500);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; speicherSperre = true; spiel.stufenAn = false; spiel.tippsAus = true; });
  const N = 'Leonberger Pferdemarkt';
  ok('Termine-Liste hat Sterne (☆)', await pg.evaluate(() => /data-tfav/.test(termineHTML((a, b) => `<h3>${a}</h3>`))));
  // echter Klick auf einen Stern
  await pg.evaluate((n) => { const d = document.createElement('div'); d.id = 'tfTest'; d.innerHTML = terminFavStern(n); document.body.appendChild(d); }, N);
  await pg.evaluate(() => document.querySelector('#tfTest [data-tfav]').click()); await pg.waitForTimeout(200);
  ok('Klick auf ☆ merkt den Termin (⭐)', await pg.evaluate((n) => terminIstFav(n) && document.querySelector('#tfTest [data-tfav]').textContent === '⭐', N));
  const jz0 = await pg.evaluate(() => jzJetzt());
  const gefunden = await pg.evaluate(([n, jz0]) => { const o = []; for (let k = 0; k < 8; k++) { const jz = jz0 + k; if (kalTermine(jz).some(t => t.text.includes(n))) o.push(jz); } return o; }, [N, jz0]);
  ok('Kalender zeigt den Termin in jedem Jahr (2× in 8 Jahreszeiten)', gefunden.length === 2 && gefunden[1] - gefunden[0] === 4, JSON.stringify(gefunden));
  ok('Eintrag hat den Stern ⭐', await pg.evaluate(([n, jz0]) => { for (let k = 0; k < 4; k++) { const e = kalTermine(jz0 + k).find(t => t.text.includes(n)); if (e) return /⭐/.test(e.text); } return false; }, [N, jz0]));
  ok('Kalender-Seite hat „Meine Veranstaltungen“', await pg.evaluate(() => /Meine Veranstaltungen/.test(kalenderHTML())));
  await pg.evaluate(() => document.getElementById('tfTest').remove());
  await pg.evaluate((n) => { const d = document.createElement('div'); d.id = 'tfTest'; d.innerHTML = terminFavStern(n); document.body.appendChild(d); }, N);
  await pg.evaluate(() => document.querySelector('#tfTest [data-tfav]').click()); await pg.waitForTimeout(200);
  ok('Nochmal tippen entfernt den Favoriten', await pg.evaluate((n) => !terminIstFav(n) && !kalenderHTML().includes('Meine Veranstaltungen'), N));
  /* Vortags-Nachricht */
  ok("Kalender hat den Info-Knopf (i) „Veranstaltung merken“", await pg.evaluate((n) => { terminFavSchalten(n); return /data-begriff=\"terminFav\"/.test(kalenderHTML()); }, N));
  const nachr = await pg.evaluate((n) => { const T = [0, 1, 2, 3, 4].flatMap(k => alleTermine(jzJetzt() + k)).find(t => t.n === n); const alt = spiel.tag; spiel.tag = T.tag - 1; const vor = (spiel.post || []).length; terminFavTag(); const mit = (spiel.post || []).length; spiel.terminFavAus = true; terminFavTag(); const aus = (spiel.post || []).length; spiel.terminFavAus = false; spiel.tag = alt; return [vor, mit, aus]; }, N);
  ok("Einen Tag vorher kommt eine Nachricht „Morgen: …“ (abschaltbar)", nachr[1] === nachr[0] + 1 && nachr[2] === nachr[1], JSON.stringify(nachr));
  R.forEach(l => console.log(l)); console.log(errs.length ? '✗ Seitenfehler: ' + errs.join(';') : '✓ keine Seitenfehler'); await b.close(); process.exit(R.some(l => l[0] === '✗') || errs.length ? 1 : 0); })();
