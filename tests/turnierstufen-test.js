// 23.12.2026 – Turnierstufen: Karten je Art, Sterne, gesperrte Stufen mit Grund, Nennen/Sortieren mit echten Klicks.
// Start: node tests/turnierstufen-test.js (MOTOR=1 = App-Motor, BILD=<Ordner>)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message)); const M = !!process.env.MOTOR, BILD = process.env.BILD;
  await pg.goto('file://' + (M ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html'))); await pg.waitForTimeout(800);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(500); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(200);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  let rot = 0; const ok = (n, c, x) => { if (!c) rot++; console.log((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + JSON.stringify(x))); };
  /* Sterne: alle echt erzeugten Turniere eines Jahres */
  const S = await pg.evaluate(() => {
    document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 50000; const R = {}; const alt = spiel.turniere; spiel.turniere = [];
    for (let i = 0; i < 6; i++) for (const s of [0, 1, 2, 3]) turniereErzeugen(spiel.tag + 1, { s, j: 1, t: 1 }, 'ts' + s + i);
    spiel.turniere.forEach(t => t.pruef.forEach(P => {
      if (P.zb || P.fohlenschau) return;
      const eigen = t.art === 'renntag' || t.art === 'distanz';
      const vor = P.jung ? 'J' : P.disz === 'toelt' ? 'T' : P.disz === 'passrennen' ? 'P' : '';
      const k = t.art + '|' + (eigen ? P.name.split(' ·')[0].split(' (')[0] : WEST_ALLE.includes(P.disz) ? 'W' + P.stufe : vor + P.stufe) + (t.art === 'championat' ? P.name.split(' ')[0] : '');
      (R[k] = R[k] || new Set()).add(tsSterne(t, P));
    }));
    spiel.turniere = alt;
    return { S: Object.fromEntries(Object.entries(R).map(([k, v]) => [k, [...v].join('/')])), offen: tsSterneHTML(tsSterne({ art: 'regional' }, { offen: true, stufe: 0, disz: 'dressur' })) };
  });
  console.log(Object.entries(S.S).map(x => x.join('=')).join('  '));
  ok('Klasse E 1, A 2, L 3, M 4, S 5 (auch großes Turnier)', ['regional|0', 'regional|1', 'regional|2', 'gross|1', 'gross|2', 'gross|3', 'gross|4'].map(k => S.S[k]).join() === '1,2,3,2,3,4,5', S.S);
  ok('Western ebenso', ['regional|W0', 'regional|W1', 'regional|W2', 'gross|W2', 'gross|W3', 'gross|W4'].map(k => S.S[k]).join() === '1,2,3,3,4,5', S.S);
  ok('Wettbewerbe 1 Stern, Landesmeisterschaft L mindestens 4', S.S['hof|-1'] === '1' && +S.S['championat|2Landesmeisterschaft'] >= 4, S.S);
  ok('Rennen und Distanz von 1 bis 5 verteilt', ['renntag', 'distanz'].every(a => { const Z = Object.entries(S.S).filter(x => x[0].startsWith(a)).map(x => x[1]).join('/'); return [1, 2, 3, 4, 5].every(n => Z.includes(n)); }), S.S);
  ok('offene Prüfung ohne Sterne', /offen für alle/.test(S.offen), S.offen);
  /* Karten: ein Turnier je Art; zwei gut ausgebildete Pferde */
  await pg.evaluate(() => {
    const p = window.__p = neuesPferd({ rasse: 'isi', geschlecht: 'Stute', alter: 9, name: 'Lotte', id: 'lotte' }); const q = window.__q = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 9, name: 'Anna', id: 'anna' });
    [p, q].forEach((x, i) => { x.pflege = erzeugePflege(x); werteErgaenzen(x); skalaErgaenzen(x); x.skala = Array(6).fill(70); x.anreiten = x.einreiten = 100; x.energie = energieMax(x); x.beschlag = true; x.erfolge = []; spiel.boxen[i].pferd = x; spiel.boxen[i].tot = false; });
    spiel.lk = { dressur: 1, springen: 1, vielseitigkeit: 1, western: 1 };
    spiel.turniere = []; spiel.turnierJZ = Array.from({ length: 40 }, (_, i) => i);
    for (const s of [1, 2]) turniereErzeugen(spiel.tag + 1, { s, j: 1, t: 1 }, 'karte' + s);
    const g = {}; spiel.turniere = spiel.turniere.filter(t => TS_ART[t.art]).sort((a, c) => a.tag - c.tag).filter(t => { const k = t.art + t.typ; if (g[k]) return false; g[k] = 1; return true; });
    turnierAlleLK = false; turnierSortierung = 'datum';
  });
  const gr = await pg.evaluate(() => tsGesperrt(__q).map(x => [x.t.art, x.grund])); console.log(JSON.stringify(gr));
  ok('Meisterschaft und International gesperrt mit „Es fehlt noch …“, je Stufe eine Karte', gr.length === 2 && gr[0][0] === 'championat' && gr[1][0] === 'international' && gr.every(x => /^Es fehl(t|en) noch \d/.test(x[1])), gr);
  const kurz = await pg.evaluate(() => {
    const E = n => Array.from({ length: n }, () => ({ disz: 'dressur', stufe: 2, platz: 2, plaziert: true, tag: spiel.tag, pruef: 'x', turnier: 'y' })); const r = {};
    __q.erfolge = E(1); r.eins = tsGesperrt(__q).map(x => x.grund); __q.erfolge = E(2); r.zwei = tsGesperrt(__q).map(x => x.t.art); __q.erfolge = []; return r;
  });
  ok('kurz vor der Qualifikation: „Es fehlt noch 1 Platzierung ab Klasse L (Dressur)“, danach frei', kurz.eins[0] === 'Es fehlt noch 1 Platzierung ab Klasse L (Dressur)' && !kurz.zwei.includes('championat'), kurz);
  const anf = await pg.evaluate(() => { const f = spiel.frei; spiel.stufenAn = true; spiel.frei = { punkte: 0, stufe: 1, alles: false }; const r = tsGesperrt(__q).map(x => [x.t.art, x.grund]); spiel.stufenAn = false; spiel.frei = f; return r; });
  ok('Spielstufe 1: Grund nennt die Spielstufe', anf.some(x => x[0] === 'gross' && /ab Spielstufe 3/.test(x[1])) && anf.some(x => x[0] === 'international' && /ab Spielstufe 4/.test(x[1])), anf);
  if (!M) {
    for (const [w, h, n] of [[1366, 768, 'pc'], [844, 390, 'quer'], [390, 844, 'hoch']]) {
      await pg.setViewportSize({ width: w, height: h });
      for (const k of ['q', 'p']) {
        await pg.evaluate(k => { offenKarte.clear(); turnierDialog(window['__' + k], null); }, k); await pg.waitForTimeout(250);
        const D = await pg.evaluate(() => { const K = [...document.querySelectorAll('.ts-karte')]; return { n: K.length, arten: K.map(e => e.querySelector('em').textContent), breit: K.some(e => e.scrollWidth > e.clientWidth + 1), quer: document.documentElement.scrollWidth > innerWidth + 1, bild: K.every(e => getComputedStyle(e.querySelector('.ts-bild')).backgroundImage.startsWith('url')) }; });
        ok(`${n} ${k}: Karten mit Bild und Stufentext, nichts läuft über`, D.n >= 4 && D.bild && !D.breit && !D.quer && D.arten.every(Boolean), D);
        if (BILD) {
          await pg.screenshot({ path: `${BILD}/ts-${n}-${k}1.png` });
          await pg.evaluate(() => [...document.querySelectorAll('.ts-karte')].pop().scrollIntoView({ block: 'end' })); await pg.waitForTimeout(150);
          await pg.screenshot({ path: `${BILD}/ts-${n}-${k}2.png` });
        }
      }
    }
    await pg.setViewportSize({ width: 1366, height: 768 }); await pg.evaluate(() => { offenKarte.clear(); turnierDialog(__q, null); });
    const g0 = await pg.evaluate(() => spiel.geld); const genannt = () => pg.evaluate(() => spiel.turniere.some(t => t.nennung.length));
    await pg.click('details.ts-karte:has([data-tnennen]) > summary'); await pg.waitForTimeout(200); if (BILD) await pg.screenshot({ path: BILD + '/ts-offen.png' });
    await pg.click('details.ts-karte[open] [data-tnennen]'); await pg.waitForTimeout(300);
    for (let i = 0; i < 3 && !(await genannt()); i++) { await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300); }
    ok('Nennen mit Klicks, Nenngeld weg', await genannt() && await pg.evaluate(g => spiel.geld < g, g0));
    await pg.click('[data-tzurueck]'); await pg.waitForTimeout(200); ok('Abmelden geht', !(await genannt()));
    await pg.click('[data-tsort="disz"]'); await pg.waitForTimeout(200);
    ok('nach Disziplin sortieren', await pg.evaluate(() => document.querySelectorAll('.t-gruppe .ts-karte').length > 3 && document.querySelectorAll('.ts-karte.zu').length === 2));
    await pg.click('[data-tsort="disz"]'); await pg.click('#tAlleLK'); await pg.waitForTimeout(200);
    ok('„Alle zeigen“ ohne graue Karten', await pg.evaluate(() => !document.querySelector('.ts-karte.zu') && document.querySelectorAll('.ts-karte').length >= 5));
    await pg.click('[data-begriff="turnierstufen"]'); ok('Info-Knopf erklärt Sterne und Ampel', /Sterne[\s\S]*Ampel/.test(await pg.innerText('[data-begriff="turnierstufen"] + .begriff-txt')));
  } else {
    const D = await pg.evaluate(() => { const D = trnAppDaten(1, false); return { g: D.gesperrt, st: D.turniere.flatMap(t => t.pruef.map(x => x.sterne)), info: BEGRIFF.app_turniere_stufen }; });
    ok('App-Daten: Sterne und gesperrte Stufen', D.g.length === 2 && D.st.length > 4 && D.st.every(n => n >= 1 && n <= 5) && /Sterne/.test(D.info), D);
  }
  ok('keine Seitenfehler', !errs.length, errs); console.log(rot ? 'ROT ' + rot : 'ALLES GRÜN'); await b.close(); process.exit(rot ? 1 : 0);
})().catch(e => { console.log('✗', e.message); process.exit(1); });
