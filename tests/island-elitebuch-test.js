// 10.12.2026: Islandpferd Elitebuch (ZfdP-Zuchtprogramm Mai 2025, IPZV-Zuchtordnung 2026 § 7): Hengst ab 8, Stute ab 3 Nachkommen mit gerittener FIZO ab 8,0
// Start: $env:NODE_PATH = "C:\Users\dome_\werkzeug-node\pw\node_modules"; node tests/island-elitebuch-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (x ? ' – ' + x : ''));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const r = await pg.evaluate(() => {
    document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.admin = false; spiel.stufenAn = false; spiel.geld = 300000;
    const o = {}, mk = (g, n, alter) => { const p = neuesPferd({ rasse: 'isi', geschlecht: g, alter, name: n }); p.anteile = { isi: 100 }; p.werte = p.werte || erzeugeWerte(p); p.papiere = true; return p; };
    /* Nachkommen: Stuten mit FIZO bei der Eintragung, Hengste mit FIZO-Leistungsprüfung */
    const kd = (n, note) => Array.from({ length: n }, (_, i) => { if (i % 2) { const q = mk('Hengst', 'KH' + i, 6); q.hb = { s: 'end', gesamt: 7.8, lp: note, tag: spiel.tag }; return q; } const q = mk('Stute', 'KS' + i, 6); q.zb = { i: 0, gesamt: 7.6, slp: note, fizo: true, tag: spiel.tag }; return q; });
    const h = mk('Hengst', 'Hrimfaxi', 12); h.hb = { s: 'end', noten: { typ: 8, koerper: 8, korrekt: 8, schritt: 8, trab: 8, eindruck: 8, gesamt: 8 }, gesamt: 8, lp: 8.3, tag: spiel.tag };
    const el = () => hengstEhren(h).find(x => x.k === 'eliteis') || {};
    h.kinder = [...kd(7, 8.1), ...kd(5, 7.9)]; o.h7 = { ok: !!el().ok, text: (el().b || []).map(y => y[1]).join(' / '), n: el().n };
    h.kinder = kd(8, 8.0); o.h8 = !!el().ok;
    h.hb.titel = { eliteis: true }; o.faktor = hengstTitelFaktor(h);
    const s = mk('Stute', 'Sóley', 10); s.zb = { i: 0, gesamt: 7.8, slp: 8.1, fizo: true, tag: spiel.tag };
    const es = () => zbEhren(s).find(x => x.k === 'elitei') || {};
    s.kinder = kd(2, 8.4); o.s2 = !!es().ok; s.kinder = [...kd(3, 8.0), ...kd(2, 7)]; o.s3 = { ok: !!es().ok, n: es().n };
    s.zb.elitei = true; o.titel = zuchtbuchVon(s).titel; o.f = zuchtbuchVon(s).f;
    const t = mk('Stute', 'Trak', 10); t.rasse = 'trakehner'; t.anteile = { trakehner: 100 }; t.zb = { i: 0, gesamt: 7.5, tag: spiel.tag }; o.trak = zbEhren(t).some(x => x.k === 'elitei');
    return o;
  });
  ok('Hengst mit 7 Nachkommen ab FIZO 8,0: noch kein Elitebuch', !r.h7.ok && /mindestens 8 Nachkommen/.test(r.h7.text) && r.h7.n === 'Elitebuch (Hengst)', JSON.stringify(r.h7));
  ok('Hengst mit 8 Nachkommen ab 8,0 (Stuten und Hengste gezählt): Elitebuch', r.h8);
  ok('Elitebuch-Hengst: Marktwert-Faktor 1,2', r.faktor === 1.2, String(r.faktor));
  ok('Stute: 2 gute Nachkommen reichen nicht, 3 schon', !r.s2 && r.s3.ok && r.s3.n === 'Elitebuch (Stute)', JSON.stringify(r));
  ok('Titel „Elitebuch (Stute)“ steht im Zuchtbuch und hebt den Wert', /Elitebuch \(Stute\)/.test(r.titel) && r.f > 1, r.titel + ' ' + r.f);
  ok('Andere Rassen bekommen kein Island-Elitebuch', !r.trak);
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(l => l.startsWith('✗')) ? 1 : 0);
})();
