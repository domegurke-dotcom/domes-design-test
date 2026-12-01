// 1.12.2026: echte Aufzuchtbetriebe (aufzuchtbetriebe.js) im Aufzucht-Dialog – Liste nach Entfernung, Fahrt, Preis/Stufe vom Betrieb, echter Klick.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/aufzuchtbetriebe-test.js   ·   MOTOR=1 prüft den Motor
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
    o.n = AUFZ_BETRIEBE.length; o.ids = new Set(AUFZ_BETRIEBE.map(x => x.id)).size === o.n; o.ohneKoord = AUFZ_BETRIEBE.filter(x => x.lat == null).length;
    o.stufen = [1, 2, 3].map(s => AUFZ_BETRIEBE.filter(x => x.st === s).length);
    const L = aufzBetriebListe(); o.liste = [L.length, L.every((x, i) => i === 0 || x.km >= L[i - 1].km)];
    o.html = /optgroup label="Echte Betriebe/.test(aufzWahlHTML()) && /optgroup label="Allgemein/.test(aufzWahlHTML());
    const mk = (name) => { const p = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 1, name }); p.pflege = erzeugePflege(p); werteErgaenzen(p); const d = datum(), t = d.j * 4 + d.s - 6; p.geb = { j: Math.floor(t / 4), s: t % 4 }; p.gi = 2; p.pflege.impf = spiel.tag; return p; };
    const p = mk('Betrieb'), bx = spiel.boxen[0]; bx.pferd = p; bx.tot = false; const B = L[0].b, g0 = spiel.geld; ANH_ZIEL.aufzucht.aus(p, bx, false, 'b:' + B.id);
    const e = spiel.extern.find(x => x.pferd === p); o.e = [e.aufz === B.st, e.tagPreis === B.p, e.betrieb === B.id, e.stallN === B.n, !e.stall]; o.fahrt = g0 - spiel.geld > 0;
    const q = mk('Allgemein'), b2 = spiel.boxen[1]; b2.pferd = q; b2.tot = false; ANH_ZIEL.aufzucht.aus(q, b2, false, 3); const e2 = spiel.extern.find(x => x.pferd === q); o.allg = [e2.aufz, e2.tagPreis, !e2.betrieb];
    for (let i = 0; i < 2; i++) { naechsteNacht(); spiel.geld = 900000; } o.nacht = spiel.extern.length;
    return o;
  })(); } catch (e) { return { fehler: e.stack }; } });
  console.log(JSON.stringify(r).slice(0, 700));
  ok('68 Betriebe, Ids eindeutig, alle mit Koordinaten', r.n === 68 && r.ids && r.ohneKoord === 0, JSON.stringify([r.n, r.ids, r.ohneKoord]));
  ok('Stufen 1/2/3 alle vorhanden', r.stufen && r.stufen.every(x => x > 0), JSON.stringify(r.stufen));
  ok('Liste: 15 Betriebe, nach Entfernung sortiert', r.liste && r.liste[0] === 15 && r.liste[1], JSON.stringify(r.liste));
  ok('Dialog hat Betriebe + allgemeine Stufen', r.html);
  ok('Betrieb gewählt: Stufe, Preis, Name vom Betrieb, kein „Ausgebildet bei“', r.e && r.e.every(Boolean), JSON.stringify(r.e));
  ok('Fahrt zum Betrieb gebucht', r.fahrt);
  ok('Allgemeine Stufe weiter möglich (Stufe 3 = 60 €)', r.allg && r.allg[0] === 3 && r.allg[1] === 60 && r.allg[2], JSON.stringify(r.allg));
  /* echter Klick: Pferdebuch → Aufzucht-Knopf → Betrieb wählen → losschicken */
  const k = await pg.evaluate(() => { try { const p = neuesPferd({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 1, name: 'Klick' }); p.pflege = erzeugePflege(p); werteErgaenzen(p); const d = datum(), t = d.j * 4 + d.s - 6; p.geb = { j: Math.floor(t / 4), s: t % 4 }; const bx = spiel.boxen.find(x => !x.pferd && !x.gesperrt); bx.pferd = p; bx.tot = false; window.__kp = p; aktBox = spiel.boxen.indexOf(bx); ortModus = null; aktenModus = 'steckbrief'; aktenReiter = 'ausbildung'; zeigeStall(); zeigeAkte(); const h = document.getElementById('hauptMenue'); if (h) h.classList.remove('offen'); window.__B = aufzBetriebListe()[2].b; return true; } catch (e) { return String(e); } });
  ok('Testpferd angelegt', k === true, String(k));
  const knopf = await pg.$('[data-ort="aufzucht"]'); ok('Aufzucht-Knopf da', !!knopf);
  if (knopf) {
    await knopf.click(); await pg.waitForTimeout(300);
    const opt = await pg.$$eval('#aufzSt option', os => os.map(o => o.value)); ok('Auswahl enthält Betriebe und Stufen', opt.filter(v => /^b:/.test(v)).length === 15 && opt.includes('1') && opt.includes('3'), JSON.stringify(opt.slice(0, 3)));
    const wert = await pg.evaluate(() => 'b:' + window.__B.id); await pg.selectOption('#aufzSt', wert); await pg.waitForTimeout(100);
    await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(500);
    const e = await pg.evaluate(() => { const x = spiel.extern.find(q => q.pferd === window.__kp); return x ? [x.betrieb === window.__B.id, x.tagPreis === window.__B.p, x.aufz === window.__B.st] : null; });
    ok('Klick auf den 3. Betrieb schickt das Pferd dorthin', e && e.every(Boolean), JSON.stringify(e));
  }
  ok('keine Seitenfehler', errs.length === 0, errs.join(' | '));
  console.log(out.join('\n')); await b.close(); process.exit(out.some(x => x[0] === '✗') ? 1 : 0);
})();
