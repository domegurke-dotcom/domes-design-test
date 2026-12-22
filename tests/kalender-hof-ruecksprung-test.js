// 22.12.2026: App-Kalender in der Hofverwaltung (2D) und Rücksprung „‹“ in die Ansicht, aus der ein Fenster geöffnet wurde. Echte Klicks, drei Größen.
// Start: NODE_PATH=<playwright> node tests/kalender-hof-ruecksprung-test.js [Bilder-Ordner]
const { chromium } = require('playwright'), path = require('path'), ORD = process.argv[2];
(async () => { const b = await chromium.launch(); let rot = 0; const ok = (n, c, x) => { console.log((c ? '✓ ' : '✗ ') + n + (c || x == null ? '' : ' – ' + JSON.stringify(x))); if (!c) rot++; };
  for (const [W, H] of [[1366, 768], [844, 390], [390, 844]]) { const g = `${W}x${H}: `, pg = await b.newPage({ viewport: { width: W, height: H } }), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await pg.waitForTimeout(700);
    await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(300); await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'H'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
    await pg.evaluate(() => { document.getElementById('dlg').hidden = true; speicherSperre = true; spiel.stufenAn = false; spiel.tippsAus = true; const p = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 8, name: 'Flocke' }); p.pflege = erzeugePflege(p); spiel.boxen[0].pferd = p; aktBox = 0; spiel.aktBox = 0; try { terminFavListe().push(REGION_TERMINE[0][1]); } catch (e) { } zeigeHaupt(); hmAnsicht = 'kacheln'; zeigeHaupt(); });
    const L = () => pg.evaluate(() => ({ zu: (document.getElementById('nbZurueck') || {}).textContent, h1: (document.querySelector('#nebenSchirm h1') || {}).textContent, neben: document.getElementById('nebenSchirm').classList.contains('offen'), haupt: document.getElementById('hauptMenue').classList.contains('offen'), kal: !!document.getElementById('appSeiteV') }));
    await pg.click('#hmHof'); await pg.waitForTimeout(300); let z = await L(); ok(g + 'aus dem Hauptmenü: „‹ Hauptmenü“', /Hauptmenü/.test(z.zu), z);
    await pg.click('[data-hr="kalender"]'); await pg.waitForTimeout(1200); z = await L(); ok(g + 'Kalender öffnet den App-Kalender', z.kal, z);
    const F = pg.frames().find(f => f !== pg.mainFrame()); const t = await F.evaluate(() => ({ tage: document.querySelectorAll('.tag').length, merk: /Meine Veranstaltungen/.test(document.getElementById('detail').textContent), breit: document.documentElement.scrollWidth <= innerWidth + 1 }));
    ok(g + 'sieben Tage, gemerkte Veranstaltung, nichts ragt seitlich raus', t.tage === 7 && t.merk && t.breit, t);
    if (ORD) await pg.screenshot({ path: `${ORD}/kal-${W}x${H}.png` });
    await pg.click('#appSeiteX'); await pg.waitForTimeout(200); z = await L(); ok(g + '✕ führt zurück in die Hofverwaltung', !z.kal && z.neben && /Hofverwaltung/.test(z.h1), z);
    await pg.evaluate(() => handyApp('markt')); await pg.waitForTimeout(300); z = await L(); ok(g + 'Markt aus der Hofverwaltung: „‹ Hofverwaltung“', /Hofverwaltung/.test(z.zu) && /Pferdemarkt/.test(z.h1), z);
    if (ORD) await pg.screenshot({ path: `${ORD}/zurueck-${W}x${H}.png` });
    await pg.click('#nbZurueck'); await pg.waitForTimeout(250); z = await L(); ok(g + '‹ führt in die Hofverwaltung, dort weiter ins Hauptmenü', /Hofverwaltung/.test(z.h1) && /Hauptmenü/.test(z.zu), z);
    await pg.click('#nbZurueck'); await pg.waitForTimeout(250); z = await L(); ok(g + '‹ Hauptmenü', z.haupt && !z.neben, z);
    await pg.evaluate(() => { zeigeSchirm(null); }); await pg.waitForTimeout(300); await pg.click('#handyKnopf'); await pg.waitForTimeout(200); await pg.click('#handy [data-happ="geld"]'); await pg.waitForTimeout(300); z = await L(); ok(g + 'aus der Box über das Handy: „‹ Box“', /Box/.test(z.zu), z);
    await pg.click('#nbZurueck'); await pg.waitForTimeout(250); z = await L(); ok(g + '‹ führt in die Box', !z.neben && !z.haupt, z);
    await pg.click('#handyKnopf'); await pg.waitForTimeout(200); await pg.click('#handy [data-happ="kalender"]'); await pg.waitForTimeout(1000); const F2 = pg.frames().find(f => f !== pg.mainFrame()); await F2.evaluate(() => [...document.querySelectorAll('.springen button')].find(x => /Stall/.test(x.textContent)).click()).catch(() => {}); await pg.waitForTimeout(300); z = await L(); ok(g + 'Kalender-Knopf „Stall“ öffnet den Stall', !z.kal && /Stall/.test(z.h1 || ''), z);
    ok(g + 'keine Seitenfehler', !errs.length, errs); await pg.close(); }
  console.log(rot ? rot + ' rot' : 'ALLES GRÜN'); await b.close(); process.exit(rot ? 1 : 0); })();
