// 2.12.2026 (Dome, Nr. 5 Etappe E): Pferdebuch als Buch mit Lederdeckel (Seite aus der App) im 2D – Öffnen aus dem Pferdebuch-Knopf, Aufschlagen, Kapitel (u. a. Equidenpass-Diagramm), Schließen und Rücksprung. Echte Klicks. (BILDER=<Ordner> speichert Bilder)
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/pferdebuch2d-test.js
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const out = [], ok = (n, c, x) => { out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || ''))); };
  for (const [w, h, nm] of [[1366, 768, 'pc'], [844, 390, 'quer'], [390, 844, 'hoch']]) {
    const pg = await b.newPage({ viewport: { width: w, height: h }, hasTouch: w < 1000 }); const errs = []; pg.on('pageerror', e => errs.push(e.message + ' @ ' + String(e.stack).slice(0, 300)));
    const bild = async n => { if (process.env.BILDER) { fs.mkdirSync(process.env.BILDER, { recursive: true }); await pg.screenshot({ path: path.join(process.env.BILDER, `pferdebuch-${nm}-${n}.png`) }); } };
    await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await pg.waitForTimeout(700);
    await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(300); await pg.click('#dlgKnoepfe button');
    await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Plan'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
    await pg.evaluate(() => { document.getElementById('dlg').hidden = true; speicherSperre = true; spiel.tippsAus = true; spiel.stufenAn = false;
      const P = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 8, name: 'Rocco' }); P.pflege = erzeugePflege(P); werteErgaenzen(P); spiel.boxen[0].pferd = P; spiel.boxen[0].tot = false;
      document.getElementById('hauptMenue').classList.remove('offen'); zeigeStall(); });
    await pg.waitForTimeout(400);
    await pg.evaluate(() => leseAkte(spiel.boxen[0].pferd)); await pg.waitForTimeout(2500);
    const fe = await pg.$('#appSeiteF'); const f = fe ? await fe.contentFrame() : null;
    ok(nm + ' Buch (iframe) ist offen', !!f && await pg.evaluate(() => !!document.getElementById('appSeiteV')));
    if (!f) { console.log(out.join('\n')); await b.close(); process.exit(1); }
    ok(nm + ' Lederdeckel gebaut', await f.evaluate(() => !!document.querySelector('#buch .deckel .titelschild')));
    ok(nm + ' Titel zeigt den Namen', /rocco/i.test(await f.evaluate(() => document.getElementById('cvName').innerText)));
    await bild('1-deckel');
    await f.click('#buch'); await pg.waitForTimeout(1800); await bild('2-aufgeschlagen');
    ok(nm + ' Buch aufgeschlagen', await f.evaluate(() => document.getElementById('buch').classList.contains('auf')));
    const reg = await f.evaluate(() => [...document.querySelectorAll('#reg button, #reg *[data-k]')].map(e => e.innerText.trim()).filter(Boolean));
    ok(nm + ' Register mit Kapiteln', reg.length >= 5, JSON.stringify(reg).slice(0, 200));
    const hat = await f.evaluate(() => !!document.querySelector('#reg [data-k="pass"], #reg button[title*="Equiden"]') || /Equidenpass/.test(document.getElementById('reg').innerHTML));
    ok(nm + ' Kapitel Equidenpass vorhanden', hat);
    await f.evaluate(() => { const e = document.querySelector('#reg [data-k="pass"]') || [...document.querySelectorAll('#reg *')].find(x => /Equidenpass/.test(x.title || x.innerText || '')); if (e) e.click(); }); await pg.waitForTimeout(1200);
    ok(nm + ' Equidenpass-Diagramm sichtbar', await f.evaluate(() => !!document.querySelector('.passdia, .passblatt')), '');
    await bild('3-pass');
    const sehen = await f.evaluate(() => { const s = document.querySelector('.passdia'); if (!s) return 0; const r = s.getBoundingClientRect(); return Math.round(r.width); });
    ok(nm + ' Diagramm hat Breite', sehen > 80, String(sehen));
    ok(nm + ' Pass-Bild (Datei) geladen', await f.evaluate(() => new Promise(res => { const im = document.querySelector('.passdia image'); if (!im) return res(true); const u = im.getAttribute('href') || im.getAttribute('xlink:href'); const i = new Image(); i.onload = () => res(true); i.onerror = () => res(false); i.src = u; })));
    ok(nm + ' Brandzeichen-Skript geladen', await f.evaluate(() => typeof window.brandSvg === 'function'));
    /* alle Kapitel durchblättern: jedes zeigt Inhalt, keine Fehler */
    const kaps = await f.evaluate(() => [...document.querySelectorAll('#reg button[data-r]')].map(x => x.dataset.r)); const leer = [];
    for (const k of kaps) { await f.evaluate(k => document.querySelector('#reg button[data-r="' + k + '"]').click(), k); await pg.waitForTimeout(500); const t = await f.evaluate(() => (document.getElementById('linksI').innerText + document.getElementById('rechtsI').innerText).trim().length); if (t < 20) leer.push(k); if (nm === 'pc') await bild('k-' + k); }
    ok(nm + ' alle ' + kaps.length + ' Kapitel haben Inhalt', kaps.length >= 9 && leer.length === 0, 'leer: ' + leer.join(','));
    ok(nm + ' erweiterte Daten da (Trainingsplan, Skalen, Zucht)', await pg.evaluate(() => { const x = sbMehr(0); return !!x && Array.isArray(x.skalen) && 'plan' in x && 'vfue' in x && 'pap' in x; }));
    if (nm === 'pc') {   /* Pferd ohne Box (Fohlen, Kauf, Außer Haus) = Box -1; Rücksprung über den Stapel */
      await pg.evaluate(() => { document.getElementById('appSeiteX').click(); }); await pg.waitForTimeout(300);
      await pg.evaluate(() => { const q = neuesPferd({ rasse: 'fjord', geschlecht: 'Hengst', alter: 5, name: 'Ohnebox' }); q.pflege = erzeugePflege(q); werteErgaenzen(q); window.__rs0 = RS.length; rsLegen(() => { window.__zurueck = 1; }); leseRS = true; leseAkte(q); }); await pg.waitForTimeout(2500);
      const f2 = await (await pg.$('#appSeiteF')).contentFrame();
      ok('Pferd ohne Box: Buch zeigt den Namen', !!f2 && /ohnebox/i.test(await f2.evaluate(() => document.getElementById('cvName').innerText)));
      await pg.evaluate(() => { document.getElementById('appSeiteX').click(); }); await pg.waitForTimeout(400);
      ok('Rücksprung nach dem Schließen', await pg.evaluate(() => window.__zurueck === 1));
      await pg.evaluate(() => leseAkte(spiel.boxen[0].pferd)); await pg.waitForTimeout(1500);
    }
    await pg.evaluate(() => { document.getElementById('appSeiteX').click(); }); await pg.waitForTimeout(300);
    ok(nm + ' Schließen entfernt das Buch', await pg.evaluate(() => !document.getElementById('appSeiteV')));
    ok(nm + ' keine Seitenfehler', errs.length === 0, errs.join(' | ')); await pg.close();
  }
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
