// PB1h (Etappe PW6, 15.12.2026): Besamungswart. Start: node tests/pb1h-test.js (MOTOR=1 für den Motor)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.evaluate(() => { const h = document.getElementById('hinweisBlase'); if (h) h.remove(); }); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = []; const ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const R = await pg.evaluate(() => { const R = {}; document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6;
    const x0 = bewerber('pferdewirt')[0], ma = (id, typ, w, n) => ({ id, typ, name: n, w: true, wissen: { ...x0.wissen, zucht: w }, eig: [], gehalt: x0.gehalt, ab: jzJetzt() - 2, bis: null });
    const mk = (name, g, alter, id) => { const P = neuesPferd({ rasse: 'hannoveraner', geschlecht: g, alter, name, id }); P.pflege = erzeugePflege(P); P.werte = P.werte || erzeugeWerte(P); werteErgaenzen(P); return P; };
    const pw = ma('pw1', 'pferdewirt', 80, 'Zora'); spiel.mitarbeiter = [pw]; maErgaenzen(pw);
    const S = mk('Stina', 'Stute', 8, 's1'); spiel.boxen[0].pferd = S; const H = spiel.boxen[1].pferd || mk('Hengst', 'Hengst', 8, 'h1'); H.geschlecht = 'Hengst'; spiel.boxen[1].pferd = H;
    R.ohne = [besamer() === null, besFaktor()]; const c0 = deckChance(S, H, 'besamung');
    const g0 = spiel.geld; const rb = besBuchen(pw); R.buch = rb.ok && Math.round(g0 - spiel.geld) === BES.preis;
    R.weg = !maDa(pw) === false; spiel.tag += 1; R.imKurs = !maDa(pw); R.besamer1 = besamer() === null;
    spiel.tag += besTage(); besTag(); R.fertig = !!pw.besamung && !pw.bkurs; R.titel = /Besamungswart/.test(maTitel(pw)); R.brief = (spiel.post || []).some(x => /Besamungswart bestanden/.test(x.betreff));
    R.besamer2 = !!besamer(); R.faktor = besFaktor(); const c1 = deckChance(S, H, 'besamung'); R.chance = c1 < c0 && c1 > c0 * 0.85;
    R.nochmal = !besBuchen(pw).ok;
    /* Kosten: Besamung ohne Tierarzt */
    S.gedeckt = null; delete S.traechtig; const g1 = spiel.geld; deckKern(S, H, 'besamung'); R.dbg = [g1 - spiel.geld, istDeckstation(H), (spiel.boxen[1].pferd === H)]; R.ohneTierarzt = Math.round(g1 - spiel.geld) <= (decktaxe(H) * 0 + 1) || Math.abs(g1 - spiel.geld) < DECK_ART.besamung.tierarzt;
    /* Tiefgefrier bleibt beim Tierarzt */
    S.gedeckt = null; delete S.traechtig; const g2 = spiel.geld; try { deckKern(S, H, 'tief'); } catch (e) { } R.tief = g2 - spiel.geld >= DECK_ART.tief.tierarzt;
    /* Meister ohne Lehrgang */
    spiel.mitarbeiter = [ma('sm1', 'stallmeister', 60, 'Meta')]; maErgaenzen(spiel.mitarbeiter[0]); R.meister = !!besamer(); R.meisterKurs = !besBuchen(spiel.mitarbeiter[0]).ok;
    /* Aufgabe aus */
    spiel.mitarbeiter[0].aus = spiel.mitarbeiter[0].aus || {}; const aus0 = !!besamer(); spiel.mitarbeiter[0].aus.besamen = true; R.aus = aus0 && !besamer(); delete spiel.mitarbeiter[0].aus.besamen;
    /* Pferdewirt Haltung kann den Lehrgang nicht */
    const hs = ma('hs1', 'pferdewirtHS', 50, 'Hans'); R.hs = !!besLehrgangGeht(hs);
    /* Geld knapp */
    const p2 = ma('pw2', 'pferdewirt', 50, 'Pia'); spiel.admin = false; spiel.geld = 100; R.knapp = !besBuchen(p2).ok && !p2.bkurs;
    return R; });
  ok('Ohne Lehrgang kein Besamungswart', R.ohne[0] && R.ohne[1] === 1, JSON.stringify(R.ohne));
  ok('Lehrgang buchen kostet 2.800 €', R.buch);
  ok('Im Lehrgang fehlt er im Stall', R.imKurs && R.besamer1);
  ok('Nach dem Lehrgang: Besamungswart, Titel, Brief', R.fertig && R.titel && R.brief);
  ok('Besamungswart besamt; Chance etwas kleiner als beim Tierarzt', R.besamer2 && R.chance, R.faktor + ' ' + R.chance);
  ok('Lehrgang nur einmal', R.nochmal);
  ok('Besamung kostet keinen Tierarzt mehr', R.ohneTierarzt, JSON.stringify(R.dbg));
  ok('Tiefgefriersamen bleibt beim Tierarzt', R.tief);
  ok('Meister besamt ohne Lehrgang (kein Lehrgang buchbar)', R.meister && R.meisterKurs);
  ok('Aufgabe „Stuten besamen“ lässt sich ausschalten', R.aus);
  ok('Pferdewirt Haltung kann den Lehrgang nicht', R.hs);
  ok('Zu wenig Geld: Lehrgang geht nicht', R.knapp);
  ok('keine Fehler auf der Seite', !errs.length, errs.join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'ROT' : 'ALLES GRÜN'); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
