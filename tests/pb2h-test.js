// PB2h (Etappe PW7): Abfohlbox-Aufgabe. Start: node tests/pb2h-test.js (MOTOR=1 für den Motor)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = []; const ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const R = await pg.evaluate(() => { const R = {}; const JETZT = jzJetzt() + 1; document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6; spiel.tutorial = false;
    const x0 = bewerber('pferdewirt')[0], ma = (id, typ, k, n) => ({ id, typ, name: n, w: false, wissen: { ...x0.wissen, zucht: k }, eig: [], gehalt: x0.gehalt, ab: jzJetzt() - 2, bis: null });
    while (spiel.boxen.length < 6) spiel.boxen.push(JSON.parse(JSON.stringify(spiel.boxen[0])));
    const setup = (abfFrei) => { spiel.boxen.forEach(b => { b.pferd = null; b.tot = false; delete b.fohlen; delete b.abfohl; delete b.quar; delete b.gesperrt; delete b.paddock; delete b.offen; });
      if (abfFrei) spiel.boxen[5].abfohl = true;
      const q = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 8, name: 'Stella', id: 'q1' }); q.pflege = erzeugePflege(q); werteErgaenzen(q);
      q.traechtig = { vater: { name: 'V', rasse: 'hannoveraner', id: 'vv' }, seit: jzJetzt() - 3, geburt: jzJetzt() + 1 }; spiel.boxen[0].pferd = q; spiel.post = []; spiel.mitarbeiter = []; return q; };
    const HS = ma('hs1', 'pferdewirtHS', 60, 'Hans'), PZ = ma('pz1', 'pferdewirt', 50, 'Petra');
    const brf = re => (spiel.post || []).filter(x => re.test(x.betreff)).length;
    /* ohne Pferdewirt */
    let q = setup(true); abfAuto(JETZT); R.ohneBleibt = spiel.boxen[0].pferd === q && !spiel.boxen[5].pferd; R.hinweis = brf(/fohlt bald ab/) === 1; const h = (spiel.post || []).find(x => /fohlt bald ab/.test(x.betreff)); R.hinweisText = h && /Abfohlbox/.test(h.text) && /frei/.test(h.text) && /Pferdewirt/.test(h.text); abfAuto(JETZT); R.einmal = brf(/fohlt bald ab/) === 1;
    /* ohne freie Abfohlbox */
    q = setup(false); abfAuto(JETZT); const h2 = (spiel.post || []).find(x => /fohlt bald ab/.test(x.betreff)); R.keineFrei = h2 && /keine freie Abfohlbox|gerade nicht/.test(h2.text);
    /* mit Pferdewirt Haltung und Service */
    q = setup(true); spiel.mitarbeiter = [HS]; maErgaenzen(HS); abfAuto(JETZT); R.zieht = spiel.boxen[5].pferd === q && spiel.boxen[5].abfohl === true; R.briefIn = brf(/in der Abfohlbox/) === 1; R.keinHinweis = brf(/fohlt bald ab/) === 0; R.bonus = !!HS.aufgTag && HS.aufgTag.k.includes('abfohlbox');
    /* Pferdewirt Zucht + Meister */
    q = setup(true); spiel.mitarbeiter = [PZ]; maErgaenzen(PZ); abfAuto(JETZT); R.zucht = spiel.boxen[5].pferd === q;
    q = setup(true); const SM = ma('sm1', 'stallmeister', 80, 'Meike'); spiel.mitarbeiter = [SM]; maErgaenzen(SM); abfAuto(JETZT); R.meister = spiel.boxen[5].pferd === q;
    /* Aufgabe aus */
    q = setup(true); HS.aus = { abfohlbox: true }; spiel.mitarbeiter = [HS]; abfAuto(JETZT); R.aus = spiel.boxen[0].pferd === q && brf(/fohlt bald ab/) === 1; delete HS.aus;
    /* Stallbursche kann es nicht */
    q = setup(true); const SB = ma('sb1', 'stallbursche', 40, 'Sven'); spiel.mitarbeiter = [SB]; maErgaenzen(SB); abfAuto(JETZT); R.sb = spiel.boxen[0].pferd === q;
    /* Auszug: ohne Pferdewirt Hinweis, mit Pferdewirt Umzug */
    q = setup(true); delete q.traechtig; spiel.boxen[0].pferd = null; spiel.boxen[5].pferd = q; delete spiel.boxen[5].fohlen; spiel.post = []; abfAuto(JETZT); R.ausOhne = spiel.boxen[5].pferd === q && brf(/zurück in eine normale Box/) === 1;
    spiel.post = []; spiel.mitarbeiter = [HS]; abfAuto(JETZT); R.ausMit = !spiel.boxen[5].pferd && spiel.boxen.some((x, i) => i < 5 && x.pferd === q);
    /* Pensionsstute: gleiche Regel (ohne Pferdewirt Hinweis) */
    q = setup(true); q.einsteller = 'e1'; spiel.einsteller = spiel.einsteller || []; abfAuto(JETZT); R.pension = spiel.boxen[0].pferd === q;
    /* Tutorial: Automatik wie früher */
    q = setup(true); spiel.tutorial = true; abfAuto(JETZT); R.tut = spiel.boxen[5].pferd === q; spiel.tutorial = false;
    /* Stute mit Fohlen bleibt, bis der Platz gebraucht wird */
    q = setup(true); spiel.boxen[5].pferd = neuesPferd({ rasse: "hannoveraner", geschlecht: "Stute", alter: 9, name: "Mama", id: "m1" }); spiel.boxen[5].pferd.pflege = erzeugePflege(spiel.boxen[5].pferd); werteErgaenzen(spiel.boxen[5].pferd);
    const fo = neuesPferd({ rasse: "hannoveraner", geschlecht: "Stute", alter: 0, name: "Klein", id: "f1" }); spiel.boxen[5].fohlen = fo; spiel.mitarbeiter = [HS]; maErgaenzen(HS); const mama = spiel.boxen[5].pferd;
    delete q.traechtig; spiel.boxen[0].pferd = null; spiel.post = []; abfAuto(JETZT); R.bleibt = spiel.boxen[5].pferd === mama && spiel.boxen[5].fohlen === fo && brf(/zurück in eine normale/) === 0;
    spiel.boxen[0].pferd = q; q.traechtig = { vater: { name: "V", rasse: "hannoveraner", id: "vv" }, seit: jzJetzt() - 3, geburt: jzJetzt() + 1 }; spiel.post = []; abfAuto(JETZT);
    const ni = spiel.boxen.findIndex(x => x.pferd === mama); R.platz = ni >= 0 && ni !== 5 && !spiel.boxen[ni].abfohl && spiel.boxen[ni].fohlen === fo && spiel.boxen[5].pferd === q && brf(/mit Fohlen: in eine normale Box/) === 1;
    /* ohne Pferdewirt: Hinweis nennt die Belegung */
    q = setup(true); spiel.boxen[5].pferd = mama; spiel.boxen[5].fohlen = fo; spiel.mitarbeiter = []; abfAuto(JETZT); const hb = (spiel.post || []).find(x => /fohlt bald ab/.test(x.betreff)); R.belegtHinweis = !!hb && /Mama/.test(hb.text) && /mit Fohlen belegt/.test(hb.text) && spiel.boxen[5].pferd === mama;
    /* Wohlbefinden (PB2h3) */
    { const w0 = p => p.pflege.wohl, m = spiel.boxen[5].pferd = neuesPferd({ rasse: "hannoveraner", geschlecht: "Stute", alter: 9, name: "Wo", id: "w9" }); m.pflege = erzeugePflege(m); werteErgaenzen(m); m.stockmass = 150;
      const fo2 = neuesPferd({ rasse: "hannoveraner", geschlecht: "Stute", alter: 0, name: "Wf", id: "w8" }); fo2.pflege = erzeugePflege(fo2);
      const bx = spiel.boxen[5]; bx.fohlen = fo2; bx.abfohl = true; delete bx.geb; const t = (p) => { p.pflege.wohl = 50; const v = p.pflege.wohl; boxWohl(p, bx); return Math.round((p.pflege.wohl - v) * 10) / 10; };
      const gid = (gebaeude().find(g => g.typ === "stall") || {}).gid, st = gebaeude().find(g => g.gid === gid), gr0 = st.gr; bx.geb = gid; st.gr = "c";
      bx.abfohl = false; const basis = t(m); bx.abfohl = true; R.wAbf = Math.round((t(m) - basis) * 10) / 10; R.wFoh = (() => { fo2.pflege.wohl = 50; boxWohl(m, bx); return Math.round((fo2.pflege.wohl - 50) * 10) / 10; })();
      bx.abfohl = false; st.gr = "b"; R.wEng = Math.round((t(m) - basis) * 10) / 10; st.gr = "c"; R.wWeit = Math.round((t(m) - basis) * 10) / 10; st.gr = gr0; if (gr0 === undefined) delete st.gr; }
    /* Listen */
    R.liste = ['pferdewirt', 'pferdewirtHS', 'stallmeister'].every(t => MA_AUFGABEN_TYP[t].includes('abfohlbox')) && !MA_AUFGABEN_TYP.stallbursche.includes('abfohlbox') && !MA_AUFGABEN_TYP.pfleger.includes('abfohlbox');
    q = setup(true); spiel.mitarbeiter = []; try { R.nacht = false; naechsteNacht(); R.nacht = true; } catch (e) { R.nacht = e.message; }
    return R; });
  ok('Ohne Pferdewirt zieht die Stute nicht um', R.ohneBleibt); ok('Hinweis „fohlt bald ab“ genau einmal', R.hinweis && R.einmal); ok('Hinweis nennt freie Abfohlbox + Pferdewirt', R.hinweisText); ok('Ohne freie Abfohlbox: Hinweis darauf', R.keineFrei);
  ok('Pferdewirt Haltung/Service bringt sie in die Abfohlbox', R.zieht); ok('Brief „in der Abfohlbox“', R.briefIn); ok('Dann kein Hinweis', R.keinHinweis); ok('Aufgabe zählt für den Tagesbonus', R.bonus);
  ok('Pferdewirt Zucht kann es', R.zucht); ok('Meister kann es', R.meister); ok('Aufgabe ausgeschaltet = Hinweis statt Umzug', R.aus); ok('Stallbursche kann es nicht', R.sb);
  ok('Auszug ohne Pferdewirt: Hinweis', R.ausOhne); ok('Auszug mit Pferdewirt: Umzug', R.ausMit); ok('Pensionsstute gleiche Regel', R.pension); ok('Tutorial: wie früher automatisch', R.tut); ok('Stute mit Fohlen bleibt in der Abfohlbox', R.bleibt); ok('… zieht erst um, wenn der Platz gebraucht wird (samt Fohlen)', R.platz); ok('Ohne Pferdewirt: Hinweis nennt die Belegung', R.belegtHinweis); ok('Abfohlbox: Stute +0,5', R.wAbf === 0.5, R.wAbf); ok('Abfohlbox: Fohlen +0,5', R.wFoh === 0.5, R.wFoh); ok('Normale Box zu eng für Stute mit Fohlen: −0,5', R.wEng <= -0.5, R.wEng); ok('Große Box: kein Abzug', R.wWeit >= 0, R.wWeit); ok('Aufgabe nur in den richtigen Listen', R.liste);
  ok('Eine ganze Nacht läuft', R.nacht === true, String(R.nacht)); ok('keine Fehler auf der Seite', !errs.length, errs.join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'ROT' : 'ALLES GRÜN'); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
