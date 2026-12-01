// 2.12.2026 (Nr. 5 Etappen B und C, Dome): Ausbildungsstall auf der Karte und Deutschlandkarte mit Reisen im 2D wie in der App – echte Klicks. (BILDER=<Ordner>)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const bild = async n => { if (process.env.BILDER) { fs.mkdirSync(process.env.BILDER, { recursive: true }); await pg.screenshot({ path: path.join(process.env.BILDER, 'karte-' + n + '.png') }); } };
  await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; spiel.geld = 90000; speicherSperre = true;
    const p = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Wallach', alter: 8, name: 'Rocco' }); p.pflege = erzeugePflege(p); werteErgaenzen(p); spiel.boxen[0].pferd = p; spiel.boxen[0].tot = false; zeigeHaupt(); });
  const seiteFrame = async () => (await (await pg.waitForSelector('#appSeiteF')).contentFrame());
  // B: Ausbildungsstall
  await pg.evaluate(() => appSeiteAuf('ausbildungsstall', '?i=0')); let f = await seiteFrame(); await pg.waitForTimeout(1200);
  const a = await f.evaluate(() => ({ pins: document.querySelectorAll('#karte .pin').length, liste: document.querySelectorAll('#liste .st').length, land: document.querySelectorAll('#karte .land').length, pferd: document.getElementById('pferd') && document.getElementById('pferd').innerText.slice(0, 60) }));
  ok('Karte zeigt Bundesländer, Ställe als Punkte und die Liste', a.land >= 10 && a.pins > 20 && a.liste > 20, JSON.stringify(a));
  ok('Pferd ist gewählt', /Rocco/.test(a.pferd || ''), a.pferd); await bild('1-ausbildung');
  await f.evaluate(() => document.querySelector('#liste .st:not(.nein)').click()); await pg.waitForTimeout(300);
  ok('Stall antippen zeigt Einzelheiten und „Pferd hinbringen“', await f.evaluate(() => /Pferd hinbringen/.test(document.getElementById('karteInfo').innerText)));
  await f.evaluate(() => document.getElementById('bringen').click()); await pg.waitForTimeout(300);
  ok('Bestätigungsfenster mit Kosten und Fahrt', await f.evaluate(() => /Hinbringen/.test(document.getElementById('modal').innerText) && /Fahrt/.test(document.getElementById('modal').innerText)));
  const g0 = await pg.evaluate(() => spiel.geld);
  await f.evaluate(() => [...document.querySelectorAll('#modal button')].find(x => /^Hinbringen/.test(x.textContent)).click()); await pg.waitForTimeout(500);
  const r = await pg.evaluate(() => ({ bei: !!spiel.boxen[0].pferd && !!spiel.boxen[0].pferd.ausbBei, ausw: !!(spiel.ausbStall || (spiel.boxen[0].pferd && spiel.boxen[0].pferd.ausb)), geld: spiel.geld }));
  ok('Hinbringen schickt das Pferd (Regel ausbSchicken, Geld/Fahrt)', r.bei || r.ausw || r.geld < g0, JSON.stringify(r));
  await pg.evaluate(() => { appSeiteZu(); });
  // C: Deutschlandkarte
  await pg.evaluate(() => appSeiteAuf('deutschlandkarte')); f = await seiteFrame(); await pg.waitForTimeout(1200);
  const c = await f.evaluate(() => ({ laender: document.querySelectorAll('#karte .land, svg .land, svg path.land').length, svg: document.querySelectorAll('svg').length, text: document.body.innerText.slice(0, 160) }));
  ok('Deutschlandkarte mit Bundesländern', c.laender >= 10, JSON.stringify(c)); await bild('2-deutschland');
  const reisen = await f.evaluate(() => { const z = document.getElementById('zReisen'); return z ? { da: true, versteckt: z.hidden } : { da: false }; });
  ok('Knopf „Reisen“ vorhanden (je nach Stufe sichtbar)', reisen.da, JSON.stringify(reisen));
  // Land wählen → Ort wählen → Standort setzen
  await f.evaluate(() => { const l = document.querySelector('#karte .land'); l && l.dispatchEvent(new MouseEvent('click', { bubbles: true })); }); await pg.waitForTimeout(400);
  const info = await f.evaluate(() => document.body.innerText.slice(0, 500)); ok('Land antippen zeigt Infos (Orte, Angebote)', info.length > 100 && /Hof|Ort|Angebot|km²|Bundesland/.test(info), info.slice(0, 200));
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
