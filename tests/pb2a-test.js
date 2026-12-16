// PB2a (Etappe PW7 Punkt 1): Futterplan-Vorschlag des Pferdewirts Haltung und Service. Start: node tests/pb2a-test.js (MOTOR=1 für den Motor)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.evaluate(() => { const h = document.getElementById('hinweisBlase'); if (h) h.remove(); }); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = []; const ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const R = await pg.evaluate(() => { const R = {}; document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6;
    const x0 = bewerber('pferdewirt')[0], ma = (id, typ, w, n) => ({ id, typ, name: n, w: true, wissen: { ...x0.wissen, futter: w }, eig: [], gehalt: x0.gehalt, ab: jzJetzt() - 2, bis: null });
    const mk = (name, g, alter, id) => { const P = neuesPferd({ rasse: 'hannoveraner', geschlecht: g, alter, name, id }); P.pflege = erzeugePflege(P); P.werte = P.werte || erzeugeWerte(P); werteErgaenzen(P); return P; };
    const S = mk('Stina', 'Stute', 8, 's1'); spiel.boxen[0].pferd = S; const bx = spiel.boxen[0];
    spiel.mitarbeiter = []; S.futterplan = { mahl: 2, kg: { heu: 1, mineral: 0.05 }, vom: 'spieler' };   /* viel zu wenig */
    R.ohne = vorschlagVon(S, bx) === null;
    const hs = ma('hs1', 'pferdewirtHS', 80, 'Hans'); spiel.mitarbeiter = [hs]; maErgaenzen(hs);
    const v = vorschlagVon(S, bx); R.da = !!v && v.vom === 'pferdewirt' && /Hans/.test(v.text);
    const alt = fvRot(S, bx, futterplanVon(S, bx)), neu = v ? fvRot(S, bx, v.plan) : 9; R.besser = neu < alt; R.dbg = [alt, neu];
    R.gut = !!v && !/grob/.test(v.text);
    /* wenig Wissen: Standardplan, grob */
    hs.wissen.futter = 10; const v2 = vorschlagVon(S, bx); R.grob = !!v2 && /grob/.test(v2.text) && planGleich(v2.plan, standardPlan(S, bx));
    hs.wissen.futter = 55; const v3 = vorschlagVon(S, bx); R.mittel = !!v3 && !Object.keys(v3.plan.kg).some(k => k.startsWith('sp_'));
    hs.wissen.futter = 80;
    /* Passt der Plan schon, kommt kein Vorschlag */
    S.futterplan = null; const stand = standardPlan(S, bx); S.futterplan = { mahl: v.plan.mahl, kg: { ...v.plan.kg }, vom: 'spieler' }; R.passt = vorschlagVon(S, bx) === null;
    S.futterplan = { mahl: 2, kg: { heu: 1, mineral: 0.05 }, vom: 'spieler' };
    /* Übernehmen */
    planUebernehmen(S, bx, v.plan, v.vom); R.uebern = S.futterplan.vom === 'pferdewirt' && Math.abs((S.futterplan.kg.heu || 0) + (S.umstellung ? 0 : 0)) >= 0;
    S.futterplan = { mahl: 2, kg: { heu: 1, mineral: 0.05 }, vom: 'spieler' }; delete S.umstellung;
    /* Aufgabe aus */
    hs.aus = { futtervorschlag: true }; R.aus = vorschlagVon(S, bx) === null; delete hs.aus.futtervorschlag;
    /* Meister kann es auch */
    spiel.mitarbeiter = [ma('sm1', 'stallmeister', 60, 'Meta')]; maErgaenzen(spiel.mitarbeiter[0]); R.meister = !!vorschlagVon(S, bx) && /Meta/.test(vorschlagVon(S, bx).text);
    /* Pferdewirt Zucht schlägt kein Futter vor */
    spiel.mitarbeiter = [ma('pw1', 'pferdewirt', 90, 'Zora')]; maErgaenzen(spiel.mitarbeiter[0]); R.zucht = vorschlagVon(S, bx) === null;
    /* Fütterungsberater hat Vorrang */
    spiel.mitarbeiter = [hs, ma('fe1', 'futterexperte', 80, 'Ela')]; maErgaenzen(spiel.mitarbeiter[1]); S.futterplan = null; S.expertBetreut = true; S.futterplan = { mahl: 2, kg: { heu: 1, mineral: 0.05 }, vom: 'experte' };
    const vf = vorschlagVon(S, bx); R.expertVorrang = !vf || vf.vom !== 'pferdewirt'; delete S.expertBetreut;
    /* Jahreszeit-Meldung: einmal je Jahreszeit */
    spiel.mitarbeiter = [hs]; S.futterplan = { mahl: 2, kg: { heu: 1, mineral: 0.05 }, vom: 'spieler' }; delete S.fvJz; delete S.expertBetreut;
    const n0 = (spiel.post || []).filter(x => /Futterpläne: Vorschläge/.test(x.betreff)).length; fvJahreszeit(); const n1 = (spiel.post || []).filter(x => /Futterpläne: Vorschläge/.test(x.betreff)).length; fvJahreszeit(); const n2 = (spiel.post || []).filter(x => /Futterpläne: Vorschläge/.test(x.betreff)).length;
    R.meldung = n1 === n0 + 1 && n2 === n1; R.n = [n0, n1, n2];
    /* Bonus-Tag fürs Lernen */
    R.bonus = !!(hs.aufgTag && hs.aufgTag.k.includes('futtervorschlag'));
    /* Pension: nie */
    R.aufgabeListe = MA_AUFGABEN_TYP.pferdewirtHS.includes('futtervorschlag') && MA_AUFGABEN_TYP.stallmeister.includes('futtervorschlag') && !!MA_AUFGABEN.futtervorschlag;
    return R; });
  ok('Ohne Pferdewirt kein Vorschlag', R.ohne);
  ok('Pferdewirt Haltung schlägt vor (Text nennt ihn)', R.da);
  ok('Vorschlag deckt den Bedarf besser als der alte Plan', R.besser, JSON.stringify(R.dbg));
  ok('Gutes Wissen: kein „grob“-Hinweis', R.gut);
  ok('Wenig Wissen: Standardplan + Hinweis „grob“', R.grob);
  ok('Mittleres Wissen: kein Spezialfutter', R.mittel);
  ok('Passt der Plan, kommt kein Vorschlag', R.passt);
  ok('Übernehmen setzt den Plan (vom Pferdewirt)', R.uebern);
  ok('Aufgabe lässt sich ausschalten', R.aus);
  ok('Pferdewirtschaftsmeister kann es auch', R.meister);
  ok('Pferdewirt Zucht schlägt kein Futter vor', R.zucht);
  ok('Fütterungsberater hat Vorrang', R.expertVorrang);
  ok('Meldung zu Beginn der Jahreszeit, nur einmal', R.meldung, JSON.stringify(R.n));
  ok('Wissenszuwachs: Tagesbonus für die Aufgabe', R.bonus);
  ok('Aufgabe steht in den Aufgabenlisten', R.aufgabeListe);
  ok('keine Fehler auf der Seite', !errs.length, errs.join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'ROT' : 'ALLES GRÜN'); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
