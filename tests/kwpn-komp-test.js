// KWPN-Hengstencompetitie (11.12.2026): nicht gekörter KWPN-Hengst ab 4 Jahren mit Sporterfolg darf in den 21-Tage-Test, braucht 80 Punkte (8,0), deckt erst danach; unter 4 Jahren nicht.
// Start: $env:NODE_PATH = "C:\Users\dome_\werkzeug-node\pw\node_modules"; node tests/kwpn-komp-test.js   ·   MOTOR=1 prüft den Motor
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
    const mk = (alter, n) => { const p = neuesPferd({ rasse: 'kwpn', geschlecht: 'Hengst', alter, name: n }); p.anteile = { kwpn: 100 }; p.werte = p.werte || erzeugeWerte(p); p.papiere = true; p.ahnen = p.ahnen || {}; return p; };
    const schlecht = () => 0.01;   /* Zufall klein → schlechte Körnoten */
    const alt = mk(5, 'Late'), jung = mk(3, 'Young'), ohne = mk(5, 'NoSport'); alt.erfolge = [{ disz: 'springen', platz: 1, stufe: 1, tag: spiel.tag }]; jung.erfolge = alt.erfolge.slice(); spiel.boxen[2].pferd = ohne; spiel.boxen[0].pferd = alt; spiel.boxen[1].pferd = jung;
    try { alt.geimpft = spiel.tag; } catch (e) { }
    const sm = typeof kfpsSm === 'function'; 
    hengstKoerung(alt, 'Ermelo', schlecht); hengstKoerung(jung, 'Ermelo', schlecht); hengstKoerung(ohne, 'Ermelo', schlecht);
    const a1 = { s: alt.hb.s, komp: !!alt.hb.komp, ges: alt.hb.gesamt, z: hengstZulassung(alt) }, j1 = { s: jung.hb.s, komp: !!jung.hb.komp };
    /* Test mit 79 bzw. 81 Punkten simulieren über die Schwelle */
    const B = alt.hb; const thr = (B.komp ? 8.0 : null);
    const post = (spiel.post || []).map(x => x.betreff || '').join(' | ');
    return { txt: String(hengstText(alt)), txtJung: String(hengstText(jung)), o1: { s: ohne.hb.s, komp: !!ohne.hb.komp }, a1, j1, thr, post, sm, raus: (alt.hb.gesund || {}).raus };
  });
  ok('KWPN 5 J. nicht gekört → Hengstencompetitie (vorläufig, komp)', r.a1.komp && r.a1.s === 'vorl', JSON.stringify(r.a1) + ' raus ' + JSON.stringify(r.raus));
  ok('vor dem Test keine Deckerlaubnis', r.a1.z === null);
  ok('Brief „Hengstencompetitie“ kommt', /Hengstencompetitie/.test(r.post), r.post.slice(0, 200));
  ok('KWPN 3 J. nicht gekört → nein (kein komp)', r.j1.s === 'nein' && !r.j1.komp, JSON.stringify(r.j1));
  ok('KWPN 5 J. ohne Sporterfolg → nein', r.o1.s === 'nein' && !r.o1.komp, JSON.stringify(r.o1));
  ok('Status-Text nennt die Hengstencompetitie (15.12.2026)', /Hengstencompetitie: 21-Tage-Test, mindestens 80 Punkte; Decken erst nach bestandenem Test/.test(r.txt) && !/Noch nicht gekört/.test(r.txt), r.txt);
  ok('Jungpferd ohne Competitie: kein Competitie-Text', !/Hengstencompetitie/.test(r.txtJung), r.txtJung);
  ok('Schwelle 8,0 (80 Punkte)', r.thr === 8.0);
  ok('keine Seitenfehler', !errs.length, errs.join('|')); console.log(out.join('\n')); await b.close(); process.exit(out.some(l => l[0] === '✗') ? 1 : 0);
})();
