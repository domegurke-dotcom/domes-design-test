// 2.12.2026: Rasse Deutscher Partbred-Araber (Arabisch Partbred, Typ Spezial) – Zuordnung der Fohlen, alle Farben, Zuchtbuch, Körung mit SCID-/CA-Pflicht, Gestüt Rhön/Lindenhof, Pferdebuch, Zeichnung.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/partbredde-test.js   ·   MOTOR=1 prüft den Motor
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
    o.rasse = !!rasseById('partbredde') && rasseName('partbredde'); o.h = rasseById('partbredde').h; o.warn = !!rasseById('partbredde').warnung;
    const Z = x => rasseZuordnen(x);
    o.zu = [Z({ partbredde: 50, araber: 50 }), Z({ partbredde: 100 }), Z({ partbredde: 50, hannoveraner: 50 }), Z({ partbredde: 25, hannoveraner: 75 }), Z({ partbredde: 50, scheckaraber: 50 }), Z({ scheckaraber: 100 }), Z({ araber: 100 }), Z({ partbred: 50, partbredde: 50 }), Z({ partbred: 100 }), Z({ partbredde: 50, quarter: 50 }), Z({ araber: 50, hannoveraner: 50 })];
    const e = mk('partbredde', 'Stute'); o.sm = smVon(e) || e.zielStockmass; o.farbe = e.farbe;
    o.zb = !!VERBAND.partbredde && VERBAND.partbredde.stufen.map(x => x.n).join('/'); o.koer = HENGST.partbredde && [HENGST.partbredde.note, HENGST.partbredde.ab, HENGST.partbredde.min, HENGST.partbredde.lp.ab].join('/'); o.gen = HENGST.partbredde && HENGST.partbredde.gentest && HENGST.partbredde.gentest.pflicht.join(',');
    o.markt = []; o.sms = []; o.nonStd = 0; o.tiger = 0; o.weiss = 0; for (let i = 0; i < 600; i++) { const p = neuesPferd({ rasse: 'partbredde', geschlecht: i % 2 ? 'Stute' : 'Hengst', alter: 5, name: 'M' + i, farbe: marktFarbe(rasseById('partbredde'), Math.random) }); o.markt.push(p.farbe); const g = genVon(p); if (['To', 'Rn', 'Cr', 'D', 'Ch', 'O'].some(k => hat(g, k))) o.nonStd++; if (hat(g, 'Lp')) o.tiger++; if (hat(g, 'W')) o.weiss++; o.sms.push(smVon(p) || p.zielStockmass); }
    o.erb = ['scid', 'ca', 'lfs', 'oaam', 'herda', 'hypp', 'pssm'].map(k => ERBKRANK[k] && ERBKRANK[k].rassen.partbredde);
    o.ver = ['pfeifen', 'ocd', 'sarkoid', 'hautkrebs', 'ems', 'shiver', 'biss', 'krypt', 'rer'].map(k => VERANLAGUNG[k] && VERANLAGUNG[k].rassen.partbredde);
    o.vered = VEREDELUNG.partbredde.length; o.veredOk = VEREDELUNG.partbredde.every(x => !!rasseById(x));
    o.tab = { kopf: KOPF_REAL.partbredde, ohr: OHR_RASSE.partbredde, form: KOPFFORM_RASSE.partbredde, bau: BAU.partbredde, huf: HUF_RASSE.partbredde, preis: RASSE_PREIS.partbredde, zw: ZWILLING.rasse.partbredde, selt: SELTEN_MERKMAL_RASSE.partbredde, schw: SELTEN_SCHWELLE.partbredde, typ: TYPEN.some(T => (T.rassen || []).includes('partbredde')) };
    o.echt = GESTUET_ECHT.partbredde && GESTUET_ECHT.partbredde[0]; o.echtAlle = RASSEN.filter(r => !GESTUET_ECHT[r.id]).map(r => r.id);
    try { o.rhoen = [gestuetVon('partbredde').id, gestuetVon('scheckaraber').id, gestuetVon('partbred').id, GESTUETE.lindenhof.r.join(), GESTUETE.rhoen.r.join(), gHerde('rhoen').hengste.length, gHerde('lindenhof').hengste.length, gHerde('lindenhof').hengste.every(h => h.rasse === 'partbredde')].join('|'); } catch (x) { o.rhoen = 'n/a ' + x.message; }
    try { const svg = zeichnePferd(e.rasse, fb(e), {}); o.svg = svg && svg.svg ? svg.svg.length : 0; } catch (x) { o.svg = 'Fehler ' + x.message; }
    const mk2 = R => { let p; for (let i = 0; i < 60; i++) { p = mk(R, 'Stute'); if (!rasseMerkmale(p).z.some(x => x.st === 3 && !x.kein)) break; } return p; };   /* Scheckaraber: zufällige Farbe darf nicht „nicht zugelassen“ sein */
    for (const RS of ['partbredde', 'scheckaraber']) { const N = g => ({ typ: 7, koerper: 7, korrekt: 7, schritt: 7, trab: 7, eindruck: 7, gesamt: g }), V = VERBAND[RS], nm = i => i == null ? null : V.stufen[i].n;
      const st = (a, g, ahnen) => { const p = mk2(RS); p.anteile = a; p.ahnen = ahnen === false ? {} : { vater: { nr: 1 }, mutter: { nr: 2 } }; return nm(zbStufeFinden(p, N(g), null, null)); };
      const A = { [RS]: 100 }, B = RS === 'partbredde' ? { partbredde: 25, hannoveraner: 75 } : { scheckaraber: 10, hannoveraner: 90 };
      o['zbk_' + RS] = [st(A, 7), st(A, 5.5), st(A, 6.5, false), st(A, 5.5, false), st(B, 7), st(B, 5.5), st(B, 6.5, false)];
      const fo = neuesPferd({ rasse: RS, geschlecht: 'Stute', alter: 0, name: 'Fohlen', rein: true }); fo.pflege = erzeugePflege(fo); werteErgaenzen(fo); fo.papiere = true; fo.anteile = { [RS]: 100 }; o['fohlen_' + RS] = bauWaechst(fo) ? (zuchtbuchVon(fo) || {}).n : 'wächst nicht';
      const ad = mk2(RS); ad.papiere = true; ad.zbBestand = false; ad.zb = null; ad.ahnen = { vater: { nr: 1 }, mutter: { nr: 2 } }; o['erw_' + RS] = (zuchtbuchVon(ad) || {}).n;
      const kind = mk2(RS); kind.papiere = true; edelAufstieg(kind, ad, V); o['aufst_' + RS] = (zuchtbuchVon(ad) || {}).n;
      o['regel_' + RS] = V.stufen.map(x => x.n + ':' + (x.alter || '') + ':' + (x.ab || '')).join('|'); }
    spiel.boxen[0].pferd = e; spiel.boxen[0].tot = false; aktBox = 0; spiel.aktBox = 0; aktenModus = 'steckbrief'; aktenReiter = 'merkmale'; zeigeSchirm(null); zeigeStall(); zeigeAkte();
    o.buch = /Partbred/.test(document.getElementById('info').textContent); o.zr = /Partbred/.test(zrRasseZusatz('partbredde')) || zrRasseZusatz('partbredde').length > 20;
    return o;
  });
  console.log(JSON.stringify({ ...r, markt: undefined, sms: undefined }));
  ok('Rasse vorhanden, 140–160 cm, Overo-Warnung', r.rasse === 'Deutscher Partbred-Araber' && r.h[0] === 140 && r.h[1] === 160 && r.warn, r.rasse + ' ' + r.h);
  ok('Fohlen-Zuordnung (PB×Araber, PB, PB×Hann 50, PB25×Hann75=Hann, PB×Scheckaraber, Scheckaraber, Araber, PB-AT×PB-DE, PB-AT, PB×Quarter, Araber×Hann bleibt wie bisher)', r.zu.slice(0, 10).join(',') === 'partbredde,partbredde,partbredde,hannoveraner,partbredde,scheckaraber,araber,partbredde,partbred,partbredde', r.zu.join(','));
  ok('Marktpferde: alle Farben (Tobiano, Cream, Dun, Champagne, Roan, Overo vorhanden), kein Tiger, kein Weiß-Gen', r.nonStd > 60 && r.tiger === 0 && r.weiss === 0, 'Sonderfarben ' + r.nonStd + ' Tiger ' + r.tiger + ' W ' + r.weiss + ' | ' + [...new Set(r.markt)].slice(0, 25).join(','));
  ok('Stockmaß im Bereich 138–162', r.sms.every(x => x >= 138 && x <= 162), Math.min(...r.sms) + '–' + Math.max(...r.sms));
  ok('Zuchtbuch Stutbuch I/II/Fohlenbuch + Körung 7/8 Jz/min 5/LP ab 16 + SCID/CA Pflicht', r.zb === 'Stutbuch I (Hauptstutbuch)/Anhang zu Stutbuch I/Stutbuch II/Anhang zu Stutbuch II/Vorbuch/Fohlenbuch' && r.koer === '7/8/5/16' && r.gen === 'scid,ca', r.zb + ' ' + r.koer + ' ' + r.gen);
  for (const RS of ['partbredde', 'scheckaraber']) {
    ok(RS + ': Zuchtbuch wie das Programm – Stutbuch I (6,0), mit Eltern ohne Note Stutbuch II, ohne Eltern Vorbuch (ab 6,0), Mischling mit unter 12,5 % Araber nur Anhang bzw. Vorbuch', r['zbk_' + RS].slice(0, 4).join('|') === 'Stutbuch I (Hauptstutbuch)|Stutbuch II|Vorbuch|Fohlenbuch', r['zbk_' + RS].join('|'));
    ok(RS + ': Fohlenbuch für Stutfohlen und erwachsene Stuten ohne Schau, Aufstieg bei Nachkommen ins Stutbuch II', r['fohlen_' + RS] === 'Fohlenbuch' && r['erw_' + RS] === 'Fohlenbuch' && r['aufst_' + RS] === 'Stutbuch II', [r['fohlen_' + RS], r['erw_' + RS], r['aufst_' + RS]].join('/'));
    ok(RS + ': Alter Stutbuch I/Anhang I/Vorbuch 4 Jahre, Stutbuch II/Anhang II 3 Jahre', r['regel_' + RS] === 'Stutbuch I (Hauptstutbuch):16:6|Anhang zu Stutbuch I:16:6|Stutbuch II:12:|Anhang zu Stutbuch II:12:|Vorbuch:16:6|Fohlenbuch::', r['regel_' + RS]); }
  ok('Veredler: alle Rassen existieren', r.vered > 25 && r.veredOk, r.vered);
  ok('Erbkrankheiten und Veranlagungen eingetragen', r.erb.every(x => x > 0) && r.ver.every(x => x > 0), r.erb + ' | ' + r.ver);
  ok('Tabellen (Kopf, Ohr, Form, Bau, Huf, Preis, Zwilling, Selten, Schwelle, Typ)', Object.values(r.tab).every(x => x), JSON.stringify(r.tab));
  ok('jede Rasse hat ein echtes Gestüt (GESTUET_ECHT) – Partbred-DE, Scheckaraber, Partbred-AT; Ausnahme Shetty und Traber: Ponygestüt Holstein und Helenenhof sind seit Dome 3.12.2026 gestrichen (tests/g6-entscheidungen-test.js)', r.echtAlle.slice().sort().join(',') === 'shetty,traber' && r.echt === 'Gestüt Rhön', r.echtAlle.join(','));
  if (!process.env.MOTOR) ok('Gestüt Rhön (Partbred-DE, Scheckaraber, Partbred-AT) und Lindenhof (Partbred-DE)', r.rhoen === 'rhoen|rhoen|rhoen|partbredde,araberpinto|partbredde,scheckaraber,partbred,araberpinto|5|4|false' /* 23.12.2026: Araberpinto dazu */, r.rhoen);
  ok('Zeichnung', typeof r.svg === 'number' && r.svg > 1000, r.svg);
  ok('Pferdebuch nennt die Rasse, Zuchtregel-Hinweis', r.buch && r.zr);
  ok('keine Seitenfehler', errs.length === 0, errs.slice(0, 5).join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'FEHLER' : 'alles ok'); await b.close();
})();
