// Etappe R3 (28.11.2026): Zuchtregeln „wie in real“ – Fremdhengste, Welsh-Schecken, Knabstrupper, Barock Pinto, Marktpferde, Edelbluthaflinger, Quarter-Appendix, Shire-Grades.
// Start (Bash): NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/zuchtregeln-r3-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/version.json/.test(m.text())) errs.push(m.text()); });
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const r = await pg.evaluate(async () => {
    document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.admin = false; spiel.stufenAn = false; spiel.geld = 500000;
    const buch = p => { spiel.boxen[0].pferd = p; spiel.boxen[0].tot = false; aktBox = 0; spiel.aktBox = 0; aktenModus = 'steckbrief'; aktenReiter = 'merkmale'; zeigeSchirm(null); zeigeStall(); zeigeAkte(); return document.getElementById('info').textContent; };
    const o = {}, mk = (rasse, geschl, farbe, gen, extra) => { const p = neuesPferd({ rasse, geschlecht: geschl, alter: 8, name: rasse + geschl, farbe, rein: true }); p.pflege = erzeugePflege(p); werteErgaenzen(p); if (gen) { genNorm(p.gen); Object.assign(p.gen, gen); } if (extra) Object.assign(p, extra); return p; };
    /* 114 Fremdhengste */
    const hm = mk('hannoveraner', 'Stute'), wh = mk('westfale', 'Hengst'), xxH = mk('vollblut', 'Hengst'), arH = mk('araber', 'Hengst'), trH = mk('trakehner', 'Hengst');
    const f = r => ({ rasse: r, name: 'Fohlen', farbe: 'brauner' });
    const bes0 = besteDisz; besteDisz = () => ({ wert: 30 });
    o.fremdOhne = paarungGrund(f('hannoveraner'), hm, wh);
    wh.hb = { s: 'end' }; besteDisz = () => ({ wert: 70 }); o.fremdMit = paarungGrund(f('hannoveraner'), hm, wh); besteDisz = bes0;
    o.xxOk = paarungGrund(f('hannoveraner'), hm, xxH); o.arOk = paarungGrund(f('hannoveraner'), hm, arH);
    o.holAr = paarungGrund(f('holsteiner'), mk('holsteiner', 'Stute'), arH);
    o.holXx = paarungGrund(f('holsteiner'), mk('holsteiner', 'Stute'), xxH);
    o.trakWb = paarungGrund(f('trakehner'), mk('trakehner', 'Stute'), mk('hannoveraner', 'Hengst'));
    o.trakXx = paarungGrund(f('trakehner'), mk('trakehner', 'Stute'), xxH);
    o.traberStute = paarungGrund(f('westfale'), mk('traber', 'Stute'), mk('westfale', 'Hengst'));
    o.traberHengst = paarungGrund(f('westfale'), mk('westfale', 'Stute'), mk('traber', 'Hengst'));
    o.kwpnAr = paarungGrund(f('kwpn'), mk('kwpn', 'Stute'), arH);
    o.selbst = paarungGrund(f('hannoveraner'), mk('vollblut', 'Stute'), xxH);
    o.hbVered = VEREDELUNG.holsteiner.join(',') + ' | ' + VEREDELUNG.haflinger.length + ' | ' + VEREDELUNG.kwpn.includes('araber');
    /* 112 Welsh */
    const ws = mk('welshcob', 'Stute', 'braunschecke'); ws.farbe = 'to_brauner'; const wg = mk('welshcob', 'Stute', 'brauner');
    o.welsh = { schecke: !!zrNichtEintragbar(ws), glatt: !!zrNichtEintragbar(wg), zb: zuchtbuchVon(ws), zbG: !!zuchtbuchVon(wg) || true, fohlen: paarungGrund({ rasse: 'welshcob', farbe: 'to_brauner', name: 'F' }, wg, mk('welshcob', 'Hengst')) };
    o.welsh.buch = /Pinto/.test(buch(ws));
    /* 113 Knabstrupper */
    const kl = mk('knabstrupper', 'Stute', 'tg_brauner', { Lp: ['Lp', 'n'], G: ['g', 'g'], To: ['n', 'n'] }), kh = mk('knabstrupper', 'Hengst', 'tg_brauner', { Lp: ['Lp', 'n'], G: ['g', 'g'], To: ['n', 'n'] });
    const k0 = mk('knabstrupper', 'Stute', 'brauner', { Lp: ['n', 'n'], G: ['g', 'g'], To: ['n', 'n'] }), kh0 = mk('knabstrupper', 'Hengst', 'brauner', { Lp: ['n', 'n'], G: ['g', 'g'], To: ['n', 'n'] });
    const kg = mk('knabstrupper', 'Hengst', 'tg_brauner', { Lp: ['Lp', 'n'], G: ['G', 'g'] });
    o.knab = { ohneFarbe: paarungGrund(f('knabstrupper'), k0, kh0), mitFarbe: paarungGrund(f('knabstrupper'), kl, kh0), richtung: [], schimmelPaar: paarungGrund(f('knabstrupper'), kl, mk('hannoveraner', 'Hengst', 'schimmel', { G: ['G', 'g'] })), schimmelFohlen: !!paarungGrund({ rasse: 'knabstrupper', gen: { G: ['G', 'g'], Lp: ['Lp', 'n'] }, farbe: 'tg_brauner' }, kl, kh), hengstKoer: null };
    [[150], [143], [133], [120], [100]].forEach(([sm]) => { const p = mk('knabstrupper', 'Stute'); p.zielStockmass = sm; o.knab.richtung.push(knabRichtung(p)); });
    kg.alter = 8; { const rm = rasseMerkmale(kg); o.knab.hengstKoer = rm.z.some(x => x.n === 'Zuchtbuch-Farbe' && x.st === 3); }
    o.knab.buch = /Zuchtrichtung/.test(buch(kl));
    /* 115 Barock Pinto */
    const bp = mk('barockpinto', 'Stute', 'rappschecke'), fr = mk('friese', 'Hengst'), pa = mk('paint', 'Hengst'), qh = mk('quarter', 'Hengst'), ar = mk('araber', 'Hengst'), an = mk('andalusier', 'Stute'), an2 = mk('andalusier', 'Hengst'), tk = mk('tinker', 'Hengst');
    const fb = { rasse: 'barockpinto', name: 'F', farbe: 'rappschecke' }; o.bp = { paint: !!paarungGrund(f('barockpinto'), bp, pa), quarter: !!paarungGrund(f('barockpinto'), bp, qh), araber: !!paarungGrund(f('barockpinto'), bp, ar), friese: paarungGrund(fb, bp, fr), selbst: !!paarungGrund(f('barockpinto'), an, an2), tinker: paarungGrund(fb, an, tk), ver: VEREDELUNG.barockpinto.length };
    const e1 = mk('barockpinto', 'Stute', 'rappe', { To: ['n', 'n'], Lp: ['n', 'n'], W: ['n', 'n'], G: ['g', 'g'] }); o.bp.einfarbig = zrNichtEintragbar(e1) !== '' || 'stern';
    const e2 = mk('barockpinto', 'Stute', 'rappschecke', { To: ['To', 'n'] }); o.bp.schecke = zrNichtEintragbar(e2);
    const e3 = mk('barockpinto', 'Stute', 'schimmel', { G: ['G', 'g'], To: ['To', 'n'] }); o.bp.schimmel = !!zrNichtEintragbar(e3);
    /* 116 Marktpferde */
    o.misch = {}; ['friese', 'haflinger', 'tinker', 'andalusier', 'fjord', 'noriker', 'connemara'].forEach(id => { let n = 0; for (let i = 0; i < 600; i++) { const p = neuesPferd({ rasse: id, geschlecht: 'Stute', alter: 6, name: 'M' + i }); if (istMischling(p)) n++; } o.misch[id] = Math.round(n / 6); });
    /* 117 Quarter-Appendix */
    const qm = mk('quarter', 'Stute'), qv = mk('quarter', 'Hengst'), xx2 = mk('vollblut', 'Hengst');
    const fa = { rasse: 'quarter', name: 'FA' }; zrFohlenFlags(fa, qm, xx2); const fq = { rasse: 'quarter', name: 'FB' }; zrFohlenFlags(fq, Object.assign({}, qm, { appendix: true }), qv);
    const xm = Object.assign(mk('quarter', 'Stute'), { appendix: true });
    o.app = { x: fa.appendix === true, haupt: fq.appendix === false, xxNein: !!paarungGrund(f('quarter'), xm, xx2), xqOk: paarungGrund(f('quarter'), xm, qv), xxNein2: !!paarungGrund(f('quarter'), xm, Object.assign(mk('quarter', 'Hengst'), { appendix: true })), vor: appendixVon(xm) };
    xm.name = 'Appendixstute'; o.app.buch = /Appendix/.test(buch(xm));
    xm.id = 'appx1'; xm.bilanz = { 'reining|L': [5, 3, 1, 1] }; xm.bilanzV = 3; o.app.pk = romPunkte(xm);
    const g0 = spiel.geld; romBeantragen(xm); o.app.rom = { auf: !appendixVon(xm), geb: Math.round(g0 - spiel.geld) };
    /* Shire */
    o.shire = ['shire'].map(() => { const a = mk('shire', 'Stute'); const t = (an) => { a.anteile = an; return shireGrade(a).n; }; return [t({ shire: 50, clydesdale: 50 }), t({ shire: 75, clydesdale: 25 }), t({ shire: 87.5, clydesdale: 12.5 }), t({ shire: 25, clydesdale: 75 })]; })[0];
    return o;
  });
  console.log(JSON.stringify(r, null, 1).slice(0, 2500));
  ok('Fremdhengst ohne Zulassung nicht, mit Zulassung ja', /Zulassung/.test(r.fremdOhne) && r.fremdMit === '', r.fremdOhne + '|' + r.fremdMit);
  ok('Vollblut/Araber beim Hannoveraner frei, Araber beim Holsteiner nicht, xx ja', r.xxOk === '' && r.arOk === '' && /nicht zugelassen/.test(r.holAr) && r.holXx === '', JSON.stringify([r.xxOk, r.arOk, r.holAr, r.holXx]));
  ok('Trakehner: Warmblut-Hengst nein, Vollblut ja', /nicht zugelassen/.test(r.trakWb) && r.trakXx === '', JSON.stringify([r.trakWb, r.trakXx]));
  ok('Westfale: Traber nur als Stute', r.traberStute === '' && /Traber/.test(r.traberHengst), JSON.stringify([r.traberStute, r.traberHengst]));
  ok('KWPN: Araber-Hengst erlaubt (Batch 4), Holsteiner xx/AA + Warmblüter, Haflinger leer', !/nicht zugelassen/.test(r.kwpnAr) && r.hbVered === 'vollblut,angloaraber,hannoveraner,oldenburger,westfale,sportpferd,trakehner,kwpn,selle | 0 | true' /* Deutsches Sportpferd seit v1151 */, r.hbVered);
  ok('Vollblut × Vollblut beim Hannoveraner verboten', /Vollblut × Vollblut/.test(r.selbst), r.selbst);
  ok('Welsh-Schecke: nicht eintragbar, kein Zuchtbuch, Fohlen ohne Papiere, Pinto-Hinweis im Pferdebuch', r.welsh.schecke && !r.welsh.glatt && r.welsh.zb === null && /Pinto/.test(r.welsh.fohlen) && r.welsh.buch, JSON.stringify(r.welsh));
  ok('Knabstrupper: ohne Farbe verboten, mit Farbe ok, Schimmel/Plattenschecke, Hengst nicht körfähig', /ohne Knabstrupper-Farbe/.test(r.knab.ohneFarbe) && r.knab.mitFarbe === '' && /Schimmeln/.test(r.knab.schimmelPaar) && r.knab.schimmelFohlen && r.knab.hengstKoer, JSON.stringify(r.knab));
  ok('Knabstrupper-Zuchtrichtungen nach Stockmaß und Zeile im Pferdebuch', r.knab.richtung.join('|') === 'Pferd (Horse)|Pony I|Pony II|Pony III|Miniatur' && r.knab.buch, r.knab.richtung.join('|'));
  ok('Barock Pinto: Paint/Quarter/Araber raus, Friese ok, Selbstpaarung verboten, Gruppe III (Tinker) ok', r.bp.paint && r.bp.quarter && r.bp.araber && r.bp.friese === '' && r.bp.selbst && r.bp.tinker === '', JSON.stringify(r.bp));
  ok('Barock Pinto: Schecke ok, Schimmel nicht', r.bp.schecke === '' && r.bp.schimmel, JSON.stringify([r.bp.schecke, r.bp.schimmel]));
  ok('Marktpferde: Mischlingsanteil je Rasse (Friese 20, Haflinger 30, Tinker 50 ± 8, Connemara ~12)', Math.abs(r.misch.friese - 20) < 8 && Math.abs(r.misch.haflinger - 30) < 8 && Math.abs(r.misch.tinker - 50) < 9 && Math.abs(r.misch.connemara - 12) < 7, JSON.stringify(r.misch));
  ok('Quarter-Appendix: X bei Vollblut, Hauptregister bei X × Quarter, X × xx / X × X verboten', r.app.x && r.app.haupt && r.app.xxNein && r.app.xqOk === '' && r.app.xxNein2 && r.app.vor, JSON.stringify(r.app));
  ok('Quarter-Appendix: Pferdebuch-Zeile, Register of Merit (Punkte, Gebühr, Aufstieg)', r.app.buch && r.app.pk >= 10 && r.app.rom.auf && r.app.rom.geb === 50, JSON.stringify([r.app.buch, r.app.pk, r.app.rom]));
  ok('Shire: Grade A / B / Stud Book / Part Bred', r.shire.join('|') === 'Grade A|Grade B|Stud Book (aus Grade B)|Part Bred', r.shire.join('|'));
  /* echte Klicks: Info-Knopf im Pferdebuch (Knabstrupper) */
  await pg.evaluate(() => { const p = spiel.boxen[0].pferd; });
  const kl = await pg.evaluate(() => { document.getElementById('dlg').hidden = true; const p = neuesPferd({ rasse: 'knabstrupper', geschlecht: 'Stute', alter: 8, name: 'Tigerlilly', rein: true }); p.pflege = erzeugePflege(p); werteErgaenzen(p); spiel.boxen[0].pferd = p; spiel.boxen[0].tot = false; aktBox = 0; spiel.aktBox = 0; aktenModus = 'steckbrief'; aktenReiter = 'merkmale'; zeigeSchirm(null); zeigeStall(); zeigeAkte(); return !!document.querySelector('#info [data-begriff="zrKnab"]'); });
  if (kl) { await pg.click('#info [data-begriff="zrKnab"]'); const sicht = await pg.evaluate(() => { const s = document.querySelector('#info [data-begriff="zrKnab"]').nextElementSibling; return !s.hidden && /Pony II/.test(s.textContent); }); ok('Info-Knopf Zuchtrichtung klappt auf', sicht); } else ok('Info-Knopf Zuchtrichtung vorhanden', false);
  if (process.env.BILD) await pg.screenshot({ path: process.env.BILD + '/zr-knab.png' });
  ok('keine Seitenfehler', errs.length === 0, errs.slice(0, 5).join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'FEHLER' : 'alles ok'); await b.close();
})();
