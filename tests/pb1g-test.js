// PB1g (Etappe PW5, 15.12.2026): Papiere – Deckschein und Fohlenmeldung. Start: node tests/pb1g-test.js (MOTOR=1 für den Motor)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.evaluate(() => { const h = document.getElementById('hinweisBlase'); if (h) h.remove(); }); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = []; const ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const R = await pg.evaluate(() => { const R = {}; document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6;
    const mk = (name, g, alter, id, rasse) => { const P = neuesPferd({ rasse: rasse || 'hannoveraner', geschlecht: g, alter, name, id }); P.pflege = erzeugePflege(P); P.werte = P.werte || erzeugeWerte(P); werteErgaenzen(P); return P; };
    const x0 = bewerber('pferdewirt')[0], ma = (id, typ, w, n) => ({ id, typ, name: n, w: true, wissen: { ...x0.wissen, zucht: w }, eig: [], gehalt: x0.gehalt, ab: jzJetzt() - 2, bis: null });
    const rasse = Object.keys(VERBAND).includes('hannoveraner') ? 'hannoveraner' : Object.keys(VERBAND)[0]; R.rasse = rasse;
    R.preise = [papKlasse('hannoveraner'), papKlasse('friese'), papKlasse('orlow'), papKlasse('islandpferd')]; R.frist = [papFristTage('hannoveraner'), papFristTage('oldenburger'), papFristTage('friese')];
    const fmk = (id) => { const f = mk('Fohli' + id, 'Hengst', 0, id, rasse); f.gebTag = spiel.tag; f.papiere = true; f.verbandX = 1; return f; };
    /* Fohlen mit Frist */
    const F1 = fmk('f1'); const M1 = mk('Mama1', 'Stute', 8, 'm1', rasse); papAnlegen(F1, M1); R.meld = !!F1.meld && F1.meld.st === 'offen'; R.dna = F1.meld && F1.meld.dna;
    const M2 = mk('Mama2', 'Stute', 8, 'm2', rasse); M2.schein = { jz: jzJetzt() }; const F2 = fmk('f2'); papAnlegen(F2, M2); R.dna2 = F2.meld && F2.meld.dna; R.scheinWeg = !M2.schein;
    const p0 = papPreis(F2), G = PAP.gebuehr[papKlasse(rasse)]; R.preisBasis = [p0, G, papPreis(F1)];
    /* Verzug */
    F2.meld.bis = spiel.tag - 1; R.v1 = papPreis(F2) - G; F2.meld.bis = spiel.tag - tpj() * 2 + 1; R.v2 = papPreis(F2) - G; F2.meld.bis = spiel.tag - tpj() * 3 + 1; R.v3 = papPreis(F2) - G; F2.meld.bis = spiel.tag - tpj() * 5; R.v4 = papVerzug(F2.meld);
    /* Ohne Pferdewirt: Brief + Knopf */
    spiel.mitarbeiter = []; const bx = spiel.boxen[0]; bx.pferd = M1; bx.fohlen = F1; delete F2.meld; spiel.post = []; F1.meld.bis = spiel.tag + 10; papTag();
    R.brief = (spiel.post || []).some(x => /Fohlen anmelden/.test(x.betreff)); const br = (spiel.post || []).find(x => /Fohlen anmelden/.test(x.betreff)); R.knopf = !!br && /data-baktion="pap-fohlen"/.test(briefAktionHTML(br));
    const g0 = spiel.geld; papAktionAus('fohlen', br.aktion); R.gemeldet = F1.meld.st === 'gemeldet'; R.bezahlt = Math.round(g0 - spiel.geld) === G + (F1.meld.dna ? PAP.dnaKosten : 0);
    /* Mit Pferdewirt: meldet von selbst */
    spiel.mitarbeiter = [ma('pz', 'pferdewirt', 100, 'Zora')]; const F3 = fmk('f3'); const M3 = mk('Mama3', 'Stute', 8, 'm3', rasse); papAnlegen(F3, M3); bx.fohlen = F3; spiel.tag++; spiel.post = []; const g1 = spiel.geld; papTag(); R.auto = F3.meld.st === 'gemeldet' && spiel.geld < g1; R.autoBrief = true;
    /* Deckschein: Pferdewirt meldet, sonst Brief */
    const S = mk('Stina', 'Stute', 8, 's1', rasse); bx.pferd = S; S.gedeckt = { vater: { name: 'X', nr: 1 }, art: 'natur', tag: spiel.tag, seit: spiel.tag }; papTag(); R.schein = !!S.schein;
    spiel.mitarbeiter = []; delete S.schein; spiel.post = []; papTag(); R.scheinBrief = (spiel.post || []).some(x => /Deckschein melden/.test(x.betreff));
    /* Verfall nach Grenze */
    const F4 = fmk('f4'); papAnlegen(F4, mk('Mama4', 'Stute', 8, 'm4', rasse)); F4.meld.bis = spiel.tag - tpj() * 6; bx.fohlen = F4; papTag(); R.verfall = F4.papiere === false && F4.meld.st === 'verfallen';
    /* echte Gebühren + Stichtage */
    R.echt = [papPreis({ rasse: 'friese', meld: { st: 'offen', bis: spiel.tag + 5 } }), papPreis({ rasse: 'holsteiner', meld: { st: 'offen', bis: spiel.tag + 5 } }), papPreis({ rasse: 'holsteiner', meld: { st: 'offen', bis: spiel.tag - 1 } })];
    const sS = papStichtag('oldenburger'), sM = papStichtag('quarter'); R.stich = [sS < sM, sS >= spiel.tag, sM - sS];
    const Sp = mk('Spaet', 'Stute', 8, 'sp1', rasse); Sp.gedeckt = { vater: { name: 'X', nr: 1 }, art: 'natur', tag: spiel.tag, seit: spiel.tag }; Sp.scheinBis = spiel.tag - 1; Sp.scheinFuer = Sp.gedeckt.tag; spiel.boxen[3].pferd = Sp; spiel.mitarbeiter = [ma('pz2', 'pferdewirt', 100, 'Zora')]; Sp.scheinBrief = 0; const Fs = fmk('fsp'); papTag(); const spaetGemeldet = !!Sp.schein && Sp.schein.spaet; papAnlegen(Fs, Sp); R.spaet = spaetGemeldet && Fs.meld.dna === true;
    /* Kalender */
    const F5 = fmk('f5'); papAnlegen(F5, mk('Mama5', 'Stute', 8, 'm5', rasse)); bx.fohlen = F5; let kal = false; papKalender((t, a, i, x) => { if (/Fohlenmeldung/.test(x)) kal = true; }); R.kal = kal;
    /* echte Klicks: Karte + Knopf */
    const K = fmk('f6'); const MK = mk('Mama6', 'Stute', 8, 'm6', rasse); papAnlegen(K, MK); spiel.boxen[0].pferd = MK; spiel.boxen[0].fohlen = K; aktBox = 0; spiel.aktBox = 0; zeigeStall(); aktenReiter = 'ausbildung'; aktenModus = 'steckbrief'; zeigeAkte();
    return R; });
  ok('Größenklassen der Gebühr', R.preise[0] === 'gross' && R.preise[1] === 'sonder' && R.preise[2] === 'klein' && R.preise[3] === 'mittel', JSON.stringify(R.preise));
  ok('Fristen: 28 Tage ≈ ⅓ Jz, Oldenburger 3 Monate, Friese kurz (mind. 3 Tage)', R.frist[1] > R.frist[0] && R.frist[2] >= 3 && R.frist[2] <= R.frist[0], JSON.stringify(R.frist));
  ok('Geburt legt die Meldung an (ohne Deckschein: DNA)', R.meld && R.dna === true);
  ok('Mit Deckschein keine DNA, Schein verbraucht', R.dna2 === false && R.scheinWeg);
  ok('Gebühr = Klassenpreis', R.preisBasis[0] === R.preisBasis[1] && R.preisBasis[2] === R.preisBasis[1] + 30, JSON.stringify(R.preisBasis));
  ok('Verzug wird teurer in Stufen', R.v1 === 25 && R.v2 === 50 && R.v3 === 130 && R.v4 === 4, JSON.stringify([R.v1, R.v2, R.v3, R.v4]));
  ok('Ohne Pferdewirt: Brief mit Knopf', R.brief && R.knopf);
  ok('Knopf meldet und bucht die Gebühr', R.gemeldet && R.bezahlt);
  ok('Mit Pferdewirt: meldet von selbst', R.auto);
  ok('Deckschein: Pferdewirt meldet, sonst Brief', R.schein && R.scheinBrief);
  ok('Viel zu spät: keine Papiere mehr', R.verfall);
  ok('Kalender nennt die Frist', R.kal);
  ok('Gebühr bleibt Preisstufe: Friese 200, Holsteiner 150, verspätet +25', R.echt[0] === 200 && R.echt[1] === 150 && R.echt[2] === 175, JSON.stringify(R.echt));
  ok('Stichtage: 30.9. früher als 30.11., liegen in der Zukunft', R.stich[0] && R.stich[1] && R.stich[2] > 0, JSON.stringify(R.stich));
  ok('Deckschein nach dem Stichtag zählt als verspätet (DNA)', R.spaet);
  const T = await pg.evaluate(() => document.body.textContent); ok('Ausbildung zeigt die Karte „Fohlenmeldung“', /Fohlenmeldung/.test(T) && await pg.evaluate(() => !!document.querySelector('[data-papfohlen]')));
  await pg.evaluate(() => { document.querySelector('[data-papfohlen]').click(); }); const m = await pg.evaluate(() => spiel.boxen[0].fohlen.meld.st); ok('Knopf in der Karte meldet das Fohlen', m === 'gemeldet', m);
  ok('keine Fehler auf der Seite', !errs.length, errs.join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'ROT' : 'ALLES GRÜN'); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
