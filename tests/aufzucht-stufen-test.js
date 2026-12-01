// S7 (1.12.2026): Aufzuchtstation mit 3 Stufen – Preis, Wohlbefinden, Handling ab „mittel“, Extras/inklusive, Dialog mit Stufen-Auswahl (echter Klick).
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/aufzucht-stufen-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => { out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || ''))); };
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const r = await pg.evaluate(() => { try { return (() => {
    document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; spiel.geld = 900000; spiel.admin = false; const o = {};
    o.stufen = [1, 2, 3].map(k => AUFZ_STUFE[k].p); o.html = /id="aufzSt"/.test(aufzWahlHTML()) && /einfach/.test(aufzWahlHTML()) && /gehoben/.test(aufzWahlHTML());
    const mk = (name) => { const p = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 1, name }); p.pflege = erzeugePflege(p); werteErgaenzen(p); const d = datum(), t = d.j * 4 + d.s - 6; p.geb = { j: Math.floor(t / 4), s: t % 4 }; p.gi = 2; p.pflege.impf = spiel.tag; p.pflege.huf = spiel.tag - 400; p.fohlenABC = 0; return p; };
    const res = {}; const boxen = spiel.boxen;
    [1, 2, 3].forEach((s, k) => { const p = mk('A' + s); boxen[k].pferd = p; boxen[k].tot = false; boxen[k].fohlen = null; res[s] = { p, ok: !ANH_ZIEL.aufzucht.sperre(p, boxen[k]) }; ANH_ZIEL.aufzucht.aus(p, boxen[k], false, s); });
    const E = s => spiel.extern.find(e => e.pferd === res[s].p);
    o.eStufe = [1, 2, 3].map(s => [E(s).aufz, E(s).tagPreis]);
    const standardE = mk('Alt'); boxen[3].pferd = standardE; boxen[3].tot = false; ANH_ZIEL.aufzucht.aus(standardE, boxen[3], false); o.standard = spiel.extern.find(e => e.pferd === standardE).aufz;
    const wohl0 = [1, 2, 3].map(s => (res[s].p.pflege.wohl == null ? 100 : res[s].p.pflege.wohl)); [1, 2, 3].forEach(s => { res[s].p.pflege.wohl = 50; });
    spiel.extern.forEach(e => { e.extra = []; });
    for (let i = 0; i < 2; i++) { naechsteNacht(); spiel.geld = 900000; }
    o.wohl = [1, 2, 3].map(s => Math.round(res[s].p.pflege.wohl)); o.abc = [1, 2, 3].map(s => res[s].p.fohlenABC || 0);
    o.extra = [1, 2, 3].map(s => (E(s) ? (E(s).extra || []).length : -1)); o.huf = [1, 2, 3].map(s => res[s].p.pflege.huf >= spiel.tag - 3);
    o.rest = spiel.extern.length; o.oc = [1, 2, 3].map(s => aufzOcFaktor(res[s].p)); o.ocDraussen = aufzOcFaktor(neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 1, name: 'X' }));
    return o;
  })(); } catch (e) { return { fehler: e.stack }; } });
  console.log(JSON.stringify(r));
  ok('Preise 30 / 45 / 60', r.stufen && r.stufen.join() === '30,45,60', JSON.stringify(r.stufen));
  ok('Stufen-Auswahl-HTML da', r.html);
  ok('Stufe und Tagespreis am Pferd', r.eStufe && JSON.stringify(r.eStufe) === '[[1,30],[2,45],[3,60]]' && r.standard === 2, JSON.stringify([r.eStufe, r.standard]));
  ok('Wohlbefinden steigt stärker in höherer Stufe', r.wohl && r.wohl[0] < r.wohl[1] && r.wohl[1] < r.wohl[2], JSON.stringify(r.wohl));
  ok('Handling (Fohlen-ABC) erst ab „mittel“', r.abc && r.abc[0] === 0 && r.abc[1] > 0 && r.abc[2] > 0, JSON.stringify(r.abc));
  ok('Hufschmied: Stufe 1/2 extra auf der Rechnung, Stufe 3 inklusive (Hufe trotzdem gemacht)', r.huf && r.huf.every(Boolean) && r.extra && r.extra[0] >= 1 && r.extra[1] >= 1 && r.extra[2] === 0, JSON.stringify([r.huf, r.extra]));
  ok('OC-Risiko sinkt mit der Stufe (0,9 / 0,8 / 0,7), außerhalb 1', r.oc && r.oc.join() === '0.9,0.8,0.7' && r.ocDraussen === 1, JSON.stringify([r.oc, r.ocDraussen]));
  /* echter Klick: Fenster „Aufzucht“ im Pferdebuch → Stufe wählen → Aufzucht */
  const k = await pg.evaluate(() => { try { const p = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 1, name: 'Klick' }); p.pflege = erzeugePflege(p); werteErgaenzen(p); const d = datum(), t = d.j * 4 + d.s - 6; p.geb = { j: Math.floor(t / 4), s: t % 4 }; const bx = spiel.boxen.find(x => !x.pferd && !x.gesperrt); bx.pferd = p; bx.tot = false; window.__kp = p; window.__kb = spiel.boxen.indexOf(bx); aktBox = window.__kb; ortModus = null; aktenModus = 'steckbrief'; aktenReiter = 'ausbildung'; zeigeStall(); zeigeAkte(); return { ok: true, box: window.__kb }; } catch (e) { return { fehler: e.stack }; } });
  ok('Testpferd für Klick angelegt', k.ok, k.fehler);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; const h = document.getElementById('hauptMenue'); if (h) h.classList.remove('offen'); });
  const knopf = await pg.$('[data-ort="aufzucht"]'); ok('Aufzucht-Knopf im Pferdebuch da', !!knopf);
  if (knopf) {
    await knopf.click(); await pg.waitForTimeout(300);
    ok('Dialog mit Stufen-Auswahl', !!(await pg.$('#aufzSt')));
    await pg.selectOption('#aufzSt', '3'); await pg.waitForTimeout(100);
    await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(500);
    const e = await pg.evaluate(() => { const x = spiel.extern.find(q => q.pferd === window.__kp); return x ? [x.aufz, x.tagPreis] : null; });
    ok('Klick auf Stufe gehoben schickt das Pferd mit 60 €/Tag', e && e[0] === 3 && e[1] === 60, JSON.stringify(e));
  }
  console.log(out.join('\n')); ok; errs.length && console.log('Fehler:', errs.join(' | ')); await b.close(); process.exit(out.some(x => x[0] === '✗') || errs.length ? 1 : 0);
})();
