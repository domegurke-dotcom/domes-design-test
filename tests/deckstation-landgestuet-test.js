// BWH4 (23.12.2026): Deckstation heißt nach dem Landgestüt des Bundeslands, dessen Hengste stehen dort, Rabatt ab der 2. Stute / Staatsprämie, Natursprung nur bis Mitte Juli.
// Start: NODE_PATH=... node tests/deckstation-landgestuet-test.js [Bilderordner]   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path'); const B = process.argv[2];
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/ERR_FILE|net::|Fetch API/.test(m.text())) errs.push(m.text()); });
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + JSON.stringify(x)));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const r = await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; spiel.geld = 1e6; const o = {}, T = tpj();
    let t0 = spiel.tag; while (!(datum(t0).s === 0 && datum(t0).t === 2)) t0++; spiel.tag = t0; hofOrtSetzen('08', HOF_ORTE['08'][0][0]);
    const S = (n, i, rasse = 'sportpferd') => { const p = neuesPferd({ rasse, geschlecht: 'Stute', alter: 7, name: n, rein: true }); p.pflege = erzeugePflege(p); werteErgaenzen(p); p.geb = { s: 0, j: datum().j - 7 }; spiel.boxen[i].pferd = p; spiel.boxen[i].tot = false; delete spiel.boxen[i].fohlen; return p; };
    const a = S('Ada', 0), c = S('Cora', 1); o.name = dsInfo(); const L = deckhengste(a); o.lg = L.filter(h => h.gid === 'marbach').length; o.ohneSm = Object.keys(GESTUETE).flatMap(g => { const H = gHerde(g); return H.hengste.concat(H.stuten); }).filter(h => !h.stockmass).length; o.taxen = L.slice(0, 3).map(decktaxe); const h = L[0];
    o.vor = [dsNachlass(a, h), dsNachlass(c, h)]; const R = deckKern(a, h, 'natur'); o.nach = [dsNachlass(a, h), dsNachlass(c, h), decktaxe(h) - decktaxeS(c, h)]; o.rest = !!a.deckRest; a.zb = { staats: 1 }; o.st = dsNachlass(a, h);
    const m = deckKern(c, h, 'besamung'); o.c = [m.taxe, decktaxe(h)]; o.gedeckt = !!c.gedeckt || !!c.verletzt;
    hofOrtSetzen('01', HOF_ORTE['01'][0][0]); o.sh = dsInfo(); spiel.deckstation = {}; o.shL = deckhengste(a).filter(x => x.gid).length;
    hofOrtSetzen('05', HOF_ORTE['05'][0][0]); spiel.deckstation = {}; const k = S('Kalle', 2, 'rdk'), rk = deckhengste(k); o.rdk = [rk[0].gid, (() => { spiel.dsStuten = { j: datum().j, [rk[0].gid]: ['x'] }; return dsNachlass(k, rk[0]); })()];
    hofOrtSetzen('08', HOF_ORTE['08'][0][0]); spiel.deckstation = {};
    o.zeit = [0, 1, 2, 3, 4, 5, 6].filter(x => x < T).map(x => { const s = spiel.tag; spiel.tag = t0 - 1 + T + x; const v = dsNach(); spiel.tag = s; return v ? 1 : 0; });
    const f = S('Fee', 3); aktBox = 3; spiel.aktBox = 3; return o; });
  console.log(JSON.stringify(r));
  ok('Station in Baden-Württemberg nach Marbach benannt', /^Deckstation \S/.test(r.name.name) && /Marbach/.test(r.name.lg), r.name);
  ok('jedes Gestütspferd hat ein Stockmaß', r.ohneSm === 0, r.ohneSm);
  ok('Hengste des Landgestüts stehen dort, Taxe 535–950', r.lg === 3 && r.taxen.every(x => x >= 500 && x <= 950), [r.lg, r.taxen]);
  ok('erste Stute ohne, zweite mit 50 € Rabatt, erste bleibt ohne', r.vor[0] === 0 && r.vor[1] === 0 && r.nach[0] === 0 && r.nach[1] === 50 && r.nach[2] === 50, [r.vor, r.nach]);
  ok('Staatsprämienstute bekommt Rabatt, Rest erst bei Trächtigkeit', r.st === 50 && r.rest, [r.st, r.rest]);
  ok('Schleswig-Holstein: allgemeine Deckstation', r.sh.name === 'Deckstation' && !r.sh.lg && !r.shL, [r.sh, r.shL]);
  ok('Kaltblut in Nordrhein-Westfalen: Warendorf, 30 €', r.rdk[0] === 'warendorfkb' && r.rdk[1] === 30, r.rdk);
  ok('Natursprung bis Mitte Juli', r.zeit.join('') === '0000111', r.zeit);
  const bild = async (n) => { if (B) await pg.screenshot({ path: path.join(B, (process.env.MOTOR ? 'm-' : '') + n + '.png') }); };
  await pg.evaluate(() => { spiel.boxen[3].pferd.gedeckt = undefined; document.getElementById('dlg').hidden = true; aktBox = 3; spiel.aktBox = 3; aktenModus = 'steckbrief'; aktenReiter = 'genetik'; deckModus = true; zeigeSchirm(null); zeigeStall(); zeigeAkte(); }); await pg.waitForTimeout(500);
  const t1 = await pg.evaluate(() => document.body.innerText); ok('Überschrift in der Box', /Landgestüt Marbach/.test(t1) && /Decksaison März/.test(t1), t1.slice(0, 200)); await pg.evaluate(() => { const k = document.querySelector('.paar-liste'); if (k) k.scrollIntoView({ block: 'center' }); }); await bild('deck-1');
  await pg.evaluate(() => { spiel.tag += 7 + 3; spiel.deckstation = {}; zeigeAkte(); }); await pg.waitForTimeout(300);
  await pg.evaluate(() => { const h = window.__deckListe[0]; verpaaren(spiel.boxen[3].pferd, h); }); await pg.waitForTimeout(400);
  const t2 = await pg.evaluate(() => [document.getElementById('dlgInhalt').innerText, document.getElementById('dlgKnoepfe').innerText]); ok('Nachsaison: Hinweis, kein Natursprung-Knopf', /nur noch Besamung/.test(t2[0]) && !/Natursprung/.test(t2[1]) && /Besamung/.test(t2[1]), t2); await bild('deck-2');
  ok('keine Seitenfehler', !errs.length, errs.slice(0, 4)); console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'FEHLER' : 'alles ok'); await b.close();
})();
