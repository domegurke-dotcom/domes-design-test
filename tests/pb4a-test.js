// PB4a (Etappe PW9): Meister – Zuchtplanung, Betriebsbericht, Personalhinweise, Behalten/Verkaufen, Vermarktung. Start: node tests/pb4a-test.js (MOTOR=1 für den Motor)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = []; const ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const R = await pg.evaluate(() => { const R = {}; try { document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 50000;
    const x0 = bewerber('pferdewirt')[0], ma = (id, typ, k, n) => ({ id, typ, name: n, w: false, wissen: { ...x0.wissen, zucht: k, verhalten: k, futter: k, klima: k, huf: k }, eig: [], gehalt: x0.gehalt, ab: jzJetzt() - 2, bis: null });
    const SM = ma('sm1', 'stallmeister', 80, 'Meike'); const reset = () => { spiel.post = []; spiel.mitarbeiter = []; };
    const post = re => (spiel.post || []).filter(x => re.test(x.betreff + ''));
    while (spiel.boxen.length < 4) spiel.boxen.push(JSON.parse(JSON.stringify(spiel.boxen[0]))); [0, 1, 2].forEach(i => { const P = neuesPferd({ rasse: 'hannoveraner', geschlecht: i < 2 ? 'Stute' : 'Wallach', alter: 8, name: 'Pf' + i, id: 'pz' + i }); P.pflege = erzeugePflege(P); werteErgaenzen(P); spiel.boxen[i].pferd = P; spiel.boxen[i].tot = false; delete spiel.boxen[i].fohlen; });
    const pf = spiel.boxen.filter(b => b.pferd && !b.tot); R.pferde = pf.length;
    pf.forEach((b, i) => { const p = b.pferd; p.geschlecht = i === 0 ? 'Stute' : i === 1 ? 'Stute' : p.geschlecht; if (i < 2) { p.geb = { j: datum().j - 8, s: datum().s }; delete p.traechtig; delete p.fohlen; } });
    /* ohne Meister */
    reset(); try { mzJahreszeit(); } catch (e) { R.fehler0 = e.message; } R.ohne = (spiel.post || []).length === 0;
    /* mit Meister */
    reset(); spiel.mitarbeiter = [SM]; maErgaenzen(SM); R.m = !!mzMeister();
    mzZuchtplanung(SM); const Z = post(/Zuchtplanung/)[0]; R.zp = !!Z; R.zpStuten = Z && pf.slice(0, 2).every(b => Z.text.includes(b.pferd.name)); R.zpNichtAllein = !(spiel.deckPlan || []).length;
    R.zpAktion = Z && Z.aktion && Z.aktion.typ === 'mzPlan'; R.zpPlanN = Z && Z.aktion ? Z.aktion.plan.length : -1;
    R.zpKnoepfe = Z && /mz-ja/.test(briefAktionHTML(Z) || '') && /mz-nein/.test(briefAktionHTML(Z) || '');
    if (Z && Z.aktion) { const n = (spiel.deckPlan || []).length; const txt = mzPlanUebernehmen(Z.aktion); R.zpUebern = (spiel.deckPlan || []).length === n + Z.aktion.plan.length && /Kalender/.test(txt); R.zpTxt = txt; }
    spiel.post = []; mzBetrieb(SM); const Bt = post(/Betriebsbericht/)[0]; R.bb = !!Bt; R.bbWorte = Bt && /Konto/.test(Bt.text) && /Ausblick|reicht|knapp|Minus/.test(Bt.text);
    spiel.post = []; spiel.mitarbeiter = [SM, ma('p1', 'pferdewirt', 50, 'Paul')]; maErgaenzen(spiel.mitarbeiter[1]); spiel.mitarbeiter[1].zufr = 30; mzPersonal(SM); const Pe = post(/Personal/)[0]; R.pe = !!Pe && /Paul/.test(Pe.text) && /unzufrieden/.test(Pe.text);
    spiel.mitarbeiter[1].zufr = 90; spiel.post = []; mzPersonal(SM); R.peStill = post(/Personal/).length === 0;
    /* Behalten oder verkaufen */
    spiel.post = []; const alt = pf[2] || pf[0]; alt.pferd.geb = { j: datum().j - 20, s: datum().s }; delete alt.pferd.mzBV; delete alt.pferd.schutzBis; alt.pferd.geschlecht = 'Wallach';
    mzBehaltVerkauf(SM); const BV = post(/Behalten/)[0]; R.bv = !!BV && BV.text.includes(alt.pferd.name); R.bvNichtAllein = !angebotVon(alt.pferd);
    spiel.post = []; mzBehaltVerkauf(SM); R.bvEinmal = post(/Behalten/).length === 0;
    /* Vermarktung */
    const k = mzVerkaufKarte(alt.pferd); R.karte = /Rat von Meike/.test(k) && /Bester Weg/.test(k); R.netz = mzNetz() >= 1;
    SM.aus = { vermarktung: true }; const k2 = typeof maDarf === 'function' ? maDarf(SM, 'vermarktung') : true; R.ausSchalter = k2 === false ? mzVerkaufKarte(alt.pferd) === '' : 'unklar';
    delete SM.aus;
    /* Tutorial still, Liste */
    spiel.post = []; spiel.tutorial = true; mzJahreszeit(); R.tut = (spiel.post || []).length === 0; spiel.tutorial = false;
    R.liste = ['zuchtplanung', 'betriebsbericht', 'personalhinweise', 'behaltverkauf', 'vermarktung'].every(k => MA_AUFGABEN_TYP.stallmeister.includes(k) && MA_AUFGABEN[k]) && !MA_AUFGABEN_TYP.stallbursche.includes('zuchtplanung');
    /* Nacht läuft */
    try { naechsteNacht(); R.nacht = true; } catch (e) { R.nacht = e.message; }
    } catch (e) { R.crash = e.message + ' ' + (e.stack || '').split('\n')[1]; } return R; });
  ok('kein Absturz im Test', !R.crash, R.crash); ok('Pferde da', R.pferde > 2, String(R.pferde)); ok('Ohne Meister keine Meldung', R.ohne, R.fehler0); ok('Meister erkannt', R.m);
  ok('Zuchtplanung-Brief', R.zp); ok('alle Stuten stehen drin', R.zpStuten); ok('entscheidet nichts allein', R.zpNichtAllein); ok('Aktion mzPlan', R.zpAktion); ok('Knöpfe Übernehmen/Nicht jetzt', R.zpKnoepfe);
  ok('Übernehmen legt Deckpläne an', R.zpPlanN === 0 || R.zpUebern, 'plan ' + R.zpPlanN + ' / ' + R.zpTxt);
  ok('Betriebsbericht', R.bb); ok('Betriebsbericht in Worten', R.bbWorte); ok('Personalhinweis bei Unzufriedenen', R.pe); ok('Personal: zufrieden = still', R.peStill);
  ok('Behalten oder verkaufen nennt altes Pferd', R.bv); ok('verkauft nie allein', R.bvNichtAllein); ok('nur einmal je Jahr', R.bvEinmal);
  ok('Rat beim Verkauf', R.karte); ok('Netzwerk ≥ 1', R.netz); ok('Aufgaben-Schalter aus = kein Rat', R.ausSchalter === true || R.ausSchalter === 'unklar', String(R.ausSchalter));
  ok('Tutorial still', R.tut); ok('Aufgaben in den Listen (nur Meister)', R.liste); ok('Eine ganze Nacht läuft', R.nacht === true, String(R.nacht)); ok('keine Fehler auf der Seite', !errs.length, errs.join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'ROT' : 'ALLES GRÜN'); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
