// 22.12.2026 (Katalog Boxenfront, Dome): Front-Baukasten – Futterluke/Futterspender links/rechts, Kontrollfenster/Joch, Futterloch, Querbrett; Sperrgründe, Preise, alte Spielstände, echte Klicks.
// Start: node tests/front-baukasten-test.js   (MOTOR=1 = Motor der App ohne Klick-Teil, BILDER=<Ordner>, VIEW=390x844)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const M = !!process.env.MOTOR, [vw, vh] = (process.env.VIEW || '1366x768').split('x').map(Number);
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: vw, height: vh } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => { out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (typeof x === 'string' ? x : JSON.stringify(x)))); };
  const bild = async n => { if (process.env.BILDER) await pg.screenshot({ path: path.join(process.env.BILDER, n + '.png') }); };
  await pg.goto('file://' + path.resolve(__dirname, '..', M ? '../zuchtstall-app/motor/index.html' : 'index.html')); await pg.waitForTimeout(900);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; speicherSperre = true; spiel.geld = 300000; gebaeude(); planAutoSetzen && planAutoSetzen(); });
  const G = f => pg.evaluate(f);
  // 1. Schlüssel
  const k = await G(() => ({ std: Object.keys(AUSST.tuer.wahl).filter(w => frLesen(w)).filter(w => frLesen(w).key !== w), a: frLesen('fr~t2~luke~rechts~f~0~0').key, b: frLesen('fr~jh~spender~rechts~x~0~0').key, c: frLesen('fr~jh~luke~rechts~x~0~0').key, d: frLesen('fr~nando~luke~rechts~j~0~0').key, e: frLesen('fr~quatsch~luke~rechts~f~0~0'), f: frLesen('fr~t2~kuchen~rechts~f~0~0'), g: AUSST.tuer.wahl['fr~quatsch~x'], n: Object.keys(AUSST.tuer.wahl).length }));
  ok('Grundfronten behalten ihren alten Schlüssel', !k.std.length, k.std); ok('Standard-Ausstattung ergibt den alten Schlüssel', k.a === 't2' && k.b === 'jh' && k.c !== 'jh' && k.d === 'nando', k); ok('unbekannte Schlüssel werden abgelehnt', !k.e && !k.f && !k.g, k);
  // 2. Preise und Punkte
  const p = await G(() => { const n0 = Object.keys(AUSST.tuer.wahl).length, W = AUSST.tuer.wahl, d = (x, y) => [W[x].preis - W[y].preis, W[x].p - W[y].p]; return { sp: d('fr~t2~spender~links~f~0~0', 't2'), of: d('fr~t2~luke~rechts~o~0~0', 't2'), jo: d('fr~t2~luke~rechts~j~0~0', 't2'), jh: d('fr~jh~luke~rechts~x~0~0', 'jh'), lo: d('fr~monaco~luke~rechts~x~1~0', 'monaco'), fl: d('monacofl', 'monaco'), qu: d('fr~aachen~luke~rechts~x~0~1', 'aachen'), li: d('fr~t2~luke~links~f~0~0', 't2'), neu: Object.keys(W).length - n0, name: W['fr~t2~spender~links~f~0~0'].n }; });
  ok('Futterspender +130 €, +1 Punkt', p.sp[0] === 130 && p.sp[1] === 1, p.sp); ok('ohne Fenster −110 €', p.of[0] === -110, p.of); ok('jh mit Luke −130 €', p.jh[0] === -130, p.jh); ok('Futterloch wie bisher bei Monaco', p.lo[0] === p.fl[0] && p.lo[1] === p.fl[1], [p.lo, p.fl]); ok('Querbrett +60 €, Joch und Seite ohne Aufpreis', p.qu[0] === 60 && p.jo[0] === 0 && p.li[0] === 0, p); ok('Varianten stehen nicht als eigene Karten in der Liste', p.neu === 0, p.neu); ok('Name nennt die Ausstattung', /Futterspender links/.test(p.name), p.name);
  // 3. Alle Fronten × alle Größen: nichts Gesperrtes kaufbar, alles Freie kaufbar (Regeln der 3D-Messung)
  const m = await G(() => { const g = gebaeude().find(x => x.typ === 'stall'), alt = { gr: g.gr, a: { ...ausstVon(g) }, t: g.typ }, bad = [], z = { frei: 0, zu: 0 }; g.ausstJobs = []; g.ausstWand = {}; g.ausstBox = {};
    for (const [typ, gr] of [['stall', 'a'], ['stall', 'e'], ['pony', 'p1'], ['pony', 'p2']]) { g.typ = typ; g.gr = gr; for (const [w, W] of Object.entries(AUSST.tuer.wahl)) { if (W.alt || W.weg || !nurTypOk(W, typ)) continue; const wand = (FRONT_WAND[w] || ['C'])[0]; g.ausstattung = { ...alt.a, wand, tuer: 'altk' }; const I = ausstFrInfo(g.gid, w, [0]); if (!I) { bad.push(w + ' keine Info'); continue; }
      for (const f of I.felder) for (const o of f.opt) { const kf = ausstKonflikt(g, 'tuer', o.key, [0]); if (o.ok) { z.frei++; if (kf && !(w === 'jh' && gr === 'p1' && f.k !== 'futter')) bad.push([gr, w, f.k, o.n, kf].join(' ')); } else { z.zu++; if (!o.grund) bad.push([gr, w, f.k, o.n, 'ohne Grund'].join(' ')); if (o.key !== w && !kf) bad.push([gr, w, f.k, o.n, 'gesperrt, aber kaufbar'].join(' ')); } } } }
    g.typ = alt.t; g.gr = alt.gr; g.ausstattung = alt.a; return { bad, z }; });
  ok('Fronten × Größen: Auswahl und Kaufprüfung stimmen überein (' + m.z.frei + ' frei, ' + m.z.zu + ' gesperrt)', !m.bad.length && m.z.frei > 200 && m.z.zu > 10, m.bad.slice(0, 8));
  // 4. Kaufen, einbauen, Kosten, zweite Box anders, speichern/laden
  const s = await G(() => { const g = gebaeude().find(x => x.typ === 'stall'); g.ausstattung = { ...ausstVon(g), wand: 'C', tuer: 't1' }; g.ausstWand = {}; g.ausstBox = {}; g.ausstJobs = []; const g0 = spiel.geld, K = 'fr~t2~spender~links~j~0~0', e1 = ausstKaufen(g.gid, 'tuer', K, [0]), kost = g0 - spiel.geld, soll = Math.round(AUSST.tuer.wahl[K].preis * ausstPF(g, 'tuer')); for (let i = 0; i < 12; i++) ausstJobsTag();
    const v = ausstWertVon(g, 'tuer', 0), v1 = ausstWertVon(g, 'tuer', 1), kopie = JSON.parse(JSON.stringify(g)), D = Object.keys(AUSST.tuer.wahl).length; return { e1, kost, soll, v, v1, K, pt: ausstPunkte(ausstEff(g, 0)) - ausstPunkte(ausstEff(g, 1)), kopie: kopie.ausstBox, fr: frEintraege(g).map(x => x.n), wa: ausstKonflikt(g, 'wand', 'quer', ['0-0']) }; });
  ok('Kauf ohne Fehler, Preis stimmt', !s.e1 && s.kost === s.soll, s); ok('nur die gewählte Box bekommt die Ausstattung', s.v === s.K && s.v1 === 't1', s); ok('Variante steht in der Stall-Liste', s.fr.length === 1 && /Joch/.test(s.fr[0]), s.fr);
  ok('Joch: Wand ohne senkrechtes Gitter wird danach gesperrt', !!s.wa, s.wa);
  // 5. Alter Spielstand
  const alt = await G(() => { const g = gebaeude().find(x => x.typ === 'stall'); g.ausstJobs = []; g.ausstWand = {}; const r = []; for (const w of ['monacofl', 'birminghamfk', 'walina', 't2', 'altk']) { g.ausstBox = {}; g.ausstattung.tuer = w; r.push([w, ausstVon(g).tuer, stallFertig(g), !!ausstPaketEigen(g.gid, {})]); } g.ausstattung.tuer = 't2'; return r; });
  ok('alte Fronten bleiben verbaut und gültig', alt.every(x => x[0] === x[1] && x[2] === true && x[3]), alt);
  const pk = await G(() => { const g = gebaeude().find(x => x.typ === 'stall'); g.ausstattung.tuer = 'fr~t2~spender~links~f~0~0'; const E = ausstPaketEigen(g.gid, {}), t = E.wahl.find(x => x.t === 'tuer'); g.ausstattung.tuer = 't2'; return { w: t.w, da: t.opt.some(o => o.v === t.w), fk: t.opt.some(o => o.v === 'birminghamfk' || o.v === 'monacofl') }; });
  ok('Selbst zusammenstellen zeigt die verbaute Variante, nicht die entfernten', pk.da && !pk.fk, pk);
  // 6. Klicks im 2D
  if (!M) {
    await G(() => { const g = gebaeude().find(x => x.typ === 'stall'); g.ausstBox = {}; g.ausstJobs = []; ausstDialog(g.gid, 'tuer'); }); await pg.waitForTimeout(300);
    await pg.click('[data-auw="t2"]'); await pg.waitForTimeout(250); ok('Auswahlfeld erscheint', await pg.$$eval('[data-aufr]', e => e.length) >= 8); await bild('front-1-t2');
    await pg.click('.au-fr [data-begriff], .au-fr .info-i, .au-fr .bg-i').catch(() => {}); await pg.waitForTimeout(150);
    const kl = async t => { await pg.click(`.au-fr .au-chip:not([disabled]):has-text("${t}")`); await pg.waitForTimeout(250); };
    await kl('Futterspender'); await kl('links'); await kl('ohne Fenster'); const w = await G(() => AU.w); ok('Klicks ergeben die richtige Front', w === 'fr~t2~spender~links~o~0~0', w); await bild('front-2-gewaehlt');
    ok('Karte bleibt markiert', await pg.$eval('[data-auw="t2"]', e => e.classList.contains('an')));
    const g1 = await G(() => spiel.geld); await pg.click('[data-auja]'); await pg.waitForTimeout(300); const r = await G(() => ({ geld: spiel.geld, j: gebaeude().find(x => x.typ === 'stall').ausstJobs.map(j => j.w) })); ok('Beauftragt mit Klick', r.geld < g1 && r.j.includes('fr~t2~spender~links~o~0~0'), r); await bild('front-3-auftrag');
    await G(() => { for (let i = 0; i < 12; i++) ausstJobsTag(); ausstDialog(AU.gid, 'tuer'); }); await pg.waitForTimeout(250); ok('danach „im Stall“ an der Grundkarte', await pg.$eval('[data-auw="t2"]', e => e.classList.contains('ist')));
    await pg.click('[data-auw="nando"]'); await pg.waitForTimeout(250); ok('Nando: Joch gesperrt mit Grund', await pg.$eval('.au-fr', e => /Joch.*Nando/.test(e.innerText) && [...e.querySelectorAll('.au-chip[disabled]')].some(x => /Joch/.test(x.textContent)))); await bild('front-4-nando');
    await pg.click('[data-auw="monaco"]'); await pg.waitForTimeout(250); ok('Monaco: Futterloch und Querbrett wählbar', await pg.$eval('.au-fr', e => /Futterloch im Gitter/.test(e.innerText) && /Querbrett/.test(e.innerText))); await bild('front-5-monaco');
    ok('entfernte Fronten sind keine Karten', !(await pg.$('[data-auw="birminghamfk"]')) && !(await pg.$('[data-auw="monacofl"]')));
  }
  ok('keine Seitenfehler', !errs.length, errs); console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'FEHLER' : 'ALLES GRÜN (' + out.length + ')'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
