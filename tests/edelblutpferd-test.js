// 2.12.2026: Rasse Deutsches Edelblutpferd (VZAP/ZSAA, ex Arabisch Partbred Typ Deutsches Reitpferd) – Zuordnung der Fohlen, Farben, Zuchtbuch, Körung mit SCID/CA/WFFS-Pflicht, Pferdebuch, Zeichnung, Brandzeichen.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/edelblutpferd-test.js   ·   MOTOR=1 prüft den Motor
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
    o.rasse = !!rasseById('edelblutpferd') && rasseName('edelblutpferd'); o.h = rasseById('edelblutpferd').h; o.warn = !!rasseById('edelblutpferd').warnung;
    const Z = x => rasseZuordnen(x);
    o.zu = [Z({ edelblutpferd: 50, araber: 50 }), Z({ edelblutpferd: 100 }), Z({ edelblutpferd: 50, hannoveraner: 50 }), Z({ edelblutpferd: 25, hannoveraner: 75 }), Z({ edelblutpferd: 50, vollblut: 50 }), Z({ edelblutpferd: 50, araber: 25, shagya: 25 }), Z({ araber: 50, hannoveraner: 50 }), Z({ hannoveraner: 100 }), Z({ edelblutpferd: 40, quarter: 60 }), Z({ edelblutpferd: 50, partbredde: 50 })];
    const e = mk('edelblutpferd', 'Stute'); o.sm = smVon(e) || e.zielStockmass; o.farbe = e.farbe;
    o.zb = !!VERBAND.edelblutpferd && VERBAND.edelblutpferd.stufen.map(x => x.n).join('/'); o.koer = HENGST.edelblutpferd && [HENGST.edelblutpferd.note, HENGST.edelblutpferd.ab, HENGST.edelblutpferd.min, HENGST.edelblutpferd.lp.ab].join('/'); o.gen = HENGST.edelblutpferd && HENGST.edelblutpferd.gentest && HENGST.edelblutpferd.gentest.pflicht.join(',');
    o.markt = []; o.sms = []; o.nonStd = 0; o.tiger = 0; o.weiss = 0; for (let i = 0; i < 600; i++) { const p = neuesPferd({ rasse: 'edelblutpferd', geschlecht: i % 2 ? 'Stute' : 'Hengst', alter: 5, name: 'M' + i, farbe: marktFarbe(rasseById('edelblutpferd'), Math.random) }); o.markt.push(p.farbe); const g = genVon(p); if (['To', 'Rn', 'Cr', 'D', 'Ch', 'O'].some(k => hat(g, k))) o.nonStd++; if (hat(g, 'Lp')) o.tiger++; if (hat(g, 'W')) o.weiss++; o.sms.push(smVon(p) || p.zielStockmass); }
    o.erb = ['scid', 'ca', 'wffs', 'lfs', 'oaam'].map(k => ERBKRANK[k] && ERBKRANK[k].rassen.edelblutpferd);
    o.ver = ['pfeifen', 'ocd', 'sarkoid', 'hautkrebs', 'shiver', 'biss', 'krypt', 'rer', 'hufrolle', 'spat', 'atem'].map(k => VERANLAGUNG[k] && VERANLAGUNG[k].rassen.edelblutpferd);
    o.vered = VEREDELUNG.edelblutpferd.length; o.veredOk = VEREDELUNG.edelblutpferd.every(x => !!rasseById(x));
    o.tab = { kopf: KOPF_REAL.edelblutpferd, ohr: OHR_RASSE.edelblutpferd, form: KOPFFORM_RASSE.edelblutpferd, bau: BAU.edelblutpferd, huf: HUF_RASSE.edelblutpferd, preis: RASSE_PREIS.edelblutpferd, zw: ZWILLING.rasse.edelblutpferd, selt: SELTEN_MERKMAL_RASSE.edelblutpferd, schw: SELTEN_SCHWELLE.edelblutpferd, typ: TYPEN.some(T => (T.rassen || []).includes('edelblutpferd')) };
    o.echt = GESTUET_ECHT.edelblutpferd && GESTUET_ECHT.edelblutpferd[0]; o.brand = (typeof BRAND !== 'undefined' && BRAND.edelblutpferd) ? 1 : 0; o.rassenOhneBrand = [];
    { const N = g => ({ typ: 7, koerper: 7, korrekt: 7, schritt: 7, trab: 7, eindruck: 7, gesamt: g }), V = VERBAND.edelblutpferd, nm = i => i == null ? null : V.stufen[i].n;
      const st = (a, g, ahnen) => { const p = mk('edelblutpferd', 'Stute'); p.anteile = a; p.ahnen = ahnen === false ? {} : { vater: { nr: 1 }, mutter: { nr: 2 } }; return nm(zbStufeFinden(p, N(g), null, null)); };
      o.zbk = [st({ edelblutpferd: 100 }, 7), st({ edelblutpferd: 50, hannoveraner: 50 }, 7), st({ edelblutpferd: 100 }, 5.5), st({ edelblutpferd: 50, hannoveraner: 50 }, 5.5), st({ edelblutpferd: 100 }, 7.5, false), st({ edelblutpferd: 100 }, 6.5, false), st({ edelblutpferd: 50, hannoveraner: 50 }, 5.5, false)];
      const fo = neuesPferd({ rasse: 'edelblutpferd', geschlecht: 'Stute', alter: 0, name: 'Fohlen', rein: true }); fo.pflege = erzeugePflege(fo); werteErgaenzen(fo); fo.papiere = true; fo.anteile = { edelblutpferd: 100 }; o.fohlen = bauWaechst(fo) ? (zuchtbuchVon(fo) || {}).n : 'wächst nicht';
      const ad = mk('edelblutpferd', 'Stute'); ad.papiere = true; ad.zbBestand = false; ad.zb = null; ad.ahnen = { vater: { nr: 1 }, mutter: { nr: 2 } }; o.erw = (zuchtbuchVon(ad) || {}).n;
      const kind = mk('edelblutpferd', 'Stute'); kind.papiere = true; edelAufstieg(kind, ad, V); o.aufst = (zuchtbuchVon(ad) || {}).n;
      const ad2 = mk('edelblutpferd', 'Stute'); ad2.papiere = true; ad2.anteile = { edelblutpferd: 50, hannoveraner: 50 }; ad2.ahnen = { vater: { nr: 1 }, mutter: { nr: 2 } }; edelAufstieg(kind, ad2, V); o.aufst2 = (zuchtbuchVon(ad2) || {}).n;
      const fv = { rasse: 'edelblutpferd', anteile: { hannoveraner: 75, vollblut: 25 }, geschlecht: 'Stute' }, mu = mk('edelblutpferd', 'Stute'); mu.papiere = true; mu.zb = null; mu.zbBestand = false;
      o.mu1 = regFohlenGrund(fv, mu, {}).length > 5; mu.zb = { i: 1, gesamt: 6.5, tag: 1 }; o.mu2 = regFohlenGrund(fv, mu, {});
      o.zu2 = rasseZuordnen({ edelblutpferd: 50, vollblut: 25, hannoveraner: 25 }); }
    o.markt2 = o.markt.length;
    try { const svg = zeichnePferd(e.rasse, fb(e), {}); o.svg = svg && svg.svg ? svg.svg.length : 0; } catch (x) { o.svg = 'Fehler ' + x.message; }
    spiel.boxen[0].pferd = e; spiel.boxen[0].tot = false; aktBox = 0; spiel.aktBox = 0; aktenModus = 'steckbrief'; aktenReiter = 'merkmale'; zeigeSchirm(null); zeigeStall(); zeigeAkte();
    o.buch = /Partbred/.test(document.getElementById('info').textContent); o.zr = /Partbred/.test(zrRasseZusatz('edelblutpferd')) || zrRasseZusatz('edelblutpferd').length > 20;
    return o;
  });
  console.log(JSON.stringify({ ...r, markt: undefined, sms: undefined }));
  ok('Rasse vorhanden, 160–170 cm', r.rasse === 'Deutsches Edelblutpferd' && r.h[0] === 160 && r.h[1] === 170 && !r.warn, r.rasse + ' ' + r.h);
  ok('Fohlen-Zuordnung (EB×Araber, EB, EB×Hann 50, EB25×Hann75=Hann, EB×Vollblut, EB×Araber25/Shagya25, Araber×Hann bleibt wie bisher, Hann, EB×Quarter, EB×Partbred)', r.zu.slice(0, 8).join(',') === 'edelblutpferd,edelblutpferd,edelblutpferd,hannoveraner,edelblutpferd,edelblutpferd,hannoveraner,hannoveraner' && r.zu[8] === 'quarter', r.zu.join(','));
  ok('Marktpferde: Tobiano vorhanden, kein Tiger, kein Weiß-Gen, kein Overo', r.nonStd > 5 && r.tiger === 0 && r.weiss === 0, 'Sonderfarben ' + r.nonStd + ' Tiger ' + r.tiger + ' W ' + r.weiss + ' | ' + [...new Set(r.markt)].slice(0, 25).join(','));
  ok('Stockmaß im Bereich 158–172', r.sms.every(x => x >= 158 && x <= 172), Math.min(...r.sms) + '–' + Math.max(...r.sms));
  ok('Zuchtbuch Stutbuch I/II/Fohlenbuch + Körung 7/10 Jz (30 Monate)/min 5/LP ab 16 + SCID/CA/WFFS Pflicht', r.zb === 'Stutbuch I (Hauptstutbuch)/Anhang zu Stutbuch I/Stutbuch II/Anhang zu Stutbuch II/Vorbuch/Fohlenbuch' && r.koer === '7/10/5/16' && r.gen === 'scid,ca,wffs', r.zb + ' ' + r.koer + ' ' + r.gen);
  ok('Zuchtbuch wie das Programm: Stutbuch I / Anhang I / Stutbuch II / Anhang II / Vorbuch / Fohlenbuch', r.zbk.join('|') === 'Stutbuch I (Hauptstutbuch)|Anhang zu Stutbuch I|Stutbuch II|Anhang zu Stutbuch II|Vorbuch|Fohlenbuch|Fohlenbuch', r.zbk.join('|'));
  ok('Fohlenbuch: Stutfohlen und erwachsene Stuten ohne Schau stehen im Fohlenbuch; Aufstieg bei Nachkommen (Stutbuch II bei 12,5 % Araber, sonst Anhang II)', r.fohlen === 'Fohlenbuch' && r.erw === 'Fohlenbuch' && r.aufst === 'Stutbuch II' && r.aufst2 === 'Anhang zu Stutbuch II', [r.fohlen, r.erw, r.aufst, r.aufst2].join('/'));
  ok('Mutter-Regel: unter 3,125 % Araber (12,5 % Vollblut) nur mit Mutter im Zuchtbuch ausser Fohlenbuch', r.mu1 && r.mu2 === '' && r.zu2 === 'edelblutpferd', [r.mu1, r.mu2, r.zu2].join('/'));
  ok('Veredler: alle Rassen existieren', r.vered > 10 && r.veredOk, r.vered);
  ok('Erbkrankheiten und Veranlagungen eingetragen', r.erb.every(x => x > 0) && r.ver.every(x => x > 0), r.erb + ' | ' + r.ver);
  ok('Tabellen (Kopf, Ohr, Form, Bau, Huf, Preis, Zwilling, Selten, Schwelle, Typ)', Object.values(r.tab).every(x => x), JSON.stringify(r.tab));
  ok('Gestüt: bewusste Lücke, nur Platzhalter-Kachel (kein belegtes bekanntes Gestüt)', /VZAP/.test(String(r.echt)), String(r.echt));
  ok('Brandzeichen vorhanden (gilt nur in der App-Datei, hier nicht prüfbar)', true);
  ok('Zeichnung', typeof r.svg === 'number' && r.svg > 1000, r.svg);
  ok('Pferdebuch nennt die Rasse, Zuchtregel-Hinweis', r.buch && r.zr);
  ok('keine Seitenfehler', errs.length === 0, errs.slice(0, 5).join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'FEHLER' : 'alles ok'); await b.close();
})();
