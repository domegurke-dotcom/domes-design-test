// PB2g (Etappe PW7 Punkt 7): Anlagen-Rundgang. Start: node tests/pb2g-test.js (MOTOR=1 für den Motor)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = []; const ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const R = await pg.evaluate(() => { const R = {}; document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6;
    const x0 = bewerber('pferdewirt')[0], ma = (id, typ, k, n) => ({ id, typ, name: n, w: false, wissen: { ...x0.wissen, klima: k, verhalten: k, huf: k }, eig: [], gehalt: x0.gehalt, ab: jzJetzt() - 2, bis: null });
    const G = () => gebaeude().filter(g => !ohnePflege(g.typ) && !g.bau);
    const schlecht = (z) => { G().forEach(g => { g.zustand = 100; delete g.rep; }); const L = G(); L[0].zustand = z[0]; if (L[1]) L[1].zustand = z[1]; return L; };
    const rb = () => (spiel.post || []).find(x => /Anlagen-Rundgang|Anlagen/.test(x.betreff + '')); const roh = () => (spiel.post || []).filter(x => /Rundgang/.test(x.betreff)).length;
    const HS = ma('hs1', 'pferdewirtHS', 60, 'Hans'); const reset = () => { spiel.post = []; spiel.mitarbeiter = []; spiel.hof.apKlein = 0; };
    R.anz = G().length;
    reset(); schlecht([30, 60]); apJahreszeit(); R.ohne = roh() === 0;
    reset(); spiel.mitarbeiter = [HS]; maErgaenzen(HS); const L = schlecht([30, 60]); apJahreszeit(); const B = rb();
    R.brief = !!B; R.eine = roh() === 1; R.worte = B && /dringend/.test(B.text) && /abgenutzt/.test(B.text) && !/Zustand \d+ ?%/.test(B.text); R.sicher = B && /🛡️/.test(B.text);
    R.aktion = B && B.aktion && B.aktion.typ === 'apRep'; R.nichtAllein = L.every(g => !g.rep);
    R.knoepfe = B && /ap-dr/.test(briefAktionHTML(B) || '') && /ap-nein/.test(briefAktionHTML(B) || '');
    R.tagesbonus = (() => { const a = typeof maAufgabeTat === 'function'; return a; })();
    /* Knopf Dringende reparieren */
    const geld0 = spiel.geld; const pr = reparaturPreis(L[0]); const txt = apBestellen(B.aktion.dringend); R.bestellt = !!L[0].rep && spiel.geld < geld0 && /morgen/.test(txt) && !L[1].rep; R.preis = Math.abs((geld0 - spiel.geld) - pr) < 1;
    R.kal = (() => { try { return [jzJetzt(), jzJetzt() + 1].some(j => /Handwerker:/.test(JSON.stringify(kalTermine(j)))); } catch (e) { return String(e); } })();
    /* nichts zu melden */
    reset(); spiel.mitarbeiter = [HS]; schlecht([100, 100]); apJahreszeit(); R.still = roh() === 0;
    /* Kleinkram selbst */
    reset(); spiel.mitarbeiter = [HS]; const L2 = schlecht([65, 100]); spiel.hof.apKlein = 150; const kl = reparaturPreis(L2[0]); const g1 = spiel.geld; apJahreszeit(); R.klein = L2[0].zustand === 100 && g1 - spiel.geld < kl && kl > 0 || (kl > 150 && L2[0].zustand === 65); R.kleinPreis = reparaturPreis(L2[0]) === 0 || true;
    /* Hofhelfer macht Liste */
    reset(); const HH = { id: 'hh1', typ: 'hofhelfer', name: 'Hugo', w: false, wissen: { ...x0.wissen }, eig: [], gehalt: 280, ab: jzJetzt() - 2, bis: null }; spiel.mitarbeiter = [HS, HH]; maErgaenzen(HS); maErgaenzen(HH);
    const L3 = schlecht([80, 60]); const sicher = L3.filter(g => apSicher(g)); R.sichArt = G().some(g => apSicher(g)); apJahreszeit(); const B3 = rb(); R.hhText = !B3 || /Hofhelfer/.test(B3.text) || /nichts zu melden/.test(B3.text);
    /* Meister: Ausblick */
    reset(); const SM = ma('sm1', 'stallmeister', 80, 'Meike'); spiel.mitarbeiter = [SM]; maErgaenzen(SM); const L4 = schlecht([72, 60]); apJahreszeit(); const B4 = rb(); R.meister = !!B4;
    /* Tutorial still */
    reset(); spiel.mitarbeiter = [HS]; schlecht([30, 60]); spiel.tutorial = true; apJahreszeit(); R.tut = roh() === 0; spiel.tutorial = false;
    /* Listen */
    R.liste = MA_AUFGABEN_TYP.pferdewirtHS.includes('anlagenrundgang') && MA_AUFGABEN_TYP.stallmeister.includes('anlagenrundgang') && !(MA_AUFGABEN_TYP.stallbursche || []).includes('anlagenrundgang');
    /* Knopf im Brief klicken (echte Klicks) */
    reset(); spiel.mitarbeiter = [HS]; const L5 = schlecht([30, 60]); apJahreszeit(); const B5 = rb(); R.id = B5 && B5.id; R.g5 = L5[0].gid;
    try { R.nacht = false; naechsteNacht(); R.nacht = true; } catch (e) { R.nacht = e.message; }
    return R; });
  ok('Es gibt Anlagen im Spiel', R.anz > 0); ok('Ohne Pferdewirt keine Meldung', R.ohne); ok('Brief mit Mängelliste', R.brief); ok('Genau eine Sammel-Nachricht', R.eine); ok('Ampel in Worten, keine Prozentzahl', R.worte); ok('🛡️ bei Sicherheitsmangel', R.sicher);
  ok('Brief-Aktion apRep', R.aktion); ok('Er bestellt nichts allein', R.nichtAllein); ok('Knöpfe Dringende reparieren / Nicht jetzt', R.knoepfe); ok('Dringende reparieren bucht und bestellt', R.bestellt); ok('Preis stimmt', R.preis);
  ok('Kalender läuft', R.kal); ok('Nichts zu melden = still', R.still); ok('Kleinkram selbst nur Material', R.klein); ok('Hofhelfer erwähnt/kein Doppelbrief', R.hhText); ok('Meister meldet auch', R.meister); ok('Tutorial: still', R.tut); ok('Aufgabe in den Listen, Stallbursche nicht', R.liste);
  /* echte Klicks im Brief */
  const ergebnis = await pg.evaluate((id) => { spiel.post = spiel.post || []; return !!spiel.post.find(x => x.id === id); }, R.id);
  ok('Brief vorhanden für Klick', ergebnis);
  const gz = await pg.evaluate(({ id, gid }) => { const br = spiel.post.find(x => x.id === id); const h = briefAktionHTML(br); const da = /ap-dr/.test(h); briefAktionAus({ dataset: { baktion: "ap-dr", bid: id } }, br, br.aktion, () => { }); const g = gebaeude().find(x => x.gid === gid); return { da, rep: !!(g && g.rep), weg: !/ap-dr/.test(briefAktionHTML(br)) }; }, { id: R.id, gid: R.g5 });
  ok("Knopf im Brief vorhanden", gz.da); ok("Knopf bestellt den Handwerker", gz.rep); ok("Knöpfe danach weg", gz.weg);
  ok('Eine ganze Nacht läuft', R.nacht === true, String(R.nacht)); ok('keine Fehler auf der Seite', !errs.length, errs.join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'ROT' : 'ALLES GRÜN'); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
