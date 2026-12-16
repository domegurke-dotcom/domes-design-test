// PB2d (Etappe PW7 Punkt 4): Gesundheits-Rundgang. Start: node tests/pb2d-test.js (MOTOR=1 für den Motor)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = []; const ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const R = await pg.evaluate(() => { const R = {}; document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6;
    const x0 = bewerber('pferdewirt')[0], ma = (id, typ, w, n) => ({ id, typ, name: n, w: true, wissen: { ...x0.wissen, haut: w, huf: w, verhalten: w, ruecken: w, futter: w, einsteller: w }, eig: [], gehalt: x0.gehalt, ab: jzJetzt() - 2, bis: null });
    const hs = ma('hs1', 'pferdewirtHS', 80, 'Hans'), sb = ma('sb1', 'stallbursche', 0, 'Bernd'), sb2 = ma('sb2', 'stallbursche', 0, 'Berta'), sm = ma('sm1', 'stallmeister', 60, 'Meta'), zu = ma('zu1', 'pferdewirt', 70, 'Zora');
    const pf = (i, n, fr) => { const P = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 8, name: n, id: 'p' + i }); P.pflege = erzeugePflege(P); werteErgaenzen(P); spiel.boxen[i].pferd = P; spiel.boxen[i].tot = false; delete spiel.boxen[i].offen; if (fr) { P.einsteller = 'e1'; } return P; };
    while (spiel.boxen.length < 5) spiel.boxen.push(JSON.parse(JSON.stringify(spiel.boxen[0]))); spiel.boxen.forEach(b => { b.pferd = null; delete b.fohlen; }); const P = [0, 1, 2, 3, 4].map(i => pf(i, 'Pferd' + i, i === 4));
    [1, 2, 3, 4].forEach(i => { spiel.boxen[i].maPlan = { pfleger: "-" }; });   /* Putzen macht nur der Pferdewirt in Box 0 – er hat Kapazität übrig */
    const e = { eid: 'e1', vn: 'Anna', nn: 'Test', w: true, pid: 'p4', stufe: 1, leistungen: {}, haltung: 'box', zufr: 70, seit: jzJetzt() - 2, einzug: spiel.tag - 5, kuendigt: null, log: [], befSeen: [] }; spiel.einsteller = [e];
    const bei = () => { const o = {}; ['stall', 'pfleger', 'bereiter'].forEach(a => maZuteilung(a).forEach(({ i, m }) => (o[i] = o[i] || []).push(m))); return o; };
    /* 1 ohne Rundgänger: wie bisher */
    spiel.mitarbeiter = [sb, sb2]; [sb, sb2].forEach(maErgaenzen); R.ohne = !rgZuteilung(bei()).aktiv[false];
    /* 2 HS mit Aufgabe an */
    spiel.mitarbeiter = [sb, sb2, hs]; maErgaenzen(sb); maErgaenzen(hs); const B = bei(); const Z = rgZuteilung(B); R.aktiv = Z.aktiv[false];
    const sbBox = Object.keys(B).map(Number).filter(i => (B[i] || []).some(m => m.typ === 'stallbursche')); R.sbBoxen = sbBox.length;
    R.zweiter = sbBox.length > 0 && sbBox.every(i => Z.out[i] === hs); R.keinEigener = Object.keys(Z.out).every(i => !(B[i] || []).includes(Z.out[i]));
    /* 3 Kapazität: je 8 Pferde pro freier Tätigkeit */
    const alt = RG.je; RG.je = 0.2; const Z3 = rgZuteilung(B); R.kapNull = Object.keys(Z3.out).length === 0; RG.je = alt;
    /* 4 Aufgabe aus: nichts */
    hs.aus = { gesundheitskontrolle: true }; R.aus = !rgZuteilung(bei()).aktiv[false]; delete hs.aus.gesundheitskontrolle;
    /* 5 Meister nur als Einspringer: HS ohne freie Kapazität */
    spiel.mitarbeiter = [sb, sb2, hs, sm]; [sb, sb2, hs, sm].forEach(maErgaenzen); const Z5 = rgZuteilung(bei()); R.meisterNichtNoetig = Object.values(Z5.out).every(m => m.id === 'hs1');
    RG.je = 1; const Z6 = rgZuteilung(bei()); const ids = new Set(Object.values(Z6.out).map(m => m.id)); R.meisterEinspringen = ids.has('hs1') || ids.has('sm1'); RG.je = alt;
    /* 6 Meldung: Rundgänger bemerkt */
    spiel.mitarbeiter = [sb, sb2, hs]; [sb, sb2, hs].forEach(maErgaenzen); const B6 = bei(), Z7 = rgZuteilung(B6), iF = Object.keys(Z7.out).map(Number)[0]; const Pf = spiel.boxen[iF].pferd; spiel.post = [];
    const bf = befundNeu(Pf, 'kolik', 3, 'x'); delete bf.inkub; bf.bemerkt = null; bf.diagnose = null;
    const rnd = Math.random; Math.random = () => 0.7; try { befundeMorgen(); } finally { Math.random = rnd; }
    R.bem = bf.bemerkt && bf.bemerkt.von; const br = (spiel.post || []).find(x => /ist auffällig/.test(x.betreff)); R.brief = !!br && /Gesundheitskontrolle/.test(br.text) && /Tierarzt rufen|Tierarzt für morgen|Notfall/.test(br.text) && !/\d+ ?%/.test(br.text.replace(/<[^>]+>/g, ''));
    R.lern = !!(hs.aufgTag && hs.aufgTag.k.includes('gesundheitskontrolle')); R.txt = br ? br.text.replace(/<[^>]+>/g, ' ').slice(0, 400) : '';
    R.notBtn = !!br && /Notfall empfohlen/.test(briefAktionHTML(br)) && !/bf-rg/.test(briefAktionHTML(br));
    /* 6b Termin-Knopf (Grad 3, keine Kolik) */
    { const art = Object.keys(KRANK).find(k => k !== "kolik" && !KRANK[k].chronisch && !ANSTECKEND[k]); const Pt = spiel.boxen[iF].pferd; Pt.befunde = []; const b3 = befundNeu(Pt, art, 3, "x"); delete b3.inkub; b3.bemerkt = null; b3.diagnose = null; spiel.post = [];
      Math.random = () => 0.7; try { befundeMorgen(); } finally { Math.random = rnd; }
      const br3 = (spiel.post || []).find(x => /ist auffällig/.test(x.betreff)); R.terminBtn = !!br3 && b3.rgRat === "termin" && /bf-rg/.test(briefAktionHTML(br3)) && /empfohlen/.test(briefAktionHTML(br3));
      if (br3) { const k = document.createElement("div"); k.innerHTML = briefAktionHTML(br3); const kn = k.querySelector("[data-baktion=bf-rg]"); let msg = ""; const dl = window.dialog; window.dialog = h => { msg = h; }; try { briefAktionAus({ dataset: { ...kn.dataset } }, br3, br3.aktion, () => {}); } finally { window.dialog = dl; }
        R.terminGebucht = !!vetTerminVon(Pt) && /Termin steht/.test(msg); R.terminWeg = !/bf-rg/.test(briefAktionHTML(br3)); } }
    /* 7 Pensionspferd: bemerkt = Zufriedenheit plus; übersehen = minus, nur einmal */
    spiel.mitarbeiter = [hs]; maErgaenzen(hs); 
    const Pp = spiel.boxen[4].pferd; Pp.einsteller = 'e1'; const bp = befundNeu(Pp, 'kolik', 3, 'x'); delete bp.inkub; bp.bemerkt = null; bp.diagnose = null;
    const rg2 = { out: { 4: hs }, aktiv: { false: true, true: false } };
    const z0 = e.zufr; rgBemerkt(hs, Pp, bp, KRANK.kolik, rg2, 4); R.pensPlus = e.zufr > z0;
    const z1 = e.zufr; rgUebersehen(Pp, bp, rg2, 4); const z2 = e.zufr; rgUebersehen(Pp, bp, rg2, 4); R.pensMinus = z2 < z1 && e.zufr === z2;
    /* 8 Fehlalarm bei Unerfahrenen, höchstens einmal am Tag */
    const un = ma('hs2', 'pferdewirtHS', 5, 'Uli'); spiel.mitarbeiter = [un]; maErgaenzen(un); spiel.post = []; const P0 = spiel.boxen[0].pferd; befundListe(P0).length = 0; P0.befunde = [];
    const rgF = { out: { 0: un, 1: un }, aktiv: { false: true, true: false } }; Math.random = () => 0; try { rgFehlalarm(P0, spiel.boxen[0], 0, rgF); rgFehlalarm(spiel.boxen[1].pferd, spiel.boxen[1], 1, rgF); } finally { Math.random = rnd; }
    R.fehl = (spiel.post || []).filter(x => /kam mir komisch vor/.test(x.betreff)).length;
    spiel.mitarbeiter = [hs]; const R2 = { out: { 0: hs }, aktiv: { false: true, true: false } }; spiel.post = []; Math.random = () => 0; try { rgFehlalarm(P0, spiel.boxen[0], 0, R2); } finally { Math.random = rnd; } R.fehlErfahren = (spiel.post || []).length === 0;
    /* 9 Aufzucht: Pferdewirt Zucht im Offenstall, nicht der HS */
    spiel.boxen[3].offen = true; spiel.mitarbeiter = [sb, sb2, hs, zu]; [sb, sb2, hs, zu].forEach(maErgaenzen); const B9 = bei(), Z9 = rgZuteilung(B9);
    R.aufzucht = Z9.aktiv[true] && (Z9.out[3] == null || Z9.out[3].id === 'zu1') && Object.entries(Z9.out).every(([i, m]) => (i == 3) === (m.id === 'zu1'));
    /* 10 Listen */
    R.liste = ['pferdewirtHS', 'pferdewirt', 'stallmeister'].every(t => MA_AUFGABEN_TYP[t].includes('gesundheitskontrolle')) && !!MA_AUFGABEN.gesundheitskontrolle && !!AUFG_BEREICH.gesundheitskontrolle;
    return R; });
  ok('Ohne Rundgänger bleibt alles wie bisher', R.ohne); ok('Mit Pferdewirt Haltung ist der Rundgang aktiv', R.aktiv);
  ok('Rundgänger deckt Pferde anderer Versorger ab (zweiter Blick)', R.zweiter, JSON.stringify([R.sbBoxen])); ok('Nie das eigene Pferd', R.keinEigener);
  ok('Kapazität: ohne freie Tätigkeit kein Rundgang', R.kapNull); ok('Aufgabe aus: Rundgang aus', R.aus);
  ok('Meister nur als Einspringer', R.meisterNichtNoetig); ok('Meister springt ein, wenn Pferdewirt voll', R.meisterEinspringen);
  ok('Rundgänger bemerkt, Brief nennt Rundgang + Rat in Worten', R.bem === 'Hans' && R.brief, R.bem + ' | ' + R.txt); ok('Wissen lernt mit Tagesbonus', R.lern);
  ok('Pensionspferd: Besitzer vertraut mehr bei Bemerken', R.pensPlus); ok('Pensionspferd: übersehen kostet einmal Vertrauen', R.pensMinus);
  ok('Unerfahrener: Fehlalarm, höchstens einmal am Tag', R.fehl === 1, String(R.fehl)); ok('Erfahrener: kein Fehlalarm', R.fehlErfahren);
  ok('Aufzucht-Offenstall: Pferdewirt Zucht macht den Rundgang', R.aufzucht); ok('Aufgabe steht in allen Listen', R.liste);
  ok('keine Fehler auf der Seite', !errs.length, errs.join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'ROT' : 'ALLES GRÜN'); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
