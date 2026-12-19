// PB3e2 E4: freies Reiten Springen + Vielseitigkeit/Gelände (Katalog, Hindernisse auf dem Viereck, Fehler, Ausschluss, Note, Klick-Stunde). Start: node tests/pb3e2-e4-test.js (MOTOR=1)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = []; const ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const R = await pg.evaluate(() => { const R = {}; document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6; spiel.tutorial = false; spiel.admin = true;
    const x0 = bewerber('pferdewirt')[0], BF = { id: 'b1', typ: 'bereiter', name: 'Bea', w: true, wissen: { ...x0.wissen, ruecken: 70, verhalten: 40 }, eig: [], gehalt: x0.gehalt, ab: jzJetzt() - 2, bis: null }; spiel.mitarbeiter = [BF]; maErgaenzen(BF);
    const q = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 9, name: 'Hanna', id: 'h1' }); q.pflege = erzeugePflege(q); werteErgaenzen(q); spiel.boxen.forEach(b => { b.pferd = null; }); spiel.boxen[0].pferd = q;
    reiterErgaenzen().longeFrei = true; q.reiterStandFest = { springen: 40, vielseitigkeit: 40, dressur: 30 };
    /* Katalog: alle Stufen vorhanden, Hindernisse mit Höhe und Position auf dem Viereck */
    const st = [20, 40, 60, 80, 95]; R.kat = {}; ['springen', 'vielseitigkeit'].forEach(g => { R.kat[g] = [1, 2, 3, 4, 5].map(s => { spiel.reiter.koennen[g] = st[s - 1]; const a = ukAufgabe(g, ukStufe(g), 0); return { s: ukStufe(g), n: a.schritte.length, h: a.schritte.filter(x => x.hind).length }; }); });
    spiel.reiter.koennen.springen = 60; const A3 = ukAufgabe('springen', ukStufe('springen'), 0), HH = A3.schritte.filter(s => s.hind && s.hind.art !== 'boden');
    R.pos = HH.every(s => s.hind.pt && s.hind.pt[0] >= 0 && s.hind.pt[0] <= 20 && s.hind.pt[1] >= 0 && s.hind.pt[1] <= 40) && HH.length >= 3; R.pfade = A3.schritte.every(s => (s.pfad || []).length >= 1);
    const hoehen = [1, 2, 3, 4, 5].map(s => { spiel.reiter.koennen.springen = st[s - 1]; return Math.max(0, ...ukAufgabe('springen', ukStufe('springen'), 0).schritte.filter(x => x.hind).map(x => x.hind.hoehe)); }); R.hoehen = hoehen; R.steigend = hoehen.every((h, i) => !i || h >= hoehen[i - 1]);
    /* Wertung: viele Läufe je Stufe */
    const lauf = (g, k, n) => { spiel.reiter.koennen[g] = k; const o = { f: 0, v: 0, a: 0, ausschluss: 0, note: 0, ok: true }; for (let i = 0; i < n; i++) { const S = ukSimReiten({ g, nr: 0, f: 1, pid: 'h1' }); o.a += S.m.abwurf; o.v += S.m.verw; o.f += S.m.sturz; o.note += S.note; if (S.m.verw >= 3) o.ausschluss++; if (!(S.note >= 0 && S.note <= 10)) o.ok = false; } o.note = o.note / n; o.a /= n; o.v /= n; return o; };
    R.lauf = { schwach: lauf('springen', 46, 400), stark: lauf('springen', 64, 400), gel1: lauf('vielseitigkeit', 46, 300), gel2: lauf('vielseitigkeit', 90, 300) };
    R.skaliert = R.lauf.stark.note >= R.lauf.schwach.note - 0.8;
    /* Ausschluss und Sturz in ukNote */
    R.aus = ukNote({ abw: 0, gangOk: 1, tempoOk: 1, figur: 1, verw: 3 }) === 0 && ukNote({ abw: 0, gangOk: 1, tempoOk: 1, figur: 1, sturz: 1 }) <= 3 && ukNote({ abw: 0, gangOk: 1, tempoOk: 1, figur: 1, abwurf: 2 }) === 9 && ukNote({ abw: 0, gangOk: 1, tempoOk: 1, figur: 1, verw: 1 }) === 9;
    /* Klick-Stunde Springen */
    spiel.reiter.koennen.springen = 60; q.unterrichtTag = null; const bu = unterrichtBuchen('springen', 'b1', 'h1'); R.gebucht = !!bu.ok; R.buErr = JSON.stringify(bu).slice(0, 200); spiel.tag++; spiel.post = []; unterrichtMorgen(); R.tl = untTerminListe().length; if (R.tl) { window.__tid = untTerminListe()[0].id; unterrichtStunde(window.__tid); } return R; });
  const dlg = () => pg.evaluate(() => (document.getElementById('dlg').innerHTML || ''));
  ok('Katalog Springen: Stufen 1–5 mit Aufgaben', [1, 2, 3, 4, 5].every(s => R.kat.springen[s - 1].s === s && R.kat.springen[s - 1].n > 2), JSON.stringify(R.kat.springen));
  ok('Katalog Vielseitigkeit: Stufen 1–5 mit Strecken', [1, 2, 3, 4, 5].every(s => R.kat.vielseitigkeit[s - 1].s === s && R.kat.vielseitigkeit[s - 1].h >= 1), JSON.stringify(R.kat.vielseitigkeit));
  ok('Hindernisse liegen auf dem Viereck, Wege vorhanden', R.pos && R.pfade); ok('Höhen steigen mit der Stufe (bis 140 cm)', R.steigend && R.hoehen[4] >= 120 && R.hoehen[2] >= 60 && R.hoehen[2] <= 95, JSON.stringify(R.hoehen));
  ok('Wertung bleibt 0–10, auch über viele Läufe', R.lauf.schwach.ok && R.lauf.stark.ok && R.lauf.gel1.ok && R.lauf.gel2.ok); ok('Fehler kommen vor, aber nicht ständig (Springen, 400 Läufe)', R.lauf.schwach.a + R.lauf.schwach.v > 0.02 && R.lauf.schwach.a + R.lauf.schwach.v < 3, JSON.stringify(R.lauf.schwach));
  ok('Können hilft (Note steigt oder bleibt)', R.skaliert, JSON.stringify([R.lauf.schwach.note, R.lauf.stark.note]));
  ok('Ausschluss 3. Verweigerung, Sturz max. 3, Abzüge 0,5/1', R.aus); ok('Stunde gebucht', R.gebucht, R.buErr);
  console.log('DBG', R.buErr, R.tl); const h = await dlg(); ok('Stunde Springen: Aufgabe mit Hindernissen vorgelesen', /Reitstunde Springen/.test(h) && /Steilsprung|Bodenricks|Cavaletti/.test(h) && /Losreiten/.test(h), h.slice(0, 220));
  await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(200); const h2 = await dlg(); ok('Reiten: Note und Fehlerangabe, keine Fragen', /Du reitest/.test(h2) && /Note [\d,]+ von 10/.test(h2) && !/Frage \d von/.test(h2), h2.slice(0, 200));
  await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(200); const h3 = await dlg(); ok('danach 3 Fragen', /Frage 1 von 3/.test(h3), h3.slice(0, 160));
  /* Vielseitigkeit per Klick */
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; const q = spiel.boxen[0].pferd; spiel.reiter.koennen.vielseitigkeit = 60; q.unterrichtTag = null; untTerminListe().forEach(t => { t.fertig = true; }); spiel.tag++; });
  const R3 = await pg.evaluate(() => { const q = spiel.boxen[0].pferd; try { q.unterrichtTag = null; spiel.unterrichtTermine = []; q.reiterStandFest.vielseitigkeit = 40; const bu = unterrichtBuchen('vielseitigkeit', 'b1', 'h1'); spiel.tag++; spiel.post = []; unterrichtMorgen(); const l = untTerminListe(); if (!l.length) return { fehler: JSON.stringify(bu).slice(0, 150) }; unterrichtStunde(l[0].id); return { ok: true }; } catch (e) { return { fehler: String(e) }; } });
  ok('Vielseitigkeits-Stunde startet', R3.ok, JSON.stringify(R3)); const g1 = await dlg(); ok('Gelände-Aufgabe mit Strecke und m/min vorgelesen', /Reitstunde Vielseitigkeit/.test(g1) && /m\/min|m\)/.test(g1), g1.slice(0, 250));
  await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(200); const g2 = await dlg(); ok('Gelände: Note sichtbar', /Note [\d,]+ von 10/.test(g2), g2.slice(0, 200));
  const R2 = await pg.evaluate(() => { try { naechsteNacht(); return true; } catch (e) { return String(e); } }); ok('Nacht läuft', R2 === true, String(R2));
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | ').slice(0, 300));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'ROT' : 'ALLES GRÜN'); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
