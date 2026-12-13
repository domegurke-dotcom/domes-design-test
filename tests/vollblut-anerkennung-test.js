// Vollblut-Hengstanerkennung (Direktorium Nr. 32) + Gruppenrennen (11.12.2026). Start: NODE_PATH=... node tests/vollblut-anerkennung-test.js   (MOTOR=1 für den Motor)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(900);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(500);
  const R = await pg.evaluate(() => { const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || ''))); document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true;
    const neu = (r, g, a, n) => { const p = neuesPferd({ rasse: r, geschlecht: g, alter: a, name: n }); p.pflege = erzeugePflege(p); try { ahnenFuellen(p); } catch (x) {} return p; };
    // Gruppenrennen im Kalender: Frühling ohne, Sommer mit
    const gr = () => (spiel.turniere || []).filter(t => t.art === 'renntag').flatMap(t => t.pruef.map(x => ({ x, D: datum(t.tag) }))).filter(o => /^Gruppe I/.test(o.x.name));
    let n = 0; while (datum().s !== 1 && n < 60) { spiel.tag++; n++; } turnierKalender(); while (datum().s !== 2 && n < 120) { spiel.tag++; n++; } turnierKalender();
    const G = gr(); ok('Gruppenrennen im Sommer/Herbst im Turnierkalender', G.length >= 3 && G.every(o => o.D.s === 1 || o.D.s === 2), G.length + ' ' + JSON.stringify(G.slice(0, 3).map(o => [o.x.name, o.D.s])));
    ok('Gruppe I hat 70.000 € Preisgeld, nur Vollblut ab 3 J.', G.some(o => /^Gruppe I \(/.test(o.x.name) && o.x.preis === 70000 && o.x.ab === 12 && o.x.rassen[0] === 'vollblut'), JSON.stringify(G.map(o => o.x.name.slice(0, 30))));
    // Anerkennung
    const V = neu('vollblut', 'Hengst', 5, 'Turf'); V.anteile = { vollblut: 100 }; spiel.boxen[0].pferd = V; const zul = !!hengstZulassung(V); if (!zul) out.push('  Diagnose: Mischling ' + istMischling(V) + ', Eltern bekannt ' + zbElternBekannt(V) + ', Alter ' + alterJZ(V) + ', ab ' + HENGST.vollblut.ab); ok('Vollbluthengst ist Deckhengst (Fohlen werden auch ohne Anerkennung eingetragen)', zul);
    let E = hengstEhren(V).find(x => x.k === 'vbanerk'); ok('Titel „Anerkannter Deckhengst“ angeboten, ohne Gruppenplatz nicht erfüllt', E && !E.ok && E.auto, JSON.stringify(E && E.b));
    V.erfolge = [{ disz: 'galopprennen', pruef: 'Gruppe II (Englisches Vollblut) · 2.000 m', platz: 2, geld: 8000 }];
    const tn = typNote(V); E = hengstEhren(V).find(x => x.k === 'vbanerk'); ok('mit Gruppe-II-Platz 2: Rennleistung erfüllt, Exterieur je nach Typnote (' + tn + ')', E && E.b[0][0] && E.ok === (tn >= 6), JSON.stringify(E && E.b));
    V.erfolge = [{ disz: 'galopprennen', pruef: 'Listenrennen (Englisches Vollblut) · 1.600 m', platz: 1, geld: 8000 }]; E = hengstEhren(V).find(x => x.k === 'vbanerk'); ok('Listenrennen-Sieg reicht nicht', E && !E.b[0][0]);
    V.kinder = []; for (let i = 0; i < 10; i++) { const k = neu('vollblut', i % 2 ? 'Stute' : 'Hengst', 4, 'VK' + i); k.erfolge = i < 7 ? [{ disz: 'galopprennen', pruef: 'Ausgleich III', platz: i < 4 ? 2 : 6, geld: 100 }] : []; V.kinder.push(k); }
    E = hengstEhren(V).find(x => x.k === 'vbanerk'); ok('Nachkommen-Weg: 10 ab 3 J., 7 gelaufen, 4 unter den ersten 3 → erfüllt (ohne Exterieur-Hürde)', E && E.ok, JSON.stringify(E && E.b));
    while (!(datum().s === 0 && datum().t === 1) && n < 400) { spiel.tag++; n++; } hengstFristTag();
    ok('Frühling Tag 1: anerkannt, Brief vom Direktorium', !!(V.hb && V.hb.titel && V.hb.titel.vbanerk) && spiel.post.some(x => /Anerkannter Deckhengst/.test(x.text || '')), JSON.stringify(V.hb));
    ok('Titel steht in den Papieren', hengstTitelNamen(V).some(t => /Anerkannter Deckhengst/.test(t)));
    ok('Araber bekommt keine Vollblut-Anerkennung', !hengstEhren(neu('araber', 'Hengst', 8, 'A')).some(x => x.k === 'vbanerk'));
    // Hannoveraner Hengstbuch Ib (11.12.)
    const HO = neu('holsteiner', 'Hengst', 6, 'Holli'); HO.anteile = { holsteiner: 100 }; HO.hb = { s: 'end' }; const HA = neu('hannoveraner', 'Hengst', 6, 'Hanno'); HA.hb = { s: 'end' }; const HV = neu('holsteiner', 'Hengst', 3, 'Jung'); HV.hb = { s: 'vorl' };
    ok('Holsteiner (endgültig gekört): „Hannoveraner Hengstbuch Ib“', /Hengstbuch Ib/.test(hengstText(HO)), hengstText(HO) + ' zul ' + JSON.stringify(hengstZulassung(HO)));
    ok('Hannoveraner selbst und vorläufig gekörter Holsteiner: kein Ib', !/Hengstbuch Ib/.test(hengstText(HA)) && !/Hengstbuch Ib/.test(hengstText(HV)));
    spiel.boxen[1].pferd = HO; hengstVerbandDialog(HO, () => {}); ok('Zuchtverband-Fenster zeigt Hengstbuch Ib', /Hengstbuch Ib/.test(document.getElementById('dlg').innerText));
    // FN-Leistungspunkte (11.12.)
    const FH = neu('hannoveraner', 'Hengst', 6, 'Punktesammler'); FH.anteile = { hannoveraner: 100 }; FH.hb = { s: 'vorl' }; spiel.boxen[2].pferd = FH;
    FH.erfolge = [{ art: 'championat', disz: 'springen', stufe: 2, platz: 6, plaziert: true }, { disz: 'springen', stufe: 4, platz: 2 }, { disz: 'springen', stufe: 4, platz: 1 }];
    ok('Hannoveraner vorläufig: Leistungspunkte 9 von 10 im Text', /Leistungspunkte aus dem Sport: 9 von 10/.test(hengstText(FH)), hengstText(FH));
    fnLpTag(); ok('mit 9 Punkten bleibt er vorläufig', FH.hb.s === 'vorl');
    FH.erfolge.push({ disz: 'dressur', stufe: 4, platz: 3 }); const vor = spiel.post.length; fnLpTag();
    ok('11 Punkte → endgültig im Hengstbuch I, mit Brief', FH.hb.s === 'end' && FH.hb.lpWeg === 'sport' && spiel.post.length > vor, JSON.stringify(FH.hb));
    const FJ = neu('trakehner', 'Hengst', 4, 'Jungspund'); FJ.anteile = { trakehner: 100 }; FJ.hb = { s: 'vorl' }; FJ.erfolge = [{ art: 'championat', disz: 'dressur', stufe: 2, platz: 1, plaziert: true }, { art: 'championat', disz: 'dressur', stufe: 2, platz: 2, plaziert: true }];
    ok('4-Jähriger: höchstens 8 Punkte anrechenbar', fnLp(FJ).punkte === 8 && /höchstens 8/.test(hengstText(FJ)), JSON.stringify(fnLp(FJ)));
    ok('Haflinger bekommt keine FN-Punkte-Zeile', (() => { const X = neu('haflinger', 'Hengst', 4, 'H'); X.hb = { s: 'vorl' }; return !/Leistungspunkte aus dem Sport/.test(hengstText(X)); })());
    return out.join('\n'); });
  console.log(R); console.log('Seitenfehler:', errs.join(' ; ') || 'keine'); await b.close();
})();
