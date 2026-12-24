// BWH1–BWH3 (23.12.2026): FN-Leistungspunkte 0/4/8/10 je Zuchtjahr, Hengstbuch II und Rückkehr, Aufschub mit Attest, Kurz- und Wertungsprüfung, keine Deckzahlgrenze, FN-Leistungsstutbuch.
// Start: NODE_PATH=... node tests/fn-leistungspunkte-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/ERR_FILE|net::|Fetch API/.test(m.text())) errs.push(m.text()); });
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + (x === undefined ? '' : JSON.stringify(x))));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const r = await pg.evaluate(() => { document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; spiel.geld = 1e6; zsOhneMg = true; const o = {};
    /* Frühling Tag 1 in Jahr 12 */ const T = tpj(); let t0 = spiel.tag; while (!(datum(t0).j >= 12 && datum(t0).s === 0 && datum(t0).t === 1)) t0++; spiel.tag = t0; spiel.turniere = [];
    const IMPF = p => { p.pflege.impf = spiel.tag + 20; p.gi = 2; }; const H = (rasse, jahre, hb) => { const p = neuesPferd({ rasse, geschlecht: 'Hengst', alter: jahre, name: rasse + jahre, rein: true }); p.pflege = erzeugePflege(p); werteErgaenzen(p); p.geb = { s: 0, j: datum().j - jahre }; p.hb = { s: 'vorl', gesamt: 7.6, tag: spiel.tag, ...hb }; IMPF(p); spiel.boxen[0].pferd = p; spiel.boxen[0].tot = false; return p; };
    const lauf = p => { const n0 = spiel.briefe ? spiel.briefe.length : 0; hengstFristTag(); return [p.hb.s, p.hb.buch || '', (hengstZulassung(p) || {}).n, (hengstZulassung(p) || {}).max]; };
    o.j3 = lauf(H('trakehner', 3)); o.j4 = lauf(H('trakehner', 4)); o.j4k = lauf(H('hannoveraner', 4, { kurz: { ok: true, n: 7.4 } })); o.j5 = lauf(H('westfale', 5, { kurz: { ok: true, n: 7.4 } })); o.j5w = lauf(H('westfale', 5, { kurz: { ok: true }, wert: [{ ok: true, tag: spiel.tag - 20 }] }));
    o.j6 = lauf(H('oldenburger', 6, { kurz: { ok: true }, wert: [{ ok: true, tag: 1 }, { ok: true, tag: 40 }] }));
    { const p = H('sportpferd', 5, { kurz: { ok: true } }); p.befundAlt = [{ art: 'lahmheit', grad: 3, bis: spiel.tag - 10 }]; o.att = lauf(p).concat(!!p.hb.aufschub); p.geb.j--; p.hb.zj = 0; o.att2 = lauf(p); p.hb.wert = [{ ok: true, tag: 1 }, { ok: true, tag: 40 }]; o.rueck = lauf(p); }
    { const p = H('araber', 5); o.ar = hengstZulassung(p).max; const q = H('haflinger', 4); o.haf = hengstZulassung(q).max; o.txtAr = hengstText(p); o.txtHaf = hengstText(q); }
    /* Termine: Sommer Wertungsprüfung, Herbst Kurzprüfung */
    const term = s => { spiel.turniere = []; const st = t0 + s * T; hengstTermineErzeugen({ j: datum(st).j, s }, zufall('x' + s), st, () => 'Verden', [3, 4, 5].map(x => st + x)); return spiel.turniere.map(t => t.name + '|' + (t.pruef[0].kurz ? 'k' : t.pruef[0].wert ? 'w' : t.pruef[0].fizo ? 'f' : '')); };
    o.so = term(1); const p4 = H('trakehner', 4); p4.impf = p4.impf || {}; window.geimpft = () => true; const wT = spiel.turniere.find(t => t.pruef[0].wert); const G = geimpft;
    o.spW = [hengstSperre(p4, wT, wT.pruef[0]), hengstSperre(H('trakehner', 3), wT, wT.pruef[0]), hengstSperre(H('haflinger', 4), wT, wT.pruef[0])]; o.kost = [hengstKosten('hlp', p4, wT.pruef[0]), hengstKosten('hlp', p4, { kurz: true }), hengstKosten('hlp', p4, {})];
    o.he = term(2); const kT = spiel.turniere.find(t => t.pruef[0].kurz); o.spK = [hengstSperre(H('trakehner', 3), kT, kT.pruef[0]), hengstSperre(H('trakehner', 4), kT, kT.pruef[0]), hengstSperre(H('trakehner', 3, { kurz: { ok: false } }), kT, kT.pruef[0])];
    { const p = H('trakehner', 3); zbTerminErgebnis(p, spiel.boxen[0], kT, kT.pruef[0], Math.random); o.erg = !!(p.hb.kurz && p.hb.kurz.n) && p.hb.s; const ww = spiel.turniere[0]; zbTerminErgebnis(p, spiel.boxen[0], { name: 'W', nennung: [] }, { zb: 'hlp', wert: true }, Math.random); o.ergW = p.hb.wert.length; }
    { const p = H('trakehner', 6); p.hb.lpN = 2; const x = spiel.turniere.find(t => !t.pruef[0].kurz && t.art === 'hlp'); o.sp50 = hengstSperre(p, x, x.pruef[0]); let q = p; for (let n = 0; n < 80; n++) { q = H('trakehner', 6); { const Z = gHerde(GESTUET_RASSE.trakehner).hengste.concat(gHerde('marbach').hengste); const h = Z[n % Z.length]; if (FN_LP.includes(h.rasse)) q = h; } q.hb = { s: 'end', buch: 'II', fnII: true, gesamt: 7.6 }; hengstLeistung(q, 'Test', () => 0.99); if (!q.hb.fnII) break; } o.hoch = [q.hb.s, q.hb.buch || '', (hengstZulassung(q) || {}).n]; }
    /* Stute: Leistungsstutbuch */
    { const m = neuesPferd({ rasse: 'trakehner', geschlecht: 'Stute', alter: 12, name: 'Lea', rein: true }); m.pflege = erzeugePflege(m); werteErgaenzen(m); m.zb = { i: 0, gesamt: 7.4, slp: 7.6 }; spiel.boxen[1] ? spiel.boxen[1].pferd = m : 0; const Y = datum().j; const e = js => { m.kinder = js.map((j, i) => ({ id: 'k' + i, name: 'K' + i, geb: { s: 0, j } })); const x = zbEhren(m).find(q => q.k === 'ls'); return [x.ok, x.b[3][1]]; };
      o.ls = [e([Y - 5, Y - 3]), e([Y - 8, Y - 1]), (m.zb.slp = 6.5, e([Y - 5, Y - 3])), e([Y - 6, Y - 5, Y - 4, Y - 2, Y])]; o.lsD = lsWege(m, m.kinder, {}).soll; m.zb.ls = spiel.tag; o.titel = zuchtbuchVon(m).titel; const hf = neuesPferd({ rasse: 'haflinger', geschlecht: 'Stute', alter: 9, name: 'H', rein: true }); hf.zb = { i: 0, gesamt: 8 }; o.haflS = zbEhren(hf).some(q => q.k === 'ls'); }
    return o; });
  console.log(JSON.stringify(r));
  ok('dreijährig ohne Punkte bleibt vorläufig, ohne Deckgrenze', r.j3[0] === 'vorl' && r.j3[3] == null, r.j3);
  ok('vierjährig ohne Punkte → Hengstbuch II', r.j4[1] === 'II' && r.j4[2] === 'Hengstbuch II', r.j4);
  ok('vierjährig mit Kurzprüfung bleibt vorläufig', r.j4k[0] === 'vorl', r.j4k);
  ok('fünfjährig mit 4 → II, mit 8 → vorläufig', r.j5[1] === 'II' && r.j5w[0] === 'vorl', [r.j5, r.j5w]);
  ok('sechsjährig mit 12 Punkten endgültig Hengstbuch I', r.j6[0] === 'end' && r.j6[2] === 'Hengstbuch I', r.j6);
  ok('Attest: einmal Aufschub, danach Hengstbuch II, mit Punkten zurück', r.att[0] === 'vorl' && r.att[4] === true && r.att2[1] === 'II' && r.rueck[2] === 'Hengstbuch I', [r.att, r.att2, r.rueck]);
  ok('Araber ohne Deckgrenze, Haflinger mit 50', r.ar == null && r.haf === 50 && !/null|undefined/.test(r.txtAr) && /höchstens 50/.test(r.txtHaf), [r.ar, r.haf, r.txtAr]);
  ok('Termine: Sommer Wertungsprüfung, Herbst Kurzprüfung', r.so.some(x => /\|w/.test(x)) && r.he.some(x => /\|k/.test(x)) && !r.he.some(x => /\|w/.test(x)), [r.so, r.he]);
  ok('Zulassung Wertungsprüfung 4–6 Jahre, nur FN-Rassen', r.spW[0] === '' && /4- bis 6/.test(r.spW[1]) && /Warmblut/.test(r.spW[2]), r.spW);
  ok('Zulassung Kurzprüfung: dreijährig im Herbst, einmal', r.spK[0] === '' && /dreijährig/.test(r.spK[1]) && /schon abgelegt/.test(r.spK[2]), r.spK);
  ok('Ergebnisse werden eingetragen', r.erg && r.ergW === 1, [r.erg, r.ergW]);
  ok('50-Tage-Test einmal wiederholbar, hebt aus Hengstbuch II', /zweimal/.test(r.sp50) && r.hoch[2] === 'Hengstbuch I', [r.sp50, r.hoch]);
  ok('Leistungsstutbuch: A ja, zu weit auseinander nein, ohne Weg nein, D ja', r.ls[0][0] && !r.ls[1][0] && !r.ls[2][0] && r.ls[3][0] && r.lsD === 5, r.ls);
  ok('Titel steht im Stutbuch, nicht beim Haflinger', /Leistungsstutbuch/.test(r.titel || '') && !r.haflS, [r.titel, r.haflS]);
  ok('keine Seitenfehler', !errs.length, errs.slice(0, 4));
  console.log(out.join('\n')); console.log(out.some(x => x[0] === '✗') ? 'FEHLER' : 'alles ok'); await b.close();
})();
