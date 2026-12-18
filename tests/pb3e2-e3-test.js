// PB3e2 E3: freies Reiten mit Aufgabe (Vorbesprechung, Reiten ohne Fragen, Note, Sperre vor Freigabe). Start: node tests/pb3e2-e3-test.js (MOTOR=1)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = []; const ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const R = await pg.evaluate(() => { const R = {}; document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6; spiel.tutorial = false; spiel.admin = true;
    const x0 = bewerber('pferdewirt')[0], BF = { id: 'b1', typ: 'bereiter', name: 'Bea', w: true, wissen: { ...x0.wissen, ruecken: 70, verhalten: 40 }, eig: [], gehalt: x0.gehalt, ab: jzJetzt() - 2, bis: null }; spiel.mitarbeiter = [BF]; maErgaenzen(BF);
    const q = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 9, name: 'Hanna', id: 'h1' }); q.pflege = erzeugePflege(q); werteErgaenzen(q); spiel.boxen.forEach(b => { b.pferd = null; }); spiel.boxen[0].pferd = q; q.reiterStandFest = { dressur: 30 };
    /* Sperre vor der Freigabe (wie im echten Spiel: Admin und Alles-frei aus) */ spiel.admin = false; spiel.stufenAn = true;
    const e1 = trainieren(q, 'dressur', 'reitplatz'); R.sperre = !!(e1 && e1.abbruch && /nicht zum freien Reiten/.test(e1.text)); const e1b = trainieren(q, 'longieren', 'roundpen'); R.longeOk = !(e1b && e1b.abbruch && /freien Reiten/.test(e1b.text || ''));
    spiel.admin = true; spiel.stufenAn = false;
    reiterErgaenzen().longeFrei = true; spiel.reiter.koennen.dressur = 30; R.stufe = ukStufe('dressur'); R.niv = ukNiveau('dressur'); R.s2 = ukSimReiten({ g: 'dressur', nr: 0, f: 1 }); R.noteOk = R.s2.note >= 0 && R.s2.note <= 10 && R.s2.erg.length === R.s2.a.schritte.length;
    R.frei2 = !ukReitSperre(); q.unterrichtTag = null; const bu = unterrichtBuchen('dressur', 'b1', 'h1'); R.gebucht = !!bu.ok; spiel.tag++; spiel.post = []; unterrichtMorgen(); window.__vor = reiterKoennen('dressur'); window.__tid = untTerminListe()[0].id; unterrichtStunde(window.__tid); return R; });
  const dlg = () => pg.evaluate(() => (document.getElementById('dlg').innerHTML || ''));
  ok('Reiten vor Freigabe gesperrt, Longieren erlaubt', R.sperre && R.longeOk, JSON.stringify([R.sperre, R.longeOk])); ok('nach Freigabe Sperre weg, Stufe >= 1', R.frei2 && R.stufe >= 1, JSON.stringify([R.frei2, R.stufe]));
  ok('Simulation: Note 0–10, alle Schritte bewertet', R.noteOk, JSON.stringify(R.s2 && R.s2.note)); ok('Stunde gebucht', R.gebucht);
  const h = await dlg(); ok('Stunde beginnt mit der Aufgabe (Vorbesprechung)', /Reitstunde Dressur/.test(h) && /Beim Reiten gibt es keine Fragen/.test(h) && /Losreiten/.test(h), h.slice(0, 200));
  await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(200); const h2 = await dlg(); ok('beim Reiten keine Fragen, Note sichtbar', /Du reitest/.test(h2) && !/Frage \d von/.test(h2) && /Note [\d,]+ von 10/.test(h2), h2.slice(0, 200));
  await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(200); const h3 = await dlg(); ok('danach 3 Fragen', /Frage 1 von 3/.test(h3), h3.slice(0, 160));
  for (let i = 0; i < 3; i++) { await pg.evaluate(() => { const t = untTerminListe()[0], F = unterrichtFragen(t); const m = (document.getElementById('dlg').innerHTML.match(/Frage (\d) von/) || [])[1]; const f = F[Number(m) - 1]; const bs = [...document.querySelectorAll('#dlgKnoepfe button')]; const w = bs.find(x => x.textContent.trim() === (f.o ? f.o[f.r] : '').trim()) || bs[0]; w.click(); }); await pg.waitForTimeout(150); }
  const R2 = await pg.evaluate(() => ({ brief: /Aufgabe geritten: Note/.test(document.getElementById('dlg').innerHTML) || (spiel.post || []).some(x => /Aufgabe geritten: Note/.test(x.text)), termine: untTerminListe().length, nacht: (() => { try { naechsteNacht(); return true; } catch (e) { return String(e); } })() }));
  ok('Ergebnis nennt die Note der Aufgabe', R2.brief, JSON.stringify(R2)); ok('Termin erledigt', R2.termine === 0); ok('Nacht läuft', R2.nacht === true, String(R2.nacht));
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | ').slice(0, 300));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'ROT' : 'ALLES GRÜN'); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
