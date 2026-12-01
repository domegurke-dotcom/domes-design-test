// 2.12.2026 (Frage 179, Dome): Join-up (Freiarbeit) und Anreiten im Roundpen als Entscheidungsabfolge im 2D – echte Klicks.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/anreiten-joinup2d-test.js
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { localStorage.setItem('zs-ra', '1'); });
  const out = [], ok = (n, c, x) => { out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || ''))); };
  await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(300); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Plan'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 90000; speicherSperre = true; spiel.anlage = spiel.anlage || {}; spiel.anlage.roundpen = 1;
    const P = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Wallach', alter: 5, name: 'Rocco' }); P.pflege = erzeugePflege(P); werteErgaenzen(P); P.reheOk = spiel.tag; P.beschlag = true; spiel.boxen[0].pferd = P; spiel.boxen[0].tot = false; P.energie = energieMax(P); P.anbindTag = spiel.tag; P.anreiten = 0; P.einreiten = 0; document.getElementById('hauptMenue').classList.remove('offen'); zeigeStall(); });
  await pg.waitForTimeout(400);
  for (let k = 0; k < 4; k++) { const v = pg.locator('#dlgKnoepfe button:visible').filter({ hasText: /Verstanden|OK|Weiter/ }).first(); if (!(await v.count())) break; await v.click(); await pg.waitForTimeout(300); }
  await pg.locator('[data-m="pflege"]:visible').first().click(); await pg.waitForTimeout(300);
  await pg.locator('[data-r="platz"]:visible').first().click(); await pg.waitForTimeout(400);
  await pg.locator('[data-ort="tr-roundpen"]:visible').first().click(); await pg.waitForTimeout(400);
  const durch = async (art, fehlerBeiSchritt) => {
    const A = await pg.evaluate(a => RA_ABLAUF[a].schritte.map(s => ({ r: s.richtig, f: s.falsch[0][0] })), art);
    for (let i = 0; i < A.length; i++) {
      const t = await pg.innerText('#dlg'); if (!new RegExp('Schritt ' + (i + 1) + ' von ' + A.length).test(t)) { ok(art + ': Schritt ' + (i + 1) + ' sichtbar', false, t.slice(0, 120)); return; }
      if (i === fehlerBeiSchritt) { await pg.click(`#dlgKnoepfe button[data-txt="${A[i].f.replace(/"/g, '')}"]`); await pg.waitForTimeout(150); const t2 = await pg.innerText('#dlg'); ok(art + ': falsche Antwort zeigt einen Tipp', /👎/.test(t2), t2.slice(0, 150)); }
      await pg.click(`#dlgKnoepfe button[data-txt="${A[i].r.replace(/"/g, '')}"]`); await pg.waitForTimeout(150);
    }
  };
  // Join-up
  await pg.locator('[data-ueb="freiarbeit"]:visible').first().click(); await pg.waitForTimeout(300);
  let t = await pg.innerText('#dlg'); ok('Join-up: Einleitung', /Join-up/.test(t) && /ohne Strick/.test(t), t.slice(0, 150));
  const vor = await pg.evaluate(() => !!(spiel.boxen[0].pferd.trainHeute)); ok('noch kein Training gezählt', !vor);
  await pg.click('#dlgKnoepfe button[data-txt*="Los geht"]'); await pg.waitForTimeout(200);
  await durch('joinup', 1);
  t = await pg.innerText('#dlg'); ok('Join-up: Abschluss „4 von 5“ mit Tipp', /4 von 5/.test(t) && /💡/.test(t), t.slice(0, 200));
  ok('Training gezählt', await pg.evaluate(() => !!(spiel.boxen[0].pferd.trainHeute && spiel.boxen[0].pferd.trainHeute.liste.length > 0 && spiel.boxen[0].pferd.trainHeute.verbraucht > 0)));
  await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(200);
  // Anreiten
  const sk = await pg.locator('[data-ueb="anreiten"]:visible').count(); ok('Übung Anreiten da', sk > 0);
  if (sk) { await pg.locator('[data-ueb="anreiten"]:visible').first().click(); await pg.waitForTimeout(300);
    t = await pg.innerText('#dlg'); ok('Anreiten: Einleitung', /Anreiten/.test(t) && /Sattel/.test(t), t.slice(0, 150));
    await pg.click('#dlgKnoepfe button[data-txt*="Los geht"]'); await pg.waitForTimeout(200); await durch('anreiten', -1);
    t = await pg.innerText('#dlg'); ok('Anreiten: alle 6 gleich richtig', /6 von 6/.test(t), t.slice(0, 200));
    const r = await pg.evaluate(() => spiel.boxen[0].pferd.anreiten); ok('Anreit-Fortschritt gestiegen', r > 0, r); await pg.click('#dlgKnoepfe button'); }
  ok('Im Tutorial kein Ablauf', await pg.evaluate(() => { spiel.tutorial = true; const a = raAn(spiel.boxen[0].pferd, 'joinup'); spiel.tutorial = false; return a === false; }));
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
