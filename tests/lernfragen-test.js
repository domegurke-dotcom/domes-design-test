// 22.12.2026 (Dome, Frage 225): Lernfragen beim Putzen und Fährte im 2D, gleich wie in der App. Ersetzt anbinden2d-test. Echte Klicks auf PC, Handy quer und Handy hochkant.
// Start: node tests/lernfragen-test.js [Bilderordner]
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'); const ORD = process.argv[2];
const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
(async () => {
  const G = path.resolve(__dirname, '..'), A = path.resolve(G, '..', 'zuchtstall-app');
  if (fs.existsSync(A)) { const le = f => fs.readFileSync(f, 'utf8').replace(/\r/g, ''); ok('regeln.js gleich wie App', le(G + '/lernfragen/regeln.js') === le(A + '/motor/app/lernfragen.js')); ok('fragen.js gleich wie App', le(G + '/lernfragen/fragen.js') === le(A + '/oberflaeche/js/lernfragen.js')); }
  const b = await chromium.launch();
  for (const [name, w, h] of [['pc', 1366, 768], ['quer', 844, 390], ['hoch', 390, 844]]) {
    const pg = await b.newPage({ viewport: { width: w, height: h }, hasTouch: name !== 'pc' }), errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/version.json/.test(m.text())) errs.push(m.text()); });
    await pg.addInitScript(() => { localStorage.setItem('zs-anbinden', '1'); localStorage.setItem('zuchtstall-boxfenster', '1'); });
    const bild = async n => { if (ORD) await pg.screenshot({ path: path.join(ORD, `lf-${name}-${n}.png`) }); }, O = (n, c, x) => ok(name + ': ' + n, c, x), txt = () => pg.innerText('#dlg');
    await pg.goto('file://' + path.join(G, 'index.html')); await pg.waitForTimeout(700);
    await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
    await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
    await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; speicherSperre = true;
      const p = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 8, name: 'Zeig' }); p.pflege = erzeugePflege(p); p.werte = p.werte || erzeugeWerte(p); p.werte.ist = p.werte.ist || {}; p.werte.ist.vertrauen = 50; p.dreck = { fell: 60, maehne: 40 }; spiel.boxen[0].pferd = p; spiel.lern = null; delete spiel.lern;
      document.getElementById('hauptMenue').classList.remove('offen'); aktBox = 0; zeigeStall(); aktenModus = 'pflege'; aktenReiter = 'ausruestung'; zeigeAkte(); });
    await pg.waitForTimeout(400);
    const auf = async () => { await pg.evaluate(() => { document.getElementById('dlg').hidden = true; bxPutzStart(); }); await pg.waitForTimeout(350); };
    await auf(); let t = await txt(); O('erstes Putzen: Frage 1 von 2', /Frage 1 von 2/.test(t), t.slice(0, 120)); await bild('1-frage');
    await pg.evaluate(() => { document.getElementById('dlg').hidden = true; const z = lfZiehen; window.lfZiehen = (ids, n, pf) => { z(ids, n, pf); return window.__ids || ['putz1', 'putzT']; }; lfRunde(B().pferd, 2, true); });
    let q = await pg.evaluate(() => lfFrage('putz1')); await pg.click(`#dlgKnoepfe button[data-txt^="${q.fa[0][0].slice(0, 20)}"]`); await pg.waitForTimeout(150);
    t = await txt(); O('falsch: Erklärung und richtige Antwort', /Nicht ganz/.test(t) && /Richtig ist/.test(t), t.slice(0, 200)); await bild('2-falsch');
    O('keine Strafe', await pg.evaluate(() => B().pferd.werte.ist.vertrauen === 50 && !(B().pferd.befunde || []).length));
    await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(200); t = await txt(); O('Tipp-Frage mit Pferd', /Tippe direkt/.test(t) && !!(await pg.$('svg.lfPferd'))); await bild('3-tippen');
    const ort = k => pg.evaluate(k => { const s = document.querySelector('svg.lfPferd'), m = s.getScreenCTM(), M = lfM, q = k === 'kopf' ? { x: (M.kopf[1].x + M.kopf[2].x) / 2, y: (M.kopf[1].y + M.kopf[2].y) / 2 } : k === 'huf' ? M.hufe[0] : k === 'rumpf' ? M.ruecken : M[k], r = new DOMPoint(q.x, q.y).matrixTransform(m); return [r.x, r.y]; }, k);
    { const r = await pg.evaluate(() => { const s = document.querySelector('svg.lfPferd').getBoundingClientRect(), k = document.querySelector('.dlg-karte').getBoundingClientRect(); return [s.left >= k.left && s.right <= k.right + 1, s.height, k.height, innerHeight]; }); O('Pferd passt in die Karte', r[0] && r[1] > 90, JSON.stringify(r)); }
    await pg.mouse.click(...(await ort('kopf'))); await pg.waitForTimeout(200); t = await txt(); O('Kopf angetippt = richtig, Ring', /Richtig: Am Kopf/.test(t), t.slice(0, 150)); await bild('4-ring');
    await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(150); O('danach geht Putzen weiter', await pg.evaluate(() => document.getElementById('dlg').hidden && putzModus));
    for (const [id, o, soll] of [['hufT', 'huf', 1], ['kpT', 'widerrist', 1], ['putzT', 'rumpf', 0], ['hufT', 'widerrist', 0]]) { await pg.evaluate(id => { window.__ids = [id]; lfRunde(B().pferd, 1); }, id); await pg.waitForTimeout(120); await pg.mouse.click(...(await ort(o))); await pg.waitForTimeout(150); t = await txt(); O(`${id} auf ${o} → ${soll ? 'richtig' : 'falsch'}`, soll ? /👍 Richtig/.test(t) : /Nicht ganz/.test(t), t.slice(0, 120)); if (id === 'kpT') await bild('5-widerrist'); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(100); }
    O('4. Zählung stimmt', await pg.evaluate(() => spiel.lern.richtig) === 3, await pg.evaluate(() => JSON.stringify(spiel.lern)));
    await auf(); O('zweites Putzen: keine Frage', await pg.evaluate(() => document.getElementById('dlg').hidden)); await bild('6-putzkreis');
    const kn = await pg.$('[data-bxtool="lernfrage"]:visible, [data-lfmenu]:visible'); O('Knopf Lernfrage sichtbar', !!kn);
    if (kn) { await kn.click(); await pg.waitForTimeout(200); t = await txt(); O('Menü mit Fährte', /Fährte ansehen · 3 richtige Antworten/.test(t), t); await bild('7-menue'); }
    await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.lern.richtig = 4; spiel.lern.f = {}; window.__ids = ['kp1']; lfRunde(B().pferd, 1); }); q = await pg.evaluate(() => lfFrage('kp1').ok); await pg.click(`#dlgKnoepfe button[data-txt^="${q.slice(0, 15)}"]`); await pg.waitForTimeout(100); await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(300);
    const F = await pg.evaluate(() => { const k = document.querySelector('#lfFaehrte > div'); if (!k) return null; const r = k.getBoundingClientRect(); return [r.left >= 0, r.right <= innerWidth + 1, r.top >= 0, r.bottom <= innerHeight + 1, futterkammer().lager.moehren || 0]; }); O('Station 5 öffnet die Fährte, passt auf den Schirm', !!F && F.slice(0, 4).every(Boolean), JSON.stringify(F)); await bild('8-faehrte');
    await pg.click('#lfFaehrte button[data-lfst="5"]'); await pg.waitForTimeout(150); O('Möhren im Lager', await pg.evaluate(v => (futterkammer().lager.moehren || 0) >= v + 2, F[4])); await pg.click('#lfZu');
    if (name === 'pc') {
      const G2 = await pg.evaluate(() => { spiel.lern.gut = { stunde: 1, messen: 1, anfahrt: 1, lehrgang: 1 }; const post = (spiel.post || []).length, p = B().pferd; spiel.hufschmiedHeute = null; const g0 = spiel.geld; hufschmiedKommt([p], 'messen', '', true); return { gut: { ...spiel.lern.gut }, d: spiel.geld - g0, brief: (spiel.post || []).slice(0, 2).map(b => b.betreff), n: (spiel.post || []).length - post }; }); ok('Gutscheine Messen und Anfahrt eingelöst', G2.gut.messen === 0 && G2.gut.anfahrt === 0 && G2.d === 0, JSON.stringify(G2)); out.push('  ' + JSON.stringify(G2));
      const K = await pg.evaluate(() => { spiel.lern.kraul = true; const p = B().pferd; document.getElementById('dlg').hidden = true; bxPutzStart(); wischStart('streicheln'); const M = lfMasse(p), k = lfKraulStelle(p), r = document.getElementById('pferdPlatz').getBoundingClientRect(), b = M.z.box, un = Math.max(...M.hufe.map(h => h.y)), o = Math.min(b.minY, M.kopf[0].y - .14 * M.H); return { k, x: r.left + (M[k].x - b.minX) / (b.maxX - b.minX) * r.width, y: r.top + (M[k].y - o) / (un - o) * r.height }; });
      await pg.waitForTimeout(200); await bild('9-kraul'); await pg.mouse.move(K.x - 15, K.y); await pg.mouse.down(); for (let i = 0; i < 14; i++) await pg.mouse.move(K.x + (i % 2 ? 12 : -12), K.y); await pg.mouse.up(); ok('Kraulstelle ' + K.k + ' gefunden', await pg.evaluate(() => B().pferd.kraulTag === spiel.tag), JSON.stringify(K));
    }
    O('keine Seitenfehler', !errs.length, errs.join(' | ')); await pg.close();
  }
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
