// E7 (30.11.2026): „Lohnt sich das?“ – Simulation je Stufe (★ bis ★★★★), 3 Pferde (schwach / durchschnittlich / talentiert), 8 Jahreszeiten = 56 Spieltage.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/ausbildungsstall-simulation.js [MOTOR=1]  – gibt eine Markdown-Tabelle aus (Richtwerte 80/190/300/400 und echte Medianpreise 100/115/160/–)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const R = await pg.evaluate(() => {
    document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; spiel.geld = 9e6; spiel.admin = true; const out = [];
    const TAGE = 56, LERN = { schwach: 25, durchschnitt: 67, talentiert: 92 };
    for (const s of [1, 2, 3, 4]) for (const art of Object.keys(LERN)) {
      const p = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Wallach', alter: 4, name: 'S' + s + art }); p.pflege = erzeugePflege(p); werteErgaenzen(p); p.werte.anlage.lernfaehigkeit = LERN[art]; werteErgaenzen(p); p.gi = 2; p.pflege.impf = spiel.tag; skalaErgaenzen(p);
      p.skala = p.skala.map(() => 0); p.training = 0; const bx = spiel.boxen[0]; bx.pferd = p; bx.tot = false;
      const stall = AUSB_ST.find(x => x.d === 'dressur' && x.s === s); const st = Object.assign({}, stall); const rw = { 1: 60, 2: 105, 3: 160, 4: 260 }[s]; st.p = rw;
      AUSB_ST.push(st); const mw0 = Math.round(marktwert(p)), v0 = skalaErgaenzen(p).reduce((a, c) => a + c, 0) / 6; wegbringen(p, 'ausbildung', bx, false, st); const e = spiel.extern[spiel.extern.length - 1];
      for (let i = 0; i < TAGE; i++) { naechsteNacht(); spiel.geld = Math.max(spiel.geld, 9e6); (spiel.rechnungen || []).slice().forEach(r => { try { rechnungZahlen(r.id); } catch (x) { } }); if (!spiel.extern.includes(e)) break; }
      const tage = spiel.tag - e.seit; const nr = spiel.extern.includes(e) ? zurueckholen(e) : -1; AUSB_ST.pop();
      const v1 = skalaErgaenzen(p).reduce((a, c) => a + c, 0) / 6, mw1 = Math.round(marktwert(p));
      const dz = diszWert(p, 'dressur'); out.push({ s, art, tage, v0: Math.round(v0), v1: Math.round(v1), mw0, mw1, kosten: rw * tage, real: ({ 1: 100, 2: 115, 3: 160, 4: 260 })[s] * tage, dz: Math.round(dz.wert || 0), stufe: dz.stufe, bei: p.ausbBei ? p.ausbBei.s : 0 });
      bx.pferd = null; spiel.extern = [];
    }
    return out;
  });
  const SN = ['', 'E', 'A', 'L', 'M', 'S']; const eu = n => Math.round(n).toLocaleString('de') + ' €';
  console.log('| Stufe | Pferd | Tage | Ausbildungsstand vorher → nachher | Marktwert vorher → nachher | Gewinn | Kosten (Richtwert) | Gewinn − Kosten | Kosten (echter Median) | Dressurwert / Klasse |'); console.log('|---|---|---|---|---|---|---|---|---|---|');
  for (const r of R) console.log(`| ${'★'.repeat(r.s)} | ${r.art} | ${r.tage} | ${r.v0} → ${r.v1} % | ${eu(r.mw0)} → ${eu(r.mw1)} | ${eu(r.mw1 - r.mw0)} | ${eu(r.kosten)} | ${eu(r.mw1 - r.mw0 - r.kosten)} | ${eu(r.real)} | ${r.dz} / ${r.stufe} |`);
  console.log(errs.length ? 'Fehler: ' + errs.join(' | ') : 'keine Seitenfehler'); await b.close();
})();
