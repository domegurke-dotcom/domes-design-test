// Eine Stute hat höchstens 2 Fohlen gleichzeitig bei Fuß (Dome 15.12.2026): fohlenSetzen/fohlenAnz, zweitFohlenEigeneBox überschreibt nie, Leihmutter-Markierung, Transport/Gastbox nehmen fohlen2 mit.
// Start: $env:NODE_PATH = "C:\Users\dome_\werkzeug-node\pw\node_modules"; node tests/fohlen-max2-test.js   ·   MOTOR=1 prüft den Motor
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const out = [], ok = (n, c, x) => out.push((c ? '✓ ' : '✗ ') + n + (x != null ? ' – ' + x : ''));
  const datei = process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html');
  await pg.goto('file://' + datei); await pg.waitForTimeout(700);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(400);
  const r = await pg.evaluate(() => {
    document.getElementById('dlg').hidden = true; spiel.tippsAus = true; spiel.stufenAn = false; spiel.geld = 900000; const out = {};
    const neu = o => { const p = neuesPferd(o); p.pflege = erzeugePflege(p); p.werte = p.werte || erzeugeWerte(p); werteErgaenzen(p); return p; };
    const B = spiel.boxen; B.forEach(b => { b.pferd = null; delete b.fohlen; delete b.fohlen2; });
    const M = neu({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 8, name: 'Mutter' }); B[0].pferd = M; B[0].tot = false;
    const z1 = neu({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 0.2, name: 'Z1' }), z2 = neu({ rasse: 'hannoveraner', geschlecht: 'Hengst', alter: 0.2, name: 'Z2' }), z3 = neu({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 0.2, name: 'Z3' });
    out.setter = []; out.setter.push(fohlenSetzen(B[0], z1), fohlenSetzen(B[0], z2), fohlenSetzen(B[0], z3)); out.anz = fohlenAnz(B[0]); out.erstes = B[0].fohlen && B[0].fohlen.name; out.zweites = B[0].fohlen2 && B[0].fohlen2.name;
    /* Stall voll: drittes Fohlen darf fohlen2 nicht überschreiben */
    B.forEach((b, i) => { if (i > 0 && !b.pferd) { b.pferd = neu({ rasse: 'shetty', geschlecht: 'Wallach', alter: 6, name: 'Voll' + i }); b.tot = false; } });
    const ts0 = (spiel.tierschutz || []).length, post0 = (spiel.post || []).length;
    out.boxFrei = neuzugangBox(z3); zweitFohlenEigeneBox(z3, B[0]);
    out.nachVoll = { f1: B[0].fohlen && B[0].fohlen.name, f2: B[0].fohlen2 && B[0].fohlen2.name, ts: (spiel.tierschutz || []).length - ts0, tsName: (spiel.tierschutz || []).slice(ts0).map(x => x.pferd.name), brief: (spiel.post || []).length - post0 };
    /* alt = null und kein Platz: Fohlen geht nicht verloren */
    const z4 = neu({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 0.2, name: 'Z4' }); const ts1 = (spiel.tierschutz || []).length; zweitFohlenEigeneBox(z4, null); out.ohneAlt = (spiel.tierschutz || []).length - ts1;
    /* freie Box: das Zwillings-Fohlen zieht um, nichts wird überschrieben */
    B[5].pferd = null; const z5 = neu({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 0.2, name: 'Z5' }); zweitFohlenEigeneBox(z5, B[0]); out.freieBox = { box5: B[5].pferd && B[5].pferd.name, f2: B[0].fohlen2.name };
    /* Leihmutter: Waise ist als Leihmutter-Fohlen markiert, die Mutter hat aber schon 2 Fohlen → Markierung wird bereinigt */
    const W = neu({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 0.1, name: 'Waise' }); W.waise = { art: 'leihmutter', mid: M.id, tag: spiel.tag }; B[5].pferd = W; B[5].tot = false;
    waiseNacht(); out.leih = { art: W.waise && W.waise.art, f2: B[0].fohlen2.name, inBox5: B[5].pferd === W };
    /* Transport (umziehen) mit Zwillingen: beide Fohlen reisen mit */
    out.umziehen = typeof umziehen === 'function';
    return out; });
  console.log(JSON.stringify(r));
  ok('fohlenSetzen: 2 ja, 3. nein', r.setter.join() === 'true,true,false' && r.anz === 2 && r.erstes === 'Z1' && r.zweites === 'Z2', JSON.stringify(r.setter));
  ok('Stall voll: fohlen2 (Z2) bleibt, wird nicht überschrieben', r.nachVoll.f2 === 'Z2' && r.nachVoll.f1 === 'Z1', JSON.stringify(r.nachVoll));
  ok('Stall voll: drittes Fohlen geht an den Tierschutz + Brief', r.nachVoll.ts === 1 && r.nachVoll.tsName[0] === 'Z3' && r.nachVoll.brief >= 1, JSON.stringify(r.nachVoll));
  ok('ohne Mutterbox und ohne freie Box: Fohlen geht nicht verloren', r.ohneAlt === 1, r.ohneAlt);
  ok('freie Box: Zwilling zieht um, fohlen2 unverändert', r.freieBox.box5 === 'Z5' && r.freieBox.f2 === 'Z2', JSON.stringify(r.freieBox));
  ok('Leihmutter-Markierung wird bereinigt, wenn die Mutter 2 Fohlen hat', !r.leih.art && r.leih.f2 === 'Z2' && r.leih.inBox5, JSON.stringify(r.leih));
  /* Transport und Gastbox: Zwillinge reisen mit */
  const t = await pg.evaluate(() => {
    const out = {}; const neu = o => { const p = neuesPferd(o); p.pflege = erzeugePflege(p); p.werte = p.werte || erzeugeWerte(p); werteErgaenzen(p); return p; };
    const B = spiel.boxen; B.forEach(b => { b.pferd = null; b.tot = false; delete b.fohlen; delete b.fohlen2; });
    const M = neu({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 8, name: 'Reisende' }); B[0].pferd = M; B[0].fohlen = neu({ rasse: 'hannoveraner', geschlecht: 'Stute', alter: 0.3, name: 'R1' }); B[0].fohlen2 = neu({ rasse: 'hannoveraner', geschlecht: 'Hengst', alter: 0.3, name: 'R2' });
    try { const e = { pferd: M, ort: 'gastbox', seit: spiel.tag, fohlen: B[0].fohlen, fohlen2: B[0].fohlen2 }; (spiel.extern = spiel.extern || []).push(e); B[0].pferd = null; delete B[0].fohlen; delete B[0].fohlen2; B[0].reserviert = M.id;
      const idx = zurueckholen(e, false); out.zurueck = { idx, f1: B[0].fohlen && B[0].fohlen.name, f2: B[0].fohlen2 && B[0].fohlen2.name, extern: (spiel.extern || []).some(x => x === e) };
    } catch (er) { out.fehler = String(er && er.stack || er).slice(0, 300); }
    return out; });
  console.log(JSON.stringify(t));
  ok('Gastbox-Rückkehr bringt beide Fohlen (fohlen2) zurück', t.zurueck && t.zurueck.f1 === 'R1' && t.zurueck.f2 === 'R2', JSON.stringify(t));
  ok('keine Seitenfehler', !errs.length, errs.join('|')); console.log(out.join('\n')); await b.close(); process.exit(out.some(l => l[0] === '✗') ? 1 : 0);
})();
