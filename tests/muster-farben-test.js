// FG9d + OE3 (23.12.2026): alle Muster auf allen Grundfarben, zwei Muster zusammen, Weiß ohne Ruß, dunkle Buckskin-Fohlen hell geboren, Rappen-Anteil
// Start: NODE_PATH=... node tests/muster-farben-test.js   (MOTOR=1)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(), pg = await b.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + (process.env.MOTOR ? path.resolve(__dirname, '..', '..', 'zuchtstall-app', 'motor', 'index.html') : path.resolve(__dirname, '..', 'index.html'))); await pg.waitForTimeout(900);
  await pg.click('#smNeu'); await pg.waitForTimeout(150); await pg.fill('#chName', 'Test'); await pg.click('#chLos'); await pg.waitForTimeout(150);
  await pg.click('#dlgKnoepfe button'); await pg.click('[data-immo="pension"]'); await pg.fill('#kaufName', 'Testhof'); await pg.click('#dlgKnoepfe button:first-child'); await pg.waitForTimeout(500);
  let rot = 0; const ok = (n, c, x) => { if (!c) rot++; console.log((c ? '✓ ' : '✗ ') + n + (c ? '' : ' – ' + JSON.stringify(x))); };
  const R = await pg.evaluate(() => {
    const basen = Object.entries(FARB_GENE).filter(([f]) => !/schecke|roan|rotschimmel/.test(f)), ms = ['To', 'O', 'Sb', 'Sw', 'Rn', 'LpP', 'Lp'], proto = neuesPferd({ rasse: 'quarter', geschlecht: 'Stute', alter: 8, name: 'X', id: 'fg9' }), hell = /^(isabell|perlino|gelbfalbe)$/;
    const setz = (g, k, n) => { const d = GEN[k][2], z = GEN[k][3]; g[k] = n >= 2 ? [d, d] : n === 1 ? [d, z] : [z, z]; };
    const mal = (bf, gx, m2) => { const g = Object.fromEntries(GENE.map(([k]) => [k, k === 'A' ? ['A', 'A'] : k === 'F' ? ['F', 'F'] : [GEN[k][3], GEN[k][3]]])); for (const [k, n] of Object.entries(gx)) setz(g, k, n); if (/schwarzbrauner|sablechampagne/.test(bf)) g.A = ['At', 'At'];
      m2.forEach(m => { if (m === 'LpP') { setz(g, 'Lp', 1); setz(g, 'Patn', 1); } else setz(g, m, 1); }); const p = JSON.parse(JSON.stringify(proto)); p.gen = g; p.ex = { ...p.ex, muster: .5, ow: .7, ton: /hellbrauner|sandfuchs/.test(bf) ? .1 : .5, weiss: .05, bvl: .05, bvr: .05, bhl: .05, bhr: .05, pangare: 0 }; p.farbe = phaenotyp(genNorm(g), p.ex.ton, p.ex.ow, .6);
      if (!FARBEN[p.farbe]) return 'FEHLT ' + p.farbe; return zeichnePferd('quarter', fb(p), { seed: 'fg9', geschlecht: 'Stute', ...kopfOpt(p), statisch: 1 }).svg.replace(/p\d+/g, 'U'); };
    const einzel = [], zwei = []; for (const [bf, gx] of basen) { const b0 = mal(bf, gx, []), E = {}; for (const m of ms) { E[m] = mal(bf, gx, [m]); if ((E[m] === b0 && !(m === 'Rn' && hell.test(bf))) || /^FEHLT/.test(E[m])) einzel.push(bf + '+' + m); }
      for (const [a, c] of [['O', 'Lp'], ['O', 'LpP'], ['Sb', 'Lp'], ['Sb', 'LpP'], ['Sb', 'Rn'], ['To', 'Lp'], ['To', 'Rn'], ['O', 'Rn'], ['Sw', 'Rn']]) { const z = mal(bf, gx, [a, c]); if (/^FEHLT/.test(z) || z === E[c]) zwei.push(bf + ':' + a + '+' + c); } }
    const anteil = (r, n) => { const C = {}, z = zufall('ra-' + r); for (let i = 0; i < n; i++) { const g = Object.fromEntries(GENE.map(([k]) => [k, [allel(r, k, z), allel(r, k, z)]])); if (hat(g, 'G')) continue; const f = grundfarbe(g, .5); C[f] = (C[f] || 0) + 1; } return k => Math.round((C[k] || 0) / n * 1000) / 10; };
    const rapp = {}; Object.entries({ hannoveraner: 10, holsteiner: .9, oldenburger: 7.9, westfale: 4.8, trakehner: 9, kwpn: 6.1, selle: 1.1, vollblut: .4 }).forEach(([r, s]) => rapp[r] = [anteil(r, 6000)('rappe'), s]);
    const fl = {}; ['haflinger', 'noriker', 'quarter', 'shetty'].forEach(r => { const a = anteil(r, 4000); fl[r] = a('dunkelfuchs'); });
    const lum = h => { const m = /id="lg-[^"]*"[^>]*><stop[^>]*stop-color="(#\w{6})"\/><stop[^>]*stop-color="(#\w{6})"/.exec(h); return m ? m.slice(1).map(c => Math.round(hexRgb(c).reduce((x, y) => x + y) / 3)) : null; };
    const foh = (f, o) => lum(zeichnePferd('quarter', f, { seed: 'e', ...o }).svg); const bk = { neu: foh('russbuckskin', { alterStufe: 'fohlen', fohlenFell: 1, russStufe: 1, russInt: 3, russAlter: 0 }), alt: foh('russbuckskin', { russStufe: 1, russInt: 3, russAlter: 60 }), normal: foh('buckskin', { alterStufe: 'fohlen', fohlenFell: 1 }) };
    const ov = zeichnePferd('tinker', 'to_dunkelbrauner', { seed: 't1' }).svg, einf = zeichnePferd('tinker', 'dunkelbrauner', { seed: 't1' }).svg;
    return { einzel, zwei, rapp, fl, bk, maske: /id="rwm-/.test(ov), ohne: !/id="rwm-/.test(einf) }; });
  ok('Jedes Muster ist auf jeder Grundfarbe sichtbar (Roan nicht auf fast weißem Fell)', !R.einzel.length, R.einzel);
  ok('Treffen zwei Muster zusammen, verschwindet keines', !R.zwei.length, R.zwei);
  ok('Dunkelfuchs mit Flachsmähne kommt je nach Rasse vor', Object.values(R.fl).every(x => x > 0) && R.fl.haflinger > R.fl.quarter, R.fl);
  ok('Rappen-Anteil beim Warmblut wie im Register (±2,5 Punkte): ' + Object.entries(R.rapp).map(([k, v]) => k + ' ' + v[0] + ' (' + v[1] + ')').join(' · '), Object.values(R.rapp).every(([a, s]) => Math.abs(a - s) <= 2.5), R.rapp);
  ok('Dunkler Buckskin: Fohlen hell mit hellen Beinen, erwachsen schwarze Beine', R.bk.neu[0] > 150 && R.bk.neu[1] > 130 && R.bk.alt[1] < 50 && R.bk.normal[1] > 120, R.bk);
  ok('Rußung spart das Weiß der Schecken aus, einfarbig unverändert', R.maske && R.ohne, R);
  ok('keine Seitenfehler', !errs.length, errs); console.log(rot ? 'ROT ' + rot : 'ALLES GRÜN'); await b.close(); process.exit(rot ? 1 : 0);
})();
