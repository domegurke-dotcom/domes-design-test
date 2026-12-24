// WB1–WB3 (23.12.2026): Wohlbefinden durch die Box – Werte, Anzeige in der Versorgung, Pensionsbesitzer.
// Start: NODE_PATH=... node tests/box-wohl-test.js [Bilderordner]   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path'); const B = process.argv[2];
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/ERR_FILE|net::|Fetch API/.test(m.text())) errs.push(m.text()); });
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + JSON.stringify(x)));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const r = await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; const o = {};
    const p = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 8, name: 'Fee' }); p.pflege = erzeugePflege(p); werteErgaenzen(p); const bx = spiel.boxen[0]; bx.pferd = p; bx.tot = false; bx.krippeVoll = true; const g = gebaeude().find(x => x.gid === bx.geb); g.gr = 'a'; delete bx.ausst;
    const w = (sm, z, X = {}) => { p.stockmass = sm; g.zustand = z; bx.stufe = X.st || 1; bx.paddock = !!X.pd; bx.abfohl = !!X.ab; p.traechtig = X.tr ? { seit: 0, geburt: 99, vater: { name: 'X' } } : null; bx.fohlen = X.fo ? { name: 'Kind', pflege: { wohl: 50 } } : undefined; p.pflege.wohl = 50; p.wohlLog = null; boxWohl(p, bx); const d = Math.round((p.pflege.wohl - 50) * 10) / 10, f = X.fo ? bx.fohlen.pflege.wohl - 50 : null; delete bx.fohlen; return X.fo ? [d, f] : d; };
    o.einfach = w(158, 90); o.komf = w(158, 90, { st: 3 }); o.kaputt = w(158, 30); o.klein = [w(166, 90), w(168, 90), w(175, 90), w(185, 90), w(230, 90)]; o.pd = w(158, 90, { pd: 1 }); o.abf = w(158, 90, { ab: 1, tr: 1 }); o.abfF = w(158, 90, { ab: 1, fo: 1 }); o.eng = w(158, 90, { fo: 1 }); delete bx.abfohl;
    o.streu = EINSTREU.leinstroh.wohl; o.nachb = AUSST_NACHBAR_WOHL; o.leer = (p.stockmass = 158, g.zustand = 90, bx.stufe = 1, delete bx.ohneEinstreu, bx.einstreu = 'streuStroh', boxWohlHTML(p, bx));
    /* Besitzer */ const e = { eid: 'e1', vn: 'A', nn: 'B', w: false, pid: p.id, stufe: 1, leistungen: {}, haltung: 'box', zufr: 60, seit: jzJetzt(), einzug: spiel.tag, log: [], plus: [], befSeen: [], preis: 200 }; p.einsteller = 'e1'; spiel.einsteller = [e]; const bes = f => { f(); e.zufr = 60; e.log = []; e.plus = []; bx.krippeVoll = true; bx.mistig = false; spiel.tag++; pensionNacht(); return [e.zufr, e.log.map(x => x.grund).concat(e.plus.map(x => '+' + x.grund))]; };
    o.b0 = bes(() => { p.stockmass = 158; g.zustand = 90; bx.paddock = false; }); o.b1 = bes(() => { p.stockmass = 185; g.zustand = 30; }); o.b2 = bes(() => { p.stockmass = 158; g.zustand = 90; bx.paddock = true; }); 
    delete p.einsteller; spiel.einsteller = []; bx.paddock = false; p.stockmass = 182; g.zustand = 30; bx.einstreu = 'leinstroh'; p.pflege.wohl = 62; delete p.traechtig;
    aktBox = 0; spiel.aktBox = 0; zeigeSchirm(null); zeigeStall(); aktenModus = 'pflege'; aktenReiter = 'gesundheit'; zeigeAkte(); return o; });
  console.log(JSON.stringify(r));
  ok('einfache und komfortable Box 0', r.einfach === 0 && r.komf === 0, [r.einfach, r.komf]); ok('kaputte Box −2', r.kaputt === -2, r.kaputt);
  ok('zu klein: passt 0, dann −2 bis −4', r.klein[0] === 0 && r.klein[1] === -2 && r.klein[2] < -2 && r.klein[2] > -4 && r.klein[3] <= r.klein[2] && r.klein[4] === -4, r.klein);
  ok('Paddockbox +2, Abfohlbox +1 auch fürs Fohlen, Stute mit Fohlen zu eng −2', r.pd === 2 && r.abf === 1 && r.abfF[0] === 1 && r.abfF[1] === 1 && r.eng[0] === -2 && r.eng[1] === 0, [r.pd, r.abf, r.abfF, r.eng]);
  ok('Leinstroh +0,5, Nachbar +1', r.streu === .5 && r.nachb === 1); ok('Anzeige ohne Besonderes', /in Ordnung/.test(r.leer), r.leer);
  ok('Besitzer: einfache Box stört nicht, kaputt/zu klein stört, Paddockbox freut', !r.b0[1].some(x => /einfach/.test(x)) && r.b1[0] < r.b0[0] && r.b1[1].includes('die Box ist zu klein für das Pferd') && r.b1[1].includes('die Box ist kaputt') && r.b2[1].includes('+die Paddockbox'), [r.b0, r.b1, r.b2]);
  await pg.waitForTimeout(400); const da = await pg.evaluate(() => { const e = document.querySelector('.box-wohl'); if (!e) return ''; e.querySelector('.begriff-k').click(); e.scrollIntoView({ block: 'center' }); return e.innerText; });
  ok('Versorgung zeigt die Punkte', /kaputte Box −2/.test(da) && /zu klein/.test(da) && /Leinstroh\/Hanf \+0,5/.test(da) && /je Nacht/.test(da), da);
  if (B) { for (const [n, w, h] of [['pc', 1366, 768], ['hoch', 390, 844], ['quer', 844, 390]]) { await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(400); await pg.evaluate(() => { const e = document.querySelector('.box-wohl'); if (e) e.scrollIntoView({ block: 'center' }); }); await pg.waitForTimeout(150); await pg.screenshot({ path: path.join(B, 'wohl-' + n + '.png') }); } }
  ok('keine Seitenfehler', !errs.length, errs.slice(0, 4)); console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'FEHLER' : 'alles ok'); await b.close();
})();
