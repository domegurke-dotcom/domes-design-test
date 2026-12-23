// S1 + T2–T5 (22.12.2026): Tölt-Skala, Neigung, Takt, Training, Turniernoten. Start: node tests/toelt-fehler-test.js (MOTOR=1 = App-Motor)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + JSON.stringify(x)));
  const R = await pg.evaluate(() => { const R = {}; document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6;
    gebaeude().push({ gid: 'gov', typ: 'ovalbahn', stufe: 2, zustand: 100 }, { gid: 'grp', typ: 'reitplatz', stufe: 2, zustand: 100 }); spiel.anlage = { ...(spiel.anlage || {}), ovalbahn: true, reitplatz: true };
    const mk = (id, alter, st, o = {}) => { const p = neuesPferd({ rasse: o.rasse || 'isi', geschlecht: 'Stute', alter, name: id, id }); p.pflege = erzeugePflege(p); werteErgaenzen(p); if (!o.ohne) p.werte.gang.toelt = 7; skalaErgaenzen(p); p.skala = Array(6).fill(st); p.energie = energieMax(p); if (o.a != null) p.ex.toeltA = o.a; if (o.fest != null) p.toeltFest = o.fest; return p; };
    /* S1 */
    R.gleich = [5, 20, 40, 60, 80, 95].map(st => { const p = mk('g' + st, 9, st), alt = toeltAlt(p); return Math.abs(diszAusb(p, DISZ.toelt) - alt); });
    const jung = mk('jung', 4, 60); jung.skalaTo = [60, 50, 0, 0, 0]; R.jung = skalaNPlus(jung, 'toelt', 2, 5); R.jungHinweis = /ab 5 Jahren/.test(neueSkalenHTML(jung)); const alt5 = mk('alt5', 5, 60); alt5.skalaTo = [60, 50, 0, 0, 0]; R.alt5 = skalaNPlus(alt5, 'toelt', 2, 5);
    const behalten = mk('beh', 4, 60); behalten.skalaTo = [60, 50, 40, 0, 0]; skalaNPlus(behalten, 'toelt', 2, 5); R.behalten = behalten.skalaTo[2];
    const hann = mk('hann', 8, 60, { rasse: 'hannoveraner', ohne: true }); R.ohne = [toeltFehler(hann), /Tölt-Ausbildung/.test(neueSkalenHTML(hann)), toeltTaktHTML(hann), skalaNPlus(hann, 'toelt', 0, 5)];
    R.mit = /Tölt-Ausbildung/.test(neueSkalenHTML(alt5)) && skalenDaten(alt5).some(s => s.a === 'toelt');
    /* T2 */
    const pop = Array.from({ length: 500 }, (_, i) => { const p = mk('pop' + i, 5 + i % 10, 20 + i % 50); return toeltFehler(p); }); R.anteil = [0, 1, 2, 3].map(s => pop.filter(F => F.st === s).length / 5);
    const a = mk('fest1', 8, 40), F1 = JSON.stringify(toeltFehler(a)), kopie = JSON.parse(JSON.stringify(a)); R.neuladen = JSON.stringify(toeltFehler(kopie)) === F1;
    const pass = mk('pass', 8, 25, { a: 0, fest: 0 }), trab = mk('trab', 8, 25, { a: 1, fest: 0 }); R.art = [toeltFehler(pass).seite, toeltFehler(trab).seite, toeltFehler(pass).st];
    /* T4: 14 Tage Plan */
    const plan = (p, mitPass) => { spiel.boxen[0].pferd = p; const s0 = spiel.tag; const v = toeltFehler(p, 50, 1).st; let t = s0, n = 0; while (n < 14) { spiel.tag = t++; p.energie = energieMax(p); p.trainHeute = null; p.befunde = []; if (tpPhase(p).phase !== 'aufbau') continue; n++; p.taktPlan = true; const geht = k => !uebSperre(p, k) && uebOrt(k); tpWahl(p, geht).forEach(k => trainieren(p, k, uebOrt(k), null)); if (mitPass) toeltNach(p, 'passtoelt', null, 1); } const w = toeltFehler(p, 50, 1); spiel.tag = s0; return [v, w.st, Math.round(p.toeltFest)]; };
    R.t14 = plan(mk('p14', 9, 30, { a: .05, fest: 0 })); R.t14trab = plan(mk('p14t', 9, 30, { a: .95, fest: 0 })); R.t14pass = plan(mk('p14p', 9, 30, { a: .05, fest: 0 }), true);
    const n1 = mk('nacht', 9, 40, { fest: 60 }); n1.toeltUebTag = spiel.tag - 10; toeltNacht(n1); R.nacht = n1.toeltFest; n1.toeltUebTag = spiel.tag - 1; toeltNacht(n1); R.nacht2 = n1.toeltFest;
    /* T3: Anzeige und Unterricht */
    const z = mk('Lukka', 9, 30, { a: 0, fest: 0 }); z.toeltFest = 0; spiel.boxen[0].pferd = z; R.unbekannt = /noch unbekannt/.test(tpPlanDaten(z).html); const e = trainieren(z, 'toeltarbeit', 'ovalbahn', null); R.hinw = e.hinweise.join(' | '); R.nach = tpPlanDaten(z).html; R.takt = tpPlanDaten(z).takt; R.ursacheVor = /Ursache:/.test(R.nach);
    spiel.unterrichtTermine = [{ id: 'u1', hid: aktivHid(), g: 'gangpferde', pid: z.id, name: 'Frau Test', ext: true, ko: 60, f: 1, preis: 60, tag: spiel.tag }]; const rk = reiterErgaenzen(); rk.koennen.gangpferde = 45; rk.longeFrei = undefined; const u = unterrichtErgebnis('u1', [0, 0, 0], null); R.unt = u.text || u.fehler; R.ursacheNach = /Ursache:/.test(tpPlanDaten(z).html);
    R.zahlen = /toelt(A|Fest)|DMRT3|Punkte/.test(tpPlanDaten(z).html + R.unt);
    /* T5 */
    const rz = Math.random, sim = (n, tk, dd) => { let s = 0, mx = 0; for (let i = 0; i < n; i++) { const w = ergebnisText('toelt', 50 + (dd == null ? (rz() + rz() + rz() - 1.5) * 14 : dd), 50, rz, 1, tk ? { takt: tk } : {}).sort; s += w; mx = Math.max(mx, w); } return [Math.round(s / n * 100) / 100, mx]; };
    R.schnitt = sim(6000)[0]; R.max = [1, 2, 3].map(st => sim(400, { st, art: 'pass' }, 30)[1]); R.rolle = sim(400, { st: 1, art: 'rolle' }, 30)[1]; R.klar = sim(400, { st: 0, art: 'pass' }, 30)[1];
    const erg = ergebnisText('toelt', 50, 50, rz, 1, { takt: { st: 2, art: 'pass' } }); R.satz = richterSatz(z, { disz: 'toelt', stufe: 1 }, erg, 50, 50, false); R.wissen = JSON.stringify(ENZY.wissen ? ENZY.wissen.eintraege.map(x => x[0]) : Object.values(ENZY).flatMap(k => (k.eintraege || []).map(x => x[0]))).includes('Tölt-Fehler');
    /* Vererbung */
    R.erb = (() => { const M = mk('M', 8, 40, { a: .1 }), V = mk('V', 8, 40, { a: .1 }); return erben(M, V, x => anl(x, 'toeltA'), { min: 0, max: 1, schritt: .01, mut: 0 }).wert; })();
    return R; });
  ok('alter Stand = gleicher Turnierwert (±1)', R.gleich.every(x => x <= 1), R.gleich); ok('Stufe 3 mit 4 Jahren gesperrt, mit 5 offen', R.jung === 0 && R.alt5 > 0 && R.jungHinweis, [R.jung, R.alt5, R.jungHinweis]); ok('schon Gelerntes bleibt', R.behalten === 40, R.behalten);
  ok('Pferde ohne Tölt ohne Skala und ohne Fehler', R.ohne[0] === null && !R.ohne[1] && R.ohne[2] === '' && R.ohne[3] === 0, R.ohne); ok('Skala steht im Pferdebuch (2D und App-Daten)', R.mit);
  ok('höchstens etwa 1 von 4 deutlich oder stark', R.anteil[2] + R.anteil[3] <= 27 && R.anteil[1] + R.anteil[2] > 5, R.anteil); ok('gleiches Ergebnis nach dem Neuladen', R.neuladen); ok('niedrige Anlage passig, hohe trabig', R.art[0] === 'pass' && R.art[1] === 'trab' && R.art[2] >= 2, R.art); ok('Fohlen erben die Neigung', R.erb <= .35, R.erb);
  ok('14 Tage Takt festigen: passig besser', R.t14[0] >= 2 && R.t14[1] <= 1, R.t14); ok('14 Tage Takt festigen: trabig besser', R.t14trab[0] >= 2 && R.t14trab[1] <= 1, R.t14trab); ok('mit Pass aus dem Tölt bleibt es passig', R.t14pass[1] >= 2 || R.t14pass[2] < R.t14[2], R.t14pass); ok('Pause: Festigung lässt nach, aber nicht sofort', R.nacht < 60 && R.nacht2 === R.nacht, [R.nacht, R.nacht2]);
  ok('Takt anfangs unbekannt, nach dem Reiten in Worten', R.unbekannt && /passig|verspannt/.test(R.hinw) && /passig|verspannt/.test(R.nach) && R.takt === 1, [R.unbekannt, R.hinw, R.takt]); ok('Ursache erst nach dem Unterricht', !R.ursacheVor && R.ursacheNach && /Zum Tölt von Lukka/.test(R.unt), [R.ursacheVor, R.ursacheNach, R.unt]); ok('keine versteckten Zahlen oder Gene', !R.zahlen);
  ok('Tölt-Schnitt 4,7 ± 0,2', Math.abs(R.schnitt - 4.7) <= .2, R.schnitt); ok('Notengrenzen 6,5 / 5,5 / 3,0', R.max[0] <= 6.5 && R.max[1] <= 5.5 && R.max[2] <= 3, R.max); ok('Galopprolle höchstens 6,5, klarer Takt ohne Grenze', R.rolle <= 6.5 && R.klar > 8, [R.rolle, R.klar]); ok('Richter nennt den Fehler', /passig/.test(R.satz) && !/taktreiner/.test(R.satz), R.satz); ok('Wissenskarte da', R.wissen); ok('keine Fehler auf der Seite', !errs.length, errs);
  console.log(out.join('\n')); console.log('Anteile klar/leicht/deutlich/stark:', R.anteil.join(' / '), '· Schnitt', R.schnitt); const rot = out.some(x => x[0] === '✗'); console.log(rot ? 'ROT' : 'ALLES GRÜN'); await b.close(); process.exit(rot ? 1 : 0); })().catch(e => { console.log('✗ Abbruch', e.message); process.exit(1); });
