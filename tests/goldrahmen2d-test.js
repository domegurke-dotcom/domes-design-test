// 2.12.2026 (Frage 176, Dome): Goldrahmen „Stallholz mit Goldleiste“ um Pferdeporträts in Karten (.paar-bild) im 2D; Listenzeilen/kleine Köpfe ohne Rahmen. (BILDER=<Ordner> speichert ein Bild)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => { out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || ''))); };
  await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(300); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Plan'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; speicherSperre = true;
    const P = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Wallach', alter: 9, name: 'Rocco' }); P.pflege = erzeugePflege(P); werteErgaenzen(P);
    dialog('<div class="paar-liste" style="display:grid;grid-template-columns:repeat(2,180px);gap:10px"><button class="paar"><span class="paar-bild">' + kopfBild(P) + '</span><span class="paar-brett"><b>Karte</b></span></button><div class="aq-zeile"><span class="paar-bild" style="width:40px;display:block">' + kopfBild(P) + '</span></div></div>', [['OK']]); });
  await pg.waitForTimeout(1500);
  const r = await pg.evaluate(() => ({ karte: !!document.querySelector('.paar .paar-bild svg[data-gerahmt] .rahmenteil'), zeile: !!document.querySelector('.aq-zeile .paar-bild svg[data-gerahmt]'), border: getComputedStyle(document.querySelector('.paar .paar-bild')).borderTopWidth }));
  ok('Karte hat den Goldrahmen', r.karte, JSON.stringify(r)); ok('Listenzeile hat keinen Rahmen', !r.zeile, JSON.stringify(r)); ok('Keine doppelte Holzkante außen', r.border === '0px', r.border);
  if (process.env.BILDER) { fs.mkdirSync(process.env.BILDER, { recursive: true }); await pg.screenshot({ path: path.join(process.env.BILDER, 'goldrahmen.png') }); }
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
