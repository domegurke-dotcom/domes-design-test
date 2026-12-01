// 2.12.2026 (Frage 179, Dome): Anbinden in 5 Schritten im 2D – vor Putzkiste, Zaumzeug (Satteln), Waschen, Hufschmied. Echte Klicks. MOTOR=1 prüft den Motor.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/anbinden2d-test.js
const { chromium } = require('playwright'); const path = require('path');
const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { localStorage.setItem('zs-anbinden', '1'); });
  const out = [], ok = (n, c, x) => { out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || ''))); };
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; speicherSperre = true;
    const p0 = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 8, name: 'Zeig' }); p0.pflege = erzeugePflege(p0); p0.werte = p0.werte || erzeugeWerte(p0); p0.werte.ist = p0.werte.ist || {}; p0.werte.ist.vertrauen = 50; spiel.boxen[0].pferd = p0; aktBox = 0; });
  // Direkter Aufruf: Dialog zeigt Schritt 1 mit Info-Knopf, 3 Antworten + Überspringen
  const dlgNeu = async (fn) => { await pg.evaluate(fn); await pg.waitForTimeout(200); };
  await dlgNeu(() => { window.__fertig = 0; anbindenVor(spiel.boxen[0].pferd, 'Putzen', () => { window.__fertig++; }); });
  let t = await pg.innerText('#dlg'); ok('Dialog: Schritt 1 von 5, Frage Halfter', /Schritt 1 von 5/.test(t) && /Womit bindest du/.test(t), t.slice(0, 200));
  ok('Info-Knopf (rundes i) vorhanden', !!(await pg.$('#dlg .begriff-k')));
  const anz = await pg.$$eval('#dlgKnoepfe button', bs => bs.length); ok('3 Antworten + Überspringen', anz === 4, anz);
  // alle fünf Schritte richtig
  const richtig = ['Stallhalfter mit Anbindestrick', 'Am stabilen Anbindering', 'Mindestens in Widerristhöhe', 'Etwa eine Armlänge', 'Sicherheitsknoten'];
  for (let i = 0; i < 5; i++) { await pg.click(`#dlgKnoepfe button[data-txt^="${richtig[i]}"]`); await pg.waitForTimeout(120); }
  t = await pg.innerText('#dlg'); ok('Fehlerfrei: „Alles richtig gemacht“', /Alles richtig gemacht/.test(t), t.slice(0, 200));
  await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(150);
  let r = await pg.evaluate(() => ({ f: window.__fertig, v: spiel.boxen[0].pferd.werte.ist.vertrauen, tag: spiel.boxen[0].pferd.anbindTag === spiel.tag }));
  ok('Weiter-Aktion lief, Vertrauen unverändert, Tag gemerkt', r.f === 1 && r.v === 50 && r.tag, JSON.stringify(r));
  // zweites Mal am selben Tag: kein Fenster
  await dlgNeu(() => { anbindenVor(spiel.boxen[0].pferd, 'Putzen', () => { window.__fertig++; }); });
  r = await pg.evaluate(() => ({ f: window.__fertig, offen: !document.getElementById('dlg').hidden })); ok('Einmal am Tag: kein zweites Fenster', r.f === 2 && !r.offen, JSON.stringify(r));
  // neuer Tag, ein Fehler (nicht grob: Höhe falsch) → Vertrauen −0,3
  await dlgNeu(() => { spiel.boxen[0].pferd.anbindTag = -1; anbindenVor(spiel.boxen[0].pferd, 'Waschen', () => { window.__fertig++; }); });
  for (let i = 0; i < 5; i++) {
    if (i === 2) { await pg.click('#dlgKnoepfe button[data-txt^="Ganz tief"]'); await pg.waitForTimeout(120); t = await pg.innerText('#dlg'); ok('Falsche Antwort zeigt Erklärung', /Zu tiefes Anbinden/.test(t), t.slice(0, 200)); }
    await pg.click(`#dlgKnoepfe button[data-txt^="${richtig[i]}"]`); await pg.waitForTimeout(120); }
  t = await pg.innerText('#dlg'); ok('Ein Fehler: Hinweis und Vertrauen sinkt', /1 Fehler/.test(t) && /Vertrauen sinkt/.test(t), t.slice(0, 250));
  await pg.click('#dlgKnoepfe button'); await pg.waitForTimeout(150);
  r = await pg.evaluate(() => ({ v: spiel.boxen[0].pferd.werte.ist.vertrauen, f: window.__fertig })); ok('Vertrauen 49,7', Math.abs(r.v - 49.7) < .05 && r.f === 3, JSON.stringify(r));
  // Überspringen
  await dlgNeu(() => { spiel.boxen[0].pferd.anbindTag = -1; anbindenVor(spiel.boxen[0].pferd, 'Putzen', () => { window.__fertig++; }); });
  await pg.click('#dlgKnoepfe button[data-txt="Überspringen"]'); await pg.waitForTimeout(150);
  r = await pg.evaluate(() => ({ f: window.__fertig, tag: spiel.boxen[0].pferd.anbindTag === spiel.tag })); ok('Überspringen: weiter ohne Abzug, Tag gemerkt', r.f === 4 && r.tag, JSON.stringify(r));
  // Grobe Fehler: bei vielen Versuchen kommt irgendwann eine Verletzung (35 % je Lauf)
  let verl = 0; for (let k = 0; k < 40; k++) { verl += await pg.evaluate(() => { const p = spiel.boxen[0].pferd, vor = (p.befunde || []).length; umgangFolge(p, 3, 3); return (p.befunde || []).length > vor ? 1 : 0; }); }
  ok('Grobe Fehler: Verletzung kommt vor, aber nicht immer', verl > 3 && verl < 40, verl);
  // Einstieg mit echten Klicks: Ausrüstung → Zaumzeug öffnet erst das Fenster
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; const p = spiel.boxen[0].pferd; p.anbindTag = -1; p.weide = false; spiel.boxen[0].pferd = p; aktBox = 0; document.getElementById('hauptMenue').classList.remove('offen'); zeigeStall(); aktenModus = 'pflege'; aktenReiter = 'ausruestung'; zaumModus = false; putzModus = false; zeigeAkte(); });
  await pg.waitForTimeout(300);
  const zk = await pg.$('#zaumKachel'); ok('Zaumzeug-Kachel da', !!zk);
  if (zk) { await zk.click(); await pg.waitForTimeout(250); t = await pg.innerText('#dlg'); ok('Klick auf Zaumzeug: Anbinden-Fenster „vor dem Satteln“', /vor dem Satteln und Ausrüsten/.test(t), t.slice(0, 200));
    await pg.click('#dlgKnoepfe button[data-txt="Überspringen"]'); await pg.waitForTimeout(250);
    r = await pg.evaluate(() => ({ zaum: zaumModus })); ok('Nach dem Fenster öffnet sich das Zaumzeug', r.zaum === true, JSON.stringify(r)); }
  // Tutorial und fremde Pferde: kein Fenster
  r = await pg.evaluate(() => { const p = spiel.boxen[0].pferd; p.anbindTag = -1; spiel.tutorial = true; const a = anbindenNoetig(p); spiel.tutorial = false; return a; }); ok('Im Tutorial kein Anbinden-Fenster', r === false);
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
