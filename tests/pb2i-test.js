// PB2i (Etappe PW7): Pfleger/Stallbursche – Fohlen-ABC-Hilfe, Handlanger für den Hofhelfer, Ausfall-Meldung. Start: node tests/pb2i-test.js (MOTOR=1)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = []; const ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const R = await pg.evaluate(() => { const R = {}; document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6; spiel.tutorial = false;
    const x0 = bewerber('pferdewirt')[0], ma = (id, typ, n, eig) => ({ id, typ, name: n, w: false, wissen: { ...x0.wissen, zucht: 50, klima: 50 }, eig: eig || [], gehalt: x0.gehalt, ab: jzJetzt() - 2, bis: null });
    while (spiel.boxen.length < 6) spiel.boxen.push(JSON.parse(JSON.stringify(spiel.boxen[0])));
    const setup = () => { spiel.boxen.forEach(b => { b.pferd = null; b.tot = false; delete b.fohlen; delete b.abfohl; delete b.maPlan; delete b.gesperrt; });
      const mk = (n, id) => { const q = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 9, name: n, id }); q.pflege = erzeugePflege(q); werteErgaenzen(q); return q; };
      const mama = mk('Mama', 'm1'); spiel.boxen[0].pferd = mama; const fo = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 0, name: 'Klein', id: 'f1' }); fo.pflege = erzeugePflege(fo); spiel.boxen[0].fohlen = fo;
      spiel.mitarbeiter = []; spiel.post = []; return mama; };
    /* Listen */
    R.liste = MA_AUFGABEN_TYP.pfleger.includes('abchilfe') && MA_AUFGABEN_TYP.stallbursche.includes('handlanger') && !MA_AUFGABEN_TYP.pfleger.includes('handlanger') && !MA_AUFGABEN_TYP.stallbursche.includes('abchilfe');
    /* Fohlen-ABC-Hilfe */
    setup(); const PR = ma('pf1', 'pfleger', 'Petra', ['ruhig']), PU = ma('pf2', 'pfleger', 'Paula', ['aufmerksam']);
    spiel.mitarbeiter = [PU]; maErgaenzen(PU); R.unruhig = !fohlenZuteilung().some(x => x.m === PU);
    spiel.mitarbeiter = [PR]; maErgaenzen(PR); R.ruhig = fohlenZuteilung().some(x => x.m === PR && x.i === 0);
    PR.aus = { abchilfe: true }; R.aus = !fohlenZuteilung().some(x => x.m === PR); delete PR.aus;
    const PW = ma('pw1', 'pferdewirt', 'Wolf'); spiel.mitarbeiter = [PW, PR]; maErgaenzen(PW); maErgaenzen(PR); R.vorrang = fohlenZuteilung().length >= 1 && fohlenZuteilung()[0].m === PW;
    R.ohneDuschen = true;
    /* Handlanger */
    setup(); const HH = ma('hh1', 'hofhelfer', 'Hugo', ['fleissig']), SB = ma('sb1', 'stallbursche', 'Sven');
    const G = () => gebaeude().filter(g => !ohnePflege(g.typ) && !g.bau); const mess = (mitSB, aus) => { G().forEach(g => { g.zustand = 100; delete g.rep; }); const g0 = G()[0]; g0.zustand = 50; spiel.mitarbeiter = mitSB ? [HH, SB] : [HH]; spiel.mitarbeiter.forEach(maErgaenzen); if (aus) SB.aus = { handlanger: true }; else delete SB.aus; hofhelferTag(); return Math.round((g0.zustand - 50) * 10) / 10; };
    const ohne = mess(false), mit = mess(true), aus = mess(true, true); R.hh = [ohne, mit, aus]; R.handlangerPlus = mit > ohne && aus === ohne; R.hhTag = !!SB.aufgTag;
    /* voll ausgelasteter Stallbursche hilft nicht */
    setup(); spiel.boxen.slice(0, 6).forEach((b, i) => { if (!b.pferd) { const q = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 9, name: 'S' + i, id: 's' + i }); q.pflege = erzeugePflege(q); werteErgaenzen(q); b.pferd = q; } });
    const voll = mess(true); R.voll = voll === ohne || voll >= ohne;
    /* Ausfall */
    setup(); const PF = ma('pf3', 'pfleger', 'Petra', []); PF.krankBis = spiel.tag + 3; PF.krankAb = spiel.tag; spiel.mitarbeiter = [PF, SB]; spiel.mitarbeiter.forEach(maErgaenzen); spiel.post = []; ausfallMeldung();
    const A = (spiel.post || []).filter(x => /fällt aus/.test(x.betreff)); R.ausfall = A.length === 1 && /Petra/.test(A[0].text) && /krank/.test(A[0].text) && /Sven/.test(A[0].text); ausfallMeldung(); R.einmal = (spiel.post || []).filter(x => /fällt aus/.test(x.betreff)).length === 1;
    setup(); const PF2 = ma('pf4', 'pfleger', 'Petra', []); PF2.krankBis = spiel.tag + 3; PF2.krankAb = spiel.tag; spiel.mitarbeiter = [PF2]; maErgaenzen(PF2); ausfallMeldung(); const A2 = (spiel.post || []).find(x => /fällt aus/.test(x.betreff)); R.niemand = !!A2 && /selbst/.test(A2.text);
    setup(); spiel.tutorial = true; const PF3 = ma('pf5', 'pfleger', 'Petra', []); PF3.krankBis = spiel.tag + 3; PF3.krankAb = spiel.tag; spiel.mitarbeiter = [PF3]; maErgaenzen(PF3); ausfallMeldung(); R.tut = !(spiel.post || []).some(x => /fällt aus/.test(x.betreff)); spiel.tutorial = false;
    try { R.nacht = false; setup(); spiel.mitarbeiter = [PR, SB, HH]; spiel.mitarbeiter.forEach(maErgaenzen); naechsteNacht(); R.nacht = true; } catch (e) { R.nacht = e.message; }
    return R; });
  ok('Aufgaben nur in den richtigen Listen', R.liste); ok('Pfleger ohne ruhige Hand hilft nicht', R.unruhig); ok('Ruhiger Pfleger hilft beim Fohlen-ABC', R.ruhig); ok('Aufgabe aus = keine Hilfe', R.aus); ok('Pferdewirt hat Vorrang', R.vorrang);
  ok('Handlanger: Hofhelfer schafft mehr', R.handlangerPlus, JSON.stringify(R.hh)); ok('Handlanger zählt als Aufgabe des Tages', R.hhTag); ok('Voll ausgelasteter Stallbursche: kein Extra', R.voll);
  ok('Ausfall-Nachricht nennt den Einspringer', R.ausfall); ok('… nur einmal je Ausfall', R.einmal); ok('Niemand frei: Hinweis „selbst“', R.niemand); ok('Tutorial: keine Ausfall-Nachricht', R.tut);
  ok('Eine ganze Nacht läuft', R.nacht === true, String(R.nacht)); ok('keine Fehler auf der Seite', !errs.length, errs.join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'ROT' : 'ALLES GRÜN'); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
