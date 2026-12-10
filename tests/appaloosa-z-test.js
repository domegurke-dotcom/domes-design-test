// Appaloosa Hengstbuch Z / Stutbuch Z (ZH/ZS) für Quarter, Vollblut, Araber – Rheinisches Pferdestammbuch, Zuchtprogramm Appaloosa 02/2025 (11.12.2026)
// Start: $env:NODE_PATH = "C:\Users\dome_\werkzeug-node\pw\node_modules"; node tests/appaloosa-z-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (x != null ? ' – ' + x : ''));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const r = await pg.evaluate(() => {
    document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false;
    const mk = (rasse, g) => { const m = neuesPferd({ rasse, geschlecht: g, alter: 6, name: rasse + g }); m.anteile = { [rasse]: 100 }; m.papiere = true; ahnenFuellen(m); m.tests = {}; return m; };
    const v = mk('vollblut', 'Stute'), ohne = apZ(v); v.tests = { abst: { tag: 1 }, krank: { tag: 1 } }; const mit = apZ(v);
    const h = mk('araber', 'Hengst'); h.tests = { abst: { tag: 1 }, krank: { tag: 1 } }; const hz = apZ(h);
    const han = apZ(mk('hannoveraner', 'Stute')), w = mk('quarter', 'Wallach'), wz = apZ(w);
    spiel.boxen[0].pferd = v; let html = ''; zuchtverbandDialog(v, () => {}); html = document.getElementById('dlgInhalt').innerHTML;
    return { ohne, mit, hz, han, wz, html: /Stutbuch Z/.test(html) && /ZS/.test(html) };
  });
  ok('Vollblutstute ohne DNA/Gentest: noch nicht eintragbar', r.ohne && !r.ohne.ok && r.ohne.f.length >= 2, JSON.stringify(r.ohne));
  ok('mit DNA-Profil + Gentest: Stutbuch Z, Kennzeichen ZS', r.mit && r.mit.ok && r.mit.kz === 'ZS', JSON.stringify(r.mit));
  ok('Araberhengst: Hengstbuch Z, ZH', r.hz && r.hz.kz === 'ZH' && r.hz.buch === 'Hengstbuch Z', JSON.stringify(r.hz));
  ok('Hannoveraner: kein Veredler, keine Anzeige', r.han === null);
  ok('Wallach: keine Anzeige', r.wz === null);
  ok('Zuchtverband-Fenster zeigt Stutbuch Z (ZS)', r.html);
  ok('keine Seitenfehler', errs.length === 0, errs.join(';'));
  console.log(out.join('\n')); await b.close();
})();
