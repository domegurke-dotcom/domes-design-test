// Quarter Horse: Hengst ohne Leistungsprüfung bis 7 Jahre → automatisch Hengstbuch II (DQHA-Zuchtprogramm § 9 (1); 10.12.2026). Andere Rassen: gestrichen wie bisher.
// Start: $env:NODE_PATH = "C:\Users\dome_\werkzeug-node\pw\node_modules"; node tests/quarter-hb2-test.js   ·   MOTOR=1 prüft den Motor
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
    const mk = (rasse, n) => { const p = neuesPferd({ rasse, geschlecht: 'Hengst', alter: 8, name: n }); p.anteile = { [rasse]: 100 }; p.werte = p.werte || erzeugeWerte(p); p.papiere = true; p.hb = { s: 'vorl', tag: spiel.tag }; return p; };
    const q = mk('quarter', 'Doc'), h = mk('hannoveraner', 'Hanno'); spiel.boxen[0].pferd = q; spiel.boxen[1].pferd = h;
    const vor = (hengstZulassung(q) || {}).n; hengstFristTag();
    const z = hengstZulassung(q) || {}, post = (spiel.post || []).map(x => x.betreff || x.titel || '').join(' | ');
    const pm = neuesPferd({ rasse: "paint", geschlecht: "Stute", alter: 7, name: "Paintie" }); pm.anteile = { paint: 100 }; pm.werte = pm.werte || erzeugeWerte(pm); pm.papiere = true; pm.zb = { i: 0, gesamt: 7.5, tag: spiel.tag }; pm.erfolge = []; for (let i = 0; i < 12; i++) pm.erfolge.push({ disz: "reining", platz: 1, von: 10, tag: spiel.tag });
    const qs = (alter, mitLeist) => { const m = neuesPferd({ rasse: "quarter", geschlecht: "Stute", alter, name: "Q" + alter }); m.anteile = { quarter: 100 }; m.werte = m.werte || erzeugeWerte(m); m.papiere = true; ahnenFuellen(m); m.erfolge = mitLeist ? Array.from({ length: 12 }, () => ({ disz: "reining", platz: 1, von: 10, tag: spiel.tag })) : []; const alt = zbStufeFinden; zbStufeFinden = () => 0; try { zbEintragen(m, "schau", "Test", () => 0.99); } finally { zbStufeFinden = alt; } return [m.zb.i, !!m.zb.qu7]; };
    const q8 = qs(8, false), q8r = qs(8, true), q5 = qs(5, false);
    const pe = zbEhren(pm).map(x => x.k + ":" + x.b.every(y => y[0]));
    return { q8, q8r, q5, pe, vor, n: z.n, s: z.s, max: z.max, qs: q.hb.s, hs: h.hb.s, post };
  });
  ok('vorher vorläufig im Hengstbuch I', /vorläufig/i.test(r.vor || ''), r.vor);
  ok('Quarter nach 7 J. ohne LP: Hengstbuch II, endgültig, ohne Grenze', r.n === 'Hengstbuch II' && r.s === 'end' && !r.max, JSON.stringify(r));
  ok('Hannoveraner weiter gestrichen', r.hs === 'gestrichen', r.hs);
  ok('Brief „jetzt im Hengstbuch II“', /Hengstbuch II/.test(r.post), r.post.slice(0, 160));
  ok('Paint-Stute: Register of Merit erreichbar', r.pe.includes('perf:true'), r.pe.join(' '));
  ok('Quarter-Stute 8 J. ohne Eigenleistung → Stutbuch II', r.q8[0] === 1 && r.q8[1], JSON.stringify(r.q8));
  ok('Quarter-Stute 8 J. mit ROM → Stutbuch I', r.q8r[0] === 0, JSON.stringify(r.q8r));
  ok('Quarter-Stute 5 J. ohne Leistung → Stutbuch I', r.q5[0] === 0, JSON.stringify(r.q5));
  ok('keine Seitenfehler', !errs.length, errs.join('|')); console.log(out.join('\n')); await b.close(); process.exit(out.some(l => l[0] === '✗') ? 1 : 0);
})();
