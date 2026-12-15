// PB1c (Etappe PW, 15.12.2026): Deckkapazität (frei / fast ausgebucht / ausgebucht) + Potenzial-Hengst beim Meister (höchstens einer)
// Start: node tests/pb1c-test.js   (MOTOR=1 für den Motor)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.evaluate(() => { const h = document.getElementById('hinweisBlase'); if (h) h.remove(); }); await pg.click('#chLos'); await pg.waitForTimeout(700); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = []; const ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const R = await pg.evaluate(() => { const R = {}; document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e6; while (datum().s > 0) spiel.tag++;
    const mk = (name, g, alter, rasse, id) => { const P = neuesPferd({ rasse, geschlecht: g, alter, name, id }); P.pflege = erzeugePflege(P); P.werte = P.werte || erzeugeWerte(P); werteErgaenzen(P); return P; };
    const S = mk('Stina', 'Stute', 8, 'hannoveraner'); spiel.boxen[0].pferd = S; aktBox = 0; spiel.aktBox = 0;
    const x0 = bewerber('pferdewirt')[0], ma = (id, typ, w, n) => ({ id, typ, name: n, w: true, wissen: { ...x0.wissen, zucht: w }, eig: [], gehalt: x0.gehalt, ab: jzJetzt() - 2, bis: null });
    spiel.mitarbeiter = [ma('pz', 'pferdewirt', 85, 'Zora'), ma('sm', 'stallmeister', 85, 'Meta')];
    /* Verteilung der Plätze über viele Hengste */
    const st = { frei: 0, fast: 0, aus: 0 }; for (let i = 0; i < 300; i++) { const h = mk('H' + i, 'Hengst', 4 + (i % 12), 'hannoveraner', 'k' + i); h.gTaxe = 300 + (i % 10) * 400; st[deckPlaetze(h).status]++; } R.st = st;
    const h1 = mk('X', 'Hengst', 9, 'hannoveraner', 'x1'); h1.gTaxe = 900; R.gleich = JSON.stringify(deckPlaetze(h1)) === JSON.stringify(deckPlaetze(h1));
    const alt = deckPlaetze(h1), jung = (() => { const h = mk('J', 'Hengst', 4, 'hannoveraner', 'x1'); h.gTaxe = 900; return deckPlaetze(h); })(); R.jungKleiner = jung.kap < alt.kap;
    const sp = []; for (let s = 0; s < 3; s++) { while (datum().s !== s) spiel.tag++; sp.push(deckPlaetze(h1).frei); } R.sommerVoller = sp[2] <= sp[0];
    while (datum().s > 0) spiel.tag++;
    /* Junghengste ohne Erfolge als Deckstation */
    window.__deckListe = Array.from({ length: 10 }, (_, i) => { const h = mk('Jung' + i, 'Hengst', 4 + (i % 3), 'hannoveraner', 'jd' + i); h.training = 60; h.erfolge = []; h.kinder = []; return h; });
    const Vm = paarVorschlagFuer(S, spiel.mitarbeiter[1]), Vp = paarVorschlagFuer(S, spiel.mitarbeiter[0]);
    R.potM = Vm.liste.filter(x => x.potenzial).length; R.potP = Vp.liste.filter(x => x.potenzial).length;
    R.ausIn = [...Vm.liste, ...Vp.liste].filter(x => x.plaetze && x.plaetze.status === 'aus').length;
    R.n = Vm.liste.length; R.nMax = Vm.liste.length <= 5;
    aktenReiter = 'genetik'; deckModus = false; zeigeStall(); document.querySelectorAll('.schirm.offen').forEach(x => x.classList.remove('offen')); zeigeAkte(); return R; });
  ok('Plätze: alle drei Stufen kommen vor (frei / fast / ausgebucht)', R.st.frei > 0 && R.st.fast > 0 && R.st.aus > 0, JSON.stringify(R.st));
  ok('Plätze sind je Hengst und Jahr stabil', R.gleich);
  ok('Junghengst hat weniger Plätze als ein erwachsener Hengst', R.jungKleiner);
  ok('Zum Sommer sind weniger Plätze frei', R.sommerVoller);
  ok('Ausgebuchte Hengste werden nicht vorgeschlagen', R.ausIn === 0, R.ausIn);
  ok('Pferdewirt schlägt keinen Potenzial-Hengst vor', R.potP === 0, R.potP);
  ok('Meister: höchstens ein Potenzial-Hengst je Liste, Liste ≤ 5', R.potM <= 1 && R.nMax, R.potM + '/' + R.n);
  ok('Meister: bei Junghengsten ohne Erfolge kommt ein Potenzial-Hengst vor', R.potM === 1, R.potM);
  await pg.click('#paarKnopf'); await pg.waitForTimeout(300);
  const T = await pg.evaluate(() => (document.querySelector('.pv-box') || {}).textContent || '');
  ok('Karte nennt „🌱 Potenzial“ mit Chance und Risiko', /Potenzial: noch ohne Erfolge – Chance und Risiko/.test(T), T.slice(0, 200));
  /* Deckfenster sperrt Ausgebuchte, eigene Deckungen mindern Plätze */
  const Z = await pg.evaluate(() => { const o = {}; const S = spiel.boxen[0].pferd; const h = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Hengst', alter: 9, name: 'Voll', id: 'vv1' }); h.gTaxe = 900;
    const p0 = deckPlaetze(h); if (p0.frei > 0) { deckBelegen(h); o.minus = p0.frei - deckPlaetze(h).frei; } else o.minus = 1;
    spiel.deckBeleg[deckBelKey(h)] = 9999; o.aus = deckPlaetze(h).status === 'aus'; o.txt = !!deckAus(h);
    const G = GESTUETE[Object.keys(GESTUETE)[0]]; gDeckenArt(G, h, S, spiel.boxen[0]); o.dlg = /Ausgebucht/.test(document.getElementById('dlg').textContent);
    const r = gBesamenKern(G, h, S, 'tief'); o.kern = r.ok === false && /Ausgebucht/.test(r.h3); return o; });
  ok('Eigene Deckung mindert die freien Plätze um 1', Z.minus === 1, Z.minus);
  ok('Ausgebucht: Status und Text', Z.aus && Z.txt);
  ok('Deckfenster Gestüt: Ausgebucht-Meldung statt Deckart', Z.dlg);
  ok('Besamen im Gestüt wird bei Ausgebucht abgelehnt', Z.kern);
  ok('keine Fehler auf der Seite', !errs.length, errs.join(' | '));
  console.log(out.join('\n')); console.log(out.filter(x => x[0] === '✗').length ? 'ROT' : 'ALLES GRÜN'); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
