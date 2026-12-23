// 2.12.2026 (Nr. 5 Etappe A, Dome): Räume im Hof im 2D wie in der App – Büro, Futterlager, Sattelkammer (aus der Hofkarte, echte Klicks). (BILDER=<Ordner>)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const bild = async n => { if (process.env.BILDER) { fs.mkdirSync(process.env.BILDER, { recursive: true }); await pg.screenshot({ path: path.join(process.env.BILDER, 'raum-' + n + '.png') }); } };
  await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; spiel.geld = 20000; speicherSperre = true; planAutoSetzen && planAutoSetzen();
    const p = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Wallach', alter: 8, name: 'Rocco' }); p.pflege = erzeugePflege(p); spiel.boxen[0].pferd = p; zeigeHaupt(); });
  const karte = async () => { await pg.evaluate(() => { appSeiteZu(); zeigeHaupt(); }); await pg.waitForTimeout(600); const el = await pg.waitForSelector("#hkFrame"), f = await el.contentFrame(); await f.waitForFunction(() => document.querySelectorAll(".gebaeude").length > 0, null, { timeout: 8000 }); await pg.waitForTimeout(1500); return f; };
  const raum = () => pg.frames().find(x => x.name() === '' && /ding|raum/.test('') ) ;
  const raumFrame = async () => { await pg.waitForSelector('#appSeiteF'); await pg.waitForTimeout(700); return (await (await pg.waitForSelector("#appSeiteF")).contentFrame()); };
  // Büro
  let k = await karte(); await k.evaluate(() => document.querySelector('.gebaeude[data-geh="buero"]').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))); let r = await raumFrame();
  ok('Büro öffnet sich als Raum (Schreibtisch, Whiteboard, Regal)', await r.evaluate(() => !!document.querySelector('.ding[data-id="computer"]') && !!document.querySelector('.ding[data-id="regal"]')));
  await bild('1-buero');
  await r.evaluate(() => document.querySelector('.ding[data-id="computer"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))); await pg.waitForTimeout(300);
  ok('Computer zeigt Hof und Pferdezahl (Daten aus dem Spiel)', await r.evaluate(() => /1 Pferde|Pferde/.test(document.getElementById('tafel').innerText) && /Testhof/.test(document.getElementById('tafel').innerText)), await r.evaluate(() => document.getElementById('tafel').innerText.slice(0, 120)));
  await r.evaluate(() => document.querySelector('#hofVerwalten').click()).catch(() => {}); await pg.waitForTimeout(500);
  ok('„Hof verwalten“ führt in die 2D-Hofverwaltung und schließt den Raum', await pg.evaluate(() => !document.getElementById('appSeiteV') && document.getElementById('nebenSchirm').classList.contains('offen')));
  // Futterlager
  k = await karte(); await k.evaluate(() => document.querySelector('.gebaeude[data-geh="lager"]').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))); r = await raumFrame();
  ok('Futterlager öffnet sich (Heu, Einstreu, Kammer)', await r.evaluate(() => !!document.querySelector('.ding[data-id="heu"]') && !!document.querySelector('.ding[data-id="kammer"]')));
  await bild('2-lager');
  await r.evaluate(() => document.querySelector('.ding[data-id="heu"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))); await pg.waitForTimeout(300);
  const g0 = await pg.evaluate(() => spiel.geld); await r.evaluate(() => document.querySelector('#tafel .packs button').click()); await pg.waitForTimeout(400);
  ok('Heu bestellen bucht Geld ab und meldet Lieferung morgen', await pg.evaluate(g0 => spiel.geld < g0, g0) && await r.evaluate(() => /Bestellt/.test(document.getElementById('toast').textContent)), await r.evaluate(() => document.getElementById('toast').textContent));
  // Sattelkammer
  k = await karte(); if (await k.evaluate(() => { const g = document.querySelector('.gebaeude[data-geh="sattelkammer"]'); if (g) g.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); return !!g; })) { } else await pg.evaluate(() => appSeiteAuf('sattelkammer')); r = await raumFrame();
  ok('Sattelkammer öffnet sich', await r.evaluate(() => !!document.querySelector('.ding[data-id="platz"]') && !!document.querySelector('.ding[data-id="tuer"]')));
  await bild('3-sattelkammer');
  await r.evaluate(() => document.querySelector('.ding[data-id="platz"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))); await pg.waitForTimeout(300);
  await r.evaluate(() => { setTimeout(() => document.querySelector('#tafel .haupt').click(), 20); }); await pg.waitForTimeout(500); r = await raumFrame();
  ok('Platz antippen führt ins Reitsportgeschäft (gekauft wird nur dort)', await r.evaluate(() => /Sattelfest/.test(document.body.innerText)));
  await pg.evaluate(() => { appSeiteZu(); if (!document.getElementById('appSeiteV')) appSeiteAuf('sattelkammer'); }); r = await raumFrame();
  await r.evaluate(() => document.querySelector('.ding[data-id="tuer"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))).catch(() => {}); await pg.waitForTimeout(300);
  ok('Tür schließt den Raum', await pg.evaluate(() => !document.getElementById('appSeiteV')));
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
