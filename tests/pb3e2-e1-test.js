// PB3e2 E1: Stufen, Aufgabenkatalog, Figuren-Pfade, Wertung. Start: node tests/pb3e2-e1-test.js (MOTOR=1)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = []; const ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const R = await pg.evaluate(() => { const R = {}; document.getElementById('dlg').hidden = true; spiel.stufenAn = false; const K = reiterErgaenzen().koennen; R.neuSpiel = spiel.reiter.longeFrei === false; delete spiel.reiter.longeFrei;   /* neues Spiel: Longe; hier wie alter Spielstand */
    R.alt = ukStufe('dressur'); K.dressur = 10; R.s10 = ukStufe('dressur'); K.dressur = 22; R.s22 = ukStufe('dressur'); K.dressur = 50; R.s50 = ukStufe('dressur'); K.dressur = 70; R.s70 = ukStufe('dressur'); K.dressur = 90; R.s90 = ukStufe('dressur');
    spiel.reiter.longeFrei = false; spiel.reiter.longeStd = 0; R.longe0 = ukStufe('dressur'); const z = ukLongeZiel(); R.ziel = z; spiel.reiter.longeStd = z; R.nachZiel = ukLongeFrei() && ukStufe('dressur') === 5; spiel.reiter.longeStd = 0; spiel.reiter.longeFrei = true;
    /* alle Aufgaben: Pfade innerhalb des Vierecks */
    R.aufg = []; let alle = 0, ausser = 0, leer = 0; for (let s = 1; s <= 5; s++) { const a = ukAufgabe('dressur', s, 0); R.aufg.push(a.id + ':' + a.schritte.length); ukAufgabePfad(a).forEach(x => { alle++; if (!x.pfad.length) leer++; x.pfad.forEach(p => { if (p[0] < -0.01 || p[0] > 20.01 || p[1] < -0.01 || p[1] > 40.01 || isNaN(p[0]) || isNaN(p[1])) ausser++; }); }); }
    R.alle = alle; R.ausser = ausser; R.leer = leer;
    /* Figurmasse */
    const v10 = ukKreisAn('A', 10, 'l'), v20 = ukKreisAn('B', 20, 'r'); R.v10 = v10.length > 20 && Math.abs(Math.hypot(v10[3][0] - 10, v10[3][1] - 5.5) - 4.5) < 0.01; R.z20 = Math.abs(Math.hypot(v20[7][0] - 10, v20[7][1] - 20) - 9) < 0.01;
    const hs = ukHufschlag('A', 'C', 'l'); R.hsAC = hs.length > 60 && hs[0][1] < 3 && hs[hs.length - 1][1] > 37; const hr = ukHufschlag('A', 'C', 'r'); R.hrSeite = hr[Math.floor(hr.length / 2)][0] < 5; R.hlSeite = hs[Math.floor(hs.length / 2)][0] > 15;
    R.schl = ukSchlange(3).length > 50; R.wechsel = Math.abs(ukLinie(ukPunkt('M'), ukPunkt('K')).length - 1 - Math.round(Math.hypot(20, 28) / 0.5)) <= 1;
    /* Wertung */
    R.n10 = ukNote({ abw: 0, gangOk: 1, tempoOk: 1, figur: 1 }); R.n0 = ukNote({ abw: 9, gangOk: 0, tempoOk: 0, figur: 0 }); R.nMid = ukNote({ abw: 1, gangOk: 0.8, tempoOk: 0.7, figur: 0.7 }); R.nVer = ukNote({ abw: 0, gangOk: 1, tempoOk: 1, figur: 1, verreitet: 2 }); R.nAus = ukNote({ abw: 0, gangOk: 1, tempoOk: 1, figur: 1, verreitet: 3 });
    R.z3 = ukZuwachsAnteil(3.9); R.z4 = ukZuwachsAnteil(4); R.z8 = ukZuwachsAnteil(8); R.z10 = ukZuwachsAnteil(10); R.mono = ukZuwachsAnteil(5) < ukZuwachsAnteil(7) && ukZuwachsAnteil(7) < ukZuwachsAnteil(9);
    return R; });
  ok('neues Spiel startet an der Longe', R.neuSpiel); ok('alte Spielstände: Longe gilt als bestanden', R.alt >= 1, R.alt); ok('Stufen nach Können 10/22/50/70/90 = 1/2/3/4/5 (5 ab 85)', R.s10 === 1 && R.s22 === 2 && R.s50 === 3 && R.s70 === 4 && R.s90 === 5, [R.s10, R.s22, R.s50, R.s70, R.s90].join());
  ok('neues Spiel: Stufe 0 (Longe) bis Ziel', R.longe0 === 0, R.longe0); ok('Longe-Ziel 8–15 Stunden', R.ziel >= 8 && R.ziel <= 15, R.ziel); ok('nach Ziel frei', R.nachZiel);
  ok('je Stufe eine Aufgabe', R.aufg.length === 5, R.aufg.join()); ok('Pfade vorhanden, nichts außerhalb des Vierecks', R.alle > 20 && R.ausser === 0 && R.leer === 0, `${R.alle} ausser ${R.ausser} leer ${R.leer}`);
  ok('Volte 10 m und Zirkel 20 m haben den richtigen Radius', R.v10 && R.z20); ok('Hufschlag A–C links/rechts auf richtiger Seite', R.hsAC && R.hrSeite && R.hlSeite); ok('Schlangenlinie und Wechsel', R.schl && R.wechsel);
  ok('Note 10 / 0', R.n10 === 10 && R.n0 === 0, R.n10 + '/' + R.n0); ok('Note mittel zwischen 5 und 9', R.nMid > 5 && R.nMid < 9, R.nMid); ok('Verreiten 2x = 8,5, 3x = Ausschluss (0)', R.nVer === 8.5 && R.nAus === 0, R.nVer + '/' + R.nAus);
  ok('Zuwachs: unter 4 keiner, 10 = 1, steigt mit der Note', R.z3 === 0 && R.z4 > 0 && R.z10 === 1 && R.mono, [R.z3, R.z4, R.z8, R.z10].join());
  ok('keine Seitenfehler', !errs.length, errs.join(' | ')); console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0); })();
