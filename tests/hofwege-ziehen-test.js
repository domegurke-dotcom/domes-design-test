// Gruppe 6 P4 (2.12.2026): Wege ziehen – im Wegemodus gedrückt halten und über mehrere Kacheln wischen (bauen bzw. abreißen). MOTOR=1 prüft den Motor.
const { chromium } = require('playwright'); const path = require('path');
const [W, H] = (process.argv[2] || '1366x768').split('x').map(Number);
const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
const R = [], ok = (n, v, d) => R.push((v ? '✓ ' : '✗ ') + n + (v || d == null ? '' : ' – ' + d));
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file:///' + datei.split(String.fromCharCode(92)).join('/')); await pg.waitForTimeout(800);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(300); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'H'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(500);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; speicherSperre = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.admin = false; spiel.geld = 50000; hofBereich = 'plan'; planWahl = null; planLand = null; zeigeHof('hof'); });
  await pg.waitForTimeout(400);
  await pg.evaluate(() => document.querySelector('[data-pweg2]').click()); await pg.waitForTimeout(300);
  /* 4 freie Kacheln in einer Reihe suchen */
  const z = await pg.evaluate(() => { const P = hofPlan(), s = P.st[0]; for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.b - 4; x++) { let alle = true; for (let k = 0; k < 4; k++) { const R = { x: x + k, y, b: 1, h: 1 }; if (!planImLand(P, R) || planKonflikt('_weg', R) || (P.wege || []).includes((x + k) + ',' + y)) alle = false; } if (alle) return [x, y]; } return null; });
  ok('4 freie Kacheln in einer Reihe', !!z);
  const mitte = async (x, y) => pg.evaluate(([x, y]) => { const s = document.getElementById('planSvg'), r = s.getBoundingClientRect(), vb = s.viewBox.baseVal; return { cx: r.left + ((x * PLAN_S - vb.x) + PLAN_S / 2) / vb.width * r.width, cy: r.top + ((y * PLAN_S - vb.y) + PLAN_S / 2) / vb.height * r.height }; }, [x, y]);
  const wisch = async (x0, y0, x1) => { const a = await mitte(x0, y0), c = await mitte(x1, y0); await pg.mouse.move(a.cx, a.cy); await pg.mouse.down(); for (let i = 1; i <= 12; i++) await pg.mouse.move(a.cx + (c.cx - a.cx) * i / 12, a.cy); const vorschau = await pg.evaluate(() => document.querySelectorAll('#planSvg .weg-vor').length); await pg.mouse.up(); await pg.waitForTimeout(300); return vorschau; };
  const g0 = await pg.evaluate(() => spiel.geld), n0 = await pg.evaluate(() => (hofPlan().wege || []).length);
  const v1 = await wisch(z[0], z[1], z[0] + 3);
  const g1 = await pg.evaluate(() => spiel.geld), n1 = await pg.evaluate(() => (hofPlan().wege || []).length);
  ok('Vorschau beim Wischen (4 Kacheln)', v1 === 4, String(v1));
  ok('Wischen baut 4 Wege, 800 € weniger', n1 === n0 + 4 && g0 - g1 === 800, `n ${n0}→${n1}, Geld ${g0}→${g1}`);
  ok('Wegemodus bleibt an, Hinweis zählt', await pg.evaluate(() => planWeg === true && /4 Weg-Kacheln gebaut/.test(document.getElementById('planBox').innerText)));
  const v2 = await wisch(z[0], z[1], z[0] + 3);
  const g2 = await pg.evaluate(() => spiel.geld), n2 = await pg.evaluate(() => (hofPlan().wege || []).length);
  ok('Wischen über Wege reißt sie ab (400 € zurück)', n2 === n0 && g2 - g1 === 400, `n ${n2}, Geld ${g1}→${g2}`);
  /* einfaches Antippen geht weiter */
  const a = await mitte(z[0], z[1]); await pg.waitForTimeout(500); await pg.mouse.click(a.cx, a.cy); await pg.waitForTimeout(300);
  ok('Einfaches Antippen baut weiter eine Kachel', await pg.evaluate(() => (hofPlan().wege || []).length) === n0 + 1);
  await pg.mouse.click(a.cx, a.cy); await pg.waitForTimeout(500);
  /* Geld knapp: nur so viele wie bezahlbar */
  await pg.evaluate(() => { spiel.geld = -2000 + 450; });
  await wisch(z[0], z[1], z[0] + 3);
  ok('Zu wenig Geld: nur 2 von 4 gebaut', await pg.evaluate(() => (hofPlan().wege || []).length) === n0 + 2, String(await pg.evaluate(() => (hofPlan().wege || []).length - 0)));
  R.forEach(l => console.log(l)); console.log(errs.length ? '✗ Seitenfehler: ' + errs.join(';') : '✓ keine Seitenfehler'); await b.close(); process.exit(R.some(l => l[0] === '✗') || errs.length ? 1 : 0); })();
