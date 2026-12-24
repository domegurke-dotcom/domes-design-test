// Paket G3 (3.12.2026): belegte Korrekturen Quarter/Westfale/KWPN/Hannoveraner/Holsteiner.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/g3-korrekturen-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  const b = await chromium.launch(); const errs = []; const pg = await b.newPage({ viewport: { width: 1366, height: 768 } });
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/version\.json/.test(m.text())) errs.push(m.text()); });
  const L = [], ok = (n, c, x = '') => L.push((c ? '✓ ' : '✗ ') + n + (x !== '' ? ' (' + x + ')' : ''));
  await pg.goto('file://' + datei); await pg.waitForTimeout(500);
  const d = await pg.evaluate(() => {
    const g = RASSE_GENE, q = g.quarter, k = g.kwpn, br = (E, A, G) => (1 - (1 - E) * (1 - E)) * (1 - (1 - A) * (1 - A));
    return {
      q: [q.Ch, q.Sb, q.Sw, q.O, q.Cr, q.D, q.Rn, q.Lp || 0], sw: [SW_ALLEL.quarter.SW2, SW_ALLEL.quarter.SW3], paintSw: SW_ALLEL.paint.SW2,
      auk: [ST_AUK.westfale.quote, ST_AUK.hannoveraner.quote, ST_AUK.trakehner && ST_AUK.trakehner.quote],
      kE: k.E, kBraun: br(k.E, k.A), wE: g.westfale.E,
      hLeicht: LEICHTFUTTRIG.includes('hannoveraner'), oLeicht: LEICHTFUTTRIG.includes('oldenburger'), hLP: HENGST.hannoveraner.lp && JSON.stringify(HENGST.hannoveraner.lp),
      holV: VEREDELUNG.holsteiner.includes('selle'), holVerb: ZR_FREMD.holsteiner.hz.includes('selle'), holHinw: /Selle/.test(ZR_FREMD.holsteiner.hinweis)
    };
  });
  ok('Quarter Champagne .008', d.q[0] === .008, d.q[0]);
  ok('Quarter Sabino .001', d.q[1] === .001, d.q[1]);
  ok('Quarter übrige Gene unverändert (SW1 .017, O .002, Cr .07, D .08, Rn .04)', d.q[2] === .017 && d.q[3] === .002 && d.q[4] === .07 && d.q[5] === .08 && d.q[6] === .04, d.q.join('/'));
  ok('Quarter SW2 .0083, SW3 .00036; Paint SW2 .0078 (FG1 Avila)', d.sw[0] === .0083 && d.sw[1] === .00036 && d.paintSw === .0078, d.sw.join('/') + ' paint ' + d.paintSw);
  ok('Westfale Auktionsquote .79', d.auk[0] === .79, d.auk[0]);
  ok('KWPN E .56 (SIRE, Dome 22.12.2026), Braune (Genotyp) ≥ 65 %', d.kE === .56 && d.kBraun >= .65, d.kE + ' / ' + (d.kBraun * 100).toFixed(1) + ' %');
  ok('Westfale E .53 (SIRE, 22.12.2026)', d.wE === .53, d.wE);
  ok('Hannoveraner leichtfuttrig, Oldenburger nicht', d.hLeicht === true && d.oLeicht === false);
  ok('Hannoveraner HLP-Text neu (50-Tage-Test oder Leistungspunkte, BWH 23.12.2026), kein „14 oder 50“', /50-Tage-Test oder Leistungspunkte/.test(typeof d.hLP === 'string' ? d.hLP : JSON.stringify(d.hLP)) && !/14 oder 50/.test(d.hLP), d.hLP);
  ok('Holsteiner: Selle Français als Veredler (VEREDELUNG, Verband, Hinweis)', d.holV && d.holVerb && d.holHinw, [d.holV, d.holVerb, d.holHinw].join('/'));
  // Spiel starten: Hannoveraner-Stute bekommt Futterbedarf mit -15 %, Quarter-Fohlen werden erzeugt
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(250); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.waitForTimeout(200); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  const e = await pg.evaluate(() => {
    document.getElementById('dlg').hidden = true; spiel.stufenAn = false;
    let n = 0, ch = 0, ok2 = 0; for (let i = 0; i < 300; i++) { const p = neuesPferd({ id: 'q' + i, rasse: 'quarter', geschlecht: 'Stute', alter: 6, name: 'Q' + i }); ok2++; if (p.gen && p.gen.Ch && p.gen.Ch.some(x => x !== 'n')) ch++; }
    const h = neuesPferd({ id: 'h1', rasse: 'hannoveraner', geschlecht: 'Stute', alter: 6, name: 'H' }), o = neuesPferd({ id: 'o1', rasse: 'oldenburger', geschlecht: 'Stute', alter: 6, name: 'O' });
    return { ok2, ch, hf: LEICHTFUTTRIG.includes(h.rasse) && !LEICHTFUTTRIG.includes(o.rasse) };
  });
  ok('300 Quarter erzeugt ohne Fehler, Champagne-Träger plausibel (< 10 %)', e.ok2 === 300 && e.ch < 30, e.ch + ' von 300');
  ok('keine Seitenfehler', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(L.join('\n')); await b.close(); process.exit(L.some(x => x[0] === '✗') ? 1 : 0);
})();
