// Fohlenschau mit zwei Höfen (9.12.2026, Dome): je Bundesland eigene Schauen, Stute darf überall hin; zwei Höfe im selben Land = gemeinsame Rangliste
// Start: node tests/fohlenschau-zwei-hoefe-test.js   (MOTOR=1 prüft den Motor der App)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  const b = await chromium.launch(); const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(require('url').pathToFileURL(datei).href); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const R = await pg.evaluate(() => {
    const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (x ? ' – ' + x : '')); const zu = () => { document.getElementById('dlg').hidden = true; }; zu();
    window.zeigeStall = () => {}; window.zeigeTag = () => {}; window.zeigeAkte = () => {}; window.reaktionZeigen = () => {};
    spiel.tippsAus = true; spiel.stufenAn = false; spiel.geld = 1e6;
    const neu = o => { const p = neuesPferd(o); p.pflege = erzeugePflege(p); p.werte = p.werte || erzeugeWerte(p); werteErgaenzen(p); return p; };
    const bl1 = spiel.hof.bundesland || '03'; spiel.hof.bundesland = bl1;
    // zweiter Hof in einem anderen Bundesland
    const A = maklerAngebote().find(a => a.boxen); if (!A) { ok('Makler-Angebot', false); return out; }
    const bl2 = bl1 === '09' ? '05' : '09'; A.land = bl2; neuerHof(A, 'Zweithof'); zu();
    const [h1, h2] = hofReihe(); imHof(h2, () => { spiel.hof.bundesland = bl2; if (HOF_ORTE[bl2]) spiel.hof.ort = HOF_ORTE[bl2][0][0]; });
    ok('Zwei Höfe in zwei Bundesländern', hofReihe().length === 2 && hofVon(h2).bundesland === bl2, BL_NAME[bl1] + ' / ' + BL_NAME[bl2]);
    // Schauen erzeugen (Sommer)
    spiel.turniere = []; const D = { ...datum(), s: 1 }; turniereErzeugen(spiel.tag + 1, D, 'fs2h');
    const FS = spiel.turniere.filter(t => t.art === 'fohlenschau'), L = new Set(FS.map(t => t.land));
    ok('Fohlenschauen je Bundesland', L.has(bl1) && L.has(bl2) && FS.every(t => t.pruef.every(P => P.land === t.land)), FS.map(t => t.name).join(' | '));
    ok('Orte aus dem eigenen Land', FS.filter(t => t.land === bl2).every(t => HOF_ORTE[bl2].some(o => t.name.includes(o[0]))), FS.filter(t => t.land === bl2).map(t => t.name).join(' | '));
    // Stute auf Hof 1 darf nur zur Schau in Land 1
    const M = neu({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 9, name: 'Erna' }), F = neu({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 0.3, name: 'Fritzi' }); F.anteile = { hannoveraner: 100 };
    spiel.boxen[0].pferd = M; spiel.boxen[0].tot = false; spiel.boxen[0].fohlen = F;
    const t1 = FS.find(t => t.land === bl1 && !t.pruef[0].championat), t2 = FS.find(t => t.land === bl2 && !t.pruef[0].championat);
    const P1 = t1.pruef.find(P => P.klasse === 'stut'), P2 = t2.pruef.find(P => P.klasse === 'stut');
    const s1 = fohlenschauSperre(M, t1, P1), s2 = fohlenschauSperre(M, t2, P2);
    ok('Schau im anderen Land erlaubt (wie echt: Mitgliedschaft, nicht Wohnort)', !/nur für Höfe/.test(s2), s2 || 'frei');
    ok('Schau im eigenen Land nicht wegen des Landes gesperrt', !/nur für Höfe/.test(s1), s1 || 'frei');
    ok('Hannoveraner-Fohlen gehört zur Verbandsschau, nicht zur regionalen', !passtGrundsaetzlich(M, P1) && !passtGrundsaetzlich(M, P2) && /eigene Schau/.test(fsPasst(F, P1)), fsPasst(F, P1));   /* Etappe F3 */
    F.anteile = { hannoveraner: 50, haflinger: 50 };
    const O1 = t1.pruef.find(P => P.klasse === 'offen'), O2 = t2.pruef.find(P => P.klasse === 'offen');
    ok('Turnierliste zeigt beide Schauen (Mischling, offene Klasse)', passtGrundsaetzlich(M, O1) && passtGrundsaetzlich(M, O2));
    F.anteile = { hannoveraner: 100 };
    // zwei Höfe im selben Land: gemeinsame Rangliste
    imHof(h2, () => { spiel.hof.bundesland = bl1; });
    const T = { id: 'fsgem', tag: spiel.tag, art: 'fohlenschau', typ: 'zucht', name: 'Fohlenschau Gemeinsam', land: bl1, halle: false, nennung: [],
      pruef: [{ id: 'ps', disz: 'fohlenschau', fohlenschau: true, klasse: 'stut', stufe: -1, starter: 10, name: 'Stutfohlen', land: bl1, nenn: FS_NENNGELD, preis: 0 }] };
    let gleich = 0, beide = 0;
    for (let i = 0; i < 10; i++) {
      const T2 = { ...T, id: 'fsgem' + i, nennung: [], pruef: T.pruef.map(P => ({ ...P })) }; spiel.turniere = [T2];
      const mk = () => { const m = neu({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 9 }), f = neu({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 0.3 }); f.anteile = { hannoveraner: 100 }; return [m, f]; };
      const [m1, f1] = mk(); spiel.boxen[0].pferd = m1; spiel.boxen[0].fohlen = f1; m1.turnier = { tid: T2.id, tag: spiel.tag }; T2.nennung.push({ pid: m1.id, prid: 'ps' });
      let f2; imHof(h2, () => { const [m2, ff] = mk(); f2 = ff; const bx = spiel.boxen[0]; bx.pferd = m2; bx.tot = false; bx.fohlen = ff; m2.turnier = { tid: T2.id, tag: spiel.tag }; T2.nennung.push({ pid: m2.id, prid: 'ps' }); });
      jedenHof(() => turnierNacht());
      if (f1.fohlenschau && f2.fohlenschau) { beide++; if (f1.fohlenschau.platz === f2.fohlenschau.platz) gleich++; }
    }
    ok('Fohlen beider Höfe gerichtet', beide === 10, beide + '/10');
    ok('Gemeinsame Rangliste: nie derselbe Platz', gleich === 0, gleich + ' gleich');
    return out;
  });
  R.forEach(l => console.log(l)); console.log(errs.length ? '✗ Seitenfehler: ' + errs.slice(0, 3).join(' | ') : '✓ keine Seitenfehler');
  await b.close(); process.exit(R.some(l => l.startsWith('✗')) || errs.length ? 1 : 0);
})();
