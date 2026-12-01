// W4 (2.12.2026, Dome): Ausritt als Seitenansicht über die ganze Strecke – echte Klicks: Orte → Gelände → „Strecke reiten“ → Weg wählen → Tempo-Knöpfe, Rast, Ereignis am Weg, Gabelung, Ende mit Bericht.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/ausritt-strecke-test.js   (BILDER=<Ordner>, VIEW=390x844, WEG=<Nr>, ZEIT=<Zeitraffer, Standard 40>, ABBIEGEN=1 biegt an der ersten Gabelung ab, ORT=1 setzt den Hof nach Warendorf: Weg 0 hat dort eine Gabelung)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const [vw, vh] = (process.env.VIEW || '1366x768').split('x').map(Number);
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: vw, height: vh }, hasTouch: vw < 900 }); const errs = [];
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/favicon|version.json/.test(m.text())) errs.push('console: ' + m.text()); });
  const out = [], ok = (n, c, x) => { out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || ''))); };
  const bild = async n => { if (process.env.BILDER) { fs.mkdirSync(process.env.BILDER, { recursive: true }); await pg.screenshot({ path: path.join(process.env.BILDER, `strecke-${vw}x${vh}-${n}.png`) }); } };
  try {
    await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await pg.waitForTimeout(700);
    await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(300); await pg.click('#dlgKnoepfe button');
    await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Plan'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(300);
    await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.geld = 90000; spiel.spieler.stufe = 'fort'; speicherSperre = true;
      const P = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Wallach', alter: 9, name: 'Rocco' }); P.pflege = erzeugePflege(P); werteErgaenzen(P); P.reheOk = spiel.tag; P.beschlag = true; spiel.boxen[0].pferd = P; spiel.boxen[0].tot = false; P.energie = energieMax(P); window.__rittZeit = 40; });
    const ZEIT = +(process.env.ZEIT || 40); await pg.evaluate(() => { window.__rittZeit = 1.5; });
    if (process.env.ORT) await pg.evaluate(() => { spiel.hof.pos = [51.9532, 7.9912]; });
    await pg.evaluate(() => zeigeSchirm(null)); await pg.waitForTimeout(400);
    for (let k = 0; k < 4; k++) { const v = pg.locator('#dlgKnoepfe button:visible').filter({ hasText: /Verstanden|OK|Weiter/ }).first(); if (!(await v.count())) break; await v.click(); await pg.waitForTimeout(300); }
    await pg.locator('[data-m="pflege"]:visible').first().click(); await pg.waitForTimeout(300);
    await pg.locator('[data-r="platz"]:visible').first().click(); await pg.waitForTimeout(400);
    await pg.locator('[data-ort="tr-gelaende"]:visible').first().click(); await pg.waitForTimeout(400);
    await pg.evaluate(() => { const h = document.getElementById('hinweisBlase'); if (h) h.hidden = true; });
    ok('Gelände: Kachel „Strecke reiten“ neben „Ausritt“', await pg.locator('[data-strecke]:visible').count() === 1 && await pg.locator('[data-ueb="ausritt"]:visible').count() === 1); await bild('0-kachel');
    await pg.locator('[data-strecke]:visible').first().click(); await pg.waitForFunction(() => /Wohin geht der Ausritt/.test(document.getElementById('dlgInhalt').innerText), null, { timeout: 8000 }).catch(() => {});
    const dl = await pg.evaluate(() => ({ t: document.getElementById('dlgInhalt').innerText, n: document.querySelectorAll('#dlgKnoepfe button').length }));
    ok('Weg-Auswahl mit Strecken und Quellenhinweis (' + dl.n + ' Knöpfe)', /Wohin geht der Ausritt/.test(dl.t) && /OpenStreetMap/.test(dl.t) && dl.n >= 3, dl.t.slice(0, 120)); await bild('1-wegwahl');
    const wi = +(process.env.WEG || 0); await pg.locator('#dlgKnoepfe button').nth(wi).click(); await pg.waitForSelector('#ritt', { timeout: 5000 }); await pg.waitForTimeout(600); await bild('2-start');
    ok('Seitenansicht offen mit Tempo-Knöpfen, Rast, Heim', await pg.locator('#ritt [data-rt]').count() === 3 && await pg.locator('#rittRast').count() === 1 && await pg.locator('#rittHeim').count() === 1);
    const px0 = await pg.evaluate(() => { const c = document.getElementById('rittC'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const f = {}; for (let i = 0; i < d.length; i += 4000) f[d[i] + ',' + d[i + 1] + ',' + d[i + 2]] = 1; return Object.keys(f).length; });
    ok('Bild ist gezeichnet (' + px0 + ' Farben)', px0 > 12);
    await pg.click('#ritt [data-rt="1"]'); await pg.waitForTimeout(700); ok('Schritt-Knopf: Tempo 1 und Strecke wächst', await pg.evaluate(() => rittS.tempo === 1 && rittS.pos > 0)); await bild('3-schritt');
    await pg.click('#ritt [data-rt="2"]'); await pg.waitForTimeout(400); ok('Trab-Knopf', await pg.evaluate(() => rittS.tempo === 2)); await bild('4-trab');
    await pg.click('#ritt [data-rt="3"]'); await pg.waitForTimeout(400); ok('Galopp-Knopf', await pg.evaluate(() => rittS.tempo === 3)); await bild('5-galopp');
    await pg.evaluate(() => { spiel.boxen[0].pferd.energie = Math.max(0, spiel.boxen[0].pferd.energie - 10); }); const e1 = await pg.evaluate(() => spiel.boxen[0].pferd.energie);
    await pg.click('#rittRast'); await pg.waitForTimeout(300); const e2 = await pg.evaluate(() => ({ e: spiel.boxen[0].pferd.energie, t: rittS.tempo, r: rittS.rast }));
    ok('Rast: Pferd steht, Energie +4 (' + e1 + ' → ' + e2.e + ')', e2.t === 0 && e2.e === e1 + 4 && e2.r > 0, JSON.stringify(e2)); await bild('6-rast');
    await pg.waitForTimeout(2800);
    /* ganze Strecke: wie ein Spieler – Schritt, dann Trab, Fenster beantworten, am Ende Schritt */
    const panels = []; let gab = 0, fertig = false, bildEv = false; const t0 = Date.now();
    while (Date.now() - t0 < 170000) {
      const z = await pg.evaluate(() => { const s = rittS; if (!s) return null; const m = document.getElementById('rittMitte'); return { pan: !m.hidden ? m.innerText.slice(0, 70) : '', pos: s.pos, n: s.n, tempo: s.tempo, rast: s.rast }; });
      if (!z) { fertig = true; break; }
      if (z.pan) { panels.push(z.pan); const istG = /Gabelung/.test(z.pan); if (istG) gab++; if (!bildEv) { await bild('7-panel'); bildEv = true; } await pg.locator('#rittMitte button').nth(istG && gab === 1 && process.env.ABBIEGEN ? 1 : 0).click(); await pg.waitForTimeout(150); continue; }
      await pg.evaluate(([a, b, c]) => { window.__rittZeit = (a < 40 || a > b - 80) ? 3 : c; }, [z.pos, z.n, ZEIT]); const soll = z.pos < 24 || z.pos > z.n - 34 ? 1 : 2; if (z.tempo !== soll && z.rast <= 0) await pg.click('#ritt [data-rt="' + soll + '"]').catch(() => {});
      await pg.waitForTimeout(120);
    }
    ok('Strecke bis zum Ende geritten, Seitenansicht schließt sich', fertig, 'Zeit abgelaufen'); await pg.waitForTimeout(400); await bild('8-bericht');
    const R = await pg.evaluate(() => ({ t: document.getElementById('dlgInhalt').innerText, hidden: document.getElementById('dlg').hidden, p: (() => { const p = spiel.boxen[0].pferd; return { ritte: p.gelRitte || 0, tr: p.trainHeute && p.trainHeute.liste.map(e => e.k) }; })() }));
    ok('Bericht nennt Kilometer, Tempo-Anteile und Quellen', !R.hidden && /Ausritt geschafft|heimgeritten/.test(R.t) && /km/.test(R.t) && /Trab/.test(R.t) && /OpenStreetMap/.test(R.t), R.t.slice(0, 160));
    ok('Bericht: Aufwärmen und Abkühlen stehen drin', /aufgewärmt/.test(R.t) && /Schritt/.test(R.t), R.t.slice(0, 300));
    ok('Spiel zählt mit: Gelände-Ritt, Training „Ausritt“ (' + panels.length + ' Fenster unterwegs)', R.p.ritte >= 1 && (R.p.tr || []).includes('ausritt'), JSON.stringify(R.p));
    ok('keine Skriptfehler', errs.length === 0, errs.join(' | '));
    console.log('Fenster unterwegs: ' + panels.map(x => x.replace(/\s+/g, ' ')).join(' || '));
    console.log('Bericht: ' + R.t.replace(/\s+/g, ' ').slice(0, 500));
  } catch (e) { ok('Ablauf', false, e.message.split('\n')[0]); }
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
