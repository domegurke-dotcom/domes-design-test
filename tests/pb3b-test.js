// PB3b (Etappe PW8): ausgewogener Trainingsplan des Bereiters. Start: node tests/pb3b-test.js (MOTOR=1)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = []; const ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const R = await pg.evaluate(() => { const R = {}; document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6; spiel.tutorial = false;
    const x0 = bewerber('pferdewirt')[0], ma = (id, typ, n, r) => ({ id, typ, name: n, w: false, wissen: { ...x0.wissen, ruecken: r, verhalten: 40 }, eig: [], gehalt: x0.gehalt, ab: jzJetzt() - 2, bis: null });
    const mk = (rasse, n, id) => { const q = neuesPferd({ rasse, geschlecht: 'Stute', alter: 9, name: n, id }); q.pflege = erzeugePflege(q); werteErgaenzen(q); return q; };
    const q = mk('hannoveraner', 'Hanna', 'h1'); spiel.boxen.forEach(b => { b.pferd = null; }); spiel.boxen[0].pferd = q; q.schwerpunkt = 'dressur';
    const tagMit = t => { const base = spiel.tag; for (let i = 0; i < 40; i++) { spiel.tag = base + i; if (datum().t === t) return true; } spiel.tag = base; return false; };
    const sichern = spiel.tag;
    /* Phasen */
    tagMit(1); R.aufbau = tpPhase(q).phase === 'aufbau';
    tagMit(tpj()); R.erholJz = tpPhase(q).phase === 'erholung' && /Erholungsphase/.test(tpPhase(q).grund);
    tagMit(1); q.turnierLetzt = spiel.tag - 1; R.nachTurnier = tpPhase(q).phase === 'erholung'; delete q.turnierLetzt; R.nachTurnier2 = tpPhase(q).phase === 'aufbau';
    q.distRuheBis = spiel.tag + 1; R.ruhe = tpPhase(q).phase === 'erholung'; delete q.distRuheBis;
    spiel.turniere = spiel.turniere || []; const tt = { id: 'tx', tag: spiel.tag + 1, nennung: [{ pid: q.id }] }; spiel.turniere.push(tt); R.form = tpPhase(q).phase === 'form'; spiel.turniere.pop();
    /* Tagesfolge */
    const geht = k => !uebSperre(q, k) && uebOrt(k), L = []; tagMit(1); const base = spiel.tag; for (let i = 0; i < 4; i++) { spiel.tag = base + i; L.push(tpWahl(q, geht).join('+')); } spiel.tag = base;
    R.folge = L; R.vielfalt = new Set(L).size >= 3; R.dressur = L.some(x => /dressur/.test(x)); R.gelaende = L.some(x => /^ausritt/.test(x) || x === 'ausritt');
    R.nurRichtung = !L.some(x => /springen|western/.test(x));
    /* Erholung = leicht */
    tagMit(tpj()); const E = tpWahl(q, geht); R.erholLeicht = E.length <= 1 && E.every(k => ['ausritt', 'spazieren', 'bodenarbeit'].includes(k)); spiel.tag = base;
    /* Bereiter-Wissen */
    const BH = ma('b1', 'bereiter', 'Bea', 70); maErgaenzen(BH); const w1 = bereiterWahl(q, BH); R.bw = Array.isArray(w1) && w1.every(k => UEBUNG[k]);
    /* Distanz */
    q.schwerpunkt = 'distanz'; q.distStart = jzJetzt(); tagMit(1); let kond = 0; for (let i = 0; i < 4; i++) { spiel.tag = base + i; if (tpWahl(q, geht).includes('kondition')) kond++; } R.distLangsam = kond === 0;
    q.distStart = jzJetzt() - 3; kond = 0; for (let i = 0; i < 4; i++) { spiel.tag = base + i; if (tpWahl(q, geht).includes('kondition')) kond++; } R.distTempo = kond >= 1; spiel.tag = base;
    const t7 = distanzRuheTage(30), t33 = distanzRuheTage(150); R.ruheTage = t7 >= 1 && t33 > t7 && t33 === Math.ceil(33 / 91 * tpj()); R.ruheNeu = distanzRuheTage(50) === Math.ceil(12 / 91 * tpj());
    q.distRuheBis = spiel.tag + 2; R.sperre = !!trainSperre(q, null) && /Ruhezeit/.test(trainSperre(q, null)) && !/Ruhezeit/.test(trainSperre(q, null, false, true) || ''); delete q.distRuheBis;
    /* Rennen */
    q.schwerpunkt = 'rennen'; tagMit(1); const rl = []; for (let i = 0; i < 4; i++) { spiel.tag = base + i; rl.push(tpWahl(q, geht).join('+')); } R.renn = rl.every(x => /galopptraining|kondition|ausritt|bodenarbeit/.test(x)); spiel.tag = base;
    const RT = ma('rt', 'renntrainer', 'Rolf', 70); maErgaenzen(RT); const vb = mk('vollblut', 'Blitz', 'v1'); const ur = eignungsUrteil(vb, RT); R.steher = !!ur && /Sprinter|Steher|Mittelstreckler/.test(ur.text) && /Lungenblutung/.test(ur.text);
    const RT2 = ma('rt2', 'renntrainer', 'Rolf', 10); maErgaenzen(RT2); const ur2 = eignungsUrteil(vb, RT2); R.rennJung = !!ur2 && !/Sprinter|Steher|Mittelstreckler|Lungenblutung/.test(ur2.text);
    /* Brief + Übernehmen */
    q.schwerpunkt = 'dressur'; q.trainPlan = { selbst: true, liste: ['dressur'] }; const BF = ma('bf', 'bereiter', 'Bea', 70); spiel.mitarbeiter = [BF]; maErgaenzen(BF); spiel.post = []; R.brief = tpBrief(BF) && (spiel.post || []).some(x => /Trainingsplan/.test(x.betreff) && /Hanna/.test(x.text));
    const br = (spiel.post || []).find(x => /Trainingsplan/.test(x.betreff)); R.aktion = !!(br && br.aktion && br.aktion.typ === 'trainplan');
    if (br) { briefAktionAus({ dataset: { baktion: 'tp-ja', bid: br.id } }, br, br.aktion, () => { }); R.uebernommen = q.trainPlan.selbst === false && q.trainPlan.liste.length === 0 && /Bereiter plant/.test(br.aktion.antwort || ''); }
    q.trainPlan = { selbst: true, liste: [] }; spiel.post = []; tpBrief(BF); const b2 = (spiel.post || []).find(x => /Trainingsplan/.test(x.betreff)); R.ohneAktion = !!b2 && !b2.aktion;
    BF.aus = { trainplan: true }; spiel.post = []; R.aus = tpBrief(BF) === false && !(spiel.post || []).length; delete BF.aus;
    spiel.tutorial = true; R.tut = tpBrief(BF) === false; spiel.tutorial = false;
    spiel.post = []; tpJahreszeit(); R.jz = (spiel.post || []).some(x => /Trainingsplan/.test(x.betreff));
    try { R.nacht = false; spiel.mitarbeiter = [BF]; spiel.tag = sichern; naechsteNacht(); R.nacht = true; } catch (e) { R.nacht = e.message; }
    return R; });
  ok('Aufbau als Normalfall', R.aufbau); ok('Erholungsphase in den letzten Tagen der Jahreszeit', R.erholJz); ok('Erholung nach dem Turnier (und danach wieder Aufbau)', R.nachTurnier && R.nachTurnier2); ok('Ruhezeit nach Distanzritt = Erholung', R.ruhe); ok('Form vor dem Turnier', R.form);
  ok('Tagesfolge wechselt (mind. 3 verschiedene Tage)', R.vielfalt, JSON.stringify(R.folge)); ok('… enthält die Hauptübung der Richtung', R.dressur); ok('… enthält Gelände', R.gelaende, JSON.stringify(R.folge)); ok('… nur Übungen der Richtung', R.nurRichtung, JSON.stringify(R.folge)); ok('Erholungstag = höchstens eine leichte Einheit', R.erholLeicht);
  ok('Erfahrener Bereiter nutzt den Plan', R.bw); ok('Distanz: erst langsam, kein Tempo im ersten Jahr', R.distLangsam); ok('Distanz: später auch Tempo', R.distTempo); ok('Distanz-Ruhezeit in Spielzeit umgerechnet', R.ruheTage && R.ruheNeu); ok('Ruhezeit sperrt Training, nicht Turnier-Check', R.sperre);
  ok('Rennen: passende Übungen', R.renn); ok('Renntrainer: Streckentyp + Risiko ab Wissen 40', R.steher); ok('… junger Trainer kann das noch nicht', R.rennJung);
  ok('Trainingsplan-Brief', R.brief); ok('… mit Knopf bei eigenem Plan', R.aktion); ok('… Übernehmen setzt Bereiter-Plan', R.uebernommen); ok('… ohne eigenen Plan kein Knopf', R.ohneAktion); ok('Aufgabe aus = kein Brief', R.aus); ok('Tutorial: kein Brief', R.tut); ok('Jahreszeit-Hook', R.jz);
  ok('Eine ganze Nacht läuft', R.nacht === true, String(R.nacht)); ok('keine Fehler auf der Seite', !errs.length, errs.join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'ROT' : 'ALLES GRÜN'); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
