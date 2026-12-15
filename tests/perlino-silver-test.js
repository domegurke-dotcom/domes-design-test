// Perlino (Doppel-Cream auf Braun) vs. Isabell/Cremello (auf Fuchs) und Silver Bay (Silber auf Brauner) – Dome 15.12.2026
// Start (Windows): $env:NODE_PATH='C:\Users\dome_\werkzeug-node\pw\node_modules'; node tests/perlino-silver-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  const b = await chromium.launch(); const errs = []; const pg = await b.newPage({ viewport: { width: 1366, height: 768 } });
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/version\.json/.test(m.text())) errs.push(m.text()); });
  const L = [], ok = (n, c, x = '') => L.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + x));
  await pg.goto('file://' + datei); await pg.waitForTimeout(600);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(250); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'W'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.admin = true; });

  // 1) Gene → Farbe
  let r = await pg.evaluate(() => { const o = {}; for (const f of ['perlino', 'isabell', 'silverbay', 'windfarben', 'brauner', 'rappe', 'fuchs', 'palomino', 'buckskin']) { const g = genAusFarbe(f, 'ps-' + f, 'hannoveraner'); o[f] = grundfarbe(g, .5); } return o; });
  ok('Hin und zurück: Gene der Farbe ergeben dieselbe Farbe (Perlino, Isabell, Silver Bay, Windfarben, Brauner, Rappe, Fuchs, Palomino, Buckskin)', Object.entries(r).every(([k, v]) => k === v), JSON.stringify(r));
  // 2) Farbtabelle
  r = await pg.evaluate(() => { const P = FARBEN.perlino, I = FARBEN.isabell, S = FARBEN.silverbay, W = FARBEN.windfarben, B = FARBEN.brauner; const lum = h => { const m = /^#(..)(..)(..)$/.exec(h); return (parseInt(m[1], 16) + parseInt(m[2], 16) + parseInt(m[3], 16)) / 3; };
    return { perl: !!P && !!I && P.mane !== I.mane && lum(P.mane) < lum(I.mane) && !!P.points && lum(P.points) < lum(P.body), silverRot: !!S && parseInt(S.body.slice(1,3),16) - parseInt(S.body.slice(5,7),16) > 60 && parseInt(W.body.slice(1,3),16) - parseInt(W.body.slice(5,7),16) < 60, silverMaehne: !!S && lum(S.mane) > 190, silverBein: !!S && lum(S.points) > lum(B.points) + 40 }; });
  ok('Perlino: Mähne dunkler als Cremello, Points dunkler als Körper', r.perl, JSON.stringify(r));
  ok('Silver Bay: roter Körper bleibt, Mähne silbern hell, Beine deutlich heller als beim Brauner', r.silverRot && r.silverMaehne && r.silverBein, JSON.stringify(r));
  // 3) keine Rußung
  r = await pg.evaluate(() => { const p = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 8, name: 'P', farbe: 'perlino' }); p.farbe = 'perlino'; exVon(p); p.ex.russ = .9; return [russVon(p), kopfOpt(p).russStufe == null]; });
  ok('Perlino: keine Rußung', r[0] === 0 && r[1], JSON.stringify(r));
  // 4) Namen/Enzyklopädie
  r = await pg.evaluate(() => ({ n1: FARBEN.perlino.name, n2: FARBEN.silverbay.name, reihe: FARB_REIHE.includes('perlino') && FARB_REIHE.includes('silverbay'), schecke: typeof SCHECKE_NAME !== 'undefined' }));
  ok('Namen „Perlino“, „Silver Bay“ und Eintrag in der Farbreihe der Enzyklopädie', r.n1 === 'Perlino' && r.n2 === 'Silver Bay' && r.reihe, JSON.stringify(r));
  // 5) Alte Spielstände: Isabell/Windfarben mit E-Gen werden neu bestimmt
  r = await pg.evaluate(() => { const p = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 6, name: 'Alt', farbe: 'brauner' }); p.gen = genAusFarbe('perlino', 'alt1', 'hannoveraner'); p.farbe = 'isabell'; p.ex = p.ex || {}; return farbeAus(p.gen, p.ex); });
  ok('Altes „Isabell“ mit Braun-Genen wird zu Perlino neu bestimmt', r === 'perlino', r);
  // 6) Zeichnung: beide rendern, Perlino ≠ Isabell
  r = await pg.evaluate(() => { const a = zeichnePferd('hannoveraner', 'perlino', { statisch: 1, seed: 'x1' }).svg, c = zeichnePferd('hannoveraner', 'isabell', { statisch: 1, seed: 'x2' }).svg, s = zeichnePferd('hannoveraner', 'silverbay', { statisch: 1, seed: 'x3' }).svg; return [a.length > 1000, c.length > 1000, s.length > 1000, a.replace(/x1/g, '') !== c.replace(/x2/g, '')]; });
  ok('Perlino, Isabell, Silver Bay werden gezeichnet; Perlino sieht anders aus als Isabell', r.every(Boolean), JSON.stringify(r));
  ok('keine Konsolen-/Seitenfehler', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(L.join('\n')); await b.close(); process.exit(L.some(x => x[0] === '✗') ? 1 : 0);
})();
