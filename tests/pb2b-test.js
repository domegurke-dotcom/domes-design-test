// PB2b (Etappe PW7 Punkt 2): Einsteller-Beratung. Start: node tests/pb2b-test.js (MOTOR=1 für den Motor)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.evaluate(() => { const h = document.getElementById('hinweisBlase'); if (h) h.remove(); }); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = []; const ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const R = await pg.evaluate(() => { const R = {}; document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6;
    const x0 = bewerber('pferdewirt')[0], ma = (id, typ, w, n) => ({ id, typ, name: n, w: true, wissen: { ...x0.wissen, einsteller: w }, eig: [], gehalt: x0.gehalt, ab: jzJetzt() - 2, bis: null });
    const P = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 8, name: 'Stina', id: 's1' }); P.pflege = erzeugePflege(P); P.werte = P.werte || erzeugeWerte(P); werteErgaenzen(P);
    const e = { eid: 'e1', vn: 'Anna', nn: 'Test', w: true, pid: P.id, stufe: 1, leistungen: {}, haltung: 'box', zufr: 70, seit: jzJetzt() - 2, einzug: spiel.tag - 5, kuendigt: null, log: [], befSeen: [], preis: 200 };
    P.einsteller = 'e1'; spiel.boxen[0].pferd = P; spiel.einsteller = [e]; spiel.pflegeMig395 = true; const msgs = t => (spiel.post || []).filter(x => t.test(x.betreff)).length;
    spiel.mitarbeiter = []; R.ohne = ebAlle().length === 0;
    const z0 = e.zufr; e.zufr = 70; try { pensionNacht(); } catch (x) { R.fehl = String(x); } const dOhne = e.zufr - 70;
    const hs = ma('hs1', 'pferdewirtHS', 80, 'Hans'), sm = ma('sm1', 'stallmeister', 80, 'Meta'); spiel.mitarbeiter = [sm, hs]; maErgaenzen(hs); maErgaenzen(sm);
    R.vorrang = ebAlle()[0].typ === 'pferdewirtHS' && ebAlle().length === 2;
    e.zufr = 70; try { pensionNacht(); } catch (x) { R.fehl = String(x); } const dHS = e.zufr - 70; R.plusHS = dHS > dOhne; R.d = [dOhne, dHS];
    spiel.mitarbeiter = [sm]; e.zufr = 70; delete e.log; e.log = []; try { pensionNacht(); } catch (x) { R.fehl = String(x); } const dSM = e.zufr - 70; R.plusSM = dSM > dOhne && dSM < dHS; R.d2 = dSM;
    spiel.mitarbeiter = [hs];
    e.log = [{ tag: spiel.tag, grund: 'hatte Hunger' }, { tag: spiel.tag, grund: 'ist ungepflegt' }]; e.zufr = 45;
    hs.wissen.einsteller = 80; const I1 = ebEindruck(e, hs); R.gut = /Hunger/.test(I1.text) && /nicht ganz zufrieden/.test(I1.text);
    hs.wissen.einsteller = 20; const I2 = ebEindruck(e, hs); R.wenig = /irgendetwas stört/.test(I2.text) && !/Hunger/.test(I2.text);
    hs.wissen.einsteller = 50; const I3 = ebEindruck(e, hs); R.mittel = /etwas stört: hatte Hunger/.test(I3.text);
    e.zufr = 80; R.zufrieden = /sehr zufrieden/.test(ebEindruck(e, hs).text);
    R.rat = /Futter/.test(ebRat(['hatte Hunger'])) && /misten/.test(ebRat(['Box nicht gemistet'])) && /Gespräch/.test(ebRat([]));
    /* Warnung kurz vor der Beschwerde */
    hs.wissen.einsteller = 90; e.zufr = PENSION.beschwerde + pensionGeduld() + 5; e.log = [{ tag: spiel.tag, grund: 'hatte Hunger' }]; delete e.ebWarn;
    const w0 = msgs(/wird unzufrieden/); ebWarnung(e, P); const w1 = msgs(/wird unzufrieden/); ebWarnung(e, P); const w2 = msgs(/wird unzufrieden/);
    R.warn = w1 === w0 + 1 && w2 === w1; R.w = [w0, w1, w2];
    const txt = (spiel.post || []).find(x => /wird unzufrieden/.test(x.betreff)); R.warnText = !!txt && /Mein Rat/.test(JSON.stringify(txt));
    /* Jahreszeit */
    e.zufr = 80; const j0 = msgs(/Eindruck und Vorschläge/); ebJahreszeit(); R.jz = msgs(/Eindruck und Vorschläge/) === j0 + 1;
    const jt = (spiel.post || []).filter(x => /Eindruck und Vorschläge/.test(x.betreff)).pop(); R.jzText = !!jt && /Anna Test/.test(JSON.stringify(jt)) && /interessieren/.test(JSON.stringify(jt));
    /* Aufgabe aus */
    hs.aus = { einstellerberatung: true }; R.aus = ebAlle().length === 0; delete hs.aus.einstellerberatung;
    /* Bonus + Listen */
    R.bonus = !!(hs.aufgTag && hs.aufgTag.k.includes('einstellerberatung'));
    R.liste = MA_AUFGABEN_TYP.pferdewirtHS.includes('einstellerberatung') && MA_AUFGABEN_TYP.stallmeister.includes('einstellerberatung') && !!MA_AUFGABEN.einstellerberatung;
    return R; });
  ok('Ohne Pferdewirt keine Beratung', R.ohne); ok('pensionNacht läuft ohne Fehler', !R.fehl, R.fehl);
  ok('Pferdewirt Haltung hat Vorrang vor dem Meister', R.vorrang);
  ok('Pferdewirt Haltung: Zufriedenheit leicht plus', R.plusHS, JSON.stringify(R.d));
  ok('Meister: weniger Wirkung als der Pferdewirt', R.plusSM, String(R.d2));
  ok('Viel Wissen: Eindruck nennt den Grund', R.gut); ok('Mittleres Wissen: grober Grund', R.mittel); ok('Wenig Wissen: „irgendetwas stört“', R.wenig);
  ok('Zufrieden: sagt es', R.zufrieden); ok('Rat passt zum Grund', R.rat);
  ok('Warnung vor der Beschwerde, nur einmal je Jahreszeit', R.warn, JSON.stringify(R.w)); ok('Warnung enthält einen Rat', R.warnText);
  ok('Meldung zu Beginn der Jahreszeit mit Zusatzleistung', R.jz && R.jzText);
  ok('Aufgabe lässt sich ausschalten', R.aus); ok('Tagesbonus fürs Lernen', R.bonus); ok('Aufgabe steht in den Listen', R.liste);
  ok('keine Fehler auf der Seite', !errs.length, errs.join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'ROT' : 'ALLES GRÜN'); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
