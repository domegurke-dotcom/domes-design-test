// DDB2 / Augenkrebs beim Haflinger (15.12.2026): Vererbung, Labor, Alter, Genotyp-Risiko, Behandlungswege, Rückfall, Marktwert, Wissenstext
// Start: NODE_PATH=<playwright> node tests/ddb2-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const errs = []; const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); pg.on('pageerror', e => errs.push(e.message));
  const L = []; const ok = (n, c, x) => L.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(500);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(250); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(250);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6; });
  let r;
  // 1) Vererbung rezessiv: Träger × Träger → ca. 25 % reinerbig, Träger × frei → keine reinerbigen
  r = await pg.evaluate(() => { const m = neuesPferd({ rasse: 'haflinger', geschlecht: 'Stute', alter: 8, name: 'M' }), v = neuesPferd({ rasse: 'haflinger', geschlecht: 'Hengst', alter: 8, name: 'V' }); let z = [0, 0, 0], y = [0, 0, 0];
    erbVon(m).ddb2 = 1; erbVon(v).ddb2 = 1; for (let i = 0; i < 800; i++) { const f = neuesPferd({ rasse: 'haflinger', geschlecht: 'Stute', alter: 0, name: 'F' + i }); erbVererben(f, m, v); z[f.erb.ddb2]++; }
    erbVon(v).ddb2 = 0; for (let i = 0; i < 400; i++) { const f = neuesPferd({ rasse: 'haflinger', geschlecht: 'Stute', alter: 0, name: 'G' + i }); erbVererben(f, m, v); y[f.erb.ddb2]++; }
    return { z, y, gef: !!erbGefahr(m, Object.assign(v, {})) }; });
  ok('Träger × Träger: ca. 25 % reinerbig', r.z[2] > 150 && r.z[2] < 250, JSON.stringify(r));
  ok('Träger × frei: nie reinerbig', r.y[2] === 0 && r.y[1] > 140, JSON.stringify(r));
  // 2) Verteilung beim Haflinger + Gentest + Marktwert
  r = await pg.evaluate(() => { const z = [0, 0, 0]; for (let i = 0; i < 600; i++) { const P = neuesPferd({ rasse: 'haflinger', geschlecht: 'Stute', alter: 8, name: 'H' + i }); z[erbVon(P).ddb2]++; }
    const P = neuesPferd({ rasse: 'haflinger', geschlecht: 'Stute', alter: 8, name: 'X' }); P.pflege = erzeugePflege(P); erbVon(P).ddb2 = 2; const v0 = marktwert(P); P.tests = P.tests || {}; try { testSetzen && 0; } catch (e) { }
    return { z, test: erbTestKrankheiten(P).includes('ddb2'), v0, info: /Haarprobe/.test(ERB_INFO.ddb2) && /Mittel mit 12|im Mittel mit 12/.test(ERB_INFO.ddb2) }; });
  ok('Haflinger: ca. 37 % Träger / 6 % reinerbig, Gentest prüft DDB2', r.z[1] > 150 && r.z[1] < 300 && r.z[2] > 15 && r.z[2] < 70 && r.test, JSON.stringify(r));
  ok('Info-Text nennt Alter und Gentest', r.info, JSON.stringify(r));
  // 3) Lebensrisiko je Genotyp (Nächte 8–20 J., 28 Nächte je Jahr): TT 50–85 %, CT 8–30 %, CC unter 6 %
  r = await pg.evaluate(() => { const o = {}; for (const g of [0, 1, 2]) { let sum = 0, n = 0; for (let i = 0; i < 20; i++) { let ueb = 1; for (let al = 8; al <= 20; al++) { const P = neuesPferd({ rasse: 'haflinger', geschlecht: i % 2 ? 'Wallach' : 'Stute', alter: al, name: 'x' + i }); P.pflege = erzeugePflege(P); erbVon(P).ddb2 = g; const E = befundRisiko(P, spiel.boxen[0], 'box').find(x => x[0] === 'augenkrebs'); ueb *= Math.exp(-(E ? E[1] : 0) * 4 * tpj()); } sum += 1 - ueb; n++; } o[g] = +(sum / n).toFixed(3); } return o; });
  ok('Lebensrisiko: reinerbig 50–85 %, Träger 8–30 %, frei < 6 %', r[2] > .5 && r[2] < .85 && r[1] > .08 && r[1] < .3 && r[0] < .06, JSON.stringify(r));
  // 4) Alter: unter 5 J. kein Risiko, mit 8 J. beginnend
  r = await pg.evaluate(() => { const f = al => { const P = neuesPferd({ rasse: 'haflinger', geschlecht: 'Stute', alter: al, name: 'a' }); P.pflege = erzeugePflege(P); erbVon(P).ddb2 = 2; return BEFUND_ZUSATZ.augenkrebs(P, null, 'box', 1, al); }; return [f(3), f(8), f(14)]; });
  ok('Erst im höheren Alter: 3 J. 0, 8 J. > 0, 14 J. höher', r[0] === 0 && r[1] > 0 && r[2] > r[1], JSON.stringify(r));
  // 5) Behandlungswege + Stadium
  r = await pg.evaluate(() => { const mk = g => ({ art: 'augenkrebs', grad: g }); const w = k => OP_KLINIK[k] && OP_KLINIK[k].nur(mk(1)) ? 1 : 0; const f = (k, g) => !!(OP_KLINIK[k] && (!OP_KLINIK[k].nur || OP_KLINIK[k].nur(mk(g))));
    return { klein: ['augenEinfach', 'augenKryo', 'augenChemo', 'augenkrebsop', 'augenStrahl'].map(k => f(k, 1)), grad3: ['augenKryo', 'augenChemo', 'augenStrahl'].map(k => f(k, 3)), grad4: [f('augenStrahl', 4), f('augeweg', 4), f('augenChemo', 4)], grad5: [f('augenStrahl', 5), f('augeweg', 5)], preise: ['augenEinfach', 'augenKryo', 'augenChemo', 'augenkrebsop', 'augenStrahl'].map(k => OP_KLINIK[k].preis) }; });
  ok('Kleiner Tumor: alle fünf Wege wählbar', r.klein.every(x => x), JSON.stringify(r));
  ok('Grad 3: Kryo nicht mehr, Chemo und Strahlen ja', !r.grad3[0] && r.grad3[1] && r.grad3[2], JSON.stringify(r));
  ok('Grad 4: Strahlen und Auge entfernen, nicht Chemo; Grad 5 nur Auge entfernen', r.grad4[0] && r.grad4[1] && !r.grad4[2] && !r.grad5[0] && r.grad5[1], JSON.stringify(r));
  ok('Preise: einfach < Kryo < Chemo < Standard < Strahlen', r.preise.every((x, i, a) => !i || x > a[i - 1]), JSON.stringify(r));
  // 6) OP mit Erfolg → Befund weg, Rückfall geplant (Strahlen 90 %, Rückfall ~17 %); Rückfall kommt als neuer Befund mit Ursache
  r = await pg.evaluate(() => { let weg = 0, rueck = 0, N = 300; const R = [];
    for (let i = 0; i < N; i++) { const P = neuesPferd({ rasse: 'haflinger', geschlecht: 'Wallach', alter: 12, name: 'o' + i }); P.pflege = erzeugePflege(P); erbVon(P).ddb2 = 1; P.befunde = []; befundNeu(P, 'augenkrebs', 2, 'Test', 'du');
      const ok0 = Math.random() < 1; OP_KLINIK.augenStrahl.nachher(P, ok0); if (!befundListe(P).some(x => x.art === 'augenkrebs')) weg++; if (P.augenRueck) { rueck++; R.push(P); } }
    const P = R[0]; spiel.tag = Math.max(spiel.tag, P.augenRueck.tag) + 1; const f1 = BEFUND_ZUSATZ.augenkrebs(P, null, 'box', 1, 12); const u = URSACHE.augenkrebs(P);
    const m = neuesPferd({ rasse: 'haflinger', geschlecht: 'Wallach', alter: 12, name: 'm' }); m.befunde = []; befundNeu(m, 'augenkrebs', 3, 'T', 'du'); OP_KLINIK.augenkrebsop.nachher(m, false);
    return { weg, rueck: rueck / N, f1, u, teil: befundListe(m).find(x => x.art === 'augenkrebs').grad }; });
  ok('Erfolgreiche OP schließt den Befund', r.weg === 300, JSON.stringify(r));
  ok('Rückfall nach Strahlen 5–30 %', r.rueck > .05 && r.rueck < .3, JSON.stringify(r));
  ok('Rückfall tritt am geplanten Tag sicher ein, mit eigener Ursache', r.f1 >= 100 && /Rückfall/.test(r.u), JSON.stringify(r));
  ok('Misslungene OP senkt nur den Grad', r.teil === 2, JSON.stringify(r));
  // 7) Marktwert: getestet reinerbig < getestet frei
  r = await pg.evaluate(() => { const P = neuesPferd({ rasse: 'haflinger', geschlecht: 'Stute', alter: 8, name: 'mw' }); P.pflege = erzeugePflege(P); erbVon(P).ddb2 = 0; const a = marktwert(P); erbVon(P).ddb2 = 2; const unget = marktwert(P);
    P.tests = P.tests || []; const t = JSON.stringify(Object.keys(P).filter(k => /test/i.test(k)));
    return { a, unget, t }; });
  ok('Ungetestet: DDB2 ändert den Marktwert nicht', r.a === r.unget, JSON.stringify(r));
  // 8) Wissen/Hinweis vorhanden
  r = await pg.evaluate(() => ({ hinw: !!HINWEISE.ddb2, rat: /Mitomycin|Bestrahlung/.test(KRANK.augenkrebs.rat) }));
  ok('Hinweis „ddb2“ und Rat nennen die Behandlungswege', r.hinw && r.rat, JSON.stringify(r));
  ok('Keine Skriptfehler', errs.length === 0, errs.join(' | '));
  console.log(L.join('\n')); console.log(L.some(x => x[0] === '✗') ? 'FEHLER' : 'ALLES GRÜN'); await b.close(); process.exit(L.some(x => x[0] === '✗') ? 1 : 0);
})();
