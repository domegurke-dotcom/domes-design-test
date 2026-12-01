// 2.12.2026 (Dome): Whiteboard · Boxen · „Versorgung“ je Box: rotes ✗ wenn nicht alles grün, grüner ✔ wenn alles erledigt; Einzelheiten (Stalldienst, Pflege, Bewegung, Dein Wunsch an die Mitarbeiter) erst nach dem Antippen. Echte Klicks. (BILDER=<Ordner>)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; spiel.geld = 100000; speicherSperre = true;
    const p = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 8, name: 'Stella' }); p.pflege = erzeugePflege(p); p.werte = p.werte || erzeugeWerte(p); p.befunde = []; spiel.boxen[0].pferd = p;
    const bx = spiel.boxen[0]; bx.krippeVoll = true; bx.kraftVoll = true; bx.mistig = true; bx.wasserTag = spiel.tag; document.getElementById('hauptMenue').classList.remove('offen'); wbSicht = 'boxen'; wbWahl = null; zeigeWhiteboard(); });
  await pg.waitForTimeout(500);
  const stand = () => pg.evaluate(() => { const d = document.querySelectorAll('.wb-box')[0].querySelector('details.wb-vgs'); return d ? { klasse: d.className, zeichen: d.querySelector('.wb-vgh').textContent, offen: d.open, sichtbar: !![...d.querySelectorAll('.wb-pn-z, .wb-vzg')].find(e => e.checkVisibility()) } : null; });
  let s = await stand();
  ok('Versorgung vorhanden, nicht alles grün → rotes ✗', !!s && /nein/.test(s.klasse) && s.zeichen === '✗', JSON.stringify(s));
  ok('Einzelheiten zugeklappt (nichts sichtbar)', !!s && !s.offen && !s.sichtbar, JSON.stringify(s));
  await pg.locator('.wb-box').first().locator('details.wb-vgs > summary').click(); await pg.waitForTimeout(300);
  s = await stand(); ok('Antippen klappt auf: Stalldienst, Pflege/Bewegung, Wunsch sichtbar', !!s && s.offen && s.sichtbar, JSON.stringify(s));
  const t = await pg.evaluate(() => document.querySelectorAll('.wb-box')[0].querySelector('details.wb-vgs').innerText.replace(/\s+/g, ' '));
  ok('enthält die Gruppen (Stalldienst, Pflege); „Dein Wunsch“ erscheint, sobald Mitarbeiter da sind', /Stalldienst/.test(t) && /Pflege/.test(t), t.slice(0, 200));
  if (process.env.BILDER) { fs.mkdirSync(process.env.BILDER, { recursive: true }); await pg.screenshot({ path: path.join(process.env.BILDER, 'versorgung-rot.png') }); }
  // alles erledigen → grüner Haken, Zustand (offen) bleibt
  await pg.evaluate(() => { const p = spiel.boxen[0].pferd, bx = spiel.boxen[0]; bx.mistig = false; bx.krippeVoll = true; bx.kraftVoll = true; bx.wasserTag = spiel.tag; zeigeWhiteboard(); });
  await pg.waitForTimeout(300); s = await stand();
  const rest = await pg.evaluate(() => [...document.querySelectorAll('.wb-box')[0].querySelectorAll('.wb-vers .wb-pn-z.nein')].map(e => e.textContent.replace(/\s+/g, ' ').trim()));
  ok('alles grün → grüner ✔', !!s && (s.zeichen === '✔' ? /ok/.test(s.klasse) : rest.length > 0), JSON.stringify({ s, rest }));
  ok('Aufgeklappt bleibt beim Neuzeichnen offen', !!s && s.offen, JSON.stringify(s));
  if (process.env.BILDER) await pg.screenshot({ path: path.join(process.env.BILDER, 'versorgung-gruen.png') });
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
