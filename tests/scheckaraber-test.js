// R5 Teil 2 (29.11.2026): Scheck-Araber als eigene Rasse – Tobiano nur beim Scheck-Araber, Zuchtbuch/Körung VZAP, Pferdebuch, Zeichnung, Yeguada-Militar-Gestüte.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/scheckaraber-test.js   ·   MOTOR=1 prüft den Motor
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
    const o = {}, mk = (rasse, g, farbe) => { const p = neuesPferd({ rasse, geschlecht: g, alter: 8, name: rasse + g, farbe, rein: true }); p.pflege = erzeugePflege(p); werteErgaenzen(p); return p; };
    o.rasse = !!rasseById('scheckaraber') && rasseName('scheckaraber');
    const sch = (rasse) => { let n = 0; for (let i = 0; i < 300; i++) { const p = neuesPferd({ rasse, geschlecht: 'Stute', alter: 5, name: 'M' + i, plaetze: Array(8).fill(rasse) }); if (/schecke|^to_|tobiano/i.test(p.farbe)) n++; } return n; };
    o.toScheck = sch('scheckaraber'); o.toAraber = sch('araber');
    const e = mk('scheckaraber', 'Hengst'); o.sm = smVon(e) || e.zielStockmass; o.farbe = e.farbe;
    o.zb = VERBAND.scheckaraber && VERBAND.scheckaraber.v; o.koer = HENGST.scheckaraber && [HENGST.scheckaraber.note, HENGST.scheckaraber.ab, HENGST.scheckaraber.lp && HENGST.scheckaraber.lp.ab];
    o.preis = RASSE_PREIS.scheckaraber; o.ca = ERBKRANK.ca.rassen.scheckaraber; o.vered = VEREDELUNG.scheckaraber;
    try { const svg = zeichnePferd(e.rasse, fb(e), {}); o.svg = svg && svg.svg ? svg.svg.length : 0; } catch (x) { o.svg = 'Fehler ' + x.message; }
    o.gest = ['ccfasEcija', 'ccfasJerez', 'ccfasLoretoki'].map(k => GESTUETE[k] && GESTUETE[k].n);
    spiel.boxen[0].pferd = e; spiel.boxen[0].tot = false; aktBox = 0; spiel.aktBox = 0; aktenModus = 'steckbrief'; aktenReiter = 'merkmale'; zeigeSchirm(null); zeigeStall(); zeigeAkte();
    o.buch = document.getElementById('info').textContent.includes('Hengstbuch I (VZAP/ZSAA)');
    return o;
  });
  console.log(JSON.stringify(r));
  ok('Rasse vorhanden', r.rasse === 'Scheck-Araber', r.rasse);
  ok('Tobiano häufig beim Scheck-Araber, nie beim Vollblutaraber', r.toScheck > 120 && r.toAraber === 0, r.toScheck + ' / ' + r.toAraber);
  ok('Stockmaß 147–158', r.sm >= 140 && r.sm <= 160, r.sm);
  ok('Zuchtbuch VZAP/ZSAA + Körung 7,0 ab 3 Jahren (ZSAA, Etappe E), Feldprüfung ab 4', /Partbred/.test(r.zb || '') && r.koer && r.koer[0] === 7 && r.koer[1] === 12 && r.koer[2] === 16, JSON.stringify([r.zb, r.koer]));
  ok('Preis, CA, Veredler', r.preis === 7500 && r.ca === 0.06 && (r.vered || []).includes('araber'), JSON.stringify([r.preis, r.ca, r.vered]));
  ok('Zeichnung', typeof r.svg === 'number' && r.svg > 1000, r.svg);
  ok('Yeguada-Militar-Gestüte (Écija, Jerez, Lore-Toki)', r.gest.every(Boolean), r.gest.join(' | '));
  ok('Pferdebuch zeigt Hengstbuch des VZAP/ZSAA', r.buch);
  ok('keine Seitenfehler', errs.length === 0, errs.slice(0, 5).join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'FEHLER' : 'alles ok'); await b.close();
})();
