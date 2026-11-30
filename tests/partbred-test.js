// Partbred-AT (29.11.2026): Österreichischer Partbred-Araber (ÖAZV) als Kreuzungsrasse – Zuordnung der Fohlen (mind. 25 % Araberblut), Zuchtbuch, Körung/HLP, Zeichnung, Pferdebuch, Enzyklopädie.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/partbred-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/version.json/.test(m.text())) errs.push(m.text()); });
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x || '')));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const r = await pg.evaluate(() => {
    document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false;
    const o = {}, mk = (rasse, g, farbe) => { const p = neuesPferd({ rasse, geschlecht: g, alter: 8, name: rasse + g, farbe, rein: true }); p.pflege = erzeugePflege(p); werteErgaenzen(p); return p; };
    o.rasse = !!rasseById('partbred') && rasseName('partbred');
    o.zu = [rasseZuordnen({ partbred: 100 }), rasseZuordnen({ partbred: 50, hannoveraner: 50 }), rasseZuordnen({ partbred: 50, araber: 50 }), rasseZuordnen({ partbred: 25, hannoveraner: 75 }), rasseZuordnen({ partbred: 50, haflinger: 50 }), rasseZuordnen({ hannoveraner: 50, araber: 50 }), rasseZuordnen({ partbred: 50, quarter: 50 })];
    const e = mk('partbred', 'Stute'); o.sm = e.zielStockmass || smVon(e); o.zb = !!VERBAND.partbred && VERBAND.partbred.v; o.stufen = VERBAND.partbred.stufen.map(s => s.n).join('/');
    o.koer = HENGST.partbred && [HENGST.partbred.note, HENGST.partbred.lp.note, HENGST.partbred.lp.ab].join(',');
    o.markt = []; for (let i = 0; i < 200; i++) { const p = neuesPferd({ rasse: 'partbred', geschlecht: 'Stute', alter: 5, name: 'M' + i, plaetze: Array(8).fill('partbred') }); o.markt.push(p.farbe); }
    o.farbVielfalt = new Set(o.markt).size;
    o.sms = []; for (let i = 0; i < 100; i++) { const p = neuesPferd({ rasse: 'partbred', geschlecht: 'Stute', alter: 8, name: 'S' + i }); o.sms.push(p.zielStockmass || p.stockmass || 0); }
    o.smMin = Math.min(...o.sms); o.smMax = Math.max(...o.sms);
    try { const svg = zeichnePferd(e.rasse, fb(e), {}); o.svg = svg && svg.svg ? svg.svg.length : 0; } catch (x) { o.svg = 'Fehler ' + x.message; }
    o.preis = RASSE_PREIS.partbred; o.mw = Math.round(marktwert(e));
    spiel.boxen[0].pferd = e; spiel.boxen[0].tot = false; aktBox = 0; spiel.aktBox = 0; aktenModus = 'steckbrief'; aktenReiter = 'merkmale'; zeigeSchirm(null); zeigeStall(); zeigeAkte();
    o.buch = /Partbred-Araber/.test(document.getElementById('info').textContent);
    o.enz = typeof zrRasseZusatz === 'function' ? /25 %/.test(zrRasseZusatz('partbred') || '') : 'keine Fkt';
    return o;
  });
  console.log(JSON.stringify({ ...r, markt: undefined, sms: undefined }));
  ok('Rasse vorhanden', r.rasse === 'Österreichischer Partbred-Araber', r.rasse);
  ok('Zuordnung (rein, ×Hann, ×ox, 25 %=12,5 ox→kein Pb, Hann×ox kein Pb, ×Quarter)', r.zu[0] === 'partbred' && r.zu[1] === 'partbred' && r.zu[2] === 'partbred' && r.zu[3] !== 'partbred' && r.zu[5] !== 'partbred' && r.zu[6] === 'partbred', r.zu.join(','));
  ok('Zuchtbuch ÖAZV mit Stutbuch I/II/Vorbuch', /ÖAZV/.test(r.zb) && r.stufen === 'Stutbuch I/Stutbuch II/Vorbuch', r.zb + ' ' + r.stufen);
  ok('Körung 7,0, HLP 6,5 ab 4 Jahren', r.koer === '7,6.5,16', r.koer);
  ok('mehrere Farben am Markt', r.farbVielfalt >= 4, r.farbVielfalt);
  ok('Stockmaß etwa 154–165 cm', r.smMin >= 148 && r.smMax <= 171, r.smMin + '–' + r.smMax);
  ok('Zeichnung', typeof r.svg === 'number' && r.svg > 1000, r.svg);
  ok('Marktwert', r.mw > 1000, r.mw);
  ok('Pferdebuch nennt die Rasse', r.buch);
  ok('Enzyklopädie-Zuchtregel', r.enz === true, r.enz);
  ok('keine Seitenfehler', errs.length === 0, errs.slice(0, 5).join(' | '));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'FEHLER' : 'alles ok'); await b.close();
})();
