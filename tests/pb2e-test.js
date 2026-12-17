// PB2e (Etappe PW7 Punkt 5): Lagerkontrolle / Futterbeschaffung. Start: node tests/pb2e-test.js (MOTOR=1 für den Motor)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = []; const ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const R = await pg.evaluate(() => { const R = {}; document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6;
    const x0 = bewerber('pferdewirt')[0], ma = (id, typ, w, n) => ({ id, typ, name: n, w: false, wissen: { ...x0.wissen, futter: w }, eig: [], gehalt: x0.gehalt, ab: jzJetzt() - 2, bis: null });
    while (spiel.boxen.length < 4) spiel.boxen.push(JSON.parse(JSON.stringify(spiel.boxen[0]))); spiel.boxen.forEach(b => { b.pferd = null; delete b.fohlen; });
    [0, 1, 2].forEach(i => { const q = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 8, name: 'Pferd' + i, id: 'p' + i }); q.pflege = erzeugePflege(q); werteErgaenzen(q); spiel.boxen[i].pferd = q; spiel.boxen[i].tot = false; });
    const F = futterkammer(), V = futterVerbrauchTag(); R.verbrauch = V.raufutter > 0;
    const setze = (l, tage) => { spiel.mitarbeiter = l; l.forEach(maErgaenzen); spiel.post = []; F.liefer = []; F.lk = null; Object.keys(F.lager).forEach(k => { if (!FUTTER[k] || !FUTTER[k].stueck) F.lager[k] = 0; });
      const V2 = futterVerbrauchTag(); Object.entries(V2.je).forEach(([k, t]) => { if (FUTTER[k] && !FUTTER[k].stueck) F.lager[k] = t * tage; }); };
    const post = () => spiel.post.filter(x => /Futter nachbestellen/.test(x.betreff));
    const hs = ma('hs1', 'pferdewirtHS', 40, 'Hans'), hs2 = ma('hs2', 'pferdewirtHS', 80, 'Hubert'), sb = ma('sb1', 'stallbursche', 20, 'Bernd'), sm = ma('sm1', 'stallmeister', 60, 'Meta');
    /* 1 ohne Pferdewirt: keine Meldung */
    setze([sb], 3); lkTag(); R.ohne = post().length === 0;
    /* 2 mit HS, Vorrat knapp: Vorschlag-Brief mit Knopf, nichts bestellt */
    setze([hs], 3); const g0 = spiel.geld; lkTag(); const P = post(); R.brief = P.length === 1 && P[0].aktion && P[0].aktion.typ === 'lkBestellen' && P[0].aktion.liste.length > 0; R.nichtAllein = spiel.geld === g0 && !(F.liefer || []).length;
    R.text = P.length && /nachbestellen/.test(P[0].text) && /ohne \{dein\|Ihr\} Ja|ohne Ihr Ja|ohne dein Ja/.test(P[0].text.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (m, a, b2) => b2)) || (P.length && /nichts ohne/.test(P[0].text));
    R.menge = P.length && P[0].aktion.liste.every(x => x.menge >= 5 && x.menge % 5 === 0);
    R.tag = P.length && !!hs.aufgTag && hs.aufgTag.k.includes('lagerkontrolle');
    /* 3 nicht jeden Tag dieselbe Meldung */
    lkTag(); R.einmal = post().length === 1;
    /* 4 Knopf: bestellt, Lieferung morgen, Geld weg, Knopf weg */
    const br = P[0]; const K = JSON.parse(JSON.stringify(briefAktionHTML(br).length)); R.knopfDa = /lk-ja/.test(briefAktionHTML(br)) && /lk-nein/.test(briefAktionHTML(br));
    const g1 = spiel.geld; briefAktionAus({ dataset: { baktion: 'lk-ja', bid: br.id } }, br, br.aktion, () => { });
    R.bestellt = (F.liefer || []).length > 0 && spiel.geld < g1 && /Bestellt/.test(br.aktion.antwort || ''); R.knopfWeg = !/lk-ja/.test(briefAktionHTML(br));
    R.lieferTag = (F.liefer || []).every(x => x.tag === spiel.tag + 1);
    /* 5 nach Lieferung kein Alarm mehr */
    spiel.tag++; futterLieferung(); spiel.post = []; lkTag(); R.ruhig = post().length === 0;
    /* 6 Nicht jetzt: kommt wieder */
    setze([hs], 3); lkTag(); const b6 = post()[0]; briefAktionAus({ dataset: { baktion: 'lk-nein', bid: b6.id } }, b6, b6.aktion, () => { }); spiel.post = []; lkTag(); R.wieder = post().length === 1;
    /* 7 Wissen: hohes Wissen meldet früher (mehr Tage Vorrat reichen nicht), größere Menge */
    setze([hs], 9); spiel.post = []; lkTag(); const wenig = post().length; setze([hs2], 9); lkTag(); const viel = post(); R.frueh = wenig === 0 && viel.length === 1;
    setze([hs], 3); lkTag(); const m1 = post()[0].aktion.liste.reduce((a, x) => a + x.menge, 0); setze([hs2], 3); lkTag(); const m2 = post()[0].aktion.liste.reduce((a, x) => a + x.menge, 0); R.gross = m2 > m1;
    /* 8 Meister springt ein, wenn kein Pferdewirt Haltung */
    setze([sm], 3); lkTag(); R.meister = post().length === 1;
    /* 9 Platz: Vorschlag passt ins Lager (nie mehr als frei) */
    setze([hs2], 1); F.lager.heu = 0; const fr = lagerPlatzMax('lager') - lagerBelegt('lager'); const Vs = lkVorschlag(hs2); const sumLager = Vs.liste.filter(x => lagerOrt(x.k) === 'lager').reduce((a, x) => a + x.menge, 0); R.platz = sumLager <= fr + 1e-6;
    /* 10 Lager zu klein: Hinweis */
    setze([hs2], 1); const alt = F.lagerMax; F.lagerMax = 30; spiel.post = []; F.lk = null; lkTag(); const hin = spiel.post.map(x => x.text).join(' '); R.klein = /zu wenig Platz/.test(hin); F.lagerMax = alt;
    /* 11 Verderb: zu viel Heu */
    setze([hs2], 3); const Vj = futterVerbrauchTag(); const hk = Object.keys(Vj.je).find(k => VERDERB_SORTEN.includes(k)); if (hk) { F.lager[hk] = Vj.je[hk] * 60; F.lagerMax = Math.max(F.lagerMax, 1e5); spiel.post = []; F.lk = null; F.lager.mineral = 1e3; lkTag(); R.verderb = /verdirbt/.test(spiel.post.map(x => x.text).join(' ')); } else R.verderb = true;
    /* 12 Tutorial: still; Listen */
    spiel.tutorial = true; setze([hs], 3); lkTag(); R.tut = post().length === 0; spiel.tutorial = false;
    R.liste = ['pferdewirtHS', 'stallmeister'].every(t => MA_AUFGABEN_TYP[t].includes('lagerkontrolle')) && !MA_AUFGABEN_TYP.stallbursche.includes('lagerkontrolle') && !!MA_AUFGABEN.lagerkontrolle && !!AUFG_BEREICH.lagerkontrolle;
    /* 13 ganze Nacht läuft */
    setze([hs], 3); try { naechsteNacht(); R.nacht = true; } catch (e) { R.nacht = String(e); }
    return R; });
  ok('Verbrauch wird berechnet', R.verbrauch); ok('Ohne Pferdewirt keine Lager-Meldung', R.ohne);
  ok('Brief mit Vorschlag und Knopf', R.brief, ''); ok('Er bestellt nie allein', R.nichtAllein); ok('Text sagt „nicht ohne dein Ja“', !!R.text); ok('Mengen in 5-kg-Schritten', R.menge); ok('Aufgabe zählt für den Tagesbonus', R.tag);
  ok('Dieselbe Meldung nicht jeden Tag', R.einmal); ok('Knöpfe Bestellen/Nicht jetzt da', R.knopfDa); ok('Bestellen: Lieferung, Geld weg', R.bestellt); ok('Danach kein Bestell-Knopf mehr', R.knopfWeg); ok('Lieferung morgen früh', R.lieferTag);
  ok('Nach der Lieferung Ruhe', R.ruhig); ok('„Nicht jetzt“: kommt wieder', R.wieder); ok('Hohes Futter-Wissen meldet früher', R.frueh); ok('… und kauft größer ein', R.gross);
  ok('Meister springt ein', R.meister); ok('Vorschlag passt ins Lager', R.platz); ok('Zu kleines Lager wird gemeldet', R.klein); ok('Verderb-Hinweis bei Überfluss', R.verderb); ok('Tutorial: still', R.tut); ok('Aufgabe in den Listen, Stallbursche nicht', R.liste);
  ok('Eine ganze Nacht läuft', R.nacht === true, String(R.nacht)); ok('keine Fehler auf der Seite', !errs.length, errs.join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'ROT' : 'ALLES GRÜN'); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
