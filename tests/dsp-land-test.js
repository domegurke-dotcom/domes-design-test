// Deutsches Sportpferd je Bundesland (23.12.2026): Staatsprämie, Verbandsprämie, Gebühren
// Start: node tests/dsp-land-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  let rot = 0; const ok = (n, c, x) => { if (!c) rot++; console.log((c ? '✓ ' : '✗ ') + n + (c || x === undefined ? '' : ' – ' + JSON.stringify(x))); };
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const r = await pg.evaluate(() => {
    document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.admin = false; spiel.stufenAn = false; spiel.geld = 300000;
    const mk = (n, alter, g, rasse) => { const p = neuesPferd({ rasse: rasse || 'sportpferd', geschlecht: g || 'Stute', alter, name: n }); p.anteile = { [p.rasse]: 100 }; p.pflege = p.pflege || erzeugePflege(p); p.werte = p.werte || erzeugeWerte(p); p.papiere = true; return p; };
    const land = bl => { spiel.hof.bundesland = bl; }, eh = (p, k) => { const x = zbEhren(p).find(y => y.k === k); return x ? !!x.ok : null; }, o = {};
    const stute = (alter, note, slp, kinder) => { const p = mk('Fee', alter); p.zb = { i: 0, gesamt: note, tag: spiel.tag, ...(slp ? { slp } : {}) }; p.kinder = Array.from({ length: kinder || 0 }, (_, i) => mk('F' + i, 1)); return p; };
    const F = (bl, a, k) => { land(bl); return eh(stute(...a), k || 'staats'); };
    o.sn = [F('14', [4, 8, 7]), F('14', [4, 7.9, 9]), F('14', [7, 8.2, 8]), F('16', [4, 8, 7])];
    o.bb = [F('12', [4, 7.5, 7.5]), F('12', [4, 7.5, 7]), F('12', [4, 7.5, 7], 'praemie'), F('12', [4, 7.4, 7], 'praemie'), F('15', [4, 7.8, 7.2]), F('11', [4, 7.8, 7.2])];
    o.rps = [F('07', [4, 7.5, 7, 1]), F('07', [4, 7.5, 7, 0]), F('07', [6, 7.6, 7.5, 1]), F('10', [4, 7.5, 7, 1]), F('07', [4, 7, 0, 0], 'praemie')];
    o.by = [F('09', [4, 7.6, 7, 1]), F('09', [4, 7.5, 7, 1]), F('09', [11, 7.8, 8, 2]), F('09', [4, 7.8, 8, 0]), F('09', [4, 8, 8, 1], 'praemie')];
    o.bw = [F('08', [4, 7.5, 7, 0]), F('08', [6, 7.6, 7, 0]), F('08', [6, 7.6, 7, 1]), F('08', [9, 7.6, 7, 1]), F('08', [9, 7.6, 7, 2])];
    o.ohne = [F('05', [4, 8.5, 9, 3]), F('05', [4, 7, 0, 0], 'praemie')];
    o.geb = ['09', '08', '07', '14', '12', '05'].map(bl => { land(bl); const p = mk('A', 3), q = mk('B', 6); return [zbKosten('schau', p), zbKosten('schau', q), zbKosten('hof', p), zbJahrGeb(p), mgBeitrag('dsp'), mgAuf('dsp'), dhGeb(mk('H', 3, 'Hengst')).koer]; });
    const w = mk('W', 3, 'Stute', 'westfale'); o.andere = [zbKosten('schau', w) / mgF(w), zbKosten('hof', w) / mgF(w), zbJahrGeb(w), mgBeitrag('west'), mgAuf('west')];
    land(undefined); o.alt = [zbKosten('schau', mk('A', 3)), mgBeitrag('dsp'), zbEhren(stute(4, 8, 8)).some(x => x.k === 'staats')];
    /* Ablauf: Eintragung, Prüfung, Hinweis im Brief, Antrag mit Klick */
    land('08'); const p = stute(3, 7.8, 0, 0); p.zb.noten = { gesamt: 7.8, typ: 7.8 }; zbSlp(p, 'feld', 'profi', 'Test', () => .5, { N: { trab: 8 }, gesamt: 8, abzug: 0 });
    o.auto = !!p.zb.staats; const br = spiel.post.find(x => /Stutenleistungsprüfung: Fee/.test(x.betreff || x.titel || '')); o.brief = br ? /Staatsprämie/.test(JSON.stringify(br)) : null;
    const g0 = spiel.geld; spiel.boxen[0].pferd = p; o.ok = eh(p, 'staats'); window.__p = p; window.__g = g0;
    const x6 = stute(3, 7, 0); x6.zb.noten = { gesamt: 7 }; zbSlp(x6, 'feld', 'profi', 'Test', () => .5, { N: { trab: 5 }, gesamt: 5.5, abzug: 0 }); const b6 = spiel.post.find(x => /Stutenleistungsprüfung: Fee/.test(x.betreff || x.titel || '')); o.nicht6 = /nicht bestanden/.test(JSON.stringify(b6));
    zuchtverbandDialog(p); return o; });
  ok('Sachsen/Thüringen: ab 8,0, bis 6 Jahre', JSON.stringify(r.sn) === '[true,false,false,true]', r.sn);
  ok('Brandenburg/Sachsen-Anhalt/Berlin: Schnitt 7,5, sonst Verbandsprämie', JSON.stringify(r.bb) === '[true,false,true,false,true,true]', r.bb);
  ok('Rheinland-Pfalz/Saarland: Fohlen, Eintragung mit 3–4 Jahren', JSON.stringify(r.rps) === '[true,false,false,true,true]', r.rps);
  ok('Bayern: beste 20 %, Fohlen, bis 10 Jahre, keine Verbandsprämie', JSON.stringify(r.by) === '[true,false,false,false,null]', r.by);
  ok('Baden-Württemberg: Fohlenzahl nach Alter', JSON.stringify(r.bw) === '[true,false,true,false,true]', r.bw);
  ok('Land ohne DSP-Verband: nur Verbandsprämie', JSON.stringify(r.ohne) === '[null,true]', r.ohne);
  ok('Gebühren je Verband', JSON.stringify(r.geb) === JSON.stringify([[40, 40, 200, 40, 100, 100, 200], [40, 40, 140, 30, 101, 100, 300], [40, 50, 70, 20, 80, 55, 300], [25, 50, 155, 33, 50, 50, 300], [30, 40, 80, 30, 35, 50, 300], [40, 50, 70, 20, 80, 55, 300]]), r.geb);
  ok('andere Rassen unverändert', JSON.stringify(r.andere) === '[60,260,40,130,50]', r.andere);
  ok('alter Spielstand ohne Bundesland läuft', r.alt[0] === 60 && r.alt[1] === 100 && r.alt[2] === false, r.alt);
  ok('Prüfung vergibt den Titel nicht mehr von selbst, Brief weist darauf hin', !r.auto && r.brief === true && r.ok === true, r);
  ok('Leistungsprüfung bestanden erst ab 6,0', r.nicht6 === true, r.nicht6);
  const kn = await pg.$('[data-zbehre="staats"]'); ok('Knopf „Beantragen“ im Fenster', !!kn);
  if (kn) { if (process.env.BILD) { await kn.scrollIntoViewIfNeeded(); await pg.screenshot({ path: process.env.BILD }); } await kn.click(); await pg.waitForTimeout(300);
    const z = await pg.evaluate(() => ({ st: !!__p.zb.staats, geld: spiel.geld - __g, titel: (zuchtbuchVon(__p) || {}).titel })); ok('Antrag: Titel und Prämiengeld (270 − 50 €)', z.st && z.geld === 220 && /Staatsprämienstute/.test(z.titel), z); }
  ok('keine Seitenfehler', !errs.length, errs); await b.close(); console.log(rot ? rot + ' rot' : 'alles grün'); process.exit(rot ? 1 : 0);
})();
