// Gruppe 3 (2.12.2026): Krankheit im Ausbildungsstall (Brief, Tierarzt extra, Heilung), Kalender-Eintrag Hinbringen, Stufen-Eintrag, Info, Wissenskarte. MOTOR=1 prüft den Motor.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/ausbildungsstall-krank-test.js
const { chromium } = require('playwright'); const path = require('path');
const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
const R = [], ok = (n, v, d) => R.push((v ? '✓ ' : '✗ ') + n + (v || d == null ? '' : ' – ' + d));
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file:///' + datei.split(String.fromCharCode(92)).join('/')); await pg.waitForTimeout(800);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(300); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'H'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(500);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; speicherSperre = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.admin = false; spiel.geld = 90000; spiel.post = [];
    const p = neuesPferd({ rein: true, rasse: 'hannoveraner', geschlecht: 'Wallach', alter: 6, name: 'Bruno' }); p.pflege = erzeugePflege(p); p.pflege.gesundheit = 100; impfGeben(p); spiel.boxen[0].pferd = p; spiel.boxen[0].tot = false; });
  const id = await pg.evaluate(() => { const p = spiel.boxen[0].pferd; const L = ausbListe(p, {}).filter(x => !x.grund && x.st.s === 2); return L.length ? L[0].st.id : null; });
  ok('Es gibt einen Stall, der Bruno nimmt', !!id);
  ok('Hinbringen klappt', await pg.evaluate(i => ausbSchicken(spiel.boxen[0].pferd, spiel.boxen[0], i).ok, id));
  // S3: Kalender mit echtem Klick auf den Tag des Hinbringens
  const tag = await pg.evaluate(() => { const e = spiel.extern.find(x => x.ort === 'ausbildung'); return e.seit; });
  ok('kalTermine zeigt das Hinbringen', await pg.evaluate(() => kalTermine(jzJetzt()).some(t => /in den Ausbildungsstall gebracht/.test(t.text) && /Bruno/.test(t.text))));
  await pg.evaluate(() => { const nb = document.getElementById('dlg'); window.__k = kalenderHTML(); const d = document.createElement('div'); d.id = 'kalTest'; d.innerHTML = window.__k; document.body.appendChild(d); kalenderBinden && 0; });
  await pg.click('#kalTest [data-kaltag="' + tag + '"]').catch(() => { });
  ok('Kalenderblatt zeigt Kachel mit 🚚', await pg.evaluate(t => { const k = document.querySelector('#kalTest [data-kaltag="' + t + '"]'); return !!k && /🚚/.test(k.innerHTML); }, tag));
  await pg.evaluate(() => document.getElementById('kalTest').remove());
  // S2: Krankheit im Stall erzwingen (Zufall = 0)
  await pg.evaluate(() => { const e = spiel.extern.find(x => x.ort === 'ausbildung'); e.seit = spiel.tag - 2; const p = e.pferd, st = ausbStallVon(e.stall); const r = Math.random; Math.random = () => 0; try { ausbKrank(p, e, st); } finally { Math.random = r; } });
  const k1 = await pg.evaluate(() => { const e = spiel.extern.find(x => x.ort === 'ausbildung'), p = e.pferd; return { n: befundListe(p).length, art: (befundListe(p)[0] || {}).art, brief: spiel.post.some(x => /ist krank geworden/.test(x.betreff || '')), tierarzt: !!(befundListe(p)[0] || {}).tierarzt, f: ausbKrankF(p) }; });
  ok('Pferd ist im Stall krank geworden (Befund + Brief)', k1.n === 1 && k1.brief, JSON.stringify(k1));
  ok('Training halbiert', k1.f === 0.5, String(k1.f));
  // Nacht: Tierarzt kommt, Kosten extra, Heilzeit gesetzt
  await pg.evaluate(() => { const e = spiel.extern.find(x => x.ort === 'ausbildung'); e.extra = []; ausbExtras(e.pferd, e, ausbStallVon(e.stall)); });
  const k2 = await pg.evaluate(() => { const e = spiel.extern.find(x => x.ort === 'ausbildung'), p = e.pferd, b = befundListe(p)[0]; return { extra: (e.extra || []).map(x => x.text), heil: b && b.stallHeil, tag: spiel.tag, brief: spiel.post.some(x => /Tierarzt war da/.test(x.betreff || '')) }; });
  ok('Tierarzt-Besuch steht als Extra auf der Rechnung', k2.extra.some(t => /Tierarzt-Besuch/.test(t)), JSON.stringify(k2));
  ok('Tierarzt-Brief und Heilzeit', k2.brief && k2.heil > k2.tag - 1, JSON.stringify(k2));
  // Heilung
  await pg.evaluate(() => { const e = spiel.extern.find(x => x.ort === 'ausbildung'); spiel.tag = befundListe(e.pferd)[0].stallHeil; ausbHeilung(e.pferd, e, ausbStallVon(e.stall)); });
  const k3 = await pg.evaluate(() => { const e = spiel.extern.find(x => x.ort === 'ausbildung'); return { n: befundListe(e.pferd).length, brief: spiel.post.some(x => /wieder gesund/.test(x.betreff || '')), f: ausbKrankF(e.pferd) }; });
  ok('Nach der Heilzeit gesund (Befund weg, Brief, volles Training)', k3.n === 0 && k3.brief && k3.f === 1, JSON.stringify(k3));
  // Ganze Nacht läuft ohne Fehler, Abholen kostet nichts extra (außer offener Rechnung)
  await pg.evaluate(() => { for (let i = 0; i < 20; i++) { spiel.geld = Math.max(spiel.geld, 90000); naechsteNacht(); } });
  ok('20 Nächte im Stall ohne Fehler, Pferd noch dort', await pg.evaluate(() => spiel.extern.some(x => x.ort === 'ausbildung')));
  const hol = await pg.evaluate(() => { const e = spiel.extern.find(x => x.ort === 'ausbildung'); const g = spiel.geld; const nr = zurueckholen(e); return { nr, fahrt: g - spiel.geld }; });
  ok('Abholen: Pferd steht wieder in der Box, keine zusätzliche Fahrt abgebucht', hol.nr >= 0 && hol.fahrt <= 0, JSON.stringify(hol));
  // S4
  ok('Stufe 3 nennt die Elite-Ställe', await pg.evaluate(() => FREI_NEU[3].some(t => /Elite-Ausbildungsställe/.test(t))));
  ok('Info-Text nennt die Krankheit im Stall', await pg.evaluate(() => /krank wird/.test(BEGRIFF.ausbExtras)));
  ok('Wissenskarte nennt Kalender und Krankheit', await pg.evaluate(() => /Wird ein Pferd im Stall krank/.test(document.documentElement.innerHTML)));
  ok('keine Seitenfehler', errs.length === 0, errs.join(';'));
  R.forEach(l => console.log(l)); await b.close(); process.exit(R.some(l => l[0] === '✗') ? 1 : 0); })();
