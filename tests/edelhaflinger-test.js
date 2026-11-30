// Etappe R3 110 (29.11.2026): Edelbluthaflinger als eigene Rasse – Zuordnung der Fohlen, Zuchtbuch, Körung, Pferdebuch, Zeichnung.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/edelhaflinger-test.js   ·   MOTOR=1 prüft den Motor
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
    o.rasse = !!rasseById('edelhaflinger') && rasseName('edelhaflinger');
    o.zu = [rasseZuordnen({ haflinger: 50, edelhaflinger: 50 }), rasseZuordnen({ haflinger: 50, araber: 50 }), rasseZuordnen({ haflinger: 100 }), rasseZuordnen({ edelhaflinger: 75, araber: 25 }), rasseZuordnen({ haflinger: 99, araber: 1 })];
    const e = mk('edelhaflinger', 'Stute'); o.farbe = e.farbe; o.sm = smVon(e) || e.zielStockmass; o.zb = !!VERBAND.edelhaflinger && VERBAND.edelhaflinger.v; o.koer = HENGST.edelhaflinger && HENGST.edelhaflinger.lp.note;
    o.markt = []; for (let i = 0; i < 200; i++) { const p = neuesPferd({ rasse: 'edelhaflinger', geschlecht: 'Stute', alter: 5, name: 'M' + i }); o.markt.push(p.farbe); }
    o.fuchs = o.markt.every(f => /fuchs/.test(f));
    o.paarAr = paarungGrund({ rasse: 'edelhaflinger' }, mk('haflinger', 'Stute'), mk('araber', 'Hengst', 'rappe'), true);
    o.paarMutterAr = paarungGrund({ rasse: 'edelhaflinger' }, mk('araber', 'Stute', 'fuchs'), mk('haflinger', 'Hengst'), true);
    try { const svg = zeichnePferd(e.rasse, fb(e), {}); o.svg = svg && svg.svg ? svg.svg.length : 0; } catch (x) { o.svg = 'Fehler ' + x.message; }
    spiel.boxen[0].pferd = e; spiel.boxen[0].tot = false; aktBox = 0; spiel.aktBox = 0; aktenModus = 'steckbrief'; aktenReiter = 'merkmale'; zeigeSchirm(null); zeigeStall(); zeigeAkte();
    o.buch = /Edelbluthaflinger/.test(document.getElementById('info').textContent);
    return o;
  });
  console.log(JSON.stringify({ ...r, markt: undefined }));
  ok('Rasse vorhanden', r.rasse === 'Edelbluthaflinger', r.rasse);
  ok('Fohlen-Zuordnung (Haf×EH, Haf×ox F1, Haf, EH×ox, 1 % ox = Haflinger)', r.zu.join(',') === 'edelhaflinger,edelhaflinger,haflinger,edelhaflinger,haflinger', r.zu.join(','));
  ok('Marktpferde immer Fuchs', r.fuchs, [...new Set(r.markt)].join(','));
  ok('Zuchtbuch + Körung (HLP 6,5)', !!r.zb && r.koer === 6.5, r.zb + ' ' + r.koer);
  ok('Araber-Vater nur Fuchs, Mutter nie Araber', /Fuchs/.test(r.paarAr) && /Mütter/.test(r.paarMutterAr), r.paarAr + ' | ' + r.paarMutterAr);
  ok('Zeichnung', typeof r.svg === 'number' && r.svg > 1000, r.svg);
  ok('Pferdebuch nennt die Rasse', r.buch);
  ok('keine Seitenfehler', errs.length === 0, errs.slice(0, 5).join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'FEHLER' : 'alles ok'); await b.close();
})();
