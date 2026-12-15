// PB1e (Etappe PW3, 15.12.2026): Verpaarung im Kalender planen + Deckanfragen beurteilen. Start: node tests/pb1e-test.js (MOTOR=1 für den Motor)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.evaluate(() => { const h = document.getElementById('hinweisBlase'); if (h) h.remove(); }); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = []; const ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6;
    const mk = (name, g, alter, id) => { const P = neuesPferd({ rasse: 'hannoveraner', geschlecht: g, alter, name, id }); P.pflege = erzeugePflege(P); P.werte = P.werte || erzeugeWerte(P); werteErgaenzen(P); return P; };
    const x0 = bewerber('pferdewirt')[0], ma = (id, typ, w, n) => ({ id, typ, name: n, w: true, wissen: { ...x0.wissen, zucht: w }, eig: [], gehalt: x0.gehalt, ab: jzJetzt() - 2, bis: null });
    spiel.mitarbeiter = [ma('pz', 'pferdewirt', 85, 'Zora'), ma('sm', 'stallmeister', 90, 'Meta')];
    spiel.boxen[0].pferd = mk('Stina', 'Stute', 8, 's1'); spiel.boxen[1].pferd = mk('Hans', 'Hengst', 8, 'h1'); aktBox = 0; spiel.aktBox = 0; zeigeStall(); });
  /* 1. Plan anlegen über den Dialog mit echtem Klick */
  const R1 = await pg.evaluate(() => { const S = spiel.boxen[0].pferd, H = spiel.boxen[1].pferd; deckPlanDialog(S, { k: 'eigen', H }); const t = document.getElementById('dlg').textContent; const kn = [...document.querySelectorAll('#dlgKnoepfe button')].map(x => x.textContent); return { t, kn }; });
  ok('Dialog nennt Zeitraum, Berater und Selbstprüfung', /Verpaarung planen/.test(R1.t) && /Zora|Meta/.test(R1.t) && /prüft sich selbst/.test(R1.t), R1.t.slice(0, 200));
  ok('Dialog bietet Natursprung + Besamung zum Planen', R1.kn.some(x => /Natursprung planen/.test(x)) && R1.kn.some(x => /Besamung planen/.test(x)), R1.kn.join('|'));
  await pg.evaluate(() => { [...document.querySelectorAll('#dlgKnoepfe button')].find(x => /Natursprung planen/.test(x.textContent)).click(); });
  await pg.waitForTimeout(300);
  const R2 = await pg.evaluate(() => { const L = spiel.deckPlan || []; const k = kalTermine(jzJetzt()).filter(x => /Geplant:/.test(x.text)); aktenReiter = 'genetik'; deckModus = false; zeigeAkte(); const karte = document.body.innerHTML.indexOf('Geplante Verpaarung') >= 0;
    return { n: L.length, art: L[0] && L[0].art, kal: k.length, karte }; });
  ok('Plan gespeichert (Natursprung)', R2.n === 1 && R2.art === 'natur', JSON.stringify(R2));
  ok('Kalender zeigt den Plan', R2.kal >= 1, JSON.stringify(R2));
  ok('Pferdebuch zeigt „Geplante Verpaarung“', R2.karte);
  /* 2. Zweiter Plan ersetzt den ersten */
  const R3 = await pg.evaluate(() => { const S = spiel.boxen[0].pferd, H = spiel.boxen[1].pferd; deckPlanDialog(S, { k: 'eigen', H }); [...document.querySelectorAll('#dlgKnoepfe button')].find(x => /Besamung planen/.test(x.textContent)).click(); return { n: spiel.deckPlan.length, art: spiel.deckPlan[0].art }; });
  ok('Neuer Plan ersetzt den alten (nie doppelt)', R3.n === 1 && R3.art === 'besamung', JSON.stringify(R3));
  /* 3. Mit Pferdewirt: wird zum Zeitraum gedeckt, Brief danach */
  const R4 = await pg.evaluate(() => { const S = spiel.boxen[0].pferd, P = spiel.deckPlan[0]; P.von = spiel.tag; P.bis = spiel.tag + 6; P.art = 'natur'; S.rosseAb = 0; delete S.gedeckt; delete S.traechtig; deckPlanTag();
    return { gedeckt: !!S.gedeckt, status: P.status, brief: (spiel.post || []).some(x => /Deckplan erledigt/.test(x.betreff)) }; });
  ok('Pferdewirt deckt nach Plan (Stute gedeckt, Plan erledigt)', R4.gedeckt && R4.status === 'erledigt', JSON.stringify(R4));
  ok('Brief „Deckplan erledigt“', R4.brief);
  /* 4. Ohne Pferdewirt: nur Erinnerung */
  const R5 = await pg.evaluate(() => { const S = spiel.boxen[0].pferd; delete S.gedeckt; delete S.traechtig; spiel.deckPlan = []; spiel.mitarbeiter.forEach(m => { m.aus = { deckplan: true }; });
    deckPlanDialog(S, { k: 'eigen', H: spiel.boxen[1].pferd }); const txt = document.getElementById('dlg').textContent; [...document.querySelectorAll('#dlgKnoepfe button')].find(x => /Natursprung planen/.test(x.textContent)).click();
    const P = spiel.deckPlan[0]; P.von = spiel.tag; P.bis = spiel.tag + 6; const v0 = (spiel.post || []).filter(x => /Deckplan: Erinnerung/.test(x.betreff)).length; deckPlanTag(); deckPlanTag();
    const v1 = (spiel.post || []).filter(x => /Deckplan: Erinnerung/.test(x.betreff)).length; return { txt, ein: v1 === v0 + 1, gedeckt: !!S.gedeckt }; });
  ok('Ohne Berater: Hinweis „Erinnerung“ im Dialog', /Erinnerung/.test(R5.txt));
  ok('Ohne Berater: genau eine Erinnerung, nicht selbst gedeckt', R5.ein && !R5.gedeckt, JSON.stringify(R5));
  /* 5. Selbstprüfung: Hengst weg → Meldung, Plan bleibt, nichts eigenmächtig */
  const R6 = await pg.evaluate(() => { const S = spiel.boxen[0].pferd; spiel.mitarbeiter.forEach(m => { delete m.aus; }); spiel.deckPlan = []; deckPlanDialog(S, { k: 'eigen', H: spiel.boxen[1].pferd }); [...document.querySelectorAll('#dlgKnoepfe button')].find(x => /Natursprung planen/.test(x.textContent)).click();
    const P = spiel.deckPlan[0]; P.von = spiel.tag; P.bis = spiel.tag + 6; spiel.boxen[1].pferd = null; deckPlanTag(); const br = (spiel.post || []).find(x => /Änderung nötig/.test(x.betreff));
    return { status: P.status, brief: !!br, bleibt: spiel.deckPlan.length === 1, gedeckt: !!S.gedeckt }; });
  ok('Selbstprüfung: Meldung „Änderung nötig“, Plan bleibt, nicht gedeckt', R6.brief && R6.bleibt && !R6.gedeckt && R6.status === 'problem', JSON.stringify(R6));
  /* 6. Löschen mit echtem Klick */
  const R7 = await pg.evaluate(() => { const S = spiel.boxen[0].pferd; aktenReiter = 'genetik'; deckModus = false; zeigeAkte(); const k = document.querySelector('[data-planweg]'); if (!k) return { k: false }; k.click(); return { k: true, n: (spiel.deckPlan || []).length }; });
  ok('Plan lässt sich mit Klick löschen', R7.k && R7.n === 0, JSON.stringify(R7));
  /* 7. Deckanfragen für eigene Hengste: Beurteilung */
  const R8 = await pg.evaluate(() => { const H = spiel.boxen[1].pferd = (() => { const P = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Hengst', alter: 8, name: 'Hans', id: 'h2' }); P.pflege = erzeugePflege(P); P.werte = P.werte || erzeugeWerte(P); werteErgaenzen(P); return P; })();
    spiel.mitarbeiter.forEach(m => { delete m.aus; }); const mk = (q, rasse, alter, stufe) => ({ id: 'dx' + q + rasse, pid: H.id, hid: aktivHid(), tag: spiel.tag + 3, art: 'natur', gast: false, taxe: dhTaxe(H), besitzer: 'X Y', w: true, stute: { name: 'Gast', rasse, alter, stufe, note: 8, q }, status: 'offen' });
    const gut = mk(0.9, 'hannoveraner', 7, 'Stutbuch I'), schlecht = mk(0.1, 'islaender', 18, 'nicht eingetragen');
    const Ug = dhUrteil(gut, H, spiel.mitarbeiter[0]), Us = dhUrteil(schlecht, H, spiel.mitarbeiter[0]), Um = dhUrteil(schlecht, H, spiel.mitarbeiter[1]);
    spiel.mitarbeiter.push({ ...spiel.mitarbeiter[0], id: 'sx', name: 'Neu', wissen: { ...spiel.mitarbeiter[0].wissen, zucht: 20 } }); const Uw = dhUrteil(gut, H, spiel.mitarbeiter[2]); spiel.mitarbeiter.pop();
    const h = dhUrteilHTML(gut, H); spiel.mitarbeiter.forEach(m => { m.aus = { deckplan: true }; }); const h0 = dhUrteilHTML(gut, H);
    return { gut: Ug.empf, schlecht: Us.empf, mz: Us.zeilen.join(' '), meister: Um.sicher, wenig: Uw.sicher === false, html: /Zusagen/.test(h) && /Einschätzung nach Können/.test(h), aus: h0 === '' }; });
  ok('Gute Stute → „Zusagen“', R8.gut === 'Zusagen', R8.gut);
  ok('Schwache fremde Rasse, alt, ohne Papiere → „Ablehnen“ mit Gründen', R8.schlecht === 'Ablehnen' && /Rasse/.test(R8.mz), R8.schlecht + ' ' + R8.mz);
  ok('Zu wenig Wissen: ehrlich „nicht sicher“', R8.wenig);
  ok('Karte im Brief + Aufgabe aus: nichts', R8.html && R8.aus);
  /* 8. Erinnerungen (PW3 Punkt 1) */
  const R9 = await pg.evaluate(() => { spiel.mitarbeiter.forEach(m => { delete m.aus; }); spiel.mitarbeiter[0].wissen.zucht = 100; spiel.mitarbeiter[1].wissen.zucht = 100; const S = spiel.boxen[0].pferd; delete S.gedeckt; delete S.traechtig;
    const n = () => (spiel.post || []).filter(x => /Zuchtplanung: Erinnerungen/.test(x.betreff)).length; const n0 = n();
    S.gedeckt = { vater: spiel.boxen[1].pferd, art: "natur", tag: spiel.tag - 2, seit: spiel.tag - 2 }; eriTag(); const n1 = n(); eriTag(); const n2 = n();
    const txt = (spiel.post || []).filter(x => /Zuchtplanung: Erinnerungen/.test(x.betreff)).slice(-1)[0]; const tu = txt && /Trächtigkeitsuntersuchung fällig/.test(txt.text);
    delete S.gedeckt; spiel.post = spiel.post.filter(x => !/Zuchtplanung: Erinnerungen/.test(x.betreff)); S.traechtig = { vater: spiel.boxen[1].pferd, geburt: jzJetzt() + 1, sicher: true }; eriTag(); const n3 = n(); const ab = (spiel.post.filter(x => /Zuchtplanung: Erinnerungen/.test(x.betreff)).slice(-1)[0] || { text: "" }).text.includes("Abfohlbox");
    spiel.mitarbeiter.forEach(m => { m.aus = { erinnerung: true }; }); delete S.eriV; S.gedeckt = { vater: spiel.boxen[1].pferd, art: "natur", tag: spiel.tag - 3, seit: spiel.tag - 3 }; eriTag(); const n4 = n();
    const P = { k: "station", H: spiel.boxen[1].pferd }; const o = dpOptionen(P);
    return { tu, einmal: n1 === n0 + 1 && n2 === n1, ab: ab, aus: n4 <= n3, station: o.length === 1 && o[0].jz === jzJetzt() }; });
  ok("Erinnerung: Trächtigkeitsuntersuchung, genau einmal", R9.tu && R9.einmal, JSON.stringify(R9));
  ok("Erinnerung: Abfohlbox vor der Geburt", R9.ab, JSON.stringify(R9));
  ok("Erinnerung: Aufgabe aus – nichts", R9.aus);
  ok("Deckstation-Plan nur für die laufende Jahreszeit", R9.station);
  /* 9. Körung/SLP-Erinnerung */
  const R10 = await pg.evaluate(() => { spiel.mitarbeiter.forEach(m => { delete m.aus; }); spiel.mitarbeiter[0].wissen.zucht = 100; spiel.mitarbeiter[1].wissen.zucht = 100; spiel.post = (spiel.post || []).filter(x => !/Zuchtplanung: Erinnerungen/.test(x.betreff));
    const H = neuesPferd({ rasse: "hannoveraner", geschlecht: "Hengst", alter: 4, name: "Kor", id: "hk" }); H.pflege = erzeugePflege(H); H.werte = H.werte || erzeugeWerte(H); werteErgaenzen(H); spiel.boxen[3].pferd = H; delete H.eriV;
    spiel.turniere = [{ art: "koerung", tag: spiel.tag + 3, name: "Körung Test", nennung: [], pruef: [{ zb: "koer" }] }]; const alt = zbSperre; zbSperre = () => ""; eriTag(); zbSperre = alt;
    const br = (spiel.post || []).filter(x => /Zuchtplanung: Erinnerungen/.test(x.betreff)).slice(-1)[0]; return { ok: !!br && /Körung am/.test(br.text) && /Kor/.test(br.text), t: br ? br.text.slice(0, 200) : "" }; });
  ok("Erinnerung: Körung für einen Hengst", R10.ok, R10.t);
  ok('keine Fehler auf der Seite', !errs.length, errs.join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'ROT' : 'ALLES GRÜN'); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
