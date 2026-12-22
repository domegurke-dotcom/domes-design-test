// Etappe A+B (6.12.2026): Körungsfenster mit echten Klicks – Mindestmaß Friese/Barockpinto, MYHM Quarter, Silber-Test Isländer
// Start: node tests/etappe-ab-koerung-klick-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(300); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + x));
  await pg.evaluate(() => {
    window.zu = () => { document.getElementById('dlg').hidden = true; };
    zu(); spiel.stufenAn = false; spiel.mitglied = Object.fromEntries(Object.keys(MITGLIED).map(k => [k, { seit: 1, j: 99999 }]));   /* ZS3a: überall Mitglied */  spiel.tippsAus = true; VET.verbotAb = 99; spiel.geld = 80000; spiel.kal = null; spiel.tag = 1 + 2 * tpj(); zbBestand(); turnierKalender();
    window.mkH = (n, rasse, jz, cm, tests) => { const P = neuesPferd({ rasse, geschlecht: 'Hengst', alter: Math.floor(jz / 4), name: n }); P.anteile = { [rasse]: 100 }; P.pflege = erzeugePflege(P); P.werte = P.werte || erzeugeWerte(P); P.pflege.gesundheit = 100; P.pflege.impf = spiel.tag; P.gi = 2; ahnenFuellen(P); nrVon(P); if (cm) P.stockmass = P.zielStockmass = cm; P.tests = tests || {}; spiel.boxen[0].pferd = P; window.__p = P; return P; };
    window.K = spiel.turniere.filter(t => t.art === 'koerung' && t.tag >= spiel.tag + 2).sort((a, b) => a.tag - b.tag)[0];
  });
  const fall = async (n, rasse, jz, cm, tests, erwarteKnopf, text) => {
    const r = await pg.evaluate(([n, rasse, jz, cm, tests]) => { const P = mkH(n, rasse, jz, cm, tests); zuchtverbandDialog(P, null); const k = document.querySelector(`[data-hvnenn="${K.id}"]`); return { knopf: !!k, text: document.getElementById('dlg').textContent }; }, [n, rasse, jz, cm, tests]);
    ok(`${n}: ${erwarteKnopf ? 'Anmelde-Knopf da' : 'kein Anmelde-Knopf'}`, r.knopf === erwarteKnopf, r.text.slice(0, 200));
    if (text) ok(`${n}: Fenster nennt „${text}“`, r.text.includes(text), r.text.slice(0, 250));
    if (erwarteKnopf) { await pg.click(`[data-hvnenn="${await pg.evaluate(() => K.id)}"]`); await pg.waitForTimeout(150); const a = await pg.evaluate(() => K.nennung.some(x => x.pid === __p.id)); ok(`${n}: Klick auf Anmelden bucht die Nennung`, a, 'nicht angemeldet'); await pg.evaluate(() => { K.nennung = []; zu(); }); } else await pg.evaluate(() => zu());
  };
  const voll = { krank: true, farbe: true };
  await fall('Fritz157', 'friese', 12, 157, voll, false, 'Stockmaß mindestens 158 cm');
  await fall('Fritz158', 'friese', 12, 158, voll, true);
  await fall('Fritz159', 'friese', 16, 159, voll, false, 'Stockmaß mindestens 160 cm');
  await fall('Fritz160', 'friese', 16, 160, voll, true);
  await fall('Berta159', 'barockpinto', 12, 159, voll, false, 'Stockmaß mindestens 160 cm');
  await fall('Berta160', 'barockpinto', 12, 160, voll, true);
  await fall('Quirin', 'quarter', 24, 150, {}, false, 'IMM');
  await fall('Quirin2', 'quarter', 24, 150, voll, true);
  await fall('Isak', 'isi', 12, 145, { krank: true }, false, 'Silber');
  await fall('Isak2', 'isi', 12, 145, voll, true);
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
