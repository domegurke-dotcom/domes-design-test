// PB0 (Etappe PW, 15.12.2026): Tagesbonus ×1,25 für neue Aufgaben, höchstens 1× je Bereich und Tag, Meldungs-Kanal (Brief in 2D)
// Start (Domes PC, siehe CLAUDE.md): node tests/pb0-test.js    (MOTOR=1 für den Motor)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.evaluate(() => { const h = document.getElementById('hinweisBlase'); if (h) h.remove(); }); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const R = await pg.evaluate(() => { const R = {}; document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false;
    const mk = typ => maErgaenzen({ id: 'm' + typ, typ, name: 'Test', wissen: wissenStart(20, {}), eig: [], gehalt: 300, ab: 0, bis: null });
    const lern = (typ, vorher) => { const m = mk(typ); m.wissen.zucht = 20; if (vorher) { maAufgabeTat(m, 'geburt'); maAufgabeTat(m, 'abc'); } const a = m.wissen.zucht; maLernTag(m, true); R.m = m; return m.wissen.zucht - a; };
    const d0 = lern('pferdewirt', false), d1 = lern('pferdewirt', true); R.verh = d1 / d0; R.d0 = d0; R.d1 = d1; R.tagNachher = R.m.aufgTag;
    const m2 = mk('pferdewirt'); maAufgabeTat(m2, 'geburt'); maAufgabeTat(m2, 'geburt'); R.einmal = m2.aufgTag.k.length;
    m2.aus = { geburt: true }; const m3 = mk('pferdewirt'); m3.aus = { geburt: true }; R.aus = maAufgabeTat(m3, 'geburt');
    const n0 = (spiel.post || []).length; maMelde(m2, 'Testmeldung', 'Text'); R.brief = (spiel.post || []).length - n0;
    delete R.m; return R; });
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (x !== undefined ? ' – ' + x : ''));
  ok('Tagesbonus ×1,25 auf Zucht-Wissen (zwei neue Aufgaben, trotzdem nur einmal)', R.verh > 1.2 && R.verh < 1.3, R.verh + ' (' + R.d0 + ' → ' + R.d1 + ')');
  ok('Merker nach dem Lernen geleert (1× je Tag)', R.tagNachher == null);
  ok('dieselbe Aufgabe zweimal zählt einmal', R.einmal === 1, R.einmal);
  ok('ausgeschaltete Aufgabe bringt keinen Bonus', R.aus === false);
  ok('Meldung kommt als Brief (2D)', R.brief === 1, R.brief);
  ok('keine Skriptfehler', errs.length === 0, errs.join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(l => l.startsWith('✗')) ? 1 : 0);
})();
