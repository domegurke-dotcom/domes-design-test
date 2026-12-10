// 30.11.2026 (Dome): Ausbildungsstall mahnt statt sofort abzubrechen; Zahnkontrolle unter den Extras; Info-Knöpfe. MOTOR=1 prüft den Motor.
const { chromium } = require('playwright'); const path = require('path');
const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
const R = [], ok = (n, v, d) => R.push((v ? '✓ ' : '✗ ') + n + (v || d == null ? '' : ' – ' + d));
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file:///' + datei.split(String.fromCharCode(92)).join('/')); await pg.waitForTimeout(800);
  await pg.click('#smNeu'); await pg.fill('#chName', 'T'); await pg.click('#chLos'); await pg.waitForTimeout(300); await pg.click('#dlgKnoepfe button');
  await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'H'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(500);
  await pg.evaluate(() => { document.getElementById('dlg').hidden = true; speicherSperre = true; spiel.stufenAn = false; spiel.tippsAus = true; spiel.admin = false; spiel.geld = 20000; spiel.post = [];
    const p = neuesPferd({ rein: true, rasse: 'hannoveraner', geschlecht: 'Wallach', alter: 6, name: 'Bruno' }); p.pflege = erzeugePflege(p); p.pflege.gesundheit = 100; impfGeben(p); spiel.boxen[0].pferd = p; spiel.boxen[0].tot = false; });
  const id = await pg.evaluate(() => { const p = spiel.boxen[0].pferd; const L = ausbListe(p, {}).filter(x => !x.grund); return L.length ? L[0].st.id : null; });
  ok('Es gibt einen Stall, der Bruno nimmt', !!id);
  const sch = await pg.evaluate((i) => { const R = ausbSchicken(spiel.boxen[0].pferd, spiel.boxen[0], i); return R.ok; }, id);
  ok('Bruno ist im Ausbildungsstall', sch);
  // Zahnkontrolle: Zähne überfällig machen, Stall-Tag laufen lassen → Extra „Zahnkontrolle“
  const extras = await pg.evaluate(() => { const e = spiel.extern.find(x => x.ort === 'ausbildung'); const p = e.pferd; p.pflege.zahn = spiel.tag - 4 * tpj() * 3; p.zahnRest = 1; e.extra = []; ausbExtras(p, e, e.stall || ausbStallVon((e.stallId)) || AUSB_ST[0]); return (e.extra || []).map(x => x.text); });
  ok('Zähne überfällig → „Zahnkontrolle (Tierarzt)“ als Extra auf der Rechnung', extras.some(t => /Zahnkontrolle/.test(t)), JSON.stringify(extras));
  // Rechnung stellen, nicht bezahlen, Fälligkeit erreichen → Mahnung, Pferd bleibt
  await pg.evaluate(() => { const e = spiel.extern.find(x => x.ort === 'ausbildung'); e.offen = 350; e.tagPreis = e.tagPreis || 100; e.extra = []; externJahreszeit(); });
  const r0 = await pg.evaluate(() => (spiel.rechnungen || []).filter(r => r.art === 'ausbildung').map(r => ({ stufe: r.stufe, betrag: r.betrag })));
  ok('Rechnung des Ausbildungsstalls liegt offen', r0.length === 1 && r0[0].stufe === 0, JSON.stringify(r0));
  ok('Rechnungsbrief nennt die Mahnung (nicht den Abbruch)', await pg.evaluate(() => /Mahnung mit Mahngebühr/.test((spiel.post[0] || {}).text || '') && !/Aufenthalt abbrechen/.test((spiel.post[0] || {}).text || '')));
  await pg.evaluate(() => { const r = spiel.rechnungen.find(x => x.art === 'ausbildung'); spiel.tag = r.faellig; rechnungenTag(); });
  const nach = await pg.evaluate(() => ({ stufe: (spiel.rechnungen || []).filter(r => r.art === 'ausbildung').map(r => r.stufe), imStall: spiel.extern.some(e => e.ort === 'ausbildung' && !e.abbruch), boxLeer: !spiel.boxen[0].pferd, mahn: spiel.post.some(b => /^Mahnung/.test(b.betreff)) }));
  ok('Nach Fälligkeit: Mahnung (Stufe 1)', nach.stufe.length === 1 && nach.stufe[0] === 1 && nach.mahn, JSON.stringify(nach));
  ok('Pferd bleibt im Stall (kein Abbruch)', nach.imStall && nach.boxLeer, JSON.stringify(nach));
  ok('Konto im Minus: Pferd bleibt trotzdem im Ausbildungsstall', await pg.evaluate(() => { const g = spiel.geld; spiel.geld = -500; kontoMinus(); spiel.geld = g; return (spiel.extern || []).some(e => e.ort === 'ausbildung' && !e.abbruch); }));
  const g0 = await pg.evaluate(() => spiel.geld);
  await pg.evaluate(() => { const r = spiel.rechnungen.find(x => x.art === 'ausbildung'); spiel.tag = r.faellig; rechnungenTag(); });
  ok('Mahnung unbezahlt: Abbuchung mit Versäumnisgebühr, Rechnung geschlossen', await pg.evaluate((g) => spiel.geld < g && !(spiel.rechnungen || []).some(r => r.art === 'ausbildung') && spiel.post.some(b => b.betreff === 'Abbuchung'), g0));
  // Info-Knöpfe im Dialog
  await pg.evaluate(() => { const p = neuesPferd({ rein: true, rasse: 'hannoveraner', geschlecht: 'Wallach', alter: 6, name: 'Carlo' }); p.pflege = erzeugePflege(p); ausbStallDialog([{ p, box: spiel.boxen[1] }], () => { }); }); await pg.waitForTimeout(250);
  ok('Dialog hat den Info-Knopf zu den Sternen', await pg.evaluate(() => !!document.querySelector('#dlgInhalt [data-begriff="ausbSterne"]')));
  ok('Wissenskarte „Ausbildungsställe“ vorhanden', await pg.evaluate(() => document.documentElement.innerHTML.includes('🎓 Ausbildungsställe')));
  ok('keine Seitenfehler', errs.length === 0, errs.join(';'));
  R.forEach(l => console.log(l)); await b.close(); process.exit(R.some(l => l[0] === '✗') ? 1 : 0); })();
