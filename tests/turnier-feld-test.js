// Eigene Pferde in derselben Prüfung (Dome 10.12.2026): gemeinsames Feld, nur ein Sieger, jeder bekommt seinen Brief
// Start: node tests/turnier-feld-test.js   (MOTOR=1 prüft den Motor der App)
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
    spiel.tippsAus = true; spiel.geld = 1e6; spiel.stufenAn = false;
    const neu = (name, gut) => { const p = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 9, name }); p.pflege = erzeugePflege(p); p.werte = p.werte || erzeugeWerte(p); werteErgaenzen(p); if (gut) Object.keys(p.werte.ist).forEach(k => p.werte.ist[k] = 95); p.erfolge = []; p.energie = 100; return p; };
    let sieg2 = 0, platzGleich = 0, briefeOk = 0, mitText = 0, N = 15;
    for (let r = 0; r < N; r++) {
      const P3 = ['A' + r, 'B' + r, 'C' + r].map(n => neu(n, true)); P3.forEach((p, i) => { const bx = spiel.boxen[i]; bx.pferd = p; bx.tot = false; });
      const t = { id: 'tf' + r, tag: spiel.tag, art: 'regional', name: 'Feldturnier ' + r, halle: false, nennung: P3.map(p => ({ pid: p.id, prid: 'p1' })), pruef: [{ id: 'p1', disz: 'dressur', stufe: 0, name: 'Dressur Kl. E', starter: 8 }] };
      spiel.turniere = (spiel.turniere || []).concat([t]); P3.forEach(p => p.turnier = { tid: t.id, tag: spiel.tag }); const vorher = spiel.post.length; turnierNacht();
      const pl = P3.map(p => p.erfolge[0] && p.erfolge[0].platz); if (pl.filter(x => x === 1).length > 1) sieg2++; if (new Set(pl).size < 3) platzGleich++;
      if (spiel.post.length - vorher >= 3 && spiel.post.slice(0, 3).every(b => /Feldturnier/.test(b.betreff || b.titel || '') || /Feldturnier/.test(b.text || ''))) briefeOk++;
      if (P3.every(p => /im selben Feld wie/.test(p.erfolge[0].erg))) mitText++;
    }
    ok('nie zwei eigene Sieger in derselben Prüfung', sieg2 === 0, sieg2 + '/' + N);
    ok('drei eigene Pferde bekommen verschiedene Plätze', platzGleich === 0, platzGleich + '/' + N);
    ok('jedes Pferd bekommt seinen Ergebnis-Brief', briefeOk === N, briefeOk + '/' + N);
    ok('Ergebnis nennt die Stallgefährten im selben Feld', mitText === N, mitText + '/' + N);
    // Einzelstart unverändert: ein Pferd allein
    const e = neu('Allein', false); spiel.boxen[0].pferd = e; spiel.boxen[1].pferd = null; spiel.boxen[2].pferd = null;
    const t1 = { id: 'ta', tag: spiel.tag, art: 'regional', name: 'Einzelturnier', halle: false, nennung: [{ pid: e.id, prid: 'p1' }], pruef: [{ id: 'p1', disz: 'springen', stufe: 1, name: 'Springen A', starter: 10 }] };
    spiel.turniere.push(t1); e.turnier = { tid: t1.id, tag: spiel.tag }; turnierNacht();
    ok('Einzelstart: Ergebnis wie bisher, ohne Feld-Hinweis', e.erfolge[0] && !/im selben Feld/.test(e.erfolge[0].erg), e.erfolge[0] && e.erfolge[0].erg);
    return out;
  });
  R.forEach(l => console.log(l)); console.log(errs.length ? '✗ Seitenfehler: ' + errs.slice(0, 3).join(' | ') : '✓ keine Seitenfehler');
  await b.close(); process.exit(R.some(l => l.startsWith('✗')) || errs.length ? 1 : 0);
})();
