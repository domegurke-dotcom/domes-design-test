// S2–S4 (22.12.2026): Skalen Gelände (Vielseitigkeit), Reining, Pleasure, Trail; Western-Schwerpunkt; internationale Vielseitigkeit. Start: node tests/skalen-west-gelaende-test.js (MOTOR=1 = App-Motor)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + JSON.stringify(x)));
  const R = await pg.evaluate(() => { const R = {}; document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6;
    [['reitplatz', 2], ['trail', 2], ['gelaendestrecke', 3], ['westernplatz', 3], ['springplatz', 3]].forEach(([typ, stufe], i) => gebaeude().push({ gid: 'g' + i, typ, stufe, zustand: 100 })); spiel.anlage = { ...(spiel.anlage || {}), reitplatz: true, trail: true };
    const mk = (id, alter, o = {}) => { const p = neuesPferd({ rasse: o.rasse || 'quarter', geschlecht: 'Stute', alter, name: id, id }); p.pflege = erzeugePflege(p); werteErgaenzen(p); skalaErgaenzen(p); p.skala = Array(6).fill(o.sk == null ? 40 : o.sk); p.energie = energieMax(p); p.beschlag = true; p.muskel = muskelMax(); return p; };
    /* alter Stand = gleicher Turnierstand */
    R.west = [10, 40, 80].map(w => { const p = mk('w' + w, 9); p.disz = { western: w }; const a = skalaNSchnitt(p, 'western'); return WEST_D.map(d => Math.abs(diszAusb(p, DISZ[d]) - a)); }).flat();
    R.viel = [10, 45, 85].map(w => { const p = mk('v' + w, 9, { rasse: 'hannoveraner', sk: 50 }); p.disz = { gelaende: w, springen: 40, western: 0 }; return Math.abs(diszAusb(p, DISZ.vielseitigkeit) - (.25 * diszAusb(p, DISZ.dressur) + .35 * diszStand(p, 'springen') + .4 * w)); });
    /* Alter, Eisen, Muskeln */
    const j = mk('jung', 5); j.skalaW = Array(6).fill(70); j.skalaR = [70, 65, 60, 55, 0]; R.jung = skalaNPlus(j, 'reining', 4, 3); const a = mk('alt', 7); a.skalaW = Array(6).fill(70); a.skalaR = [70, 65, 60, 55, 0]; a.beschlag = null; R.ohneEisen = skalaNPlus(a, 'reining', 4, 3); a.beschlag = true; R.mitEisen = skalaNPlus(a, 'reining', 4, 3);
    a.skalaPl = [70, 65, 60, 0]; a.muskel = 0; R.ohneM = skalaNPlus(a, 'pleasure', 3, 3); a.muskel = muskelMax(); R.mitM = skalaNPlus(a, 'pleasure', 3, 3);
    const v = mk('v4', 4, { rasse: 'hannoveraner' }); v.skalaV = [60, 55, 50, 0, 0]; R.v4 = skalaNPlus(v, 'vielseitigkeit', 3, 3);
    /* Schwerpunkt */
    const lern = d => { const p = mk('s' + d, 8); p.disz = { western: 0 }; p.skalaW = Array(6).fill(50); WEST_D.forEach(x => { p[SKALEN_N[x].feld] = SKALEN_N[x].stufen.map(() => 0); }); p.schwerpunkt = 'western'; if (d) p.schwerpunktD = d; spiel.boxen[0].pferd = p; trainieren(p, 'western', 'westernplatz', null); return WEST_D.map(x => skalaNSchnitt(p, x)); }, lernM = d => { const L = Array.from({ length: 30 }, () => lern(d)); return WEST_D.map((x, i) => +(L.reduce((a, z) => a + z[i], 0) / 30).toFixed(2)); }; R.lern = { alle: lernM(''), reining: lernM('reining'), pleasure: lernM('pleasure'), trail: lernM('trail') };
    const q = mk('Quinn', 8); q.schwerpunkt = 'western'; spiel.boxen[0].pferd = q; const D0 = tpPlanDaten(q); tpPlanAendern(q, 'sd:reining'); const D1 = tpPlanDaten(q); R.sd = [D0.sd.find(x => x.an).k, D1.sd.find(x => x.an).k, /Reining-Ausbildung/.test(D1.html), skalenDaten(q).filter(x => x.haupt).map(x => x.a)]; tpPlanAendern(q, 'sd:'); R.sdWeg = q.schwerpunktD === undefined; R.karte = /data-tpsd/.test(tpKarte(q));
    const h = mk('Hanno', 6, { rasse: 'hannoveraner' }); h.schwerpunkt = 'vielseitigkeit'; R.vtxt = tpPlanDaten(h).html;
    /* Turniere */
    const T = [0, 1, 3].map(s => { const L = []; championate({ s, j: 1, t: 1 }, Math.random, (art, g, n, pr) => L.push({ art, n, pr }), () => 'X'); return L.filter(t => /CCI/.test(t.n)); }); R.cci = [T[0].length, T[1].length, T[2].length, T[1][0].pr.map(x => [x.name, x.ab])];
    const P = T[1][0].pr[1], tt = { id: 't', tag: spiel.tag + 3, art: 'international', nennung: [], pruef: T[1][0].pr }; impfGeben(h); R.sp6 = nennSperre(h, tt, P); const h8 = mk('H8', 8, { rasse: 'hannoveraner' }); impfGeben(h8); R.sp8 = nennSperre(h8, tt, P);
    /* Dauer: Bereiter-Plan, Tag für Tag */
    const dauer = (g, d, art) => { const p = mk('d' + art, 7, { rasse: g === 'western' ? 'quarter' : 'hannoveraner', sk: 45 }); p.disz = { western: 0, gelaende: 0, springen: 40 }; p.schwerpunkt = g; if (d) p.schwerpunktD = d; spiel.boxen[0].pferd = p; const s0 = spiel.tag; let jz = null, end = 0; const M = {};
      for (let t = 0; t < 16 * tpj(); t++) { spiel.tag = s0 + t; p.energie = energieMax(p); p.trainHeute = null; p.befunde = []; p.trainTag = null; p.gelk = 0; p.belast = []; const geht = k => !uebSperre(p, k) && uebOrt(k); tpWahl(p, geht).forEach(k => trainieren(p, k, uebOrt(k), null)); [60, 75].forEach(z => { if (!M[z] && skalaNSchnitt(p, art) >= z) M[z] = +((t + 1) / tpj()).toFixed(1); }); }
      spiel.tag = s0; return { ...M, ende: p[SKALEN_N[art].feld].map(x => Math.round(x)), west: g === 'western' ? Math.round(skalaNSchnitt(p, 'western')) : null }; };
    R.dauer = { reining: dauer('western', 'reining', 'reining'), pleasure: dauer('western', 'pleasure', 'pleasure'), trail: dauer('western', 'trail', 'trail'), viel: dauer('vielseitigkeit', '', 'vielseitigkeit') };
    return R; });
  ok('alte Pferde: Western-Stand gleich', R.west.every(x => x < 1), R.west); ok('alte Pferde: Vielseitigkeit gleich', R.viel.every(x => x < 1), R.viel);
  ok('Sliding Stop erst ab 6 Jahren', R.jung === 0, R.jung); ok('Sliding Stop nur mit Eisen', R.ohneEisen === 0 && R.mitEisen > 0, [R.ohneEisen, R.mitEisen]); ok('Selbsthaltung braucht Muskeln', R.ohneM === 0 && R.mitM > 0, [R.ohneM, R.mitM]); ok('Kombinationen erst ab 5 Jahren', R.v4 === 0, R.v4);
  ok('Schwerpunkt lenkt das Lernen', R.lern.reining[0] > R.lern.alle[0] && R.lern.reining[1] === 0 && R.lern.pleasure[1] > R.lern.alle[1] && R.lern.trail[2] > R.lern.alle[2] && R.lern.trail[0] === 0, R.lern);
  ok('Schwerpunkt wählbar', R.sd[0] === '' && R.sd[1] === 'reining' && R.sd[2] && R.sd[3].join() === 'western,reining' && R.sdWeg && R.karte, R.sd); ok('Vielseitigkeit: nächste Stufe im Plan', /Gelände-Ausbildung/.test(R.vtxt), R.vtxt);
  ok('Internationale Vielseitigkeit Frühling/Sommer', R.cci[0] === 1 && R.cci[1] === 1 && R.cci[2] === 0 && R.cci[3].length === 3, R.cci); ok('CCI4* erst ab 7 Jahren', /erst ab 7/.test(R.sp6) && !/erst ab/.test(R.sp8), [R.sp6, R.sp8]);
  ok('Dauer plausibel (Pleasure < Trail < Reining)', R.dauer.pleasure[60] <= R.dauer.reining[60] && R.dauer.trail[60] <= R.dauer.reining[60], R.dauer);
  ok('keine Seitenfehler', !errs.length, errs); console.log(out.join('\n')); console.log('Dauer in Jahreszeiten:', JSON.stringify(R.dauer)); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0); })().catch(e => { console.log('✗', e.message); process.exit(1); });
