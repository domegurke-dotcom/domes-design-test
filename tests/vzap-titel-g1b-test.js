// G1b 2.12.2026: VZAP-Verbandstitel Elitehengst/Elitestute (scheckaraber, partbredde), Partbred AT ohne Titel, Haflinger-Weiß (SB1), Veredler partbred
// Start: $env:NODE_PATH = "C:\Users\Admin\werkzeug-node\pw\node_modules"; node tests/vzap-titel-g1b-test.js   ·   MOTOR=1 prüft den Motor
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
    const o = {}, mk = (rasse, g, n, alter) => { const p = neuesPferd({ rasse, geschlecht: g, alter, name: n }); p.anteile = { [rasse]: 100 }; p.werte = p.werte || erzeugeWerte(p); p.papiere = true; return p; };
    const noten = { typ: 8, koerper: 8, korrekt: 7, schritt: 8, trab: 8, eindruck: 8, gesamt: 7.8 };
    ['scheckaraber', 'partbredde', 'araber', 'partbred'].forEach(ra => {
      const h = mk(ra, 'Hengst', 'H' + ra, 4 * 8); h.hb = { s: 'end', noten, gesamt: 7.8, lp: 7.6, tag: spiel.tag };
      const kd = n => Array.from({ length: n }, (_, i) => { const q = mk(ra, 'Stute', 'K' + i, 4 * 5); q.zb = { i: 0, gesamt: 7, tag: spiel.tag, praemie: 1 }; return q; });
      h.kinder = kd(9); const e9 = (hengstEhren(h).find(x => x.k === 'elite') || {}); const l9 = (hengstEhren(h).find(x => x.k === 'leist') || {});
      h.kinder = kd(12); const e12 = (hengstEhren(h).find(x => x.k === 'elite') || {});
      h.kinder = kd(25); const e25 = (hengstEhren(h).find(x => x.k === 'elite') || {});
      o['h_' + ra] = { n: hengstEhren(h).map(x => x.k), leist: !!l9.ok, e9: !!e9.ok, e12: !!e12.ok, e25: !!e25.ok };
    });
    ['scheckaraber', 'partbredde', 'partbred'].forEach(ra => {
      const s = mk(ra, 'Stute', 'S' + ra, 4 * 8); s.zb = { i: 0, gesamt: 7.2, tag: spiel.tag, slp: 6 };
      const kd = n => Array.from({ length: n }, (_, i) => { const q = mk(ra, 'Stute', 'T' + i, 4 * 5); q.zb = { i: 1, gesamt: 6.5, tag: spiel.tag }; return q; });
      s.kinder = kd(2); const a = (zbEhren(s).find(x => x.k === 'elite') || {}); s.kinder = kd(8); const c = (zbEhren(s).find(x => x.k === 'elite') || {});
      o['s_' + ra] = { n: zbEhren(s).map(x => x.k), e2: !!a.ok, e8: !!c.ok, name: c.n };
    });
    o.ver = [VEREDELUNG.partbred.includes('scheckaraber'), VEREDELUNG.partbred.includes('araber'), VEREDELUNG.partbredde.includes('scheckaraber')];
    o.weiss = [WEISS_RASSE.haflinger, WEISS_RASSE.edelhaflinger]; o.gestuet = GESTUET_NAMEN.partbred;
    o.info = [ZR_TEXT.zrHaf.includes('Sabino1'), ZR_TEXT.zrEdel.includes('Sabino1')]; o.text = rasseById('edelhaflinger').text.includes('1950');
    return o;
  });
  console.log(JSON.stringify(r));
  ['scheckaraber', 'partbredde'].forEach(ra => { const h = r['h_' + ra]; ok(ra + ': Hengst Titel Leistungs-/Elitehengst', h.n.includes('leist') && h.n.includes('elite'), JSON.stringify(h)); ok(ra + ': Elitehengst erst ab 10 Fohlen', !h.e9 && h.e12, ''); });
  ok('araber (Vollblut): Elitehengst erst ab 20 Fohlen', !r.h_araber.e12 && r.h_araber.e25, JSON.stringify(r.h_araber));
  ok('Partbred AT: nur Prämienhengst (ÖAZV, seit v1152)', r.h_partbred.n.join() === 'praem', JSON.stringify(r.h_partbred));
  ['scheckaraber', 'partbredde'].forEach(ra => { const s = r['s_' + ra]; ok(ra + ': Elitestute nur mit Punkteindex 100', s.n.includes('elite') && !s.e2 && s.e8, JSON.stringify(s)); });
  ok('Partbred AT: keine Stutentitel', r.s_partbred.n.length === 0, JSON.stringify(r.s_partbred));
  ok('Veredler partbred: ohne scheckaraber, mit araber; partbredde weiter mit', !r.ver[0] && r.ver[1] && r.ver[2], JSON.stringify(r.ver));
  ok('Haflinger-Weiß .85 und Info-Text SB1', r.weiss[0] === .85 && r.weiss[1] === .85 && r.info[0] && r.info[1], JSON.stringify(r.weiss));
  ok('Edelhaflinger-Rassentext ohne 1950er', !r.text, ''); ok('Gestütsname Partbred', r.gestuet === 'Gestüt Rhön', r.gestuet);
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(l => l.startsWith('✗')) ? 1 : 0);
})();
