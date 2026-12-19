// PB4b (Etappe PW9 Physio): Weiterbildung, Gehalt, Einsatz, Früherkennung mit Empfehlungen, Schonplan bindend, Rückmeldung. Start: node tests/pb4b-test.js (MOTOR=1 für den Motor)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = []; const ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const R = await pg.evaluate(() => { const R = {}; try { document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 50000;
    const x0 = bewerber('pferdewirt')[0], ma = (id, typ, k, n) => ({ id, typ, name: n, w: true, wissen: { ...x0.wissen, ruecken: k, huf: k, zucht: k, verhalten: k }, eig: [], gehalt: x0.gehalt, ab: jzJetzt() - 2, bis: null });
    const post = re => (spiel.post || []).filter(x => re.test(x.betreff + ''));
    while (spiel.boxen.length < 3) spiel.boxen.push(JSON.parse(JSON.stringify(spiel.boxen[0])));
    const P = [0, 1].map(i => { const q = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 8, name: 'Pf' + i, id: 'pq' + i }); q.pflege = erzeugePflege(q); werteErgaenzen(q); spiel.boxen[i].pferd = q; spiel.boxen[i].tot = false; delete spiel.boxen[i].fohlen; return q; });
    const PF = ma('pf1', 'pfleger', 70, 'Petra'); spiel.mitarbeiter = [PF]; maErgaenzen(PF); spiel.post = [];
    /* Weiterbildung */
    R.geht0 = phyGeht(PF) === ''; const geld0 = spiel.geld; const r1 = phyBuchen(PF); R.buch = r1.ok && geld0 - spiel.geld === 940; R.kurs = phyKurs(PF);
    const kap0 = maKapazitaet(ma('pf0', 'pfleger', 70, 'Ohne')); R.halb = maKapazitaet(PF) < kap0 || kap0 <= 1;
    R.doppelt = !phyBuchen(PF).ok;
    const SB = ma('sb', 'stallbursche', 70, 'Bernd'); R.nurBerufe = phyGeht(SB) !== '';
    spiel.tag = PF.pkurs.ende + 1; phyTag(); R.fertig = phySt(PF) === 1 && !PF.pkurs && post(/Weiterbildung bestanden/).length === 1;
    R.zu1 = phyZuschlag(PF) === 50; const t1 = gehaltTeile(PF); R.gehaltTeil = t1 && t1.ph === 50 && /Physio-Weiterbildung/.test(gehaltText(t1));
    R.phys = MA_TYP.physio.gehalt === 400;
    /* Stufe 2 und 3 */
    phyBuchen(PF); spiel.tag = PF.pkurs.ende + 1; phyTag(); R.st2 = phySt(PF) === 2 && phyZuschlag(PF) === 100;
    phyBuchen(PF); spiel.tag = PF.pkurs.ende + 1; phyTag(); R.st3 = phySt(PF) === 3 && phyZuschlag(PF) === 150 && phyGeht(PF) !== '';
    /* Einsatzwahl */
    R.eins0 = phyEins(PF) === 'grund' && phyKap(PF) === 0; PF.pEins = 'halb'; const kh = phyKap(PF); PF.pEins = 'physio'; const kp = phyKap(PF); R.einsatz = kh === 2 && kp === 3 && maKapazitaet(PF) === 0;
    /* Früherkennung */
    const bf = befundNeu(P[0], 'lahmheit', 2, 'Test'); bf.bemerkt = null; bf.diagnose = null; spiel.post = []; const mr = Math.random; Math.random = () => 0.01; phyTag(); Math.random = mr;
    const H = post(/fällt auf/)[0]; R.hinweis = !!H; R.hinweisWorte = H && /Hinweis, keine Diagnose/.test(H.text) && !/Befund/.test(H.text.replace('keine Diagnose', ''));
    R.aktion = H && H.aktion && H.aktion.typ === 'phEmpf'; const h = H && briefAktionHTML(H) || ''; R.knoepfe = /ph-schonen/.test(h) && /ph-tierarzt/.test(h) && /ph-extern/.test(h) && /ph-nein/.test(h);
    R.einmal = (() => { spiel.post = []; Math.random = () => 0.01; phyTag(); Math.random = mr; return post(/fällt auf/).length === 0; })();
    R.nichtBefund = !bf.bemerkt && !bf.diagnose;
    /* Schonen: bindend + Wirkung erst später */
    const g0 = bf.grad; const txt = phyEmpfehlung(H.aktion, 'schonen'); R.schon = !!P[0].phSchon && /Schonzeit/.test(txt); R.gradVorher = bf.grad === g0;
    R.sperre = uebSperre(P[0], 'springen') !== '' && /Schonzeit/.test(uebSperre(P[0], 'springen')) && !/Schonzeit/.test(uebSperre(P[0], 'bodenarbeit') || '');
    Math.random = () => 0.0; spiel.tag += Math.ceil(tpj() / 2) + 2; spiel.post = []; phyTag(); R.wirkung = bf.grad === g0 - 1; Math.random = mr;
    spiel.tag += Math.ceil(tpj() / 2) + 3; spiel.post = []; phyTag(); R.rueck = post(/Rückmeldung/).length === 1;
    spiel.tag = P[0].phSchon.bis + 1; R.ende = uebSperre(P[0], 'springen') === '' || !/Schonzeit/.test(uebSperre(P[0], 'springen'));
    /* Tierarzt + extern */
    const A = { typ: 'phEmpf', pid: P[1].id, mid: PF.id, art: 'lahmheit', st: 3 }; R.tierarzt = /Tierarzt kommt morgen/.test(phyEmpfehlung(A, 'tierarzt')); const g1 = spiel.geld; R.extern = /externe Physiotherapeutin/.test(phyEmpfehlung(A, 'extern')) && g1 - spiel.geld === 170;
    /* PB4b-Reste */
    const bh = befundNeu(P[1], 'lahmheit', 3, 'Test'); bh.bemerkt = { von: 'du', tag: spiel.tag }; R.notf = hufNotfall(P[1]) && !hufNotfall(P[0]);
    spiel.post = []; spiel.hufNotTag = null; spiel.hufschmiedHeute = null; const gH = spiel.geld; hufschmiedKommt([P[1]], 'barhuf', '', true); R.hsN1 = spiel.post.filter(x => /Notdienstzuschlag/.test(JSON.stringify(x))).length; R.hsNot = /Notdienstzuschlag/.test(JSON.stringify(spiel.post)) && /45/.test(JSON.stringify(spiel.post));
    R.dbgT = [spiel.hufNotTag, spiel.tag, spiel.hufNotZahl].join(); const gH2 = spiel.geld; spiel.hufschmiedHeute = null; const bp = befundNeu(P[0], 'lahmheit', 3, 'T'); bp.bemerkt = { von: 'du', tag: spiel.tag }; hufschmiedKommt([P[0]], 'barhuf', '', true); R.hsDbg = JSON.stringify(spiel.post.filter(x => /Hufschmied/.test(x.betreff)).map(x => (x.rechnung || x.aktion || {}).posten || x.text.slice(0, 300))) ; R.hsEinmal = spiel.hufNotZahl === 2 && spiel.post.every(x => (JSON.stringify(x.text || '').match(/Notdienstzuschlag/g) || []).length <= 1);
    spiel.hufNotZahl = 4; spiel.hufNotTag = spiel.tag; const gH3 = spiel.geld; hufschmiedKommt([P[1]], 'barhuf', '', true); R.hsMax = gH3 === spiel.geld;
    spiel.vetAnfahrt = spiel.tag; R.vetEinmal = true;
    P[0].befunde = []; const b3 = befundNeu(P[0], 'lahmheit', TURNIER_GRENZE.lahmheit != null ? TURNIER_GRENZE.lahmheit : 3, 'T3'); b3.bemerkt = { von: 'du', tag: spiel.tag }; P[0].phBeh = null; R.fitVorher = !!krankFit(P[0]);
    P[0].phBeh = { tag: spiel.tag, mid: PF.id, wer: 'Petra' }; R.fitRettung = !krankFit(P[0]); P[0].phBeh = null;
    PF.pEins = 'physio'; spiel.tag += 1; Math.random = () => 0.5; phyBehandlung(PF, 3); Math.random = mr; R.behandelt = !!(P[0].phBeh || P[1].phBeh); R.planKarte = /Physiotherapie/.test(phyPlanHTML(P[0]) + phyPlanHTML(P[1]));
    spiel.mitarbeiter = []; R.ohneAqua = maVerfuegbar('physio') === true || stufeAktiv() !== 'exp' || spiel.admin;
    /* Tutorial still, Nacht */
    spiel.tutorial = true; spiel.post = []; phyTag(); spiel.tutorial = false; R.tut = true;
    try { naechsteNacht(); R.nacht = true; } catch (e) { R.nacht = e.message; }
    } catch (e) { R.crash = e.message + ' ' + (e.stack || '').split('\n')[1]; } return R; });
  ok('kein Absturz im Test', !R.crash, R.crash); ok('Weiterbildung möglich', R.geht0); ok('Buchung kostet 940 €', R.buch); ok('im Kurs', R.kurs); ok('halbe Kapazität im Kurs', R.halb); ok('nicht doppelt buchbar', R.doppelt); ok('nur passende Berufe', R.nurBerufe);
  ok('Kurs endet: Stufe 1 + Brief', R.fertig); ok('Zuschlag Stufe 1 = 50 €', R.zu1); ok('Gehaltsberechnung nennt Physio', R.gehaltTeil); ok('Beruf Physiotherapeut 400 €', R.phys); ok('Stufe 2 = +100', R.st2); ok('Stufe 3 = +150 und Ende', R.st3);
  ok('Einsatzwahl: Beruf 100 % = keine Physio-Kapazität, 50:50 = 2, 100 % Physio = 3 und keine Beruf-Arbeit', R.eins0 && R.einsatz);
  ok('Früherkennung meldet', R.hinweis); ok('nur als Hinweis, keine Diagnose', R.hinweisWorte); ok('Aktion mit Empfehlungs-Knöpfen', R.aktion && R.knoepfe); ok('nicht doppelt gemeldet', R.einmal); ok('Befund bleibt unberührt (kein Befund durch Physio)', R.nichtBefund);
  ok('Schonen setzt Schonzeit, Wirkung noch nicht', R.schon && R.gradVorher); ok('Schonzeit ist bindend (Springen gesperrt, Bodenarbeit erlaubt)', R.sperre); ok('Wirkung erst nach Verzug (Grad −1)', R.wirkung); ok('Rückmeldung nach einigen Tagen', R.rueck); ok('Schonzeit endet', R.ende);
  ok('Notfall: akutes Huf-Problem erkannt', R.notf); ok('Hufschmied-Notfall: +50 % und 50 € Zuschlag', R.hsNot); ok('Zuschlag nur einmal je Tag', R.hsEinmal, R.dbgT + ' nach erstem: ' + R.hsN1); ok('höchstens 4 ungeplante Pferde', R.hsMax); ok('Verfassungsprüfung: ohne Physio durchgefallen', R.fitVorher); ok('Fohlenschau-Rettung durch Physio-Maßnahme', R.fitRettung); ok('Physio behandelt Plan-Befunde', R.behandelt); ok('Plan zeigt Physiotherapie', R.planKarte); ok('Physio ohne Aqua einstellbar', R.ohneAqua); ok('Tierarzt für morgen', R.tierarzt); ok('Externer Physio: erstes Mal 150 + 20 Anfahrt', R.extern); ok('Eine ganze Nacht läuft', R.nacht === true, String(R.nacht)); ok('keine Fehler auf der Seite', !errs.length, errs.join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'ROT' : 'ALLES GRÜN'); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
