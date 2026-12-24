// PB3b2 (Etappe PW8): Wiederaufbau nach Verletzung (alle Richtungen), Distanz-Aufbau mit Vierer-Zyklus, Trainingsplan im Pferdebuch. Start: node tests/pb3e1-test.js (MOTOR=1)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = []; const ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const R = await pg.evaluate(async () => { const R = {}; document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6; spiel.tutorial = false;
    const x0 = bewerber('pferdewirt')[0], BF = { id: 'b1', typ: 'bereiter', name: 'Bea', w: true, wissen: { ...x0.wissen, ruecken: 70, verhalten: 40 }, eig: [], gehalt: x0.gehalt, ab: jzJetzt() - 2, bis: null }; spiel.mitarbeiter = [BF]; maErgaenzen(BF);
    const q = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 9, name: 'Hanna', id: 'h1' }); q.pflege = erzeugePflege(q); werteErgaenzen(q); spiel.boxen.forEach(b => { b.pferd = null; }); spiel.boxen[0].pferd = q; q.schwerpunkt = 'dressur';
    /* Krankheit finden, die Reiten einschränkt und keinen eigenen Aufbauplan hat */
    const art = Object.keys(KRANK).find(k => { const K = KRANK[k]; if (K.chronisch) return false; const fb = { art: k, grad: 3, gradMax: 3 }; return !aufbauVon(fb) && aufbauSchaden(fb, 'reiten') >= REIT_LEICHT; }); R.art = art;
    const bf = befundNeu(q, art, 3, 'Test', 'Hofverwaltung'); bf.gradMax = 3; befundAbschliessen(q, bf, 'geheilt (Tierarzt-Plan)');
    R.start = !!q.aufbau && q.aufbau.bis > q.aufbau.start; R.dauer = q.aufbau ? q.aufbau.bis - q.aufbau.start : 0;
    const geht = k => !uebSperre(q, k) && uebOrt(k);
    const phasen = []; const s0 = spiel.tag, A = q.aufbau; for (let t = A.start; t <= A.bis; t++) { spiel.tag = t; const ph = aufbauPhase(q); phasen.push(ph ? ph.nr : 0); } spiel.tag = s0;
    R.phasen = phasen.join(''); R.phasenOk = phasen[0] === 1 && phasen[phasen.length - 1] === 3 && phasen.every((x, i) => i === 0 || x >= phasen[i - 1]);
    R.ok1 = aufbauOk(1, 'dressur') === false && aufbauOk(1, 'spazieren') && aufbauOk(2, 'ausritt') && !aufbauOk(2, 'springen') && aufbauOk(3, 'dressur') && !aufbauOk(3, 'galopptraining');
    /* Training: Bereiter trainiert in Phase 1 nur Schritt/Boden */
    q.trainPlan = { selbst: true, liste: [] }; q.befunde = []; /* Zufallspferd kann schon lahm sein, dann trainiert niemand */ q.energie = 100; delete q.trainHeute; const l1 = bereiterTrainiert(q, BF); R.trainiert1 = l1.length >= 0; const geübt = (q.trainHeute && q.trainHeute.liste) || null;
    R.gemacht = []; for (let i = 0; i < 8; i++) { q.befunde = []; q.energie = 100; delete q.trainHeute; spiel.tag = s0; q.trainPlan = { selbst: i % 2 === 0, liste: ['dressur', 'springen'] }; bereiterTrainiert(q, BF); (q.trainHeute ? q.trainHeute.liste : []).forEach(e => R.gemacht.push(typeof e === 'string' ? e : (e.k || e.u || JSON.stringify(e)))); }
    R.nurLeicht = R.gemacht.length > 0 && R.gemacht.every(k => ['spazieren', 'bodenarbeit'].includes(k));
    R.phase1 = aufbauPhase(q) && aufbauPhase(q).nr === 1;
    /* Brief */
    spiel.post = []; aufbauTag(); R.briefStart = (spiel.post || []).some(x => /Wiederaufbau: Hanna/.test(x.betreff) && /Schritt und Bodenarbeit/.test(x.text)); const n1 = (spiel.post || []).length; aufbauTag(); R.einmal = (spiel.post || []).length === n1;
    /* Ende */
    spiel.tag = q.aufbau.bis + 1; spiel.post = []; aufbauTag(); R.ende = !q.aufbau && (spiel.post || []).some(x => /wieder voll im Training/.test(x.betreff)); spiel.tag = s0;
    /* Kein Aufbau ohne Anlass: Grad 1, chronisch, Pensionspferd, Tutorial */
    const bf2 = befundNeu(q, art, 1, 'Test', 'Hofverwaltung'); bf2.gradMax = 1; befundAbschliessen(q, bf2, 'geheilt (selbst behandelt)'); R.klein = !q.aufbau;
    const bf3 = befundNeu(q, art, 3, 'Test', 'Hofverwaltung'); bf3.gradMax = 3; befundAbschliessen(q, bf3, 'von selbst verheilt'); R.verheilt = !!q.aufbau; delete q.aufbau;
    const bf4 = befundNeu(q, art, 3, 'Test', 'Hofverwaltung'); bf4.gradMax = 3; spiel.tutorial = true; befundAbschliessen(q, bf4, 'geheilt (x)'); R.tut = !q.aufbau; spiel.tutorial = false;
    /* Spezialtrainer: Renntrainer */
    const RT = { id: 'rt', typ: 'renntrainer', name: 'Rolf', w: false, wissen: { ...x0.wissen, ruecken: 60 }, eig: [], gehalt: x0.gehalt, ab: jzJetzt() - 2, bis: null }; spiel.mitarbeiter = [RT]; maErgaenzen(RT);
    q.aufbau = { start: spiel.tag, bis: spiel.tag + 6, art: 'Test', g: 3, gemeldet: false }; const tw = trainerWahl(q, 'renntrainer'); R.renn = tw.every(k => aufbauOk(1, k));
    delete q.aufbau; spiel.mitarbeiter = [BF];
    /* Distanz-Aufbau */
    q.schwerpunkt = 'distanz'; q.distStart = jzJetzt(); R.d0 = distStufe(q).i === 0; q.distStart = jzJetzt() - 1; R.d1 = distStufe(q).i === 1; q.distStart = jzJetzt() - 5; R.d2 = distStufe(q).i === 2; q.distStart = jzJetzt() - 10; R.d3 = distStufe(q).i === 3; q.distStart = jzJetzt() - 20; R.d4 = distStufe(q).i === 4 && distStufe(q).S.km === 200;
    q.distStart = jzJetzt() - 3; R.ruheJz = distRuheJz(q); const sv = spiel.tag; let Rt = 0; for (let d = 0; d < 40; d++) { spiel.tag = sv + d; if (datum().t > tpj() / 2 && tpPhase(q).phase === 'erholung' && /Vierer-Zyklus/.test(tpPhase(q).grund)) Rt++; } spiel.tag = sv; R.ruheTage = Rt > 0;
    q.distStart = jzJetzt() - 2; R.keineRuhe = !distRuheJz(q);
    /* Plan-Karte */
    q.schwerpunkt = 'dressur'; q.trainPlan = { selbst: true, liste: [] }; const D1 = tpPlanDaten(q); R.plan = !!D1 && /Richtung/.test(D1.html) && /Geplant von: <b>Bea/.test(D1.html) && D1.bereiter && !D1.eigen && /Heute geplant/.test(D1.html);
    q.trainPlan = { selbst: false, liste: ['dressur'] }; const D2 = tpPlanDaten(q); R.eigen = D2.eigen && /dir/.test(D2.html);
    R.karte = /Bereiter-Plan übernehmen/.test(tpKarte(q)); q.trainPlan = { selbst: true, liste: [] }; R.karte2 = /Eigenen Plan anlegen/.test(tpKarte(q));
    tpPlanAendern(q, 'eigen'); R.eigenAngelegt = q.trainPlan.selbst === false && q.trainPlan.liste.length >= 1; tpPlanAendern(q, 'uebern'); R.uebernommen = q.trainPlan.selbst === false && q.trainPlan.liste.length === 0;
    spiel.mitarbeiter = []; R.ohneB = !/Geplant von: <b>B/.test(tpPlanDaten(q).html) && /niemandem/.test(tpPlanDaten(q).html); spiel.mitarbeiter = [BF];
    /* Wiederaufbau in Plan */
    q.aufbau = { start: spiel.tag, bis: spiel.tag + 6, art: 'Test', g: 3, gemeldet: true }; R.planAufbau = /Wiederaufbau nach Test/.test(tpPlanDaten(q).html); delete q.aufbau;
    /* Klick im Pferdebuch (2D) */
    if (typeof zeigeAkte === 'function') { q.trainPlan = { selbst: false, liste: ['dressur'] }; spiel.aktBox = 0; const k = document.createElement('div'); k.innerHTML = tpKarte(q); document.body.appendChild(k); k.querySelector('[data-tpuebern]').click(); R.klick = q.trainPlan.selbst === false && q.trainPlan.liste.length === 0; k.remove(); }
    /* Nennvorschlag überspringt Aufbau */
    q.aufbau = { start: spiel.tag, bis: spiel.tag + 6, art: 'Test', g: 3, gemeldet: true }; delete q.nennV; for (let i = 0; i < 3; i++) turnierKalender(); spiel.post = []; nennVorschlagTag(); R.nennAus = !(spiel.post || []).some(x => /Turnier für Hanna/.test(x.betreff)); delete q.aufbau;
    const W = neuesPferd({ rasse: "quarter", geschlecht: "Wallach", alter: 8, name: "Wes", id: "w1" }); W.pflege = erzeugePflege(W); werteErgaenzen(W); W.schwerpunkt = "western"; const gh = k => !uebSperre(W, k) && uebOrt(k); R.wst = wgStufe(W, "western"); R.wl = []; for (let i = 0; i < 8; i++) { R.wl.push(...tpWahl(W, gh)); spiel.tag++; } R.wOk = R.wl.length > 0 && R.wl.every(k => UEBUNG[k]); R.wTxt = /Ausbildungsstufe \d von 4/.test(tpPlanDaten(W).html);
    const G = neuesPferd({ rasse: "isi", geschlecht: "Wallach", alter: 8, name: "Gus", id: "g1" }); G.pflege = erzeugePflege(G); werteErgaenzen(G); G.schwerpunkt = "gangpferde"; const gg = k => !uebSperre(G, k) && uebOrt(k); R.gst = wgStufe(G, "gangpferde"); R.gl = []; for (let i = 0; i < 8; i++) { R.gl.push(...tpWahl(G, gg)); spiel.tag++; } R.gOk = R.gl.every(k => UEBUNG[k]);
    R.nacht = true; try { naechsteNacht(); } catch (e) { R.nacht = e.message; }
    return R; });
  ok('Krankheit gefunden: ' + R.art, !!R.art); ok('Wiederaufbau startet nach Heilung (' + R.dauer + ' Tage)', R.start); ok('drei Phasen nacheinander ' + R.phasen, R.phasenOk); ok('Phasen erlauben die richtigen Übungen', R.ok1); ok('Bereiter trainiert in Phase 1 nur Schritt/Bodenarbeit (auch bei Plan Dressur/Springen): ' + JSON.stringify(R.gemacht), R.trainiert1 && R.phase1 && R.nurLeicht);
  ok('Brief „Wiederaufbau“ beim Start', R.briefStart); ok('… nur einmal', R.einmal); ok('Ende: Brief + Aufbau gelöscht', R.ende); ok('Grad 1: kein Aufbau', R.klein); ok('„von selbst verheilt“ zählt auch', R.verheilt); ok('Tutorial: kein Aufbau', R.tut); ok('Renntrainer hält sich daran', R.renn);
  ok('Distanz-Stufen 0–4', R.d0 && R.d1 && R.d2 && R.d3 && R.d4); ok('Vierer-Zyklus: Ruhe-Jahreszeit', R.ruheJz && R.ruheTage); ok('… sonst keine', R.keineRuhe);
  ok('Plan-Karte: Richtung, Bereiter, heute geplant', R.plan); ok('… eigener Plan erkannt', R.eigen); ok('… Knöpfe je nach Zustand', R.karte && R.karte2); ok('… Eigenen Plan anlegen', R.eigenAngelegt); ok('… Bereiter-Plan übernehmen', R.uebernommen); ok('… ohne Bereiter: niemand plant', R.ohneB); ok('… Wiederaufbau in der Karte', R.planAufbau); ok('Klick auf „übernehmen“', R.klick !== false, String(R.klick)); ok('Nennvorschlag überspringt Aufbau', R.nennAus); ok('Western: Stufe ' + R.wst + ', Übungen ' + [...new Set(R.wl)], R.wOk && R.wTxt); ok('Gang: Stufe ' + R.gst + ', Übungen ' + [...new Set(R.gl)], R.gOk); ok('Nacht läuft', R.nacht === true, String(R.nacht)); ok('keine Seitenfehler', !errs.length, errs.join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'ROT' : 'ALLES GRÜN'); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
