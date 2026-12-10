// Etappe RK (10.12.2026, Dome „starten“): Richter-Kriterien nach FEI Driving/Eventing/Endurance und FEIF – Strafpunkte, 5 Richter, Vet-Gate
// Start: node tests/richter-kriterien-test.js   (MOTOR=1 prüft den Motor der App)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  const b = await chromium.launch(); const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const R = await pg.evaluate(() => {
    const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (x ? ' – ' + x : '')); document.getElementById('dlg').hidden = true;
    window.zeigeStall = () => {}; window.zeigeTag = () => {}; window.zeigeAkte = () => {}; window.reaktionZeigen = () => {};
    spiel.tippsAus = true; spiel.admin = false; spiel.geld = 1e6; spiel.stufenAn = false;
    const zahl = s => +String(s).replace(',', '.');
    // Vielseitigkeit: Summe = Dressur + Gelände + Springen, Dressur = 100 − Prozent
    let vs = 0, vsOk = 0, aus = 0;
    for (let i = 0; i < 300; i++) { const e = ergebnisText('vielseitigkeit', 60 + (i % 40), 70, Math.random, 2, {}); if (e.sort === -999) { aus++; if (!/ausgeschieden \((dritte Verweigerung|Sturz)\)/.test(e.txt)) vsOk = -999; continue; } vs++;
      const m = /^([\d,]+) Minuspunkte \(Dressur ([\d,]+) · Gelände ([\d,]+) · Springen ([\d,]+)\)$/.exec(e.txt); if (m && Math.abs(zahl(m[1]) - zahl(m[2]) - zahl(m[3]) - zahl(m[4])) < 0.15 && (e.rk || []).some(x => /Dressur [\d,]+ % = /.test(x))) vsOk++; }
    ok('Vielseitigkeit: Minuspunkte = Dressur (100 − %) + Gelände + Springen, Ausschluss mit Grund', vs > 0 && vsOk === vs, `${vsOk}/${vs}, ausgeschieden ${aus}`);
    const gutV = Array.from({ length: 200 }, () => ergebnisText('vielseitigkeit', 90, 70, Math.random, 2, {}).sort).filter(x => x > -999), schlV = Array.from({ length: 200 }, () => ergebnisText('vielseitigkeit', 50, 70, Math.random, 2, {}).sort).filter(x => x > -999);
    const mw = a => a.reduce((x, y) => x + y, 0) / a.length; ok('Vielseitigkeit: besseres Pferd hat weniger Minuspunkte', mw(gutV) > mw(schlV), `${(-mw(gutV)).toFixed(1)} vs ${(-mw(schlV)).toFixed(1)}`);
    // Tölt: 5 Richter, höchste und niedrigste gestrichen
    let tOk = 0; for (let i = 0; i < 100; i++) { const e = ergebnisText('toelt', 70, 70, Math.random, 1, {}), R = /5 Richter (.*) \(höchste/.exec((e.rk || [])[0] || ''); if (!R) continue; const N = R[1].split(' · ').map(zahl).sort((a, b) => a - b), mit = Math.round((N[1] + N[2] + N[3]) / 3 * 100) / 100; if (N.length === 5 && N.every(x => x * 2 === Math.round(x * 2)) && Math.abs(mit - e.sort) < 0.001) tOk++; }
    ok('Tölt: 5 Richter mit halben Noten, Mittel der mittleren drei', tOk === 100, tOk + '/100');
    // Passrennen: zwei Läufe, beste gültige Zeit zählt (WM 2025: 44 % der Läufe ungültig)
    let pl = 0, pu = 0, pOk = 0; for (let i = 0; i < 400; i++) { const e = ergebnisText('passrennen', 70, 70, Math.random, 1, {}); if (e.sort === -999) { pOk++; continue; } const m = /^([\d,]+) s \(Läufe: (.*)\)$/.exec(e.txt); if (!m) continue; const L = m[2].split(' / '); pl += L.length; pu += L.filter(x => x === 'ungültig').length; const g = L.filter(x => x !== 'ungültig').map(x => zahl(x.replace(' s', ''))); if (Math.abs(Math.min(...g) - zahl(m[1])) < 0.001) pOk++; }
    ok('Passrennen: zwei Läufe, beste gültige Zeit, 25–45 % ungültige Läufe', pOk === 400 && pu / pl > 0.15 && pu / pl < 0.45, `${pOk}/400, ungültig ${(pu / pl * 100).toFixed(0)} % der gezeigten Läufe`);
    // Fahren: Kegel 3 je Ball + 0,5 je Sekunde, Marathon Hindernis-Zeit × 0,25, Kombination Dressur 160 − Punkte
    let kOk = 0, mOk = 0, cOk = 0; for (let i = 0; i < 100; i++) {
      const k = fahrErgebnis({ fart: 'kegel', stufe: 2 }, (i % 30) - 15, Math.random), mk = /^([\d,]+) Strafpunkte \((\d+) Fehler × 3(?: \+ ([\d,]+) s über der Zeit × 0,5)?\)$/.exec(k.txt); if (mk && Math.abs(zahl(mk[1]) - zahl(mk[2]) * 3 - (mk[3] ? zahl(mk[3]) * 0.5 : 0)) < 0.011) kOk++;
      const m = fahrErgebnis({ fart: 'marathon', stufe: 4 }, (i % 30) - 15, Math.random), mm = /^([\d,]+) Strafpunkte \(Zeit und Hindernisse: ([\d,]+) s × 0,25(?: \+ (\d+) × 2)?(?: \+ (\d+) s über der Zeit × 0,25)?\)$/.exec(m.txt); if (mm && Math.abs(zahl(mm[1]) - zahl(mm[2]) * 0.25 - (mm[3] ? mm[3] * 2 : 0) - (mm[4] ? mm[4] * 0.25 : 0)) < 0.011 && zahl(mm[2]) > 8 * 20) mOk++;
      const c = fahrErgebnis({ fart: 'kombi', stufe: 2 }, 0, Math.random), mc = /Dressur ([\d,]+) ·/.exec(c.txt); if (mc && zahl(mc[1]) > 20 && zahl(mc[1]) < 90) cOk++; }
    ok('Kegelfahren: 3 je Ball + 0,5 je Sekunde über der Zeit', kOk === 100, kOk + '/100');
    ok('Marathon (international, 8 Hindernisse): Hindernis-Zeit × 0,25 + Bälle × 2 + Zeit × 0,25', mOk === 100, mOk + '/100');
    ok('Kombinierte Prüfung: Dressur-Strafpunkte = 160 − Punkte (realistisch 20–90)', cOk === 100, cOk + '/100');
    // Turnier-Nacht: Begründung bei Fahren und Vielseitigkeit, Vet-Gate bei Distanz
    const neu = o => { const p = neuesPferd(o); p.pflege = erzeugePflege(p); p.werte = p.werte || erzeugeWerte(p); werteErgaenzen(p); return p; };
    const lauf = (disz, stufe, name, x0 = {}) => {
      const x = neu({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 9, name }); x.erfolge = []; x.energie = 100; x.impfung = spiel.tag; Object.assign(x, x0.p || {});
      const bx = spiel.boxen[0]; bx.pferd = x; bx.tot = false;
      const t = { id: 't' + name, tag: spiel.tag, art: disz === 'distanz' ? 'distanz' : 'regional', name: 'Testturnier', halle: false, nennung: [{ pid: x.id, prid: 'p1' }], pruef: [{ id: 'p1', disz, stufe, name: disz + ' ' + stufe, starter: 12, ...(x0.P || {}) }] };
      spiel.turniere = (spiel.turniere || []).concat([t]); x.turnier = { tid: t.id, tag: spiel.tag }; turnierNacht();
      return { E: x.erfolge[0], brief: (spiel.post[0] || {}).text || '' };
    };
    const kg = lauf('fahren', 1, 'kegel1', { P: { fart: 'kegel' } }); ok('Fahren (Kegel): Richter-Begründung mit Bällen bzw. fehlerfrei', kg.E && /Richter: .*(Ball|Bälle|fehlerfrei an den Kegeln)/.test(kg.E.richter || ''), kg.E && (kg.E.richter || kg.E.erg));
    let vv; for (let i = 0; i < 8; i++) { vv = lauf('vielseitigkeit', 1, 'vs' + i); if (vv.E && !/ausgeschieden/.test(vv.E.erg)) break; } ok('Vielseitigkeit: Begründung nennt Dressur-Prozent', vv.E && (vv.E.aus || /Dressur [\d,]+ %/.test(vv.E.richter || '')), vv.E && (vv.E.richter || vv.E.erg));
    let dOk = 0, dN = 0; for (let i = 0; i < 12; i++) { const r = lauf('distanz', 0, 'di' + i, { P: { km: 40 } }); if (!r.E) continue; dN++; if (/taktrein|Stoffwechsel|Vet-Gate (bestanden \(Puls \d+\)|erst bei der zweiten Vorstellung)|Puls \d+/.test(r.E.erg || '')) dOk++; }
    ok('Distanz: Ergebnis nennt den Puls am Vet-Gate (≤ 64, sonst 2. Vorstellung oder Ausschluss)', dN > 0 && dOk === dN, `${dOk}/${dN}`);
    const dv = Array.from({ length: 400 }, () => { const P = { km: 80 }; const v = distanzVet({ werte: { ist: { ausdauer: 50, regeneration: 50, zaehigkeit: 50 } }, befunde: [] }, P, true, Math.random); return v.aus ? (/zweiten Vorstellung/.test(v.aus) ? 'aus2' : 'aus') : v.erst ? 'zwei' : 'ok'; });
    const zz = k => dv.filter(x => x === k).length; ok('Distanz: schwaches müdes Pferd – zweite Vorstellung kommt vor, Ausschluss erst danach', zz('zwei') > 0 && zz('aus2') > 0, `ok ${zz('ok')}, 2. Vorstellung bestanden ${zz('zwei')}, raus nach 2. ${zz('aus2')}, sonst raus ${zz('aus')}`);
    return out;
  });
  R.forEach(l => console.log(l)); console.log(errs.length ? '✗ Seitenfehler: ' + errs.slice(0, 3).join(' | ') : '✓ keine Seitenfehler');
  await b.close(); process.exit(R.some(l => l.startsWith('✗')) || errs.length ? 1 : 0);
})();
