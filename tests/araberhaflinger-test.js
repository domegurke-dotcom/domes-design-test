// 2.12.2026: Rasse Araber-Haflinger (Österreich) – Zuordnung der Fohlen, Farben ohne Schimmel/Scheckung, Zuchtbuch, Körung, Pferdebuch, Zeichnung.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/araberhaflinger-test.js   ·   MOTOR=1 prüft den Motor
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
    o.rasse = !!rasseById('araberhaflinger') && rasseName('araberhaflinger'); o.h = rasseById('araberhaflinger').h;
    const Z = x => rasseZuordnen(x);
    o.zu = [Z({ araberhaflinger: 50, araber: 50 }), Z({ araberhaflinger: 50, haflinger: 50 }), Z({ haflinger: 50, araber: 50 }), Z({ haflinger: 25, araber: 75 }), Z({ araberhaflinger: 100 }), Z({ haflinger: 100 }), Z({ araber: 100 })];
    const e = mk('araberhaflinger', 'Stute'); o.farbe = e.farbe; o.sm = smVon(e) || e.zielStockmass; o.zb = !!VERBAND.araberhaflinger && VERBAND.araberhaflinger.stufen.map(x => x.n).join('/'); o.koer = HENGST.araberhaflinger && [HENGST.araberhaflinger.note, HENGST.araberhaflinger.min, HENGST.araberhaflinger.lp.note].join('/');
    o.markt = []; o.gene = 0; o.sms = []; for (let i = 0; i < 300; i++) { const p = neuesPferd({ rasse: 'araberhaflinger', geschlecht: i % 2 ? 'Stute' : 'Hengst', alter: 5, name: 'M' + i, farbe: marktFarbe(rasseById('araberhaflinger'), Math.random) }); o.markt.push(p.farbe); const g = genVon(p); if (['To', 'Sb', 'Sw', 'Rn', 'Lp', 'W', 'G'].some(k => hat(g, k))) o.gene++; o.sms.push(smVon(p) || p.zielStockmass); }
    o.farbenOk = o.markt.every(f => ['hellfuchs', 'dunkelfuchs', 'fuchs', 'dfuchs', 'sandfuchs', 'brauner', 'dunkelbrauner', 'hellbrauner', 'schwarzbrauner', 'rappe'].includes(f));
    o.fuchsAnteil = o.markt.filter(f => /fuchs/.test(f)).length / o.markt.length;
    o.paarOk = paarungGrund({ rasse: 'araberhaflinger', farbe: 'fuchs' }, mk('haflinger', 'Stute'), mk('araber', 'Hengst', 'rappe'), false);
    o.paarQ = paarungGrund({ rasse: 'araberhaflinger', farbe: 'fuchs' }, mk('araberhaflinger', 'Stute'), mk('quarter', 'Hengst'), true);
    o.paarSchecke = paarungGrund({ rasse: 'araberhaflinger', farbe: 'to_fuchs' }, mk('araberhaflinger', 'Stute'), mk('araberhaflinger', 'Hengst'), false);
    o.erb = ['scid', 'ca', 'lfs', 'oaam', 'pssm', 'chf', 'ddb2'].map(k => ERBKRANK[k] && ERBKRANK[k].rassen.araberhaflinger);
    o.ver = ['ekzem', 'ems', 'hautkrebs', 'pfeifen', 'sarkoid', 'krypt', 'biss'].map(k => VERANLAGUNG[k] && VERANLAGUNG[k].rassen.araberhaflinger);
    o.vered = VEREDELUNG.araberhaflinger.join(',');
    try { const svg = zeichnePferd(e.rasse, fb(e), {}); o.svg = svg && svg.svg ? svg.svg.length : 0; } catch (x) { o.svg = 'Fehler ' + x.message; }
    spiel.boxen[0].pferd = e; spiel.boxen[0].tot = false; aktBox = 0; spiel.aktBox = 0; aktenModus = 'steckbrief'; aktenReiter = 'merkmale'; zeigeSchirm(null); zeigeStall(); zeigeAkte();
    o.buch = /Araber-Haflinger/.test(document.getElementById('info').textContent);
    return o;
  });
  console.log(JSON.stringify({ ...r, markt: undefined }));
  ok('Rasse vorhanden, 140–155 cm', r.rasse === 'Araber-Haflinger' && r.h[0] === 140 && r.h[1] === 155, r.rasse + ' ' + r.h);
  ok('Fohlen-Zuordnung (AH×Araber, AH×Haflinger, Haf×Araber 50 = Edelblut-Anhang, Haf×Araber 75, AH, Haf, Araber)', r.zu.join(',') === 'araberhaflinger,araberhaflinger,edelhaflinger,araberhaflinger,araberhaflinger,haflinger,araber', r.zu.join(','));
  ok('Marktpferde: nur Grundfarben, kein Schimmel/Schecke/Roan/Tiger/Weiß-Gen', r.farbenOk && r.gene === 0, [...new Set(r.markt)].join(',') + ' Gene ' + r.gene);
  ok('Fuchs überwiegt, aber auch Braune/Rappen (Schätzung ca. 70 %)', r.fuchsAnteil > 0.55 && r.fuchsAnteil < 0.85, r.fuchsAnteil);
  ok('Stockmaß im Bereich 138–157', r.sms.every(x => x >= 138 && x <= 157), Math.min(...r.sms) + '–' + Math.max(...r.sms));
  ok('Zuchtbuch Hauptstutbuch/Grundbuch + Körung 7,5/6/6,7', r.zb === 'Hauptstutbuch/Grundbuch' && r.koer === '7.5/6/6.7', r.zb + ' ' + r.koer);
  ok('Veredler Haflinger, Edelblut, Araber, Shagya', r.vered === 'haflinger,edelhaflinger,araber,shagya', r.vered);
  ok('Haflinger × Araber-Vater: Fuchs-Fohlen ok, Quarter nicht zugelassen, Schecke nicht eintragbar', r.paarOk === '' && /nicht zugelassen/.test(r.paarQ) && /Scheckung/.test(r.paarSchecke), r.paarOk + ' | ' + r.paarQ + ' | ' + r.paarSchecke);
  ok('Erbkrankheiten und Veranlagungen eingetragen', r.erb.every(x => x > 0) && r.ver.every(x => x > 0), r.erb + ' | ' + r.ver);
  ok('Zeichnung', typeof r.svg === 'number' && r.svg > 1000, r.svg);
  ok('Pferdebuch nennt die Rasse', r.buch);
  ok('keine Seitenfehler', errs.length === 0, errs.slice(0, 5).join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'FEHLER' : 'alles ok'); await b.close();
})();
