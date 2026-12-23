// BZ-F (22.12.2026): Brandzeichen nach Herkunft – neue Pferde tragen das Zeichen ihres Geburtslands/Gestüts, vorhandene Pferde (ohne brandN) behalten ihres
// Start (Windows): $env:NODE_PATH=...\pw\node_modules; node tests/brandzeichen-herkunft-test.js [Bilder-Ordner]   (auch MOTOR=1)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const ORD = process.argv[2]; if (ORD) fs.mkdirSync(ORD, { recursive: true });
(async () => {
  const b = await chromium.launch(); const L = []; const ok = (n, c, x) => { L.push(!!c); console.log((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || ''))); };
  for (const [W, H, nm] of [[1366, 768, 'pc'], [390, 844, 'hoch']]) {
    const pg = await b.newPage({ viewport: { width: W, height: H } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(() => { window.__altesBuch = true; });
    await pg.goto('file://' + (process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html'))); await pg.waitForTimeout(900);
    await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
    await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(500);
    const r = await pg.evaluate(() => {
      document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true;
      const neu = (rasse, x, g) => Object.assign(neuesPferd({ rasse, geschlecht: g || 'Stute', alter: 7, name: 'Test' }), x || {}), z = P => { const o = brandOpt(P), rid = brandRid(P); return { g: brandNamen(rid, o).gebiet || '', leer: brandLeer(rid, o), svg: brandSvg(rid, o) }; };
      const by = { brandG: { bl: '09', ort: '' } }, ab = (rasse, f) => { for (let i = 0; i < 400; i++) { const P = neu(rasse, by), a = z(P); if (f(a)) { const alt = z(Object.assign({}, P, { brandN: 0 })); return { a, alt, P }; } } return null; };
      const fr = ab('friese', a => a.g === 'Bayern'), lip = ab('lipizzaner', a => a.g === 'Kroatien'), lic = ab('lipizzaner', a => a.g === 'Slowenien'), licG = (() => { const S = {}; for (let i = 0; i < 700; i++) { const P = neu('lipizzaner', by), o = brandOpt(P), I = brandNamen(brandRid(P), o); if (I.gebiet === 'Slowenien') { const a1 = z(P).svg, v1 = z(Object.assign({}, P, { brandN: 1 })); S[I.stelle] = (S[I.stelle] || 0) + 1; S.alt = S.alt || v1.g === 'Slowenien'; S.leer = S.leer || !a1; } } return S; })(), cly = ab('clydesdale', a => a.g === 'Australien');
      const pi = z(neu('lipizzaner', { gid: 'piber' })), ba = z(neu('shagya', { gid: 'babolna' })), rps = z(Object.assign({}, fr && fr.P, { brandG: { bl: '07', ort: '' } }));
      const ar = neu('araber', by), ara = z(ar), arNr = z(neu('araber', by)); const con = z(neu('connemara', { gid: 'cnst' }));
      const save = JSON.parse(JSON.stringify(fr.P)); const nachLaden = z(save);
      [fr && fr.P, lip && lip.P, cly && cly.P, ar].forEach((P, i) => { P.pflege = erzeugePflege(P); ahnenFuellen(P); spiel.boxen[i].pferd = P; spiel.boxen[i].tot = false; });
      const f = neu('friese', {}); delete f.brandN; brandFohlen(f, null);
      [lic].forEach(L => { const P = L.P; P.pflege = erzeugePflege(P); ahnenFuellen(P); if (spiel.boxen[4]) { spiel.boxen[4].pferd = P; spiel.boxen[4].tot = false; } });
      return { boxen: spiel.boxen.length, lic, licG, fr, lip, cly, pi, ba, rps, ara, arJahr: gebVon(ar).j, arVers: ara.svg !== arNr.svg, con, gleich: nachLaden.svg === fr.a.svg, fohlen: f.brandN };
    });
    ok(nm + ': neuer Friese aus Bayern trägt F im Schild', r.fr && !r.fr.a.leer);
    ok(nm + ': vorhandener Friese behält sein R (Rheinland)', r.fr && r.fr.alt.g === 'Deutschland' && r.fr.alt.svg !== r.fr.a.svg, r.fr && r.fr.alt.g);
    ok(nm + ': Friese aus Rheinland-Pfalz ohne Brand', r.rps.leer && /Pfalz/.test(r.rps.g), r.rps.g);
    ok(nm + ': Lipizzaner vom Markt aus Kroatien gibt es, vorhandene bleiben', r.lip && r.lip.alt.g !== 'Kroatien');
    ok(nm + ': Lipizzaner aus Slowenien: L an der Ganasche und Lindenblatt an der Schulter, ältere Pferde unverändert', r.lic && Object.keys(r.licG).some(k => /Ganasche/.test(k)) && Object.keys(r.licG).some(k => /Schulter/.test(k)) && !r.licG.alt && !r.licG.leer, JSON.stringify(r.licG));
    ok(nm + ': Clydesdale aus Australien gibt es', !!r.cly);
    ok(nm + ': Piber und Bábolna tragen ihren Gestütsbrand', /Piber/.test(r.pi.g) && r.ba.g === 'Ungarn' && !r.pi.leer && !r.ba.leer, r.pi.g + ' / ' + r.ba.g);
    ok(nm + ': Araber der 1990er mit eigener Nummer', r.arJahr < 1990 || r.arJahr > 1999 ? r.ara.leer !== false : r.ara.g === 'Deutschland' && r.arVers, r.arJahr + ' ' + r.ara.g);
    ok(nm + ': Connemara aus Irland ohne deutsches Zeichen', r.con.leer && r.con.g === 'Irland', r.con.g);
    ok(nm + ': Zeichen bleibt nach Speichern und Laden gleich', r.gleich); ok(nm + ': neues Fohlen bekommt die neuen Zeichen', r.fohlen === 2);
    for (const [i, n] of [[0, 'friese'], [1, 'lipizzaner'], [2, 'clydesdale'], [3, 'araber'], ...(r.boxen > 4 ? [[4, 'lipizzaner-slowenien']] : [])]) {
      await pg.evaluate(i => { aktBox = i; aktenModus = 'steckbrief'; aktenReiter = 'merkmale'; zeigeSchirm(null); zeigeStall(); zeigeAkte(); }, i); await pg.waitForTimeout(350);
      const s = await pg.$('#info details[data-merk="farbe"] > summary'); if (s && !(await pg.evaluate(() => document.querySelector('#info details[data-merk="farbe"]').open))) await s.click(); await pg.waitForTimeout(250);
      const dd = await pg.$('#info details[data-merk="farbe"] .brand-dd'), t = dd ? await dd.innerText() : ''; ok(nm + ': Steckbrief ' + n + ' zeigt das Zeichen', !!dd && !!(await dd.$('svg')) && !/kein Brand/.test(t), t);
      const ik = dd && await dd.$('[data-begriff="brand"]'); if (ik) { await ik.scrollIntoViewIfNeeded(); await ik.click(); await pg.waitForTimeout(200); }
      if (ORD && dd) { await dd.scrollIntoViewIfNeeded(); await pg.screenshot({ path: path.join(ORD, `H-${n}-${nm}${process.env.MOTOR ? '-motor' : ''}.png`) }); }
    }
    if (!process.env.MOTOR) {   /* Pferdebuch im 2D: Geburtsland des Pferds zählt, nicht das Bundesland des Hofs */
      await pg.evaluate(() => { aktBox = 0; appSeiteAuf('buch', '?i=0'); }); await pg.waitForTimeout(2500); let fr = null; for (const f of pg.frames()) if (f !== pg.mainFrame() && await f.$('#deckel').catch(() => null)) fr = f;
      if (fr) { await fr.click('#deckel'); await pg.waitForTimeout(1500); } const t = fr ? await fr.evaluate(() => (document.getElementById('brandkarte') || {}).innerText || '') : '';
      ok(nm + ': Pferdebuch zeigt den bayerischen Friesen-Brand', /Bayern/.test(t), t.slice(0, 120)); if (ORD) await pg.screenshot({ path: path.join(ORD, 'H-buch2d-' + nm + '.png') });
    }
    ok(nm + ': keine Seitenfehler', !errs.length, errs.join(' | ')); await pg.close();
  }
  await b.close(); process.exit(L.every(Boolean) ? 0 : 1);
})();
