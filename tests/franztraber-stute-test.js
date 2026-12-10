// Französischer Traber: Stuten-Bestätigung und Zuchtzulassung (Règlement du Livre Généalogique TF 2024, Art. 4/10/11; 10.12.2026)
// Start: $env:NODE_PATH = "C:\Users\dome_\werkzeug-node\pw\node_modules"; node tests/franztraber-stute-test.js   ·   MOTOR=1 prüft den Motor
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
    const mk = (n, alter, g) => { const p = neuesPferd({ rasse: 'franztraber', geschlecht: g || 'Stute', alter, name: n }); p.anteile = { franztraber: 100 }; p.werte = p.werte || erzeugeWerte(p); p.papiere = true; return p; };
    const sieg = p => { p.erfolge = (p.erfolge || []).concat([{ disz: 'trabrennen', platz: 1, tag: spiel.tag, plaziert: true }]); };
    const o = {}, a = mk('Ohne Mutter', 6); o.a = frStute(a);
    const m0 = mk('Mutter ohne Sieg', 14), b2 = mk('Tochter', 6); spiel.boxen[0].pferd = m0; b2.ahnen = { mutter: { nr: m0.nr, name: m0.name }, vater: { nr: -1, name: 'X' } }; nrKarte = null;
    o.b = frStute(b2); o.bg = frStuteGrund(b2, 24);
    sieg(b2); o.c = frStute(b2); o.cg3 = frStuteGrund(b2, 12); o.cg2 = frStuteGrund(b2, 8);
    sieg(m0); const d = mk('Tochter Siegerin', 6); d.ahnen = { mutter: { nr: m0.nr, name: m0.name }, vater: { nr: -1, name: 'X' } }; o.d = frStute(d); o.dg3 = frStuteGrund(d, 12);
    const altK = zbKinder; zbKinder = () => [mk('K1', 4, 'Hengst'), mk('K2', 5), mk('K3', 6)]; o.e = frStute(a); o.eg = frStuteGrund(a, 40); zbKinder = altK;
    /* Geburt: Mutter ohne Bestätigung → Fohlen ohne Papiere */
    const H = mk('Vater', 10, 'Hengst'); const S = mk('Ungeprüft', 8); const ms = mk('Großmutter', 18); spiel.boxen[1].pferd = ms; ahnenFuellen(S); S.ahnen.mutter = { nr: ms.nr, name: ms.name, geschlecht: 'Stute', rasse: 'franztraber' };
    nrKarte = null; const f1 = geburt({ pferd: S }, H, true); o.f1 = { pap: f1.papiere, grund: f1.frOhne, zb: zbAuto(f1) };
    sieg(S); const f2 = geburt({ pferd: S }, H, true); o.f2 = { pap: f2.papiere, grund: f2.frOhne };
    o.txt = frStuteText(S); return o;
  });
  ok('Mutter unbekannt: bestätigt, Zulassung ab 5 J.', r.a.best && r.a.ab === 5, JSON.stringify(r.a));
  ok('Tochter einer Stute ohne Sieg: nicht bestätigt', !r.b.best && /nicht bestätigt/.test(r.bg), r.bg);
  ok('eigener Sieg: bestätigt ab 3 J.', r.c.best && r.c.ab === 3 && r.cg3 === '' && /zu jung/.test(r.cg2), r.cg2);
  ok('Tochter einer Siegerin: ab 4 J.', r.d.best && r.d.ab === 4 && /zu jung/.test(r.dg3), r.dg3);
  ok('3 Nachkommen ab 3 J. ohne Sieg: gesperrt', r.e.susp && /gesperrt/.test(r.eg), r.eg);
  ok('Fohlen einer unbestätigten Stute: keine Papiere, nicht im Stud-Book', r.f1.pap === false && /nicht bestätigt/.test(r.f1.grund || '') && r.f1.zb == null, JSON.stringify(r.f1));
  ok('nach eigenem Sieg: Fohlen mit Papieren', r.f2.pap !== false && !r.f2.grund, JSON.stringify(r.f2));
  ok('Erklärtext im Zuchtbuch', /Zuchtzulassung: <b>bestätigt<\/b>/.test(r.txt), r.txt.slice(0, 120));
  ok('keine Seitenfehler', !errs.length, errs.join('|')); console.log(out.join('\n')); await b.close(); process.exit(out.some(l => l[0] === '✗') ? 1 : 0);
})();
