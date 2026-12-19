// Brandzeichen im 2D-Steckbrief (Dome 10.12.2026 „ja“, Frage 216): Merkmale → Farbe & Abzeichen und Abstammungsschein (Reiter Genetik) zeigen das Zeichen der Rasse wie die App (daten/brandzeichen.js)
// Start (Windows): $env:NODE_PATH=...\pw\node_modules; node tests/brandzeichen-2d-test.js [Bilder-Ordner]
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const ORD = process.argv[2]; if (ORD) fs.mkdirSync(ORD, { recursive: true });
const GR = [[1366, 768, 'pc'], [844, 390, 'quer'], [390, 844, 'hoch']];
(async () => {
  const b = await chromium.launch(); const L = []; const ok = (n, c, x) => { const z = (c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')); L.push(z); console.log(z); };
  for (const [W, H, nm] of GR) {
    const pg = await b.newPage({ viewport: { width: W, height: H } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(() => { window.__altesBuch = true; });
    await pg.goto('file://' + (process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html'))); await pg.waitForTimeout(900);
    await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
    await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(500);
    ok(nm + ': Brandzeichen-Datei geladen', await pg.evaluate(() => typeof window.brandSvg === 'function' && typeof window.brandNamen === 'function'));
    await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true;
      const neu = (i, rasse, g, name) => { const p = neuesPferd({ rasse, geschlecht: g, alter: 7, name }); p.pflege = erzeugePflege(p); ahnenFuellen(p); spiel.boxen[i].pferd = p; spiel.boxen[i].tot = false; return p; };
      neu(0, 'trakehner', 'Stute', 'Elchi'); neu(1, 'vollblut', 'Hengst', 'Renner'); });
    const oeffne = async (i, r) => { await pg.evaluate(([i, r]) => { aktBox = i; aktenModus = 'steckbrief'; aktenReiter = r; zeigeSchirm(null); zeigeStall(); zeigeAkte(); }, [i, r]); await pg.waitForTimeout(400); };
    // 1. Merkmale → Farbe & Abzeichen (aufklappen per Klick)
    await oeffne(0, 'merkmale');
    const sum = await pg.$('#info details[data-merk="farbe"] > summary'); if (sum) { const offen = await pg.evaluate(() => document.querySelector('#info details[data-merk="farbe"]').open); if (!offen) await sum.click(); await pg.waitForTimeout(300); }
    const dd = await pg.$('#info details[data-merk="farbe"] .brand-dd');
    ok(nm + ': Trakehner – Zeile „Brandzeichen“ mit Zeichen und Stelle', !!dd && !!(await dd.$('svg')) && /Hinterhand|Hinterschenkel|Schenkel/.test(await dd.innerText()), dd ? await dd.innerText() : 'keine Zeile');
    const ik = dd && await dd.$('[data-begriff="brand"]');
    if (ik) { await ik.scrollIntoViewIfNeeded(); await ik.click(); await pg.waitForTimeout(250);
      const sicht = await dd.$eval('.begriff-txt', s => !s.hidden && s.offsetHeight > 0 && /Chip/.test(s.textContent) && /Verband/.test(s.textContent));
      ok(nm + ': Info-Knopf klappt Erklärung auf (Chip, Verband, Stelle)', sicht);
      if (ORD) await pg.screenshot({ path: path.join(ORD, `B1-merkmale-${nm}.png`) });
      await ik.click(); await pg.waitForTimeout(200); ok(nm + ': zweiter Klick klappt zu', await dd.$eval('.begriff-txt', s => s.hidden)); }
    else ok(nm + ': Info-Knopf da', false);
    // 2. Reiter Genetik → Abstammungsschein (echter Klick auf den Reiter)
    const tab = await pg.$('[data-r="genetik"]'); if (tab) { await tab.click(); await pg.waitForTimeout(500); }
    /* v1113: Abstammungsschein neu gebaut (Buch, abstammungsschein()): Brandzeichen als Wasserzeichen .abd .wm statt Datenzeile .schein-daten */ const sd = await pg.$('.abd .wm'); ok(nm + ': Abstammungsschein mit Brandzeichen', !!sd && !!(await sd.$('svg')), sd ? '' : 'fehlt');
    if (sd) { await sd.scrollIntoViewIfNeeded(); if (ORD) await pg.screenshot({ path: path.join(ORD, `B2-schein-${nm}.png`) }); }
    // 3. Vollblut: kein Brandzeichen
    await oeffne(1, 'merkmale'); const s2 = await pg.$('#info details[data-merk="farbe"] > summary'); if (s2 && !(await pg.evaluate(() => document.querySelector('#info details[data-merk="farbe"]').open))) await s2.click(); await pg.waitForTimeout(300);
    const d2 = await pg.$('#info details[data-merk="farbe"] .brand-dd'); ok(nm + ': Vollblut – „kein Brand“ (wie App: Ersatzwappen, Info erklärt Chip)', !!d2 && /kein Brand/.test(await d2.innerText()) && /Chip/.test(await d2.$eval('.begriff-txt', s => s.textContent)), d2 ? await d2.innerText() : 'keine Zeile');
    if (ORD && d2) { await d2.scrollIntoViewIfNeeded(); await pg.screenshot({ path: path.join(ORD, `B3-vollblut-${nm}.png`) }); }
    ok(nm + ': keine Seitenfehler', !errs.length, errs.join(' | '));
    await pg.close();
  }
  await b.close(); process.exit(L.some(x => x.startsWith('✗')) ? 1 : 0);
})();
