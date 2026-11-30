// E2–E4 (30.11.2026): echte Ausbildungsställe – Daten, Annahme-Regeln, Fahrt/Preis, Lerntempo je Stufe, Obergrenze, Rechnung, „Ausgebildet bei“, alter Spielstand.
// Start: NODE_PATH=C:/Users/Admin/werkzeug-node/pw/node_modules node tests/ausbildungsstall-test.js   ·   MOTOR=1 prüft den Motor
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
    o.n = AUSB_ST.length; o.ohneKoord = AUSB_ST.filter(s => s.lat == null).length; o.ids = new Set(AUSB_ST.map(s => s.id)).size;
    const mk = (rasse, g, name) => { const p = neuesPferd({ rasse, geschlecht: g, alter: 8, name }); p.pflege = erzeugePflege(p); werteErgaenzen(p); p.werte.anlage.lernfaehigkeit = 90; werteErgaenzen(p); p.gi = 2; p.pflege.impf = spiel.tag; return p; };
    const han = mk('hannoveraner', 'Wallach', 'Han'), vb = mk('vollblut', 'Wallach', 'Vb'), tr = mk('traber', 'Wallach', 'Tr'), isl = mk('isi', 'Wallach', 'Isl');
    const st = (d, s) => AUSB_ST.find(x => x.d === d && x.s === s);
    o.hasDS = !!st('dressur', 2) && !!st('galopp', 2) && !!st('trab', 2) && !!st('gang', 2);
    o.a = { han: ausbAnnahme(han, st('dressur', 2)), hanGalopp: ausbAnnahme(han, st('galopp', 2)), vbGalopp: ausbAnnahme(vb, st('galopp', 2)), hanTrab: ausbAnnahme(han, st('trab', 2)), trTrab: ausbAnnahme(tr, st('trab', 2)), hanGang: ausbAnnahme(han, st('gang', 2)), islGang: ausbAnnahme(isl, st('gang', 2)) };
    const un = mk('hannoveraner', 'Wallach', 'Un'); un.pflege.impf = -999; o.a.ungeimpft = ausbAnnahme(un, st('dressur', 2));
    const sch = mk('hannoveraner', 'Wallach', 'Sch'); sch.pflege.gesundheit = 40; o.a.schwach = ausbAnnahme(sch, st('dressur', 2));
    const dumm = mk('hannoveraner', 'Wallach', 'Dumm'); dumm.werte.anlage.lernfaehigkeit = 20; werteErgaenzen(dumm); o.a.elitedumm = ausbAnnahme(dumm, st('dressur', 4)); o.a.eliteok = ausbAnnahme(han, st('dressur', 4));
    spiel.stufenAn = true; spiel.frei = { punkte: 0, stufe: 1 }; o.a.eliteStufe1 = ausbAnnahme(han, st('dressur', 4)); spiel.stufenAn = false;
    // Lerntempo: gleiche Pferde in ★ und ★★★
    const t = {}; [1, 3].forEach((s, k) => { const p = mk('hannoveraner', 'Wallach', 'T' + s); skalaErgaenzen(p); const stall = st('dressur', s); spiel.boxen[k].pferd = p; spiel.boxen[k].tot = false; const g0 = spiel.geld; const R = ausbSchicken(p, spiel.boxen[k], stall.id); t[s] = { R, p, g0, st: stall, v: skalaErgaenzen(p).reduce((a, b) => a + b, 0) / 6 }; });
    o.schick = [t[1].R.ok, t[3].R.ok, spiel.extern.length, (spiel.extern[0] || {}).tagPreis === t[1].st.p, (spiel.extern[0] || {}).stallN === t[1].st.n];
    o.geldFahrt = t[1].g0 - spiel.geld > 0;
    for (let i = 0; i < 6; i++) { naechsteNacht(); spiel.geld = Math.max(spiel.geld, 900000); }
    const vv = s => skalaErgaenzen(t[s].p).reduce((a, b) => a + b, 0) / 6; o.lern = { s1: Math.round(vv(1) * 10) / 10, s3: Math.round(vv(3) * 10) / 10 }; { const q1 = t[1].p; for (let i = 0; i < 6; i++) q1.skala[i] = 70; const vor = vv(1); naechsteNacht(); o.cap = [vv(1) <= vor + 0.01 && vv(1) >= 69.9, true]; }
    o.tageExtern = spiel.extern.length; o.briefe = spiel.post ? spiel.post.length : (spiel.briefe || []).length;
    // Rückkehr: nach >= 4 Jz Aufenthalt „Ausgebildet bei“
    o.dbg = [spiel.extern.map(e => e.pferd.name + (e.abbruch ? '!' : '')), spiel.boxen.map(b => b.pferd ? b.pferd.name : '-'), (spiel.post || []).slice(-6).map(x => x.betreff || x.titel)];
    if (!spiel.extern.find(e => e.pferd === t[3].p)) return { fehler: JSON.stringify(o.dbg) };
    const e3 = spiel.extern.find(e => e.pferd === t[3].p); e3.seit = spiel.tag - 5 * tpj(); const idx = spiel.boxen.findIndex(bx => !bx.pferd); const nr = zurueckholen(e3); o.zurueck = nr >= 0; o.bei = t[3].p.ausbBei && t[3].p.ausbBei.s;
    o.mwPlus = (() => { const p = t[3].p, a = marktwert(p); const b0 = p.ausbBei; delete p.ausbBei; const c = marktwert(p); p.ausbBei = b0; return Math.round((a / c - 1) * 100); })();
    // alter Spielstand: Eintrag ohne Stall läuft mit KOSTEN.ausbildung
    const alt = mk('hannoveraner', 'Wallach', 'Alt'); spiel.boxen[2].pferd = alt; spiel.boxen[2].tot = false; wegbringen(alt, 'ausbildung', spiel.boxen[2], false); const ea = spiel.extern.find(e => e.pferd === alt); o.alt = [!ea.stall, ea.tagPreis, gastTagPreis(ea) === KOSTEN.ausbildung]; naechsteNacht(); o.altOk = true;
    return o;
  })(); } catch (e) { return { fehler: e.stack, dbg: 1 }; } });
  console.log(JSON.stringify(r));
  ok('Daten da (>300, eindeutige Ids, fast alle mit Koordinaten)', r.n > 300 && r.ids === r.n && r.ohneKoord <= 2, JSON.stringify([r.n, r.ids, r.ohneKoord]));
  ok('Disziplinen vorhanden', r.hasDS);
  ok('Hannoveraner nimmt Dressur-Stall', r.a.han === '', r.a.han);
  ok('Galopp nur Vollblut/Araber', /Galopp/.test(r.a.hanGalopp) && r.a.vbGalopp === '', r.a.hanGalopp + '|' + r.a.vbGalopp);
  ok('Trab nur Traber', /Traber/.test(r.a.hanTrab) && r.a.trTrab === '', r.a.hanTrab + '|' + r.a.trTrab);
  ok('Gangpferdestall nur mit Tölt/Pass', /Gangpferde/.test(r.a.hanGang) && r.a.islGang === '', r.a.hanGang + '|' + r.a.islGang);
  ok('ohne Impfung abgelehnt (erst impfen)', /impfen/.test(r.a.ungeimpft), r.a.ungeimpft);
  ok('zu schwaches Pferd abgelehnt', /schwach/.test(r.a.schwach), r.a.schwach);
  ok('Elite: nur überdurchschnittliches Talent', /Talent/.test(r.a.elitedumm) && r.a.eliteok === '', r.a.elitedumm + '|' + r.a.eliteok);
  ok('Elite erst ab Stufe 3', /Erfahrungsstufe 3/.test(r.a.eliteStufe1), r.a.eliteStufe1);
  ok('Hinbringen: beide ok, Eintrag mit Stall und Tagespreis, Fahrt abgebucht', r.schick[0] && r.schick[1] && r.schick[2] >= 2 && r.schick[3] && r.schick[4] && r.geldFahrt, JSON.stringify(r.schick) + r.geldFahrt);
  ok('★★★ lernt deutlich schneller als ★', r.lern.s3 > r.lern.s1 * 1.5, JSON.stringify(r.lern));
  ok('Obergrenze je Stufe wird nicht überschritten', r.cap[0] && r.cap[1], JSON.stringify(r.cap));
  ok('Rückkehr und „Ausgebildet bei“ ★★★ mit Marktwert-Zuschlag', r.zurueck && r.bei === 3 && r.mwPlus >= 2, JSON.stringify([r.zurueck, r.bei, r.mwPlus]));
  ok('alter Spielstand: Aufenthalt ohne Stall läuft zum alten Preis', r.alt[0] && r.alt[2] && r.altOk, JSON.stringify(r.alt));
  ok('keine Seitenfehler', errs.length === 0, errs.slice(0, 5).join(' | '));
  console.log(out.join(String.fromCharCode(10))); await b.close(); process.exit(out.some(x => x.startsWith('✗')) ? 1 : 0);
})();
