// T1 (22.12.2026, Frage 98): Ausbildungsstufe der Gangpferde aus dem Ausbildungsstand statt aus der Töltnote. Start: node tests/gang-stufe-test.js (MOTOR=1 = App-Motor)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + JSON.stringify(x)));
  const R = await pg.evaluate(() => { const R = {}; document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6;
    gebaeude().push({ gid: 'gov', typ: 'ovalbahn', stufe: 2, zustand: 100 }, { gid: 'grp', typ: 'reitplatz', stufe: 2, zustand: 100 }); spiel.anlage = { ...(spiel.anlage || {}), ovalbahn: true, reitplatz: true };
    const mk = (id, alter, st, pass) => { const p = neuesPferd({ rasse: 'isi', geschlecht: 'Stute', alter, name: id, id }); p.pflege = erzeugePflege(p); werteErgaenzen(p); p.werte.gang.toelt = 8; if (pass) p.werte.gang.pass = 7; else delete p.werte.gang.pass; p.schwerpunkt = 'gangpferde'; skalaErgaenzen(p); p.skala = [st, st, st, st, st, st]; p.energie = energieMax(p); return p; };
    const plan = p => { spiel.boxen[0].pferd = p; const geht = k => !uebSperre(p, k) && uebOrt(k), L = [], s0 = spiel.tag; let t0 = s0; while (datum(t0).t !== 1) t0++; for (let d = 0; d < 4 * tpj(); d++) { spiel.tag = t0 + d; if (tpPhase(p).phase === 'aufbau') L.push(tpWahl(p, geht)); } spiel.tag = s0; return L.flat(); };
    const a = mk('niedrig', 8, 15, true), m = mk('mittel', 8, 50, true), h = mk('hoch', 8, 75, true), f = mk('fertig', 8, 95, true), v = mk('viergang', 8, 75, false), j = mk('jung', 4, 75, true);
    R.st = [a, m, h, f].map(p => wgStufe(p, 'gangpferde')); R.v = wgStufe(v, 'gangpferde'); R.j = wgStufe(j, 'gangpferde');
    const pp = [a, m, h, v].map(p => plan(p)); R.pass = pp.map(l => l.includes('passtraining')); R.dress = pp.map(l => l.includes('dressur')); R.toelt = pp.map(l => l.includes('toeltarbeit'));
    spiel.boxen[0].pferd = h; R.text = tpPlanDaten(h).html;
    /* Verlauf: der Plan allein führt bis „Pass vorbereiten“ */
    const g = mk('verlauf', 6, 5, true); g.skala = [5, 0, 0, 0, 0, 0]; spiel.boxen[0].pferd = g; const s0 = spiel.tag, S = []; for (let t = 0; t < tpj() * 40; t++) { spiel.tag = s0 + t; g.energie = energieMax(g); g.trainHeute = null; g.befunde = []; const geht = k => !uebSperre(g, k) && uebOrt(k); tpWahl(g, geht).forEach(k => trainieren(g, k, uebOrt(k), null)); S.push(wgStufe(g, 'gangpferde')); } spiel.tag = s0;
    R.verlauf = [1, 2, 3].map(x => S.indexOf(x) < 0 ? null : Math.round(S.indexOf(x) / tpj())); return R; });
  ok('niedriger/mittlerer/hoher/fertiger Stand = Stufe 1/2/3/4', R.st.join() === '1,2,3,4', R.st); ok('Viergänger überspringt „Pass vorbereiten“', R.v === 4, R.v); ok('unter 5 Jahren kein „Pass vorbereiten“', R.j !== 3, R.j);
  ok('Passtraining erst ab Stufe 3 und nur mit Pass', R.pass.join() === 'false,false,true,false', R.pass); ok('Dressurarbeit ab Stufe 2 am Gymnastik-Tag', R.dress.join() === 'false,true,true,true', R.dress); ok('Töltarbeit in jeder Stufe', R.toelt.every(Boolean), R.toelt);
  ok('Trainingsplan nennt die Stufe', /Ausbildungsstufe 3 von 4/.test(R.text) && /Pass vorbereiten/.test(R.text), R.text); ok('Plan führt von selbst durch die Stufen (Jahreszeiten bis Stufe 1/2/3)', R.verlauf.every(x => x != null) && R.verlauf[1] < R.verlauf[2], R.verlauf); ok('keine Fehler auf der Seite', !errs.length, errs);
  console.log(out.join('\n')); console.log('Jahreszeiten bis Stufe 1/2/3:', R.verlauf.join(' / ')); const rot = out.some(x => x[0] === '✗'); console.log(rot ? 'ROT' : 'ALLES GRÜN'); await b.close(); process.exit(rot ? 1 : 0); })();
