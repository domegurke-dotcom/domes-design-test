// R4-Rest (29.11.2026): KWPN-Prädikate (Keur, Elite, Preferent, Prestatie, Sport; Hengst Keur/Preferent) und Lusitano-Titel (★★, ★★★, Recomendado, Mérito).
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/titel-kwpn-lusitano-test.js   ·   MOTOR=1 prüft den Motor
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
    const E = p => Object.fromEntries(zbEhren(p).map(x => [x.k, x.ok])), H = p => Object.fromEntries(hengstEhren(p).map(x => [x.k, x.ok]));
    const o = {};
    // KWPN-Stute: Ster, Note 7,8, Stutenleistungsprüfung 7,6 → Keur erfüllbar; ohne Röntgen keine Elite
    const k = mk('kwpn', 'Stute', 'Kaja', 6); k.stockmass = 165; k.zb = { i: 0, gesamt: 7.8, slp: 7.6, tag: spiel.tag }; spiel.boxen[0].pferd = k;
    o.k1 = E(k); k.zb.keur = spiel.tag; o.k2 = E(k); k.roeBefund = { k: 1 }; o.k3 = E(k); k.zb.kelite = spiel.tag; o.titel = zuchtbuchVon(k).titel;
    const k2 = mk('kwpn', 'Stute', 'Kira', 6); k2.zb = { i: 0, gesamt: 7.2, slp: 6, tag: spiel.tag }; o.kNein = E(k2);
    // Lusitano-Stute: ★, 7 Jahre, Dressur 82,5 %
    const l = mk('lusitano', 'Stute', 'Luz', 7); l.stockmass = 158; l.zielStockmass = 158; l.zb = { i: 0, gesamt: 7.4, tag: spiel.tag };
    l.erfolge = [{ disz: 'dressur', stufe: 3, platz: 1, plaziert: true, erg: '82,5 %' }]; o.l1 = E(l);
    for (let i = 0; i < 5; i++) l.erfolge.push({ disz: 'dressur', stufe: 3, platz: 2, plaziert: true, erg: '71,2 %' }); o.l2 = E(l);
    const lj = mk('lusitano', 'Stute', 'Jung', 4); lj.zb = { i: 0, gesamt: 7.4, tag: spiel.tag }; lj.erfolge = [{ disz: 'dressur', stufe: 2, platz: 1, plaziert: true, erg: '70,0 %' }]; o.lJung = E(lj);
    // Hengste
    const kh = mk('kwpn', 'Hengst', 'Kees', 12); kh.hb = { s: 'end', gesamt: 7.6, noten: { typ: 8, koerper: 8, korrekt: 8, schritt: 8, trab: 8, eindruck: 8 }, tag: spiel.tag }; o.kh = H(kh);
    const lh = mk('lusitano', 'Hengst', 'Leão', 8); lh.stockmass = 160; lh.zielStockmass = 160; lh.hb = { s: 'end', gesamt: 7.4, noten: { typ: 8, koerper: 8, korrekt: 8, schritt: 8, trab: 8, eindruck: 8 }, tag: spiel.tag }; lh.erfolge = l.erfolge.slice(); o.lh = H(lh);
    o.namen = ['keur', 'kelite', 'kpref', 'kprest', 'ksport', 'l2', 'l3', 'lrec', 'lmer'].every(x => !!ZB_EHRE.n[x]) && ['hkeur', 'hkpref', 'hl2', 'hl3', 'hlrec', 'hlmer'].every(x => !!HT.n[x]);
    spiel.boxen[0].pferd = k; aktBox = 0; spiel.aktBox = 0; aktenModus = 'steckbrief'; aktenReiter = 'merkmale'; zeigeSchirm(null); zeigeStall(); zeigeAkte();
    o.buch = document.getElementById('info').textContent.includes('Keur');
    return o;
  });
  console.log(JSON.stringify(r));
  ok('KWPN-Stute: Keur erfüllt (Ster, 7,8, Leistungsprüfung 7,6), Elite erst mit Röntgen', r.k1.keur && !r.k2.kelite && r.k3.kelite, JSON.stringify([r.k1, r.k2, r.k3]));
  ok('KWPN-Stute ohne Prüfung und mit 7,2: kein Keur', r.kNein.keur === false, JSON.stringify(r.kNein));
  ok('Titel im Zuchtbuch: Elite und Keur', /Elite \(KWPN\)/.test(r.titel || '') && /Keur/.test(r.titel || ''), r.titel);
  ok('Lusitano-Stute 82,5 %: ★★ und ★★★, Recomendada erst nach 6 Top-5-Prüfungen über 70 %', r.l1.l2 && r.l1.l3 && !r.l1.lrec && r.l2.lrec, JSON.stringify([r.l1, r.l2]));
  ok('Lusitano-Stute mit 4 Jahren: noch kein ★★', r.lJung.l2 === false, JSON.stringify(r.lJung));
  ok('KWPN-Hengst ohne Nachkommen: Keur/Preferent nicht erfüllt', r.kh.hkeur === false && r.kh.hkpref === false, JSON.stringify(r.kh));
  ok('Lusitano-Hengst: ★★/★★★/Recomendado erfüllt, Mérito nicht', r.lh.hl2 && r.lh.hl3 && r.lh.hlrec && r.lh.hlmer === false, JSON.stringify(r.lh));
  ok('Namen aller Titel vorhanden', r.namen);
  ok('Pferdebuch zeigt den Keur-Titel', r.buch);
  await pg.evaluate(() => { const p = neuesPferd({ rasse: 'kwpn', geschlecht: 'Stute', alter: 6, name: 'Klick' }); p.anteile = { kwpn: 100 }; p.papiere = true; p.pflege = erzeugePflege(p); p.stockmass = 165; p.zb = { i: 0, gesamt: 7.8, slp: 7.6, tag: spiel.tag }; spiel.boxen[1].pferd = p; window.KL = p; zuchtverbandDialog(p, () => { }); });
  await pg.waitForTimeout(300);
  const knopf = await pg.$('#dlg [data-zbehre="keur"]'); ok('Zuchtverband-Fenster: Keur beantragen per Klick', !!knopf, 'kein Knopf');
  if (knopf) { await knopf.click(); await pg.waitForTimeout(300); const ja = await pg.$('#dlgKnoepfe button'); if (ja && !(await pg.evaluate(() => !!KL.zb.keur))) { await ja.click(); await pg.waitForTimeout(200); } ok('Keur nach dem Klick vergeben', await pg.evaluate(() => !!KL.zb.keur)); }
  ok('keine Seitenfehler', errs.length === 0, errs.slice(0, 5).join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'FEHLER' : 'alles ok'); await b.close();
})();
