// Pferdebuch im 2D auf dem Handy (Samsung S10, 360x760 hoch und 760x360 quer): Markt-Pferd mit 3. Generation, Pferdemarkt-Knopf ohne 404, Blättern vor und zurück. Bilder: BILDER=<Ordner>
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const BIL = process.env.BILDER; let rot = 0; const ok = (t, b, x) => { console.log((b ? '✓ ' : '✗ ') + t + (b ? '' : ' – ' + (x || ''))); if (!b) rot++; };
  const br = await chromium.launch();
  for (const [bw, bh, nm] of [[360, 760, 'hoch'], [760, 360, 'quer']]) {
    const ctx = await br.newContext({ viewport: { width: bw, height: bh }, hasTouch: true, isMobile: true }); const pg = await ctx.newPage();
    const fehler = []; pg.on('pageerror', e => fehler.push(e.message)); pg.on('response', r => { if (r.status() >= 400) fehler.push('HTTP ' + r.status() + ' ' + r.url()); });
    const ev = (f, a) => pg.evaluate(f, a);
    const datei = path.resolve(__dirname, '..', 'index.html'); await pg.goto('file://' + datei.replace(/\\/g, '/')); await pg.waitForTimeout(500);
    await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(250); await pg.click('#dlgKnoepfe button');
    await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'H'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
    await ev(() => { document.getElementById('dlg').hidden = true; speicherSperre = true; spiel.tippsAus = true; spiel.stufenAn = false; });
    const info = await ev(() => { const M = marktNeu(); const h = M.privat[0]; sbKauf = h; appSeiteAuf('buch', '?markt=privat&id=' + encodeURIComponent(h.id)); return { n: h.name, unb: h.ahnenUnbekannt }; });
    await pg.waitForTimeout(2500);
    let fr = null; for (const f of pg.frames()) { if (f !== pg.mainFrame() && await f.$('#deckel').catch(() => null)) fr = f; } ok(nm + ': Buch-Seite geladen', !!fr);
    if (!fr) continue;
    await fr.click('#deckel').catch(() => { }); await pg.waitForTimeout(1500);
    if (BIL) await pg.screenshot({ path: path.join(BIL, `buch-${nm}-1.png`) });
    await fr.click('#reg [data-r="abstammung"]').catch(async () => { await fr.evaluate(() => { reiter = 'abstammung'; fuellen(true); }); }); await pg.waitForTimeout(1200);
    let t = ''; for (let k = 0; k < 3; k++) { t += await fr.evaluate(() => document.getElementById('linksI').innerText + '|' + document.getElementById('rechtsI').innerText); const e = await fr.$('.esel.r'); if (!e) break; await e.click(); await pg.waitForTimeout(1200); }
    ok(nm + ': 3. Generation hat Namen (nicht 8× unbekannt)', /3\. Generation/.test(t) && (t.match(/unbekannt/g) || []).length < 8, (t.match(/unbekannt/g) || []).length + ' unbekannt');
    if (BIL) await pg.screenshot({ path: path.join(BIL, `buch-${nm}-abst.png`) });
    const z = await fr.$('.esel.l'); ok(nm + ': Zurückblättern vorhanden und sichtbar', !!z && await z.isVisible());
    const mk = await fr.$('#zumMarkt'); ok(nm + ': Knopf Pferdemarkt', !!mk);
    if (mk) { await mk.click(); await pg.waitForTimeout(1500); ok(nm + ': Pferdemarkt-Knopf schließt das Buch', !(await ev(() => !!document.getElementById('appSeiteV'))), ''); ok(nm + ': ohne 404', !fehler.some(x => /HTTP 404/.test(x)), fehler.join(';')); if (BIL) await pg.screenshot({ path: path.join(BIL, `buch-${nm}-markt.png`) }); }
    ok(nm + ': keine Seitenfehler', !fehler.some(x => !/HTTP/.test(x)), fehler.join(';'));
    await ctx.close();
  }
  await br.close(); process.exit(rot ? 1 : 0);
})();
