// R6 (29.11.2026): Iberer/Orient – Körung/Leistungsprüfung (Araber, Anglo-Araber, Shagya, Tekke, Lipizzaner, Andalusier) und Hengsttitel (PRE-Kategorien, Leistungs-/Elitehengst).
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/iberer-orient-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/version.json/.test(m.text())) errs.push(m.text()); });
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const r = await pg.evaluate(() => {
    document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; spiel.geld = 300000;
    const mk = (rasse, g, n, alter) => { const p = neuesPferd({ rasse, geschlecht: g, alter, name: n }); p.anteile = { [rasse]: 100 }; p.werte = p.werte || erzeugeWerte(p); p.papiere = true; p.pflege = erzeugePflege(p); return p; };
    const H = p => Object.fromEntries(hengstEhren(p).map(x => [x.k, x.ok]));
    const N = { typ: 8, koerper: 8, korrekt: 8, schritt: 8, trab: 8, eindruck: 8 };
    const o = {};
    o.regel = Object.fromEntries(['araber', 'angloaraber', 'shagya', 'scheckaraber', 'tekke', 'lipizzaner', 'andalusier'].map(k => [k, [HENGST[k].ab, HENGST[k].min, !!HENGST[k].lp]]));
    // Andalusier: 6 Jahre, Körnote 7,6, ohne Nachkommen → JRR ja, Mejorante nein (zu jung, keine Kinder)
    const a = mk('andalusier', 'Hengst', 'Alegre', 6); a.hb = { s: 'end', gesamt: 7.6, noten: N, tag: spiel.tag }; spiel.boxen[0].pferd = a; o.a1 = H(a);
    const a8 = mk('andalusier', 'Hengst', 'Viejo', 9); a8.hb = { s: 'end', gesamt: 7.6, noten: N, tag: spiel.tag }; o.a2 = H(a8);   /* 9 Jahre: nicht mehr JRR-Alter, noch keine Kinder */
    // Araber: endgültig, Prüfung 7,8 → Leistungshengst; ohne Fohlen kein Elite
    const ar = mk('araber', 'Hengst', 'Shams', 8); ar.hb = { s: 'end', gesamt: 7.4, noten: N, lp: 7.8, tag: spiel.tag }; o.ar = H(ar);
    const ar2 = mk('araber', 'Hengst', 'Vorlaeufig', 5); ar2.hb = { s: 'vorl', gesamt: 7.4, noten: N, tag: spiel.tag }; o.ar2 = H(ar2); o.zul = hengstZulassung(ar2) && hengstZulassung(ar2).s;
    // Lipizzaner: ohne Platzierungen kein Leistungshengst
    const li = mk('lipizzaner', 'Hengst', 'Maestoso', 9); li.hb = { s: 'end', gesamt: 7.3, noten: N, tag: spiel.tag }; o.li = H(li);
    o.namen = ['jrr', 'mejor', 'pelite'].every(x => !!HT.n[x] && !!HT.ico[x] && !!HT_FARBE[x] && !!HT.wert[x]);
    spiel.boxen[0].pferd = a; aktBox = 0; spiel.aktBox = 0; hengstVerbandDialog(a, () => { });
    o.dlg = document.getElementById('dlg').textContent;
    return o;
  });
  console.log(JSON.stringify(r));
  ok('Regeln: Araber/Anglo-Araber ab 30 Monaten (10 Jz) mit Leistungsprüfung, Shagya und Andalusier ab 3 J. (Batch 1, 2.12.), Tekke/Lipizzaner ab 2 J. ohne', r.regel.araber[0] === 10 && r.regel.araber[2] && r.regel.angloaraber[2] && r.regel.shagya[0] === 12 && r.regel.shagya[1] === 5 && r.regel.tekke[0] === 8 && !r.regel.lipizzaner[2] && r.regel.andalusier[0] === 12, JSON.stringify(r.regel));
  ok('Andalusier 6 J., Note 7,6: Joven Reproductor Recomendado erfüllt, Mejorante/Élite nicht', r.a1.jrr && !r.a1.mejor && !r.a1.pelite, JSON.stringify(r.a1));
  ok('Andalusier 9 J. ohne Nachkommen: kein JRR (4–7 J.), kein Mejorante', !r.a2.jrr && !r.a2.mejor, JSON.stringify(r.a2));
  ok('Araber mit Prüfung 7,8: Leistungshengst, kein Elitehengst ohne 20 Fohlen', r.ar.leist && !r.ar.elite, JSON.stringify(r.ar));
  ok('Araber vorläufig (ohne Prüfung): kein Titel, Zulassung „vorl“', !r.ar2.leist && r.zul === 'vorl', JSON.stringify([r.ar2, r.zul]));
  ok('Lipizzaner ohne Platzierungen: kein Leistungshengst', !r.li.leist && !r.li.elite, JSON.stringify(r.li));
  ok('Namen/Symbole/Faktoren der neuen Titel vorhanden', r.namen);
  ok('Verbandsfenster zeigt die PRE-Titel', /Joven Reproductor/.test(r.dlg), r.dlg.slice(0, 200));
  ok('keine Seitenfehler', errs.length === 0, errs.slice(0, 5).join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'FEHLER' : 'alles ok'); await b.close();
})();
