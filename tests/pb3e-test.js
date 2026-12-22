// PB3e (Etappe PW8): Reitunterricht beim Bereiter als Termin mit drei Fragen. Start: node tests/pb3e-test.js (MOTOR=1)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = []; const ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const R = await pg.evaluate(async () => { const R = {}; document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6; spiel.tutorial = false; spiel.admin = true;
    const x0 = bewerber('pferdewirt')[0], BF = { id: 'b1', typ: 'bereiter', name: 'Bea', w: true, wissen: { ...x0.wissen, ruecken: 70, verhalten: 40 }, eig: [], gehalt: x0.gehalt, ab: jzJetzt() - 2, bis: null }; spiel.mitarbeiter = [BF]; maErgaenzen(BF);
    const q = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 9, name: 'Hanna', id: 'h1' }); q.pflege = erzeugePflege(q); werteErgaenzen(q); spiel.boxen.forEach(b => { b.pferd = null; }); spiel.boxen[0].pferd = q;
    const q2 = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 9, name: 'Hilde', id: 'h2' }); q2.pflege = erzeugePflege(q2); werteErgaenzen(q2); spiel.boxen[1].pferd = q2; q.reiterStandFest = { dressur: 30, western: 30, rennen: 30 }; q2.reiterStandFest = { dressur: 50 };
    R.anlage = unterrichtAnlage('dressur'); if (!R.anlage) { try { bauStarten('reitplatz', 1); planAutoSetzen(); } catch (e) { } R.anlage = unterrichtAnlage('dressur'); }
    R.fragenOk = Object.keys(REITER_DISZ).every(g => UNT_FRAGEN[g] && UNT_FRAGEN[g].length === 3 && UNT_FRAGEN[g].every(L => L.length >= 3 && L.every(f => f.a.length === 3 && f.r >= 0 && f.r < 3 && f.l)) && UNT_NAECHST[g].length === 3);
    const L = unterrichtLehrer('dressur'); R.lehrer = L.map(x => x.id + ':' + x.ko + ':' + x.preis).join(','); R.hatBea = L.some(x => x.id === 'b1' && x.preis === UNT.fest); R.hatExt = L.some(x => /^ext/.test(x.id) && x.ext && x.preis > UNT.ext[+x.id.slice(3)]);
    R.lehrerWest = unterrichtLehrer('western').every(x => x.id !== 'b1'); R.lehrerRenn = unterrichtLehrer('rennen').every(x => x.id !== 'b1');
    const P = unterrichtPferde('dressur'); R.pferde = P.length; R.wort = !!P[0] && !!P[0].wort; R.fOk = P.every(x => x.f > 0 && x.f <= 1);
    /* Anlage fehlt */
    const gOhne = Object.keys(REITER_DISZ).find(g => g !== 'fahren' && !unterrichtAnlage(g)); R.ohneG = gOhne || 'keine'; if (gOhne) { const rb = unterrichtBuchen(gOhne, 'b1', 'h1'); R.rennFehler = rb.fehler || ''; R.rennNein = /nötige Anlage/.test(R.rennFehler) ? 'nein' : 'da'; } else { R.rennNein = 'nein'; R.rennFehler = 'nötige Anlage'; }
    /* Buchen */
    spiel.reiter = spiel.reiter || {}; reiterErgaenzen(); spiel.reiter.koennen.dressur = 20; const geld0 = spiel.geld;
    const bu = unterrichtBuchen('dressur', 'b1', 'h1'); R.gebucht = !!bu.ok && untTerminListe().length === 1 && untTerminListe()[0].tag === spiel.tag + 1; R.geldNochDa = spiel.geld === geld0;
    const doppelt = unterrichtBuchen('dressur', 'b1', 'h2'); R.doppeltLehrer = !!doppelt.fehler; const doppeltPferd = unterrichtBuchen('dressur', 'ext', 'h1'); R.doppeltPferd = !!doppeltPferd.fehler;
    R.kalender = kalTermine(jzJetzt()).some(t => /Reitstunde Dressur/.test(t.text)) || kalTermine(jzJetzt() + 1).some(t => /Reitstunde Dressur/.test(t.text));
    /* Termin: Tag erreichen */
    spiel.tag++; spiel.post = []; unterrichtMorgen(); R.markiert = q.unterrichtTag === spiel.tag && BF.unterrichtTag === spiel.tag; R.brief = (spiel.post || []).some(x => /Reitstunde heute/.test(x.betreff) && x.aktion && x.aktion.typ === 'unterricht');
    R.sperre = /Reitunterricht/.test(trainSperre(q, spiel.boxen[0], false)); R.bereiterLeer = bereiterTrainiert(q2, BF).length === 0;
    R.postN = (spiel.post || []).map(x => x.betreff).join(" / "); R.terms = JSON.stringify(untTerminListe()); R.tagJetzt = spiel.tag; const bh = (spiel.post || []).find(x => /Reitstunde heute/.test(x.betreff)); R.knopf = !!bh && /Stunde beginnen/.test(briefAktionHTML(bh));
    /* Stunde: 3 Fragen, alle richtig */
    if (!untTerminListe()[0]) return R; const t = untTerminListe()[0], F = unterrichtFragen(t); R.drei = F.length === 3; const k0 = reiterKoennen('dressur'); const e1 = unterrichtErgebnis(t.id, F.map(f => f.r)); R.richtig = e1.richtig === 3 && e1.x > 0; const gain1 = reiterKoennen('dressur') - k0;
    R.bezahlt = true; R.brief2 = (spiel.post || []).some(x => /Reitstunde: Dressur/.test(x.betreff) && /Als Nächstes üben/.test(x.text)); R.fertig = untTerminListe().length === 0;
    /* alles falsch = weniger */
    spiel.reiter.koennen.dressur = 20; q.unterrichtTag = null; BF.unterrichtTag = null; spiel.admin = false; spiel.geld = 5000; spiel.boxen[0].pferd = q; const b2 = unterrichtBuchen('dressur', 'b1', 'h1'); R.b2 = !!b2.ok; spiel.tag++; unterrichtMorgen();
    const t2 = untTerminListe()[0], F2 = unterrichtFragen(t2), k1 = reiterKoennen('dressur'), g0 = spiel.geld; const e2 = unterrichtErgebnis(t2.id, F2.map(f => (f.r + 1) % 3)); const gain2 = reiterKoennen('dressur') - k1; R.falsch = e2.richtig === 0 && gain2 < gain1 && gain2 > 0; R.kosten = Math.round(g0 - spiel.geld) === UNT.fest; R.tippFalsch = /Als Nächstes üben/.test(e2.text);
    /* Lehrer kann nicht mehr beibringen */
    spiel.reiter.koennen.dressur = 80; const b3 = unterrichtBuchen('dressur', 'b1', 'h1'); R.grenze = !!b3.fehler && /nicht weiter/.test(b3.fehler);
    /* Extern: Preis + Fahrt */
    spiel.reiter.koennen.dressur = 20; q.unterrichtTag = null; const b4 = unterrichtBuchen('dressur', L.find(x => x.ext).id, 'h1'); R.extBuch = !!b4.ok && b4.L.preis === UNT.ext[+b4.L.id.slice(3)] + b4.L.fahrt; /* seit FB2: vier externe Lehrer zur Wahl */ spiel.tag++; unterrichtMorgen(); const t4 = untTerminListe()[0]; R.extT = !!t4 && t4.ext;
    /* Nicht angetreten: verfällt, extern halbe Gebühr */
    spiel.tag++; const gg = spiel.geld; unterrichtMorgen(); R.verfall = untTerminListe().length === 0 && Math.round(gg - spiel.geld) === Math.round(t4.preis / 2);
    /* Ausfall: Pferd krank */
    spiel.reiter.koennen.dressur = 20; q.unterrichtTag = null; const b5 = unterrichtBuchen('dressur', 'b1', 'h1'); q.klinik = { x: 1 }; spiel.tag++; spiel.post = []; unterrichtMorgen(); R.ausfall = untTerminListe().length === 0 && (spiel.post || []).some(x => /fällt aus/.test(x.betreff)); delete q.klinik;
    /* Dialogfluss */
    spiel.reiter.koennen.dressur = 20; unterrichtDialog(); R.dlg1 = /Disziplin/.test(document.getElementById('dlg').innerHTML || ''); unterrichtDialog(null, null, 'dressur'); R.dlg2 = /Lehrer wählen/.test(document.getElementById('dlg').innerHTML || '');
    unterrichtDialog(null, null, 'dressur', 'b1'); R.dlg3 = /Pferd wählen/.test(document.getElementById('dlg').innerHTML || '');
    R.nacht = true; try { naechsteNacht(); } catch (e) { R.nacht = e.message; }
    return R; });
  ok('Fragen: alle Disziplinen × 3 Stufen, mindestens 3 Fragen', R.fragenOk); ok('Anlage Reitplatz da', R.anlage); ok('Lehrer: fester Bereiter 60 €, extern mit Anfahrt (' + R.lehrer + ')', R.hatBea && R.hatExt); ok('Bereiter unterrichtet kein Western/Rennen', R.lehrerWest && R.lehrerRenn);
  ok('Pferde mit Wort und Faktor', R.pferde >= 2 && R.wort && R.fOk, JSON.stringify([R.pferde, R.wort, R.fOk])); ok('Rennen ohne Rennbahn nicht buchbar: ' + R.rennNein, R.rennNein === 'nein' && /nötige Anlage/.test(R.rennFehler), R.rennFehler);
  ok('Buchen für morgen, noch kein Geld', R.gebucht && R.geldNochDa); ok('kein zweiter Termin gleicher Lehrer/Pferd', R.doppeltLehrer && R.doppeltPferd); ok('Kalender zeigt Reitstunde', R.kalender);
  ok('Am Termin: Pferd + Lehrer reserviert', R.markiert); ok('Brief mit Knopf', R.brief && R.knopf, R.postN + ' ' + R.terms + ' ' + R.tagJetzt); ok('Pferd wird nicht trainiert', R.sperre); ok('Bereiter trainiert nichts', R.bereiterLeer);
  ok('Stunde: 3 Fragen, alle richtig → Zuwachs', R.drei && R.richtig); ok('Brief mit „Als Nächstes üben“', R.brief2); ok('Termin weg', R.fertig); ok('Alles falsch = weniger Zuwachs, 60 € berechnet', R.b2 && R.falsch && R.kosten && R.tippFalsch, JSON.stringify([R.b2, R.falsch, R.kosten, R.tippFalsch]));
  ok('Lehrer kann nichts mehr beibringen', R.grenze); ok('Extern: Preis + Fahrt', R.extBuch && R.extT); ok('Nicht angetreten: extern halbe Gebühr', R.verfall); ok('Pferd krank: Ausfall mit Brief', R.ausfall); ok('Dialoge: Disziplin → Lehrer → Pferd', R.dlg1 && R.dlg2 && R.dlg3, JSON.stringify([R.dlg1, R.dlg2, R.dlg3]));
  ok('Nacht läuft', R.nacht === true, String(R.nacht)); ok('keine Seitenfehler', !errs.length, errs.join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'ROT' : 'ALLES GRÜN'); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
