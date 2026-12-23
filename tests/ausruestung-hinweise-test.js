// 23.12.2026 – Ausrüstung A8: Info-Knöpfe, Hinweise, Wissenskarten, Admin-Werte. MOTOR=1 = App-Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const M = !!process.env.MOTOR, b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); pg.setDefaultTimeout(6000); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => localStorage.setItem('zuchtstall-ausruestung', '1'));
  await pg.goto('file://' + (M ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html'))); await pg.waitForTimeout(800);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(400); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(200);
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  let rot = 0; const ok = (n, c, x) => { if (!c) rot++; console.log((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + JSON.stringify(x))); };
  const A = await pg.evaluate(() => { document.getElementById('dlg').hidden = true; const p = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 9, name: 'Luna', id: 'Luna' }); p.pflege = erzeugePflege(p); werteErgaenzen(p); skalaErgaenzen(p); p.anreiten = p.einreiten = 100; p.befunde = []; spiel.boxen[0].pferd = p; arHof().liste.push(arNeuTeil('winter', 0, 90, arGr(p)));
    spiel.tipps = spiel.tipps || {}; spiel.tippsAus = false; arTag(); const w = (spiel.tippWarte || []).slice(); const adm = weitereDatenHTML(); return { w, texte: ['sattelzeug', 'sattelkammer', 'sachpreis'].every(k => HINWEISE[k] && HINWEISE[k][1]), be: ['sattelzeug', 'decken', 'sachpreise'].every(k => begriffI(k)), adm: /Ausrüstung \(23/.test(adm), hof: arStufe() }; });
  ok('Hinweise kommen, sobald ein reitbares Pferd da ist', A.w.includes('sattelzeug') && A.w.includes('sattelkammer') && A.texte, A); ok('Info-Texte vorhanden', A.be); ok('Admin-Werte stehen da', A.adm);
  if (!M) { await pg.evaluate(() => { spiel.tippsAus = true; zeigeSchirm(null); aktBox = spiel.aktBox = 0; aktenReiter = 'ausruestung'; aktenModus = 'pflege'; zeigeStall(); zeigeTag(); zeigeAkte(); }); await pg.click('#zaumKachel'); await pg.waitForTimeout(200); await pg.click('[data-begriff="decken"]'); ok('Info-Knopf „Decken“ klappt auf', await pg.evaluate(() => !document.querySelector('[data-begriff="decken"]').nextElementSibling.hidden)); if (process.env.BILD) await pg.screenshot({ path: process.env.BILD + '/info-decken.png' }); }
  ok('keine Seitenfehler', !errs.length, errs); console.log(rot ? `${rot} rot` : 'alles grün'); await b.close(); process.exit(rot ? 1 : 0);
})().catch(e => { console.log('ABBRUCH', String(e.message || e).slice(0, 500)); process.exit(1); });
