// 2.12.2026 (Dome): Longieren im Roundpen als Seitenansicht (ohne Spielfigur) – echter Klick auf Longieren, Tempo, Handwechsel, Ende mit Bericht.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/longe-seite-test.js   (BILDER=<Ordner> speichert Bilder)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { localStorage.setItem('zs-longe', '1'); });
  const out = [], ok = (n, c, x) => { out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || ''))); };
  const bild = async n => { if (process.env.BILDER) { fs.mkdirSync(process.env.BILDER, { recursive: true }); await pg.screenshot({ path: path.join(process.env.BILDER, `longe-${n}.png`) }); } };
  await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(300); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Plan'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 90000; speicherSperre = true; spiel.anlage = spiel.anlage || {}; spiel.anlage.roundpen = 1;
    const P = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Wallach', alter: 9, name: 'Rocco' }); P.pflege = erzeugePflege(P); werteErgaenzen(P); P.reheOk = spiel.tag; P.beschlag = true; spiel.boxen[0].pferd = P; spiel.boxen[0].tot = false; P.energie = energieMax(P); P.anbindTag = spiel.tag; window.__longeZeit = 3; });
  await pg.evaluate(() => { document.getElementById('hauptMenue').classList.remove('offen'); zeigeStall(); });
  await pg.waitForTimeout(400);
  for (let k = 0; k < 4; k++) { const v = pg.locator('#dlgKnoepfe button:visible').filter({ hasText: /Verstanden|OK|Weiter/ }).first(); if (!(await v.count())) break; await v.click(); await pg.waitForTimeout(300); }
  await pg.locator('[data-m="pflege"]:visible').first().click(); await pg.waitForTimeout(300);
  await pg.locator('[data-r="platz"]:visible').first().click(); await pg.waitForTimeout(400);
  const rp = pg.locator('[data-ort="tr-roundpen"]:visible').first(); ok('Roundpen im Orte-Menü', (await rp.count()) > 0);
  if (!(await rp.count())) { console.log(out.join('\n')); await b.close(); process.exit(1); }
  await rp.click(); await pg.waitForTimeout(400);
  const lk = pg.locator('[data-ueb="longieren"]:visible').first(); ok('Übung Longieren da', (await lk.count()) > 0);
  const vorher = await pg.evaluate(() => ({ trainiert: !!(spiel.boxen[0].pferd.trainHeute) }));
  await lk.click(); await pg.waitForTimeout(500);
  ok('Klick öffnet die Seitenansicht (nicht sofort Training)', await pg.evaluate(() => !!document.getElementById('longe') && !spiel.boxen[0].pferd.trainHeute), JSON.stringify(vorher));
  ok('Seitenansicht ohne Spielfigur: nur ein Canvas, keine Figur-Elemente', await pg.evaluate(() => document.querySelectorAll('#longe canvas').length === 1 && !document.querySelector('#longe img')));
  await pg.click('#longe [data-lt="1"]'); await pg.waitForTimeout(1500); await bild('1-schritt');
  let st = await pg.evaluate(() => ({ r: longeS.runden, t: longeS.tempo, h: longeS.hand }));
  ok('Schritt: Pferd läuft Runden', st.t === 1 && st.r > 0.2, JSON.stringify(st));
  // Pferd erscheint gezeichnet (nicht leer): Pixel im Canvas ungleich Himmel
  const bunt = await pg.evaluate(() => { const c = document.getElementById('longeC'), g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height).data; const m = new Set(); for (let i = 0; i < d.length; i += 4 * 97) m.add((d[i] >> 4) + ',' + (d[i + 1] >> 4) + ',' + (d[i + 2] >> 4)); return m.size; });
  ok('Canvas zeigt Platz, Zaun und Pferd (viele Farben)', bunt > 12, bunt);
  await pg.click('#longe [data-lt="2"]'); await pg.waitForTimeout(1500); await bild('2-trab');
  await pg.click('#longeHand'); await pg.waitForTimeout(300);
  ok('Handwechsel im Trab nicht erlaubt (Hinweis)', await pg.evaluate(() => longeS.hand === 1 && /durchparieren/.test(document.getElementById('longeMeld').textContent)));
  await pg.click('#longe [data-lt="1"]'); await pg.waitForTimeout(300); await pg.click('#longeHand'); await pg.waitForTimeout(2600);
  st = await pg.evaluate(() => ({ h: longeS.hand, t: longeS.tempo })); ok('Handwechsel im Schritt klappt, Pferd läuft danach auf der anderen Hand', st.h === -1 && st.t === 1, JSON.stringify(st)); await bild('3-andere-hand');
  await pg.evaluate(() => { longeS.runden = 18.5; longeS.handRunden = [9, 9.5]; }); await pg.click('#longe [data-lt="1"]'); await pg.waitForTimeout(7500);
  ok('Nach 20 Runden: Bericht mit Güte, Aufwärmen, Händen', await pg.evaluate(() => !document.getElementById('longe') && /Longieren geschafft/.test(document.getElementById('dlg').innerText) && /beiden Händen/.test(document.getElementById('dlg').innerText)), await pg.evaluate(() => document.getElementById('dlg').innerText.slice(0, 200)));
  const tr = await pg.evaluate(() => { const p = spiel.boxen[0].pferd; return !!(p.trainHeute && p.trainHeute.liste.length); }); ok('Training gezählt (trainHeute)', tr);
  await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(200);
  // Abbruch früh und Tutorial/Pension
  const aus = await pg.evaluate(() => { spiel.tutorial = true; const a = longeAn(spiel.boxen[0].pferd); spiel.tutorial = false; return a; }); ok('Im Tutorial keine Seitenansicht', aus === false);
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
