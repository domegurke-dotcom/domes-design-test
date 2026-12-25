// 25.12.2026 (Dome, Frage 363): ab 25 % (Reiter + Sattel) Warnung und Rückenrisiko, keine Sperre
// Start: NODE_PATH=... node tests/reiter-schwer-test.js   (MOTOR=1, BILD=<Ordner>)
const { chromium } = require('playwright'); const path = require('path'); const BILD = process.env.BILD, MOTOR = !!process.env.MOTOR;
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { window.__altesBuch = true; });
  await pg.goto('file://' + (MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html'))); await pg.waitForTimeout(900);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(500);
  let rot = 0; const ok = (n, c, x) => { if (!c) rot++; console.log((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + JSON.stringify(x))); };
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 1e5;
    const mk = (r, sm, i) => { const p = neuesPferd({ rasse: r, geschlecht: 'Stute', alter: 8, name: 'Test ' + r }); p.stockmass = sm; p.pflege = erzeugePflege(p); p.pflege.gesundheit = 100; p.pflege.impfung = spiel.tag; p.impfTag = spiel.tag; werteErgaenzen(p); p.werte.ist.vertrauen = 80; spiel.boxen[i].pferd = p; return p; };
    window.ISI = mk('isi', 137, 0); window.SH = mk('shetty', 100, 1); window.HAN = mk('hannoveraner', 168, 2); });
  const A = await pg.evaluate(() => { ISI.stockmass = 130; spiel.figur = 'kraeftig'; const o = { ant: +reiterAnteil(ISI).toFixed(3), hanTxt: reiterSchwer(HAN), schwer: reiterSchwer(ISI) }; spiel.figur = 'leicht'; o.leicht = reiterSchwer(ISI); spiel.figur = 'kraeftig'; return o; });
  ok('Isländer 130 cm + kräftiger Reiter: ab 25 % zu schwer (' + A.ant + ')', A.ant >= .25 && A.schwer, A); ok('Großpferd nicht betroffen', !A.hanTxt); ok('leichter Reiter nicht zu schwer', !A.leicht);
  const ueb = await pg.evaluate(() => Object.keys(UEBUNG).find(k => UEBUNG[k].reiten && uebHier(k, 'gelaende') && uebZeigen(ISI, k) && !uebSperre(ISI, k, 'gelaende')));
  ok('Reiten ist nicht gesperrt', !!ueb, ueb);
  const risiko = () => pg.evaluate(() => { ISI.pflege.gesundheit = 100; const L = Object.fromEntries(befundRisiko(ISI, spiel.boxen[0], 'box')); return [L.rueckenschmerz, L.kissing]; });
  const r0 = await risiko();
  if (MOTOR) await pg.evaluate((k) => { ISI.energie = 90; trainieren(ISI, k, 'gelaende', null); }, ueb);   /* das Fenster gibt es nur im 2D, die App prüft aussehen-app-test */
  else {
  await pg.evaluate(() => { ISI.energie = 90; ISI.trainTag = null; weideTrainingDialog(ISI, spiel.boxen[0]); }); await pg.waitForTimeout(200);
  ok('Warnung vor dem Reiten', await pg.evaluate(() => /zu schwer/.test((document.querySelector('#dlg [data-schwer]') || {}).textContent || '')));
  if (BILD) await pg.screenshot({ path: path.join(BILD, 'schwer-' + (MOTOR ? 'motor' : '2d') + '.png') });
  await pg.click('#dlg [data-wu="gelaende|' + ueb + '|s"]'); await pg.waitForTimeout(400); const knopf = await pg.$('#dlgKnoepfe button'); if (knopf && await knopf.isVisible()) await knopf.click();
  }
  const B = await pg.evaluate(() => ({ r: (ISI.schwerR || []).length, f: schwerF(ISI), b: JSON.stringify(ISI.trainHeute || '') }));
  ok('Ritt gezählt, Hinweis im Bericht', B.r === 1 && /zu schwer/.test(B.b), B);
  await pg.evaluate(() => { ISI.schwerR = Array(8).fill(spiel.tag); }); const r1 = await risiko(), f1 = await pg.evaluate(() => schwerF(ISI));
  ok('Risiko steigt höchstens auf das 2,5-Fache', f1 === 2.5 && r1[0] > r0[0] && r1[1] > r0[1], [r0, r1, f1]);
  const U = await pg.evaluate(() => { ISI.schwerR = [spiel.tag]; const a = URSACHE.rueckenschmerz(ISI); ISI.schwerR = [spiel.tag - tpj()]; return [a, schwerF(ISI), URSACHE.rueckenschmerz(ISI)]; });
  ok('Ursache nennt den Reiter', /zu schwer/.test(U[0]), U); ok('nach einer Jahreszeit ist es vorbei', U[1] === 1 && !/schwer/.test(U[2]), U);
  const M = await pg.evaluate(() => { HAN.energie = 90; trainieren(HAN, Object.keys(UEBUNG).find(k => UEBUNG[k].reiten && uebHier(k, 'gelaende') && !uebSperre(HAN, k, 'gelaende')), 'gelaende', null); return [(HAN.schwerR || []).length, JSON.stringify(HAN.trainHeute)]; });
  ok('passender Reiter: keine Warnung', M[0] === 0 && !/zu schwer/.test(M[1]), M[0]);
  ok('keine Seitenfehler', !errs.length, errs); console.log(rot ? 'FEHLER' : 'alles ok'); await b.close(); process.exit(rot ? 1 : 0);
})();
