// Französischer und Deutscher Traber (HVT-Index Hengstbuch I/II): Sprungkontingent 100/60/20 nach Rennleistung (10.12.2026, Règlement Art. 8/9)
// Start: $env:NODE_PATH = "C:\Users\dome_\werkzeug-node\pw\node_modules"; node tests/franztraber-sprung-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (x ? ' – ' + x : ''));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const r = await pg.evaluate(() => {
    document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false;
    const mk = (rasse, n, alter, g) => { const p = neuesPferd({ rasse, geschlecht: g || 'Hengst', alter, name: n }); p.anteile = { [rasse]: 100 }; p.werte = p.werte || erzeugeWerte(p); p.papiere = true; return p; };
    const rennen = (p, platz, n) => { p.erfolge = p.erfolge || []; for (let i = 0; i < n; i++) p.erfolge.push({ disz: 'trabrennen', platz, tag: spiel.tag, plaziert: platz <= 3 }); };
    const o = {}, h = mk('franztraber', 'Vincennes', 20); o.s0 = frSprung(h);
    rennen(h, 3, 6); o.s60 = frSprung(h); h.erfolge = []; rennen(h, 1, 6); o.s100 = frSprung(h);
    const t = mk('franztraber', 'Zwei', 20); rennen(t, 4, 2); o.s20 = frSprung(t); o.z = (hengstZulassung(t) || {}).max;
    const g = mk('traber', 'Deutscher', 20); o.dt = (hengstZulassung(g) || {}).max;
    const jung = mk('traber', 'Jung', 3); o.h0 = (hengstZulassung(jung) || {}).n; const d0 = spiel.tag; jung.erfolge = []; for (let i = 0; i < 5; i++) jung.erfolge.push({ disz: 'trabrennen', platz: 1, tag: d0 }); o.h1 = (hengstZulassung(jung) || {}).n; o.ix = hvtIndex(jung).idx;
    o.pr = hengstEhren(jung).find(x => x.k === 'praedt').b[0][0]; const alt = mk('traber', 'Alt', 10); alt.erfolge = []; for (let i = 0; i < 5; i++) alt.erfolge.push({ disz: 'trabrennen', platz: 1, tag: d0 }); o.h2 = (hengstZulassung(alt) || {}).n;
    const sb = mk('standardbred', 'Yankee', 5); o.sb1 = (hengstZulassung(sb) || {}).max; sb.kinder = [{ id: 'x1' }]; o.sb2 = (hengstZulassung(sb) || {}).max;
    return o;
  });
  ok('0 Rennen → 20 Sprünge', r.s0 === 20, r.s0); ok('6 Platzierungen → 60', r.s60 === 60, r.s60); ok('6 Siege → 100', r.s100 === 100, r.s100); ok('Zulassung trägt Kontingent', r.z === 20, r.z); ok('Deutscher Traber ohne Grenze', !r.dt, r.dt);
  ok('Deutscher Traber ohne Rennen: Hengstbuch II', r.h0 === 'Hengstbuch II (HVT)', r.h0);
  ok('5 Siege mit 2–4 Jahren: Hengstbuch I', r.h1 === 'Hengstbuch I (HVT)' && r.pr, r.h1 + ' ' + r.ix);
  ok('5 Siege mit 10 Jahren: Hengstbuch II', r.h2 === 'Hengstbuch II (HVT)', r.h2);
  ok('Standardbred: erstes Deckjahr 140, danach frei', r.sb1 === 140 && !r.sb2, r.sb1 + ' / ' + r.sb2);
  ok('keine Seitenfehler', !errs.length, errs.join('|')); console.log(out.join('\n')); await b.close(); process.exit(out.some(l => l[0] === '✗') ? 1 : 0);
})();
