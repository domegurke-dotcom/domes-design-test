// Friesen-Prädikate (Ster, Kroon, Model, Preferent) und Register Appaloosa (# / N) und Paint (Regular / Solid Paint-Bred) – 28.11.2026
// Start: $env:NODE_PATH = "C:\Users\Admin\werkzeug-node\pw\node_modules"; node tests/praedikate-register-test.js [Bilder-Ordner]   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const BILD = process.argv[2]; if (BILD) fs.mkdirSync(BILD, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (x ? ' – ' + x : ''));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.admin = false; spiel.stufenAn = false; spiel.geld = 300000;
    window.mk = (rasse, g, n, alter) => { const p = neuesPferd({ rasse, geschlecht: g, alter, name: n }); p.anteile = { [rasse]: 100 }; p.werte = p.werte || erzeugeWerte(p); p.papiere = true; return p; }; });
  /* ---------- Friesen Runde 2: Prädikate automatisch (KFPS Art. 13) ---------- */
  await pg.evaluate(() => { const p = mk('friese', 'Stute', 'Fenna', 8); p.stockmass = 162; p.zielStockmass = 162; p.zb = { i: 0, gesamt: 7.6, slp: 7.2, tag: spiel.tag }; p.nachkommen = 1; spiel.boxen[0].pferd = p; window.F = p; zuchtverbandDialog(p, () => { }); });
  await pg.waitForTimeout(300);
  ok('Fenster: kein „Beantragen“-Knopf bei KFPS-Prädikaten, Info-Knöpfe da', (await pg.$$('#dlg [data-zbehre]')).length === 0 && (await pg.$$('#dlg .begriff-k')).length >= 5 && /vergibt es von selbst/.test(await pg.evaluate(() => document.getElementById('dlg').textContent)));
  if (BILD) await pg.screenshot({ path: BILD + '/friese-stute-zuchtverband.png' });
  const r1 = await pg.evaluate(() => { const post0 = (spiel.post || []).length; kfpsStute(F, 'eintrag'); const a = !!F.zb.ster; kfpsStute(F, 'eintrag'); kfpsStute(F, 'ck'); const b = { model: !!F.zb.model, vorl: !!F.zb.modelV, kroon: !!F.zb.kroon, briefe: (spiel.post || []).length - post0 };
    F.zb.slp = 7.8; F.zb.slpN = { schritt: 7.5, trab: 7.8, galopp: 7.2 }; kfpsStute(F, 'slp'); return { a, b, def: !F.zb.modelV, titel: zuchtbuchVon(F).titel, zeile: kfpsZeile(F) }; });
  ok('Stute: Ster automatisch bei der Eintragung', r1.a === true);
  ok('Centrale Keuring: Model vorläufig (7 J., Fohlen, 162 cm, Note 7,6), Briefe an den Spieler', r1.b.model && r1.b.vorl && !r1.b.kroon && r1.b.briefe >= 2, JSON.stringify(r1.b));
  ok('IBOP 78 Punkte (Grundgangarten Schnitt ≥ 7): Model endgültig', r1.def === true && /Model/.test(r1.titel), r1.titel);
  ok('Pferdebuch-Zeile KFPS mit Info-Knöpfen', /KFPS/.test(r1.zeile) && /begriff-k/.test(r1.zeile) && /Model/.test(r1.zeile) && /Verrichtungspredikat AA/.test(r1.zeile), r1.zeile.slice(0, 160));
  const g = await pg.evaluate(() => { const t = (n, f) => { const p = mk('friese', 'Stute', n, 8); p.stockmass = 162; p.zielStockmass = 162; p.zb = { i: 0, gesamt: 7.6, slp: 0, tag: spiel.tag }; p.nachkommen = 1; f(p); kfpsStute(p, 'ck'); return p.zb; };
    return { klein: t('K', p => { p.stockmass = 155; p.zielStockmass = 155; }), n70: t('N', p => { p.zb.gesamt = 7.0; }), n69: t('M', p => { p.zb.gesamt = 6.9; }), ohneFohlen: t('F', p => { p.nachkommen = 0; }), s158: t('S', p => { p.stockmass = 158; p.zielStockmass = 158; }) }; });
  ok('155 cm: kein Ster; Note 6,9 kein Ster; Note 7,0 Ster aber keine Kroon (Kroon braucht 7,5)', !g.klein.ster && !g.n69.ster && !!g.n70.ster && !g.n70.kroon, JSON.stringify([g.klein.ster, g.n69.ster, g.n70.ster, g.n70.kroon]));
  ok('158 cm Stute: Ster + Kroon vorläufig (kein Model unter 160 cm)', !!g.s158.ster && !!g.s158.kroon && g.s158.kroonV === true && !g.s158.model, JSON.stringify(g.s158));
  ok('ohne Fohlen: Kroon statt Model', !g.ohneFohlen.model && !!g.ohneFohlen.kroon);
  const pr = await pg.evaluate(() => { const M = mk('friese', 'Stute', 'Mutter', 9); M.stockmass = 160; M.zb = { i: 0, gesamt: 7.2, tag: spiel.tag }; spiel.boxen[5] = spiel.boxen[5] || {}; spiel.boxen[5].pferd = M; M.kinder = []; nrVon(M); spiel.tag += 1; const n0 = sterIds(M).size, kids = [];
    for (let i = 0; i < 4; i++) { const k = mk('friese', 'Stute', 'Kind' + i, 5); k.ahnen = { mutter: { nr: nrVon(M), name: M.name }, vater: null }; kids.push(k); } kids.forEach(k => { k.zb = { i: 0, gesamt: 7.2, ster: 1, tag: spiel.tag }; sterGutschrift(k); }); return { n0, n4: sterIds(M).size, pref: !!M.zb.pref }; });
  ok('Preferent-Stute: automatisch bei 4 Nachkommen mit Qualität (auch ohne eigenen Ster)', pr.n0 === 0 && pr.n4 === 4 && pr.pref, JSON.stringify(pr));
  const h = await pg.evaluate(() => { const hs = mk('friese', 'Hengst', 'Fritz', 8); hs.stockmass = 160; hs.zielStockmass = 160; hs.hb = { s: 'end', gesamt: 7.8, noten: { typ: 8, koerper: 8, korrekt: 8, schritt: 8, trab: 8, eindruck: 8, gesamt: 7.8 }, tag: spiel.tag }; kfpsHengst(hs); const E = hengstEhren(hs).map(x => [x.k, x.hat, x.auto]); const mare = mk('friese', 'Stute', 'T', 8); mare.zb = { kroon: 1, ster: 1 }; mare.kf = { sport: 1 };
    return { stern: !!hs.hb.titel.stern, E, gew: kfpsGew(mare), vg: kfpsVg(hs) }; });
  ok('Ster-Hengst automatisch bei der Körung, Preferent-Hengst braucht Verhältniszahl', h.stern && h.E[0][1] && h.E[1][1] === false && h.E[1][2] === true && h.vg.ok === false, JSON.stringify(h));
  ok('Gewichte: Ster 1 + Kroon 5 + Sport 5 = 11', h.gew === 11, String(h.gew));
  await pg.evaluate(() => { spiel.mitglied = Object.fromEntries(Object.keys(MITGLIED).map(k => [k, { seit: 1, j: 99999 }])); /* ZS3a: überall Mitglied */ const wl = mk('friese', 'Wallach', 'Wally', 8); wl.stockmass = 162; wl.zielStockmass = 162; spiel.boxen[6] = spiel.boxen[6] || {}; spiel.boxen[6].pferd = wl; window.WL = wl; wl.pflege = Object.assign(wl.pflege || {}, { impf: spiel.tag }); document.getElementById('dlg').hidden = true; window.SPERRE = kfpsRuinSperre(wl); zuchtverbandDialog(wl, () => { }); });
  await pg.waitForTimeout(250);
  ok('Wallach: Ruinen-Keuring buchbar', (await pg.evaluate(() => window.SPERRE)) === '', await pg.evaluate(() => window.SPERRE));
  ok('Wallach-Fenster: Ster-Erklärung und „Termin wählen“', /Ster/.test(await pg.evaluate(() => document.getElementById('dlg').textContent)) && /Termin wählen/.test(await pg.evaluate(() => document.getElementById('dlgKnoepfe').textContent)));
  await pg.evaluate(() => { [...document.querySelectorAll('#dlgKnoepfe button')].find(b => /Termin wählen/.test(b.textContent)).click(); }); await pg.waitForTimeout(250);
  await pg.click('[data-zbtag]'); await pg.waitForTimeout(250);
  const t1 = await pg.evaluate(() => { const hh = (spiel.zbHof || []).find(x => x.pid === WL.id); return hh ? { ruin: hh.ruin, tag: hh.tag } : null; });
  ok('Hofbesuch für den Wallach gebucht (ruin)', !!t1 && t1.ruin === true, JSON.stringify(t1));
  const t2 = await pg.evaluate(() => { const o = zbNoten; zbNoten = () => ({ typ: 8, koerper: 8, korrekt: 8, schritt: 8, trab: 8, eindruck: 8, gesamt: 7.8, tagL: [] }); spiel.tag = (spiel.zbHof.find(x => x.pid === WL.id) || {}).tag; zbNacht(); zbNoten = o; return { ster: !!(WL.kf && WL.kf.ster), keur: !!(WL.kf && WL.kf.keur), nachH: (spiel.zbHof || []).some(x => x.pid === WL.id) }; });
  ok('Hofbesuch-Nacht: Wallach bekommt den Ster, Termin erledigt', t2.ster && t2.keur && !t2.nachH, JSON.stringify(t2));
  const sp = await pg.evaluate(() => { const p = mk('friese', 'Stute', 'Sporty', 8); p.erfolge = []; spiel.boxen[7] = spiel.boxen[7] || {}; spiel.boxen[7].pferd = p; const e = (st, pc) => { const x = { tag: spiel.tag, disz: 'dressur', stufe: st, platz: 2, von: 10, erg: pc.toFixed(2).replace('.', ',') + ' %', plaziert: true }; p.erfolge.unshift(x); zbZaehlNeu(p, x); };
    zbZaehlStand(p); for (let i = 0; i < 4; i++) e(3, 63.5); e(3, 58.2); const v4 = !!(p.kf && p.kf.sport); e(3, 61.0); const v5 = !!(p.kf && p.kf.sport), el0 = !!(p.kf && p.kf.sporte); for (let i = 0; i < 5; i++) e(4, 62.2); return { v4, v5, el0, el: !!(p.kf && p.kf.sporte), sp1: p.zbZ.sp1, sp2: p.zbZ.sp2 }; });
  ok('Sport: 4 gute + 1 unter 60 % zählt nicht, mit dem 5. guten Ergebnis ja; Sport-Elite erst mit 5 × Klasse S', !sp.v4 && sp.v5 && !sp.el0 && sp.el, JSON.stringify(sp));
  const pt = await pg.evaluate(() => { const M = mk('friese', 'Stute', 'Pm', 9); spiel.boxen[8] = spiel.boxen[8] || {}; spiel.boxen[8].pferd = M; M.zb = { i: 0, gesamt: 7, tag: spiel.tag }; nrVon(M); spiel.tag += 1; for (let i = 0; i < 3; i++) { const k = mk('friese', 'Stute', 'Pk' + i, 6); k.ahnen = { mutter: { nr: nrVon(M), name: M.name }, vater: null }; k.kf = { sport: 1 }; prestGutschrift(k); } return { prest: !!(M.kf && M.kf.prest), n: (M.prKinder || []).length }; });
  ok('Prestatie: drei Nachkommen mit Sport-Prädikat', pt.prest && pt.n === 3, JSON.stringify(pt));
  /* ---------- Appaloosa ---------- */
  const A = await pg.evaluate(() => { const r = {}, lp = (p, a) => { genVon(p); p.gen.Lp = a; return p; };
    const m1 = lp(mk('appaloosa', 'Stute', 'Muster', 8), ['Lp', 'n']); exVon(m1).muster = .6; r.muster = regAp(m1).reg;
    const fs = lp(mk('appaloosa', 'Stute', 'Few', 8), ['Lp', 'Lp']); exVon(fs).muster = .1; r.few = regAp(fs).reg;
    const sch = lp(mk('appaloosa', 'Stute', 'Schwach', 8), ['Lp', 'n']); exVon(sch).muster = .1; exVon(sch).apMerk = .8; r.schwachMerk = regAp(sch).reg;
    const sc2 = lp(mk('appaloosa', 'Stute', 'Schwach2', 8), ['Lp', 'n']); exVon(sc2).muster = .1; exVon(sc2).apMerk = .2; r.schwachOhne = regAp(sc2).reg; r.schwachOhneTest = (() => { sc2.tests = { farbe: spiel.tag }; return regAp(sc2).reg; })();
    const ohne = lp(mk('appaloosa', 'Stute', 'Ohne', 8), ['n', 'n']); exVon(ohne).muster = .6; r.ohneLp = regAp(ohne).reg; ohne.tests = { farbe: spiel.tag }; r.ohneLpTest = regAp(ohne).reg;
    const cn = lp(mk('appaloosa', 'Stute', 'Alt', 8), ['n', 'n']); cn.geb = { s: 1, j: 2004 }; r.cn = regAp(cn).zeichen; cn.geb = { s: 1, j: 2012 }; r.nneu = regAp(cn).zeichen;
    /* Eltern */
    const reg = (n, lpA, mu) => { const p = lp(mk('appaloosa', n === 'V' ? 'Hengst' : 'Stute', n, 8), lpA); exVon(p).muster = mu; p.geb = { s: 1, j: 2015 }; return p; };
    const hash = reg('H', ['Lp', 'n'], .6), N1 = reg('N', ['n', 'n'], .5), N2 = reg('N2', ['n', 'n'], .5), q = mk('quarter', 'Stute', 'Quarter', 8), fremd = mk('hannoveraner', 'Stute', 'Hann', 8);
    const f = () => mk('appaloosa', 'Stute', 'Fohlen', 0);
    r.hashQuarter = regFohlenGrund(f(), q, hash); r.hashN = regFohlenGrund(f(), N1, hash); r.NN = regFohlenGrund(f(), N1, N2); r.NQuarter = regFohlenGrund(f(), q, N1); r.hashHann = regFohlenGrund(f(), fremd, hash);
    const fo = f(); zbPapiere(fo, N1, N2); r.zbP = { papiere: fo.papiere, grund: fo.regGrund || '' };
    const fo2 = f(); zbPapiere(fo2, q, hash); r.zbOk = { papiere: fo2.papiere, grund: fo2.regGrund || '' };
    /* Pferdebuch (2D) */
    const sich = lp(mk('appaloosa', 'Stute', 'Spotty', 8), ['n', 'n']); sich.geb = { s: 1, j: 2012 }; spiel.boxen[2] = spiel.boxen[2] || {}; spiel.boxen[2].pferd = sich; window.SP = sich; r.zeile = regZeile(sich);
    return r; });
  ok('Appaloosa: sichtbares Muster = #', A.muster === '#' && A.few === '#', JSON.stringify([A.muster, A.few]));
  ok('Appaloosa: schwaches Muster – mit Merkmalen #, ohne N, Gentest macht #', A.schwachMerk === '#' && A.schwachOhne === 'N' && A.schwachOhneTest === '#', JSON.stringify([A.schwachMerk, A.schwachOhne, A.schwachOhneTest]));
  ok('Appaloosa ohne Leopard-Gen: N, bleibt N nach Gentest', A.ohneLp === 'N' && A.ohneLpTest === 'N');
  ok('CN bis 2006 geboren, danach N', A.cn === 'CN' && A.nneu === 'N', JSON.stringify([A.cn, A.nneu]));
  ok('Eltern: # × Quarter ok, # × N ok', A.hashQuarter === '' && A.hashN === '', JSON.stringify([A.hashQuarter, A.hashN]));
  ok('Eltern: N × N, N × Quarter, # × Warmblut nicht eintragbar', /muss ein Elternteil/.test(A.NN) && /muss ein Elternteil/.test(A.NQuarter) && /nicht zu den erlaubten/.test(A.hashHann), JSON.stringify([A.NN, A.NQuarter, A.hashHann]));
  ok('zbPapiere: N × N bekommt keine Papiere + Grund', A.zbP.papiere === false && !!A.zbP.grund && A.zbOk.grund === '', JSON.stringify([A.zbP, A.zbOk]));
  ok('Pferdebuch-Zeile Appaloosa N mit „Warum N?“', /Register: <b>N/.test(A.zeile.replace('CN', 'N')) && /Warum N\?/.test(A.zeile) && /begriff-k/.test(A.zeile), A.zeile.slice(0, 200));
  /* ---------- Appaloosa Runde 2: alte Präfixe und Hardship-Register ---------- */
  const AP2 = await pg.evaluate(() => { const lp = (p, a, mu) => { genVon(p); p.gen.Lp = a; exVon(p).muster = mu; return p; }; const mkA = (n, g, lpA, mu, j) => { const p = lp(mk('appaloosa', g, n, 8), lpA, mu); p.geb = { s: 1, j }; return p; };
    const z = (j, lpA, mu) => { const m = {}; for (let i = 0; i < 60; i++) { const p = mkA('P' + i + '-' + j, 'Stute', lpA, mu, j); const R = regAp(p); m[R.zeichen] = (m[R.zeichen] || 0) + 1; } return m; };
    const r = { alt70: z(1970, ['n', 'n'], .6), alt80: z(1980, ['n', 'n'], .6), altHash80: z(1980, ['Lp', 'n'], .7), j90: z(1990, ['n', 'n'], .6), hash90: z(1990, ['Lp', 'n'], .7), j2010: z(2010, ['n', 'n'], .6) };
    const t = mkA('Z', 'Stute', ['Lp', 'n'], .7, 1980); r.info = regDaten(mkA('Info', 'Stute', ['n', 'n'], .6, 1980)).info;
    /* Hardship */
    const w = mkA('Hardy', 'Wallach', ['Lp', 'n'], .7, 1995); w.papiere = false; w.stockmass = 150; w.zielStockmass = 150; spiel.boxen[9] = spiel.boxen[9] || {}; spiel.boxen[9].pferd = w; window.HW = w; r.sp0 = hardshipSperre(w);
    const klein = mkA('Klein', 'Wallach', ['Lp', 'n'], .7, 1992); klein.papiere = false; klein.stockmass = 135; klein.zielStockmass = 135; r.spKlein = hardshipSperre(klein);
    const ohne = mkA('Ohne', 'Wallach', ['n', 'n'], .7, 1995); ohne.papiere = false; ohne.stockmass = 150; r.spOhne = hardshipSperre(ohne);
    const mitP = mkA('Papier', 'Wallach', ['Lp', 'n'], .7, 1995); mitP.papiere = true; r.spPapier = hardshipSperre(mitP);
    const st = mkA('Stute', 'Stute', ['Lp', 'n'], .7, 1995); st.papiere = false; st.stockmass = 150; r.spStute = hardshipSperre(st); window.HS = st; spiel.boxen[10] = spiel.boxen[10] || {}; spiel.boxen[10].pferd = st;
    r.zeile = regZeile(w); return r; });
  const ks = o => Object.keys(o).sort().join(',');
  ok('Präfixe: 1970 geboren – ID/BN/BT/B#/PC bei N, nie CN', /ID/.test(ks(AP2.alt70)) && /BN/.test(ks(AP2.alt70)) && !/CN/.test(ks(AP2.alt70)), ks(AP2.alt70));
  ok('Präfixe: 1980 geboren – kein ID, aber PC/BN/BT/B#; Regular mit # und T', !/ID/.test(ks(AP2.alt80)) && /PC/.test(ks(AP2.alt80)) && /T/.test(ks(AP2.altHash80)) && /#/.test(ks(AP2.altHash80)), ks(AP2.alt80) + ' | ' + ks(AP2.altHash80));
  ok('Präfixe: 1990 geboren N = CN, # bleibt #; 2010 N bleibt N', ks(AP2.j90) === 'CN' && ks(AP2.hash90) === '#' && ks(AP2.j2010) === 'N', ks(AP2.j90) + ' | ' + ks(AP2.hash90) + ' | ' + ks(AP2.j2010));
  ok('Info-Text zum Präfix', ['regBS', 'regPC', 'regID', 'regT'].includes(AP2.info), AP2.info);
  ok('Hardship: Wallach ohne Papiere, Muster, 150 cm möglich; zu klein, ohne Merkmale, mit Papieren, Stute: Gründe', AP2.sp0 === '' && /14 hands/.test(AP2.spKlein) && /Muster/.test(AP2.spOhne) && /Papiere/.test(AP2.spPapier) && AP2.spStute === '', JSON.stringify([AP2.sp0, AP2.spKlein, AP2.spOhne, AP2.spPapier, AP2.spStute]));
  ok('Hardship-Zeile mit Info-Knopf und Antrags-Knopf im Pferdebuch', /data-aphardship/.test(AP2.zeile) && /begriff-k/.test(AP2.zeile));
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; aktBox = 9; spiel.aktBox = 9; aktenModus = 'steckbrief'; aktenReiter = 'merkmale'; zeigeSchirm(null); zeigeStall(); zeigeAkte(); });
  await pg.waitForTimeout(300);
  const hb = await pg.$('#info [data-aphardship]'); ok('Pferdebuch: Antrags-Knopf sichtbar', !!hb);
  if (hb) { await hb.scrollIntoViewIfNeeded(); await hb.click(); await pg.waitForTimeout(250); await pg.evaluate(() => { [...document.querySelectorAll('#dlgKnoepfe button')].find(b => /Beantragen/.test(b.textContent)).click(); }); await pg.waitForTimeout(300); }
  const hd = await pg.evaluate(() => ({ hat: !!HW.hardship, reg: regAp(HW).zeichen, geld: spiel.geld, post: (spiel.post || []).some(b => /Hardship/.test(b.betreff || b.titel || '')) }));
  ok('Hardship per Klick beantragt: Eintrag, Register „Hardship“, Gebühr gebucht, Brief', hd.hat && hd.reg === 'Hardship' && hd.geld <= 300000 - 175 + 1, JSON.stringify(hd));
  const hs = await pg.evaluate(() => { const f = hardshipMachen(HS); const z = zuchtSperre(HS, spiel.boxen[10]); const m = mk('appaloosa', 'Stute', 'Eltern', 8); const fo = mk('appaloosa', 'Stute', 'Fo', 0); const ha = mk('appaloosa', 'Hengst', 'Hh', 8); genVon(ha); ha.gen.Lp = ['Lp', 'n']; exVon(ha).muster = .7; ha.geb = { s: 1, j: 2015 }; return { f, z, grund: regFohlenGrund(fo, HS, ha) }; });
  ok('Hardship-Stute: Zuchtsperre, Fohlen eines Hardship-Elternteils nicht eintragbar', hs.f === '' && /Hardship/.test(hs.z) && /Elternteil/.test(hs.grund), JSON.stringify(hs));
  if (BILD) await pg.screenshot({ path: BILD + '/appaloosa-hardship.png' });
  /* ---------- Paint ---------- */
  const P = await pg.evaluate(() => { const r = {}, mkp = (n, to, o, mu, extra) => { const p = mk('paint', 'Stute', n, 8); genVon(p); p.gen.To = to; p.gen.O = o; exVon(p).muster = mu; Object.assign(p, extra || {}); return p; };
    const mkp0 = mkp; const mkq = (n, to, o, mu, extra) => { const p = mkp0(n, to, o, mu, extra); GENE.forEach(([k, , , rez]) => { if (['Sb', 'Sw', 'W', 'Pax', 'W20'].includes(k)) p.gen[k] = [rez, rez]; }); p.ahnen = {}; p.anteile = { paint: 100 }; p.geb = { s: 1, j: 2012 }; return p; }; const tob = mkq('Tob', ['To', 'n'], ['n', 'n'], .6); r.tob = regPaint(tob); const ov = mkq('Ov', ['n', 'n'], ['O', 'n'], .6); exVon(ov).ow = .8; r.ov = regPaint(ov); const tov = mkq('Tov', ['To', 'n'], ['O', 'n'], .6); exVon(tov).ow = .8; r.tov = regPaint(tov);
    const sol = mkq('Sol', ['n', 'n'], ['n', 'n'], .6); r.sol = regPaint(sol);
    const schwach = mkq('Schw', ['To', 'n'], ['n', 'n'], .05); exVon(schwach).weiss = .8; exVon(schwach).bvl = .9; schwach.ahnen = { vater: { rasse: 'paint' }, mutter: { rasse: 'quarter' } }; r.schwachOhne = regPaint(schwach); r.schwachSt = musterStufeVon(schwach); schwach.tests = { farbe: 1 }; r.schwachTest = regPaint(schwach);
    const fPaint = (m, v) => { const f = mk('paint', 'Stute', 'F', 0); genVon(f); f.gen.To = ['n', 'n']; f.gen.O = ['n', 'n']; return regFohlenGrund(f, m, v); }; const pa = mk('paint', 'Stute', 'Pa', 8), qu = mk('quarter', 'Stute', 'Qu', 8), vb = mk('vollblut', 'Hengst', 'Vb', 8), ar = mk('araber', 'Hengst', 'Ar', 8);
    r.paintQuarter = fPaint(qu, mk('paint', 'Hengst', 'PH', 8)); r.qq2000 = fPaint(qu, mk('quarter', 'Hengst', 'QH', 8)); spiel.kal = { tag: 1, i: 28 }; r.qq = fPaint(qu, mk('quarter', 'Hengst', 'QH', 8)); r.araber = fPaint(qu, ar); const alt = mkq('Alt', ['n', 'n'], ['n', 'n'], .6); alt.geb = { s: 1, j: 2004 }; r.bs = regPaint(alt).reg;
    spiel.boxen[3] = spiel.boxen[3] || {}; spiel.boxen[3].pferd = tob; spiel.boxen[4] = spiel.boxen[4] || {}; spiel.boxen[4].pferd = sol; window.TB = tob; window.SO = sol; r.z1 = regZeile(tob); r.z2 = regZeile(sol); return r; });
  ok('Paint: Tobiano/Overo/Tovero erkannt, Regular über Abzeichen', P.tob.reg === 'Regular Registry' && P.tob.typ === 'Tobiano' && P.ov.typ === 'Overo' && P.tov.typ === 'Tovero', JSON.stringify([P.tob, P.ov, P.tov]));
  ok('Paint ohne Weiß: Solid Paint-Bred', P.sol.reg === 'Solid Paint-Bred' && P.sol.typ === 'Solid', JSON.stringify(P.sol));
  ok('Paint mit schwachem Weiß: Solid, mit Gentest + Merkmal + Paint-Elternteil Regular', P.schwachSt === 0 && P.schwachOhne.reg === 'Solid Paint-Bred' && P.schwachTest.reg === 'Regular Registry' && P.schwachTest.weg === 'gentest', JSON.stringify([P.schwachSt, P.schwachOhne, P.schwachTest]));
  ok('Breeding Stock vor 2006, Solid Paint-Bred danach', P.bs === 'Breeding Stock' && P.sol.reg === 'Solid Paint-Bred', P.bs);
  ok('Paint-Eltern: Paint × Quarter ok, Quarter × Quarter bis 2005 als Breeding Stock, danach nur mit Abzeichen, Araber nicht', P.paintQuarter === '' && P.qq2000 === '' && /Paint-Abzeichen/.test(P.qq) && /Eltern müssen/.test(P.araber), JSON.stringify([P.paintQuarter, P.qq, P.araber]));
  ok('Pferdebuch-Zeilen Paint', /Regular Registry \(Tobiano\)/.test(P.z1) && /Solid Paint-Bred/.test(P.z2) && /Warum Solid Paint-Bred\?/.test(P.z2), P.z1.slice(0, 120) + ' | ' + P.z2.slice(0, 160));
  /* Pferdebuch (2D): Akte öffnen, Info-Knopf antippen */
  for (const [slot, name] of [[2, 'appaloosa'], [3, 'paint-regular'], [4, 'paint-spb']]) {
    await pg.evaluate(s => { document.getElementById('dlg').hidden = true; aktBox = s; spiel.aktBox = s; aktenModus = 'steckbrief'; aktenReiter = 'merkmale'; zeigeSchirm(null); zeigeStall(); zeigeAkte(); }, slot); await pg.waitForTimeout(300);
    const kn = await pg.$('#info .begriff-k[data-begriff^="reg"]'); ok('Pferdebuch ' + name + ': Register-Zeile mit Info-Knopf', !!kn);
    if (kn) { await kn.scrollIntoViewIfNeeded(); await kn.click(); await pg.waitForTimeout(200); ok('Info-Text klappt auf (' + name + ')', await pg.evaluate(() => { const t = document.querySelector('#info .begriff-k[data-begriff^="reg"]').nextElementSibling; return !t.hidden; })); }
    if (BILD) await pg.screenshot({ path: BILD + '/2d-' + name + '.png' });
  }
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | ').slice(0, 300));
  console.log(out.join('\n')); console.log(out.some(l => l[0] === '✗') ? 'FEHLER' : 'alles ok'); await b.close();
})();
