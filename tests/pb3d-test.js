// PB3d (Etappe PW8): externer Bereiter in vier Stufen. Start: node tests/pb3d-test.js (MOTOR=1)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = []; const ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const R = await pg.evaluate(async () => { const R = {}; document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6; spiel.tutorial = false; spiel.mitarbeiter = [];
    const mk = (n, id) => { const q = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 9, name: n, id }); q.pflege = erzeugePflege(q); werteErgaenzen(q); return q; };
    const q1 = mk('Anna', 'a1'), q2 = mk('Bella', 'a2'); spiel.boxen.forEach(b => { b.pferd = null; }); spiel.boxen[0].pferd = q1; spiel.boxen[1].pferd = q2;
    R.def = extStufeNr() === 2 && BEREITER_EXTERN.wissen.ruecken === 60 && extStufe().preis === 35;
    const w = []; for (let n = 1; n <= 4; n++) { spiel.hof.externStufe = n; w.push(BEREITER_EXTERN.wissen.ruecken); } R.wissen = w.join(','); R.steigt = w.every((x, i) => i === 0 || x > w[i - 1]);
    spiel.hof.externStufe = 99; R.klemmt = extStufeNr() === 4; spiel.hof.externStufe = 0; R.klemmt2 = extStufeNr() === 2;
    const preise = []; for (let n = 1; n <= 4; n++) { spiel.hof.externStufe = n; preise.push(extStufe().preis); } R.preis = preise.join(','); R.preisSteigt = preise.every((x, i) => i === 0 || x > preise[i - 1]);
    /* Kosten je Stufe: zwei Pferde, mehrere Tage */
    const kosten = {}; for (const n of [1, 4]) { spiel.hof.externStufe = n; q1.bereiterTage = tpj(); q2.bereiterTage = tpj(); delete spiel.bereiterEinheiten; delete spiel.bereiterFahrt; spiel.post = []; let ein = 0, tg = 0;
      for (let t = 0; t < 3; t++) { spiel.tag += 1; [q1, q2].forEach(q => { delete q.trainHeute; delete q.bereiterJz; q.energie = 100; }); bereiterExternTag(); } 
      R['fahrt' + n] = Object.keys(spiel.bereiterFahrt || {}).length; R['ein' + n] = Object.values(spiel.bereiterEinheiten || {}).reduce((a, x) => a + x.n, 0);
      const vor = spiel.geld; bereiterAbrechnung(); const br = (spiel.post || []).find(x => /Rechnung/.test(x.betreff)); R['rechn' + n] = !!br; R['text' + n] = br ? br.text.replace(/<[^>]+>/g, ' ').slice(0, 300) : ''; }
    R.einmalFahrt = R.fahrt1 <= 3 && R.fahrt1 >= 1 && R.ein1 >= R.fahrt1;   /* Fahrt je Tag, nicht je Pferd */
    R.anfahrtText = /Anfahrt/.test(R.text1) && /einmal je Besuchstag/.test(R.text1);
    R.teurer = /85/.test(R.text4) && /20/.test(R.text1);
    /* gröber planen: extern nutzt nicht tpWahl */
    spiel.hof.externStufe = 4; let tp = 0; const orig = tpWahl; window.__n = 0; try { bereiterWahl(q1, BEREITER_EXTERN); R.extGrob = true; } catch (e) { R.extGrob = e.message; }
    /* Dialog + Klick */
    externerBereiterDialog([q1, q2], () => { }); await new Promise(r => setTimeout(r, 200));
    const knoepfe = document.querySelectorAll('[data-xbs]'); R.knoepfe = knoepfe.length; knoepfe[2].click(); await new Promise(r => setTimeout(r, 200)); R.gewaehlt = extStufeNr() === 3 && !!document.querySelector('[data-xbs="3"].an');
    R.dlgText = /Anfahrt/.test(document.getElementById('dlg').textContent) /* steht hinter dem Info-Knopf */;
    document.getElementById('dlg').hidden = true;
    /* Optionen im Reiterwahl */
    const P = { disz: 'dressur', stufe: 1 }; R.nacht = true; try { naechsteNacht(); } catch (e) { R.nacht = e.message; }
    return R; });
  const R2 = await pg.evaluate(async () => { const R = {}; spiel.hof.externStufe = 2; spiel.tutorial = false;
    const K = extKandidaten(); R.kand = K.length === 4 && K.every((k, i) => k.stufe === i + 1 && k.km >= 5 && k.fahrt === extFahrtKm(k.km) && /\S+ \S+/.test(k.name)); R.kandFest = JSON.stringify(extKandidaten()) === JSON.stringify(K); R.kandNamen = K.map(k => k.name + ":" + k.km).join(" | ");
    R.fahrtKm = extFahrtKm(20) < extFahrtKm(100);
    const q = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 9, name: 'Cora', id: 'c1' }); q.pflege = erzeugePflege(q); werteErgaenzen(q); spiel.boxen.forEach(b => { b.pferd = null; }); spiel.boxen[0].pferd = q;
    const P = { disz: 'dressur', stufe: 1 }; const o1 = reiterOptionen(q, {}, P).find(o => o.id === 'bedarf'); R.tagessatz = !!o1 && o1.kosten === extTagessatz() && extTagessatz() === EXT_TURNIER * extStufe().preis + extFahrt(); R.tagInfo = o1 ? o1.info : '';
    const x0 = bewerber('pferdewirt')[0]; const BF = { id: 'b1', typ: 'bereiter', name: 'Bea', w: true, wissen: { ...x0.wissen, ruecken: 70 }, eig: [], gehalt: x0.gehalt, ab: jzJetzt() - 2, bis: null }; spiel.mitarbeiter = [BF]; maErgaenzen(BF);
    const o2 = reiterOptionen(q, {}, P); R.mitFest = o2.some(o => o.id === 'bedarf') && o2.some(o => o.id === 'm:b1');
    q.bereiterTage = tpj(); delete q.bereiterJz; delete q.trainHeute; q.energie = 100; delete spiel.bereiterEinheiten; spiel.tag += 1; bereiterExternTag(); R.mitFestKommt = (q.externRitte || 0) === 1;
    delete q.bereiterJz; q.trainHeute = { tag: spiel.tag }; bereiterExternTag(); R.mitFestSchon = (q.externRitte || 0) === 1;
    R.externRitte = q.externRitte === 1; spiel.mitarbeiter = [];
    const lauf = vm => { let n = 0, prov = 0; for (let i = 0; i < 300; i++) { const q2 = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 9, name: 'V' + i, id: 'v' + i }); q2.pflege = erzeugePflege(q2); werteErgaenzen(q2); spiel.boxen[1].pferd = q2; const wt = marktwert(q2);
        spiel.angebote = [{ id: q2.id, art: 'fest', preis: Math.round(wt * 1.15 / 50) * 50, wert: wt, sf: saisonF(), start: jzJetzt(), ende: jzJetzt() + 1, startTag: spiel.tag, endeTag: spiel.tag + 4 * tpj(), ...(vm ? { vm: 4 } : {}) }]; spiel.post = []; angeboteTag(); if (!spiel.boxen[1].pferd) { n++; if (vm) prov += (spiel.post || []).filter(x => /Provision/.test(x.betreff)).length; } spiel.boxen[1].pferd = null; spiel.angebote = []; } return [n, prov]; };
    spiel.geld = 1e6; const [a0] = lauf(false), [a1, p1] = lauf(true); R.vmChance = [a0, a1, p1]; R.vmBesser = a1 > a0; R.vmProvBrief = p1 === a1 && a1 > 0;
    const q3 = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 9, name: 'Prov', id: 'pv' }); q3.pflege = erzeugePflege(q3); werteErgaenzen(q3); spiel.boxen[1].pferd = q3; spiel.geld = 100000; const g1 = spiel.geld; const A = { id: 'pv', art: 'fest', preis: 10000, wert: 10000, sf: 1, start: jzJetzt(), ende: jzJetzt() + 1, startTag: spiel.tag, endeTag: spiel.tag + 5, vm: 2 }; spiel.angebote = [A]; angebotVerkaufen(A, 10000); R.provGenau = spiel.geld === g1 + 10000 - 1000 && !spiel.boxen[1].pferd;
    const q4 = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 9, name: 'Dora', id: 'd1' }); q4.pflege = erzeugePflege(q4); werteErgaenzen(q4); spiel.boxen[2].pferd = q4; spiel.angebote = [];
    verkaufDialog(q4, () => { }); await new Promise(r => setTimeout(r, 200)); R.vmBox = !!document.getElementById('vermarkt') && /10 % Provision/.test(document.getElementById('dlg').innerText);
    document.getElementById('vermarkt').click(); await new Promise(r => setTimeout(r, 300)); R.vmAn = q4.vermarktAn === true && document.getElementById('vermarkt').checked;
    document.getElementById('festLos').click(); await new Promise(r => setTimeout(r, 300)); const ang = (spiel.angebote || []).find(x => x.id === 'd1'); R.vmAngebot = !!ang && ang.vm === extStufeNr();
    externerBereiterDialog([q], () => { }); await new Promise(r => setTimeout(r, 200)); R.dlgKand = [...document.querySelectorAll('[data-xbs]')].every((b, i) => b.innerText.includes(K[i].name) && b.innerText.includes(K[i].km + ' km')); document.getElementById('dlg').hidden = true;
    R.nacht = true; try { naechsteNacht(); } catch (e) { R.nacht = e.message; }
    return R; });
  ok('4 Betriebe aus der Umgebung, je Stufe einer: ' + R2.kandNamen, R2.kand); ok('… bleiben je Hof fest', R2.kandFest); ok('Anfahrt wächst mit der Entfernung', R2.fahrtKm); ok('Turnier-Tagessatz (3 Einheiten + Anfahrt): ' + R2.tagInfo, R2.tagessatz); ok('Externer auch mit festem Bereiter wählbar', R2.mitFest);
  ok('Mit festem Bereiter: Externer kommt, wenn frei', R2.mitFestKommt); ok('… nicht, wenn heute schon trainiert', R2.mitFestSchon); ok('Vertrauen zum Externen zählt Einheiten', R2.externRitte);
  ok('Vermarktung: mehr Verkäufe ' + JSON.stringify(R2.vmChance), R2.vmBesser); ok('… Provisionsbrief bei jedem Verkauf', R2.vmProvBrief); ok('… Provision genau 10 %', R2.provGenau); ok('Verkaufsfenster: Kästchen mit Hinweis', R2.vmBox); ok('… Klick merkt es', R2.vmAn); ok('… Angebot trägt Vermarktung', R2.vmAngebot); ok('Dialog zeigt Name und Entfernung', R2.dlgKand); ok('Nacht läuft (2)', R2.nacht === true, String(R2.nacht));
  ok('Standard = Stufe 2 wie bisher (Können 60, 35 €)', R.def); ok('Können steigt mit der Stufe ' + R.wissen, R.steigt); ok('Stufe wird begrenzt', R.klemmt && R.klemmt2); ok('Preis steigt ' + R.preis, R.preisSteigt);
  ok('Fahrt einmal je Besuchstag (' + R.fahrt1 + ' Tage, ' + R.ein1 + ' Einheiten)', R.einmalFahrt); ok('Rechnung Stufe 1 + 4', R.rechn1 && R.rechn4, R.text1 + ' || ' + R.text4); ok('Rechnung nennt Anfahrt', R.anfahrtText, R.text1); ok('Stufe 4 teurer als 1', R.teurer, R.text4);
  ok('Externer plant ohne Fehler', R.extGrob === true, String(R.extGrob)); ok('Dialog: 4 Stufen-Knöpfe', R.knoepfe === 4, String(R.knoepfe)); ok('Klick wählt Stufe 3', R.gewaehlt); ok('Dialog nennt Anfahrt', R.dlgText); ok('Nacht läuft', R.nacht === true, String(R.nacht)); ok('keine Seitenfehler', !errs.length, errs.join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'ROT' : 'ALLES GRÜN'); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
