// Etappe A+B (6.12.2026): cmMin Friese/Barockpinto, Friese-Abzeichen, Isländer-Stockmaß, Trakehner-Prämie nach Punkten, Hodensack Isländer, MYHM, CA-Träger, Silber-Test
// Start: $env:NODE_PATH = "...\pw\node_modules"; node tests/etappe-ab-regeln-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (x ? ' – ' + x : ''));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const r = await pg.evaluate(() => {
    document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.admin = false; spiel.stufenAn = false; spiel.mitglied = Object.fromEntries(Object.keys(MITGLIED).map(k => [k, { seit: 1, j: 99999 }])); /* ZS3a: überall Mitglied */ spiel.geld = 300000;
    const o = {}, mk = (rasse, g, jz, n, cm) => { const p = neuesPferd({ rasse, geschlecht: g, alter: Math.floor(jz / 4), name: n }); p.anteile = { [rasse]: 100 }; p.werte = p.werte || erzeugeWerte(p); p.papiere = true; p.pflege = p.pflege || {}; p.pflege.impf = spiel.tag; p.gi = 2; if (cm) p.stockmass = p.zielStockmass = cm; return p; };
    const sperre = p => { try { return String(hengstSperre(p, null, { zb: 'koer' })); } catch (e) { return 'FEHLER ' + e.message; } };
    const fr = mk('friese', 'Hengst', 12, 'Fritz', 157); o.cmFr = [cmMinH(HENGST.friese, fr, 12), cmMinH(HENGST.friese, fr, 16), cmMinH(HENGST.barockpinto, fr, 16)];
    const probe = (rasse, jz, cm, n) => sperre(mk(rasse, 'Hengst', jz, n, cm));
    o.s1 = probe('friese', 12, 157, 'F1'); o.s2 = probe('friese', 12, 158, 'F2'); o.s3 = probe('friese', 16, 159, 'F3'); o.s4 = probe('friese', 16, 160, 'F4'); o.s5 = probe('barockpinto', 12, 159, 'B1'); o.s6 = probe('barockpinto', 12, 160, 'B2');
    o.isiH = rasseById('isi').h;
    const kz0 = kopfZeichen, bz0 = beinZeichen, st = mk('friese', 'Stute', 16, 'Frieda', 160);
    kopfZeichen = () => ({ abz: [null] }); beinZeichen = () => ({}); o.fr0 = friesAbzNicht(st) === '' && zrNichtEintragbar(st) === '';
    kopfZeichen = () => ({ abz: ['stern'] }); o.frStern = friesAbzNicht(st) === '' && zrNichtEintragbar(st) === '';
    kopfZeichen = () => ({ abz: ['blesse'] }); o.frBlesse = friesAbzNicht(st) !== '' && kfpsStufe(st) === 4;
    kopfZeichen = () => ({ abz: [null] }); beinZeichen = () => ({ bvl: 'fessel' }); o.frBein = friesAbzNicht(st) !== '' && kfpsStufe(st) === 4;
    o.frRM = rasseMerkmale(st).z.some(x => x.n === 'Zuchtbuch-Abzeichen' && x.st === 3);
    kopfZeichen = kz0; beinZeichen = bz0;
    const zz = (pt, slp) => { const n = { typ: 9, koerper: 9, korrekt: 9, schritt: 9, trab: 9, eindruck: 9 }, k = ['eindruck', 'trab', 'schritt', 'korrekt', 'koerper', 'typ']; let rest = pt - 54, i = 0; while (rest < 0) { n[k[i % 6]] -= 0.5; rest += 0.5; i++; } return { noten: n, slp }; };
    o.tr = [trakPraemieOk(zz(54, 7)), trakPraemieOk(zz(53.5, 7)), trakPraemieOk(zz(53.5, 7.25)), trakPraemieOk(zz(53, 7.25)), trakPraemieOk(zz(53, 7.5)), trakPraemieOk(zz(52.5, 8)), trakPraemieOk(zz(54, 6.9))];
    o.panel = ['quarter', 'paint', 'appaloosa'].map(rr => HENGST[rr].gentest.pflicht.includes('imm'));
    o.lewCA = HENGST.lewitzer ? HENGST.lewitzer.gentest.pflicht.includes('ca') : 'keine Hengst-Tabelle';
    o.caTr = ['trakehner', 'welshpony', 'lewitzer'].map(rr => ERBKRANK.ca.rassen[rr]);
    o.silber = ['isi', 'shetty'].map(rr => !!HENGST[rr].gentest.silber);
    const qh = mk('quarter', 'Hengst', 24, 'Quirin', 150); qh.tests = {}; o.qhS = sperre(qh);
    const ih = mk('isi', 'Hengst', 12, 'Isak', 145); ih.tests = {}; o.ih1 = sperre(ih); ih.tests = { farbe: true, krank: true }; o.ih2 = sperre(ih);
    let n = 0; const tot = 600; for (let i = 0; i < tot; i++) { const h = mk('isi', 'Hengst', 24, 'Isl' + i, 145); const G = a18KoerGesund(h); if (G.raus.some(x => /Hodensack/.test(x))) n++; }
    o.hoden = [n, tot];
    return o;
  });
  console.log(JSON.stringify(r));
  ok('Friese Mindestmaß Hengst 158 (3 J.) / 160 (ab 4 J.), Barockpinto 160', JSON.stringify(r.cmFr) === '[158,160,160]', JSON.stringify(r.cmFr));
  ok('Friese 3 J.: 157 cm abgelehnt, 158 ok', /Stockmaß mindestens 158/.test(r.s1) && !/Stockmaß/.test(r.s2), r.s1 + ' | ' + r.s2);
  ok('Friese 4 J.: 159 cm abgelehnt, 160 ok', /Stockmaß mindestens 160/.test(r.s3) && !/Stockmaß/.test(r.s4), r.s3 + ' | ' + r.s4);
  ok('Barockpinto: 159 abgelehnt, 160 ok', /Stockmaß mindestens 160/.test(r.s5) && !/Stockmaß/.test(r.s6), r.s5 + ' | ' + r.s6);
  ok('Isländer-Stockmaß 130–146 (Etappe RW)', JSON.stringify(r.isiH) === '[130,146]', JSON.stringify(r.isiH));
  ok('Friese ohne Abzeichen eintragbar, Stern ok', r.fr0 && r.frStern);
  ok('Friese: Blesse und Beinabzeichen = Veulenboek statt Stamboek (KFPS Art. 12, seit 14.12.2026)', r.frBlesse && r.frBein);
  ok('Friese: Merkmal Zuchtbuch-Abzeichen in den Rassemerkmalen', r.frRM);
  ok('Trakehner-Prämie: 54/7,0 · 53,5/7,25 · 53/7,5 ja; 53,5/7,0 · 53/7,25 · 52,5/8 · 54/6,9 nein', JSON.stringify(r.tr) === '[true,false,true,false,true,false,false]', JSON.stringify(r.tr));
  ok('MYHM (imm) Pflicht bei Quarter, Paint, Appaloosa', r.panel.every(Boolean));
  ok('Lewitzer: CA-Test Pflicht', r.lewCA === true, String(r.lewCA));
  ok('CA-Träger Trakehner/Welsh Pony/Lewitzer eingetragen', r.caTr.every(x => x > 0), JSON.stringify(r.caTr));
  ok('Silber-Test Pflicht bei Isländer und Shetty', r.silber.every(Boolean));
  ok('Quarter-Hengst ohne Labortest: Körung gesperrt (IMM)', /IMM/.test(r.qhS), r.qhS);
  ok('Isländer-Hengst: ohne Fellfarben-Test gesperrt, mit Test nicht mehr wegen Silber', /Silber/.test(r.ih1) && !/Silber/.test(r.ih2), r.ih1 + ' | ' + r.ih2);
  ok('Hodensack unter 8 cm bei Isländer-Hengsten selten (1–6 %)', r.hoden[0] >= 0.01 * r.hoden[1] && r.hoden[0] <= 0.06 * r.hoden[1], r.hoden.join(' von '));
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
