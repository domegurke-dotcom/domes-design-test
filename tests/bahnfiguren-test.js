// PB3e2 E3b (Dome 18.12.2026): Bahnfiguren richtig zu Ende reiten, logisch aneinanderreihen, Handwechsel beachten. Start: node tests/bahnfiguren-test.js (MOTOR=1)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = []; const ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const R = await pg.evaluate(() => { document.getElementById('dlg').hidden = true; const R = { luecken: [], hand: [], kreis: [], aussen: 0, wechsel: [], ende: [], anzahl: 0 };
    const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    const drehung = P => { let a = 0; for (let i = 1; i < P.length - 1; i++) { const u = [P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]], v = [P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]]; a += Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1]); } return a; };   /* >0 gegen den Uhrzeigersinn = linke Hand */
    for (let st = 1; st <= 5; st++) { const A = (UK_AUFG.dressur[st] || []); A.forEach(a => { R.anzahl++; let hand = null; let letzte = null;
        a.schritte.forEach((s, i) => { const P = s.pfad; if (!P || !P.length) { R.luecken.push(a.id + ' Schritt ' + i + ' ohne Weg'); return; }
          P.forEach(q => { if (q[0] < 0 || q[0] > 20 || q[1] < 0 || q[1] > 40) R.aussen++; });
          if (letzte && dist(letzte, P[0]) > 1.2) R.luecken.push(a.id + ' Schritt ' + i + ' beginnt ' + dist(letzte, P[0]).toFixed(1) + ' m vom Ende des vorigen');
          letzte = P[P.length - 1];
          if (s.figur === 'kreis') { const sum = Math.abs(drehung(P)); if (Math.abs(sum - 2 * Math.PI) > 0.5 || dist(P[0], P[P.length - 1]) > 0.8) R.kreis.push(a.id + ' Schritt ' + i + ' kein ganzer Kreis (' + (sum / Math.PI / 2).toFixed(2) + ' Umläufe)'); const d = drehung(P); if ((d > 0) !== (s.handNach === 'l')) R.kreis.push(a.id + ' Schritt ' + i + ' Kreis in falscher Richtung'); }
          if (s.figur === 'spur') { const d = drehung(P); if (Math.abs(d) > 0.2 && (d > 0) !== (s.handNach === 'l')) R.hand.push(a.id + ' Schritt ' + i + ' Hufschlag gegen die Hand'); }
          if (s.figur === 'wechsel') { if (hand && s.handNach === hand) R.wechsel.push(a.id + ' Schritt ' + i + ' Hand wechselt nicht'); }
          hand = s.handNach || hand; });
        const e = a.schritte[a.schritte.length - 1]; if (!(e.figur === 'halt')) R.ende.push(a.id + ' endet nicht mit Halt'); }); }
    /* Hufschlag A-F links = Gegenuhrzeigersinn? und rechts herum A-K */
    R.rA = ukHufschlag('A', 'K', 'r'); R.lA = ukHufschlag('A', 'F', 'l');
    R.kreisB = ukKreisAn('B', 20, 'r'); R.zirkA = ukKreisAn('A', 20, 'l'); R.minVolte = Math.min(...ukKreisAn('C', 8, 'r').map(p => p[1]));
    return R; });
  ok('Aufgaben vorhanden (6 in 5 Stufen)', R.anzahl === 6, R.anzahl);
  ok('jede Figur beginnt dort, wo die vorige endet', !R.luecken.length, R.luecken.join('; '));
  ok('alle Wege im Viereck', R.aussen === 0, R.aussen);
  ok('Zirkel/Volten sind ganze Kreise in der richtigen Richtung', !R.kreis.length, R.kreis.join('; '));
  ok('Hufschlag immer in Richtung der Hand', !R.hand.length, R.hand.join('; '));
  ok('Wechsel durch die Bahn wechselt die Hand', !R.wechsel.length, R.wechsel.join('; '));
  ok('jede Aufgabe endet mit Halt und Gruß', !R.ende.length, R.ende.join('; '));
  ok('rechte Hand: A zuerst nach links (K), linke Hand A nach rechts (F)', R.rA[10][0] < R.rA[0][0] && R.lA[10][0] > R.lA[0][0], JSON.stringify([R.rA[0], R.rA[10], R.lA[10]]));
  ok('Zirkel an B liegt im Viereck, Volte 8 m an C bleibt innen', Math.min(...R.kreisB.map(p => p[0])) >= 0.9 && R.minVolte > 28, R.minVolte);
  ok('keine Seitenfehler', !errs.length, errs.join(' | ')); console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0); })();
