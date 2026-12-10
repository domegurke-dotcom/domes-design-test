// Quarter-Appendix: Aufstieg nach DQHA-Zuchtprogramm §9 (Eigenleistung + Typ, oder Zuchtleistung) – 10.12.2026
// Start: $env:NODE_PATH = "C:\Users\dome_\werkzeug-node\pw\node_modules"; node tests/quarter-appendix-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (x ? ' – ' + x : ''));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const r = await pg.evaluate(() => {
    document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; spiel.geld = 100000;
    const mk = (g, n) => { const p = neuesPferd({ rasse: 'quarter', geschlecht: g, alter: 8, name: n }); p.anteile = { quarter: 50, vollblut: 50 }; p.werte = p.werte || erzeugeWerte(p); p.papiere = true; p.appendix = true; return p; };
    const o = {}, gut = p => { BAU_KEYS.forEach(k => { p.bau = p.bau || {}; p.bau[k] = bauZiel(p)[k] != null ? bauZiel(p)[k] : 50; }); }, schlecht = p => { BAU_KEYS.forEach(k => { p.bau[k] = 5; }); };
    const s = mk('Stute', 'Sa'); s.id = 's1'; gut(s); o.typGut = zbLinear(s).lg; o.a = appendixWeg(s); /* Typ ok, aber keine Eigenleistung */
    s.erfolge = [{ disz: 'reining', platz: 2, plaziert: true, tag: 1 }]; o.b = appendixWeg(s);
    const t = mk('Stute', 'Sb'); t.id = 's2'; gut(t); schlecht(t); o.typSchlecht = zbLinear(t).lg; t.erfolge = [{ plaziert: true }]; o.c = appendixWeg(t);
    const kinder = n => Array.from({ length: n }, (_, i) => { const q = mk('Stute', 'K' + i); q.id = 'k' + n + i; gut(q); q.ahnen = { mutter: { nr: 'm' + (i % 3) } }; return q; });
    const u = mk('Stute', 'Su'); u.id = 's3'; gut(u); schlecht(u); const Ku = kinder(3); u.kinder = Ku; o.zs = appendixWeg(u); u.kinder = Ku.slice(0, 2); o.zs2 = appendixWeg(u);
    const h = mk('Hengst', 'Hh'); h.id = 'h1'; gut(h); schlecht(h); const Kh = kinder(5); h.kinder = Kh; o.hz0 = appendixWeg(h); Kh[0].erfolge = [{ plaziert: true }]; o.hz1 = appendixWeg(h); h.kinder = Kh.slice(0, 4); o.hz2 = appendixWeg(h);
    return o;
  });
  ok('gutes Pferd ohne Eigenleistung steigt nicht auf', r.a && !r.a.eigen && !r.a.ok, JSON.stringify(r.a));
  ok('Eigenleistung + guter Typ steigt auf', r.b && r.b.eigen && r.b.ok, JSON.stringify(r.b));
  ok('Eigenleistung, aber schwacher Typ steigt nicht auf', r.c && r.c.eigen && !r.c.typ && !r.c.ok, 'lg ' + r.typSchlecht + ' ' + JSON.stringify(r.c));
  ok('Stute: 3 überdurchschnittliche Nachkommen genügen (2 nicht)', r.zs.zucht && r.zs.ok && !r.zs2.ok, JSON.stringify([r.zs.K, r.zs2.K]));
  ok('Hengst: 5 Nachkommen aus 3 Stuten, einer mit Eigenleistung', !r.hz0.ok && r.hz1.ok && !r.hz2.ok, JSON.stringify([r.hz0.K, r.hz1.ok, r.hz2.ok]));
  ok('keine Seitenfehler', !errs.length, errs.join('|')); console.log(out.join('\n')); await b.close(); process.exit(out.some(l => l[0] === '✗') ? 1 : 0);
})();
