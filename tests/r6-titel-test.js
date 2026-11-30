// R6 (29.11.2026): Hengsttitel und Leistungsprüfung für Kaltblut/Ponys (ZVO-Titel, Lewitzer-Verbandsprämie) und Traber/Barock (Barock-Pinto-Elite, Knabstrupper-Leistungshengst, Orlow-Prämienklassen, Traber-Prädikatshengst).
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/r6-titel-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/version.json/.test(m.text())) errs.push(m.text()); });
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const r = await pg.evaluate(() => {
    document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false;
    const mk = (rasse, g, n, alter) => { const p = neuesPferd({ rasse, geschlecht: g, alter, name: n }); p.anteile = { [rasse]: 100 }; p.werte = p.werte || erzeugeWerte(p); p.papiere = true; p.pflege = erzeugePflege(p); return p; };
    const H = p => Object.fromEntries(hengstEhren(p).map(x => [x.k, x.ok]));
    const N = { typ: 8, koerper: 8, korrekt: 8, schritt: 8, trab: 8, eindruck: 8 }, o = {};
    o.lp = Object.fromEntries(['haflinger', 'fjord', 'shetty', 'lewitzer', 'tinker', 'knabstrupper', 'barockpinto'].map(k => [k, HENGST[k].lp ? HENGST[k].lp.note : null]));
    const hf = mk('haflinger', 'Hengst', 'Hafl', 6); hf.hb = { s: 'end', gesamt: 7.6, noten: N, lp: 7.6, tag: spiel.tag }; o.hf = H(hf);
    const sh = mk('shetty', 'Hengst', 'Shet', 6); sh.hb = { s: 'end', gesamt: 7.2, noten: N, lp: 6.8, tag: spiel.tag }; o.sh = H(sh);
    const bp = mk('barockpinto', 'Hengst', 'Barock', 8); bp.hb = { s: 'end', gesamt: 8.2, noten: N, lp: 7, tag: spiel.tag }; o.bp = H(bp);
    const kn = mk('knabstrupper', 'Hengst', 'Knab', 6); kn.hb = { s: 'end', gesamt: 7.2, noten: N, lp: 7.6, tag: spiel.tag }; o.kn = H(kn);
    const ol = mk('orlow', 'Hengst', 'Orlow', 8); ol.hb = { s: 'end', gesamt: 7.2, noten: N, tag: spiel.tag }; o.ol = H(ol);
    const lw = mk('lewitzer', 'Hengst', 'Lew', 8); lw.hb = { s: 'end', gesamt: 7.2, noten: N, lp: 7, tag: spiel.tag }; o.lw = H(lw);
    const tr = mk('traber', 'Hengst', 'Trab', 8); o.trZul = !!hengstZulassung(tr); o.tr = H(tr);
    o.namen = ['praedt', 'elitebp', 'vpraeml'].every(x => !!HT.n[x] && !!HT.ico[x] && !!HT_FARBE[x] && !!HT.wert[x]);
    return o;
  });
  console.log(JSON.stringify(r));
  ok('HLP 6,5 bei Haflinger, Fjord, Shetland, Lewitzer, Tinker, Knabstrupper, Barock Pinto', Object.values(r.lp).every(x => x === 6.5), JSON.stringify(r.lp));
  ok('Haflinger Körnote 7,6 + HLP 7,6: Prämien- und Leistungshengst, kein Elite ohne Nachkommen', r.hf.praem && r.hf.leist && !r.hf.elite, JSON.stringify(r.hf));
  ok('Shetland Körnote 7,2: kein Prämienhengst', r.sh.praem === false && r.sh.leist === false, JSON.stringify(r.sh));
  ok('Barock Pinto: Elitehengst-Bedingung vorhanden, ohne Nachkommen nicht erfüllt', r.bp.elitebp === false, JSON.stringify(r.bp));
  ok('Knabstrupper HLP 7,6: Leistungshengst', r.kn.leist === true, JSON.stringify(r.kn));
  ok('Orlow: BZVKS-Titel vorhanden (ohne Platzierungen nicht erfüllt)', r.ol.leist === false && 'elite' in r.ol, JSON.stringify(r.ol));
  ok('Lewitzer: Verbandsprämienhengst-Bedingung vorhanden', r.lw.vpraeml === false && 'elite' in r.lw, JSON.stringify(r.lw));
  ok('Traber: Prädikatshengst-Bedingung, ohne Nachkommen nicht erfüllt', !r.trZul || r.tr.praedt === false, JSON.stringify([r.trZul, r.tr]));
  ok('Namen/Symbole/Faktoren der neuen Titel vorhanden', r.namen);
  ok('keine Seitenfehler', errs.length === 0, errs.slice(0, 5).join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'FEHLER' : 'alles ok'); await b.close();
})();
