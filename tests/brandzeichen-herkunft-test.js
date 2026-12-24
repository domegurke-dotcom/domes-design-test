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
      return { boxen: spiel.boxen.length, lic, licG, fr, lip, cly, pi, ba, rps, ara, arJahr: gebVon(ar).j, arVers: [arNr, ...[1, 2, 3, 4].map(() => z(neu('araber', by)))].some(x => x.svg !== ara.svg), con, gleich: nachLaden.svg === fr.a.svg, fohlen: f.brandN };
    });
    /* 24.12.2026: Spanien, Hessen, Graditz, Topoľčianky, Fogaras, Wissenskarte */
    const nb = await pg.evaluate(() => {
      const I = P => { const o = brandOpt(P), rid = brandRid(P); return { i: brandNamen(rid, o), svg: brandSvg(rid, o), leer: brandLeer(rid, o) }; }, mk = (r, x, a) => Object.assign(neuesPferd({ rasse: r, geschlecht: 'Stute', alter: a || 7, name: 'T' }), x || {});
      const es = {}, es2 = {}; for (let i = 0; i < 900; i++) { const P = mk('andalusier', { brandG: { bl: '05', ort: '' } }); es[I(P).i.gebiet] = 1; es2[I(Object.assign({}, P, { brandN: 2 })).i.gebiet] = 1; }
      const he = {}; for (const a of [2, 6, 12, 20, 24]) { const P = mk('sportpferd', { brandG: { bl: '06', ort: '' } }, a), z = I(P), al = I(Object.assign({}, P, { brandN: 2 })); he[gebVon(P).j] = [z.i.gebiet, z.i.stelle, al.i.gebiet]; }
      const gr = [4, 20].map(a => { const P = mk('vollblut', { gid: 'graditz' }, a); return [gebVon(P).j, I(P).i.gebiet, I(P).leer, I(Object.assign({}, P, { brandN: 2 })).i.gebiet]; });
      const zahl = (r, g) => { let n = 0, alt = 0; for (let i = 0; i < 1500; i++) { const P = mk(r, { brandG: { bl: '09', ort: '' } }); if (I(P).i.gebiet === g) n++; if (I(Object.assign({}, P, { brandN: 2 })).i.gebiet === g) alt++; } return [n / 15, alt]; };
      const hann = I(mk('hannoveraner', { brandG: { bl: '06', ort: '' } }, 20)).i.gebiet;
      return { es: Object.keys(es), es2: Object.keys(es2), he, gr, sk: zahl('shagya', 'Slowakei'), ro: zahl('lipizzaner', 'Rumänien'), hann, alt: brandAlt().length };
    });
    if (nm === 'pc') console.log(JSON.stringify(nb));
    const N10 = ['Pedro Cárdenas', 'Miguel Ángel', 'Consuelo', 'María Luisa', 'Domecq Romero', 'Urquijo', 'Govantes', 'Granda', 'Mayorazgo', 'Cortés'];
    ok(nm + ': zehn neue spanische Eisen, ältere Pferde bekommen sie nicht', N10.every(n => nb.es.some(e => e.includes(n))) && !N10.some(n => nb.es2.some(e => e.includes(n))), nb.es.join('|'));
    ok(nm + ': Hessen nur bis Jahrgang 2009, ältere Spielstände unverändert', Object.entries(nb.he).every(([j, a]) => (a[0] === 'Hessen') === (+j <= 2009) && a[2] !== 'Hessen'), JSON.stringify(nb.he));
    ok(nm + ': Graditz bis Jahrgang 2018, vorhandene ohne', nb.gr.every(g => (g[1] === 'Sachsen') === (g[0] <= 2018) && g[3] !== 'Sachsen'), JSON.stringify(nb.gr));
    ok(nm + ': wenige Shagya aus der Slowakei und Lipizzaner aus Rumänien, ältere unverändert', nb.sk[0] > 1 && nb.sk[0] < 10 && !nb.sk[1] && nb.ro[0] > 1 && nb.ro[0] < 9 && !nb.ro[1], nb.sk + ' / ' + nb.ro);
    ok(nm + ': neuer Friese aus Bayern trägt F im Schild', r.fr && !r.fr.a.leer);
    ok(nm + ': vorhandener Friese behält sein R (Rheinland)', r.fr && r.fr.alt.g === 'Deutschland' && r.fr.alt.svg !== r.fr.a.svg, r.fr && r.fr.alt.g);
    ok(nm + ': Friese aus Rheinland-Pfalz mit Friesenzeichen', !r.rps.leer, r.rps.g);
    const nb80 = await pg.evaluate(() => { const o = {}; const m = (r, bl, x) => { const P = Object.assign(neuesPferd({ rasse: r, geschlecht: 'Stute', alter: 7, name: 'T' }), { brandG: { bl, ort: '' } }, x || {}), q = brandOpt(P), I = brandNamen(brandRid(P), q); return [brandLeer(brandRid(P), q), I.zeichenText, I.gebiet]; }; o.fr = {}; for (const bl of ['04', '05', '06', '07', '08', '09', '01', '12']) { const P = Object.assign(neuesPferd({ rasse: 'friese', geschlecht: 'Stute', alter: 7, name: 'T' }), { land: 'DE', papiere: true, brandG: { bl, ort: '' } }); const q = brandOpt(P); q.p.land = 'DE'; o.fr[bl] = brandNamen(brandRid(P), q).zeichenText.slice(0, 22); } for (const r of ['morgan', 'foxtrotter', 'tennessee', 'clydesdale', 'marwari', 'vollblut']) o[r] = m(r, '09'); o.rh = m('morgan', '05', { brandG: { bl: '05', ort: 'Kleve' } }); o.alt = m('morgan', '09', { brandN: 3 }); return o; });
    ok(nm + ': Morgan, Foxtrotter, Tennessee, Clydesdale, Marwari tragen ein Zeichen', ['morgan', 'foxtrotter', 'tennessee', 'clydesdale', 'marwari'].every(k => !nb80[k][0]), JSON.stringify(nb80));
    ok(nm + ': Vollblut und ältere Morgans ohne Brand', /^Kein Brand/.test(nb80.vollblut[1]) && nb80.alt[0], JSON.stringify([nb80.vollblut, nb80.alt])); ok(nm + ': Friesen je Verband (Rheinland-R nur im Rheinland)', ['06', '07', '08', '12'].every(k => /^Friesenpferd im Schild/.test(nb80.fr[k])) && /^F in/.test(nb80.fr['09']) && /^SH/.test(nb80.fr['01']) && !Object.values(nb80.fr).some(x => /Buchstabe R/.test(x)), JSON.stringify(nb80.fr));
    ok(nm + ': Lipizzaner vom Markt aus Kroatien gibt es, vorhandene bleiben', r.lip && r.lip.alt.g !== 'Kroatien');
    ok(nm + ': Lipizzaner aus Slowenien: L an der Ganasche und Lindenblatt an der Schulter, ältere Pferde unverändert', r.lic && Object.keys(r.licG).some(k => /Ganasche/.test(k)) && Object.keys(r.licG).some(k => /Schulter/.test(k)) && !r.licG.alt && !r.licG.leer, JSON.stringify(r.licG));
    ok(nm + ': Clydesdale aus Australien gibt es', !!r.cly);
    ok(nm + ': Piber und Bábolna tragen ihren Gestütsbrand', /Piber/.test(r.pi.g) && r.ba.g === 'Ungarn' && !r.pi.leer && !r.ba.leer, r.pi.g + ' / ' + r.ba.g);
    ok(nm + ': Araber der 1990er mit eigener Nummer', r.arJahr < 1990 || r.arJahr > 1999 ? r.ara.leer !== false : r.ara.g === 'Deutschland' && r.arVers, r.arJahr + ' ' + r.ara.g);
    ok(nm + ': Connemara aus Irland ohne deutsches Zeichen', r.con.leer && r.con.g === 'Irland', r.con.g);
    ok(nm + ': Zeichen bleibt nach Speichern und Laden gleich', r.gleich); ok(nm + ': neues Fohlen bekommt die neuen Zeichen', r.fohlen === 4);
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
    await pg.reload(); await pg.waitForTimeout(900);
    const kb = await pg.evaluate(() => { const e = ENZY.wissen.eintraege.find(x => /Gestütsbrände/.test(x[0])); const d = document.createElement('div'); d.className = 'enz-grid text'; d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#e8efe0;padding:14px;overflow:auto'; d.innerHTML = '<div class="enz-karte"><b>' + e[0] + '</b><p>' + e[1] + e[2]() + '</p></div>'; document.body.appendChild(d); return d.querySelectorAll('svg').length; });
    ok(nm + ': Wissenskarte „Alte Gestütsbrände“ mit sechs Zeichen', kb === 6, kb); if (ORD) await pg.screenshot({ path: path.join(ORD, 'H-wissen-' + nm + (process.env.MOTOR ? '-motor' : '') + '.png') });
    ok(nm + ': keine Seitenfehler', !errs.length, errs.join(' | ')); await pg.close();
  }
  await b.close(); process.exit(L.every(Boolean) ? 0 : 1);
})();
